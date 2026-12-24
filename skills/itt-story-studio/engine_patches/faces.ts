import type {Texture} from 'three';
import {asTexture, blob, canvasOf, curve as bend, dot, type Pen, type Point, ring, seeded, stroke, taperedPath} from './pen';

export type FaceStyle = {
	eyeL: Point;
	eyeR: Point;
	radiusL: number;
	radiusR: number;
	tall: number;
	line: number;
	thick: number;
	pupil: number;
	look: Point;
	mouth: Point;
	mouthWidth: number;
	seed: number;
};

export type FaceArea = {w: number; h: number};

const INK = '#151413';
const RED = '#9e2028';
const PX = 900;

type Lid = {close: number; tilt?: number; weight?: number; bow?: number};

type EyeOptions = {
	size?: number;
	squash?: number;
	wobble?: number;
	pupil?: Point;
	dot?: number;
	fill?: string;
	lid?: Lid;
	shift?: Point;
};

type Hand = {
	pen: Pen;
	eye: (side: -1 | 1) => Point;
	r: (side: -1 | 1) => number;
	m: Point;
	w: number;
	t: number;
	l: number;
	jitter: (amount?: number) => number;
	ring: (side: -1 | 1, options?: EyeOptions) => void;
	eyeAt: (side: -1 | 1, middle: Point, radius: number, options: EyeOptions) => void;
	curve: (a: Point, b: Point, c: Point, width?: number, taper?: number) => void;
	path: (points: Point[], width?: number, taper?: number) => void;
	fill: (points: Point[], colour?: string) => void;
	spot: (p: Point, radius: number, colour?: string) => void;
	teeth: (x: number, top: number, width: number, height: number, count: number) => void;
	tongue: (x: number, y: number, width: number, height: number) => void;
};

type Drawing = (hand: Hand) => void;

const brow = (h: Hand, side: -1 | 1, height: number, tilt: number, weight = 2.4, bend = 0.15) => {
	const [x, y] = h.eye(side);
	const r = h.r(side);
	const base = y - r * height;
	const inner: Point = [x - side * r * 0.9, base + tilt * r * 0.4];
	const outer: Point = [x + side * r * 1.15, base - tilt * r * 0.25];
	h.curve(inner, [(inner[0] + outer[0]) / 2, Math.min(inner[1], outer[1]) - r * bend], outer, h.t * weight, 0.4);
};

const arcEye = (h: Hand, side: -1 | 1, up: number, size = 1.05, weight = 1.3) => {
	const [x, y] = h.eye(side);
	const r = h.r(side) * size;
	h.curve([x - r, y + r * 0.3 * up], [x + h.jitter(r * 0.1), y - r * 0.95 * up], [x + r, y + r * 0.3 * up], h.t * weight, 0.55);
};

const crossEye = (h: Hand, side: -1 | 1) => {
	const [x, y] = h.eye(side);
	const r = h.r(side) * 0.85;
	h.curve([x - r, y - r], [x + h.jitter(r * 0.1), y + h.jitter(r * 0.1)], [x + r, y + r], h.t * 1.3, 0.35);
	h.curve([x + r * 0.95, y - r], [x, y], [x - r * 0.9, y + r * 1.05], h.t * 1.3, 0.35);
};

const heartAt = (h: Hand, side: -1 | 1, size: number) => {
	const [x, y] = h.eye(side);
	const r = h.r(side) * size;
	const points: Point[] = Array.from({length: 48}, (_, i) => {
		const a = (i / 48) * Math.PI * 2;
		const hx = 16 * Math.sin(a) ** 3;
		const hy = 13 * Math.cos(a) - 5 * Math.cos(2 * a) - 2 * Math.cos(3 * a) - Math.cos(4 * a);
		return [x + (hx / 16) * r, y - (hy / 16) * r + r * 0.15] as Point;
	});
	h.fill(points, '#e2384f');
	h.path([...points, points[0]], h.l * 0.9, 1);
};

const spiralEye = (h: Hand, side: -1 | 1) => {
	const [x, y] = h.eye(side);
	const r = h.r(side) * 1.1;
	h.path(
		Array.from({length: 70}, (_, i) => {
			const u = i / 69;
			const a = u * Math.PI * 5.5 * side;
			return [x + Math.cos(a) * r * u, y + Math.sin(a) * r * u] as Point;
		}),
		h.t * 0.9,
		0.85,
	);
};

const tear = (h: Hand, side: -1 | 1, length: number) => {
	const [x, y] = h.eye(side);
	const r = h.r(side);
	const top = y + r * 0.7;
	h.fill(
		[
			[x + side * r * 0.35, top],
			[x + side * r * 0.62, top + r * length * 0.6],
			[x + side * r * 0.55, top + r * length],
			[x + side * r * 0.2, top + r * length * 1.05],
			[x + side * r * 0.12, top + r * length * 0.6],
		],
		'#8fd0f2',
	);
};

const blush = (h: Hand, side: -1 | 1) => {
	const [x, y] = h.eye(side);
	const r = h.r(side);
	for (let i = 0; i < 3; i++) {
		const bx = x + side * r * 0.6 + (i - 1) * r * 0.36;
		h.curve([bx + r * 0.12, y + r * 1.25], [bx, y + r * 1.45], [bx - r * 0.14, y + r * 1.65], h.l * 1.1, 0.5);
	}
};

const flatMouth = (h: Hand, width: number, sag: number, tilt = 0) => {
	const [x, y] = h.m;
	h.curve([x - h.w * width, y - tilt * h.w], [x + h.jitter(h.w * 0.08), y + sag * h.w], [x + h.w * width, y + tilt * h.w], h.t, 0.6);
};

