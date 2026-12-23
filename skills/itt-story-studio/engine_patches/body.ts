import {BufferGeometry, type CanvasTexture, Float32BufferAttribute, Group, type Material, Mesh, MeshPhysicalMaterial, MeshStandardMaterial, type Object3D, type Texture} from 'three';
import {RoundedBoxGeometry} from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
import {type Bender, makeBender} from './bend';
import {type FaceName, type FaceStyle, faceTexture} from './faces';
import {asHeight, asTexture, canvasOf, type Pen} from './pen';

import {ARM, LEG, neckAndHands, reshape, roundLimb, TORSO} from './human';
export const STUD = 0.33;
export const BODY = {torso: {w: 2, h: 2, d: 1}, arm: {w: 1, h: 2, d: 1}, leg: {w: 1, h: 2, d: 1}};
export const SHOULDER = {x: BODY.torso.w / 2, y: BODY.torso.h / 2 + 0.5};
export const HAND = {x: BODY.arm.w / 2, y: -1.5};
export const ELBOW = {at: 0.5, long: 0.62};
export const KNEE = {at: 0.98, long: 0.54};
export const ANKLE = {at: 1.62, long: 0.2};

export type Side = 'px' | 'nx' | 'py' | 'ny' | 'pz' | 'nz';
export type Limb = 'L' | 'R';
export type Paint = (side: Side, pen: Pen, w: number, h: number, ppu: number) => void;
export type Surface = {paint: Paint; bump?: Paint; bumpScale?: number; roughness?: number};
export type Detail = {ppu: number; bump: boolean; human?: boolean};

export type HeadShape = {w: number; h: number; d: number; r: number; taper: number; colour: string; sink: number; square?: number; bottom?: number};

export const headShape = (colour: string, human = false): HeadShape => human
	? {w: 1.14, h: 1.34, d: 1.12, r: 0.48, taper: 0.03, square: 2.7, bottom: 0.4, colour, sink: -0.2}
	: ({w: 1.32, h: 1.46, d: 1.24, r: 0.45, taper: 0.02, square: 3.1, bottom: 0.2, colour, sink: 0.03});

export type Look = {
	head: HeadShape;
	face: FaceStyle;
	torso: Surface;
	arm: Surface;
	leg: Surface;
	detail: Detail;
	standing: {drop: number; toe: number};
	dress: (figure: Figure) => void;
};

// bend: elbow (forearm forwards) or knee (shin backwards), foot: toes down, wrist: hand forwards, lift: shoulder up
export type Joint = {x?: number; y?: number; z?: number; bend?: number; foot?: number; wrist?: number; lift?: number};
export type Hips = Joint & {lift?: number; shift?: number};
export type Pose = {
	hips?: Hips;
	chest?: Joint;
	head?: Joint;
	armL?: Joint;
	armR?: Joint;
	legL?: Joint;
	legR?: Joint;
};
export type Place = {x: number; y: number; z: number; turn: number};

export type Figure = {
	root: Group;
	hips: Group;
	chest: Group;
	head: Group;
	armL: Group;
	armR: Group;
	legL: Group;
	legR: Group;
	handL: Group;
	handR: Group;
	foreL: Group;
	foreR: Group;
	shinL: Group;
	shinR: Group;
	footL: Group;
	footR: Group;
	bends: {armL: Bender; armR: Bender; legL: Bender; legR: Bender};
	look: Look;
	setPose: (pose: Pose, place: Place) => void;
	setFace: (expression: FaceName) => void;
};

const SIDES: Side[] = ['px', 'nx', 'py', 'ny', 'pz', 'nz'];

export const matte = (extra: ConstructorParameters<typeof MeshStandardMaterial>[0] = {}) => new MeshStandardMaterial({roughness: 0.78, metalness: 0, ...extra});

export const rounded = (w: number, h: number, d: number, r: number, segments = 4) => new RoundedBoxGeometry(w, h, d, segments, Math.min(r, Math.min(w, h, d) / 2 - 0.001));

export const solid = (geometry: BufferGeometry, material: Material) => {
	const mesh = new Mesh(geometry, material);
	mesh.castShadow = true;
	mesh.receiveShadow = true;
	return mesh;
};

const sideSize = (side: Side, w: number, h: number, d: number): [number, number] => {
	if (side === 'px' || side === 'nx') return [d, h];
	if (side === 'py' || side === 'ny') return [w, d];
	return [w, h];
};

