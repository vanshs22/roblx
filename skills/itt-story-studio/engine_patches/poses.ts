import {bentPoint} from './bend';
import {ANKLE, BODY, ELBOW, HAND, type Joint, KNEE, type Pose} from './body';
import {Vector3} from 'three';

// Every body shape the figures can take. Angles in radians, lengths in studs (a leg is 2). Arms: x negative = forwards/up,
// bend = elbow. Legs are written as where the feet are (feet()), so knees and ankles always follow and soles stay flat.
export const TAU = Math.PI * 2;
export const clamp = (v: number, low = 0, high = 1) => Math.min(high, Math.max(low, v));
export const smooth = (u: number) => {
	const t = clamp(u);
	return t * t * (3 - 2 * t);
};
export const wave = (s: number, period: number, size: number, phase = 0) => size * Math.sin((TAU * s) / period + phase);

// air: off the ground. high: hip height the feet were written for (keeps a runner up while both feet are off). squash: landing.
export type Body = Pose & {air?: number; high?: number; hold?: number; squash?: number};
export type Act = {s: number; length: number; phase: number; seed: number; side: 1 | -1; stride: number; speed: number; seat: number; load: number; veer?: number};   // veer: which way the feet go, from the way the body faces
export type Spec = {
	stance?: boolean;
	travels?: {speed: number; stride: number; keeps?: boolean};
	length: number;
	enter: number;
	leave: number;
	pose: (a: Act) => Body;
	aims?: boolean;
	reaches?: boolean;
	low?: boolean;
	wide?: boolean;
	floats?: boolean;
	takesRope?: boolean;
	straddle?: boolean;
	strikes?: number;   // seconds in: the hand is on the target
	hits?: number;      // seconds in: the body lands on the ground
};

const LEG = [KNEE, ANKLE];
const SOLE = BODY.leg.h - ANKLE.at;
const KNEE_MOST = 2.35;
const ankleOf = (knee: number) => bentPoint(LEG, [knee, 0], new Vector3(0, -ANKLE.at, 0));

// Two-bone solve: the ankle goes to (y, z) under the hip; pitch > 0 points the toes down.
export const legTo = (y: number, z: number, pitch = 0): Joint => {
	const far = Math.hypot(y, z);
	let [low, top] = [0, KNEE_MOST];
	for (let i = 0; i < 16; i++) {
		const middle = (low + top) / 2;
		const {y: ay, z: az} = ankleOf(middle);
		if (Math.hypot(ay, az) > far) low = middle;
		else top = middle;
	}
	const at = ankleOf(low);
	let x = Math.atan2(z, y) - Math.atan2(at.z, at.y);
	if (x > Math.PI) x -= TAU;
	if (x < -Math.PI) x += TAU;
	return {x, bend: low, foot: clamp(pitch - x - low, -1.1, 0.9)};
};

type Feet = {up?: [number, number]; pitch?: [number, number]; apart?: number};
// high = hips above the ground, then where the left and right foot are, forwards (+) or back (-).
export const feet = (high: number, left: number, right: number, {up = [0, 0], pitch = [0, 0], apart = 0}: Feet = {}): Body => ({
	high,
	legL: {...legTo(-(high - SOLE - up[0]), left, pitch[0]), z: apart},
	legR: {...legTo(-(high - SOLE - up[1]), right, pitch[1]), z: -apart},
});

// One foot through a stride. The planted foot moves back exactly as fast as the body moves on, so it cannot slide.
const footAt = (phase: number, half: number, duty: number, lift: number, kick: number) => {
	let u = (phase / TAU) % 1;
	if (u >= 0.5) u -= 1;
	if (u < -0.5) u += 1;
	if (Math.abs(u) <= duty / 2) {
		const down = u / duty + 0.5;
		const push = clamp((down - 0.62) / 0.38);
		return {z: half * (1 - 2 * down), up: 0.5 * Math.sin(0.75 * push * push), pitch: 0.75 * push * push - 0.28 * clamp(1 - down / 0.16)};
	}
	const v = ((u < 0 ? u + 1 : u) - duty / 2) / (1 - duty);
	const fade = 0.34 * (1 - smooth(v / 0.35));
	return {z: half * (2 * smooth(v) - 1) - kick * Math.sin(Math.PI * v) * (1 - v), up: fade + lift * Math.sin(Math.PI * clamp(v * 0.94 + 0.03)) ** 1.1 * (1.15 - 0.4 * v), pitch: 0.75 * (1 - smooth(v / 0.5)) - 0.28 * smooth((v - 0.55) / 0.45)};
};

const gait = ({phase, stride, duty, high, bob, lift, kick, veer = 0}: {veer?: number; phase: number; stride: number; duty: number; high: number; bob: number; lift: number; kick: number}) => {
	const half = (duty * stride) / 2;
	const [left, right] = [footAt(phase, half, duty, lift, kick), footAt(phase + Math.PI, half, duty, lift, kick)];
	const reach = Math.sqrt(Math.max(1, (BODY.leg.h - 0.05) ** 2 - Math.max(0, half - 0.5) ** 2));
	const hip = Math.min(high, reach) + bob * Math.cos(2 * phase);
	const [on, across] = [Math.cos(veer), Math.sin(veer)];
	const legs = feet(hip, left.z * on, right.z * on, {up: [left.up, right.up], pitch: [left.pitch * on, right.pitch * on]});
	legs.legL!.z = Math.atan2(left.z * across, hip);
	legs.legR!.z = Math.atan2(right.z * across, hip);
	return legs;
};

export const armOf = (side: 1 | -1) => (side === 1 ? 'armL' : 'armR');
const other = (side: 1 | -1) => armOf(side === 1 ? -1 : 1);
const step = (side: 1 | -1, near: number, far: number): [number, number] => (side === 1 ? [near, far] : [far, near]);

export const JOINTS = ['hips', 'chest', 'head', 'armL', 'armR', 'legL', 'legR'] as const;
const FIELDS = ['x', 'y', 'z', 'bend', 'foot', 'wrist', 'lift', 'shift'] as const;