const FACES: Record<string, Drawing> = {
	smile: (h) => {
		h.ring(-1);
		h.ring(1, {pupil: [-0.1, 0.05]});
		const [x, y] = h.m;
		h.curve([x - h.w, y - h.w * 0.28], [x - h.w * 0.1, y + h.w * 0.55], [x + h.w, y - h.w * 0.05], h.t * 1.05, 0.75);
	},
	flat: (h) => {
		h.ring(-1, {wobble: 0.02});
		h.ring(1, {wobble: 0.035});
		flatMouth(h, 0.8, 0.06, -0.03);
	},
	happy: (h) => {
		arcEye(h, -1, 1, 1.08, 1.25);
		arcEye(h, 1, 1, 1.0, 1.35);
		const [x, y] = h.m;
		h.curve([x - h.w * 1.15, y - h.w * 0.4], [x - h.w * 0.05, y + h.w * 0.8], [x + h.w * 1.2, y - h.w * 0.3], h.t * 1.2, 0.7);
	},
	laugh: (h) => {
		const [lx, ly] = h.eye(-1);
		const [rx, ry] = h.eye(1);
		const rl = h.r(-1);
		const rr = h.r(1) * 1.1;
		h.curve([lx - rl, ly - rl * 0.3], [lx + rl * 0.15, ly + rl * 0.1], [lx + rl, ly + rl * 0.5], h.t * 1.5, 0.5);
		h.curve([lx - rl, ly - rl * 0.3], [lx, ly - rl * 0.15], [lx + rl * 0.95, ly - rl * 0.8], h.t * 1.3, 0.5);
		h.curve([rx + rr, ry - rr * 0.25], [rx - rr * 0.1, ry + rr * 0.15], [rx - rr, ry + rr * 0.45], h.t * 1.5, 0.5);
		h.curve([rx + rr, ry - rr * 0.25], [rx, ry - rr * 0.2], [rx - rr * 0.9, ry - rr * 0.85], h.t * 1.3, 0.5);
		const [x, y] = h.m;
		const w = h.w * 1.35;
		const ht = w * 1.2;
		const top = y - ht * 0.3;
		h.fill([
			[x - w, top + ht * 0.04],
			[x, top + ht * 0.08],
			[x + w * 1.02, top - ht * 0.04],
			[x + w * 0.82, top + ht * 0.55],
			[x + w * 0.3, top + ht * 0.95],
			[x - w * 0.4, top + ht],
			[x - w * 0.9, top + ht * 0.5],
		], RED);
		h.teeth(x, top + ht * 0.07, w * 1.45, ht * 0.2, 6);
		h.tongue(x - w * 0.05, top + ht * 0.8, w * 0.95, ht * 0.28);
	},
	giggle: (h) => {
		arcEye(h, -1, 1, 1.0, 1.3);
		arcEye(h, 1, 1, 1.1, 1.3);
		const [x, y] = h.m;
		const w = h.w * 1.2;
		const ht = w * 0.62;
		const top = y - ht * 0.35;
		h.fill([
			[x - w, top - ht * 0.08],
			[x, top + ht * 0.08],
			[x + w, top - ht * 0.14],
			[x + w * 0.8, top + ht * 0.6],
			[x + w * 0.1, top + ht],
			[x - w * 0.6, top + ht * 0.86],
			[x - w * 0.95, top + ht * 0.38],
		], RED);
		h.teeth(x, top + ht * 0.08, w * 1.4, ht * 0.62, 6);
	},
	shock: (h) => {
		h.ring(-1, {size: 1.05, dot: 0.75, pupil: [0.1, 0]});
		h.ring(1, {size: 1.12, dot: 0.7, pupil: [-0.1, 0.05], wobble: 0.04});
		brow(h, -1, 1.6, -0.5, 1.2);
		brow(h, 1, 1.65, -0.45, 1.2);
		const [x, y] = h.m;
		const w = h.w * 0.62;
		const ht = w * 1.9;
		const top = y - ht * 0.38;
		h.fill([
			[x - w * 0.72, top + ht * 0.06],
			[x, top - ht * 0.02],
			[x + w * 0.76, top + ht * 0.04],
			[x + w * 0.98, top + ht * 0.55],
			[x + w * 0.5, top + ht],
			[x - w * 0.48, top + ht * 1.01],
			[x - w, top + ht * 0.56],
		], RED);
		h.teeth(x, top + ht * 0.07, w * 1.15, ht * 0.15, 3);
		h.tongue(x, top + ht * 0.88, w * 0.9, ht * 0.2);
	},
	surprised: (h) => {
		h.ring(-1, {size: 1.15, squash: 1.1, dot: 0.6, pupil: [0, 0.1]});
		h.ring(1, {size: 1.22, squash: 1.08, dot: 0.6, pupil: [-0.05, 0.12], wobble: 0.03});
		brow(h, -1, 1.85, -0.4, 1.1);
		brow(h, 1, 1.95, -0.35, 1.1);
		const [x, y] = h.m;
		h.pen.save();
		ring(h.pen, x + h.jitter(2), y + h.w * 0.15, h.w * 0.3, h.w * 0.42, h.l, h.t * 1.1, INK, '#9e2028', 0.04, 7);
		h.pen.restore();
	},
	sing: (h) => {
		arcEye(h, -1, 1, 1.0, 1.3);
		arcEye(h, 1, 1, 1.08, 1.3);
		brow(h, -1, 1.5, -0.5, 1.1);
		brow(h, 1, 1.55, -0.45, 1.1);
		const [x, y] = h.m;
		const w = h.w * 0.78;
		const ht = w * 1.5;
		const top = y - ht * 0.35;
		h.fill([
			[x - w, top + ht * 0.2],
			[x, top - ht * 0.03],
			[x + w, top + ht * 0.18],
			[x + w * 0.85, top + ht * 0.68],
			[x, top + ht],
			[x - w * 0.85, top + ht * 0.7],
		], RED);
		h.teeth(x, top + ht * 0.07, w * 1.1, ht * 0.15, 4);
		h.tongue(x, top + ht * 0.83, w * 1.1, ht * 0.26);
	},
	scared: (h) => {
		for (const side of [-1, 1] as const) {
			const [x, y] = h.eye(side);
			const r = h.r(side);
			h.curve([x - r * 1.05, y + r * 0.3], [x, y + r * 1.9], [x + r * 1.05, y + r * 0.3], h.t * 2.4, 0.55);
			h.curve([x - r * 0.7, y + r * 1.25], [x, y + r * 1.7], [x + r * 0.8, y + r * 1.2], h.l * 0.8, 0.6);
		}
		h.ring(-1, {pupil: [-0.35, 0.2], dot: 0.9, wobble: 0.04});
		h.ring(1, {pupil: [-0.35, 0.25], dot: 0.9, size: 1.05});
		const [x, y] = h.m;
		h.path(
			Array.from({length: 41}, (_, i) => {
				const u = i / 40;
				return [x - h.w * 1.5 + u * h.w * 3, y - h.w * 0.25 * Math.sin(u * Math.PI) + h.w * 0.07 * Math.sin(u * Math.PI * 5)] as Point;
			}),
			h.t,
			0.5,
		);
	},
	terrified: (h) => {
		h.ring(-1, {wobble: 0.07, dot: 0.4, pupil: [0, 0.1]});
		h.ring(1, {wobble: 0.08, dot: 0.35, size: 1.12, pupil: [0.05, 0.1]});
		const [x, y] = h.m;
		const w = h.w * 1.15;
		const ht = w * 1.6;
		const top = y - ht * 0.38;
		h.fill([
			[x - w * 0.85, top + ht * 0.1],
			[x, top - ht * 0.04],
			[x + w * 0.9, top + ht * 0.08],
			[x + w * 0.95, top + ht * 0.6],
			[x + w * 0.45, top + ht],
			[x - w * 0.5, top + ht * 1.02],
			[x - w * 0.95, top + ht * 0.62],
		], RED);
		h.teeth(x, top + ht * 0.08, w * 1.4, ht * 0.2, 4);
		h.tongue(x, top + ht * 0.85, w * 0.95, ht * 0.25);
	},
	angry: (h) => {
		h.ring(-1, {dot: 0.8, pupil: [0.2, -0.15], lid: {close: 0.24, tilt: 0.95, weight: 2.6, bow: 0.06}});
		h.ring(1, {dot: 0.8, pupil: [-0.2, -0.15], size: 1.05, lid: {close: 0.22, tilt: 0.9, weight: 2.5, bow: 0.06}});
		const [x, y] = h.m;
		const w = h.w * 1.35;
		const ht = w * 0.72;
		const top = y - ht * 0.35;
		h.fill([
			[x - w, top + ht * 0.55],
			[x - w * 0.5, top + ht * 0.05],
			[x, top + h.jitter(ht * 0.05)],
			[x + w * 0.5, top + ht * 0.06],
			[x + w, top + ht * 0.55],
			[x + w * 0.85, top + ht * 0.95],
			[x, top + ht * 0.75],
			[x - w * 0.85, top + ht * 0.95],
		], RED);
		h.teeth(x, top + ht * 0.2, w * 1.25, ht * 0.32, 5);
	},
	annoyed: (h) => {
		h.ring(-1, {pupil: [0.25, -0.3], lid: {close: 0.46, tilt: 0.06, weight: 1.6}});
		h.ring(1, {pupil: [0.25, -0.3], size: 1.04, lid: {close: 0.42, tilt: 0.1, weight: 1.6}});
		flatMouth(h, 0.7, -0.08, 0.12);
	},
	stern: (h) => {
		h.ring(-1, {dot: 0.9, pupil: [0.1, 0]});
		h.ring(1, {dot: 0.9, pupil: [0.1, 0], size: 0.97});
		brow(h, -1, 1.45, 1.1, 1.3);
		brow(h, 1, 1.5, 1.0, 1.3);
		const [x, y] = h.m;
		h.curve([x - h.w * 0.6, y + h.w * 0.2], [x - h.w * 0.06, y - h.w * 0.18], [x + h.w * 0.6, y + h.w * 0.06], h.t * 1.05, 0.6);
	},
	calm: (h) => {   // heavy lids, a short straight mouth: somebody nothing surprises
		h.ring(-1, {dot: 0.95, pupil: [0.1, -0.25], lid: {close: 0.32, tilt: 0.14, weight: 2.4}});
		h.ring(1, {dot: 0.95, pupil: [0.1, -0.25], size: 0.98, lid: {close: 0.3, tilt: 0.14, weight: 2.4}});
		brow(h, -1, 1.55, 1.6, 0.6);
		brow(h, 1, 1.55, 1.6, 0.6);
		flatMouth(h, 0.45, -0.04);
	},
	smug: (h) => {
		h.ring(-1, {pupil: [0.35, -0.2], lid: {close: 0.4, tilt: 0.05, weight: 1.5}});
		h.ring(1, {pupil: [0.35, -0.2], size: 0.97, lid: {close: 0.36, tilt: 0.05, weight: 1.5}});
		brow(h, 1, 1.45, -0.3, 1.2);
		const [x, y] = h.m;
		h.curve([x - h.w * 0.85, y + h.w * 0.05], [x + h.w * 0.2, y + h.w * 0.2], [x + h.w, y - h.w * 0.42], h.t * 1.1, 0.65);
	},
	mock: (h) => {
		h.ring(-1, {pupil: [0.3, -0.2], lid: {close: 0.34, tilt: -0.1, weight: 1.5}});
		arcEye(h, 1, 1, 1.0, 1.4);
		brow(h, -1, 1.45, -0.3, 1.2);
		const [x, y] = h.m;
		const w = h.w * 1.15;
		const ht = w * 0.7;
		const top = y - ht * 0.4;
		h.fill([
			[x - w, top - ht * 0.02],
			[x, top + ht * 0.12],
			[x + w * 1.05, top - ht * 0.16],
			[x + w * 0.75, top + ht * 0.68],
			[x, top + ht * 0.92],
			[x - w * 0.7, top + ht * 0.66],
		], RED);
		h.teeth(x, top + ht * 0.12, w * 1.4, ht * 0.26, 5);
		h.fill(
			[
				[x - w * 0.28, top + ht * 0.55],
				[x + w * 0.42, top + ht * 0.5],
				[x + w * 0.46, top + ht * 1.25],
				[x + w * 0.1, top + ht * 1.55],
				[x - w * 0.24, top + ht * 1.28],
			],
			'#e48e9c',
		);
	},
	sideeye: (h) => {
		const [lx, ly] = h.eye(-1);
		const rl = h.r(-1) * 1.15;
		ring(h.pen, lx, ly, rl, rl, h.l, h.t, INK, '#ffffff', 0.02, 4);
		h.spot([lx + rl * 0.35, ly], h.t * 0.9);
		h.curve([lx - rl * 1.1, ly - rl * 1.35], [lx, ly - rl * 1.5], [lx + rl * 1.15, ly - rl * 1.05], h.t * 1.6, 0.5);
		h.ring(1, {pupil: [0.5, -0.35], lid: {close: 0.44, tilt: 0.3, weight: 2.1, bow: 0.1}});
		flatMouth(h, 0.75, -0.05, -0.06);
	},
	hollow: (h) => {
		for (const side of [-1, 1] as const) {
			const [x, y] = h.eye(side);
			const r = h.r(side) * (side < 0 ? 1.15 : 1.2);
			h.pen.fillStyle = INK;
			h.pen.beginPath();
			h.pen.ellipse(x, y, r, r * 1.02, 0, 0, Math.PI * 2);
			h.pen.fill();
			h.spot([x - r * 0.15, y - r * 0.05], h.t * 0.75, '#ffffff');
		}
		const [x, y] = h.m;
		h.path(
			Array.from({length: 41}, (_, i) => {
				const u = i / 40;
				return [x - h.w * 1.2 + u * h.w * 2.4, y - h.w * 0.15 * Math.sin(u * Math.PI) + h.w * 0.06 * Math.sin(u * Math.PI * 4)] as Point;
			}),
			h.t * 0.9,
			0.5,
		);
	},
	sad: (h) => {
		h.ring(-1, {pupil: [0, -0.45], dot: 0.95});
		h.ring(1, {pupil: [0.05, -0.45], dot: 0.95, size: 0.97});
		brow(h, -1, 1.55, -1.0, 1.2);
		brow(h, 1, 1.6, -0.9, 1.2);
		const [x, y] = h.m;
		h.curve([x - h.w * 0.75, y + h.w * 0.32], [x + h.jitter(3), y - h.w * 0.3], [x + h.w * 0.75, y + h.w * 0.28], h.t, 0.6);
	},
	crying: (h) => {
		arcEye(h, -1, -1, 1.0, 1.4);
		arcEye(h, 1, -1, 1.05, 1.4);
		brow(h, -1, 1.2, -1.1, 1.3);
		brow(h, 1, 1.25, -1.0, 1.3);
		tear(h, -1, 2.4);
		tear(h, 1, 3.1);
		const [x, y] = h.m;
		const w = h.w * 1.1;
		const ht = w * 0.8;
		const top = y - ht * 0.2;
		h.fill([
			[x - w, top + ht * 0.9],
			[x - w * 0.5, top + ht * 0.1],
			[x, top],
			[x + w * 0.55, top + ht * 0.12],
			[x + w, top + ht * 0.95],
			[x, top + ht * 0.7],
		]);
	},
	worried: (h) => {
		h.ring(-1, {pupil: [0.25, 0.1], wobble: 0.03});
		h.ring(1, {pupil: [0.25, 0.1], size: 1.04, wobble: 0.025});
		brow(h, -1, 1.55, -0.95, 1.2);
		brow(h, 1, 1.65, -0.85, 1.2);
		const [x, y] = h.m;
		h.path(
			Array.from({length: 41}, (_, i) => {
				const u = i / 40;
				return [x - h.w * 1.1 + u * h.w * 2.2, y - h.w * 0.12 * Math.sin(u * Math.PI) + h.w * 0.08 * Math.sin(u * Math.PI * 4)] as Point;
			}),
			h.t,
			0.5,
		);
	},
	sleepy: (h) => {
		for (const side of [-1, 1] as const) {
			const [x, y] = h.eye(side);
			const r = h.r(side);
			h.curve([x - r * 1.05, y + r * 0.1], [x, y + r * (side < 0 ? 0.55 : 0.6)], [x + r * 1.05, y + r * 0.1], h.t * 1.2, 0.55);
			h.curve([x - r * 0.9, y + r * 0.6], [x, y + r * 0.9], [x + r * 0.85, y + r * 0.6], h.l * 0.7, 0.6);
		}
		const [x, y] = h.m;
		ring(h.pen, x + h.w * 0.15, y + h.w * 0.1, h.w * 0.22, h.w * 0.26, h.l, h.t, INK, '#9e2028', 0.04, 8);
	},
	thinking: (h) => {
		h.ring(-1, {pupil: [0.4, 0.55]});
		h.ring(1, {pupil: [0.4, 0.55], size: 1.03});
		brow(h, -1, 1.6, 0.4, 1.2);
		brow(h, 1, 1.7, -0.3, 1.2);
		const [x, y] = h.m;
		h.curve([x - h.w * 0.25, y], [x + h.w * 0.25, y + h.w * 0.1], [x + h.w * 0.75, y - h.w * 0.12], h.t, 0.6);
	},
	embarrassed: (h) => {
		h.ring(-1, {pupil: [-0.4, -0.3], wobble: 0.03});
		h.ring(1, {pupil: [-0.4, -0.3], size: 1.04});
		brow(h, -1, 1.6, -0.6, 1.1);
		brow(h, 1, 1.7, -0.5, 1.1);
		blush(h, -1);
		blush(h, 1);
		const [x, y] = h.m;
		h.path(
			Array.from({length: 31}, (_, i) => {
				const u = i / 30;
				return [x - h.w * 0.7 + u * h.w * 1.4, y + h.w * 0.07 * Math.sin(u * Math.PI * 3)] as Point;
			}),
			h.t * 0.95,
			0.5,
		);
	},
	disgusted: (h) => {
		h.ring(-1, {pupil: [0.1, -0.35], lid: {close: 0.5, tilt: 0.3, weight: 1.8}});
		h.ring(1, {size: 1.05, pupil: [0, -0.1], lid: {close: 0.2, tilt: 0.2, weight: 1.4}});
		brow(h, 1, 1.55, -0.2, 1.3);
		const [x, y] = h.m;
		h.path(
			[
				[x - h.w * 0.9, y + h.w * 0.15],
				[x - h.w * 0.4, y - h.w * 0.1],
				[x, y + h.w * 0.12],
				[x + h.w * 0.45, y - h.w * 0.12],
				[x + h.w * 0.95, y + h.w * 0.2],
			],
			h.t,
			0.6,
		);
		h.fill(
			[
				[x - h.w * 0.05, y + h.w * 0.16],
				[x + h.w * 0.5, y + h.w * 0.02],
				[x + h.w * 0.56, y + h.w * 0.55],
				[x + h.w * 0.28, y + h.w * 0.78],
				[x, y + h.w * 0.58],
			],
			'#e48e9c',
		);
	},
	determined: (h) => {
		h.ring(-1, {dot: 1.05, pupil: [0.05, -0.1], lid: {close: 0.26, tilt: 0.6, weight: 2.2, bow: 0.05}});
		h.ring(1, {dot: 1.05, pupil: [-0.05, -0.1], size: 1.02, lid: {close: 0.24, tilt: 0.55, weight: 2.2, bow: 0.05}});
		const [x, y] = h.m;
		h.curve([x - h.w * 0.75, y + h.w * 0.05], [x, y - h.w * 0.12], [x + h.w * 0.85, y - h.w * 0.2], h.t * 1.3, 0.6);
	},
	in_love: (h) => {
		heartAt(h, -1, 1.0);
		heartAt(h, 1, 1.1);
		const [x, y] = h.m;
		h.curve([x - h.w * 1.05, y - h.w * 0.35], [x, y + h.w * 0.7], [x + h.w * 1.05, y - h.w * 0.3], h.t * 1.15, 0.7);
		blush(h, -1);
		blush(h, 1);
	},
	dizzy: (h) => {
		spiralEye(h, -1);
		spiralEye(h, 1);
		const [x, y] = h.m;
		h.path(
			Array.from({length: 41}, (_, i) => {
				const u = i / 40;
				return [x - h.w + u * h.w * 2, y + h.w * 0.18 * Math.sin(u * Math.PI * 2.5)] as Point;
			}),
			h.t,
			0.5,
		);
	},
	hurt: (h) => {
		crossEye(h, -1);
		crossEye(h, 1);
		const [x, y] = h.m;
		const w = h.w * 0.9;
		const ht = w * 0.75;
		const top = y - ht * 0.3;
		h.fill([
			[x - w, top + ht * 0.6],
			[x - w * 0.45, top],
			[x + w * 0.5, top + ht * 0.04],
			[x + w, top + ht * 0.65],
			[x + w * 0.4, top + ht],
			[x - w * 0.4, top + ht * 0.98],
		], RED);
		h.teeth(x, top + ht * 0.1, w * 1.1, ht * 0.28, 4);
	},
	blink: (h) => {
		for (const side of [-1, 1] as const) {
			const [x, y] = h.eye(side);
			const r = h.r(side);
			h.curve([x - r, y - r * 0.05], [x, y + r * 0.55], [x + r, y - r * 0.05], h.t * 1.2, 0.55);
		}
		const [x, y] = h.m;
		h.curve([x - h.w, y - h.w * 0.28], [x - h.w * 0.1, y + h.w * 0.55], [x + h.w, y - h.w * 0.05], h.t * 1.05, 0.75);
	},
	talk: (h) => {
		h.ring(-1, {pupil: [0.05, 0.05]});
		h.ring(1, {pupil: [0, 0.05], size: 1.03});
		brow(h, -1, 1.7, -0.25, 1.1);
		brow(h, 1, 1.75, -0.2, 1.1);
	},
};

