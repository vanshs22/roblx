import {type Box3, Matrix4, Quaternion, Vector3} from 'three';
import {BODY, type Figure, HAND, type Joint, type Limb, type Place, type Pose, SHOULDER, STUD} from './body';
import {bentPoint} from './bend';
import {clearArms} from './overlap';
import type {FigurePlan, MovePlan, Target, ThingPlan, Vec3} from './plan';
import type {Rope} from './ropes';

import {ARM, armOf, type Act, blend, type Body, clamp, feet, handAt, JOINTS, MOOD_POSTURE, MOVES, POSTURE, smooth, type Spec, stepTo, TAU, wave} from './poses';

export {clamp, smooth};
const DEG = Math.PI / 180;
const UP = new Vector3(0, 1, 0);
const AHEAD = new Vector3(0, 0, 1);
const SIDEWAYS = new Vector3(1, 0, 0);
const swoop = (u: number) => {
	const t = clamp(u);
	return t < 0.5 ? 4 * t * t * t : 1 - (-2 * t + 2) ** 3 / 2;
};
const settle = (u: number) => {
	const t = clamp(u);
	return 1 - (1 - t) ** 3 * (1 + 1.9 * t);
};

export const MOVE_NAMES = Object.keys(MOVES).filter((name) => name !== 'receive');
const GRAB = 0.5;
const PASS = 0.75;   // in a handover both hold it first; it changes owner here
export const grabTime = (move: string) => (move === 'hand_over' || move === 'receive' ? PASS : GRAB);
const CARRY: Joint = {x: -0.3, bend: 1.3};

type Grip = 'top' | 'pole' | 'hang';
const GRIPS: Record<string, Grip> = {umbrella: 'pole', balloon: 'pole', flower: 'pole', placard: 'pole', key: 'pole', note_card: 'pole', bell: 'hang', basket: 'hang', lantern: 'hang', lunchbox: 'hang', rope_coil: 'hang'};
const LIES_FLAT = ['letter', 'phone', 'note_card', 'key', 'rope_coil'];
const FLAT = new Quaternion().setFromAxisAngle(new Vector3(1, 0, 0), -Math.PI / 2);
const HANG: Record<string, number> = {bell: 0.36, lantern: 0.38, basket: 0.44, rope_coil: 0.5, lunchbox: 0.5};

type Holder = {who: string; hand: 'left' | 'right'};
// flight: the thing leaves a hand and travels to spot; how: which event made this entry (for sounds and checks)
type Flight = {from: Vector3 | null; lasts: number; up: number; spins: number; caught?: boolean};
export type Keeping = {t: number; holder: Holder | null; spot: Vector3 | null; flight?: Flight; how?: string};

type Leg = {from: Vector3; to: Vector3; start: number; end: number; speed: number; distance: number; phase: number; turns: number; stride: number; floats?: boolean; hop?: boolean; bend?: number};
type Heading = {t: number; angle: number; length: number};

export type Actor = {
	plan: FigurePlan;
	figure: Figure;
	scale: number;
	seed: number;
	legs: Leg[];
	headings: Heading[];
	stances: {t: number; move: MovePlan; spec: Spec}[];
	gestures: {t: number; move: MovePlan; spec: Spec; length: number}[];
	looks: {t: number; target: Target | null; high?: boolean}[];
	reach: Map<MovePlan, Pose>;
	moods: {t: number; posture: Pose | null}[];
	carry: Map<string, Vector3>;
	carrier?: (t: number) => {spot: Vector3; turn: number};
};

const ramped = (u: number, edge: number) => {
	if (edge <= 0) return u;
	const full = 1 - edge;
	const start = (x: number) => (edge * (x ** 3 - x ** 4 / 2)) / full;   // the speed itself comes and goes softly
	if (u < edge) return start(u / edge);
	if (u > 1 - edge) return 1 - start((1 - u) / edge);
	return (u - edge / 2) / full;
};

const headingTo = (from: Vector3, to: Vector3) => Math.atan2(to.x - from.x, to.z - from.z);

const nearestTurn = (from: number, to: number) => {
	let d = (to - from) % TAU;
	if (d > Math.PI) d -= TAU;
	if (d < -Math.PI) d += TAU;
	return from + d;
};

const FLOAT_SPEED = 1.7;

const FELT_FOR = 0.45;
const moodsOf = (plan: FigurePlan) => {
	const out: Actor['moods'] = [];
	let last: string | null = null;
	for (const {t, face} of plan.faces) {
		if (face.startsWith('blink')) continue;
		const mood = face.startsWith('talk') ? (face.split('~')[1] ?? null) : face;
		if (mood === null || mood === last) continue;
		last = mood;
		out.push({t, posture: POSTURE[MOOD_POSTURE[mood]] ?? null});
	}
	return out;
};

export const castActor = (plan: FigurePlan, figure: Figure, scale: number, seed: number): Actor => {
	const actor: Actor = {plan, figure, scale, seed, legs: [], headings: [{t: -1e3, angle: plan.facing * DEG, length: 0.01}], stances: [{t: -1e3, move: {t: -1e3, move: 'stand', length: null}, spec: MOVES.stand}], gestures: [], looks: [{t: -1e3, target: null}], reach: new Map(), moods: moodsOf(plan), carry: new Map()};
	let spot = new Vector3(plan.at[0], plan.lift, plan.at[1]);
	let phase = 0;
	const addHeading = (t: number, angle: number, length: number) => actor.headings.push({t, angle: nearestTurn(actor.headings[actor.headings.length - 1].angle, angle), length});
	plan.moves.forEach((move, i) => {
		const spec = MOVES[move.move];
		const next = plan.moves.slice(i + 1).find((later) => MOVES[later.move].stance);
		if (spec.floats) {
			const high = plan.lift + (move.height ?? 2);
			const to = new Vector3(move.to?.[0] ?? spot.x, high, move.to?.[1] ?? spot.z);
			const from = move.t <= 0 ? spot.clone().setY(high) : spot;
			const length = move.length ?? Math.max(0.9, from.distanceTo(to) / FLOAT_SPEED);
			actor.legs.push({from, to, start: move.t, end: move.t + length, speed: FLOAT_SPEED, distance: 0, phase, turns: 0, stride: 1, floats: true});
			actor.stances.push({t: move.t === 0 ? -1 : move.t, move, spec});
			if (move.facing !== undefined) addHeading(move.t, move.facing * DEG, 0.8);
			spot = to;
			if (high <= plan.lift) actor.stances.push({t: move.t + length - 0.15, move: {t: move.t + length, move: 'stand', length: null}, spec: MOVES.stand});
			return;
		}
		if (move.move === 'launched' && move.to) {   // thrown through the air: no steps, still facing the way it came from
			const to = new Vector3(move.to[0], plan.lift, move.to[1]);
			actor.legs.push({from: spot, to, start: move.t, end: move.t + (move.length ?? 0.6), speed: 0, distance: 0, phase, turns: 0, stride: 1, hop: true});
			actor.stances.push({t: move.t, move, spec});
			spot = to;
			return;
		}
		if (spec.travels && move.to) {
			const to = new Vector3(move.to[0], plan.lift, move.to[1]);
			const distance = spot.distanceTo(to);
			const speed = move.speed ?? spec.travels.speed;
			const length = move.length ?? distance / speed;
			if (distance > 0.02 && !spec.travels.keeps) addHeading(move.t - 0.12, headingTo(spot, to), Math.min(0.42, length));
			// Half strides come out whole, so every walk starts and ends with the feet together: no slide, no foot left behind.
			const steps = Math.max(1, Math.round(distance / ((spec.travels.stride * scale) / 2)));
						actor.legs.push({from: spot, to, bend: move.bend, start: move.t, end: move.t + length, speed, distance, phase, turns: steps * Math.PI, stride: (2 * distance) / steps});
			actor.stances.push({t: move.t, move, spec});
			spot = to;
			phase += steps * Math.PI;
			if (!next || next.t > move.t + length + 0.02) actor.stances.push({t: move.t + length - 0.06, move: {t: move.t + length, move: 'stand', length: null}, spec: MOVES.stand});
			if (move.facing !== undefined) addHeading(move.t + length - 0.1, move.facing * DEG, 0.4);
			return;
		}
		if (move.facing !== undefined) addHeading(move.t, move.facing * DEG, move.length ?? 0.45);
		if (move.move === 'look' || (move.move === 'point' && move.high)) actor.looks.push({t: move.t === 0 ? -1 : move.t, target: move.target ?? (move.move === 'point' ? 'camera' : null), high: move.high});
		if (spec.stance) {
			actor.stances.push({t: move.t === 0 && !spec.hits ? -1 : move.t, move, spec});
			return;
		}
		if (move.move === 'jump' && move.to) {
			const to = new Vector3(move.to[0], plan.lift, move.to[1]);
			if (move.facing === undefined && spot.distanceTo(to) > 0.05) addHeading(move.t - 0.1, headingTo(spot, to), 0.3);
			actor.legs.push({from: spot, to, start: move.t + 0.24, end: move.t + 0.74, speed: 0, distance: 0, phase, turns: 0, stride: 1, hop: true});
			spot = to;
		}
		actor.gestures.push({t: move.t, move, spec, length: move.length ?? spec.length});
	});
	return actor;
};

