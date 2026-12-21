import {type Box3, Quaternion, Vector3} from 'three';
import {BODY, type Figure, HAND, type Joint, type Limb, type Place, type Pose, SHOULDER, STUD} from './body';
import {clearArms} from './overlap';
import type {FigurePlan, MovePlan, Target, ThingPlan, Vec3} from './plan';
import type {Rope} from './ropes';

const TAU = Math.PI * 2;
const DEG = Math.PI / 180;

export const clamp = (v: number, low = 0, high = 1) => Math.min(high, Math.max(low, v));
export const smooth = (u: number) => {
	const t = clamp(u);
	return t * t * (3 - 2 * t);
};
const swoop = (u: number) => {
	const t = clamp(u);
	return t < 0.5 ? 4 * t * t * t : 1 - (-2 * t + 2) ** 3 / 2;
};
const settle = (u: number) => {
	const t = clamp(u);
	return 1 - (1 - t) ** 3 * (1 + 1.9 * t);
};
const wave = (s: number, period: number, size: number, phase = 0) => size * Math.sin((TAU * s) / period + phase);

type Act = {s: number; length: number; phase: number; seed: number; side: 1 | -1};
type Spec = {
	stance?: boolean;
	travels?: {speed: number; stride: number};
	length: number;
	enter: number;
	leave: number;
	pose: (a: Act) => Pose & {air?: number};
	aims?: boolean;
	reaches?: boolean;
	low?: boolean;
	wide?: boolean;
	floats?: boolean;
	takesRope?: boolean;
	straddle?: boolean;
};

const armOf = (side: 1 | -1) => (side === 1 ? 'armL' : 'armR');