export const FACE_NAMES = Object.keys(FACES).filter((name) => name !== 'talk');

export type DrawnPart =
	| {ring: [number, number, number]; look?: Point; lid?: number; tilt?: number}
	| {dot: [number, number, number]; fill?: string}
	| {line: [number, number, number, number, number, number]; thick?: number}
	| {shape: Point[]; fill?: string};

const FILLS: Record<string, string> = {ink: INK, white: '#ffffff', teeth: '#f7f7f5', tongue: '#e48e9c', tear: '#8fd0f2', mouth: '#9e2028'};

export const addFaces = (extra: Record<string, DrawnPart[]>) => {
	for (const [name, parts] of Object.entries(extra)) {
		FACES[name] = (h) => {
			const width = h.pen.canvas.width;
			const height = h.pen.canvas.height;
			const at = (x: number, y: number): Point => [x * width, y * height];
			for (const part of parts) {
				if ('ring' in part) {
					const [x, y, r] = part.ring;
					h.eyeAt(x < 0.5 ? -1 : 1, at(x, y), r * width, {pupil: [part.look?.[0] ?? 0, -(part.look?.[1] ?? 0)], lid: part.lid ? {close: part.lid, tilt: part.tilt} : undefined});
				} else if ('dot' in part) h.spot(at(part.dot[0], part.dot[1]), part.dot[2] * width, FILLS[part.fill ?? 'ink']);
				else if ('line' in part) h.curve(at(part.line[0], part.line[1]), at(part.line[2], part.line[3]), at(part.line[4], part.line[5]), (part.thick ?? 0.03) * width);
				else h.fill(part.shape.map(([x, y]) => at(x, y)), FILLS[part.fill ?? 'ink']);
			}
		};
	}
};