export const stoppedTime = (actor: Actor, t: number) => (actor.plan.frozen && t >= actor.plan.frozen[0] ? actor.plan.frozen[1] : t);

export const walkAt = (actor: Actor, shown: number) => {
	const t = stoppedTime(actor, shown);
	if (actor.carrier) return {place: actor.carrier(t).spot, phase: 0, stride: 1, speed: 0, way: null};
	let place = new Vector3(actor.plan.at[0], actor.plan.lift, actor.plan.at[1]);
	let [phase, stride, speed, way] = [0, 1, 0, null as number | null];
	for (const leg of actor.legs) {
		if (t < leg.start) break;
		const span = Math.max(0.01, leg.end - leg.start);
		const u = leg.hop ? clamp((t - leg.start) / span) : ramped(clamp((t - leg.start) / span), leg.floats ? 0.4 : Math.min(0.42, Math.max(0.24, 0.13 * leg.speed) / span));
		place = leg.from.clone().lerp(leg.to, u);
		const aside = leg.bend ? new Vector3(leg.from.z - leg.to.z, 0, leg.to.x - leg.from.x).normalize() : null;   // round somebody who stands in the way
		if (aside) place.addScaledVector(aside, leg.bend! * Math.sin(Math.PI * u) ** 2);
		phase = leg.phase + leg.turns * u;
		stride = leg.stride / (STUD * actor.scale);
		speed = leg.speed;
		way = leg.distance > 0.02 ? headingTo(leg.from, aside ? leg.to.clone().addScaledVector(aside, leg.bend! * Math.PI * Math.sin(2 * Math.PI * u)) : leg.to) : null;
	}
	return {place, phase, stride, speed, way};
};

// How fast the body really moves, and how hard it speeds up or brakes, along the way it faces.
const pushAt = (actor: Actor, t: number) => {
	const d = 0.22;   // a body gathers and brakes over a moment, never in a jerk
	const [a, b, c] = [walkAt(actor, t - d).place, walkAt(actor, t).place, walkAt(actor, t + d).place];
	const turn = turnAt(actor, t);
	const ahead = new Vector3(Math.sin(turn), 0, Math.cos(turn));
	return {speed: c.clone().sub(a).setY(0).length() / (2 * d), push: c.clone().add(a).addScaledVector(b, -2).dot(ahead) / (d * d)};
};

export const turnAt = (actor: Actor, shown: number) => {
	const t = stoppedTime(actor, shown);
	let angle = actor.headings[0].angle;
	for (const heading of actor.headings) if (t >= heading.t) angle += (heading.angle - angle) * smooth((t - heading.t) / Math.max(0.01, heading.length));
	return angle + (actor.carrier ? actor.carrier(t).turn : 0);
};

const add = (pose: Pose, name: (typeof JOINTS)[number], by: Joint) => {
	const joint = (pose[name] ?? {}) as Joint;
	const sum: Record<string, number> = {...(joint as Record<string, number>)};
	for (const [key, v] of Object.entries(by as Record<string, number>)) sum[key] = (sum[key] ?? 0) + v;
	pose[name] = sum;
};

const breathe = (pose: Pose, s: number, seed: number) => {
	const slow = 2.6 + (seed % 5) * 0.23;
	add(pose, 'chest', {x: wave(s, slow * 0.62, 0.022, seed), y: wave(s, slow * 1.9, 0.045, seed * 2), z: wave(s, slow, 0.026, seed)});
	add(pose, 'head', {x: wave(s, slow * 0.8, 0.035, seed * 3), y: wave(s, slow * 1.5, 0.075, seed), z: wave(s, slow * 1.2, 0.04, seed * 1.7)});
	add(pose, 'armL', {x: wave(s, slow * 0.9, 0.05, seed * 1.3), z: 0.012 + wave(s, slow * 0.62, 0.012, seed)});
	add(pose, 'armR', {x: wave(s, slow * 1.1, 0.05, seed * 2.1), z: -0.012 - wave(s, slow * 0.62, 0.012, seed)});
	const sway = wave(s, slow * 1.7, 0.045, seed);
	pose.hips = {...pose.hips, shift: (pose.hips?.shift ?? 0) + sway, z: (pose.hips?.z ?? 0) + sway * 0.4};
};

// Shoulder and elbow together, so the end of the arm is exactly on the spot. The elbow always hangs the same way
// (down, back and a little out), so the arm never flips however the hand travels. twist > 0 lifts the elbow outwards.
const aimArm = (limb: Limb, to: Vector3, twist = 0.35, stiff = false, plain = false): {turn: Quaternion; bend: number} => {
	const side = limb === 'L' ? 1 : -1;
	const far = Math.max(to.length(), 1e-4);
	let [low, top] = [0, stiff ? 0 : ARM.most];
	for (let i = 0; i < 20 && top > 0; i++) {
		const middle = (low + top) / 2;
		if (handAt(side, middle).length() > far) low = middle;
		else top = middle;
	}
	const frame = (along: Vector3, elbow: Vector3) => {
		const y = along.clone().normalize();
		const z = elbow.clone().addScaledVector(y, -elbow.dot(y)).normalize();
		return new Matrix4().makeBasis(new Vector3().crossVectors(y, z), y, z);
	};
	// plain: the shortest turn from hanging. A blow aimed upward runs along the elbow's usual way, which would roll the arm into the chest.
	if (plain) return {turn: new Quaternion().setFromUnitVectors(handAt(side, low).normalize(), to.clone().normalize()), bend: low};
	const own = frame(handAt(side, low), new Vector3(0, 0, -1));
	const wanted = frame(to, new Vector3(side * (0.25 + 0.7 * twist), -0.75, -0.6));
	return {turn: new Quaternion().setFromRotationMatrix(wanted.multiply(own.transpose())), bend: low};
};

const corner = new Vector3();
const touching = ({drop, toe}: Figure['look']['standing']) => [-1, 1].flatMap((x) => [...[0, -0.5, -0.95, -1.4].flatMap((y) => [-0.5, 0.5].map((z) => new Vector3(x * 0.5, y, z))), ...[-0.5, 0.5 + toe].map((z) => new Vector3(x * 0.5, -BODY.leg.h - 0.025 - drop, z))]);

const lowestOf = (figure: Figure, seated: boolean) => {
	let low = Infinity;
	const points = touching(figure.look.standing).filter(({y}) => !seated || y > -0.9);
	for (const [pivot, bender, side] of [[figure.legL, figure.bends.legL, -1], [figure.legR, figure.bends.legR, 1]] as const) {
		for (const c of points) {
			corner.copy(c).setX(c.x + side * (BODY.leg.w / 2));
			low = Math.min(low, bender.point(corner).applyMatrix4(pivot.matrixWorld).y);
		}
	}
	return low;
};

const plant = (figure: Figure, floor: number, {seated = 0, high = 0, hold = 0}: {seated?: number; high?: number; hold?: number} = {}) => {
	const all = lowestOf(figure, false);
	const down = floor - (seated > 0 ? all + (lowestOf(figure, true) - all) * seated : all);   // little by little: a body that gets up never hops
	const kept = floor + high * figure.root.scale.y - BODY.leg.h * figure.root.scale.y - figure.root.position.y;
	figure.root.position.y += hold > 0 ? down + Math.max(0, kept - down) * hold : down;
	figure.root.updateMatrixWorld(true);
};

export type Moving = {place: (t: number) => {spot: Vector3; turned: Quaternion}; aim: (t: number) => Vector3; turn: (t: number) => number; head?: number | null; box?: (t: number) => Box3};

export type World = {
	actors: Map<string, Actor>;
	things: Map<string, Item>;
	sizes: Map<string, {middle: Vector3; half: Vector3}>;
	camera: (t: number) => Vector3;
	ropes: Map<string, Rope>;
	posing: Set<Actor>;
	clock: number;
};

const EYE = 1.5;

// Where the head really is, whatever the body is doing.
export const headAt = (world: World, who: string, t: number) => {
	const actor = world.actors.get(who)!;
	poseActor(world, actor, t);
	actor.figure.root.updateMatrixWorld(true);
	return actor.figure.head.localToWorld(new Vector3(0, 0.55, 0));
};

export const pointOf = (world: World, target: Target, t: number): Vector3 => {
	if (target === 'camera') return world.camera(t);
	if (Array.isArray(target)) return new Vector3(...(target as Vec3));
	if ('who' in target) {
		const actor = world.actors.get(target.who)!;
		const {place} = walkAt(actor, t);
		if (floatingAt(actor, t) > 0 && !world.posing.has(actor)) {
			poseActor(world, actor, t);
			return actor.figure.head.localToWorld(new Vector3(0, 0.72, 0));
		}
		const up = smooth([0, 1, 2, 3, 4, 5].reduce((sum, i) => sum + uprightness(actor, t - i * 0.07), 0) / 6);   // on the way down everybody's eyes and aim go down with them, without a jump
		return place.setY(place.y + seatOf(actor, t) + (0.85 + (EYE - 0.85) * up) * actor.scale);
	}
	const item = world.things.get(target.thing)!;
	if (item.moving) return item.moving.aim(t);
	const keep = keepingAt(item.keeping, t);
	if (keep.spot) return keep.spot.clone();
	const spot = easyReach(world.actors.get(keep.holder!.who)!, t, limbOf(keep.holder!.hand));
	return spot.setY(spot.y - 0.2);
};

