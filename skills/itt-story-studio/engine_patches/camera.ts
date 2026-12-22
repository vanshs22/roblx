import {Box3, Matrix4, type Mesh, type PerspectiveCamera, Vector3} from 'three';
import {clamp, headAt, placeThing, pointOf, thingMiddle, turnAt, walkAt, type World} from './moves';
import {STUD} from './body';
import type {Focus} from './pipeline';
import type {CameraKey, CameraPlan} from './plan';

type Framing = {span: number; below: number; fov: number};

const FRAMINGS: Record<string, Framing> = {
	face: {span: 0.86, below: 0.03, fov: 24},
	chest_up: {span: 1.32, below: 0.17, fov: 26},
	waist_up: {span: 1.9, below: 0.36, fov: 28},
	knees_up: {span: 2.35, below: 0.5, fov: 29},
	whole_body: {span: 2.9, below: 0.64, fov: 30},
	wide: {span: 5, below: 0.5, fov: 34},
	far: {span: 10, below: 0.2, fov: 38},
};
export const FRAMING_NAMES = Object.keys(FRAMINGS);

const DEG = Math.PI / 180;

type View = {t: number; at: Vector3; look: Vector3; fov: number; tilt: number; focus: number; tied: boolean};

const SHAPE = 9 / 16;
const EDGE = {side: 0.9, top: 0.9, bottom: -0.94};
const THING_ROOM: Record<string, number> = {face: 1, chest_up: 1.35, waist_up: 1.9, knees_up: 2.3, whole_body: 2.8, wide: 4.5, far: 8};

const boundsOf = (world: World, name: string, t: number) => {
	const actor = world.actors.get(name);
	const drawn = world.things.get(name)?.moving?.box?.(t);
	if (drawn && !drawn.isEmpty()) return {middle: drawn.getCenter(new Vector3()), half: drawn.getSize(new Vector3()).multiplyScalar(0.5)};
	if (!actor) return {middle: thingMiddle(world, name, t), half: world.sizes.get(name)!.half};
	const middle = pointOf(world, {who: name}, t).add(new Vector3(0, 0.08 * actor.scale, 0));
	return {middle, half: new Vector3(0.36, 0.36, 0.3).multiplyScalar(actor.scale)};
};

// How wide a head is with everything on it. Big hair and crowns need a lens further off than a bare head.
const widths = new WeakMap<object, number>();
const headWide = (world: World, who: string) => {
	const {figure, scale} = world.actors.get(who)!;
	if (!widths.has(figure)) {
		figure.root.updateMatrixWorld(true);
		const inside = figure.head.matrixWorld.clone().invert();
		const box = new Box3();
		figure.head.traverse((part) => {
			const mesh = part as Mesh;
			if (!mesh.isMesh || !mesh.visible) return;
			if (!mesh.geometry.boundingBox) mesh.geometry.computeBoundingBox();
			box.union(mesh.geometry.boundingBox!.clone().applyMatrix4(new Matrix4().multiplyMatrices(inside, mesh.matrixWorld)));
		});
		widths.set(figure, box.isEmpty() ? 1.2 : Math.min(3, box.getSize(new Vector3()).setY(0).length() * 0.82));
	}
	return widths.get(figure)! * STUD * scale;
};

const overhang = (low: number, high: number, from: number, to: number) => {
	if (low < from && high > to) return (low + high) / 2;
	if (low < from) return low - from;
	return high > to ? high - to : 0;
};

const NEAREST = 0.3;

const axesOf = (at: Vector3, look: Vector3) => {
	const ahead = look.clone().sub(at).normalize();
	const right = new Vector3().crossVectors(ahead, new Vector3(0, 1, 0)).normalize();
	return {ahead, right, up: new Vector3().crossVectors(right, ahead)};
};