const TALK_SIZE = 1.45;

const MOUTHS: Record<string, Drawing> = {
	A: (h) => {
		const [x, y] = h.m;
		h.curve([x - h.w * 0.55, y], [x, y + h.w * 0.08], [x + h.w * 0.55, y - h.w * 0.02], h.t * 1.1, 0.6);
	},
	B: (h) => {
		const [x, y] = h.m;
		const w = h.w * 0.7; // a small open mouth: a full row of teeth reads as a snarl
		const ht = w * 0.5;
		h.fill([
			[x - w, y - ht * 0.4],
			[x, y - ht * 0.32],
			[x + w, y - ht * 0.42],
			[x + w * 0.7, y + ht * 0.5],
			[x, y + ht * 0.62],
			[x - w * 0.72, y + ht * 0.5],
		], RED);
		h.teeth(x, y - ht * 0.32, w * 1.1, ht * 0.26, 4);
	},
	C: (h) => {
		const [x, y] = h.m;
		const w = h.w * 0.85;
		const ht = w * 0.75;
		h.fill([
			[x - w, y - ht * 0.35],
			[x, y - ht * 0.3],
			[x + w, y - ht * 0.38],
			[x + w * 0.65, y + ht * 0.55],
			[x, y + ht * 0.68],
			[x - w * 0.65, y + ht * 0.52],
		], RED);
		h.teeth(x, y - ht * 0.3, w * 1.1, ht * 0.22, 4);
	},
	D: (h) => {
		const [x, y] = h.m;
		const w = h.w;
		const ht = w * 1.15;
		h.fill([
			[x - w, y - ht * 0.38],
			[x, y - ht * 0.3],
			[x + w, y - ht * 0.36],
			[x + w * 0.7, y + ht * 0.4],
			[x, y + ht * 0.65],
			[x - w * 0.7, y + ht * 0.42],
		], RED);
		h.teeth(x, y - ht * 0.3, w * 1.2, ht * 0.16, 4);
		h.tongue(x, y + ht * 0.45, w * 0.9, ht * 0.3);
	},
	E: (h) => {
		const [x, y] = h.m;
		ring(h.pen, x, y + h.w * 0.1, h.w * 0.42, h.w * 0.55, h.l, h.t * 1.1, INK, '#9e2028', 0.03, 5);
	},
	F: (h) => {
		const [x, y] = h.m;
		ring(h.pen, x, y + h.w * 0.05, h.w * 0.2, h.w * 0.24, h.l, h.t * 1.25, INK, '#9e2028', 0.05, 6);
	},
};