// A blow or a fall may be sudden. Everything else takes the time an arm needs.
const hard = (spec: Spec) => Boolean(spec.strikes || spec.low);
const easeIn = (spec: Spec) => (hard(spec) ? spec.enter : Math.max(spec.enter, spec.wide ? 0.46 : spec.travels ? 0 : 0.36));

const stanceAt = (actor: Actor, t: number) => {
	const live = actor.stances.filter((stance) => t >= stance.t);
	return live.map((stance, i) => ({...stance, w: i === 0 ? 1 : smooth((t - stance.t) / Math.max(easeIn(stance.spec), live[i - 1].spec.wide && !hard(stance.spec) ? 0.5 : 0))}));
};

const uprightness = (actor: Actor, t: number) => stanceAt(actor, t).reduce((up, {spec, w}) => up + ((spec.low ? 0 : 1) - up) * w, 1);

const straddleAt = (actor: Actor, t: number) => stanceAt(actor, t).reduce((w, {spec, w: by}) => w + ((spec.straddle ? 1 : 0) - w) * by, 0);

const floatingAt = (actor: Actor, t: number) => stanceAt(actor, t).reduce((w, {spec, w: by}) => w + ((spec.floats ? 1 : 0) - w) * by, 0);

const keepingAt = (list: Keeping[], t: number) => list.findLast((entry) => t >= entry.t) ?? list[0];

const limbOf = (hand: 'left' | 'right'): Limb => (hand === 'left' ? 'L' : 'R');
const sideOf = (move: MovePlan): 1 | -1 => (move.hand === 'left' ? 1 : -1);
const handPoint = (figure: Figure, limb: Limb) => (limb === 'L' ? figure.handL : figure.handR).getWorldPosition(new Vector3());
export const handOf = (figure: Figure, hand: 'left' | 'right') => handPoint(figure, limbOf(hand));

const PASSED = 0.2;

const easyReach = (actor: Actor, t: number, limb: Limb) => {
	const turn = turnAt(actor, t);
	const side = (limb === 'L' ? 1 : -1) * (SHOULDER.x + HAND.x) * STUD * actor.scale;
	const ahead = Math.abs(HAND.y) * STUD * actor.scale;
	return walkAt(actor, t)
		.place.add(new Vector3(Math.cos(turn) * side + Math.sin(turn) * ahead, 0, -Math.sin(turn) * side + Math.cos(turn) * ahead))
		.setY(actor.plan.lift + 1.05 * actor.scale);
};

// ---- things in hands -------------------------------------------------------------------------------------------
// Small things ride on one hand. Everything else has a carrying place on the body, and the hands are solved onto its
// sides every frame, so nothing can come loose from the hands.
type Stow = {t: number; slot: 'back' | 'waist' | null};
type Item = {plan: ThingPlan; keeping: Keeping[]; moving?: Moving; stows?: Stow[]};
// Worn on the back or the belt: how far the thing is on its way there, and how much a hand still holds it.
const SWING = 0.6;
const stowOf = (item: Item, t: number): {slot: 'back' | 'waist' | null; way: number; hold: number} => {
	const i = (item.stows ?? []).findLastIndex((each) => t >= each.t);
	const start = item.plan.worn ?? null;
	if (i < 0) return start ? {slot: start, way: 1, hold: 0} : {slot: null, way: 0, hold: 1};
	const {t: from, slot} = item.stows![i];
	const s = t - from;
	if (slot) return {slot, way: smooth(s / SWING), hold: 1 - smooth((s - SWING) / 0.42)};
	const was = item.stows![i - 1]?.slot ?? start ?? 'back';
	return {slot: was, way: 1 - smooth((s - 0.35) / SWING), hold: smooth(s / 0.4)};
};
const slotAt = (slot: 'back' | 'waist', h: Vector3, side: number) => (slot === 'back' ? new Vector3(0, Math.min(0.35, 1.05 - h.y), -(0.62 + h.z)) : new Vector3(side * (1.12 + h.x), -1.0, 0.1));
export type Carry = 'hand' | 'both' | 'shoulder' | 'under_arm' | 'drag';
const NO_SIZE = {middle: new Vector3(0, 0.15, 0), half: new Vector3(0.15, 0.15, 0.15)};
const sizeOf = (world: World, item: Item) => world.sizes.get(item.plan.name!) ?? NO_SIZE;
export const carryOf = (world: World, item: Item): Carry => (item.plan.carry === 'under_arm' && sizeOf(world, item).half.x > 0.2 ? 'both' : item.plan.carry) ?? (GRIPS[item.plan.thing] || (sizeOf(world, item).half.x < 0.2 && (item.plan.weight ?? 0) < 0.4) ? 'hand' : 'both');
const weightOf = (item: Item) => item.plan.weight ?? 0.15;
const sideFor = (hand: 'left' | 'right') => (hand === 'left' ? 1 : -1);

const ARMS_LONG = 1.54;
// Where the middle of the thing sits, in the chest's own space (studs).
const anchorOf = (world: World, actor: Actor, item: Item, hand: 'left' | 'right', t: number) => {
	const h = sizeOf(world, item).half.clone().divideScalar(STUD * actor.scale);
	const style = carryOf(world, item);
	const side = sideFor(hand);
	const rest = style === 'shoulder' ? new Vector3(side * 1.45, BODY.torso.h + 0.02 + h.y, -0.1) : style === 'under_arm' ? new Vector3(side * (1.04 + h.x), 0.75, 0.15) : new Vector3(0, Math.max(0.2, Math.min(0.95 - 0.4 * weightOf(item), 1.6 - h.y)), 0.6 + h.z * 0.88);   // low enough to leave the face clear
	for (const {t: from, move, spec, length} of actor.gestures) {
		const s = t - from;
		if (s <= 0 || s >= length) continue;
		if (move.move === 'hold_up') rest.lerp(new Vector3(0, Math.min(1.45, 1.75 - h.y), 0.95 + h.z * 0.75), smooth(s / 0.35) * smooth((length - s) / 0.4));
		if (move.move === 'throw') {
			const at = spec.strikes!;
			rest.lerp(new Vector3(0, 2.75 + h.y * 0.3, 0.35), smooth(s / (at - 0.16))).lerp(new Vector3(0, 2.2, 1.0 + h.z), smooth((s - at + 0.16) / 0.16));
			rest.z += 0.6 * Math.sin(Math.PI * clamp(s / (at - 0.16), 0, 1)) ** 2;   // up in front of the face, not through it
		}
	}
	const stow = stowOf(item, t);
	const settled = (at: Vector3) => {   // round the shoulder, never through the body
		if (!stow.slot || stow.way <= 0) return at;
		const over = Math.sin(Math.PI * stow.way);
		return at.lerp(slotAt(stow.slot, h, side), stow.way).add(new Vector3(side * (stow.slot === 'back' ? 1.5 : 0.35) * over, (stow.slot === 'back' ? 0.7 : 0) * over, 0));
	};
	if (style !== 'both') return settled(rest);
	// Keep the hands' places inside the reach of the arms, whatever the size of the thing.
	const across = Math.max(h.x, 0.3) + 0.03 - SHOULDER.x;
	const back = Math.min(h.z * 0.65, 0.65);
	const deep = Math.sqrt(Math.max(0.01, ARMS_LONG ** 2 - across * across));
	rest.z = Math.min(Math.max(rest.z, back + 1.24), deep * 0.94 + back);   // hands in front of the chest, not in it
	const tall = Math.sqrt(Math.max(0, ARMS_LONG ** 2 - across * across - (rest.z - back) ** 2));
	const hands = rest.y - SHOULDER.y;
	rest.y += clamp(hands, -tall, tall) - hands;
	return settled(rest);
};

type Grip2 = {limb: Limb; to: Vector3; firm?: number; front?: boolean};
// Where each hand goes on a thing whose middle is at centre. ahead/left are the holder's own directions.
const gripsOn = (world: World, actor: Actor, item: Item, hand: 'left' | 'right', centre: Vector3, left: Vector3, ahead: Vector3, way = 0, slides = true): Grip2[] => {
	const half = sizeOf(world, item).half;
	const u = STUD * actor.scale;
	const style = carryOf(world, item);
	if (style === 'shoulder') return [{limb: limbOf(hand), to: centre.clone().addScaledVector(ahead, Math.min(half.z, 0.8 * u) + 0.02).addScaledVector(left, 0.1 * u * sideFor(hand)).add(new Vector3(0, -half.y * 0.4, 0))}];
	if (style === 'under_arm') return [{limb: limbOf(hand), to: centre.clone().addScaledVector(left, sideFor(hand) * (half.x + 0.1 * u)).add(new Vector3(0, -half.y * 0.5, 0)).addScaledVector(ahead, 0.25 * u)}];
	if (style === 'drag') {   // by a rope: the arm points at the load, straight, and the rope does the rest
		const shoulder = actor.figure.chest.localToWorld(new Vector3(sideFor(hand) * SHOULDER.x, SHOULDER.y, 0));
		return [{limb: limbOf(hand), to: shoulder.clone().add(centre.clone().sub(shoulder).setLength(1.3 * u))}];
	}
	const wide = Math.max(half.x, 0.3 * u) + 0.03 * u;
	const back = Math.min(half.z * 0.65, 0.65 * u)   // a long thing is held nearer its back, where arms still reach;
	// Pulled in close, it is held further forward along its sides, so the hands stay before the chest.
	const near = actor.figure.chest.worldToLocal(centre.clone().addScaledVector(ahead, -back)).z;
	const slide = !slides ? 0 : clamp((1.2 - near) * u, 0, back + half.z * 0.9);
	return (['L', 'R'] as const).map((limb) => ({limb, to: centre.clone().addScaledVector(left, limb === 'L' ? wide : -wide).addScaledVector(ahead, -back + slide), front: true, firm: limb === limbOf(hand) ? 1 : 1 - smooth(way * 1.4)})).map((grip) => {
		// One hand swings it over the shoulder by the strap; the other lets go.
		if (way > 0 && grip.firm === 1) grip.to.lerp(actor.figure.chest.localToWorld(new Vector3(sideFor(hand) * 1.5, 2.5, 0.6)), smooth(way)).addScaledVector(ahead, 0.55 * u * Math.sin(Math.PI * smooth(way)));
		return grip;
	});
};

