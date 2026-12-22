import {Matrix4, type Object3D, Vector3} from 'three';
import {BODY, type Figure, SHOULDER, STUD} from './body';

type Part = 'head' | 'torso' | 'armL' | 'armR' | 'legL' | 'legR';
type Box = {part: Part; on: Object3D; middle: Vector3; half: Vector3};
export type Crossing = {parts: string; metres: number};

const STEPS = [-1, -0.5, 0, 0.5, 1];
const GRID = STEPS.flatMap((x) => [-1, -0.75, -0.5, -0.25, 0, 0.25, 0.5, 0.75, 1].flatMap((y) => STEPS.map((z) => new Vector3(x, y, z))));
const WITHIN: [Part, Part][] = [
	['head', 'torso'],
	['head', 'armL'],
	['head', 'armR'],
	['armL', 'armR'],
	['armL', 'torso'],
	['armR', 'torso'],
	['armL', 'legL'],
	['armL', 'legR'],
	['armR', 'legL'],
	['armR', 'legR'],
];
const WORDS: Record<Part, string> = {head: 'head', torso: 'body', armL: 'left arm', armR: 'right arm', legL: 'left leg', legR: 'right leg'};

const boxesOf = (figure: Figure): Box[] => {
	const {arm, leg, torso} = BODY;
	const head = figure.look.head;
	const limb = (w: number, h: number, d: number) => new Vector3(w / 2, h / 2, d / 2);
	return [
		{part: 'head', on: figure.head, middle: new Vector3(0, head.h / 2 + 0.04, 0), half: limb(head.w * 0.9, head.h - 0.08, head.d * 0.9)},
		{part: 'torso', on: figure.chest, middle: new Vector3(0, torso.h / 2, 0), half: limb(torso.w, torso.h, torso.d)},
		// Two boxes for each limb, above and below the elbow or knee.
		{part: 'armL', on: figure.armL, middle: new Vector3(arm.w / 2, 0.1, 0), half: limb(arm.w, 0.8, arm.d)},
		{part: 'armR', on: figure.armR, middle: new Vector3(-arm.w / 2, 0.1, 0), half: limb(arm.w, 0.8, arm.d)},
		{part: 'armL', on: figure.foreL, middle: new Vector3(arm.w / 2, -1.05, 0), half: limb(arm.w, 0.9, arm.d)},
		{part: 'armR', on: figure.foreR, middle: new Vector3(-arm.w / 2, -1.05, 0), half: limb(arm.w, 0.9, arm.d)},
		{part: 'legL', on: figure.legL, middle: new Vector3(-leg.w / 2, -0.4, 0), half: limb(leg.w, 0.8, leg.d)},
		{part: 'legR', on: figure.legR, middle: new Vector3(leg.w / 2, -0.4, 0), half: limb(leg.w, 0.8, leg.d)},
		{part: 'legL', on: figure.shinL, middle: new Vector3(-leg.w / 2, -1.6, 0), half: limb(leg.w, 0.8, leg.d)},
		{part: 'legR', on: figure.shinR, middle: new Vector3(leg.w / 2, -1.6, 0), half: limb(leg.w, 0.8, leg.d)},
	];
};

const point = new Vector3();

const sunk = (a: Box, b: Box) => {
	const into = new Matrix4().copy(b.on.matrixWorld).invert().multiply(a.on.matrixWorld);
	let deepest = 0;
	for (const unit of GRID) {
		point.copy(unit).multiply(a.half).add(a.middle).applyMatrix4(into).sub(b.middle);
		deepest = Math.max(deepest, Math.min(b.half.x - Math.abs(point.x), b.half.y - Math.abs(point.y), b.half.z - Math.abs(point.z)));
	}
	return deepest;
};

const depth = (a: Box, b: Box) => Math.max(sunk(a, b), sunk(b, a)) * STUD;

const CLEAR = 0.05;
const FURTHEST = 0.5;

export const clearArms = (figure: Figure) => {
	for (const [part, pivot, side] of [
		['armL', figure.armL, 1],
		['armR', figure.armR, -1],
	] as const) {
		pivot.position.x = side * SHOULDER.x;
		pivot.updateMatrixWorld(true);
		const boxes = boxesOf(figure);
		const arms = boxes.filter((box) => box.part === part);
		const torso = boxes.find((box) => box.part === 'torso')!;
		for (let pass = 0; pass < 3; pass++) {
			const inside = Math.max(...arms.map((arm) => Math.max(sunk(arm, torso), sunk(torso, arm)))) - CLEAR;
			const out = Math.abs(pivot.position.x) - SHOULDER.x;
			if (inside <= 0 || out >= FURTHEST) break;
			pivot.position.x = side * (SHOULDER.x + Math.min(FURTHEST, out + inside));
			pivot.updateMatrixWorld(true);
		}
	}
};