export const MOUTH_NAMES = Object.keys(MOUTHS);

export type FaceName = string;

const hashOf = (text: string) => {
	let value = 2166136261;
	for (let i = 0; i < text.length; i++) value = Math.imul(value ^ text.charCodeAt(i), 16777619);
	return value >>> 0;
};

type Eye = {px: number; x: number; y: number; r: number; ry: number; size: number; lid: ReturnType<typeof lidOver> | null};
type Watch = (pen: Pen, eye: Eye) => void;

const lidOver = (side: -1 | 1, x: number, y: number, r: number, ry: number, thick: number, lid: Lid) => {
	const middle = y - ry + 2 * ry * lid.close;
	const slope = ((lid.tilt ?? 0) * -side * 0.5 * ry) / r;
	const weight = thick * (lid.weight ?? 1.5);
	const halfWidth = (way: -1 | 1) => {
		let half = r;
		for (let i = 0; i < 4; i++) half = r * Math.sqrt(Math.max(0.12, 1 - ((middle + slope * way * half - y) / ry) ** 2));
		return half + thick * 0.9;
	};
	const left = x - halfWidth(-1);
	const right = x + halfWidth(1);
	const line = bend([left, middle + slope * (left - x)], [x, middle - ry * 2 * (lid.bow ?? 0.12)], [right, middle + slope * (right - x)]);
	const at = (px: number) => {
		const i = line.findIndex(([lx]) => lx >= px);
		return i < 0 ? line[line.length - 1][1] : line[i][1];
	};
	return {line, at, weight};
};