const waysOf = (turn: number) => ({left: new Vector3(Math.cos(turn), 0, -Math.sin(turn)), ahead: new Vector3(Math.sin(turn), 0, Math.cos(turn))});
const centreFrom = (world: World, item: Item, spot: Vector3) => spot.clone().add(sizeOf(world, item).middle);

const DRAGGED = 1.0;
// The middle of a carried thing, from where it was taken, by way of the carrying place, to where it goes next.
const carriedAt = (world: World, item: Item, i: number, t: number) => {
	const entry = item.keeping[i];
	const next = item.keeping[i + 1];
	const actor = world.actors.get(entry.holder!.who)!;
	const {middle, half} = sizeOf(world, item);
	const style = carryOf(world, item);
	const at = style === 'drag' ? walkAt(actor, t - 0.25).place.addScaledVector(waysOf(turnAt(actor, t - 0.12)).ahead, -(DRAGGED * actor.scale + half.z)).add(new Vector3(0, half.y, 0)) : actor.figure.chest.localToWorld(anchorOf(world, actor, item, entry.holder!.hand, t));
	if (entry.spot) at.lerpVectors(entry.spot.clone().add(middle), at, smooth((t - entry.t - (entry.how === 'pass' ? 0.12 : 0)) / (0.5 + 0.35 * weightOf(item))));
	if (next?.spot && !next.flight) at.lerp(next.spot.clone().add(middle), smooth((t - (next.t - 0.5)) / (next.holder ? 0.36 : 0.5)));
	const pass = entry.how === 'pass' && entry.spot ? entry : next?.how === 'pass' && next.spot ? next : null;   // at the moment it changes hands it is in one place, whoever is asked
	const meet = pass ? smooth(1 - Math.abs(t - pass.t) / 0.22) : 0;
	const free = at.clone();
	return inReach(world, actor, item, entry.holder!.hand, at, t).lerp(free, meet);
};

// A thing never gets further from the shoulders than the arms can follow.
const inReach = (world: World, actor: Actor, item: Item, hand: 'left' | 'right', centre: Vector3, t: number) => {
	const {way} = stowOf(item, t);
	if (carryOf(world, item) !== 'both' ) return centre;
	const free = centre.clone();
	const {chest} = actor.figure;
	const [left, ahead] = chestWays(actor);
	const u = STUD * actor.scale;
	for (let i = 0; i < 14; i++) {
		let worst = new Vector3();
		for (const {limb, to} of gripsOn(world, actor, item, hand, centre, left, ahead, 0, false)) {
			const arm = to.sub(chest.localToWorld(new Vector3(limb === 'L' ? SHOULDER.x : -SHOULDER.x, SHOULDER.y, 0)));
			const over = arm.length() - 1.42 * u;
			if (over > worst.length()) worst = arm.setLength(over);
			else if (arm.length() < 0.8 * u && 0.8 * u - arm.length() > worst.length()) worst = arm.setLength(0.8 * u - arm.length()).negate();
		}
		if (worst.lengthSq() < 1e-8) break;
		centre.sub(worst);
	}
	return centre.lerp(free, smooth(way * 4));
};

const twistOf = ({hips, chest}: Figure) => hips.rotation.y + chest.rotation.y;
const chestWays = ({figure}: Actor) => [SIDEWAYS, AHEAD].map((way) => way.clone().applyAxisAngle(UP, figure.root.rotation.y + twistOf(figure)));   // the way the chest faces, however far it leans

const nearestGrip = (world: World, actor: Actor, move: MovePlan) => (move.hand ?? (world.things.get(move.thing ?? '')?.keeping.find(({holder}) => holder?.who === actor.plan.who)?.holder?.hand) ?? 'right');

// The spots the hands must be on when the thing changes hands.
const grabSpots = (world: World, actor: Actor, move: MovePlan): Grip2[] => {
	const t = move.t + grabTime(move.move);
	const hand = nearestGrip(world, actor, move);
	const item = move.thing ? world.things.get(move.thing) : undefined;
	if (!item || carryOf(world, item) === 'hand') return [{limb: limbOf(hand), to: grabSpot(world, actor, move)}];
	const entry = item.keeping.find((each) => Math.abs(each.t - t) < 0.02);
	if (!entry?.spot) return [{limb: limbOf(hand), to: grabSpot(world, actor, move)}];
	const {left, ahead} = waysOf(turnAt(actor, t));
	return gripsOn(world, actor, item, hand, centreFrom(world, item, entry.spot), left, ahead);
};

const grabSpot = (world: World, actor: Actor, move: MovePlan) => {
	const t = move.t + grabTime(move.move);
	if (move.move === 'pick_up') {
		const item = world.things.get(move.thing!)!;
		return keepingAt(item.keeping, move.t + GRAB - 0.01).spot!.clone().add(new Vector3(0, 0.12, 0));
	}
	if (move.move === 'grab') return world.ropes.get(move.rope!)!.pointAt(move.along ?? 0.5, t);
	if (move.move === 'put_down') return new Vector3(move.to![0], (move.height ?? 0) + 0.12, move.to![1]);
	if (move.move === 'catch') {
		const {left, ahead} = waysOf(turnAt(actor, t));
		return walkAt(actor, t).place.addScaledVector(ahead, 1.3 * STUD * actor.scale + 0.12).addScaledVector(left, move.hand ? sideFor(move.hand) * 0.3 * STUD : 0).add(new Vector3(0, 3.1 * STUD * actor.scale, 0));
	}
	const partner = world.actors.get(move.partner!)!;
	const near = easyReach(actor, t, limbOf(move.hand ?? 'right'));
	const far = easyReach(partner, t, limbOf(move.hand === 'left' ? 'right' : 'left'));
	const gap = far.clone().sub(near);
	const middle = near.clone().lerp(far, 0.5);
	return middle.sub(gap.setLength(Math.min(gap.length() / 2, PASSED * 0.35))).setY(near.y + (far.y - near.y) * (actor.scale < partner.scale - 0.08 ? 0.2 : actor.scale > partner.scale + 0.08 ? 0.8 : 0.5));   // the taller one reaches down; a child does not stretch over its head
};

const composed = (actor: Actor, t: number, load = 0) => {
	const {phase, stride, speed, way} = walkAt(actor, t);
	const veer = way === null ? 0 : way - turnAt(actor, t);
	let pose: Body = {};
	for (const {spec, move, t: from, w} of stanceAt(actor, t)) {
		if (w <= 0) continue;
		const shape = spec.pose({s: t - from, length: Infinity, phase, seed: actor.seed, side: sideOf(move), stride: spec.travels ? stride : 1, speed: speed / actor.scale, seat: move.seat ?? 0, load, veer});
		const {legL, legR, high, air, ...upper} = shape;
		// The legs take up the walk at once, so that no foot drags; the arms and body come in more slowly.
		pose = spec.travels ? blend(blend(pose, upper, w), {legL, legR, high, air}, Math.max(w, smooth((t - from) / 0.1))) : stepTo(pose, shape, w);
	}
	return pose;
};

const envelope = (s: number, length: number, spec: Spec) => {
	if (s <= 0 || s >= length) return 0;
	return Math.min((hard(spec) ? settle : smooth)(s / easeIn(spec)), smooth((length - s) / (hard(spec) ? spec.leave : Math.max(spec.leave, spec.wide ? 0.55 : 0.44))));
};

const REACH = {most: 1.55, least: 0.75};