const MOVES: Record<string, Spec> = {
	stand: {stance: true, length: Infinity, enter: 0.35, leave: 0, pose: ({seed}) => {
		const lead = seed % 2 ? 1 : -1;
		return {hips: {y: 0.05 * lead}, chest: {y: -0.04 * lead}, head: {}, armL: {x: -0.07 - 0.07 * lead}, armR: {x: -0.07 + 0.07 * lead}, legL: {x: 0.07 * lead}, legR: {x: -0.07 * lead}};
	}},
	walk: {
		stance: true,
		travels: {speed: 1.35, stride: 1.28},
		length: Infinity,
		enter: 0.25,
		leave: 0,
		pose: ({phase}) => {
			const swing = Math.sin(phase);
			return {hips: {y: 0.07 * swing, z: 0.025 * Math.cos(phase)}, chest: {x: 0.05, y: -0.13 * swing}, head: {y: 0.05 * swing}, armL: {x: 0.6 * swing, z: 0.02}, armR: {x: -0.6 * swing, z: -0.02}, legL: {x: -0.52 * swing}, legR: {x: 0.52 * swing}};
		},
	},
	run: {
		stance: true,
		travels: {speed: 3.7, stride: 2.3},
		length: Infinity,
		enter: 0.18,
		leave: 0,
		pose: ({phase}) => {
			const swing = Math.sin(phase);
			return {air: 0.2 * Math.abs(Math.cos(phase)) ** 1.5, hips: {y: 0.1 * swing}, chest: {x: 0.2, y: -0.2 * swing}, head: {x: -0.12, y: 0.08 * swing}, armL: {x: -0.3 + 1.15 * swing, z: 0.08}, armR: {x: -0.3 - 1.15 * swing, z: -0.08}, legL: {x: -0.9 * swing}, legR: {x: 0.9 * swing}};
		},
	},
	kneel: {stance: true, low: true, length: Infinity, enter: 0.45, leave: 0, pose: () => ({hips: {}, chest: {x: 0.08}, head: {}, armL: {x: -0.5}, armR: {x: -0.42}, legL: {x: -1.5, z: 0.05}, legR: {x: -1.5, z: -0.05}})},
	ride: {stance: true, low: true, straddle: true, length: Infinity, enter: 0.3, leave: 0, pose: ({s}) => ({hips: {}, chest: {x: 0.08 + wave(s, 0.9, 0.02)}, head: {}, armL: {x: -0.95, z: 0.12}, armR: {x: -0.95, z: -0.12}, legL: {x: -0.55, z: 0.42}, legR: {x: -0.55, z: -0.42}})},
	sit: {stance: true, low: true, length: Infinity, enter: 0.4, leave: 0, pose: () => ({hips: {}, chest: {x: 0.02}, head: {}, armL: {x: -0.62, z: 0.03}, armR: {x: -0.55, z: -0.03}, legL: {x: -1.48, z: 0.04}, legR: {x: -1.48, z: -0.04}})},
	doze: {stance: true, low: true, length: Infinity, enter: 0.5, leave: 0, pose: ({s}) => ({hips: {}, chest: {x: 0.2 + wave(s, 3.4, 0.05), z: 0.06}, head: {x: 0.06 + wave(s, 3.4, 0.08, -0.6), z: 0.22}, armL: {x: -0.75, z: 0.04}, armR: {x: -0.7, z: -0.04}, legL: {x: -1.48, z: 0.05}, legR: {x: -1.48, z: -0.05}})},
	crouch: {stance: true, length: Infinity, enter: 0.35, leave: 0, pose: () => ({hips: {x: 0.1}, chest: {x: 0.5}, head: {x: -0.35}, armL: {x: -0.8, z: 0.1}, armR: {x: -0.5, z: -0.1}, legL: {x: -1.0}, legR: {x: 0.8}})},
	cheer: {
		stance: true,
		wide: true,
		length: Infinity,
		enter: 0.25,
		leave: 0,
		pose: ({s, seed}) => {
			const beat = Math.abs(Math.sin((s + seed * 0.13) * 6.2));
			return {air: 0.5 * beat, hips: {}, chest: {x: -0.08 + 0.06 * beat}, head: {x: -0.15}, armL: {x: -2.85 + 0.3 * beat, z: 0.28}, armR: {x: -2.7 - 0.3 * beat, z: -0.28}, legL: {x: -0.16 * beat, z: 0.05}, legR: {x: 0.16 * beat, z: -0.05}};
		},
	},
	dance: {
		stance: true,
		wide: true,
		length: Infinity,
		enter: 0.3,
		leave: 0,
		pose: ({s, seed}) => {
			const beat = (s + (seed % 2) * 0.07) * Math.PI * 3.6;
			const [side, hop, slow] = [Math.sin(beat / 2), Math.abs(Math.sin(beat / 2)), Math.sin(beat / 4 + seed)];
			const high = seed % 3;
			const arms = high === 0 ? {armL: {x: -2.5 + 0.35 * side, z: 0.35}, armR: {x: -2.5 - 0.35 * side, z: -0.35}} : high === 1 ? {armL: {x: -1.5 * hop, z: 0.5 + 0.5 * side}, armR: {x: -1.5 * hop, z: -0.5 + 0.5 * side}} : {armL: {x: -2.6 + 1.3 * side, z: 0.3}, armR: {x: -1.3 - 1.3 * side, z: -0.3}};
			return {air: 0.26 * hop, hips: {shift: 0.16 * side, y: 0.24 * slow, z: 0.07 * side}, chest: {z: -0.12 * side, x: 0.04}, head: {z: 0.14 * side, x: -0.06}, ...arms, legL: {x: -0.34 * Math.max(0, side), z: 0.1 * Math.max(0, side)}, legR: {x: -0.34 * Math.max(0, -side), z: -0.1 * Math.max(0, -side)}};
		},
	},
	cower: {stance: true, length: Infinity, enter: 0.3, leave: 0, pose: ({s}) => ({hips: {x: 0.06, z: wave(s, 0.13, 0.012)}, chest: {x: 0.38}, head: {x: 0.2, z: wave(s, 0.17, 0.03)}, armL: {x: -2.45, z: -0.42}, armR: {x: -2.45, z: 0.42}, legL: {x: -0.3}, legR: {x: 0.2}})},
	lie_down: {stance: true, wide: true, low: true, length: Infinity, enter: 0.45, leave: 0, pose: () => ({hips: {x: -1.5}, chest: {}, head: {x: 0.1}, armL: {z: 0.5}, armR: {z: -0.6}, legL: {z: 0.1}, legR: {z: -0.1, x: -0.12}})},

	float: {
		stance: true,
		wide: true,
		floats: true,
		length: Infinity,
		enter: 0.55,
		leave: 0,
		pose: ({s, seed}) => {
			const slow = 1.9 + (seed % 4) * 0.22;
			const kick = wave(s, slow, 0.3, seed);
			const paddle = wave(s, slow * 0.8, 0.24, seed * 1.7);
			const roll = wave(s, slow * 2.3, 0.14, seed * 2.1);
			if (seed % 3 === 1) return {hips: {x: -0.3, z: roll}, chest: {x: -0.06}, head: {x: 0.2}, armL: {x: -1.25 + paddle, z: 0.85}, armR: {x: -1.25 - paddle, z: -0.85}, legL: {x: -0.75 + kick, z: 0.2}, legR: {x: -0.3 - kick, z: -0.2}};
			if (seed % 3 === 2) return {hips: {x: 0.42, z: roll}, chest: {x: -0.12}, head: {x: -0.3}, armL: {x: -1.9 + paddle, z: 0.6}, armR: {x: -1.9 - paddle, z: -0.6}, legL: {x: 0.5 + kick, z: 0.16}, legR: {x: 0.2 - kick, z: -0.16}};
			return {hips: {x: 0.04, z: roll + 0.1}, chest: {}, head: {}, armL: {x: -0.5 + paddle, z: 1.5 + paddle * 0.7}, armR: {x: -0.5 - paddle, z: -1.5 + paddle * 0.7}, legL: {x: -0.5 + kick, z: 0.24}, legR: {x: 0.35 - kick, z: -0.24}};
		},
	},

	grab: {length: Infinity, enter: 0.3, leave: 0.3, wide: true, aims: true, takesRope: true, pose: () => ({})},
	throw: {
		wide: true,
		length: 1.1,
		enter: 0.12,
		leave: 0.35,
		pose: ({s, side}) => {
			const swing = smooth((s - 0.22) / 0.2);
			return {hips: {x: -0.08 + 0.16 * swing}, chest: {x: -0.2 + 0.34 * swing, y: side * (-0.4 + 0.7 * swing)}, head: {x: -0.15}, [armOf(side)]: {x: 0.9 - 3.7 * swing, z: side * 0.12}, legL: {x: side === 1 ? 0.35 : -0.35}, legR: {x: side === 1 ? -0.35 : 0.35}};
		},
	},
	punch: {
		wide: true, length: 0.75, enter: 0.08, leave: 0.3,
		pose: ({s, side}) => {
			const jab = smooth((s - 0.2) / 0.09);
			return {hips: {x: 0.04 * jab, y: side * (0.15 - 0.3 * jab)}, chest: {x: 0.04 + 0.12 * jab, y: side * (0.4 - 0.8 * jab)}, head: {x: -0.05}, [armOf(side)]: {x: 0.5 - 2.1 * jab}, [armOf(side === 1 ? -1 : 1)]: {x: -1.2 + 0.5 * jab}, legL: {x: side === 1 ? 0.3 : -0.3}, legR: {x: side === 1 ? -0.3 : 0.3}};
		},
	},
	block: {wide: true, length: 1.1, enter: 0.08, leave: 0.3, pose: ({s}) => ({hips: {x: -0.05}, chest: {x: -0.14 - 0.06 * Math.exp(-s * 5)}, head: {x: 0.12}, armL: {x: -2, z: -0.3}, armR: {x: -2, z: 0.3}, legL: {x: -0.3}, legR: {x: 0.3}})},
	push: {
		wide: true, length: 0.95, enter: 0.12, leave: 0.35,
		pose: ({s}) => {
			const shove = smooth((s - 0.25) / 0.14);
			return {hips: {x: 0.08 * shove}, chest: {x: -0.12 + 0.36 * shove}, head: {x: -0.12}, armL: {x: -0.7 - 0.95 * shove}, armR: {x: -0.7 - 0.95 * shove}, legL: {x: -0.4 * shove}, legR: {x: 0.35 * shove}};
		},
	},
	catch: {wide: true, length: 1.1, enter: 0.12, leave: 0.3, pose: ({s}) => ({hips: {x: -0.04}, chest: {x: -0.1 - 0.12 * Math.exp(-Math.abs(s - 0.35) * 9)}, head: {x: -0.1}, armL: {x: -1.45, z: -0.18}, armR: {x: -1.45, z: 0.18}, legL: {x: -0.2}, legR: {x: 0.2}})},
	bow: {length: 1.4, enter: 0.3, leave: 0.4, pose: () => ({chest: {x: 0.62}, head: {x: 0.2}, armL: {x: 0.1}, armR: {x: -0.9, z: 0.4}})},
	shout: {
		wide: true,
		length: 1.3,
		enter: 0.12,
		leave: 0.3,
		pose: ({s}) => ({chest: {x: -0.16 + wave(s, 0.11, 0.012)}, head: {x: -0.28}, armL: {x: -2.35, z: 0.1}, armR: {x: -2.35, z: -0.1}, legL: {x: -0.14, z: 0.08}, legR: {x: 0.12, z: -0.08}}),
	},
	sleep: {stance: true, low: true, length: Infinity, enter: 0.45, leave: 0, pose: ({s}) => ({hips: {x: -1.5}, chest: {x: wave(s, 3.1, 0.03)}, head: {x: 0.3}, armL: {z: 0.02}, armR: {z: -0.02}, legL: {z: 0.03}, legR: {z: -0.03}})},

	shift: {length: 1.6, enter: 0.5, leave: 0.5, pose: ({side}) => ({hips: {shift: 0.13 * side, z: 0.05 * side}, chest: {z: -0.09 * side}, legL: {z: -0.05 * side}, legR: {z: -0.05 * side}})},
	turn: {length: 0.5, enter: 0.15, leave: 0.2, pose: () => ({chest: {y: 0}})},
	look: {length: 0.4, enter: 0.1, leave: 0.1, pose: () => ({})},
	point: {length: 1.6, enter: 0.22, leave: 0.3, aims: true, pose: ({side}) => ({chest: {y: -0.16 * side, x: 0.06}})},
	wave: {wide: true, length: 1.5, enter: 0.22, leave: 0.28, pose: ({s, side}) => ({chest: {z: -0.06 * side}, [armOf(side)]: {x: -2.95, z: side * (0.3 + 0.28 * Math.sin(s * 13))}})},
	laugh: {
		length: 1.8,
		enter: 0.2,
		leave: 0.3,
		pose: ({s, seed}) => {
			const beat = Math.abs(Math.sin((s + seed * 0.07) * 13));
			return {hips: {x: -0.05}, chest: {x: 0.16 - 0.24 * beat, z: wave(s, 0.9, 0.06)}, head: {x: -0.28 + 0.24 * beat, z: wave(s, 1.1, 0.09)}, armL: {x: -0.75 - 0.18 * beat, z: -0.34}, armR: {x: -0.7 - 0.18 * beat, z: 0.34}};
		},
	},
	nod: {length: 0.8, enter: 0.1, leave: 0.15, pose: ({s}) => ({head: {x: 0.17 + 0.2 * Math.sin(s * 15.7 - 1.5)}})},
	shake_head: {length: 0.9, enter: 0.1, leave: 0.15, pose: ({s}) => ({head: {y: 0.42 * Math.sin(s * 15)}})},
	shrug: {wide: true, length: 1.1, enter: 0.2, leave: 0.25, pose: () => ({chest: {x: -0.05}, head: {z: 0.16}, armL: {x: -0.55, z: 0.62}, armR: {x: -0.55, z: -0.62}})},
	recoil: {
		wide: true,
		length: 0.9,
		enter: 0.09,
		leave: 0.4,
		pose: ({s}) => {
			const jolt = Math.exp(-s * 3.2);
			return {air: 0.35 * Math.max(0, Math.sin(s * 16)) * jolt, hips: {x: -0.1}, chest: {x: -0.26}, head: {x: -0.08}, armL: {x: -1.35, z: 0.5}, armR: {x: -1.35, z: -0.5}, legL: {x: -0.28}, legR: {x: 0.22}};
		},
	},
	jump: {
		wide: true,
		length: 0.8,
		enter: 0.12,
		leave: 0.18,
		pose: ({s}) => {
			const u = clamp((s - 0.14) / 0.5);
			return {air: 4 * u * (1 - u) * 1.9, chest: {x: s < 0.14 ? 0.16 : -0.05}, head: {x: s < 0.14 ? -0.1 : 0}, armL: {x: -2.6 * smooth(u * 3), z: 0.25}, armR: {x: -2.6 * smooth(u * 3), z: -0.25}, legL: {x: -0.35 * Math.sin(u * Math.PI)}, legR: {x: 0.3 * Math.sin(u * Math.PI)}};
		},
	},
	talk: {
		wide: true,
		length: 2,
		enter: 0.25,
		leave: 0.3,
		pose: ({s, seed}) => {
			const beat = (period: number, phase: number) => 0.5 + 0.5 * Math.sin((TAU * s) / period + phase + seed);
			return {chest: {x: 0.05 + wave(s, 0.9, 0.035), y: wave(s, 1.5, 0.09)}, head: {x: wave(s, 0.45, 0.06), z: wave(s, 1.3, 0.06)}, armL: {x: -0.3 - 0.75 * beat(1.25, 0), z: 0.1 + 0.14 * beat(0.7, 1)}, armR: {x: -0.35 - 0.85 * beat(1.5, 2.4), z: -0.1 - 0.16 * beat(0.8, 0)}};
		},
	},
	hold_up: {length: 1.8, enter: 0.3, leave: 0.35, pose: ({s, side}) => ({chest: {x: -0.04, z: -0.05 * side}, [armOf(side)]: {x: -1.78 + 0.07 * Math.sin(s * 9), z: side * 0.1}})},
	pick_up: {length: 1.1, enter: 0.45, leave: 0.45, aims: true, reaches: true, pose: () => ({})},
	put_down: {length: 1.1, enter: 0.45, leave: 0.45, aims: true, reaches: true, pose: () => ({})},
	hand_over: {length: 1.1, enter: 0.4, leave: 0.4, aims: true, reaches: true, pose: () => ({})},
	receive: {length: 1.1, enter: 0.4, leave: 0.4, aims: true, reaches: true, pose: () => ({})},
};

