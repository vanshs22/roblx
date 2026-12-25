import {Box3, type InstancedMesh, type Intersection, Matrix4, type Mesh, type MeshBasicMaterial, MeshStandardMaterial, type Object3D, PerspectiveCamera, PointLight, Quaternion, Raycaster, Scene, Vector2, Vector3, type WebGLRenderer} from 'three';
import {BODY, buildFigure, type Figure, STUD} from './body';
import {buildRig, drawnBox, isPartOfRig, isSeenThrough, mouthFault, type Rig} from './builds';
import {buildCameraPath} from './camera';
import {buildCrowd, type CutOff, type Standing} from './crowd';
import {buildEffects} from './effects';
import {buildBirds, buildPile} from './flocks';
import {type Actor, armsOutUnasked, castActor, footsteps, holderOf, contactsIn, gripsAt, landings, keepThings, placeThing, pointOf, poseActor, prepareReaches, reachMisses, thingMiddle, turnAt, walkAt, type World} from './moves';
import {hour} from './parts';
import {bodyBehindArms, type BodyPart, crossingBetween, crossingsWithin, pointsOf} from './overlap';
import {buildFinish} from './pipeline';
import {buildPlace, lampsAt, makeThing, softShadow} from './place';
import type {EffectPlan, Plan, ShotPlan} from './plan';
import {drawnRope, makeRope} from './ropes';
import {lookOf} from './wardrobe';

export type BoxOnScreen = [number, number, number, number];

const onScreenY = (camera: PerspectiveCamera, point: Vector3) => -point.project(camera).y;

const chinBand = (camera: PerspectiveCamera, figure: Figure) => {
	const {h, d} = figure.look.head;
	const top = onScreenY(camera, new Vector3(0, h, d * 0.5).applyMatrix4(figure.head.matrixWorld));
	const chin = onScreenY(camera, new Vector3(0, 0.06, d * 0.44).applyMatrix4(figure.head.matrixWorld));
	const shoulders = onScreenY(camera, new Vector3(0, BODY.torso.h, BODY.torso.d / 2).applyMatrix4(figure.chest.matrixWorld));
	return Math.max(0, shoulders - chin) / Math.max(1e-6, Math.abs(chin - top));
};

const screenBox = (camera: PerspectiveCamera, object: Object3D, width: number, height: number, drawn = false): BoxOnScreen => {
	const box = drawn ? drawnBox(object) : new Box3().setFromObject(object);
	if (box.isEmpty()) return [-1, -1, -1, -1];
	const out: BoxOnScreen = [Infinity, Infinity, -Infinity, -Infinity];
	for (let i = 0; i < 8; i++) {
		const p = new Vector3(i & 1 ? box.max.x : box.min.x, i & 2 ? box.max.y : box.min.y, i & 4 ? box.max.z : box.min.z);
		if (p.clone().applyMatrix4(camera.matrixWorldInverse).z > -camera.near) return [-1, -1, -1, -1];
		p.project(camera);
		const x = ((p.x + 1) / 2) * width;
		const y = ((1 - p.y) / 2) * height;
		out[0] = Math.min(out[0], x);
		out[1] = Math.min(out[1], y);
		out[2] = Math.max(out[2], x);
		out[3] = Math.max(out[3], y);
	}
	return out.map(Math.round) as BoxOnScreen;
};

const shareInside = ([x0, y0, x1, y1]: BoxOnScreen, width: number, height: number) => {
	const inside = Math.max(0, Math.min(x1, width) - Math.max(x0, 0)) * Math.max(0, Math.min(y1, height) - Math.max(y0, 0));
	return Math.round((inside / Math.max(1, (x1 - x0) * (y1 - y0))) * 100) / 100;
};

const PERSON = {half: 0.4, high: 1.8, chin: 1.15};
const DEG = Math.PI / 180;

export const FIGURE_PARTS: Record<string, (figure: Figure) => Object3D> = {head: (f) => f.head, body: (f) => f.chest, hips: (f) => f.hips, hand_left: (f) => f.handL, hand_right: (f) => f.handR, arm_left: (f) => f.armL, arm_right: (f) => f.armR, leg_left: (f) => f.legL, leg_right: (f) => f.legR, forearm_left: (f) => f.foreL, forearm_right: (f) => f.foreR, shin_left: (f) => f.shinL, shin_right: (f) => f.shinR, foot_left: (f) => f.footL, foot_right: (f) => f.footR};
const BLOCK = 0.025;
const SLIVER = 0.0006;
const MOST_SLIVERS = 3;

const personOnScreen = (camera: PerspectiveCamera, {x, y: lift, z}: Standing): 'away' | 'block' | 'sliver' | 'shown' => {
	const boxFrom = (low: number, high: number) => {
		const out = [Infinity, Infinity, -Infinity, -Infinity];
		for (let i = 0; i < 8; i++) {
			const p = new Vector3(x + (i & 1 ? PERSON.half : -PERSON.half), lift + (i & 2 ? high : low), z + (i & 4 ? PERSON.half : -PERSON.half));
			if (p.clone().applyMatrix4(camera.matrixWorldInverse).z > -camera.near) return null;
			p.project(camera);
			out[0] = Math.min(out[0], (p.x + 1) / 2);
			out[1] = Math.min(out[1], (1 - p.y) / 2);
			out[2] = Math.max(out[2], (p.x + 1) / 2);
			out[3] = Math.max(out[3], (1 - p.y) / 2);
		}
		return out as BoxOnScreen;
	};
	const [body, head] = [boxFrom(0, PERSON.high), boxFrom(PERSON.chin, PERSON.high)];
	if (!body || !head) return camera.position.distanceTo(new Vector3(x, lift + 1, z)) < 2.5 ? 'block' : 'away';
	const covers = Math.max(0, Math.min(1, body[2]) - Math.max(0, body[0])) * Math.max(0, Math.min(1, body[3]) - Math.max(0, body[1]));
	if (covers <= 0) return 'away';
	const headShown = (Math.max(0, Math.min(1, head[2]) - Math.max(0, head[0])) * Math.max(0, Math.min(1, head[3]) - Math.max(0, head[1]))) / ((head[2] - head[0]) * (head[3] - head[1]));
	if (headShown < 0.55) {
		if (covers > BLOCK) return 'block';
		return covers > SLIVER && covers < 0.6 * (body[2] - body[0]) * (body[3] - body[1]) ? 'sliver' : 'away';
	}
	return headShown > 0.85 ? 'shown' : 'away';
};