// Bend the knees, lean and twist as little as will bring every hand onto its spot.
const solveReach = (actor: Actor, spots: Grip2[], t: number, standing: boolean): Pose => {
	const {place} = walkAt(actor, t);
	const base = composed(actor, t);
	const {figure} = actor;
	figure.root.scale.setScalar(STUD * actor.scale);
	const seated = (base.legL?.x ?? 0) < -1.2;
	let best: {score: number; pose: Pose} = {score: Infinity, pose: {}};
	const forward = spots.length > 1 ? 0 : spots[0].limb === 'L' ? -1 : 1;
	for (const bender of Object.values(figure.bends)) bender.quiet = true;
	const where = {x: place.x, y: place.y, z: place.z, turn: turnAt(actor, t)};
	for (let squat = 0; squat <= (seated ? 0 : standing ? 0.35 : 1.3); squat += 0.115) {
		const legs = feet(1.95 - squat, 0.28, -0.28, {pitch: [0, 0.3 * squat], up: [0, 0.13 * squat]});
		for (let lean = 0; lean <= (standing ? 0.5 : 1.4); lean += 0.115) {
			for (let twist = 0; twist <= (forward ? 0.75 : 0); twist += 0.15) {
				const bend: Body = {chest: {x: lean, y: twist * forward}, head: {x: -lean * 0.45, y: -twist * forward * 0.7}};
				const pose = blend(base, seated ? bend : {...legs, hips: {x: lean * 0.3}, ...bend}, 1);
				figure.setPose(pose, where);
				figure.root.updateMatrixWorld(true);
				plant(figure, place.y + seatOf(actor, t), {seated: seated && seatOf(actor, t) > 0.2 ? 1 : 0});
				let score = squat * 0.16 + lean * 0.3 + twist * 0.12;
				for (const {limb, to} of spots) {
					const far = figure.chest.worldToLocal(to.clone()).sub(new Vector3((limb === 'L' ? 1 : -1) * SHOULDER.x, SHOULDER.y, 0)).length();
					score += (Math.max(0, far - REACH.most) + Math.max(0, REACH.least - far)) * 4;
				}
				if (score < best.score) best = {score, pose: {chest: pose.chest, head: pose.head, ...(seated ? {} : {hips: pose.hips, legL: pose.legL, legR: pose.legR, high: pose.high})} as Body};
			}
		}
	}
	for (const bender of Object.values(figure.bends)) bender.quiet = false;
	return best.pose;
};

const seatOf = (actor: Actor, t: number) => stanceAt(actor, t).reduce((seat, {move, w}) => seat + ((move.seat ?? 0) - seat) * w, 0);

const handToward = (world: World, actor: Actor, move: MovePlan) => {
	const t = move.t + GRAB;
	const way = pointOf(world, move.target!, t).sub(walkAt(actor, t).place);
	const turn = turnAt(actor, t);
	return way.x * Math.cos(turn) - way.z * Math.sin(turn) > 0 ? 'left' : 'right';
};

const GRAVITY = 9.8;
const SLID = 0.22;

// In order of time: settle where each thing is at every change of hands, then solve the bodies that reach for it.
export const prepareReaches = (world: World) => {
	const jobs: {t: number; run: () => void}[] = [];
	for (const actor of world.actors.values()) {
		for (const {move, spec} of actor.gestures) {
			if ((move.move === 'point' || spec.strikes) && !move.hand && move.target && !move.thing) move.hand = move.move === 'point' ? handToward(world, actor, move) : 'right';
			if (spec.reaches) jobs.push({t: move.t + grabTime(move.move) + (move.move === 'receive' ? 0.002 : 0.001), run: () => void actor.reach.set(move, solveReach(actor, grabSpots(world, actor, move), move.t + grabTime(move.move), move.partner !== undefined || move.move === 'catch'))});
		}
	}
	for (const item of world.things.values()) {
		item.keeping.forEach((entry, i) => {
			const before = item.keeping[i - 1];
			if (!before) return;
			jobs.push({t: entry.t, run: () => {
				const spotAt = (t: number) => {
					if (before.holder) poseActor(world, world.actors.get(before.holder.who)!, t);
					return placeThing(world, item.plan.name!, t).spot;
				};
				if (entry.flight) entry.flight.from = spotAt(entry.t - 0.001);
				if (!entry.holder) return;
				if (entry.how === 'pick') entry.spot = before.spot!.clone();
				if (entry.how === 'catch') {
					const catcher = world.actors.get(entry.holder.who)!;
					entry.spot = grabSpot(world, catcher, {t: entry.t - GRAB, move: 'catch', length: null, ...(carryOf(world, item) === 'hand' ? {hand: entry.holder.hand} : {})}).sub(sizeOf(world, item).middle);
					if (before.flight) before.spot = entry.spot.clone();
				}
				if (entry.how === 'pass') {
					if (carryOf(world, item) === 'hand') return;   // set below, once the giver's reach is known
					const [a, b] = [before.holder!, entry.holder].map(({who}) => world.actors.get(who)!);
					const [pa, pb] = [a, b].map((each) => walkAt(each, entry.t).place);
					const high = Math.min(a.scale, b.scale) + 0.2 * Math.abs(a.scale - b.scale);   // in front of the smaller one, not over its head
					const share = clamp(0.5 + (a.scale - b.scale) * 0.12, 0.35, 0.65);
					entry.spot = pa.lerp(pb, share).add(new Vector3(0, 2.95 * STUD * high, 0)).sub(sizeOf(world, item).middle);
				}
			}});
			if (entry.how === 'pass' && carryOf(world, item) === 'hand') jobs.push({t: entry.t + 0.0015, run: () => {
				entry.spot = null;
				poseActor(world, world.actors.get(before.holder!.who)!, entry.t - 0.004);
				entry.spot = handSpot(world, item.plan, before.holder!);
			}});
		});
	}
	for (const {run} of jobs.sort((a, b) => a.t - b.t)) run();
};

export const keepThings = (figures: FigurePlan[], things: ThingPlan[]) => {
	const kept = new Map<string, Item>();
	for (const plan of things) if (plan.name) kept.set(plan.name, {plan, keeping: [plan.held ? {t: -1e3, holder: plan.held, spot: null} : {t: -1e3, holder: null, spot: new Vector3(...plan.at)}]});
	const events = figures.flatMap((figure) => figure.moves.map((move) => ({who: figure.who, move}))).sort((a, b) => a.move.t + grabTime(a.move.move) - b.move.t - grabTime(b.move.move));
	for (const {who, move} of events) {
		if (!move.thing) continue;
		const item = kept.get(move.thing);
		if (!item) continue;
		const hand = move.hand ?? 'right';
		const t = move.t + grabTime(move.move);
		if (move.move === 'equip' || move.move === 'unequip') (item.stows ??= []).push({t: move.t, slot: move.move === 'equip' ? (move.on ?? 'back') : null});
		if (move.move === 'pick_up') item.keeping.push({t, holder: {who, hand}, spot: null, how: 'pick'});
		if (move.move === 'receive') item.keeping.push({t, holder: {who, hand}, spot: null, how: 'pass'});
		if (move.move === 'catch') item.keeping.push({t, holder: {who, hand}, spot: null, how: 'catch'});
		if (move.move === 'put_down') item.keeping.push({t, holder: null, spot: new Vector3(move.to![0], move.height ?? 0, move.to![1]), how: 'place'});
		if (['throw', 'drop', 'kick'].includes(move.move) && move.to) {
			const lasts = move.flight ?? 0.6;
			item.keeping.push({t: move.t + MOVES[move.move].strikes!, holder: null, spot: new Vector3(move.to[0], move.height ?? 0, move.to[1]), how: move.move, flight: {from: null, lasts, up: 0, spins: move.move === 'drop' ? 0 : move.partner ? 1 : 1, caught: move.partner !== undefined}});
		}
	}
	for (const item of kept.values()) item.keeping.sort((a, b) => a.t - b.t);
	return kept;
};

type Held = {item: Item; i: number; hand: 'left' | 'right'; w: number; grip: Grip; style: Carry};
const carrying = (world: World, who: string, t: number) => {
	const hands: Held[] = [];
	for (const item of world.things.values()) {
		const {plan, keeping} = item;
		for (let i = 0; i < keeping.length; i++) {
			const entry = keeping[i];
			if (entry.holder?.who !== who) continue;
			const until = keeping[i + 1]?.t ?? Infinity;
			const style = carryOf(world, item);
			const w = Math.min(entry.t < -100 ? 1 : style === 'hand' ? smooth((t - entry.t) / 0.45) : 1, smooth((until + (style === 'hand' ? 0.35 : 0.24) - t) / (style === 'hand' ? 0.35 : 0.24)));
			if (w > 0 && t >= entry.t) hands.push({item, i, hand: entry.holder.hand, w, grip: GRIPS[plan.thing] ?? 'top', style});
		}
	}
	return hands;
};

const LEGS_ASIDE = 0.75;

const legsAside = (pose: Body, w: number) => {
	const calmer = (leg: Joint = {}) => ({...leg, x: (leg.x ?? 0) * (1 - LEGS_ASIDE * Math.min(1, w))});
	return w > 0 ? {...pose, legL: calmer(pose.legL), legR: calmer(pose.legR)} : pose;
};

const STREAM = 0.34;

export const poseActor = (world: World, actor: Actor, shown: number) => {
	const t = stoppedTime(actor, shown);
	if (world.posing.has(actor)) return;
	world.posing.add(actor);
	posed(world, actor, t);
	world.posing.delete(actor);
};

const pulledBy = (world: World, who: string, t: number) => [...world.ropes.values()].flatMap((rope) => rope.pulls(who, t));

const drift = (t: number, seed: number) => new Vector3(wave(t, 3.7 + (seed % 3) * 0.5, 0.05, seed), wave(t, 2.3 + (seed % 4) * 0.3, 0.1, seed * 1.3), wave(t, 4.3, 0.05, seed * 2));