const fitAround = (corners: Vector3[], at: Vector3, look: Vector3, tall: number) => {
	const {ahead, right, up} = axesOf(at, look);
	const local = corners.map((corner) => {
		const rel = corner.clone().sub(look);
		return {x: rel.dot(right), y: rel.dot(up), z: rel.dot(ahead)};
	});
	const xs = local.map(({x}) => x);
	const ys = local.map(({y}) => y);
	const cx = (Math.min(...xs) + Math.max(...xs)) / 2;
	const cy = (Math.min(...ys) + Math.max(...ys)) / 2;
	const reach = Math.min(EDGE.top, -EDGE.bottom);
	const needed = local.map(({x, y, z}) => Math.max(Math.abs(x - cx) / (EDGE.side * tall * SHAPE), Math.abs(y - cy) / (reach * tall), NEAREST) - z);
	const distance = Math.max(at.distanceTo(look), ...needed);
	look.add(right.multiplyScalar(cx)).add(up.multiplyScalar(cy));
	at.copy(look).addScaledVector(ahead, -distance);
};

const widenFor = (world: World, names: string[], t: number, at: Vector3, look: Vector3, fov: number) => {
	const corners = names.flatMap((name) => {
		const {middle, half} = boundsOf(world, name, t);
		return Array.from({length: 8}, (_, i) => middle.clone().add(new Vector3(i & 1 ? half.x : -half.x, i & 2 ? half.y : -half.y, i & 4 ? half.z : -half.z)));
	});
	const tall = Math.tan((fov * DEG) / 2);
	const [startAt, startLook] = [at.clone(), look.clone()];
	const fallBack = () => {
		at.copy(startAt);
		look.copy(startLook);
		fitAround(corners, at, look, tall);
	};
	const {ahead: firstAhead} = axesOf(at, look);
	if (corners.some((corner) => corner.clone().sub(at).dot(firstAhead) < NEAREST)) return fallBack();
	for (let pass = 0; pass < 60; pass++) {
		const ahead = look.clone().sub(at).normalize();
		const right = new Vector3().crossVectors(ahead, new Vector3(0, 1, 0)).normalize();
		const up = new Vector3().crossVectors(right, ahead);
		const seen = corners.map((corner) => {
			const ray = corner.clone().sub(at);
			const deep = Math.max(0.05, ray.dot(ahead));
			return {x: ray.dot(right) / (deep * tall * SHAPE), y: ray.dot(up) / (deep * tall)};
		});
		const xs = seen.map(({x}) => x);
		const ys = seen.map(({y}) => y);
		const [left, far, low, high] = [Math.min(...xs), Math.max(...xs), Math.min(...ys), Math.max(...ys)];
		if (left >= -EDGE.side && far <= EDGE.side && low >= EDGE.bottom && high <= EDGE.top) return;
		const away = at.distanceTo(look);
		const tooWide = far - left > EDGE.side * 1.9 || high - low > (EDGE.top - EDGE.bottom) * 0.95;
		const shift = right.multiplyScalar(overhang(left, far, -EDGE.side, EDGE.side) * away * tall * SHAPE * 0.7).add(up.multiplyScalar(overhang(low, high, EDGE.bottom, EDGE.top) * away * tall * 0.7));
		at.add(shift);
		look.add(shift);
		if (tooWide) at.sub(ahead.multiplyScalar(away * 0.06));
		if (![at.x, at.y, at.z, look.x, look.y, look.z].every(Number.isFinite) || at.distanceTo(startAt) > 50 * (1 + startAt.distanceTo(startLook))) return fallBack();
	}
	fallBack();
};

const BUILD_ROOM: Record<string, number> = {face: 0.5, chest_up: 0.6, waist_up: 0.8, knees_up: 1, whole_body: 1.15, wide: 1.9, far: 3.5};
const HEAD_ROOM: Record<string, number> = {face: 1.5, chest_up: 2.05};
const SHOWS_ALL = ['whole_body', 'wide', 'far'];