export const blend = (base: Body, over: Body, w: number): Body => {
	const mix = (p = 0, q = 0) => p + (q - p) * w;
	const legs = Boolean(over.legL || over.legR);
	const out: Body = {...base};
	if (over.air !== undefined || legs) out.air = mix(base.air, over.air);
	if (over.squash !== undefined || base.squash) out.squash = mix(base.squash, over.squash);
	if (legs) {
		out.hold = mix(base.hold ?? (base.high === undefined ? 0 : 1), over.hold ?? (over.high === undefined ? 0 : 1));
		out.high = over.high === undefined ? base.high : base.high === undefined ? over.high : mix(base.high, over.high);
	}
	for (const name of JOINTS) {
		const b = over[name] as Record<string, number> | undefined;
		if (!b) continue;
		const a = (base[name] ?? {}) as Record<string, number>;
		const joint: Record<string, number> = {};
		for (const field of FIELDS) if (a[field] !== undefined || b[field] !== undefined) joint[field] = mix(a[field], b[field]);
		out[name] = joint;
	}
	return out;
};

const footZ = ({x = 0, bend = 0}: Joint = {}) => {
	const {y, z} = ankleOf(bend);
	return y * Math.sin(x) + z * Math.cos(x);
};
// Feet do not slide to a new stance: one steps there, then the other.
export const stepTo = (base: Body, over: Body, w: number, high = 1): Body => {
	const out = blend(base, over, w);
	if (w <= 0 || w >= 1 || !over.legL || !over.legR || over.high === undefined || (base.hold ?? 0) < 0.5) return out;
	for (const [i, name] of (['legL', 'legR'] as const).entries()) {
		const [a, b] = [base[name] ?? {}, over[name]!];
		const far = Math.hypot(footZ(b) - footZ(a), 1.9 * ((b.z ?? 0) - (a.z ?? 0)));
		const own = clamp(w * 1.9 - 0.9 * i);
		const leg = blend({[name]: a}, {[name]: b}, own)[name]!;
		const lift = high * 1.1 * Math.sin(Math.PI * own) * Math.min(1, far / 0.4);
		out[name] = {...leg, x: (leg.x ?? 0) - lift * 0.5, bend: (leg.bend ?? 0) + lift, foot: (leg.foot ?? 0) - lift * 0.4};
	}
	return out;
};

// Pose to pose with an eased move between, for a performance with several beats in it.
const keyed = (s: number, keys: [number, Body][]): Body => {
	let pose = keys[0][1];
	for (let i = 1; i < keys.length; i++) {
		const [from, to] = [keys[i - 1][0], keys[i][0]];
		if (s <= from) break;
		pose = blend(keys[i - 1][1], keys[i][1], smooth((s - from) / (to - from)));
	}
	return pose;
};

const GUARD = (side: 1 | -1): Body => ({[armOf(side)]: {x: -0.75, y: 0.35 * -side, bend: 1.75}, [other(side)]: {x: -1.0, y: 0.4 * side, bend: 1.6}, head: {x: 0.1}});
const LYING: Body = {hips: {x: -1.5}, chest: {}, head: {x: 0.12}, armL: {x: 0, z: 0.55, bend: 0.25}, armR: {x: 0, z: -0.7, bend: 0.5}, legL: {z: 0.12, bend: 0.12}, legR: {x: -0.3, z: -0.1, bend: 0.55}, air: 0};
const SITTING: Body = {hips: {x: -0.12}, chest: {x: 0.12}, head: {}, armL: {x: 0.45, z: 0.25, bend: 0.1}, armR: {x: 0.45, z: -0.25, bend: 0.1}, legL: {x: -1.75, bend: 0.85, foot: 0.3, z: 0.1}, legR: {x: -1.5, bend: 0.3, z: -0.1}, air: 0};