// The feeling in the body: eased from one mood's posture to the next, and quieter while a big move is going on.
const feel = (actor: Actor, pose: Body, t: number, quiet: number) => {
	const lay = (posture: Pose | null, w: number) => {
		if (posture && w > 0) for (const name of JOINTS) if (posture[name]) add(pose, name, Object.fromEntries(Object.entries(posture[name] as Record<string, number>).map(([key, v]) => [key, v * w])));
	};
	let k = actor.moods.length - 1;
	while (k > 0 && t < actor.moods[k].t) k--;
	if (k < 0) return;
	const w = k === 0 ? 1 : smooth((t - actor.moods[k].t) / FELT_FOR);
	lay(actor.moods[k].posture, w * quiet);
	if (k > 0) lay(actor.moods[k - 1].posture, (1 - w) * quiet);
};

// Right about face is a small hop: both feet come round in the air.
const spinHop = (actor: Actor, t: number) => {
	for (let i = 1; i < actor.headings.length; i++) {
		const {t: from, angle, length} = actor.headings[i];
		const u = (t - from) / length;
		if (u <= 0 || u >= 1 || Math.abs(angle - actor.headings[i - 1].angle) < 1.7) continue;
		return 0.42 * Math.sin(Math.PI * smooth(u));
	}
	return 0;
};

const TURNING = 0.2;
// Turning on the spot is stepped, not spun: the feet lift one after the other while the body comes round.
const stepRound = (actor: Actor, pose: Body, t: number, speed: number) => {
	const rate = Math.abs(turnAt(actor, t + 0.05) - turnAt(actor, t - 0.05)) / 0.1;
	const w = clamp((rate - TURNING) / 0.6) * clamp(1 - speed / 0.4) * clamp(pose.hold ?? 0);
	if (w <= 0) return pose;
	const beat = Math.sin((turnAt(actor, t) / 0.37) * Math.PI);
	return blend(pose, {...feet(1.9, 0.08, -0.08, {up: [0.3 * Math.max(0, beat), 0.3 * Math.max(0, -beat)]})}, w);
};

// A blow with a longer "for" stays where it landed: the fist in the hand, the arm still out.
const heldAt = (s: number, length: number, spec: Spec) => (spec.strikes && !spec.aims && length > spec.length + 0.01 ? Math.min(s, Math.max(spec.strikes + 0.03, s - (length - spec.length))) : s);
const BLOWS = ['punch', 'push', 'flick', 'stop_fist'];

const EARLY = 0.045;
const LATE = 0.05;

const posed = (world: World, actor: Actor, t: number) => {
	const {figure, plan, scale, seed} = actor;
	const {place} = walkAt(actor, t);
	const turn = turnAt(actor, t);
	const held = carrying(world, plan.who, t);
	const load = held.reduce((most, {item, w}) => Math.max(most, w * clamp((weightOf(item) - 0.3) / 0.7)), 0);
	let pose = composed(actor, t, load);
	const {speed, push} = actor.legs.length ? pushAt(actor, t) : {speed: 0, push: 0};
	const upright01 = uprightness(actor, t);
	if (upright01 > 0.5) pose = stepRound(actor, pose, t, speed);
	for (const {hand, w, grip, style} of held) if (style === 'hand') pose = blend(pose, {[armOf(hand === 'left' ? 1 : -1)]: grip === 'pole' ? {x: -0.62, z: hand === 'left' ? 0.3 : -0.3, bend: 1.0} : grip === 'hang' ? {x: -0.45, z: hand === 'left' ? 0.1 : -0.1, bend: 0.35} : CARRY}, w);   // a lantern or basket hangs low by the side, clear of the face
	const aims: {limb: Limb; to: Vector3; w: number; twist?: number; front?: boolean; plain?: boolean}[] = [];
	const still = clamp(1 - speed / 0.5);
	let busy = 0;
	for (const {t: from, move, spec, length} of actor.gestures) {
		const s = t - from;
		const w = envelope(s, length, spec);
		if (s <= -EARLY || s >= length + LATE) continue;
		const side = sideOf(move);
		const shape: Body = {...spec.pose({s: heldAt(s, length, spec), length, phase: 0, seed, side, stride: 1, speed: 0, seat: 0, load})};
		const free = {armL: 1, armR: 1};   // a hand that is holding something does not gesture
		for (const {hand, w: grasp, style} of held) {
			if (spec.aims) continue;
			if (style === 'both') free.armL = free.armR = Math.min(free.armL, 1 - grasp);
			else if (!['hold_up', 'throw'].includes(move.move) || style !== 'hand') free[armOf(hand === 'left' ? 1 : -1)] = Math.min(free[armOf(hand === 'left' ? 1 : -1)], 1 - grasp);
		}
		// The body leads, the arms follow, the head comes last: nothing starts or stops on the same frame.
		const lead = envelope(s + Math.min(EARLY, spec.enter * 0.3), length + EARLY, spec);
		const late = envelope(s - LATE, length, spec);
		if (move.move === 'punch' && Array.isArray(move.target)) {   // aimed at somebody an arm away: the other arm stays by the side, not out into them
			const off = armOf(side === 1 ? -1 : 1);
			if (shape[off]) shape[off] = {...shape[off], x: Math.max(0, shape[off]!.x ?? 0), bend: 0.25};
		}
		const {hips, legL, legR, air, high, squash, chest, head, ...arms} = shape;
		const down = upright01 * still;
		pose = blend(pose, {chest}, lead);
		pose = blend(pose, {head}, late);
		for (const arm of ['armL', 'armR'] as const) if (arms[arm] && free[arm] > 0) pose = blend(pose, {[arm]: arms[arm]}, w * free[arm]);
		pose = legL || legR ? stepTo(pose, {hips, legL, legR, air, high, squash}, w * down, Math.min(1, spec.enter / 0.25)) : blend(pose, {hips, air, squash}, w * down);
		busy = Math.max(busy, w * (arms.armL || arms.armR ? 1 : 0.4));
		if (!spec.takesRope && (spec.aims || shape.armL || shape.armR)) pose = legsAside(pose, w * floatingAt(actor, t));
		const reach = actor.reach.get(move);
		if (reach) pose = stepTo(pose, reach, w * (spec.reaches && s < length - Math.max(spec.leave, 0.44) ? Math.max(still, 0.15) : 1));   // once it has let go, a step back must not whip the arm down
		if (spec.strikes && move.target && !move.thing && BLOWS.includes(move.move)) {
			const beat = heldAt(s, length, spec);
			const on = smooth((beat - spec.strikes + 0.1) / 0.1) * (1 - smooth((beat - spec.strikes - 0.05) / 0.14));
			const to = pointOf(world, move.target, t);
			if (!Array.isArray(move.target)) to.y -= 0.34;   // a named person is hit on the chest; a written point is where the fist stops
			const {left} = waysOf(turn);
			for (const limb of move.move === 'push' ? (['L', 'R'] as const) : [limbOf(move.hand ?? 'right')]) aims.push({limb, to: move.move === 'push' ? to.clone().addScaledVector(left, limb === 'L' ? 0.14 : -0.14) : to, w: on, twist: 0, plain: move.move === 'punch' && Array.isArray(move.target)});
		}
		if (!spec.aims || w <= 0) continue;
		if (move.move === 'point') aims.push({limb: limbOf(move.hand ?? 'right'), to: pointOf(world, move.target ?? 'camera', t), w, twist: 0});
		else if (move.move === 'grab') aims.push({limb: limbOf(move.hand ?? 'right'), to: grabSpot(world, actor, {...move, t: t - GRAB}), w, twist: 0});
		else for (const each of grabSpots(world, actor, move)) aims.push({...each, w, front: true});
	}
	const flying = floatingAt(actor, t);
	const pulls = pulledBy(world, plan.who, t);
	for (const {hand, to} of pulls) aims.push({limb: limbOf(hand), to, w: 1});
	const hanging = actor.gestures.find(({t: from, spec}) => spec.takesRope && t > from);
	if (hanging && flying) add(pose, 'hips', {z: -STREAM * sideOf(hanging.move) * flying * smooth((t - hanging.t) / 0.5)});
	feel(actor, pose, t, (1 - 0.75 * busy) * upright01);
	if (!plan.still) breathe(pose, t + world.clock + seed * 0.37, seed);
	// Speeding up tips the body forwards, braking tips it back, and the head and arms trail behind a turn.
	add(pose, 'chest', {x: 0.2 * Math.tanh(push * 0.06) * upright01});
	const spun = clamp((turnAt(actor, t + 0.06) - turnAt(actor, t - 0.06)) / 0.12, -5, 5) * upright01;
	add(pose, 'head', {y: spun * 0.07});
	add(pose, 'chest', {y: spun * 0.02});
	add(pose, 'armL', {z: Math.abs(spun) * 0.03});
	add(pose, 'armR', {z: -Math.abs(spun) * 0.03});
	const pinned = clamp(pose.hold ?? 0);
	if (pinned > 0) {   // the hips may sway and tip; the feet stay where they were put
		const {shift = 0, x: tip = 0, z: roll = 0} = pose.hips ?? {};
		for (const leg of ['legL', 'legR'] as const) add(pose, leg, {x: -tip * pinned, z: (-Math.atan2(shift, pose.high ?? 1.9) - roll) * pinned});
	}
	const where: Place = {x: place.x, y: place.y, z: place.z, turn: turn + flying * wave(t, 6.1, 0.16, seed)};
	figure.setPose(pose, where);
	const flat = 0.07 * (pose.squash ?? 0);
	figure.root.scale.set(STUD * scale * (1 + flat * 0.6), STUD * scale * (1 - flat), STUD * scale * (1 + flat * 0.6));
	figure.root.updateMatrixWorld(true);
	const air = ((pose.air ?? 0) + spinHop(actor, t) * upright01) * STUD * scale;
	const afloat = figure.root.position.clone().add(drift(t, seed));
	const seat = seatOf(actor, t);
	plant(figure, place.y + seat + air, {seated: smooth((seat - 0.1) / 0.2) * smooth((0.75 - upright01) / 0.5), high: pose.high, hold: pinned});
	const astride = straddleAt(actor, t);
	if (astride > 0) figure.root.position.y += (place.y - BODY.leg.h * STUD * scale - figure.root.position.y) * astride;
	figure.root.position.lerp(afloat, flying);
	figure.root.updateMatrixWorld(true);
	figure.armL.position.x = SHOULDER.x;
	figure.armR.position.x = -SHOULDER.x;
	figure.root.updateMatrixWorld(true);
	const [left, ahead] = chestWays(actor);
	for (const {item, i, hand, w, style} of held) {
		if (style === 'hand') continue;
		const next = item.keeping[i + 1];
		const gone = next && t > next.t;
		const centre = gone && next.spot ? centreFrom(world, item, next.flight ? placeThing(world, item.plan.name!, Math.min(t, next.t + 0.05)).spot : next.spot) : carriedAt(world, item, i, t);   // the hands follow it a little way out
		const stow = stowOf(item, t);
		if (stow.hold > 0) for (const grip of gripsOn(world, actor, item, hand, centre, left, ahead, stow.way)) aims.push({...grip, w: w * stow.hold * (grip.firm ?? 1), twist: 0.55});
	}
	const bends = figure.bends;
	const reaching = aims.map(({limb, ...aim}) => ({limb, ...aim, arm: limb === 'L' ? figure.armL : figure.armR, bender: limb === 'L' ? bends.armL : bends.armR}));
	const start = new Map(reaching.map(({arm, bender}) => [arm, {turn: arm.quaternion.clone(), bend: -bender.angles[0]}]));
	const aimArms = () => {
		const now = new Map([...start].map(([arm, {turn, bend}]) => [arm, {turn: turn.clone(), bend}]));
		for (const [arm, {turn}] of start) arm.quaternion.copy(turn);
		for (const {limb, to, w, arm, bender, twist, front, plain} of reaching) {
			const near = figure.chest.worldToLocal(to.clone());
			if (front && near.y > -0.4 && near.y < 2) near.z = Math.max(near.z, 0.95 * smooth((1.5 - Math.abs(near.x)) / 0.4) * smooth(near.z / 0.3));   // round the chest, never through it
			const out = arm.position.x;   // a shoulder moved aside comes back as far as the hand needs
			for (let i = 1; i <= 10 && near.distanceTo(arm.position) > 1.54; i++) arm.position.x = out + (Math.sign(out) * SHOULDER.x - out) * (i / 10);
			near.sub(arm.position);
			if (near.length() < 1.12) near.addScaledVector(new Vector3(limb === 'L' ? 0.5 : -0.5, 0.1, 0.86), 1.12 - near.length());   // a hand that crosses its own shoulder would throw the elbow about
			const aimed = aimArm(limb, near, twist, bender.stiff, plain);
			const mixed = now.get(arm)!;
			mixed.turn.slerp(aimed.turn, clamp(w));
			mixed.bend += (aimed.bend - mixed.bend) * clamp(w);
			arm.quaternion.copy(mixed.turn);
			bender.set([-mixed.bend]);
		}
	};
	aimArms();
	turnHead(world, actor, t);
	figure.root.updateMatrixWorld(true);
	restHead(figure);
	clearArms(figure);
	if (!reaching.length) return;
	aimArms();
	figure.root.updateMatrixWorld(true);
	if (!hanging || !flying) return;
	const gap = grabSpot(world, actor, {...hanging.move, t: t - GRAB}).sub(handPoint(figure, limbOf(hanging.move.hand ?? 'right')));
	figure.root.position.addScaledVector(gap, flying * smooth((t - hanging.t) / 0.4));
	figure.root.updateMatrixWorld(true);
};