const viewOnBuild = (world: World, key: CameraKey, fov: number) => {
	const item = world.things.get(key.on!)!;
	const framing = key.framing ?? 'whole_body';
	const close = framing === 'face' || framing === 'chest_up';
	const angle = (key.side ?? 0) * DEG + item.moving!.turn(key.t);
	const drawn = item.moving!.box?.(key.t);
	const size = drawn && !drawn.isEmpty() ? drawn.getSize(new Vector3()) : world.sizes.get(key.on!)!.half.clone().multiplyScalar(2);
	const half = new Vector3(Math.abs(size.x * Math.cos(angle)) + Math.abs(size.z * Math.sin(angle)), size.y, Math.abs(size.x * Math.sin(angle)) + Math.abs(size.z * Math.cos(angle))).multiplyScalar(0.5);
	const look = close ? item.moving!.aim(key.t) : drawn && !drawn.isEmpty() ? drawn.getCenter(new Vector3()) : thingMiddle(world, key.on!, key.t);
	const whole = BUILD_ROOM[framing] * Math.max(half.y * 2, (half.x * 2) / SHAPE);
	const head = item.moving!.head;
	const span = close && head ? HEAD_ROOM[framing] * head : whole;
	const distance = span / 2 / Math.tan((fov * DEG) / 2) + (close ? 0 : half.z);
	const at = look.clone().add(new Vector3(Math.sin(angle) * distance, (key.rise ?? 0) + (close ? 0 : half.y * 0.25), Math.cos(angle) * distance));
	if (SHOWS_ALL.includes(framing) && drawn && !drawn.isEmpty()) {
		const corners = Array.from({length: 8}, (_, i) => new Vector3(i & 1 ? drawn.max.x : drawn.min.x, i & 2 ? drawn.max.y : drawn.min.y, i & 4 ? drawn.max.z : drawn.min.z));
		fitAround(corners, at, look, Math.tan((fov * DEG) / 2) / (BUILD_ROOM[framing] / BUILD_ROOM.whole_body));
	}
	const right = new Vector3(Math.cos(angle), 0, -Math.sin(angle)).multiplyScalar(key.slide ?? 0);
	return {at: at.add(right), look: look.add(right)};
};

const viewOnThing = (world: World, key: CameraKey, fov: number) => {
	if (world.things.get(key.on!)!.moving) return viewOnBuild(world, key, fov);
	const {half} = world.sizes.get(key.on!)!;
	const look = thingMiddle(world, key.on!, key.t);
	const angle = (key.yaw ?? (key.side ?? 0) + world.things.get(key.on!)!.plan.turn) * DEG;
	const room = THING_ROOM[key.framing ?? 'chest_up'];
	const distance = (room * Math.max(half.y / 0.62, half.x / SHAPE / 0.86)) / Math.tan((fov * DEG) / 2) + half.z;
	const at = look.clone().add(new Vector3(Math.sin(angle) * distance, key.rise ?? 0.08, Math.cos(angle) * distance));
	return {at, look};
};