const GUTTER = 6;

type Cell = {x: number; y: number; w: number; h: number};

const atlasLayout = (w: number, h: number, d: number, ppu: number) => {
	const cells = {} as Record<Side, Cell>;
	let x = GUTTER;
	let tallest = 0;
	for (const side of SIDES) {
		const [sw, sh] = sideSize(side, w, h, d);
		const cell = {x, y: GUTTER, w: Math.max(4, Math.round(sw * ppu)), h: Math.max(4, Math.round(sh * ppu))};
		cells[side] = cell;
		x += cell.w + GUTTER * 2;
		tallest = Math.max(tallest, cell.h);
	}
	return {cells, width: x - GUTTER, height: tallest + GUTTER * 2};
};

const paintAtlas = (layout: ReturnType<typeof atlasLayout>, paint: Paint, ppu: number, base?: string) => {
	const atlas = canvasOf(layout.width, layout.height);
	for (const side of SIDES) {
		const cell = layout.cells[side];
		const {canvas, pen} = canvasOf(cell.w, cell.h);
		if (base) {
			pen.fillStyle = base;
			pen.fillRect(0, 0, cell.w, cell.h);
		}
		paint(side, pen, cell.w, cell.h, ppu);
		atlas.pen.drawImage(canvas, cell.x - GUTTER, cell.y - GUTTER, cell.w + GUTTER * 2, cell.h + GUTTER * 2);
		atlas.pen.drawImage(canvas, cell.x, cell.y);
	}
	return atlas.canvas;
};

const mapToAtlas = (geometry: BufferGeometry, layout: ReturnType<typeof atlasLayout>) => {
	const uv = geometry.attributes.uv;
	const each = uv.count / 6;
	SIDES.forEach((side, k) => {
		const cell = layout.cells[side];
		for (let i = k * each; i < (k + 1) * each; i++) {
			const u = Math.min(1, Math.max(0, uv.getX(i)));
			const v = Math.min(1, Math.max(0, uv.getY(i)));
			uv.setXY(i, (cell.x + u * cell.w) / layout.width, 1 - (cell.y + (1 - v) * cell.h) / layout.height);
		}
	});
	geometry.clearGroups();
	return geometry;
};

export const paintedBox = (w: number, h: number, d: number, r: number, surface: Surface, detail: Detail) => {
	const layout = atlasLayout(w, h, d, detail.ppu);
	const material = new MeshPhysicalMaterial({map: asTexture(paintAtlas(layout, surface.paint, detail.ppu)) as CanvasTexture, roughness: surface.roughness ?? 0.78, specularIntensity: 0.3});
	if (surface.bump && detail.bump) {
		material.bumpMap = asHeight(paintAtlas(layout, surface.bump, detail.ppu, '#808080'));
		material.bumpScale = surface.bumpScale ?? 1;
	}
	return solid(mapToAtlas(detail.human ? roundLimb(w, h, d) : rounded(w, h, d, r), layout), material);
};

const headProfile = (shape: HeadShape): [number, number][] => {
	const top = shape.r;
	const bottom = shape.bottom ?? shape.r * 0.45;
	const half = shape.h / 2;
	const points: [number, number][] = [[0, -half]];
	for (let i = 0; i <= 8; i++) {
		const a = (i / 8) * (Math.PI / 2);
		points.push([1 - (bottom / (shape.w / 2)) * (1 - Math.sin(a)), -half + bottom * (1 - Math.cos(a))]);
	}
	for (let i = 1; i < 8; i++) {
		const t = i / 8;
		const y = -half + bottom + t * (shape.h - bottom - top);
		points.push([1 + shape.taper * (0.6 - Math.abs(t - 0.35) * 1.6), y]);
	}
	for (let i = 0; i <= 14; i++) {
		const a = (i / 14) * (Math.PI / 2);
		points.push([(1 - shape.taper * 0.4) * (1 - (top / (shape.w / 2)) * (1 - Math.cos(a))), half - top + top * Math.sin(a)]);
	}
	points.push([0, half]);
	return points;
};