const handFor = (pen: Pen, style: FaceStyle, at: (p: Point) => Point, s: (v: number) => number, name: string, seen?: Watch): Hand => {
	const random = seeded(hashOf(name) + style.seed * 977);
	const jitter = (amount = 1) => (random() - 0.5) * 2 * amount;
	const m = at(style.mouth);
	const hand: Hand = {
		pen,
		eye: (side) => {
			const [x, y] = at(side < 0 ? style.eyeL : style.eyeR);
			return [x + jitter(s(0.006)), y + jitter(s(0.006))];
		},
		r: (side) => s(side < 0 ? style.radiusL : style.radiusR),
		m: [m[0] + jitter(s(0.006)), m[1] + jitter(s(0.006))],
		w: s(style.mouthWidth / 2),
		t: s(style.thick),
		l: s(style.line),
		jitter,
		ring: (side, options = {}) => hand.eyeAt(side, hand.eye(side), hand.r(side) * (options.size ?? 1) * (1 + jitter(0.04)), options),
		eyeAt: (side, [x, y], r, options) => {
			const ry = r * style.tall * (options.squash ?? 1) * (1 + jitter(0.03));
			const look = options.pupil ?? style.look;
			const lid = options.lid ? lidOver(side, x, y, r, ry, s(style.thick), options.lid) : null;
			pen.save();
			if (lid) {
				pen.beginPath();
				for (const point of [...lid.line, [x + r * 2, y + ry * 2] as Point, [x - r * 2, y + ry * 2] as Point]) pen.lineTo(...point);
				pen.closePath();
				pen.clip();
			}
			// decal eye (reference look): dark almond with a heavy upper lid line, small catch-light, no white ring
			const ex = r * 0.5;
			const ey = ry * 0.74;
			pen.fillStyle = options.fill ?? '#f6f4f0';
			pen.beginPath();
			pen.ellipse(x, y, r * 0.98, ry * 0.92, 0, 0, Math.PI * 2);
			pen.fill();
			pen.save();
			pen.beginPath();
			pen.ellipse(x, y, r * 0.98, ry * 0.92, 0, 0, Math.PI * 2);
			pen.clip();
			const px = x + look[0] * r * 0.3;
			const py = y + ry * 0.08;
			const iris = pen.createLinearGradient(px, py - ey, px, py + ey);   // dark under the lid, warm and light below
			iris.addColorStop(0, '#1a100c');
			iris.addColorStop(1, '#a8703f');
			pen.fillStyle = iris;
			pen.beginPath();
			pen.ellipse(px, py, ex * 1.02, ey * 1.12, 0, 0, Math.PI * 2);
			pen.fill();
			dot(pen, px, py, ex * 0.42, '#0d0806');
			pen.restore();
			dot(pen, px - ex * 0.28, py - ey * 0.32, ex * 0.26, '#ffffff');
			dot(pen, px + ex * 0.3, py + ey * 0.42, ex * 0.1, '#ffffff');
			pen.restore();
			const size = ex;
			if (!lid) {
				const top: Point[] = Array.from({length: 17}, (_, i) => {
					const a = Math.PI * (1.04 + (0.92 * i) / 16);
					return [x + Math.cos(a) * (r * 1.02), y + Math.sin(a) * (ry * 0.96)] as Point;
				});
				taperedPath(pen, top, s(style.thick) * 2.1, 0.3, INK);
			}
			seen?.(pen, {px, x, y, r, ry, size, lid});
			if (lid) taperedPath(pen, lid.line, lid.weight, 0.5, INK);
		},
		curve: (a, b, c, width = hand.t, taper = 0.6) => stroke(pen, a, b, c, width * (1 + jitter(0.08)), taper, INK),
		path: (points, width = hand.t, taper = 0.6) => taperedPath(pen, points, width, taper, INK),
		fill: (points, colour = INK) => {
			if (colour !== RED) return blob(pen, points, colour);
			const cx = points.reduce((sum, p) => sum + p[0], 0) / points.length;
			const cy = points.reduce((sum, p) => sum + p[1], 0) / points.length;
			blob(pen, points, INK); // ink rim, red inside
			blob(pen, points.map(([px, py]) => [cx + (px - cx) * 0.86, cy + (py - cy) * 0.84] as Point), RED);
		},
		spot: (p, radius, colour = INK) => dot(pen, p[0], p[1], radius, colour),
		teeth: (x, top, width, height, count) => {
			pen.save();
			for (let i = 0; i < count; i++) {
				const tx = x - width / 2 + (i * width) / count;
				blob(
					pen,
					[
						[tx + width * 0.012, top],
						[tx + width / count - width * 0.012, top],
						[tx + width / count - width * 0.018, top + height * (1 + jitter(0.06))],
						[tx + width * 0.018, top + height * (1.04 + jitter(0.06))],
					],
					'#f7f7f5',
				);
			}
			pen.restore();
		},
		tongue: (x, y, width, height) =>
			blob(
				pen,
				[
					[x - width * 0.5, y + height * 0.5],
					[x - width * 0.25, y - height * 0.3],
					[x + width * 0.25, y - height * 0.3],
					[x + width * 0.5, y + height * 0.5],
				],
				'#e48e9c',
			),
	};
	return hand;
};