export const MOVE_NAMES = Object.keys(MOVES).filter((name) => name !== 'receive');
const GRAB = 0.5;
const CARRY: Joint = {x: -0.95};

type Grip = 'top' | 'pole' | 'hang';
const GRIPS: Record<string, Grip> = {umbrella: 'pole', balloon: 'pole', flower: 'pole', placard: 'pole', key: 'pole', note_card: 'pole', bell: 'hang', basket: 'hang', lantern: 'hang', rope_coil: 'hang'};
const LIES_FLAT = ['letter', 'phone', 'note_card', 'key', 'rope_coil'];
const FLAT = new Quaternion().setFromAxisAngle(new Vector3(1, 0, 0), -Math.PI / 2);
const HANG: Record<string, number> = {bell: 0.36, lantern: 0.38, basket: 0.44, rope_coil: 0.5};

type Holder = {who: string; hand: 'left' | 'right'};
type Keeping = {t: number; holder: Holder | null; spot: Vector3 | null};

type Leg = {from: Vector3; to: Vector3; start: number; end: number; speed: number; distance: number; before: number; floats?: boolean};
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
	carrier?: (t: number) => {spot: Vector3; turn: number};
};

const ramped = (u: number, edge: number) => {
	if (edge <= 0) return u;
	const full = 1 - edge;
	if (u < edge) return (u * u) / (2 * edge * full);
	if (u > 1 - edge) return 1 - (1 - u) ** 2 / (2 * edge * full);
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

export const castActor = (plan: FigurePlan, figure: Figure, scale: number, seed: number): Actor => {
	const actor: Actor = {plan, figure, scale, seed, legs: [], headings: [{t: -1, angle: plan.facing * DEG, length: 0.01}], stances: [{t: -1, move: {t: -1, move: 'stand', length: null}, spec: MOVES.stand}], gestures: [], looks: [{t: -1, target: null}], reach: new Map()};
	let spot = new Vector3(plan.at[0], plan.lift, plan.at[1]);
	let walked = 0;
	const addHeading = (t: number, angle: number, length: number) => actor.headings.push({t, angle: nearestTurn(actor.headings[actor.headings.length - 1].angle, angle), length});
	plan.moves.forEach((move, i) => {
		const spec = MOVES[move.move];
		const next = plan.moves.slice(i + 1).find((later) => MOVES[later.move].stance);
		if (spec.floats) {
			const high = plan.lift + (move.height ?? 2);
			const to = new Vector3(move.to?.[0] ?? spot.x, high, move.to?.[1] ?? spot.z);
			const from = move.t <= 0 ? spot.clone().setY(high) : spot;
			const length = move.length ?? Math.max(0.9, from.distanceTo(to) / FLOAT_SPEED);
			actor.legs.push({from, to, start: move.t, end: move.t + length, speed: FLOAT_SPEED, distance: 0, before: walked, floats: true});
			actor.stances.push({t: move.t <= 0 ? -1 : move.t, move, spec});
			if (move.facing !== undefined) addHeading(move.t, move.facing * DEG, 0.8);
			spot = to;
			if (high <= plan.lift) actor.stances.push({t: move.t + length - 0.15, move: {t: move.t + length, move: 'stand', length: null}, spec: MOVES.stand});
			return;
		}
		if (spec.travels && move.to) {
			const to = new Vector3(move.to[0], plan.lift, move.to[1]);
			const distance = spot.distanceTo(to);
			const speed = move.speed ?? spec.travels.speed;
			const length = move.length ?? distance / speed;
			if (distance > 0.02) addHeading(move.t - 0.05, headingTo(spot, to), 0.28);
			actor.legs.push({from: spot, to, start: move.t, end: move.t + length, speed, distance, before: walked});
			actor.stances.push({t: move.t, move, spec});
			spot = to;
			walked += distance;
			if (!next || next.t > move.t + length + 0.02) actor.stances.push({t: move.t + length - 0.08, move: {t: move.t + length, move: 'stand', length: null}, spec: MOVES.stand});
			if (move.facing !== undefined) addHeading(move.t + length - 0.1, move.facing * DEG, 0.4);
			return;
		}
		if (move.facing !== undefined) addHeading(move.t, move.facing * DEG, move.length ?? 0.45);
		if (move.move === 'look' || (move.move === 'point' && move.high)) actor.looks.push({t: move.t <= 0 ? -1 : move.t, target: move.target ?? (move.move === 'point' ? 'camera' : null), high: move.high});
		if (spec.stance) {
			actor.stances.push({t: move.t <= 0 ? -1 : move.t, move, spec});
			return;
		}
		actor.gestures.push({t: move.t, move, spec, length: move.length ?? spec.length});
	});
	return actor;
};

export const walkAt = (actor: Actor, t: number) => {
	if (actor.carrier) return {place: actor.carrier(t).spot, travelled: 0};
	const first = actor.legs[0];
	let place = new Vector3(actor.plan.at[0], actor.plan.lift, actor.plan.at[1]);
	let travelled = 0;
	if (!first) return {place, travelled};
	for (const leg of actor.legs) {
		if (t < leg.start) break;
		const span = Math.max(0.01, leg.end - leg.start);
		const u = ramped(clamp((t - leg.start) / span), leg.floats ? 0.4 : Math.min(0.3, 0.16 / span));
		place = leg.from.clone().lerp(leg.to, u);
		travelled = leg.before + leg.distance * u;
	}
	return {place, travelled};
};

export const turnAt = (actor: Actor, t: number) => {
	let angle = actor.headings[0].angle;
	for (const heading of actor.headings) if (t >= heading.t) angle += (heading.angle - angle) * swoop((t - heading.t) / Math.max(0.01, heading.length));
	return angle + (actor.carrier ? actor.carrier(t).turn : 0);
};

const JOINTS = ['hips', 'chest', 'head', 'armL', 'armR', 'legL', 'legR'] as const;

const blend = (base: Pose & {air?: number}, over: Pose & {air?: number}, w: number) => {
	const out: Pose & {air?: number} = {...base, air: (base.air ?? 0) * (1 - (over.air === undefined ? 0 : w)) + (over.air ?? 0) * w};
	for (const name of JOINTS) {
		const b = over[name];
		if (!b) continue;
		const a = (base[name] ?? {}) as Joint & {shift?: number};
		const c = b as Joint & {shift?: number};
		const mix = (p = 0, q = 0) => p + (q - p) * w;
		out[name] = {x: mix(a.x, c.x), y: mix(a.y, c.y), z: mix(a.z, c.z), shift: mix(a.shift, c.shift)};
	}
	return out;
};

const add = (pose: Pose, name: (typeof JOINTS)[number], by: Joint) => {
	const joint = (pose[name] ?? {}) as Joint;
	pose[name] = {...joint, x: (joint.x ?? 0) + (by.x ?? 0), y: (joint.y ?? 0) + (by.y ?? 0), z: (joint.z ?? 0) + (by.z ?? 0)};
};

const breathe = (pose: Pose, s: number, seed: number) => {
	const slow = 2.6 + (seed % 5) * 0.23;
	add(pose, 'chest', {x: wave(s, slow * 0.62, 0.022, seed), y: wave(s, slow * 1.9, 0.045, seed * 2), z: wave(s, slow, 0.026, seed)});
	add(pose, 'head', {x: wave(s, slow * 0.8, 0.035, seed * 3), y: wave(s, slow * 1.5, 0.075, seed), z: wave(s, slow * 1.2, 0.04, seed * 1.7)});
	add(pose, 'armL', {x: wave(s, slow * 0.9, 0.05, seed * 1.3), z: 0.012 + wave(s, slow * 0.62, 0.012, seed)});
	add(pose, 'armR', {x: wave(s, slow * 1.1, 0.05, seed * 2.1), z: -0.012 - wave(s, slow * 0.62, 0.012, seed)});
	const sway = wave(s, slow * 1.7, 0.045, seed);
	pose.hips = {...pose.hips, shift: (pose.hips?.shift ?? 0) + sway, z: (pose.hips?.z ?? 0) + sway * 0.4};
	add(pose, 'legL', {z: -sway * 0.55});
	add(pose, 'legR', {z: -sway * 0.55});
};

const aimArm = (limb: Limb, to: Vector3): Joint => {
	const side = limb === 'L' ? 1 : -1;
	const arm = Math.hypot(HAND.x, HAND.y);
	const lean = Math.atan2(side * HAND.x, -HAND.y);
	const d = to.clone().normalize().multiplyScalar(arm);
	const z = Math.asin(clamp(d.x / arm, -1, 1)) - lean;
	return {x: Math.atan2(-d.z, -d.y), y: 0, z};
};

const cornersOf = ({drop, toe}: Figure['look']['standing']) => [-1, 1].flatMap((x) => [0, -BODY.leg.h - 0.025 - drop].flatMap((y) => [-0.5, 0.5 + (y ? toe : 0)].map((z) => new Vector3((x * BODY.leg.w) / 2, y, z))));
const corner = new Vector3();

const plant = (figure: Figure, floor: number) => {
	let low = Infinity;
	const corners = cornersOf(figure.look.standing);
	for (const [pivot, side] of [
		[figure.legL, -1],
		[figure.legR, 1],
	] as const) {
		for (const c of corners) {
			corner.set(c.x + side * (BODY.leg.w / 2), c.y, c.z).applyMatrix4(pivot.matrixWorld);
			low = Math.min(low, corner.y);
		}
	}
	figure.root.position.y += floor - low;
	figure.root.updateMatrixWorld(true);
};

export type Moving = {place: (t: number) => {spot: Vector3; turned: Quaternion}; aim: (t: number) => Vector3; turn: (t: number) => number; head?: number | null; box?: (t: number) => Box3};

export type World = {
	actors: Map<string, Actor>;
	things: Map<string, {plan: ThingPlan; keeping: Keeping[]; moving?: Moving}>;
	sizes: Map<string, {middle: Vector3; half: Vector3}>;
	camera: (t: number) => Vector3;
	ropes: Map<string, Rope>;
	posing: Set<Actor>;
};

const EYE = 1.5;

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
		const low = uprightness(actor, t) < 0.5;
		return place.setY(place.y + seatOf(actor, t) + (low ? 0.85 : EYE) * actor.scale);
	}
	const item = world.things.get(target.thing)!;
	if (item.moving) return item.moving.aim(t);
	const keep = keepingAt(item.keeping, t);
	if (keep.spot) return keep.spot.clone();
	const spot = easyReach(world.actors.get(keep.holder!.who)!, t, limbOf(keep.holder!.hand));
	return spot.setY(spot.y - 0.2);
};