const FRONT = [-0.8, -0.4, 0, 0.4, 0.8].flatMap((x) => [-0.8, -0.4, 0, 0.4, 0.8].map((y) => new Vector3(x, y, 1)));
const FRONT_SEEN = 0.1;

const crosses = (from: Vector3, to: Vector3, {middle, half}: Box) => {
	let [enter, leave] = [0, 1];
	for (const axis of ['x', 'y', 'z'] as const) {
		const start = from[axis] - middle[axis];
		const step = to[axis] - from[axis];
		if (Math.abs(step) < 1e-9) {
			if (Math.abs(start) > half[axis]) return false;
			continue;
		}
		const [a, b] = [(-half[axis] - start) / step, (half[axis] - start) / step];
		enter = Math.max(enter, Math.min(a, b));
		leave = Math.min(leave, Math.max(a, b));
	}
	return enter < leave;
};

export const bodyBehindArms = (figure: Figure, eye: Vector3) => {
	const boxes = boxesOf(figure);
	const torso = boxes.find(({part}) => part === 'torso')!;
	const arms = boxes.filter(({part}) => part.startsWith('arm'));
	const middle = torso.on.localToWorld(new Vector3(0, 0, torso.half.z).add(torso.middle));
	if (new Vector3(0, 0, 1).transformDirection(torso.on.matrixWorld).dot(eye.clone().sub(middle).normalize()) < FRONT_SEEN) return 0;
	const hidden = FRONT.filter((unit) => {
		const spot = torso.on.localToWorld(unit.clone().multiply(torso.half).add(torso.middle));
		return arms.some((arm) => crosses(arm.on.worldToLocal(spot.clone()), arm.on.worldToLocal(eye.clone()), arm));
	});
	return hidden.length / FRONT.length;
};

const frontEdge = (box: Box): Box => ({...box, middle: box.middle.clone().setZ(box.middle.z + box.half.z * 0.75), half: box.half.clone().setZ(box.half.z / 4)});

export const crossingsWithin = (figure: Figure): Crossing[] => {
	const boxes = boxesOf(figure);
	const of = (part: Part, other: Part) => boxes.filter((box) => box.part === part).map((box) => (part === 'head' && other === 'torso' && figure.head.rotation.x < 0 ? frontEdge(box) : box));
	return WITHIN.map(([a, b]) => ({parts: `${WORDS[a]} and ${WORDS[b]}`, metres: Math.max(...of(a, b).flatMap((one) => of(b, a).map((two) => depth(one, two))))}));
};

export const crossingBetween = (one: Figure, two: Figure): Crossing => {
	const gap = one.root.position.distanceTo(two.root.position);
	let worst: Crossing = {parts: '', metres: 0};
	if (gap > 2.4 * (one.root.scale.x + two.root.scale.x) / STUD) return worst;
	for (const a of boxesOf(one)) {
		for (const b of boxesOf(two)) {
			const metres = depth(a, b);
			if (metres > worst.metres) worst = {parts: `${WORDS[a.part]} and ${WORDS[b.part]}`, metres};
		}
	}
	return worst;
};

export type BodyPart = Part;

export const pointsOf = (figure: Figure, parts: Part[]) =>
	boxesOf(figure)
		.filter(({part}) => parts.includes(part))
		.flatMap((box) => GRID.filter((_, i) => i % 3 === 0).map((unit) => ({part: WORDS[box.part], spot: unit.clone().multiply(box.half).add(box.middle).applyMatrix4(box.on.matrixWorld)})));

// How deep a forearm is inside the chest. The upper arm belongs in the shoulder; a forearm never belongs in a body.
export const forearmsInside = (figure: Figure) => {
	const boxes = boxesOf(figure);
	const torso = boxes.find(({part}) => part === 'torso')!;
	return boxes.filter(({part, on}) => part.startsWith('arm') && (on === figure.foreL || on === figure.foreR)).map((box) => ({side: box.part === 'armL' ? 'left' : 'right', metres: depth({...box, middle: box.middle.clone().setY(-1.3), half: box.half.clone().setY(0.2)}, torso)}));
};