export const headGeometry = (shape: HeadShape) => {
	const profile = headProfile(shape);
	const around = 96;
	const exponent = shape.square ?? 3.2;
	const positions: number[] = [];
	const uvs: number[] = [];
	const indices: number[] = [];
	for (let j = 0; j < profile.length; j++) {
		const [scale, y] = profile[j];
		for (let i = 0; i <= around; i++) {
			const a = (i / around) * Math.PI * 2 + Math.PI;
			const c = Math.cos(a);
			const s = Math.sin(a);
			const x = Math.sign(s) * Math.abs(s) ** (2 / exponent) * (shape.w / 2) * scale;
			const z = Math.sign(c) * Math.abs(c) ** (2 / exponent) * (shape.d / 2) * scale;
			positions.push(x, y, z);
			uvs.push(i / around, j / (profile.length - 1));
		}
	}
	const row = around + 1;
	for (let j = 0; j < profile.length - 1; j++) {
		for (let i = 0; i < around; i++) {
			const a = j * row + i;
			const b = a + row;
			indices.push(a, a + 1, b, b, a + 1, b + 1);
		}
	}
	const geometry = new BufferGeometry();
	geometry.setAttribute('position', new Float32BufferAttribute(positions, 3));
	geometry.setAttribute('uv', new Float32BufferAttribute(uvs, 2));
	geometry.setIndex(indices);
	geometry.computeVertexNormals();
	const normal = geometry.attributes.normal;
	for (let j = 0; j < profile.length; j++) {
		const first = j * row;
		const last = first + around;
		const x = normal.getX(first) + normal.getX(last);
		const y = normal.getY(first) + normal.getY(last);
		const z = normal.getZ(first) + normal.getZ(last);
		const length = Math.hypot(x, y, z) || 1;
		normal.setXYZ(first, x / length, y / length, z / length);
		normal.setXYZ(last, x / length, y / length, z / length);
	}
	return geometry;
};

const faceGeometry = (head: BufferGeometry, shape: HeadShape) => {
	const geometry = head.clone();
	const position = geometry.attributes.position;
	const normal = geometry.attributes.normal;
	const uv = geometry.attributes.uv.clone();
	for (let i = 0; i < position.count; i++) uv.setXY(i, (position.getX(i) + shape.w / 2) / shape.w, (position.getY(i) + shape.h / 2) / shape.h);
	geometry.setAttribute('uv', uv);
	const facing = (i: number) => normal.getZ(i) > 0.05;
	const index = geometry.index!.array;
	const kept: number[] = [];
	for (let t = 0; t < index.length; t += 3) {
		if (facing(index[t]) && facing(index[t + 1]) && facing(index[t + 2])) kept.push(index[t], index[t + 1], index[t + 2]);
	}
	geometry.setIndex(kept);
	return geometry;
};