const viewOf = (world: World, plan: CameraPlan, key: CameraKey): View => {
	let at: Vector3;
	let look: Vector3;
	let fov = key.fov ?? 38;
	if (key.on && !world.actors.has(key.on)) {
		fov = key.fov ?? 30;
		({at, look} = viewOnThing(world, key, fov));
	} else if (key.on) {
		const actor = world.actors.get(key.on)!;
		const framing = FRAMINGS[key.framing ?? 'chest_up'];
		fov = key.fov ?? framing.fov;
		look = pointOf(world, {who: key.on}, key.t);
		look.y += 0.06 - framing.below * actor.scale;
		const angle = key.yaw !== undefined ? key.yaw * DEG : turnAt(actor, key.t) + (key.side ?? 0) * DEG;   // yaw is the world's, so a body that turns never swings the lens
		const distance = Math.max(framing.span * actor.scale, (headWide(world, key.on) * (key.framing === 'face' ? 0.85 : 1.12)) / SHAPE) / 2 / Math.tan((fov * DEG) / 2);
		at = look.clone().add(new Vector3(Math.sin(angle) * distance, key.rise ?? 0.08, Math.cos(angle) * distance));
		const right = new Vector3(Math.cos(angle), 0, -Math.sin(angle)).multiplyScalar(key.slide ?? 0);
		at.add(right);
		look.add(right);
	} else {
		at = new Vector3(...key.from!);
		look = new Vector3(...key.look!);
	}
	if (key.include) widenFor(world, [...(key.on ? [key.on] : []), ...key.include], key.t, at, look, fov);
	if (key.on && world.actors.has(key.on) && key.include && ['whole_body', 'wide'].includes(key.framing ?? '')) {   // feet near the bottom, sky above: never a picture that is half lawn
		const feet = walkAt(world.actors.get(key.on)!, key.t).place.y;
		const away = Math.hypot(look.x - at.x, look.z - at.z);
		const pitch = Math.atan2(look.y - at.y, away);
		const low = Math.atan2(feet - at.y, away) - pitch;   // where the feet are, against the middle of the picture
		const spare = low + 0.62 * ((fov * DEG) / 2);
		if (spare > 0) look.y = at.y + Math.tan(pitch + spare) * away;
	}
	const focusOn = typeof key.focus === 'string' ? key.focus : key.on;
	const focus = typeof key.focus === 'number' ? key.focus : focusOn ? pointOf(world, world.actors.has(focusOn) ? {who: focusOn} : {thing: focusOn}, key.t).distanceTo(at) : look.distanceTo(at);
	return {t: key.t, at, look, fov, tilt: (key.tilt ?? 0) * DEG, focus, tied: key.on !== undefined && key.on === plan.follow};
};

const slopes = (times: number[], values: number[]) => {
	const n = values.length;
	const secant = values.slice(1).map((v, i) => (v - values[i]) / Math.max(1e-4, times[i + 1] - times[i]));
	return values.map((_, i) => {
		if (n === 1) return 0;
		if (i === 0) return secant[0] * 0.55;
		if (i === n - 1) return secant[n - 2] * 0.4;
		const a = secant[i - 1];
		const b = secant[i];
		return a * b <= 0 ? 0 : (2 * a * b) / (a + b);
	});
};

const glide = (times: number[], values: number[], t: number) => {
	const n = values.length;
	if (n === 1 || t <= times[0]) return values[0];
	if (t >= times[n - 1]) return values[n - 1];
	const m = slopes(times, values);
	let i = 0;
	while (i < n - 2 && t > times[i + 1]) i++;
	const h = times[i + 1] - times[i];
	const u = (t - times[i]) / h;
	const u2 = u * u;
	const u3 = u2 * u;
	return (2 * u3 - 3 * u2 + 1) * values[i] + (u3 - 2 * u2 + u) * h * m[i] + (-2 * u3 + 3 * u2) * values[i + 1] + (u3 - u2) * h * m[i + 1];
};