export const FACE_PARTS = ['eyes', 'brows', 'mouth'] as const;
export type FacePart = (typeof FACE_PARTS)[number];

const partOfFace = (style: FaceStyle, at: (p: Point) => Point, s: (v: number) => number) => {
	const eyes = [at(style.eyeL), at(style.eyeR)];
	const radii = [s(style.radiusL), s(style.radiusR)];
	const mouth = at(style.mouth);
	const mouthLine = (eyes[0][1] + eyes[1][1]) / 2 + 0.55 * (mouth[1] - (eyes[0][1] + eyes[1][1]) / 2);
	const mouthReach = s(style.mouthWidth / 2) * 1.2;
	return (x: number, y: number): FacePart => {
		if (y > mouthLine && Math.abs(x - mouth[0]) < mouthReach) return 'mouth';
		const nearest = Math.abs(x - eyes[0][0]) < Math.abs(x - eyes[1][0]) ? 0 : 1;
		return y < eyes[nearest][1] - 0.95 * radii[nearest] ? 'brows' : 'eyes';
	};
};

const drawingOnly = (pen: Pen, partAt: (x: number, y: number) => FacePart, wanted: readonly FacePart[]): Pen => {
	let low: Point = [Infinity, Infinity];
	let high: Point = [-Infinity, -Infinity];
	const note = (x: number, y: number) => {
		low = [Math.min(low[0], x), Math.min(low[1], y)];
		high = [Math.max(high[0], x), Math.max(high[1], y)];
	};
	const kept = () => !Number.isFinite(low[0]) || wanted.includes(partAt((low[0] + high[0]) / 2, (low[1] + high[1]) / 2));
	const traced: Record<string, (...args: number[]) => void> = {
		beginPath: () => {
			low = [Infinity, Infinity];
			high = [-Infinity, -Infinity];
		},
		moveTo: (x, y) => note(x, y),
		lineTo: (x, y) => note(x, y),
		quadraticCurveTo: (cx, cy, x, y) => {
			note(cx, cy);
			note(x, y);
		},
		bezierCurveTo: (ax, ay, bx, by, x, y) => {
			note(ax, ay);
			note(bx, by);
			note(x, y);
		},
		arc: (x, y) => note(x, y),
		ellipse: (x, y) => note(x, y),
	};
	return new Proxy(pen, {
		get(target, key) {
			const value = Reflect.get(target, key);
			if (typeof value !== 'function') return value;
			const method = value as (...args: unknown[]) => unknown;
			if (key === 'fill' || key === 'stroke') return (...args: unknown[]) => (kept() ? method.apply(target, args) : undefined);
			const trace = traced[key as string];
			if (trace)
				return (...args: number[]) => {
					trace(...args);
					return method.apply(target, args);
				};
			return method.bind(target);
		},
		set(target, key, value) {
			return Reflect.set(target, key, value);
		},
	});
};