const RIM = Array.from({length: 24}, (_, i) => (i / 24) * TAU);

const FRONT_RIM = RIM.filter((a) => Math.sin(a) > 0.5);

const restHead = (figure: Figure) => {
	const {w, d, sink} = figure.look.head;
	const lowest = (rim: number[]) => Math.min(...rim.map((a) => new Vector3(Math.cos(a) * w * 0.45, 0.06, Math.sin(a) * d * 0.45).applyEuler(figure.head.rotation).y));
	const tippedBack = figure.head.rotation.x < 0;
	figure.head.position.y = BODY.torso.h - sink + (tippedBack ? Math.min(0.06, Math.max(0.02, lowest(FRONT_RIM))) - lowest(FRONT_RIM) : Math.max(0, 0.02 - lowest(RIM)));
	figure.head.updateMatrixWorld(true);
};

const LOOK_DOWN = 0.3;
const AT_A_SPOT = {aside: 0.68, up: 0.36};
const AT_US = {aside: 0.9, up: 0.6};
const HIGH = {head: 0.6, lean: 0.4};

const turnHead = (world: World, actor: Actor, t: number) => {
	const {figure} = actor;
	let yaw = 0;
	let pitch = 0;
	let held = 0;
	let lean = 0;
	for (const look of actor.looks) {
		if (t < look.t) break;
		const w = look.t < 0 ? 1 : swoop((t - look.t) / 0.3);
		let toYaw = 0;
		let toPitch = 0;
		let toLean = 0;
		if (look.target) {
			const local = figure.chest.worldToLocal(pointOf(world, look.target, t)).sub(new Vector3(0, BODY.torso.h + 0.7, 0));
			const {aside, up} = look.target === 'camera' ? AT_US : AT_A_SPOT;
			const top = look.high ? HIGH.head : up;
			const wanted = -Math.atan2(local.y, Math.hypot(local.x, local.z));
			toYaw = clamp(Math.atan2(local.x, local.z), -aside, aside);
			toPitch = clamp(wanted, -top, LOOK_DOWN);
			if (look.high) toLean = clamp(wanted + top, -HIGH.lean, 0);
		}
		yaw += (toYaw - yaw) * w;
		pitch += (toPitch - pitch) * w;
		lean += (toLean - lean) * w;
		held += ((look.target ? 1 : 0) - held) * w;
	}
	if (lean < 0) {
		figure.chest.rotation.x += lean;
		figure.chest.updateMatrixWorld(true);
	}
	const bowed = figure.hips.rotation.x + figure.chest.rotation.x;
	const tipped = figure.head.rotation.x * (1 - held * 0.5) + pitch;
	figure.head.rotation.x = pitch > 0 ? Math.max(Math.min(tipped, LOOK_DOWN - bowed), Math.min(tipped, 0)) : tipped;
	figure.head.rotation.y = figure.head.rotation.y * (1 - held * 0.5) + yaw;
};

const upright = new Quaternion();

const handSpot = (world: World, plan: ThingPlan, holder: Holder) => {
	const {figure} = world.actors.get(holder.who)!;
	const grip = GRIPS[plan.thing] ?? 'top';
	const hand = holder.hand === 'left' ? figure.handL : figure.handR;
	const spot = hand.localToWorld(grip === 'top' ? new Vector3(0, 0.28, 0.5) : grip === 'pole' ? new Vector3(0, 0.3, 0.1) : new Vector3(0, 0.22, 0));
	if (grip === 'hang') spot.y -= (HANG[plan.thing] ?? 0.4) * plan.scale;
	return spot;
};

const DOWN = new Vector3(0, -1, 0);

export const ARMS_OUT = 0.24;

export const armsOutUnasked = (world: World, actor: Actor, now: number) => {
	const t = stoppedTime(actor, now);   // held still in the middle of a punch, the move still asks
	const asked =
		stanceAt(actor, t).some(({spec, w}) => spec.wide && w > 0.02 && w <= 1) ||
		actor.gestures.some(({t: from, spec, length}) => (spec.wide || spec.aims) && t >= from && t <= from + length) ||
		carrying(world, actor.plan.who, t).some(({grip}) => grip === 'pole');
	if (asked) return false;
	return Math.max(DOWN.clone().applyEuler(actor.figure.armL.rotation).x, -DOWN.clone().applyEuler(actor.figure.armR.rotation).x) > ARMS_OUT;
};