export const MOVES: Record<string, Spec> = {
	stand: {stance: true, length: Infinity, enter: 0.35, leave: 0, pose: ({seed, load}) => {
		const lead = seed % 2 ? 1 : -1;
		return {...feet(2 - 0.12 * load, 0.05 * lead, -0.05 * lead), hips: {y: 0.05 * lead}, chest: {x: -0.14 * load, y: -0.04 * lead}, head: {x: 0.06 * load}, armL: {x: 0.06 - 0.05 * lead, bend: 0.16}, armR: {x: 0.06 + 0.05 * lead, bend: 0.16}};
	}},
	walk: {
		stance: true, travels: {speed: 1.35, stride: 1.12}, length: Infinity, enter: 0.32, leave: 0,
		pose: ({phase, stride, load, veer}) => {
			const swing = -Math.sin(phase);
			const legs = gait({veer, phase, stride, duty: 0.56, high: 1.9 - 0.1 * load, bob: 0.035, lift: 0.3, kick: 0.18});
			return {...legs, hips: {y: -0.08 * swing, z: 0.03 * Math.cos(phase)}, chest: {x: 0.05 - 0.16 * load, y: 0.17 * swing, z: -0.03 * Math.cos(phase)}, head: {x: 0.02 * Math.cos(2 * phase + 0.6), y: -0.08 * swing}, armL: {x: 0.02 + 0.5 * swing, bend: 0.3 - 0.24 * Math.min(0, swing), z: 0.03}, armR: {x: 0.02 - 0.5 * swing, bend: 0.3 + 0.24 * Math.max(0, swing), z: -0.03}};
		},
	},
	run: {
		stance: true, travels: {speed: 3.7, stride: 2.1}, length: Infinity, enter: 0.25, leave: 0,
		pose: ({phase, stride, speed, veer}) => {
			const swing = -Math.sin(phase);
			const arms = 0.6 * Math.min(1, 3.4 / speed) * swing;   // quicker steps, shorter swings
			const fast = clamp((speed - 2.5) / 3);
			const legs = gait({veer, phase, stride, duty: 0.36, high: 1.84, bob: -0.11, lift: 0.75 + 0.2 * fast, kick: 0.75});
			return {...legs, hips: {x: 0.05, y: -0.16 * swing, z: 0.04 * Math.cos(phase)}, chest: {x: 0.16 + 0.16 * fast, y: 0.2 * swing, z: -0.03 * Math.cos(phase)}, head: {x: -0.12 - 0.1 * fast + 0.03 * Math.cos(2 * phase), y: -0.14 * swing}, armL: {x: -0.05 + arms, bend: 1.45 - 0.3 * arms, z: 0.1, y: -0.12}, armR: {x: -0.05 - arms, bend: 1.45 + 0.3 * arms, z: -0.1, y: 0.12}};
		},
	},
	back_off: {
		stance: true, travels: {speed: 0.95, stride: 0.95, keeps: true}, length: Infinity, enter: 0.3, leave: 0,
		pose: ({phase, stride, veer}) => ({...gait({veer, phase, stride, duty: 0.6, high: 1.82, bob: 0.03, lift: 0.25, kick: 0}), hips: {x: -0.03}, chest: {x: -0.08}, head: {x: 0.05}, armL: {x: -0.75, bend: 1.25, z: 0.1}, armR: {x: -0.75, bend: 1.25, z: -0.1}}),
	},
	kneel: {stance: true, low: true, length: Infinity, enter: 0.5, leave: 0, hits: 0.42, pose: () => ({hips: {}, chest: {x: 0.1}, head: {}, armL: {x: -0.75, bend: 0.7}, armR: {x: 0.05, bend: 0.35}, legL: {x: -1.5, bend: 1.5, z: 0.05}, legR: {x: 0.12, bend: 1.5, foot: 0.5, z: -0.05}})},
	ride: {stance: true, low: true, straddle: true, length: Infinity, enter: 0.3, leave: 0, pose: ({s}) => ({hips: {}, chest: {x: 0.08 + wave(s, 0.9, 0.02)}, head: {}, armL: {x: -0.6, z: 0.1, bend: 0.75}, armR: {x: -0.6, z: -0.1, bend: 0.75}, legL: {x: -0.75, z: 0.42, bend: 0.6}, legR: {x: -0.75, z: -0.42, bend: 0.6}})},
	sit: {stance: true, low: true, length: Infinity, enter: 0.45, leave: 0, pose: ({seat}) => {
		const knee = 1.45 * smooth((seat - 0.2) / 0.25);
		return {hips: {}, chest: {x: 0.02}, head: {}, armL: {x: -0.4, bend: 0.8, z: 0.03}, armR: {x: -0.35, bend: 0.85, z: -0.03}, legL: {x: -1.5, z: 0.04, bend: knee}, legR: {x: -1.5, z: -0.04, bend: knee}};
	}},
	doze: {stance: true, low: true, length: Infinity, enter: 0.5, leave: 0, pose: ({s, seat}) => ({hips: {}, chest: {x: 0.2 + wave(s, 3.4, 0.05), z: 0.06}, head: {x: 0.06 + wave(s, 3.4, 0.08, -0.6), z: 0.22}, armL: {x: -0.5, z: 0.04, bend: 0.8}, armR: {x: -0.45, z: -0.04, bend: 0.8}, legL: {x: -1.48, z: 0.05, bend: 1.45 * smooth((seat - 0.2) / 0.25)}, legR: {x: -1.48, z: -0.05, bend: 1.45 * smooth((seat - 0.2) / 0.25)}})},
	crouch: {stance: true, length: Infinity, enter: 0.3, leave: 0, pose: () => ({...feet(1.12, 0.35, -0.25, {pitch: [0, 0.35], up: [0, 0.14]}), hips: {x: 0.12}, chest: {x: 0.42}, head: {x: -0.32}, armL: {x: -0.65, z: 0.1, bend: 1.1}, armR: {x: -0.4, z: -0.1, bend: 1}})},
	cheer: {
		stance: true, wide: true, length: Infinity, enter: 0.25, leave: 0,
		pose: ({s, seed}) => {
			const u = (((s + seed * 0.13) * 1.95) % 1 + 1) % 1;
			const hop = u > 0.32 ? 4 * ((u - 0.32) / 0.68) * (1 - (u - 0.32) / 0.68) : 0;
			const dip = u < 0.32 ? Math.sin((u / 0.32) * Math.PI) : 0;
			return {...feet(1.95 - 0.34 * dip, 0.05, -0.05, {pitch: [0.6 * hop, 0.6 * hop], up: [0.32 * hop, 0.2 * hop]}), air: 0.62 * hop, squash: 0.5 * dip, hips: {}, chest: {x: -0.1 + 0.18 * dip}, head: {x: -0.18 + 0.1 * dip}, armL: {x: -2.65 - 0.25 * hop, z: 0.32, bend: 0.75 - 0.6 * hop}, armR: {x: -2.55 - 0.3 * hop, z: -0.32, bend: 0.85 - 0.7 * hop}};
		},
	},
	dance: {
		stance: true, wide: true, length: Infinity, enter: 0.3, leave: 0,
		pose: ({s, seed}) => {
			const beat = (s + (seed % 2) * 0.07) * Math.PI * 3.6;
			const [side, hop, slow] = [Math.sin(beat / 2), Math.abs(Math.sin(beat / 2)), Math.sin(beat / 4 + seed)];
			const high = seed % 3;
			const arms = high === 0 ? {armL: {x: -2.3 + 0.35 * side, z: 0.35, bend: 0.7 - 0.5 * side}, armR: {x: -2.3 - 0.35 * side, z: -0.35, bend: 0.7 + 0.5 * side}} : high === 1 ? {armL: {x: -0.9 - 0.5 * side, z: 0.35, bend: 1.5}, armR: {x: -0.9 + 0.5 * side, z: -0.35, bend: 1.5}} : {armL: {x: -1.7 + 0.9 * side, z: 0.3, bend: 1 - 0.8 * side}, armR: {x: -1.7 - 0.9 * side, z: -0.3, bend: 1 + 0.8 * side}};
			const [l, r] = [Math.max(0, side), Math.max(0, -side)];
			return {...feet(1.7 + 0.18 * hop, 0.1 + 0.25 * l, 0.1 + 0.25 * r, {up: [0.42 * l, 0.42 * r], pitch: [0.35 * l, 0.35 * r]}), air: 0.05 * hop, hips: {shift: -0.2 * side, y: 0.24 * slow, z: -0.07 * side}, chest: {z: 0.14 * side, x: 0.04}, head: {z: -0.14 * side, x: -0.06 + 0.1 * (1 - hop)}, ...arms};
		},
	},
	cower: {stance: true, wide: true, length: Infinity, enter: 0.3, leave: 0, pose: ({s}) => ({...feet(1.35, 0.2, -0.2), hips: {x: 0.06, z: wave(s, 0.13, 0.012)}, chest: {x: 0.42}, head: {x: 0.14, z: wave(s, 0.17, 0.03)}, armL: {x: -1.75, z: -0.15, y: -0.5, bend: 1.7}, armR: {x: -1.75, z: 0.15, y: 0.5, bend: 1.7}})},
	arms_crossed: {stance: true, length: Infinity, enter: 0.35, leave: 0, pose: () => ({...feet(2, 0.05, -0.06), hips: {y: 0.06}, chest: {x: -0.08}, head: {x: 0.06}, armL: {x: -0.55, y: -1.15, bend: 1.55}, armR: {x: -0.75, y: 1.15, bend: 1.55}})},
	hands_on_hips: {stance: true, wide: true, length: Infinity, enter: 0.35, leave: 0, pose: () => ({...feet(2, 0, 0, {apart: 0.08}), chest: {x: -0.1}, head: {}, armL: {x: 0.35, z: 0.68, y: -1.2, bend: 1.45}, armR: {x: 0.35, z: -0.68, y: 1.2, bend: 1.45}})},
	weep: {stance: true, length: Infinity, enter: 0.4, leave: 0, pose: ({s}) => ({...feet(1.85, 0.05, -0.1), chest: {x: 0.3 + 0.05 * Math.abs(Math.sin(s * 5.5))}, head: {x: 0.24}, armL: {x: -1.2, y: -0.75, bend: 2}, armR: {x: -1.2, y: 0.75, bend: 2}})},
	guard: {stance: true, length: Infinity, enter: 0.25, leave: 0, pose: ({s, seed}) => ({...feet(1.84 + wave(s, 0.62, 0.04, seed), 0.4, -0.4, {pitch: [0, 0.2], up: [0, 0.09]}), hips: {y: -0.2}, chest: {x: 0.14, y: 0.05}, ...GUARD(-1)})},
	lie_down: {stance: true, wide: true, low: true, length: Infinity, enter: 0.45, leave: 0, hits: 0.4, pose: () => LYING},
	fall: {
		stance: true, wide: true, low: true, length: Infinity, enter: 0.1, leave: 0, hits: 0.52,
		pose: ({s}) => {
			const drop = clamp(s / 0.52) ** 2;
			const bounce = s > 0.52 ? 0.24 * Math.abs(Math.sin((s - 0.52) * 11)) * Math.exp(-(s - 0.52) * 7) : 0;
			const flail = 1 - smooth((s - 0.45) / 0.35);
			const air: Body = {hips: {x: -1.5 * drop}, chest: {x: 0.35 * drop * flail}, head: {x: 0.35 * flail}, armL: {x: -1.9, z: 0.6, bend: 0.5 + 0.3 * Math.sin(s * 21)}, armR: {x: -1.7, z: -0.6, bend: 0.6 + 0.3 * Math.sin(s * 19)}, legL: {x: -0.55, bend: 0.8}, legR: {x: -0.25, bend: 0.5}};
			return {...blend(blend({}, air, 1), {...LYING, hips: {x: -1.5 * drop}}, 1 - flail), air: bounce};
		},
	},
	fall_front: {
		stance: true, wide: true, low: true, length: Infinity, enter: 0.1, leave: 0, hits: 0.5,
		pose: ({s}) => {
			const drop = clamp(s / 0.5) ** 2;
			return {hips: {x: 1.5 * drop}, chest: {x: -0.12 * drop}, head: {x: -0.3}, armL: {x: -2.4 * smooth(s / 0.35), z: 0.35, bend: 0.5}, armR: {x: -2.2 * smooth(s / 0.35), z: -0.35, bend: 0.7}, legL: {z: 0.08, bend: 0.12 + 0.5 * drop * Math.exp(-Math.max(0, s - 0.5) * 5)}, legR: {z: -0.08, bend: 0.5 * drop}, air: s > 0.5 ? 0.16 * Math.abs(Math.sin((s - 0.5) * 12)) * Math.exp(-(s - 0.5) * 8) : 0};
		},
	},
	get_up: {
		stance: true, wide: true, length: Infinity, enter: 0.12, leave: 0,
		pose: ({s, seed}) => keyed(s, [[0, LYING], [0.42, SITTING], [0.85, {...feet(0.95, 0.45, -0.35, {up: [0, 0.25], pitch: [0, 0.55]}), hips: {x: 0.15}, chest: {x: 0.55}, head: {x: -0.3}, armL: {x: -0.5, bend: 0.5}, armR: {x: 0.1, bend: 0.2}}], [1.3, MOVES.stand.pose({s, seed, load: 0} as Act)]]),
	},
	float: {
		stance: true, wide: true, floats: true, length: Infinity, enter: 0.55, leave: 0,
		pose: ({s, seed}) => {
			const slow = 1.9 + (seed % 4) * 0.22;
			const kick = wave(s, slow, 0.3, seed);
			const paddle = wave(s, slow * 0.8, 0.24, seed * 1.7);
			const roll = wave(s, slow * 2.3, 0.14, seed * 2.1);
			if (seed % 3 === 1) return {hips: {x: -0.3, z: roll}, chest: {x: -0.06}, head: {x: 0.2}, armL: {x: -1.25 + paddle, z: 0.85, bend: 0.5}, armR: {x: -1.25 - paddle, z: -0.85, bend: 0.5}, legL: {x: -0.75 + kick, z: 0.2, bend: 0.7 + kick}, legR: {x: -0.3 - kick, z: -0.2, bend: 0.7 - kick}};
			if (seed % 3 === 2) return {hips: {x: 0.42, z: roll}, chest: {x: -0.12}, head: {x: -0.3}, armL: {x: -1.9 + paddle, z: 0.6, bend: 0.4}, armR: {x: -1.9 - paddle, z: -0.6, bend: 0.4}, legL: {x: 0.3 + kick, z: 0.16, bend: 0.5 + kick}, legR: {x: 0 - kick, z: -0.16, bend: 0.5 - kick}};
			return {hips: {x: 0.04, z: roll + 0.1}, chest: {}, head: {}, armL: {x: -0.5 + paddle, z: 1.3 + paddle * 0.7, bend: 0.5}, armR: {x: -0.5 - paddle, z: -1.3 + paddle * 0.7, bend: 0.5}, legL: {x: -0.6 + kick, z: 0.24, bend: 0.7 + kick}, legR: {x: 0.1 - kick, z: -0.24, bend: 0.7 - kick}};
		},
	},

	grab: {length: Infinity, enter: 0.3, leave: 0.3, wide: true, aims: true, takesRope: true, pose: () => ({})},
	throw: {
		wide: true, length: 1.15, enter: 0.2, leave: 0.35, strikes: 0.46,
		pose: ({s, side}) => {
			const back = smooth(s / 0.36);
			const go = smooth((s - 0.32) / 0.17);
			const [l, r] = step(side, -0.42, 0.12 + 0.5 * go);
			return {...feet(1.82 - 0.08 * go, l, r, {pitch: step(side, 0.5 * go, 0), up: step(side, 0.22 * go, 0.3 * Math.sin(Math.PI * go))}), hips: {x: -0.06 * back + 0.14 * go, y: -side * (-0.12 * back + 0.25 * go)}, chest: {x: -0.2 * back + 0.44 * go, y: -side * (-0.45 * back + 0.95 * go)}, head: {x: -0.1, y: -side * (0.6 * back - 1.1 * go)}, [armOf(side)]: {x: -1.9 * back - 0.55 * go + 1.15 * smooth((s - 0.46) / 0.25), z: side * 0.3 * (1 - go), bend: 1.9 * back * (1 - go) + 0.12}, [other(side)]: {x: -1.35 * back * (1 - go) + 0.35 * go, bend: 0.35 + 0.8 * go}};
		},
	},
	drop: {length: 0.8, enter: 0.12, leave: 0.35, wide: true, strikes: 0.16, pose: ({s}) => {
		const open = smooth((s - 0.1) / 0.12);
		return {chest: {x: -0.06}, armL: {x: -0.55, z: 0.45 * open, bend: 1.05}, armR: {x: -0.55, z: -0.45 * open, bend: 1.05}};
	}},
	punch: {
		wide: true, length: 0.85, enter: 0.2, leave: 0.35, strikes: 0.36,
		pose: ({s, side}) => {
			const load = smooth(s / 0.2);
			const jab = smooth((s - 0.25) / 0.1) * (1 - 0.75 * smooth((s - 0.45) / 0.22));
			const [l, r] = step(side, -0.38, 0.28 + 0.18 * jab);
			return {air: 0.3 * Math.sin(Math.PI * clamp(s / 0.2)), ...feet(1.95 - 0.03 * jab, l, r, {pitch: step(side, 0.55 * jab, 0), up: step(side, 0.24 * jab, 0.45 * Math.sin(Math.PI * clamp((s - 0.25) / 0.1)))}), hips: {x: 0.06 * jab, y: -side * (-0.12 * load + 0.3 * jab)}, chest: {x: 0.06 + 0.16 * jab, y: -side * (-0.5 * load + 0.95 * jab)}, head: {x: 0.02, y: -side * (0.45 * load - 0.95 * jab)}, [armOf(side)]: {x: 0.55 * load * (1 - jab) - 1.55 * jab, y: 0.2 * -side * (1 - jab), bend: 1.7 * load * (1 - jab) + 0.04}, [other(side)]: {x: -0.8 * load + 1.25 * jab, z: side * 0.3 * jab, bend: 1.3 - 0.8 * jab}};   // the other arm swings back for balance, never across the chest
		},
	},
	kick: {
		wide: true, length: 0.95, enter: 0.18, leave: 0.35, strikes: 0.4,
		pose: ({s, side}) => {
			const chamber = smooth(s / 0.24);
			const snap = smooth((s - 0.27) / 0.12) * (1 - smooth((s - 0.48) / 0.2));
			const legs = feet(1.88, 0, 0);
			const leg = side === 1 ? 'legL' : 'legR';
			return {...legs, [leg]: {x: -1.15 * chamber - 0.35 * snap, bend: 1.7 * chamber * (1 - snap) + 0.05, foot: 0.3 * chamber}, hips: {x: -0.12 * snap}, chest: {x: -0.12 * chamber - 0.12 * snap}, head: {x: 0.12}, [armOf(side)]: {x: 0.35 * snap - 0.5, bend: 1.3}, [other(side)]: {x: -0.9, bend: 1.5}};
		},
	},
	flick: {   // one finger is enough: the arm comes up slowly, the hand snaps, nothing else moves
		wide: true, length: 1.3, enter: 0.3, leave: 0.4, strikes: 0.55,
		pose: ({s, side}) => {
			const up = smooth(s / 0.42);
			const snap = smooth((s - 0.5) / 0.05) * (1 - 0.6 * smooth((s - 0.62) / 0.3));
			return {...feet(1.96, 0.1, -0.12), chest: {y: -side * (0.12 * up + 0.2 * snap), x: 0.03}, head: {x: 0.02}, [armOf(side)]: {x: -1.45 * up - 0.1 * snap, z: side * 0.04, bend: 0.75 * up * (1 - snap), wrist: 0.7 * up * (1 - snap) - 0.35 * snap}};
		},
	},
	stop_fist: {   // the open hand is simply there. The feet do not give way
		wide: true, length: 1.4, enter: 0.14, leave: 0.4, strikes: 0.2,
		pose: ({s, side}) => {
			const jar = Math.exp(-Math.max(0, s - 0.2) * 9) * smooth((s - 0.17) / 0.04);
			return {...feet(1.9 - 0.06 * jar, 0.34, -0.42, {pitch: [0, 0.2], up: [0, 0.09]}), hips: {y: -side * 0.18}, chest: {x: 0.05 - 0.05 * jar, y: -side * 0.4}, head: {x: 0.03, y: side * 0.5}, [armOf(side)]: {x: -1.5 + 0.1 * jar, bend: 0.15 + 0.25 * jar, wrist: -0.9}, [other(side)]: {x: 0.12, bend: 0.25}};
		},
	},
	lean_away: {   // the whole upper body goes back under the fist, the feet stay
		wide: true, length: 1, enter: 0.14, leave: 0.35,
		pose: ({s, side}) => {
			const back = smooth(s / 0.17) * (1 - 0.9 * smooth((s - 0.55) / 0.35));
			return {...feet(1.92 - 0.2 * back, 0.36, -0.4, {pitch: [0, 0.2], up: [0, 0.09]}), hips: {x: -0.28 * back, z: 0.1 * side * back}, chest: {x: -0.62 * back, z: 0.2 * side * back}, head: {x: 0.25 * back}, armL: {x: 0.35 * back, z: 0.55 * back, bend: 0.5}, armR: {x: 0.35 * back, z: -0.55 * back, bend: 0.5}};
		},
	},
	sweep: {   // down on one leg, the other goes round at the height of the ankles
		wide: true, length: 1.05, enter: 0.16, leave: 0.4, strikes: 0.42,
		pose: ({s, side}) => {
			const down = smooth(s / 0.24) * (1 - smooth((s - 0.72) / 0.3));
			const round = smooth((s - 0.24) / 0.22);
			const [near, far] = side === 1 ? (['legL', 'legR'] as const) : (['legR', 'legL'] as const);
			return {...feet(1.95 - 1.0 * down, 0.2, -0.2), [near]: {x: -1.35 * down, z: side * (0.7 - 1.3 * round) * down, bend: 0.08, foot: 0.1}, [far]: {x: -1.2 * down, bend: 2.2 * down, foot: 0.4 * down}, hips: {y: side * (0.7 - 1.5 * round) * down}, chest: {x: 0.35 * down, y: -side * 0.4 * down}, armL: {x: 0.2, z: 0.7 * down, bend: 0.4}, armR: {x: 0.2, z: -0.7 * down, bend: 0.4}};
		},
	},
	stagger: {stance: true, wide: true, travels: {speed: 1.7, stride: 0.8, keeps: true}, length: Infinity, enter: 0.1, leave: 0, pose: ({phase, stride, veer, s}) => ({...gait({veer, phase, stride, duty: 0.55, high: 1.72, bob: 0.06, lift: 0.3, kick: 0}), hips: {x: -0.16, z: 0.1 * Math.sin(s * 9)}, chest: {x: -0.2, z: 0.12 * Math.sin(s * 9 + 1)}, head: {x: 0.15}, armL: {x: -0.9 + 0.5 * Math.sin(s * 13), z: 0.9, bend: 0.5}, armR: {x: -0.9 - 0.5 * Math.sin(s * 13), z: -0.9, bend: 0.5}})},
	launched: {   // folded round the blow, off the ground; give "to" and "for". A "fall" at the end puts them down
		stance: true, wide: true, low: true, length: Infinity, enter: 0.05, leave: 0,
		pose: ({s}) => {
			const open = smooth((s - 0.12) / 0.3);
			return {hips: {x: -0.35 - 0.5 * open + 0.1 * Math.sin(s * 9)}, chest: {x: 0.75 - 0.6 * open}, head: {x: 0.45 - 0.3 * open}, armL: {x: -1.55 + 0.25 * Math.sin(s * 17), z: 0.35 + 0.35 * open, bend: 0.12}, armR: {x: -1.5 - 0.25 * Math.sin(s * 19), z: -0.35 - 0.35 * open, bend: 0.12}, legL: {x: -1.25 + 0.2 * open, z: 0.12, bend: 0.25}, legR: {x: -1.05 + 0.1 * open, z: -0.12, bend: 0.45}, air: 2.0 * smooth(s / 0.14)};
		},
	},
	block: {wide: true, length: 1.1, enter: 0.24, leave: 0.3, pose: ({s}) => {
		const jar = Math.exp(-Math.max(0, s - 0.3) * 7) * smooth((s - 0.27) / 0.06);
		return {...feet(1.8 - 0.08 * jar, 0.35, -0.5, {pitch: [0, 0.2], up: [0, 0.09]}), hips: {x: -0.06 - 0.06 * jar}, chest: {x: 0.04 - 0.16 * jar}, head: {x: 0.18}, armL: {x: -1.45 + 0.2 * jar, y: -0.6, bend: 1.65}, armR: {x: -1.55 + 0.2 * jar, y: 0.6, bend: 1.65}};
	}},
	dodge: {wide: true, length: 1, enter: 0.12, leave: 0.35, pose: ({s, side}) => {
		const duck = smooth(s / 0.2) * (1 - 0.35 * smooth((s - 0.5) / 0.3));
		return {...feet(1.92 - 0.75 * duck, 0.25, -0.25, {apart: 0.16 * duck}), hips: {shift: 0.75 * side * duck, z: -0.12 * side * duck}, chest: {x: 0.3 * duck, z: -0.35 * side * duck}, head: {x: -0.2, z: 0.2 * side * duck}, armL: {x: -0.8, y: -0.3, bend: 1.7}, armR: {x: -0.8, y: 0.3, bend: 1.7}};
	}},
	hit: {
		wide: true, length: 0.95, enter: 0.13, leave: 0.4,
		pose: ({s, side}) => {
			const jolt = Math.exp(-s * 2.6);
			return {...feet(1.88, 0.3, -0.5, {pitch: [0, 0.25], up: [0, 0.1]}), hips: {x: -0.16 * jolt}, chest: {x: -0.38 * jolt, y: 0.4 * side * jolt}, head: {x: -0.3 * jolt, y: 0.6 * side * jolt, z: 0.2 * side * jolt}, armL: {x: -0.9, z: 0.55 * jolt, bend: 0.8}, armR: {x: -0.8, z: -0.55 * jolt, bend: 0.9}};
		},
	},
	push: {
		wide: true, length: 1, enter: 0.12, leave: 0.35, strikes: 0.42,
		pose: ({s}) => {
			const pull = smooth(s / 0.22);
			const shove = smooth((s - 0.26) / 0.16);
			return {...feet(1.75, -0.6 + 0.1 * shove, 0.2 + 0.45 * shove, {pitch: [0.5 * shove, 0], up: [0.22 * shove, 0.2 * Math.sin(Math.PI * shove)]}), hips: {x: 0.1 * shove}, chest: {x: -0.12 * pull + 0.4 * shove}, head: {x: -0.15}, armL: {x: -0.5 - 0.95 * shove, y: -0.15, bend: 1.9 * pull * (1 - shove) + 0.08}, armR: {x: -0.5 - 0.95 * shove, y: 0.15, bend: 1.9 * pull * (1 - shove) + 0.08}};
		},
	},
	shove_along: {stance: true, travels: {speed: 0.8, stride: 0.9}, length: Infinity, enter: 0.3, leave: 0, pose: ({phase, stride, veer}) => ({...gait({veer, phase, stride, duty: 0.62, high: 1.6, bob: 0.03, lift: 0.22, kick: 0.1}), hips: {x: 0.12}, chest: {x: 0.42}, head: {x: -0.35}, armL: {x: -1.55, bend: 0.35}, armR: {x: -1.55, bend: 0.35}})},
	catch: {wide: true, length: 1.2, enter: 0.18, leave: 0.35, aims: true, reaches: true, pose: ({s}) => {
		const take = Math.exp(-Math.max(0, s - 0.5) * 6) * smooth((s - 0.47) / 0.07);
		return {...feet(1.72 - 0.14 * take, 0.35, -0.4, {pitch: [0, 0.15], up: [0, 0.07]}), chest: {x: 0.1 - 0.2 * take}, head: {x: -0.08}};
	}},
	bow: {length: 1.4, enter: 0.3, leave: 0.4, pose: () => ({...feet(1.93, 0.25, -0.2), chest: {x: 0.72}, head: {x: 0.2}, armL: {x: 0.3, bend: 0.3}, armR: {x: -0.8, y: 0.9, bend: 1.5}})},
	shout: {
		wide: true, length: 1.3, enter: 0.2, leave: 0.3,
		pose: ({s}) => ({...feet(1.86, 0.3, -0.3), chest: {x: -0.12 + 0.24 * smooth((s - 0.08) / 0.14) + wave(s, 0.11, 0.012)}, head: {x: -0.26}, armL: {x: -0.55, y: 0.35, z: 0.5, bend: 1.05}, armR: {x: -0.55, y: -0.35, z: -0.5, bend: 1.05}}),
	},
	sleep: {stance: true, low: true, length: Infinity, enter: 0.45, leave: 0, pose: ({s}) => ({hips: {x: -1.5}, chest: {x: wave(s, 3.1, 0.03)}, head: {x: 0.3}, armL: {z: 0.02, bend: 0.2}, armR: {z: -0.02, bend: 0.2}, legL: {z: 0.03}, legR: {z: -0.03}})},

	shift: {length: 1.6, enter: 0.5, leave: 0.5, pose: ({side}) => ({hips: {shift: 0.13 * side, z: 0.05 * side}, chest: {z: -0.09 * side}, legL: {z: -0.05 * side}, legR: {z: -0.05 * side}})},
	turn: {length: 0.5, enter: 0.15, leave: 0.2, pose: () => ({chest: {y: 0}})},
	look: {length: 0.4, enter: 0.1, leave: 0.1, pose: () => ({})},
	point: {length: 1.6, enter: 0.22, leave: 0.3, aims: true, pose: ({side}) => ({chest: {y: -0.16 * side, x: 0.08}, [other(side)]: {x: 0.12, bend: 0.5}})},
	wave: {wide: true, length: 1.5, enter: 0.22, leave: 0.28, pose: ({s, side}) => ({chest: {z: -0.06 * side}, [armOf(side)]: {x: -2.55, y: -0.2 * side, z: side * (0.35 + 0.1 * Math.sin(s * 13)), bend: 0.75 + 0.45 * Math.sin(s * 13), wrist: 0.25 * Math.sin(s * 13 - 0.9)}})},
	laugh: {   // head thrown back, one hand pointing at what is funny, the other on the hip, the shoulders bouncing
		wide: true, length: 1.8, enter: 0.2, leave: 0.3,
		pose: ({s, seed, side}) => {
			const beat = Math.abs(Math.sin((s + seed * 0.07) * 12));
			return {hips: {x: -0.06}, chest: {x: 0.06 - 0.12 * beat, z: wave(s, 0.9, 0.07)}, head: {x: -0.1 + 0.16 * beat, z: wave(s, 1.1, 0.1)}, [armOf(side)]: {x: -1.25 - 0.14 * beat, z: side * 0.12, bend: 0.2 + 0.12 * beat}, [other(side)]: {x: 0.18, z: -side * 0.5, bend: 1.5, lift: 0.08 * beat}};
		},
	},
	nod: {length: 0.8, enter: 0.1, leave: 0.15, pose: ({s}) => ({chest: {x: 0.03 + 0.03 * Math.sin(s * 15.7 - 1.9)}, head: {x: 0.17 + 0.2 * Math.sin(s * 15.7 - 1.5)}})},
	shake_head: {length: 0.9, enter: 0.1, leave: 0.15, pose: ({s}) => ({head: {y: 0.42 * Math.sin(s * 15)}, chest: {y: 0.06 * Math.sin(s * 15 - 0.6)}})},
	shrug: {wide: true, length: 1.1, enter: 0.2, leave: 0.25, pose: () => ({chest: {x: -0.05}, head: {z: 0.16, x: 0.05}, armL: {x: -0.35, z: 0.3, y: 0.55, bend: 1.4, lift: 0.14}, armR: {x: -0.35, z: -0.3, y: -0.55, bend: 1.4, lift: 0.14}})},
	think: {length: 1.8, enter: 0.3, leave: 0.35, pose: ({s, side}) => ({chest: {x: 0.06, y: 0.08 * side}, head: {x: 0.1, z: 0.12 * side + wave(s, 1.6, 0.03)}, [armOf(side)]: {x: -0.95, y: -0.75 * side, bend: 2.15}, [other(side)]: {x: -0.5, y: 1.0 * side, bend: 1.55}})},
	facepalm: {length: 1.4, enter: 0.22, leave: 0.35, pose: ({side}) => ({chest: {x: 0.2}, head: {x: 0.3}, [armOf(side)]: {x: -1.45, y: -0.8 * side, bend: 2.1}})},
	clap: {length: 1.5, enter: 0.2, leave: 0.25, pose: ({s}) => {
		const open = 0.5 + 0.5 * Math.cos(s * 21);
		return {chest: {x: -0.04}, head: {x: -0.06}, armL: {x: -0.75, y: -0.95 + 0.4 * open, bend: 1.35}, armR: {x: -0.75, y: 0.95 - 0.4 * open, bend: 1.35}};
	}},
	beg: {length: 1.6, enter: 0.3, leave: 0.35, pose: ({s}) => ({...feet(1.7, 0.2, -0.2), chest: {x: 0.2 + wave(s, 0.5, 0.03)}, head: {x: -0.28}, armL: {x: -0.95, y: -0.9, bend: 1.6}, armR: {x: -0.95, y: 0.9, bend: 1.6}})},
	fist_pump: {wide: true, length: 1, enter: 0.24, leave: 0.3, pose: ({s, side}) => {
		const pull = smooth((s - 0.2) / 0.16);
		return {...feet(1.9 - 0.2 * pull, 0.2, -0.2), chest: {x: 0.05 + 0.1 * pull}, head: {x: -0.1}, [armOf(side)]: {x: -2.2 + 1.5 * pull, bend: 0.6 + 1.4 * pull}, [other(side)]: {bend: 1.4, x: -0.2}};
	}},
	recoil: {
		wide: true, length: 1.0, enter: 0.17, leave: 0.4,
		pose: ({s}) => {
			const jolt = Math.exp(-s * 3.2);
			return {...feet(1.8, 0.3, -0.55, {pitch: [0, 0.2], up: [0, 0.09]}), air: 0.35 * Math.max(0, Math.sin(s * 16)) * jolt, hips: {x: -0.1}, chest: {x: -0.26 * (0.4 + 0.6 * jolt)}, head: {x: -0.04}, armL: {x: -0.6, z: 0.5, y: 0.1, bend: 1.15}, armR: {x: -0.6, z: -0.5, y: -0.1, bend: 1.15}};
		},
	},
	jump: {
		wide: true, length: 1.2, enter: 0.1, leave: 0.2, hits: 0.74,
		pose: ({s}) => {
			const u = clamp((s - 0.24) / 0.5);
			const dip = s < 0.24 ? Math.sin(clamp(s / 0.24) ** 1.5 * Math.PI) : 0;
			const land = s > 0.74 ? Math.exp(-(s - 0.74) * 7) * smooth((s - 0.74) / 0.05) : 0;
			const fly = s > 0.24 && s < 0.74 ? Math.sin(u * Math.PI) : 0;
			return {...feet(1.95 - 0.62 * dip - 0.62 * land, 0.12 + 0.2 * fly, -0.12 - 0.1 * fly, {up: [0.55 * fly, 0.3 * fly], pitch: [0.5 * fly * (1 - u), 0.8 * fly * (1 - u)]}), air: 4 * u * (1 - u) * 1.9, squash: land - 0.4 * fly * (1 - u), hips: {x: 0.12 * (dip + land)}, chest: {x: 0.42 * dip + 0.36 * land - 0.06 * fly}, head: {x: -0.25 * dip - 0.15 * land}, armL: {x: 0.85 * dip - 2.1 * smooth(u * 1.7) * (1 - 0.75 * smooth((s - 0.6) / 0.2)), z: 0.2, bend: 0.3 + 0.4 * fly}, armR: {x: 0.85 * dip - 2.1 * smooth(u * 1.7) * (1 - 0.75 * smooth((s - 0.6) / 0.2)), z: -0.2, bend: 0.3 + 0.4 * fly}};
		},
	},
	talk: {
		wide: true, length: 2, enter: 0.25, leave: 0.3,
		pose: ({s, seed}) => {
			const beat = (period: number, phase: number) => 0.5 + 0.5 * Math.sin((TAU * s) / period + phase + seed);
			const lead = seed % 2;
			const [a, b] = [beat(1.35, 0), beat(1.7, 2.4)];
			return {chest: {x: 0.05 + wave(s, 0.9, 0.035), y: wave(s, 1.5, 0.09)}, head: {x: wave(s, 0.45, 0.05), z: wave(s, 1.3, 0.06)}, armL: {x: -0.15 - (lead ? 0.55 : 0.25) * a, y: 0.25 - 0.5 * beat(0.8, 1), z: 0.08, bend: 0.75 + (lead ? 0.75 : 0.35) * a, wrist: 0.25 * beat(0.6, 0)}, armR: {x: -0.15 - (lead ? 0.25 : 0.55) * b, y: -0.25 + 0.5 * beat(0.9, 0), z: -0.08, bend: 0.75 + (lead ? 0.35 : 0.75) * b, wrist: 0.25 * beat(0.7, 2)}};
		},
	},
	double_take: {length: 1.5, enter: 0.12, leave: 0.35, pose: ({s, side}) => {   // looks, looks away satisfied, and only then understands
		const away = smooth(s / 0.22) * (1 - smooth((s - 0.62) / 0.1));
		const back = smooth((s - 0.62) / 0.1);
		const jolt = back * Math.exp(-Math.max(0, s - 0.7) * 3);
		return {chest: {x: -0.2 * jolt, y: 0.12 * side * away}, head: {x: 0.08 * away - 0.2 * jolt, y: 0.75 * side * away}, armL: {x: -0.35 * jolt, z: 0.35 * jolt, bend: 0.5 * back}, armR: {x: -0.35 * jolt, z: -0.35 * jolt, bend: 0.5 * back}};
	}},
	equip: {length: 1, enter: 0.2, leave: 0.3, pose: ({s, side}) => ({chest: {y: -0.25 * side * Math.sin(Math.PI * clamp(s)), x: 0.08}, head: {y: -0.2 * side * Math.sin(Math.PI * clamp(s))}})},
	unequip: {length: 1, enter: 0.2, leave: 0.3, pose: ({s, side}) => ({chest: {y: -0.25 * side * Math.sin(Math.PI * clamp(s)), x: 0.08}, head: {y: -0.2 * side * Math.sin(Math.PI * clamp(s))}})},
	hold_up: {length: 1.8, enter: 0.3, leave: 0.35, pose: ({s, side}) => ({chest: {x: -0.06, z: -0.05 * side}, head: {x: -0.06}, [armOf(side)]: {x: -1.45 + 0.05 * Math.sin(s * 7), z: side * 0.12, bend: 0.55}})},
	pick_up: {length: 1.25, enter: 0.55, leave: 0.55, aims: true, reaches: true, pose: () => ({})},
	put_down: {length: 1.2, enter: 0.45, leave: 0.45, aims: true, reaches: true, pose: () => ({})},
	hand_over: {length: 1.9, enter: 0.62, leave: 1.05, aims: true, reaches: true, pose: () => ({})},
	receive: {length: 1.6, enter: 0.62, leave: 0.6, aims: true, reaches: true, pose: () => ({})},
};