const bodyRatio = (figure: Figure) => {
	const skull = figure.head.getObjectByName('skull') as Mesh;
	skull.geometry.computeBoundingBox();
	const size = skull.geometry.boundingBox!.getSize(new Vector3());
	return {tall: (size.y - figure.look.head.sink) / size.x, wide: size.x / BODY.torso.w};
};

const SWING = 0.65;
const SHADE = 0.5;
const ACROSS = [0.08, 0.22, 0.36, 0.5, 0.64, 0.78, 0.92];
const DOWN = [0.2, 0.5, 0.8];
const CLOSE_FACE = 7;

const flat = (p: Vector3) => ({x: p.x, z: p.z});

const isPartOf = (object: Object3D, root: Object3D) => {
	for (let at: Object3D | null = object; at; at = at.parent) if (at === root) return true;
	return false;
};

// A soft lamp that travels with the lens and belongs to the face: colour and strength for each time of day.
const FACE_LIGHT: Record<string, [string, number]> = {noon: ['#fff4e2', 2.6], morning: ['#ffeed2', 2.8], overcast: ['#fff4e6', 3], golden: ['#ffe2b8', 3.4], sunset: ['#ffd9b0', 4.6], night: ['#ffe0bd', 6.5]};

export const buildStage = (renderer: WebGLRenderer, plan: Plan, shot: ShotPlan, width: number, height: number) => {
	hour.night = shot.time === 'night';
	const scene = new Scene();
	const camera = new PerspectiveCamera(30, width / height, 0.12, 900);
	const actors = new Map<string, Actor>();
	const detail = {ppu: plan.fine ? 330 : 220, bump: true};
	shot.figures.forEach((figure, i) => {
		const entry = plan.cast[figure.who];
		const built = buildFigure(lookOf(entry, detail, i * 5 + figure.who.length));
		scene.add(built.root);
		actors.set(figure.who, castActor(figure, built, entry.height ?? 1, i + 1));
	});
	const loose = new Map<string, Object3D>();
	const sizes: World['sizes'] = new Map();
	shot.things.forEach((thing, i) => {
		const object = makeThing(thing, lampsAt(shot.place, shot.time, shot.lamps), i + 40, shot.lamps === 0);
		scene.add(object);
		if (!thing.name) return;
		const box = new Box3().setFromObject(object);
		sizes.set(thing.name, {middle: box.getCenter(new Vector3()).sub(new Vector3(...thing.at)), half: box.getSize(new Vector3()).multiplyScalar(0.5)});
		loose.set(thing.name, object);
	});
	const world: World = {actors, things: keepThings(shot.figures, shot.things), sizes, camera: () => new Vector3(0, 1.5, 10), ropes: new Map(), posing: new Set(), clock: shot.clock ?? 0};
	const rigs = new Map<string, Rig>();
	const UP = new Vector3(0, 1, 0);
	shot.builds.forEach((build, i) => {
		const rig = buildRig(plan.builds[build.build], build, i + 70);
		rigs.set(build.name, rig);
		scene.add(rig.root);
		const place = (t: number) => {
			const {spot, turn} = rig.placeAt(t);
			return {spot, turned: new Quaternion().setFromAxisAngle(UP, turn)};
		};
		world.things.set(build.name, {plan: {thing: 'build', name: build.name, at: build.at, turn: build.facing, scale: 1}, keeping: [{t: -1, holder: null, spot: new Vector3(...build.at)}], moving: {place, aim: rig.aimAt, turn: (t) => rig.placeAt(t).turn, head: rig.headSpan, box: (t) => {
			rig.placeAt(t);
			return drawnBox(rig.root);
		}}});
		sizes.set(build.name, {middle: new Vector3(0, rig.middle, 0), half: rig.half.clone()});
		rig.setTarget((target, t) => pointOf(world, target, t));
	});
	const partOf = (who: string, part: string, where: string) => {
		const actor = actors.get(who);
		if (actor) {
			if (!FIGURE_PARTS[part]) throw new Error(`NAMES|${where}: ${who} has no part called "${part}". A figure's parts are ${Object.keys(FIGURE_PARTS).join(', ')}.|NAMES`);
			return {object: FIGURE_PARTS[part](actor.figure), pose: (t: number) => poseActor(world, actor, t), turn: (t: number) => turnAt(actor, t)};
		}
		const rig = rigs.get(who)!;
		const object = rig.part(part);
		if (!object) {
			const known = rig.partNames();
			const kind = plan.builds[shot.builds.find(({name}) => name === who)!.build].piece ? `In a piece, a part is any object its code gives a name, such as hand.name = "hand".` : `In a shapes file, a part is the "name" of one of its parts; a pair adds _left and _right.`;
			throw new Error(`NAMES|${where}: ${who} has no part called "${part}". ${known.length ? `Its parts are ${known.join(', ')}.` : `It has no named parts yet.`} ${kind}|NAMES`);
		}
		return {object, pose: (t: number) => void rig.placeAt(t), turn: (t: number) => rig.seatAt(part, [0, 0, 0], t).turn};
	};
	const followPart = (who: string, part: string, offset: Vector3, where: string) => {
		const found = partOf(who, part, where);
		const box = drawnBox(found.object);
		const centre = box.isEmpty() ? found.object.getWorldPosition(new Vector3()) : box.getCenter(new Vector3());
		const middle = found.object.worldToLocal(centre.clone());
		const spotAt = (t: number) => {
			found.pose(t);
			return found.object.localToWorld(middle.clone()).add(offset);
		};
		const place = (t: number) => {
			found.pose(t);
			const turned = found.object.getWorldQuaternion(new Quaternion());
			return {spot: found.object.localToWorld(new Vector3()).add(offset.clone().applyQuaternion(turned)), turned};
		};
		const half = box.isEmpty() ? new Vector3(0.1, 0.1, 0.1) : box.getSize(new Vector3()).multiplyScalar(0.5);
		return {found, spotAt, place, half};
	};
	const partNames = shot.parts ?? [];
	const partObjects = new Map<string, Object3D>();
	for (const {name, where} of partNames) {
		const [who, part] = [name.slice(0, name.indexOf('.')), name.slice(name.indexOf('.') + 1)];
		const {found, spotAt, half} = followPart(who, part, new Vector3(), where);
		partObjects.set(name, found.object);
		const moving = {place: (t: number) => ({spot: spotAt(t), turned: new Quaternion().setFromAxisAngle(UP, found.turn(t))}), aim: spotAt, turn: found.turn};
		world.things.set(name, {plan: {thing: 'part', name, at: [0, 0, 0], turn: 0, scale: 1}, keeping: [{t: -1, holder: null, spot: new Vector3()}], moving});
		sizes.set(name, {middle: new Vector3(), half});
	}
	for (const thing of shot.things) {
		if (!thing.held || !thing.held.who.includes('.')) continue;
		const [who, part] = [thing.held.who.slice(0, thing.held.who.indexOf('.')), thing.held.who.slice(thing.held.who.indexOf('.') + 1)];
		const {place} = followPart(who, part, new Vector3(...thing.at), `shot "${shot.name}" thing "${thing.name}"`);
		const item = world.things.get(thing.name!)!;
		item.keeping = [{t: -1, holder: null, spot: new Vector3()}];
		item.moving = {place: (t) => {
			const {spot, turned} = place(t);
			return {spot, turned: turned.multiply(new Quaternion().setFromAxisAngle(UP, thing.turn * DEG))};
		}, aim: (t) => place(t).spot.add(sizes.get(thing.name!)!.middle), turn: (t) => {
			const ahead = new Vector3(0, 0, 1).applyQuaternion(place(t).turned);
			return Math.atan2(ahead.x, ahead.z);
		}};
	}
	const wearers = new Map<string, string>();
	for (const build of shot.builds) {
		if (!build.on) continue;
		const {object, pose: holdStill} = partOf(build.on.who, build.on.part, `shot "${shot.name}" build "${build.name}"`);
		if (actors.has(build.on.who)) wearers.set(build.name, build.on.who);
		rigs.get(build.name)!.mountOn((t) => {
			holdStill(t);
			return object.matrixWorld.clone();
		});
	}
	const smallest = Math.min(...[...rigs.values()].map((rig) => rig.tall * 0.5), ...[...actors.values()].map((actor) => actor.scale * 0.9));
	if (smallest < 0.12) {
		camera.near = Math.max(0.02, smallest);
		camera.updateProjectionMatrix();
	}
	const riders = new Map<string, string>();
	for (const figure of shot.figures) {
		if (!figure.rides) continue;
		const {build, part, seat} = figure.rides;
		const where = `shot "${shot.name}" ${figure.who}`;
		const rig = rigs.get(build);
		if (!rig) {
			const {place} = followPart(build, part ?? 'body', new Vector3(...seat), where);
			const carrying = partOf(build, part ?? 'body', where);
			actors.get(figure.who)!.carrier = (t) => ({spot: place(t).spot, turn: carrying.turn(t)});
			continue;
		}
		if (part) partOf(build, part, where);
		riders.set(figure.who, build);
		actors.get(figure.who)!.carrier = (t) => rig.seatAt(part, seat, t);
	}
	for (const rope of shot.ropes) world.ropes.set(rope.name, makeRope(world, rope));
	prepareReaches(world);
	const walls = shot.place.indoors ? shot.place.things.filter(({thing, turn}) => thing === 'wall' && Math.abs(turn ?? 0) === 90).map(({at}) => at[0]) : [];
	const sides: [number, number] = [Math.max(-Infinity, ...walls.filter((x) => x < 0)) + 0.4, Math.min(Infinity, ...walls.filter((x) => x > 0)) - 0.4];
	const firstPath = buildCameraPath(world, shot.camera, sides);
	world.camera = firstPath.at;
	for (const rig of rigs.values()) rig.forget();
	const path = rigs.size ? buildCameraPath(world, shot.camera, sides) : firstPath;
	world.camera = path.at;
	for (const rig of rigs.values()) rig.forget();
	const length = shot.to - shot.from;
	const starts = [...actors.values()].map((actor) => walkAt(actor, 0).place);
	const centre = starts.reduce((sum, p) => sum.add(p), new Vector3()).divideScalar(Math.max(1, starts.length)).setY(0);
	const footprints = (r: number) => [
		...[...actors.values()].flatMap((actor) => Array.from({length: 25}, (_, i) => ({...flat(walkAt(actor, (i / 24) * length).place), r}))),
		...[...rigs.values()].flatMap((rig) => Array.from({length: 25}, (_, i) => ({...flat(rig.placeAt((i / 24) * length).spot), r: r + rig.half.x}))),
	];
	const sightLines = Array.from({length: 13}, (_, i) => (i / 12) * length).flatMap((t) => {
		const focus = path.aim(camera, t);
		const faces = shot.must_see.filter(({from, to}) => t >= from - 0.2 && t <= to + 0.2).map(({who}) => ({spot: pointOf(world, {who}, t), r: 0.85, far: 12}));
		const words = shot.things.filter(({name, text}) => name && text).map(({name}) => ({spot: thingMiddle(world, name!, t), r: 1, far: 18}));
		const behind = focus.distance > CLOSE_FACE ? [] : faces.flatMap(({spot: seen}) => {
			const away = seen.clone().sub(camera.position).setY(0).normalize();
			return Array.from({length: 8}, (_, k) => ({...flat(seen.clone().addScaledVector(away, 0.8 + k * 0.4)), r: 0.62}));
		});
		const between = [...faces, ...words].flatMap(({spot: seen, r, far}) => {
			const steps = Math.min(400, Math.ceil(camera.position.distanceTo(seen) / 0.5) || 0);
			return Array.from({length: steps}, (_, k) => camera.position.clone().lerp(seen, k / steps))
				.filter((spot) => spot.y < 2.05 && focus.distance < far)
				.map((spot) => ({...flat(spot), r}));
		});
		return [...between, ...behind];
	});
	const eyes = Array.from({length: Math.ceil(length / 0.1)}, (_, i) => {
		path.aim(camera, i * 0.1);
		return {t: i * 0.1, eye: camera.clone()};
	});
	const cutOff: CutOff = (walked) => {
		const seen = eyes.map(({t, eye}) => personOnScreen(eye, walked(t)));
		return seen.filter((each) => each === 'block').length > 1 || seen.filter((each) => each === 'sliver' || each === 'block').length > MOST_SLIVERS;
	};
	const crowds = shot.crowds.map((crowd) => buildCrowd(crowd, plan.cast, shot.figures.map(({who}) => who), [...footprints(0.95), ...sightLines], cutOff, length, world));
	const ropes = shot.ropes.map(({name}) => drawnRope(world.ropes.get(name)!));
	const lamps = lampsAt(shot.place, shot.time, shot.lamps);
	const piles = shot.piles.map((pile) => buildPile(pile, (colour, seed) => makeThing({thing: pile.thing, at: [0, 0, 0], turn: 0, scale: 1, colour}, lamps, seed)));
	const birds = shot.birds.map((each) => buildBirds(each));
	for (const {group} of [...ropes, ...piles, ...birds]) scene.add(group);
	for (const crowd of crowds) scene.add(crowd.group);
	const around = buildPlace(renderer, scene, shot.place, shot.time, centre, footprints(0.5), {width, height, fine: plan.fine, lamps: shot.lamps, air: shot.air, room: shot.builds.some(({name}) => name === 'ceiling')});
	const shades = [...actors.values()].map((actor) => {
		const under = softShadow(4.2 * STUD * actor.scale, SHADE);
		scene.add(under);
		around.dry.push(under);
		return {actor, under};
	});
	const rigShades = [...rigs.values()].filter((rig) => !rig.ownShadows).map((rig) => {
		const under = softShadow(rig.half.x * 2.4, SHADE);
		scene.add(under);
		around.dry.push(under);
		return {rig, under, ground: shot.builds.find(({name}) => name === rig.name)!.at[1]};
	});
	const spotOf = ({effect, who, hand, thing, at, rise}: EffectPlan, t: number) => {
		const spot = new Vector3(...(at ?? [0, 0, 0]));
		if (thing) spot.copy(thingMiddle(world, thing, t));
		const wick = effect === 'flame_bend' && thing ? loose.get(thing)?.getObjectByName('wick') : undefined;
		if (wick) wick.visible = false, wick.getWorldPosition(spot);
		if (who) {
			const {figure, scale, plan: own} = actors.get(who)!;
			if (hand) (hand === 'left' ? figure.handL : figure.handR).getWorldPosition(spot);
			else if (effect === 'puff') spot.copy(walkAt(actors.get(who)!, t).place).setY(own.lift);
			else figure.head.localToWorld(spot.set(0, ['words', 'notes', 'confetti'].includes(effect) ? 1.9 : 0.2, 0)).setY(spot.y + (effect === 'words' ? 0.1 * scale : 0));
		}
		return spot.setY(spot.y + rise);
	};
	const effects = buildEffects(shot.effects, spotOf, (who) => actors.get(who)!.figure);
	scene.add(effects.group);
	const finish = buildFinish(renderer, scene, camera, around.exposure, around.air, centre);
	const face = new PointLight(FACE_LIGHT[shot.time]?.[0] ?? '#fff1de', FACE_LIGHT[shot.time]?.[1] ?? 3, 7, 1.6);
	scene.add(face);
	const toLens = new Vector3();
	const strength = face.intensity * (shot.place.indoors && shot.time !== 'night' ? 0.5 : 1);
	const lightFace = (look: Vector3) => {
		face.intensity = strength * Math.min(1, 3.6 / Math.max(1, camera.position.distanceTo(look))) ** 2; // a far picture is lit by the place, not by the lamp of a close one
		toLens.copy(camera.position).sub(look).setY(0).normalize();
		face.position.copy(look).addScaledVector(toLens, 1.9);
		face.position.x -= toLens.z * 1.3;
		face.position.z += toLens.x * 1.3;
		face.position.y += 0.75;
	};

	const spin = (name: string, object: Object3D, t: number) => {
		const {spins} = world.things.get(name)!.plan;
		const turning = object.getObjectByName('spinner');
		const s = spins ? Math.max(0, t - spins.t) : 0;
		const turned = spins ? spins.speed * Math.PI * 2 * (s - 0.35 * (1 - Math.exp(-s / 0.35))) : 0;
		if (turning) turning.rotation.y = 0.35 + 0.16 * Math.sin(t * 1.1) * Math.exp(-s * 3) + turned;
		else if (spins) object.rotateY(turned);
	};

	let before = -1e3;
	const played = (t: number) => {
		const warp = shot.warp;
		if (!warp) return t;
		const i = Math.max(0, Math.min(warp.length - 2, warp.findLastIndex(([at]) => t >= at)));
		const [[a, p], [b, q]] = [warp[i], warp[i + 1]];
		return p + ((q - p) * (t - a)) / (b - a);
	};
	const pose = (shown: number) => {
		const t = played(shown);
		const jumped = Math.abs(t - before) > 0.15;
		before = t;
		if (jumped) {   // who reaches for a thing in somebody else's hands needs that body in place first, or the first picture after a cut shows a jump
			for (let i = 0; i < 2; i++) pose(shown);   // body, thing in its hands, hands of the one who reaches
		}
		for (const rig of rigs.values()) if (!rig.worn()) rig.pose(t);
		for (const actor of actors.values()) {
			poseActor(world, actor, t);
			actor.figure.setFace(actor.plan.faces.findLast((entry) => t >= entry.t)?.face ?? 'smile');
		}
		for (const rig of rigs.values()) if (rig.worn()) rig.pose(t);
		for (const each of [...ropes, ...crowds, ...piles, ...birds]) each.pose(shot.stopped === undefined ? t : Math.min(t, shot.stopped));
		for (const [name, object] of loose) {
			const {spot, turned} = placeThing(world, name, t);
			object.position.copy(spot);
			object.quaternion.copy(turned);
			spin(name, object, t);
		}
		for (const {actor, under} of shades) {
			const off = Math.max(0, walkAt(actor, t).place.y - actor.plan.lift);
			(under.material as MeshBasicMaterial).opacity = SHADE * Math.max(0, 1 - off / 1.6);
			actor.figure.hips.getWorldPosition(under.position);
			under.position.y = actor.plan.lift + 0.006;
		}
		for (const {rig, under, ground} of rigShades) {
			(under.material as MeshBasicMaterial).opacity = SHADE * (1 - rig.airborne(t));
			under.position.set(rig.root.position.x, ground + 0.006, rig.root.position.z);
		}
		const focus = path.aim(camera, shown);
		lightFace(focus.look);
		for (const rig of rigs.values()) rig.pose(t);
		effects.shake(camera, t);
		for (const object of loose.values()) { const wick = object.getObjectByName('wick'); if (wick) wick.visible = true; }
		cold.value = effects.drained(t) > 0 ? Math.min(1, effects.drained(t) / 0.65) : 0;
		effects.pose(t, camera, focus.look);
		scene.updateMatrixWorld(true);
		return focus;
	};

	const draw = (t: number) => {
		const focus = pose(t);
		if (around.mirror) {
			around.mirror.time.value = shot.from + t;
			for (const object of around.dry) object.visible = false;
			around.mirror.draw(renderer, scene, camera);
			for (const object of around.dry) object.visible = true;
		}
		finish.draw(Math.round((shot.from + t) * plan.fps) * 0.37, focus, effects.drained(t), shot.from + Math.min(t, shot.stopped ?? t));   // the dust in the air holds still too
	};

	const ray = new Raycaster();
	const blockerOf = (figure: Figure) => {
		const eyes = new Vector3(0, 0.8, 0.6).applyMatrix4(figure.head.matrixWorld);
		const p = eyes.clone().project(camera);
		ray.setFromCamera(new Vector2(p.x, p.y), camera);
		ray.far = eyes.distanceTo(camera.position) - 0.08;
		const hit = ray.intersectObjects(scene.children, true).find(({object}) => object.visible && !object.userData.flat && !isSeenThrough(object) && !isPartOf(object, figure.root));
		if (!hit) return null;
		return [...actors.entries()].find(([, other]) => isPartOf(hit.object, other.figure.root))?.[0] ?? [...rigs.values()].find((rig) => isPartOfRig(hit.object, rig))?.name ?? 'something in the place';
	};
	const rounded = (p: Vector3) => p.toArray().map((v) => Math.round(v * 1000) / 1000);
	const wordsOn = (object: Object3D): BoxOnScreen | null => {
		const corners: Vector3[] = [];
		object.traverse((part) => {
			if (part.userData.words) corners.push(...(part.userData.words as Vector3[]).map((corner) => part.localToWorld(corner.clone())));
		});
		if (!corners.length || corners.some((corner) => corner.clone().applyMatrix4(camera.matrixWorldInverse).z > -camera.near)) return null;
		const seen = corners.map((corner) => corner.project(camera));
		const [xs, ys] = [seen.map(({x}) => ((x + 1) / 2) * width), seen.map(({y}) => ((1 - y) / 2) * height)];
		return [Math.min(...xs), Math.min(...ys), Math.max(...xs), Math.max(...ys)].map(Math.round) as BoxOnScreen;
	};
	const measureCrowd = () => {
		const seen = crowds.flatMap(({seen: people}) => people.flat().map((spot) => personOnScreen(camera, spot)));
		return {shown: seen.filter((each) => each === 'shown').length, blocks: seen.filter((each) => each === 'block').length, slivers: seen.flatMap((each, i) => (each === 'sliver' ? [i] : []))};
	};
	const passing = (actor: Actor, t: number) => actor.plan.moves.some(({move, t: from, length: lasts}) => ['hand_over', 'receive'].includes(move) && t >= from + 0.15 && t <= from + (lasts ?? 1.1) - 0.2);
	const people = () => [...actors.values()].map(({figure}) => figure.root as Object3D).concat(crowds.map(({group}) => group), [...rigs.values()].map(({root}) => root));
	const cold = {value: 0};   // a steel-blue edge on everybody held still, so that dark skin and dark cloth keep their shape when the colour goes
	if (shot.effects.some(({effect}) => effect === 'drain')) for (const root of people()) root.traverse((object) => {
		for (const material of [(object as Mesh).material ?? []].flat()) {
			if (!(material instanceof MeshStandardMaterial) || material.userData.rimmed) continue;
			material.userData.rimmed = true;
			material.onBeforeCompile = (shader) => {
				shader.uniforms.cold = cold;
				shader.fragmentShader = 'uniform float cold;\n' + shader.fragmentShader.replace('#include <opaque_fragment>', 'outgoingLight += vec3(0.22, 0.45, 1.0) * cold * pow(1.0 - saturate(dot(normalize(vViewPosition), normal)), 3.0) * 1.4;\n#include <opaque_fragment>');
			};
			material.needsUpdate = true;
		}
	});
	const wordSpots = (object: Object3D) => {
		const spots: Vector3[] = [];
		object.traverse((part) => {
			if (!part.userData.words) return;
			const [a, b, c, d] = (part.userData.words as Vector3[]).map((corner) => part.localToWorld(corner.clone()));
			for (const u of ACROSS) for (const v of DOWN) spots.push(a.clone().lerp(b, v).lerp(c.clone().lerp(d, v), u));
		});
		return spots;
	};
	const wordsBehind = (object: Object3D) => {
		const spots = wordSpots(object);
		if (!spots.length) return 0;
		const crowd = people();
		const hidden = spots.filter((spot) => {
			const p = spot.clone().project(camera);
			if (Math.abs(p.x) > 1 || Math.abs(p.y) > 1) return false;
			ray.setFromCamera(new Vector2(p.x, p.y), camera);
			ray.far = spot.distanceTo(camera.position) - 0.05;
			return ray.intersectObjects(crowd, true).length > 0;
		});
		return Math.round((hidden.length / spots.length) * 100) / 100;
	};
	const measureThings = (t: number, look: boolean) =>
		[...loose.entries(), ...[...rigs.values()].map((rig) => [rig.name, rig.root] as [string, Object3D]), ...partObjects.entries()].map(([name, object]) => {
			if (rigs.has(name) || partObjects.has(name)) {
				const box = screenBox(camera, object, width, height, true);
				return {name, box, words: null, behind: null, inside: shareInside(box, width, height), front: 1, holder: null};
			}
			const box = screenBox(camera, object, width, height);
			const toCamera = camera.position.clone().sub(object.getWorldPosition(new Vector3())).normalize();
			const front = new Vector3(0, 0, 1).transformDirection(object.matrixWorld).dot(toCamera);
			return {name, box, words: wordsOn(object), behind: look ? wordsBehind(object) : null, inside: shareInside(box, width, height), front: Math.round(front * 100) / 100, holder: holderOf(world, name, t)};
		});
	const measureCrossings = () => {
		const list = [...actors.entries()];
		const within = list.flatMap(([who, {figure}]) => crossingsWithin(figure).map((crossing) => ({who, other: null, ...crossing})));
		const between = list.flatMap(([who, {figure}], i) => list.slice(i + 1).map(([other, two]) => ({who, other, ...crossingBetween(figure, two.figure)})));
		return [...within, ...between].filter(({metres}) => metres > 0.04).map((crossing) => ({...crossing, metres: Math.round(crossing.metres * 100) / 100}));
	};
	const measure = (t: number, look: boolean) =>
		[...actors.entries()].map(([who, actor]) => {
			const {figure} = actor;
			const toCamera = camera.position.clone().sub(figure.head.getWorldPosition(new Vector3())).normalize();
			const front = new Vector3(0, 0, 1).transformDirection(figure.head.matrixWorld).dot(toCamera);
			const seenFrom = figure.head.worldToLocal(camera.position.clone()).sub(new Vector3(0, 0.75, 0));
			const tipped = Math.round(Math.atan2(seenFrom.y, Math.hypot(seenFrom.x, seenFrom.z)) * 100) / 100;
			const underChin = tipped < 0 ? Math.round(chinBand(camera, figure) * 100) / 100 : 0;
			const behindArms = passing(actor, t) ? Math.round(bodyBehindArms(figure, camera.position) * 100) / 100 : 0;
			const joints = [new Vector3(0, 1.2, 0.6).applyMatrix4(figure.head.matrixWorld), figure.handL.getWorldPosition(new Vector3()), figure.handR.getWorldPosition(new Vector3())].map(rounded);
			return {who, t, head: screenBox(camera, figure.head.getObjectByName('skull')!, width, height), body: screenBox(camera, figure.root, width, height), armsOut: armsOutUnasked(world, actor, t), front: Math.round(front * 100) / 100, tipped, underChin, behindArms, joints, hidden: look && front > 0.2 ? blockerOf(figure) : null};
		});

	const rigBlocker = (rig: Rig) => {
		const eyes = rig.face!.getWorldPosition(new Vector3());
		const p = eyes.clone().project(camera);
		ray.setFromCamera(new Vector2(p.x, p.y), camera);
		ray.far = eyes.distanceTo(camera.position) - 0.08 * Math.max(1, rig.scale);
		const hit = ray.intersectObjects(scene.children, true).find(({object}) => object.visible && !object.userData.flat && !isSeenThrough(object) && !isPartOfRig(object, rig));
		if (!hit) return null;
		return [...actors.entries()].find(([, other]) => isPartOf(hit.object, other.figure.root))?.[0] ?? [...rigs.values()].find((other) => isPartOfRig(hit.object, other))?.name ?? 'something in the place';
	};
	const UPPER: BodyPart[] = ['head', 'torso', 'armL', 'armR'];
	const ALL: BodyPart[] = ['head', 'torso', 'armL', 'armR', 'legL', 'legR'];
	const measureBuilds = (t: number, look: boolean) =>
		[...rigs.values()].map((rig) => {
			const box = screenBox(camera, rig.root, width, height, true);
			const face = rig.face
				? (() => {
						const head = screenBox(camera, rig.face, width, height);
						const toCamera = camera.position.clone().sub(rig.face.getWorldPosition(new Vector3())).normalize();
						const front = new Vector3(0, 0, 1).transformDirection(rig.face.matrixWorld).dot(toCamera);
						return {head, front: Math.round(front * 100) / 100, hidden: look && front > 0.2 ? (rigBlocker(rig) ?? '') : null};
					})()
				: null;
			const grounded = rig.airborne(t) < 0.05;
			const crossings = look
				? [
						...rig.crossingsWithin().map(({parts, metres}) => ({other: null as string | null, parts, metres: Math.round(metres * 100) / 100})),
						...[...actors.entries()].filter(([who]) => wearers.get(rig.name) !== who).map(([who, {figure}]) => {
							const rides = riders.get(who) === rig.name;
							const worst = rig.depthOfPoints(pointsOf(figure, rides ? UPPER : ALL));
							return {other: who, parts: `${who}'s ${worst.theirs} in ${worst.ours}`, metres: Math.round(worst.metres * 100) / 100};
						}),
					].filter(({metres}) => metres > 0.02)
				: [];
			return {name: rig.name, box, inside: shareInside(box, width, height), tall: Math.round(rig.tall * 100) / 100, face, sunk: grounded ? Math.round(rig.sunk() * 100) / 100 : 0, crossings};
		});

	const subjectAt = (t: number) => {
		const key = shot.camera.keys.reduce((found, each) => (each.t <= t + 1e-6 ? each : found), shot.camera.keys[0]);
		const name = key.on ?? (typeof key.focus === 'string' ? key.focus : null);
		if (!name) return null;
		return {name, spot: pointOf(world, actors.has(name) ? {who: name} : {thing: name}, t)};
	};
	const viewBlocked = (t: number) => {
		const subject = subjectAt(t);
		if (!subject) return null;
		const toCamera = camera.position.clone().sub(subject.spot);
		const gap = toCamera.length();
		if (gap < 0.3) return null;
		ray.set(subject.spot, toCamera.normalize());
		ray.near = 0.15;
		ray.far = gap - camera.near;
		const bodies = [...people(), ...(loose.has(subject.name) ? [loose.get(subject.name)!] : [])];
		const hit = ray.intersectObjects(scene.children, true).find(({object}) => object.visible && (object as Mesh).isMesh && !object.userData.flat && !isSeenThrough(object) && !bodies.some((body) => isPartOf(object, body)) && !isPartOf(object, effects.group));
		ray.near = 0;
		if (!hit) return null;
		return [...loose.entries()].find(([, object]) => isPartOf(hit.object, object))?.[0] ?? (hit.object.name ? `the place's ${hit.object.name}` : 'a wall or something else in the place');
	};
	const talkers = () => [
		...[...actors.entries()].map(([who, {figure}]) => ({who, crown: screenBox(camera, figure.head, width, height), head: screenBox(camera, figure.head.getObjectByName('skull')!, width, height)})),
		...[...rigs.values()].map((rig) => ({who: rig.name, crown: screenBox(camera, rig.root, width, height, true), head: rig.face ? screenBox(camera, rig.face, width, height) : screenBox(camera, rig.root, width, height, true)})),
	];

	const heardFrom = (actor: Actor, t: number) => {
		path.aim(camera, t);
		const spot = walkAt(actor, t).place;
		const pan = spot.clone().project(camera).x;
		return {t, heavy: actor.figure.look.standing.drop > 0, on: [spot.x, spot.z].map((v) => Math.round(v * 100) / 100), pan: Math.round(Math.max(-1, Math.min(1, pan)) * 50) / 100, near: -Math.round(Math.min(14, Math.max(0, spot.distanceTo(camera.position) - 4) * 1.2))};
	};
	const swings = () => {
		const pace = 1 / 30;
		const turnedIn = (t: number) => {
			path.aim(camera, t);
			const [spot, way] = [camera.position.clone(), camera.getWorldDirection(new Vector3())];
			const focus = path.aim(camera, t + pace);
			return (camera.position.distanceTo(spot) / Math.max(1.5, focus.distance) + camera.getWorldDirection(new Vector3()).angleTo(way)) / pace;
		};
		const speeds = Array.from({length: Math.max(0, Math.floor(length / pace) - 1)}, (_, i) => turnedIn(i * pace));
		return speeds.flatMap((speed, i) => {
			const t = i * pace;
			const top = speeds.slice(Math.max(0, i - 12), i + 13).every((other) => other <= speed);
			return top && speed > SWING && t > 0.35 && length - t > 0.25 ? [Math.round(t * 1000) / 1000] : [];
		});
	};
	const heardAt = (spot: Vector3, t: number, heavy: boolean) => {
		path.aim(camera, t);
		const pan = spot.clone().project(camera).x;
		return {t, heavy, on: [spot.x, spot.z].map((v) => Math.round(v * 100) / 100), pan: Math.round(Math.max(-1, Math.min(1, pan)) * 50) / 100, near: -Math.round(Math.min(14, Math.max(0, spot.distanceTo(camera.position) - 4) * 1.2))};
	};
	const rigSteps = () => [...rigs.values()].flatMap((rig) => rig.steps(length).map(({t, spot}) => heardAt(spot, t, rig.tall > 2.5)));
	const rigLandings = () => [...rigs.values()].flatMap((rig) => rig.landings().filter((t) => t < length).map((t) => heardAt(rig.placeAt(t).spot, t, true)));
	const noises = () => ({swings: swings(), steps: [...[...actors.values()].flatMap((actor) => footsteps(actor, length).map((t) => heardFrom(actor, t))), ...rigSteps()].sort((a, b) => a.t - b.t), landings: [...[...actors.values()].flatMap((actor) => landings(actor).map((t) => heardFrom(actor, t))), ...rigLandings()].sort((a, b) => a.t - b.t)});

	const report = () => ({...noises(), bodies: [...actors.entries()].map(([who, actor]) => ({who, ...bodyRatio(actor.figure)})), reaches: reachMisses(world), contacts: contactsIn(world).filter(({t}) => t >= -0.02 && t < length).map((each) => ({...each, ...heardAt(new Vector3(...each.spot), each.t, false)})), mouths: [...rigs.values()].flatMap((rig) => mouthFault(rig) ?? [])});

	const boxOf = (who: string, part: 'head' | 'body' | 'skull'): BoxOnScreen => {
		const rig = rigs.get(who);
		if (rig) return screenBox(camera, part !== 'body' && rig.face ? rig.face : rig.root, width, height, true);
		const {figure} = actors.get(who)!;
		if (part === 'skull') {   // the head itself, without the brim, the bun or the crown
			const spots = [[-1, -1], [1, 1]].map(([x, y]) => figure.head.localToWorld(new Vector3(0, 0.7, 0)).add(new Vector3(x!, y!, 0).multiplyScalar(0.3 * actors.get(who)!.scale).applyQuaternion(camera.quaternion)));
			if (spots[0]!.clone().applyMatrix4(camera.matrixWorldInverse).z > -camera.near) return [-1, -1, -1, -1];
			const [low, high] = spots.map((spot) => spot.project(camera));
			return [((low!.x + 1) / 2) * width, ((1 - high!.y) / 2) * height, ((high!.x + 1) / 2) * width, ((1 - low!.y) / 2) * height].map(Math.round) as BoxOnScreen;
		}
		return screenBox(camera, part === 'head' ? figure.head : figure.root, width, height);
	};
	// A film crew carries away whatever stands between the lens and the actors, for that one shot.
	const remove = (hit: Intersection) => {
		const many = hit.object as InstancedMesh;
		if (many.isInstancedMesh && hit.instanceId !== undefined) {
			many.setMatrixAt(hit.instanceId, new Matrix4().makeScale(0, 0, 0));
			many.instanceMatrix.needsUpdate = true;
			many.computeBoundingSphere();
		} else hit.object.visible = false;
		struck.push(hit.object.name || hit.object.parent?.name || hit.object.type);
	};
	const strike = () => {
		const seen = [...new Set(shot.camera.keys.flatMap((key) => [key.on, ...(key.include ?? [])]))].filter((who): who is string => Boolean(who) && actors.has(who!));
		if (!seen.length || !(shot.place.backdrop.length + shot.place.scatter.length + (shot.place.things ?? []).length)) return;
		const ours = [...people(), ...loose.values()];
		for (const u of [0.02, 0.35, 0.7, 0.98]) {
			pose(length * u);
			scene.updateMatrixWorld(true);
			for (const x of [-0.8, -0.3, 0.3, 0.8]) for (const y of [-0.95, -0.6, -0.2]) {   // and nothing big right under the lens
				ray.setFromCamera(new Vector2(x, y), camera);
				ray.far = 2.4;
				const hit = ray.intersectObjects(scene.children, true).find(({object, point}) => object.visible && (object as Mesh).isMesh && !object.userData.flat && point.y > 0.12);
				if (hit && !isSeenThrough(hit.object) && !ours.some((body) => isPartOf(hit.object, body))) remove(hit);
			}
			for (const who of seen) for (const high of [0.4, 0.85, 1.35]) {
				const {place} = walkAt(actors.get(who)!, length * u);
				const spot = place.setY(place.y + high * actors.get(who)!.scale);
				for (let pass = 0; pass < 6; pass++) {
					const toCamera = camera.position.clone().sub(spot);
					ray.set(spot, toCamera.clone().normalize());
					ray.near = 0.3;
					ray.far = toCamera.length() - 0.02;
					const hit = ray.intersectObjects(scene.children, true).find(({object, point}) => object.visible && (object as Mesh).isMesh && !object.userData.flat && point.y > 0.12 && !isSeenThrough(object) && !ours.some((body) => isPartOf(object, body)));
					ray.near = 0;
					if (!hit) break;
					remove(hit);
				}
			}
		}
	};
	if (shot.camera.eyes_of) actors.get(shot.camera.eyes_of)!.figure.root.visible = false;   // we are looking out of this head
	// Who stands between the lens and somebody's face (of three rays, two are stopped).
	const crossedBy = (who: string, t: number) => {
		const {figure, scale} = actors.get(who)!;
		const head = figure.head.localToWorld(new Vector3(0, 0.7, 0));
		const stopped = [-0.16, 0, 0.16].flatMap((aside) => {
			const spot = head.clone().addScaledVector(new Vector3(1, 0, 0).applyQuaternion(camera.quaternion), aside * scale);
			const way = camera.position.clone().sub(spot);
			ray.near = 0;
			ray.far = way.length();
			ray.set(spot, way.normalize());
			const other = [...actors.entries()].find(([name, each]) => name !== who && each.figure.root.visible && ray.intersectObject(each.figure.root, true).length);
			return other ? [other[0]] : [];
		});
		return stopped.length > 1 ? stopped[0] : null;
	};
	const struck: string[] = [];
	strike();
	if (struck.length) console.log(`struck from ${shot.name}: ${[...new Set(struck)].join(', ')} (${struck.length})`);
	return {crossedBy, pose, draw, measure, measureThings, measureBuilds, measureCrowd, measureCrossings, viewBlocked, talkers, report, boxOf, camera, world, grips: (t: number) => gripsAt(world, t), thingSpots: (t: number) => [...loose.keys()].map((name) => ({name, spot: placeThing(world, name, t).spot.toArray(), moving: holderOf(world, name, t) !== null}))};
};