export const placeThing = (world: World, name: string, t: number) => {
	const item = world.things.get(name)!;
	const {plan, keeping, moving} = item;
	if (moving) return moving.place(t);
	const now = keepingAt(keeping, t);
	const i = keeping.indexOf(now);
	const next = keeping[i + 1];
	const {middle} = sizeOf(world, item);
	const style = carryOf(world, item);
	const own = plan.turn * DEG;
	const yawOf = (k: number, at: number): number => {
		const entry = keeping[k];
		if (entry.holder) {
			const facing = turnAt(world.actors.get(entry.holder.who)!, at) + own;
			if (k === 0 || plan.text) return facing;
			// Taken as it comes: square to the new holder by the nearest quarter turn, never spun round in the hands.
			const was = yawOf(k - 1, entry.t);
			const quarter = Math.round((was - turnAt(world.actors.get(entry.holder.who)!, entry.t) - own) / (Math.PI / 2)) * (Math.PI / 2);
			return was + (facing + quarter - was) * smooth((at - entry.t) / 0.5);
		}
		return k === 0 ? own : yawOf(k - 1, entry.t);
	};
	const twist = now.holder && style !== 'hand' ? twistOf(world.actors.get(now.holder.who)!.figure) * (now.t < -100 ? 1 : smooth((t - now.t) / 0.5)) : 0;
	const turned = new Quaternion().setFromAxisAngle(UP, yawOf(i, t) + twist);
	if (now.flight) {
		const {from, lasts, spins, caught} = now.flight;
		const start = (from ?? now.spot!).clone().add(middle);
		const end = now.spot!.clone().add(middle);
		const way = end.clone().sub(start).setY(0);
		const touch = caught ? end.clone() : end.clone().addScaledVector(way.clone().normalize(), -Math.min(SLID, way.length() * 0.4));
		const s = t - now.t;
		const rise = (touch.y - start.y + (GRAVITY * lasts * lasts) / 2) / lasts;
		const roll = way.lengthSq() > 1e-4 ? new Vector3(way.z, 0, -way.x).normalize() : SIDEWAYS.clone();
		if (s < lasts) {
			const spot = start.clone().lerp(touch, s / lasts).setY(start.y + rise * s - (GRAVITY * s * s) / 2);
			turned.premultiply(new Quaternion().setFromAxisAngle(roll, TAU * spins * (s / lasts)));
			return {spot: spot.sub(middle.clone().applyQuaternion(turned)), turned};
		}
		if (caught) return {spot: end.sub(middle), turned};
		let bounce = (GRAVITY * lasts - rise) * 0.32 * (1 - 0.5 * weightOf(item));
		let since = s - lasts;
		let up = 0;
		for (let k = 0; k < 3; k++) {
			const long = (2 * bounce) / GRAVITY;
			if (since < long) {
				up = bounce * since - (GRAVITY * since * since) / 2;
				turned.premultiply(new Quaternion().setFromAxisAngle(roll, 0.16 * bounce * Math.sin((since / long) * Math.PI)));
				break;
			}
			since -= long;
			bounce *= 0.4;
		}
		const spot = touch.clone().lerp(end, 1 - Math.exp(-(s - lasts) * 6));
		return {spot: spot.setY(end.y + up).sub(middle), turned};
	}
	if (now.holder && style !== 'hand') return {spot: carriedAt(world, item, i, t).sub(middle), turned};
	const spot = now.holder ? handSpot(world, plan, now.holder) : now.spot!.clone();
	const stow = now.holder ? stowOf(item, t) : null;
	if (stow?.slot && stow.way > 0) {
		const wearer = world.actors.get(now.holder!.who)!;
		spot.lerp(wearer.figure.chest.localToWorld(slotAt(stow.slot, sizeOf(world, item).half.clone().divideScalar(STUD * wearer.scale), sideFor(now.holder!.hand))).sub(middle), stow.way);
	}
	if (now.holder && now.spot) spot.lerpVectors(now.spot, spot, smooth((t - now.t) / 0.22));
	if (now.holder && next?.spot && !next.flight && !next.holder) spot.lerp(next.spot, smooth((t - next.t + 0.2) / 0.2));
	if (!now.holder && spot.y < 0.3 && LIES_FLAT.includes(plan.thing)) turned.multiply(FLAT);
	return {spot, turned};
};

export const thingMiddle = (world: World, name: string, t: number) => {
	const holder = holderOf(world, name, t);
	if (holder) poseActor(world, world.actors.get(holder)!, t);
	return placeThing(world, name, t).spot.add(world.sizes.get(name)!.middle);
};

export const holderOf = (world: World, name: string, t: number) => keepingAt(world.things.get(name)!.keeping, t).holder?.who ?? null;

export const footsteps = (actor: Actor, length: number) => {
	const out: number[] = [];
	const beatAt = (t: number) => {
		const spec = actor.stances.findLast((stance) => t >= stance.t)?.spec;
		return spec?.travels ? Math.floor(Math.abs(walkAt(actor, t).phase) / Math.PI + 0.72) : null;   // the heel lands a little before the feet pass
	};
	let before = beatAt(0);
	for (let t = 0; t < length; t += 1 / 120) {
		const now = beatAt(t);
		if (now !== null && before !== null && now > before) out.push(Math.round(t * 1000) / 1000);
		before = now;
	}
	return out;
};

export const landings = (actor: Actor) => [...actor.gestures, ...actor.stances].flatMap(({t, spec}) => (spec.hits !== undefined && t > -50 ? [t + spec.hits] : [])).sort((a, b) => a - b);

// Everything that touches something, with its time: what the sound track and the motion check are built from.
export type Contact = {t: number; kind: string; who: string | null; thing?: string; with?: string; spot: number[]};
export const contactsIn = (world: World): Contact[] => {
	const out: Contact[] = [];
	const put = (t: number, kind: string, who: string | null, more: Partial<Contact> = {}, spot = who ? walkAt(world.actors.get(who)!, t).place : new Vector3()) => out.push({t: Math.round(t * 1000) / 1000, kind, who, spot: spot.toArray().map((v) => Math.round(v * 100) / 100), ...more});
	for (const [name, item] of world.things) {
		if (item.moving) continue;
		item.keeping.forEach((entry, i) => {
			if (!i) return;
			const thing = item.plan.thing;
			const who = entry.holder?.who ?? item.keeping[i - 1].holder?.who ?? null;
			if (entry.flight) {
				put(entry.t, 'release', who, {thing: name, with: thing});
				if (!entry.flight.caught) put(entry.t + entry.flight.lasts, 'land', null, {thing: name, with: thing}, entry.spot!);
			} else put(entry.t, entry.how ?? 'take', who, {thing: name, with: thing}, entry.spot ?? undefined);
		});
	}
	for (const [who, actor] of world.actors) {
		for (const {t, move, spec} of actor.gestures) {
			if (['punch', 'kick', 'push'].includes(move.move)) put(t + spec.strikes!, move.move, who, {with: typeof move.target === 'object' && 'who' in move.target ? move.target.who : undefined});
			if (move.move === 'clap') for (let s = 0.15; s < (move.length ?? spec.length) - 0.1; s += TAU / 21) put(t + s, 'clap', who);
			if (spec.hits !== undefined) put(t + spec.hits, 'land_body', who, {with: move.move});
		}
		for (const {t, move, spec} of actor.stances) if (spec.hits !== undefined && t > -50) put(t + spec.hits, move.move === 'kneel' ? 'knee' : 'fall', who, {with: move.move});
	}
	return out.sort((a, b) => a.t - b.t);
};

export const reachMisses = (world: World) => {
	const misses: {who: string; move: string; thing: string; t: number; metres: number}[] = [];
	for (const actor of world.actors.values()) {
		for (const {move, spec} of actor.gestures) {
			const blow = move.move === 'punch' && Array.isArray(move.target);
			if (!blow && (!spec.aims || move.move === 'point')) continue;
			const t = move.t + (blow ? 0.4 : grabTime(move.move));
			for (const each of world.actors.values()) poseActor(world, each, t);
			const metres = blow ? handPoint(actor.figure, limbOf(move.hand ?? 'right')).distanceTo(pointOf(world, move.target!, t)) : Math.max(...grabSpots(world, actor, move).map(({limb, to}) => handPoint(actor.figure, limb).distanceTo(to)));
			misses.push({who: actor.plan.who, move: move.move, thing: move.thing ?? '', t, metres});
		}
	}
	return misses;
};

// How far each hand is from its place on the thing it holds. Everybody must be posed at t already.
export const gripsAt = (world: World, t: number) => {
	const out: {who: string; thing: string; hand: string; metres: number}[] = [];
	for (const [name, item] of world.things) {
		if (item.moving) continue;
		const now = keepingAt(item.keeping, t);
		if (!now.holder || t - now.t < 0.02) continue;
		const {who, hand} = now.holder;
		const actor = world.actors.get(who);
		if (!actor) continue;
		const style = carryOf(world, item);
		const spot = placeThing(world, name, t).spot;
		if (style === 'hand') {
			if (stowOf(item, t).way > 0) continue;
			if (now.t > -100 && t - now.t < 0.24) continue;
			const next = item.keeping[item.keeping.indexOf(now) + 1];
			if (next?.spot && next.t - t < 0.22) continue;
			out.push({who, thing: name, hand, metres: spot.distanceTo(handSpot(world, item.plan, now.holder))});
			continue;
		}
		const [left, ahead] = chestWays(actor);
		const stow = stowOf(item, t);
		if (stow.way > 0) continue;   // by the strap, or on the body
		for (const {limb, to} of gripsOn(world, actor, item, hand, centreFrom(world, item, spot), left, ahead, stow.way)) out.push({who, thing: name, hand: limb === 'L' ? 'left' : 'right', metres: handPoint(actor.figure, limb).distanceTo(to)});
	}
	return out;
};