export const buildCameraPath = (world: World, plan: CameraPlan, sides: [number, number] = [-Infinity, Infinity]) => {
	const keys = plan.keys.map((key) => viewOf(world, plan, key));
	const times = keys.map((key) => key.t);
	const steady = (t: number) => {
		const actor = world.actors.get(plan.follow!);
		const around = [-0.18, -0.09, 0, 0.09, 0.18].map((d) => (actor ? walkAt(actor, t + d).place : placeThing(world, plan.follow!, t + d).spot));
		return around.reduce((sum, place) => sum.add(place), new Vector3()).divideScalar(around.length);
	};
	const track = (pick: (view: View) => Vector3, t: number) => {
		const shift = plan.follow ? steady(t) : null;
		const points = keys.map((key) => (key.tied && shift ? pick(key).clone().add(shift).sub(steady(key.t)) : pick(key)));
		return new Vector3(...(['x', 'y', 'z'] as const).map((axis) => glide(times, points.map((p) => p[axis]), t)));
	};
	// The operator: when the head it is on leaves its place in the frame (a bow, a fall, getting up), the lens goes with it, smoothly and a little ahead.
	// Worked out at the first picture, because the people must be standing in their places first.
	const on = plan.keys[0].on;
	const RATE = 12;
	const minded = on && !plan.follow && world.actors.has(on) && plan.keys.every((key) => key.on === on);
	let drift: Vector3[] | null = null;
	const watch = () => {
		drift = [];
		const heads = plan.keys.map((key) => pointOf(world, {who: on!}, key.t));   // where the keys took the head to be
		const free = 0.045 * Math.min(...plan.keys.map((key) => FRAMINGS[key.framing ?? 'chest_up'].span));
		const ease = (v: number) => Math.sign(v) * Math.max(0, Math.abs(v) - free);
		const away: Vector3[] = [];
		for (let i = 0; i <= Math.ceil((times.at(-1)! - times[0]) * RATE); i++) {
			const t = times[0] + i / RATE;
			const head = headAt(world, on!, t);
			away.push(new Vector3(...(['x', 'y', 'z'] as const).map((axis) => ease(head[axis] - glide(times, heads.map((h) => h[axis]), t)))));
		}
		const weights = [0.12, 0.2, 0.36, 0.2, 0.12];
		drift = away.map((_, i) => weights.reduce((sum, w, j) => sum.addScaledVector(away[clamp(i + j - 2, 0, away.length - 1)], w), new Vector3()));
	};
	const leaned = (t: number) => {
		if (minded && !drift) watch();
		if (!drift || drift.length < 2) return new Vector3();
		const k = clamp((t - times[0]) * RATE, 0, drift.length - 1.001);
		return drift[Math.floor(k)].clone().lerp(drift[Math.floor(k) + 1], k % 1);
	};
	const at = (t: number) => {
		const spot = track((view) => view.at, t).add(leaned(t).multiplyScalar(0.7));
		return on ? spot.setY(Math.max(spot.y, 0.18)) : spot;
	};
	const aim = (camera: PerspectiveCamera, t: number): Focus & {look: Vector3} => {
		const position = at(t);
		const look = track((view) => view.look, t).add(leaned(t));
		const gap = position.distanceTo(look);
		const size = 0.0045 * Math.min(gap, 12) * plan.sway;
		position.x += size * (Math.sin(t * 0.83 + 1) + 0.6 * Math.sin(t * 1.71));
		position.y += size * (Math.sin(t * 0.69 + 2) * 0.8 + 0.4 * Math.sin(t * 1.93 + 1));
		look.x += size * 0.5 * Math.sin(t * 0.97 + 0.4);
		look.y += size * 0.5 * Math.sin(t * 1.13);
		let kept = 1; // the lens stays inside the room: it comes nearer along its own line and sees wider, so everybody keeps their size
		if (position.x < sides[0]) kept = (look.x - sides[0]) / (look.x - position.x);
		if (position.x > sides[1]) kept = (sides[1] - look.x) / (position.x - look.x);
		kept = clamp(kept, 0.35, 1);
		position.lerp(look, 1 - kept);
		camera.position.copy(position);
		camera.fov = Math.min(70, (2 * Math.atan(Math.tan((glide(times, keys.map((key) => key.fov), t) * DEG) / 2) / kept)) / DEG);
		camera.lookAt(look);
		camera.rotateZ(glide(times, keys.map((key) => key.tilt), t));
		camera.updateProjectionMatrix();
		camera.updateMatrixWorld(true);
		const distance = Math.max(0.3, glide(times, keys.map((key) => key.focus), t));
		return {distance, look, deep: 0.4 + distance * 0.05, strength: plan.blur * clamp(3.1 / distance, 0.06, 1.15)};
	};
	return {aim, at};
};