const drawFace = (area: FaceArea, style: FaceStyle, name: FaceName, seen?: Watch, wanted: readonly FacePart[] = FACE_PARTS) => {
	const scale = PX / area.w;
	const {canvas, pen: whole} = canvasOf(PX, area.h * scale);
	const at = (p: Point): Point => [(p[0] + area.w / 2) * scale, (area.h - p[1]) * scale];
	const s = (v: number) => v * scale;
	const pen = FACE_PARTS.every((part) => wanted.includes(part)) ? whole : drawingOnly(whole, partOfFace(style, at, s), wanted);
	const [face, mouth, mood] = name.startsWith('talk-') ? ['talk', ...name.slice(5).split('~')] : [name, null, null]; // talk-C~angry: angry eyes and brows, talking mouth
	if (mood && mood in FACES) FACES[mood](handFor(drawingOnly(whole, partOfFace(style, at, s), wanted.filter((part) => part !== 'mouth')), style, at, s, mood, seen));
	else FACES[face in FACES ? face : 'smile'](handFor(pen, style, at, s, face, seen));
	if (mouth && MOUTHS[mouth]) MOUTHS[mouth](handFor(pen, {...style, mouthWidth: style.mouthWidth * TALK_SIZE}, at, s, name));
	return {canvas, pen};
};

export const faceTexture = (area: FaceArea, style: FaceStyle, name: FaceName, wanted: readonly FacePart[] = FACE_PARTS): Texture => asTexture(drawFace(area, style, name, undefined, wanted).canvas);

const pixelsOf = (pen: Pen, x: number, y: number, w: number, h: number) => {
	const copy = document.createElement('canvas');
	copy.width = w;
	copy.height = h;
	const read = copy.getContext('2d', {willReadFrequently: true})!;
	read.drawImage(pen.canvas, -x, -y);
	return read.getImageData(0, 0, w, h);
};

const showsAboveLid = (pen: Pen, {x, y, r, ry, lid}: Eye) => {
	if (!lid) return false;
	const left = Math.round(x - r * 1.2);
	const top = Math.round(y - ry * 1.3);
	const {data, width} = pixelsOf(pen, left, top, Math.round(r * 2.4), Math.round(ry * 2));
	for (let i = 3; i < data.length; i += 4) {
		const column = ((i - 3) / 4) % width;
		const row = Math.floor((i - 3) / 4 / width);
		if (data[i] > 40 && top + row < lid.at(left + column) - lid.weight * 0.3) return true;
	}
	return false;
};

const crossesOpenEye = (pen: Pen, {px, x, y, r, ry, size, lid}: Eye) => {
	if (lid) return false;
	const {data, width} = pixelsOf(pen, 0, 0, pen.canvas.width, pen.canvas.height);
	const isWhite = (px: number, py: number) => data[(Math.round(py) * width + Math.round(px)) * 4] > 200;
	let crossed = 0;
	for (let step = -0.75; step <= 0.75; step += 0.05) {
		if (Math.abs(x + step * r - px) < size * 1.3) continue;
		const reach = ry * Math.sqrt(1 - step * step) * 0.82;
		const column = Array.from({length: 40}, (_, i) => isWhite(x + step * r, y - reach + (i / 39) * reach * 0.9));
		const first = column.indexOf(true);
		if (first >= 0 && first < 30 && column.slice(first).filter((white) => !white).length > 2) crossed++;
	}
	return crossed > 3;
};

export const eyeFaults = (area: FaceArea, style: FaceStyle, name: FaceName) => {
	const eyes: Eye[] = [];
	let leaks = false;
	const {pen} = drawFace(area, style, name, (drawn, eye) => {
		eyes.push(eye);
		leaks = leaks || showsAboveLid(drawn, eye);
	});
	if (leaks) return `${name}: a part of the eye shows above its lid.`;
	return eyes.some((eye) => crossesOpenEye(pen, eye)) ? `${name}: a line crosses an open eye, so the white shows above it. Give the eye a "lid" and take the line out.` : null;
};