const stanceAt = (actor: Actor, t: number) => {
	const live = actor.stances.filter((stance) => t >= stance.t);
	return live.map((stance, i) => ({...stance, w: i === 0 ? 1 : smooth((t - stance.t) / stance.spec.enter)}));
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

const grabSpot = (world: World, actor: Actor, move: MovePlan) => {
	const t = move.t + GRAB;
	if (move.move === 'pick_up') {
		const item = world.things.get(move.thing!)!;
		return keepingAt(item.keeping, move.t - 0.01).spot!.clone().add(new Vector3(0, 0.12, 0));
	}
	if (move.move === 'grab') return world.ropes.get(move.rope!)!.pointAt(move.along ?? 0.5, t);
	if (move.move === 'put_down') return new Vector3(move.to![0], 0.12, move.to![1]);
	const other = world.actors.get(move.partner!)!;
	const near = easyReach(actor, t, limbOf(move.hand ?? 'right'));
	const far = easyReach(other, t, limbOf(move.hand === 'left' ? 'right' : 'left'));
	const gap = far.clone().sub(near);
	const middle = near.clone().lerp(far, 0.5);
	return middle.sub(gap.setLength(Math.min(gap.length() / 2, PASSED))).setY(middle.y);
};

const composed = (actor: Actor, t: number) => {
	const {travelled} = walkAt(actor, t);
	let pose: Pose & {air?: number} = {};
	for (const {spec, move, t: from, w} of stanceAt(actor, t)) {
		const phase = spec.travels ? (travelled / (spec.travels.stride * actor.scale)) * TAU : 0;
		pose = blend(pose, spec.pose({s: t - from, length: Infinity, phase, seed: actor.seed, side: sideOf(move)}), w);
	}
	return pose;
};

const envelope = (s: number, length: number, spec: Spec) => {
	if (s <= 0 || s >= length) return 0;
	return Math.min(settle(s / spec.enter), smooth((length - s) / spec.leave));
};

const solveReach = (actor: Actor, spot: Vector3, t: number, limb: Limb, standing: boolean): Pose => {
	const {place} = walkAt(actor, t);
	const base = composed(actor, t);
	actor.figure.root.scale.setScalar(STUD * actor.scale);
	actor.figure.armL.position.x = SHOULDER.x;
	actor.figure.armR.position.x = -SHOULDER.x;
	const rooted = standing || (base.legL?.x ?? 0) < -1.2;
	let best: {score: number; pose: Pose} = {score: Infinity, pose: {}};
	const forward = limb === 'L' ? -1 : 1;
	for (let split = 0; split <= (rooted ? 0 : 1.2); split += 0.15) {
		for (let lean = 0; lean <= (standing ? 0.5 : 1.2); lean += 0.1) {
			for (let twist = 0; twist <= 0.75; twist += 0.15) {
				const bend: Pose = {chest: {x: lean, y: twist * forward}, head: {x: -lean * 0.45, y: -twist * forward * 0.7}};
				const pose = blend(base, rooted ? bend : {...bend, hips: {x: lean * 0.12}, legL: {x: -split - lean * 0.12}, legR: {x: split * 0.85 - lean * 0.12}}, 1);
				actor.figure.setPose(pose, {x: place.x, y: place.y, z: place.z, turn: turnAt(actor, t)});
				actor.figure.root.updateMatrixWorld(true);
				plant(actor.figure, place.y + seatOf(actor, t));
				const local = actor.figure.chest.worldToLocal(spot.clone()).sub(new Vector3((limb === 'L' ? 1 : -1) * SHOULDER.x, SHOULDER.y, 0));
				const miss = Math.abs(local.length() - Math.hypot(HAND.x, HAND.y)) * STUD * actor.scale;
				const score = miss * 8 + split * 0.1 + lean * 0.3 + twist * 0.12;
				if (score < best.score) best = {score, pose: {chest: pose.chest, head: pose.head, ...(rooted ? {} : {hips: pose.hips, legL: pose.legL, legR: pose.legR})}};
			}
		}
	}
	return best.pose;
};

const seatOf = (actor: Actor, t: number) => stanceAt(actor, t).reduce((seat, {move, w}) => seat + ((move.seat ?? 0) - seat) * w, 0);

const handToward = (world: World, actor: Actor, move: MovePlan) => {
	const t = move.t + GRAB;
	const way = pointOf(world, move.target!, t).sub(walkAt(actor, t).place);
	const turn = turnAt(actor, t);
	return way.x * Math.cos(turn) - way.z * Math.sin(turn) > 0 ? 'left' : 'right';
};

export const prepareReaches = (world: World) => {
	for (const actor of world.actors.values()) for (const {move} of actor.gestures) if (move.move === 'point' && !move.hand && move.target) move.hand = handToward(world, actor, move);
	for (const actor of world.actors.values()) {
		for (const {move, spec} of actor.gestures) if (spec.reaches) actor.reach.set(move, solveReach(actor, grabSpot(world, actor, move), move.t + GRAB, limbOf(move.hand ?? 'right'), move.partner !== undefined));
	}
};

export const keepThings = (figures: FigurePlan[], things: ThingPlan[]) => {
	const kept = new Map<string, {plan: ThingPlan; keeping: Keeping[]}>();
	for (const plan of things) if (plan.name) kept.set(plan.name, {plan, keeping: [plan.held ? {t: -1, holder: plan.held, spot: null} : {t: -1, holder: null, spot: new Vector3(...plan.at)}]});
	const events = figures.flatMap((figure) => figure.moves.map((move) => ({who: figure.who, move}))).sort((a, b) => a.move.t - b.move.t);
	for (const {who, move} of events) {
		if (!move.thing) continue;
		const item = kept.get(move.thing);
		if (!item) continue;
		const hand = move.hand ?? 'right';
		if (move.move === 'pick_up' || move.move === 'receive') item.keeping.push({t: move.t + GRAB, holder: {who, hand}, spot: null});
		if (move.move === 'put_down') item.keeping.push({t: move.t + GRAB, holder: null, spot: new Vector3(move.to![0], 0, move.to![1])});
	}
	return kept;
};

const carrying = (world: World, who: string, t: number) => {
	const hands: {hand: 'left' | 'right'; w: number; grip: Grip}[] = [];
	for (const {plan, keeping} of world.things.values()) {
		for (let i = 0; i < keeping.length; i++) {
			const entry = keeping[i];
			if (entry.holder?.who !== who) continue;
			const until = keeping[i + 1]?.t ?? Infinity;
			const w = Math.min(entry.t < 0 ? 1 : smooth((t - entry.t) / 0.45), smooth((until + 0.35 - t) / 0.35));
			if (w > 0 && t >= entry.t) hands.push({hand: entry.holder.hand, w, grip: GRIPS[plan.thing] ?? 'top'});
		}
	}
	return hands;
};

const LEGS_ASIDE = 0.75;

const legsAside = (pose: Pose & {air?: number}, w: number) => {
	const calmer = (leg: Joint = {}) => ({...leg, x: (leg.x ?? 0) * (1 - LEGS_ASIDE * Math.min(1, w))});
	return w > 0 ? {...pose, legL: calmer(pose.legL), legR: calmer(pose.legR)} : pose;
};

const STREAM = 0.34;

export const poseActor = (world: World, actor: Actor, t: number) => {
	if (world.posing.has(actor)) return;
	world.posing.add(actor);
	posed(world, actor, t);
	world.posing.delete(actor);
};

const pulledBy = (world: World, who: string, t: number) => [...world.ropes.values()].flatMap((rope) => rope.pulls(who, t));

const drift = (t: number, seed: number) => new Vector3(wave(t, 3.7 + (seed % 3) * 0.5, 0.05, seed), wave(t, 2.3 + (seed % 4) * 0.3, 0.1, seed * 1.3), wave(t, 4.3, 0.05, seed * 2));

const posed = (world: World, actor: Actor, t: number) => {
	const {figure, plan, scale, seed} = actor;
	const {place} = walkAt(actor, t);
	const turn = turnAt(actor, t);
	let pose = composed(actor, t);
	const held = carrying(world, plan.who, t);
	for (const {hand, w, grip} of held) pose = blend(pose, {[armOf(hand === 'left' ? 1 : -1)]: grip === 'pole' ? {x: -1.15, z: hand === 'left' ? 0.42 : -0.42} : CARRY}, w);
	const aims: {limb: Limb; to: Vector3; w: number}[] = [];
	for (const {t: from, move, spec, length} of actor.gestures) {
		const s = t - from;
		const w = envelope(s, length, spec);
		if (w <= 0) continue;
		const side = sideOf(move);
		const shape = {...spec.pose({s, length, phase: 0, seed, side})};
		for (const {hand, w: grasp} of held) if (grasp > 0.4 && !spec.aims && move.move !== 'hold_up') delete shape[armOf(hand === 'left' ? 1 : -1)];
		const {hips, legL, legR, air, ...upperBody} = shape;
		pose = blend(blend(pose, upperBody, w), {hips, legL, legR, air}, w * uprightness(actor, t));
		if (!spec.takesRope && (spec.aims || shape.armL || shape.armR)) pose = legsAside(pose, w * floatingAt(actor, t));
		const reach = actor.reach.get(move);
		if (reach) pose = blend(pose, reach, w);
		if (!spec.aims) continue;
		const to = move.move === 'point' ? pointOf(world, move.target ?? 'camera', t) : grabSpot(world, actor, move.move === 'grab' ? {...move, t: t - GRAB} : move);
		aims.push({limb: limbOf(move.hand ?? 'right'), to, w});
	}
	const flying = floatingAt(actor, t);
	const pulls = pulledBy(world, plan.who, t);
	for (const {hand, to} of pulls) aims.push({limb: limbOf(hand), to, w: 1});
	const hanging = actor.gestures.find(({t: from, spec}) => spec.takesRope && t > from);
	if (hanging && flying) add(pose, 'hips', {z: -STREAM * sideOf(hanging.move) * flying * smooth((t - hanging.t) / 0.5)});
	if (!plan.still) breathe(pose, t + seed * 0.37, seed);
	const where: Place = {x: place.x, y: place.y, z: place.z, turn: turn + flying * wave(t, 6.1, 0.16, seed)};
	figure.setPose(pose, where);
	figure.root.scale.setScalar(STUD * scale);
	figure.root.updateMatrixWorld(true);
	const air = (pose.air ?? 0) * STUD * scale;
	const afloat = figure.root.position.clone().add(drift(t, seed));
	plant(figure, place.y + seatOf(actor, t) + air);
	const astride = straddleAt(actor, t);
	if (astride > 0) figure.root.position.y += (place.y - BODY.leg.h * STUD * scale - figure.root.position.y) * astride;
	figure.root.position.lerp(afloat, flying);
	figure.root.updateMatrixWorld(true);
	figure.armL.position.x = SHOULDER.x;
	figure.armR.position.x = -SHOULDER.x;
	const reaching = aims.map(({limb, ...aim}) => ({limb, ...aim, arm: limb === 'L' ? figure.armL : figure.armR})).map((aim) => ({...aim, from: aim.arm.quaternion.clone()}));
	const aimArms = () => {
		for (const {limb, to, w, arm, from} of reaching) {
			const aimed = aimArm(limb, figure.chest.worldToLocal(to.clone()).sub(arm.position));
			arm.rotation.set(aimed.x!, 0, aimed.z!);
			arm.quaternion.copy(from.clone().slerp(arm.quaternion.clone(), w));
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
const UP = new Vector3(0, 1, 0);

const handSpot = (world: World, plan: ThingPlan, holder: Holder) => {
	const {figure} = world.actors.get(holder.who)!;
	const grip = GRIPS[plan.thing] ?? 'top';
	const hand = holder.hand === 'left' ? figure.handL : figure.handR;
	const spot = hand.localToWorld(grip === 'top' ? new Vector3(0, 0.28, 0.5) : grip === 'pole' ? new Vector3(0, 0.3, 0.1) : new Vector3(0, 0.22, 0));
	if (grip === 'hang') spot.y -= HANG[plan.thing] * plan.scale;
	return spot;
};

const DOWN = new Vector3(0, -1, 0);

export const ARMS_OUT = 0.24;

export const armsOutUnasked = (world: World, actor: Actor, t: number) => {
	const asked =
		stanceAt(actor, t).some(({spec, w}) => spec.wide && w > 0.02 && w <= 1) ||
		actor.gestures.some(({t: from, spec, length}) => (spec.wide || spec.aims) && t >= from && t <= from + length) ||
		carrying(world, actor.plan.who, t).some(({grip}) => grip === 'pole');
	if (asked) return false;
	return Math.max(DOWN.clone().applyEuler(actor.figure.armL.rotation).x, -DOWN.clone().applyEuler(actor.figure.armR.rotation).x) > ARMS_OUT;
};

export const placeThing = (world: World, name: string, t: number) => {
	const {plan, keeping, moving} = world.things.get(name)!;
	if (moving) return moving.place(t);
	const now = keepingAt(keeping, t);
	const before = keeping[keeping.indexOf(now) - 1];
	const spotOf = (entry: Keeping) => (entry.holder ? handSpot(world, plan, entry.holder) : entry.spot!.clone());
	const spot = spotOf(now);
	if (before) spot.lerpVectors(spotOf(before), spot, smooth((t - now.t) / 0.14));
	const turn = plan.turn * DEG + (now.holder ? turnAt(world.actors.get(now.holder.who)!, t) : 0);
	const turned = upright.clone().setFromAxisAngle(UP, turn);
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
		return spec?.travels ? Math.floor((walkAt(actor, t).travelled / (spec.travels.stride * actor.scale)) * 2 + 0.5) : null;
	};
	let before = beatAt(0);
	for (let t = 0; t < length; t += 1 / 120) {
		const now = beatAt(t);
		if (now !== null && before !== null && now > before) out.push(Math.round(t * 1000) / 1000);
		before = now;
	}
	return out;
};

export const landings = (actor: Actor) => actor.gestures.filter(({move}) => move.move === 'jump').map(({t}) => t + 0.64);

export const reachMisses = (world: World) => {
	const misses: {who: string; move: string; thing: string; t: number; metres: number}[] = [];
	for (const actor of world.actors.values()) {
		for (const {move, spec} of actor.gestures) {
			if (!spec.aims || move.move === 'point') continue;
			const t = move.t + GRAB;
			for (const each of world.actors.values()) poseActor(world, each, t);
			const metres = handPoint(actor.figure, limbOf(move.hand ?? 'right')).distanceTo(grabSpot(world, actor, move));
			misses.push({who: actor.plan.who, move: move.move, thing: move.thing ?? '', t, metres});
		}
	}
	return misses;
};