// A feeling is carried by the whole body: added on top of whatever the figure is doing, read from the face it is wearing.
export const POSTURE: Record<string, Pose> = {
	angry: {chest: {x: 0.12}, head: {x: 0.1}, armL: {bend: 0.45, z: 0.08, lift: 0.04}, armR: {bend: 0.45, z: -0.08, lift: 0.04}},
	sad: {chest: {x: 0.12}, head: {x: 0.08, z: 0.05}, armL: {x: 0.04, bend: -0.12, lift: -0.05}, armR: {x: 0.04, bend: -0.12, lift: -0.05}},
	afraid: {hips: {x: -0.04}, chest: {x: 0.04}, head: {x: 0.06}, armL: {x: -0.3, y: -0.4, bend: 1.05, lift: 0.1}, armR: {x: -0.3, y: 0.4, bend: 1.05, lift: 0.1}},
	proud: {chest: {x: -0.13}, head: {x: -0.08}, armL: {z: 0.1, lift: 0.03}, armR: {z: -0.1, lift: 0.03}},
	happy: {chest: {x: -0.06}, head: {x: -0.03, z: 0.04}},
	startled: {chest: {x: -0.12}, head: {x: -0.05}, armL: {x: -0.2, bend: 0.6, z: 0.12}, armR: {x: -0.2, bend: 0.6, z: -0.12}},
	unsure: {head: {z: 0.13, x: 0.04}, chest: {y: 0.06}},
};
export const MOOD_POSTURE: Record<string, string> = {angry: 'angry', furious: 'angry', annoyed: 'angry', stern: 'angry', determined: 'proud', smug: 'proud', mock: 'proud', sad: 'sad', crying: 'sad', scared: 'afraid', terrified: 'afraid', worried: 'afraid', shock: 'startled', surprised: 'startled', happy: 'happy', laugh: 'happy', thinking: 'unsure'};

export const ARM = {hinges: [ELBOW], most: 2.3};
export const handAt = (side: 1 | -1, bend: number) => bentPoint(ARM.hinges, [-bend], new Vector3(side * HAND.x, HAND.y, 0));