export const buildFigure = (look: Look, stiff = false): Figure => {
	const root = new Group();
	root.scale.setScalar(STUD);
	const hips = new Group();
	root.add(hips);
	const chest = new Group();
	hips.add(chest);
	const torso = paintedBox(BODY.torso.w, BODY.torso.h, BODY.torso.d, 0.06, look.torso, look.detail);
	torso.position.y = BODY.torso.h / 2;
	chest.add(torso);
	const head = new Group();
	head.position.y = BODY.torso.h - look.head.sink;
	chest.add(head);
	const skull = headGeometry(look.head);
	const headMesh = solid(skull, new MeshPhysicalMaterial({color: look.head.colour, roughness: 0.74, specularIntensity: 0.35}));
	headMesh.name = 'skull';
	headMesh.position.y = look.head.h / 2;
	head.add(headMesh);
	const faceMaterial = new MeshPhysicalMaterial({transparent: true, roughness: 0.9, specularIntensity: 0, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2, depthWrite: false});
	const faceMesh = new Mesh(faceGeometry(skull, look.head), faceMaterial);
	faceMesh.name = 'face';
	faceMesh.position.y = look.head.h / 2;
	faceMesh.renderOrder = 3;
	head.add(faceMesh);
	const faces = new Map<FaceName, Texture>();
	let current = '';
	const setFace = (expression: FaceName) => {
		if (expression === current) return;
		current = expression;
		let texture = faces.get(expression);
		if (!texture) {
			texture = faceTexture({w: look.head.w, h: look.head.h}, look.face, expression);
			faces.set(expression, texture);
		}
		const first = !faceMaterial.map;
		faceMaterial.map = texture;
		faceMaterial.needsUpdate = first;
	};
	setFace('smile');
	const arm = (limb: Limb) => {
		const side = limb === 'L' ? 1 : -1;
		const pivot = new Group();
		pivot.position.set(side * SHOULDER.x, SHOULDER.y, 0);
		const mesh = paintedBox(BODY.arm.w, BODY.arm.h, BODY.arm.d, 0.06, look.arm, look.detail);
		mesh.position.set(side * (HAND.x + 0.002), -0.5, 0);
		pivot.add(mesh);
		pivot.rotation.order = 'XZY';
		const bender = makeBender(pivot, [ELBOW]);
		const hand = new Group();
		hand.position.set(side * HAND.x, HAND.y, 0);
		bender.frames[0].add(hand);
		chest.add(pivot);
		return {pivot, hand, bender};
	};
	const leg = (limb: Limb) => {
		const side = limb === 'L' ? 1 : -1;
		const pivot = new Group();
		pivot.position.set(side * SHOULDER.x, 0, 0);
		const mesh = paintedBox(BODY.leg.w - 0.004, BODY.leg.h, BODY.leg.d, 0.05, look.leg, look.detail);
		mesh.position.set(-side * (BODY.leg.w / 2), -BODY.leg.h / 2, 0);
		pivot.add(mesh);
		const bender = makeBender(pivot, [KNEE, ANKLE]);
		hips.add(pivot);
		return {pivot, bender};
	};
	const left = arm('L');
	const right = arm('R');
	const legL = leg('L');
	const legR = leg('R');
	const apply = (group: Object3D, joint: Joint | undefined) => group.rotation.set(joint?.x ?? 0, joint?.y ?? 0, joint?.z ?? 0);
	const setPose = (pose: Pose, place: Place) => {
		root.position.set(place.x, place.y, place.z);
		root.rotation.set(0, place.turn, 0);
		hips.position.set(pose.hips?.shift ?? 0, BODY.leg.h + (pose.hips?.lift ?? 0), 0);
		apply(hips, pose.hips);
		const loose = chest.getObjectByName('loose');
		if (loose) {
			const [ahead, behind] = [pose.legL?.x ?? 0, pose.legR?.x ?? 0];
			loose.rotation.set(0.28 * Math.min(1.4, Math.abs(ahead - behind)) - 0.6 * (pose.chest?.x ?? 0), 0, 0.05 * (ahead - behind));
		}
		apply(chest, pose.chest);
		apply(head, pose.head);
		for (const [{pivot, hand, bender}, joint] of [[left, pose.armL], [right, pose.armR]] as const) {
			apply(pivot, joint);
			pivot.position.y = SHOULDER.y + (joint?.lift ?? 0);
			bender.set([-(joint?.bend ?? 0)]);
			hand.rotation.set(-(joint?.wrist ?? 0), 0, 0);
		}
		for (const [{pivot, bender}, joint] of [[legL, pose.legL], [legR, pose.legR]] as const) {
			apply(pivot, joint);
			bender.set([joint?.bend ?? 0, joint?.foot ?? 0]);
		}
	};
	const figure: Figure = {root, hips, chest, head, armL: left.pivot, armR: right.pivot, legL: legL.pivot, legR: legR.pivot, handL: left.hand, handR: right.hand, foreL: left.bender.frames[0], foreR: right.bender.frames[0], shinL: legL.bender.frames[0], shinR: legR.bender.frames[0], footL: legL.bender.frames[1], footR: legR.bender.frames[1], bends: {armL: left.bender, armR: right.bender, legL: legL.bender, legR: legR.bender}, look, setPose, setFace};
	setPose({}, {x: 0, y: 0, z: 0, turn: 0});
	look.dress(figure);
	if (look.detail.human) {
		reshape(chest, [head, left.pivot, right.pivot, ...chest.children.filter((child) => child.name === 'loose')], TORSO, 0);
		for (const [{pivot, bender}, side] of [[left, 1], [right, -1]] as const) reshape(pivot, bender.frames, ARM, side * (HAND.x + 0.002), 0.09);
		for (const [{pivot, bender}, side] of [[legL, 1], [legR, -1]] as const) reshape(pivot, bender.frames, LEG, -side * (BODY.leg.w / 2), 0.02, -1.75);
		neckAndHands(chest, [left.hand, right.hand], look.head.colour, BODY.torso.h);
	}
	for (const bender of Object.values(figure.bends)) {
		bender.stiff = stiff;
		if (!stiff) bender.skin();
	}
	return figure;
};
