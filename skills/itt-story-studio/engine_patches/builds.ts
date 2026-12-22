import * as THREE from 'three';
import {Box3, type BufferGeometry, CylinderGeometry, Euler, ExtrudeGeometry, Group, type Material, Matrix4, Mesh, MeshPhysicalMaterial, MeshStandardMaterial, Object3D, PlaneGeometry, Quaternion, RepeatWrapping, Shape, SphereGeometry, type Texture, Vector3} from 'three';
import {rounded, solid} from './body';
import {FACE_PARTS, type FacePart, type FaceStyle, faceTexture} from './faces';
import {asTexture, canvasOf, seeded} from './pen';
import type {BuildFace, BuildFile, BuildMove, BuildPart, BuildPlan, BuildSwing, ShotWord, Target, Vec3} from './plan';
import {EYES} from './wardrobe';

const TAU = Math.PI * 2;
const DEG = Math.PI / 180;

export const PART_SHAPES = ['box', 'ball', 'cylinder', 'cone', 'wedge', 'wheel'];
export const PART_KINDS = ['body', 'head', 'leg', 'arm', 'wing', 'tail', 'ear', 'jaw', 'wheel', 'segment', 'loose', 'fixed'];
export const PART_LOOKS = ['plain', 'fur', 'scales', 'metal', 'glass', 'stone', 'wood', 'spots', 'stripes', 'cloth', 'glow'];
export const FACE_SIDES = ['front', 'back', 'left', 'right', 'top', 'bottom', 'out'];
export const SWING_TIMES = ['always', 'moving', 'standing', 'flying'];
export const BUILD_MOVES = ['stand', 'walk', 'run', 'crawl', 'drive', 'fly', 'float', 'rise', 'sink', 'jump', 'turn', 'look', 'roar', 'wave'];
export const TRAVELS = ['walk', 'run', 'crawl', 'drive'];

const clamp = (v: number, low = 0, high = 1) => Math.min(high, Math.max(low, v));
const smooth = (u: number) => {
	const v = clamp(u);
	return v * v * (3 - 2 * v);
};
const ramped = (u: number, edge: number) => {
	if (edge <= 0) return u;
	const full = 1 - edge;
	if (u < edge) return (u * u) / (2 * edge * full);
	if (u > 1 - edge) return 1 - (1 - u) ** 2 / (2 * edge * full);
	return (u - edge / 2) / full;
};
const nearestTurn = (from: number, to: number) => {
	let d = (to - from) % TAU;
	if (d > Math.PI) d -= TAU;
	if (d < -Math.PI) d += TAU;
	return from + d;
};

const TILE: Record<string, number> = {fur: 0.35, scales: 0.4, stone: 0.8, wood: 0.6, spots: 0.7, stripes: 0.6, cloth: 0.25, metal: 1, plain: 1, glass: 1, glow: 1};

const shade = (hex: string, by: number) => {
	const n = parseInt(hex.slice(1), 16);
	const channel = (v: number) => Math.round(clamp(by > 0 ? v + (255 - v) * by : v * (1 + by), 0, 255));
	return `rgb(${channel(n >> 16)},${channel((n >> 8) & 255)},${channel(n & 255)})`;
};

const paintLook = (look: string, colour: string, trim: string, seed: number) => {
	const size = 256;
	const {canvas, pen} = canvasOf(size, size);
	const random = seeded(seed);
	pen.fillStyle = colour;
	pen.fillRect(0, 0, size, size);
	if (look === 'fur') {
		for (let i = 0; i < 2600; i++) {
			const x = random() * size;
			const y = random() * size;
			pen.strokeStyle = shade(colour, (random() - 0.55) * 0.34);
			pen.lineWidth = 1.4 + random() * 1.6;
			pen.beginPath();
			pen.moveTo(x, y);
			pen.lineTo(x + (random() - 0.5) * 5, y + 5 + random() * 7);
			pen.stroke();
		}
	}
	if (look === 'scales') {
		const r = 22;
		for (let row = -1; row < size / (r * 0.8) + 1; row++) {
			for (let col = -1; col < size / (r * 2) + 1; col++) {
				const x = col * r * 2 + (row % 2 ? r : 0);
				const y = row * r * 0.8;
				pen.fillStyle = shade(colour, (random() - 0.5) * 0.16);
				pen.strokeStyle = shade(colour, -0.32);
				pen.lineWidth = 3;
				pen.beginPath();
				pen.arc(x, y, r, 0, Math.PI);
				pen.fill();
				pen.stroke();
			}
		}
	}
	if (look === 'stone') {
		for (let i = 0; i < 70; i++) {
			pen.fillStyle = shade(colour, (random() - 0.5) * 0.3);
			pen.beginPath();
			pen.ellipse(random() * size, random() * size, 10 + random() * 30, 8 + random() * 22, random() * 3, 0, TAU);
			pen.fill();
		}
		for (let i = 0; i < 12; i++) {
			pen.strokeStyle = shade(colour, -0.4);
			pen.lineWidth = 1.5;
			pen.beginPath();
			let x = random() * size;
			let y = random() * size;
			pen.moveTo(x, y);
			for (let k = 0; k < 4; k++) pen.lineTo((x += (random() - 0.5) * 50), (y += (random() - 0.5) * 50));
			pen.stroke();
		}
	}
	if (look === 'wood') {
		for (let y = 0; y < size; y += 6 + random() * 10) {
			pen.strokeStyle = shade(colour, (random() - 0.5) * 0.3);
			pen.lineWidth = 2 + random() * 3;
			pen.beginPath();
			pen.moveTo(0, y);
			for (let x = 0; x <= size; x += 32) pen.lineTo(x, y + Math.sin(x * 0.03 + y) * 3);
			pen.stroke();
		}
	}
	if (look === 'spots') {
		for (let i = 0; i < 9; i++) {
			pen.fillStyle = trim;
			pen.beginPath();
			pen.ellipse(random() * size, random() * size, 14 + random() * 22, 12 + random() * 18, random() * 3, 0, TAU);
			pen.fill();
		}
	}
	if (look === 'stripes') {
		pen.fillStyle = trim;
		for (let y = 0; y < size; y += 64) pen.fillRect(0, y, size, 24);
	}
	if (look === 'cloth') {
		for (let i = 0; i < size; i += 4) {
			pen.fillStyle = shade(colour, i % 8 ? -0.06 : 0.05);
			pen.fillRect(i, 0, 2, size);
			pen.fillRect(0, i, size, 2);
		}
	}
	if (['plain', 'metal', 'glass', 'glow'].includes(look)) {
		for (let i = 0; i < 900; i++) {
			pen.fillStyle = shade(colour, (random() - 0.5) * 0.08);
			pen.fillRect(random() * size, random() * size, 3, 3);
		}
	}
	return canvas;
};

const surfaceOf = (part: BuildPart, seed: number, scale: number): Material => {
	const canvas = paintLook(part.look, part.colour, part.trim, seed);
	const across = Math.max(part.size[0], part.size[1], part.size[2]) * scale;
	const repeat = Math.max(1, Math.round(across / TILE[part.look]));
	const map = asTexture(canvas);
	map.wrapS = RepeatWrapping;
	map.wrapT = RepeatWrapping;
	map.repeat.set(repeat, repeat);
	const bumpy = ['fur', 'scales', 'stone', 'wood', 'cloth'].includes(part.look);
	if (part.look === 'glass') return new MeshPhysicalMaterial({map, color: '#ffffff', roughness: 0.08, transparent: true, opacity: 0.42, specularIntensity: 1, depthWrite: false});
	if (part.look === 'glow') return new MeshStandardMaterial({map, color: '#ffffff', emissive: part.colour, emissiveIntensity: 1.3, roughness: 0.5});
	if (part.look === 'metal') return new MeshStandardMaterial({map, color: '#ffffff', metalness: 0.5, roughness: 0.52});
	return new MeshStandardMaterial({map, color: '#ffffff', roughness: part.look === 'scales' ? 0.55 : 0.8, bumpMap: bumpy ? map : null, bumpScale: bumpy ? 1.6 : 0});
};

const wedgeGeometry = (w: number, h: number, d: number) => {
	const outline = new Shape();
	outline.moveTo(-d / 2, -h / 2);
	outline.lineTo(d / 2, -h / 2);
	outline.lineTo(-d / 2, h / 2);
	outline.closePath();
	const geometry = new ExtrudeGeometry(outline, {depth: w, bevelEnabled: false});
	geometry.translate(0, 0, -w / 2);
	geometry.rotateY(-Math.PI / 2);
	return geometry;
};

const geometryOf = ({shape, size, round}: BuildPart): BufferGeometry => {
	const [w, h, d] = size;
	if (shape === 'ball') {
		const geometry = new SphereGeometry(0.5, 28, 20);
		geometry.scale(w, h, d);
		return geometry;
	}
	if (shape === 'cylinder' || shape === 'cone') {
		const geometry = new CylinderGeometry(shape === 'cone' ? 0.001 : 0.5, 0.5, 1, 24);
		geometry.scale(w, h, d);
		return geometry;
	}
	if (shape === 'wheel') {
		const geometry = new CylinderGeometry(0.5, 0.5, 1, 28);
		geometry.rotateZ(Math.PI / 2);
		geometry.scale(w, h, d);
		return geometry;
	}
	if (shape === 'wedge') return wedgeGeometry(w, h, d);
	return rounded(w, h, d, Math.min(w, h, d) * round);
};

export const FACE_AREA = {w: 1.32, h: 1.46};

const DRAWN_UNASKED: FacePart[] = ['eyes', 'brows'];

const faceStyleOf = (eyes: string, seed: number): FaceStyle => ({tall: 1, line: 0.02, thick: 0.038, pupil: 0.03, look: [0, 0], mouthWidth: 0.3, seed, eyeL: [-0.24, 0.8], eyeR: [0.21, 0.79], radiusL: 0.165, radiusR: 0.185, mouth: [0, 0.46], ...EYES[eyes in EYES ? eyes : 'round']});

export type BodyState = {
	t: number;
	moving: number;
	travelled: number;
	phase: number;
	gait: string;
	flying: number;
	air: number;
	kind: string;
	roar: number;
	wave: number;
	breath: number;
	look: Vector3 | null;
	face: string;
	shot: {name: string; length: number};
	words: ShotWord[];
	word: (text: string, nth?: number) => number | null;
	moves: BuildMove[];
	at: Vec3;
	scale: number;
};

type Body = {group: Group; feet: Object3D[]; faces: Mesh[]; head: Object3D | null; legLength: number; legCount: number; grounded: boolean; ownShadows: boolean; animate: (state: BodyState) => void};

type FaceIn = boolean | null | Partial<BuildFace>;
type RawPart = Omit<Partial<BuildPart>, 'face' | 'swing'> & {pair?: boolean; face?: FaceIn; swing?: Partial<BuildSwing> | null};

const LIMBS = ['leg', 'arm'];

const nearestFace = (part: BuildPart, toward: Vec3) => {
	const faces = [0, 1, 2].flatMap((axis) =>
		[-1, 1].map((sign) => {
			const spot = [...part.at] as Vec3;
			spot[axis] += (sign * part.size[axis]) / 2;
			return spot;
		}),
	);
	const gap = (spot: Vec3) => Math.hypot(spot[0] - toward[0], spot[1] - toward[1], spot[2] - toward[2]);
	return faces.reduce((best, spot) => (gap(spot) < gap(best) ? spot : best));
};

const faceOf = (face: FaceIn | undefined): BuildPart['face'] => {
	if (!face) return null;
	const given = face === true ? {} : face;
	return {eyes: given.eyes ?? 'round', size: given.size ?? 0.9, raise: given.raise ?? 0, across: given.across ?? 0, side: given.side ?? 'front', draw: given.draw ?? [...DRAWN_UNASKED]};
};

const swingOf = (swing: Partial<BuildSwing> | null | undefined): BuildSwing | null => (swing ? {axis: swing.axis ?? 'x', size: swing.size ?? 30, speed: swing.speed ?? 1, phase: swing.phase ?? 0, while: swing.while ?? 'always'} : null);

export const normalizeParts = (list: RawPart[]): BuildPart[] => {
	const pairs = new Set(list.filter((entry) => entry.pair).map((entry) => entry.name));
	const expanded = list.flatMap((entry): (Omit<BuildPart, 'joint'> & {joint: Vec3 | null})[] => {
		const base = {name: entry.name ?? 'part', shape: entry.shape ?? 'box', size: entry.size ?? ([0.3, 0.3, 0.3] as Vec3), at: entry.at ?? ([0, 0, 0] as Vec3), on: entry.on ?? null, joint: entry.joint ?? null, turn: entry.turn ?? ([0, 0, 0] as Vec3), colour: entry.colour ?? '#9a9a9a', trim: entry.trim ?? entry.colour ?? '#9a9a9a', look: entry.look ?? 'plain', kind: entry.kind ?? (entry.on ? 'fixed' : 'body'), face: faceOf(entry.face), round: entry.round ?? 0.12, when: entry.when ?? null, shadow: entry.shadow ?? true, swing: swingOf(entry.swing)};
		if (!entry.pair) return [base];
		return (['left', 'right'] as const).map((side) => {
			const m = (side === 'left' ? 1 : -1) * Math.sign(base.at[0] || 1);
			return {...base, name: `${base.name}_${side}`, at: [base.at[0] * m, base.at[1], base.at[2]] as Vec3, joint: base.joint ? ([base.joint[0] * m, base.joint[1], base.joint[2]] as Vec3) : null, turn: (m > 0 ? base.turn : [base.turn[0], -base.turn[1], -base.turn[2]]) as Vec3, on: base.on && pairs.has(base.on) ? `${base.on}_${side}` : base.on};
		});
	});
	const byName = new Map(expanded.map((part) => [part.name, part]));
	return expanded.map((part) => {
		if (part.joint) return part as BuildPart;
		const parent = part.on ? byName.get(part.on) : null;
		const whole = part as BuildPart;
		const joint: Vec3 = LIMBS.includes(part.kind) ? [part.at[0], part.at[1] + part.size[1] / 2, part.at[2]] : !parent || ['wheel', 'body'].includes(part.kind) ? part.at : nearestFace(whole, parent.at);
		return {...part, joint};
	});
};

type Rigged = {part: BuildPart; pivot: Group; mesh: Mesh; side: number; order: number; foot: boolean};

const facePlane = (width: number, height: number, eyes: string, seed: number, draw: readonly string[]) => {
	const fit = Math.min(width / FACE_AREA.w, height / FACE_AREA.h);
	const material = new MeshStandardMaterial({transparent: true, roughness: 0.9, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2, depthWrite: false});
	const plane = new Mesh(new PlaneGeometry(FACE_AREA.w * fit, FACE_AREA.h * fit), material);
	plane.name = 'face';
	plane.userData.flat = true;
	plane.userData.faceStyle = faceStyleOf(eyes, seed);
	plane.userData.faceParts = FACE_PARTS.filter((part) => draw.includes(part));
	plane.renderOrder = 3;
	return plane;
};

const SIDE_AXES: Record<string, {axis: 0 | 1 | 2; sign: 1 | -1; turn: [number, number, number]; spans: [0 | 1 | 2, 0 | 1 | 2]}> = {
	front: {axis: 2, sign: 1, turn: [0, 0, 0], spans: [0, 1]},
	back: {axis: 2, sign: -1, turn: [0, Math.PI, 0], spans: [0, 1]},
	left: {axis: 0, sign: 1, turn: [0, Math.PI / 2, 0], spans: [2, 1]},
	right: {axis: 0, sign: -1, turn: [0, -Math.PI / 2, 0], spans: [2, 1]},
	top: {axis: 1, sign: 1, turn: [-Math.PI / 2, 0, 0], spans: [0, 2]},
	bottom: {axis: 1, sign: -1, turn: [Math.PI / 2, 0, 0], spans: [0, 2]},
};

const faceOnPart = (part: BuildPart, face: BuildFace, seed: number) => {
	const side = SIDE_AXES[face.side === 'out' ? (part.joint[0] < 0 ? 'right' : 'left') : face.side] ?? SIDE_AXES.front;
	const [across, up] = side.spans;
	const plane = facePlane(part.size[across] * face.size, part.size[up] * face.size, face.eyes, seed, face.draw);
	const offset = [0, 0, 0];
	const turned = new Euler(...side.turn);
	const shift = new Vector3(1, 0, 0).applyEuler(turned).multiplyScalar(part.size[across] * face.across).add(new Vector3(0, 1, 0).applyEuler(turned).multiplyScalar(part.size[up] * face.raise));
	const half = part.size[side.axis] / 2;
	const reach = Math.min(1, Math.hypot(face.raise * 2, face.across * 2));
	const deep = part.shape === 'ball' ? half * Math.sqrt(Math.max(0, 1 - reach ** 2)) * 0.97 : half;
	offset[side.axis] = side.sign * (deep + 0.004);
	plane.position.set(offset[0] + shift.x, offset[1] + shift.y, offset[2] + shift.z);
	plane.rotation.set(...side.turn);
	return plane;
};

const GAIT = {walk: {swing: 0.42, stride: 1.6}, run: {swing: 0.7, stride: 2.6}, crawl: {swing: 0.22, stride: 0.9}, drive: {swing: 0, stride: 1}};

const swingNow = (swing: BuildSwing, s: BodyState, sign: number) => {
	const on = swing.while === 'moving' ? s.moving : swing.while === 'standing' ? 1 - s.moving : swing.while === 'flying' ? Math.max(s.flying, s.kind === 'fly' ? 1 : 0) : 1;
	return sign * on * swing.size * DEG * Math.sin(TAU * (swing.speed * s.t + swing.phase));
};

const partsBody = (list: BuildPart[], seed: number, scale: number, faces: Mesh[] = []): Body => {
	const group = new Group();
	const rigged = new Map<string, Rigged>();
	const byName = new Map(list.map((part) => [part.name, part]));
	const isFoot = (part: BuildPart, depth = 0): boolean => part.kind === 'leg' || part.kind === 'wheel' || (depth < 60 && part.on !== null && byName.has(part.on) && isFoot(byName.get(part.on)!, depth + 1));
	const ordered: BuildPart[] = [];
	const visit = (part: BuildPart, depth = 0) => {
		if (ordered.includes(part)) return;
		if (depth < 60 && part.on && byName.has(part.on)) visit(byName.get(part.on)!, depth + 1);
		if (!ordered.includes(part)) ordered.push(part);
	};
	for (const part of list) visit(part);
	ordered.forEach((part, i) => {
		const pivot = new Group();
		pivot.name = part.name;
		pivot.userData.joint = part.joint;
		pivot.userData.kind = part.kind;
		const parent = part.on ? (rigged.get(part.on) ?? null) : null;
		const parentJoint = parent ? parent.part.joint : [0, 0, 0];
		pivot.position.set(part.joint[0] - parentJoint[0], part.joint[1] - parentJoint[1], part.joint[2] - parentJoint[2]);
		(parent ? parent.pivot : group).add(pivot);
		const mesh = solid(geometryOf(part), surfaceOf(part, seed * 31 + i * 7, scale));
		mesh.name = part.name;
		mesh.position.set(part.at[0] - part.joint[0], part.at[1] - part.joint[1], part.at[2] - part.joint[2]);
		mesh.rotation.set(part.turn[0] * DEG, part.turn[1] * DEG, part.turn[2] * DEG);
		if (part.look === 'glass') {
			mesh.castShadow = false;
			mesh.userData.seeThrough = true;
		}
		if (part.shadow === false) mesh.castShadow = false;
		pivot.add(mesh);
		if (part.face) {
			const plane = faceOnPart(part, part.face, seed);
			mesh.add(plane);
			faces.push(plane);
		}
		rigged.set(part.name, {part, pivot, mesh, side: Math.abs(part.joint[0]) < 0.01 ? 0 : Math.sign(part.joint[0]), order: 0, foot: isFoot(part)});
	});
	const all = [...rigged.values()];
	const legs = all.filter(({part}) => part.kind === 'leg');
	all.filter(({part}) => part.kind === 'segment').forEach((each, i) => (each.order = i + 1));
	all.filter(({part}) => part.kind === 'loose').forEach((each, i) => (each.order = i + 1));
	const sorted = [...legs].sort((a, b) => b.part.joint[2] - a.part.joint[2]);
	const legPhase = new Map<Rigged, number>();
	const front = sorted.length ? sorted[0].part.joint[2] : 0;
	const back = sorted.length ? sorted[sorted.length - 1].part.joint[2] : 0;
	if (legs.length === 2) legs.forEach((leg, i) => legPhase.set(leg, leg.side > 0 ? 0 : leg.side < 0 ? 0.5 : i * 0.5));
	else if (legs.length >= 4) for (const side of [-1, 0, 1]) sorted.filter((leg) => leg.side === side).forEach((leg, k) => legPhase.set(leg, ((k + (leg.side > 0 ? 0 : 1)) % 2) * 0.5));
	else legs.forEach((leg, i) => legPhase.set(leg, i / Math.max(1, legs.length)));
	const isFront = (leg: Rigged) => front - back < 0.05 || leg.part.joint[2] > (front + back) / 2;
	const headPart = all.find(({part}) => part.kind === 'head') ?? all.find(({part}) => part.face) ?? null;
	const shown = all.filter(({part}) => part.when?.length);
	const animate = (s: BodyState) => {
		const spec = GAIT[s.gait as keyof typeof GAIT] ?? GAIT.walk;
		for (const each of all) each.pivot.rotation.set(0, 0, 0);
		for (const {part, mesh} of shown) mesh.visible = part.when!.includes(s.face);
		for (const leg of legs) {
			if (leg.part.swing) continue;
			const own = legPhase.get(leg) ?? 0;
			const bounding = s.gait === 'run' && legs.length >= 4 ? (isFront(leg) ? 0 : 0.5) + (leg.side > 0 ? 0.08 : 0) : own;
			leg.pivot.rotation.x = spec.swing * s.moving * (1 - s.flying) * Math.sin(TAU * (s.phase + bounding)) + s.flying * (isFront(leg) ? -0.5 : 0.6);
		}
		for (const each of all) {
			const {part, pivot, side} = each;
			const sign = side || 1;
			if (part.swing) {
				pivot.rotation[part.swing.axis] = swingNow(part.swing, s, part.swing.axis === 'x' ? 1 : sign);
				continue;
			}
			if (part.kind === 'arm') {
				const opposite = legs.find((leg) => leg.side === -side);
				const swing = 0.5 * s.moving * Math.sin(TAU * (s.phase + (opposite ? (legPhase.get(opposite) ?? 0) : 0.5)));
				const waving = side > 0 ? s.wave : 0;
				pivot.rotation.x = swing + 0.04 * s.breath - s.roar * 2.3 - waving * 2.6;
				pivot.rotation.z = sign * (0.06 + s.roar * 0.5 + waving * (0.35 + 0.35 * Math.sin(s.t * 14)));
			}
			if (part.kind === 'wing') {
				const beat = s.flying > 0 || s.kind === 'fly' ? 0.85 * Math.sin(s.t * TAU * 2.4) : 0.12 * Math.sin(s.t * TAU * 0.5) + s.roar * 0.6;
				pivot.rotation.z = sign * beat * (s.kind === 'float' ? 0.35 : 1);
			}
			if (part.kind === 'tail') {
				pivot.rotation.y = (0.22 + 0.25 * s.moving) * Math.sin(s.t * TAU * (1.2 + 2.6 * s.moving) + seed);
				pivot.rotation.x = -0.08 * s.moving;
			}
			if (part.kind === 'ear') {
				pivot.rotation.x = 0.12 * s.moving * Math.sin(TAU * s.phase * 2) + 0.03 * s.breath;
				pivot.rotation.z = sign * 0.06 * Math.sin(s.t * 3 + seed);
			}
			if (part.kind === 'jaw') pivot.rotation.x = 0.55 * s.roar + 0.04 * Math.max(0, s.breath);
			if (part.kind === 'segment') pivot.rotation.y = (0.08 + 0.28 * s.moving) * Math.sin(TAU * (s.phase * 0.7 + s.t * 0.4) - each.order * 0.9);
			if (part.kind === 'loose') {
				pivot.rotation.x = 0.1 * Math.sin(s.t * 4.2 + each.order + seed) * (0.3 + s.moving);
				pivot.rotation.z = 0.08 * Math.sin(s.t * 3.1 + seed + each.order);
			}
			if (part.kind === 'wheel') pivot.rotation.x = s.travelled / Math.max(0.05, (part.size[1] / 2) * scale);
		}
		if (headPart) {
			let yaw = 0.06 * Math.sin(s.t * 0.9 + seed);
			let pitch = 0.04 * s.moving * Math.sin(TAU * s.phase * 2) - s.roar * 0.45;
			if (s.look) {
				const way = s.look.clone().sub(new Vector3(...headPart.part.joint));
				yaw = clamp(Math.atan2(way.x, way.z), -1.1, 1.1);
				pitch = clamp(-Math.atan2(way.y, Math.hypot(way.x, way.z)), -0.7, 0.6) * 0.8 - s.roar * 0.3;
			}
			headPart.pivot.rotation.y += yaw;
			headPart.pivot.rotation.x += pitch;
		}
	};
	const legLength = legs.length ? legs.reduce((sum, {part}) => sum + part.size[1], 0) / legs.length : 0;
	return {group, feet: all.filter(({foot}) => foot).map(({mesh}) => mesh), faces, head: headPart?.pivot ?? null, legLength, legCount: legs.length, grounded: true, ownShadows: false, animate};
};

type ShapeOptions = {at?: Vec3; turn?: Vec3; look?: string; trim?: string; round?: number};

const makeKit = (seed: number, scale: number, made: Body[], faces: Mesh[]) => {
	let count = 0;
	const partOf = (shape: string, size: Vec3, colour: string, options: ShapeOptions): BuildPart => ({name: shape, shape, size, at: options.at ?? [0, 0, 0], on: null, joint: [0, 0, 0], turn: options.turn ?? [0, 0, 0], colour, trim: options.trim ?? colour, look: options.look ?? 'plain', kind: 'fixed', face: null, round: options.round ?? 0.12});
	const shaped =
		(shape: string) =>
		(size: Vec3, colour: string, options: ShapeOptions = {}) => {
			const part = partOf(shape, size, colour, options);
			const mesh = solid(geometryOf(part), surfaceOf(part, seed + 13 * ++count, scale));
			mesh.position.set(...part.at);
			mesh.rotation.set(part.turn[0] * DEG, part.turn[1] * DEG, part.turn[2] * DEG);
			return mesh;
		};
	return {
		THREE,
		box: shaped('box'),
		ball: shaped('ball'),
		cylinder: shaped('cylinder'),
		cone: shaped('cone'),
		wedge: shaped('wedge'),
		wheel: shaped('wheel'),
		material: (colour: string, look = 'plain', trim?: string) => surfaceOf(partOf('box', [1, 1, 1], colour, {look, trim}), seed + 13 * ++count, scale),
		face: (width: number, height: number, eyes: string | {eyes?: string; draw?: string[]} = 'round') => {
			const options = typeof eyes === 'string' ? {eyes} : eyes;
			const plane = facePlane(width, height, options.eyes ?? 'round', seed, options.draw ?? DRAWN_UNASKED);
			faces.push(plane);
			return plane;
		},
		parts: (list: RawPart[]) => {
			const body = partsBody(normalizeParts(list), seed + made.length, scale, faces);
			made.push(body);
			const part = (name: string) => body.group.getObjectByName(name) ?? null;
			const attach = (name: string, object: Object3D) => {
				const pivot = part(name);
				if (!pivot) throw new Error(`there is no part called "${name}" to attach to`);
				const joint = (pivot.userData.joint as Vec3 | undefined) ?? [0, 0, 0];
				object.position.sub(new Vector3(...joint));
				pivot.add(object);
				return object;
			};
			return {root: body.group, part, attach};
		},
		swing: (state: BodyState, offset = 0, size = 1) => size * state.moving * Math.sin(TAU * (state.phase + offset)),
		wave: (t: number, period: number, size: number, phase = 0) => size * Math.sin((TAU * t) / period + phase),
		random: seeded(seed * 7 + 3),
	};
};

export type Kit = ReturnType<typeof makeKit>;

type PieceParts = {root: Object3D; face?: Mesh; faces?: Mesh[]; feet?: Object3D[]; head?: Object3D; legLength?: number; ground?: boolean; shadows?: boolean; pose?: (state: BodyState) => void};

const isSeeThrough = (material: Material | Material[]) => [material].flat().some((each) => each.transparent && (each.opacity < 0.95 || ((each as MeshPhysicalMaterial).transmission ?? 0) > 0));

const pieceBody = (name: string, source: string, seed: number): Body => {
	const made: Body[] = [];
	const faces: Mesh[] = [];
	const kit = makeKit(seed, 1, made, faces);
	let result: unknown;
	try {
		const factory = new Function('kit', 'THREE', source.replace(/export\s+default/, 'return'));
		const out = factory(kit, THREE);
		result = typeof out === 'function' ? out(kit, THREE) : out;
	} catch (error) {
		throw new Error(`The piece "${name}" stopped while it was being built: ${(error as Error).message}`);
	}
	const own: PieceParts | null = result instanceof Object3D ? {root: result} : result && (result as PieceParts).root instanceof Object3D ? (result as PieceParts) : null;
	if (!own) throw new Error(`The piece "${name}" gives back a three.js object, or {root, faces, feet, head, ground, shadows, pose}.`);
	const group = new Group();
	group.add(own.root);
	group.traverse((object) => {
		if (!(object as Mesh).isMesh || object.userData.flat) return;
		const {material} = object as Mesh;
		if (isSeeThrough(material)) {
			object.userData.seeThrough = true;
			for (const each of [material].flat()) each.depthWrite = false;
		}
		if (own.shadows === false) return;
		object.castShadow = !object.userData.seeThrough;
		object.receiveShadow = true;
	});
	const ownFaces = [...(own.faces ?? []), ...(own.face ? [own.face] : [])];
	const allFaces = [...ownFaces.filter((plane) => plane.userData.faceParts), ...faces.filter((plane) => !ownFaces.includes(plane))];
	const feet = own.feet ?? made.flatMap((body) => body.feet);
	const head = own.head ?? made.find((body) => body.head)?.head ?? null;
	const animate = (state: BodyState) => {
		for (const body of made) body.animate(state);
		if (own.head && state.look) {
			const from = group.worldToLocal(own.head.getWorldPosition(new Vector3()));
			const way = state.look.clone().sub(from);
			own.head.rotation.y = clamp(Math.atan2(way.x, way.z), -1.1, 1.1);
			own.head.rotation.x = clamp(-Math.atan2(way.y, Math.hypot(way.x, way.z)), -0.7, 0.6) * 0.8;
		}
		try {
			own.pose?.(state);
		} catch (error) {
			throw new Error(`The piece "${name}" stopped at ${state.t.toFixed(2)} s: ${(error as Error).message}`);
		}
	};
	return {group, feet, faces: allFaces, head, legLength: own.legLength ?? Math.max(0, ...made.map((body) => body.legLength)), legCount: Math.max(0, ...made.map((body) => body.legCount)), grounded: own.ground !== false, ownShadows: own.shadows === false, animate};
};

export type Rig = {
	name: string;
	root: Group;
	scale: number;
	tall: number;
	half: Vector3;
	middle: number;
	pose: (t: number) => void;
	placeAt: (t: number) => {spot: Vector3; turn: number};
	seatAt: (part: string | null, seat: Vec3, t: number) => {spot: Vector3; turn: number};
	part: (name: string) => Object3D | null;
	partNames: () => string[];
	aimAt: (t: number) => Vector3;
	face: Mesh | null;
	faces: Mesh[];
	headSpan: number | null;
	ownMouth: string | null;
	grounded: boolean;
	ownShadows: boolean;
	airborne: (t: number) => number;
	steps: (length: number) => {t: number; spot: Vector3}[];
	landings: () => number[];
	crossingsWithin: () => {parts: string; metres: number}[];
	depthOfPoints: (points: {part: string; spot: Vector3}[]) => {theirs: string; ours: string; metres: number};
	sunk: () => number;
	setTarget: (find: (target: Target, t: number) => Vector3) => void;
	mountOn: (mount: (t: number) => Matrix4) => void;
	worn: () => boolean;
	forget: () => void;
};

type Travel = {from: Vector3; to: Vector3; start: number; end: number; gait: string; before: number; distance: number};

const speedFor = (gait: string, legLength: number) => {
	const size = Math.sqrt(Math.max(0.05, legLength) / 0.6);
	if (gait === 'drive') return 6;
	if (gait === 'run') return 3.9 * clamp(size, 1, 4);
	if (gait === 'crawl') return 0.6 * clamp(size, 0.5, 4);
	return 1.35 * clamp(size, 0.6, 4);
};

const fileHeight = (file: BuildFile) => {
	if (!file.parts.length) return null;
	const low = Math.min(0, ...file.parts.map(({at, size}) => at[1] - size[1] / 2));
	const high = Math.max(...file.parts.map(({at, size}) => at[1] + size[1] / 2));
	return Math.max(0.02, high - low);
};

const meshesUnder = (object: Object3D) => {
	const out: Mesh[] = [];
	object.traverse((each) => {
		if ((each as Mesh).isMesh && !each.userData.flat) out.push(each as Mesh);
	});
	return out;
};

const OWN_MOUTH = /(^|[^a-z])(jaw|beak|snout|muzzle|mouth|tongue)([^a-z]|$)/i;
const MOUTH_BELOW_MIDDLE = 0.185;
const MOUTH_SLACK = 0.1;

const coversMouthOf = (plane: Mesh, object: Object3D) => {
	const {width, height} = (plane.geometry as PlaneGeometry).parameters;
	const toPlane = plane.matrixWorld.clone().invert();
	const box = new Box3();
	for (const mesh of meshesUnder(object)) {
		mesh.geometry.computeBoundingBox();
		box.union(mesh.geometry.boundingBox!.clone().applyMatrix4(toPlane.clone().multiply(mesh.matrixWorld)));
	}
	const slack = Math.min(width, height) * MOUTH_SLACK;
	const y = -height * MOUTH_BELOW_MIDDLE;
	return box.isEmpty() || (box.min.x <= slack && box.max.x >= -slack && box.min.y <= y + slack && box.max.y >= y - slack);
};

const secondMouth = (body: Body): string | null => {
	const drawn = body.faces.filter((plane) => plane.userData.faceParts.includes('mouth'));
	if (!drawn.length) return null;
	let found: string | null = null;
	body.group.traverse((object) => {
		if (found || object.userData.flat || !(OWN_MOUTH.test(object.name) || object.userData.kind === 'jaw')) return;
		if (!drawn.some((plane) => coversMouthOf(plane, object))) found = object.name;
	});
	return found;
};

export const buildRig = (file: BuildFile, plan: BuildPlan, seed: number): Rig => {
	const root = new Group();
	root.name = `build:${plan.name}`;
	const bodyGroup = new Group();
	root.add(bodyGroup);
	let scale = 1;
	const written = fileHeight(file);
	if (written && plan.height) scale = plan.height / written;
	const body = file.piece ? pieceBody(file.name, file.piece, seed) : partsBody(normalizeParts(file.parts), seed, scale);
	bodyGroup.add(body.group);
	if (file.piece && plan.height) {
		body.group.updateMatrixWorld(true);
		const natural = new Box3().setFromObject(body.group).getSize(new Vector3()).y;
		scale = plan.height / Math.max(0.02, natural);
	}
	const faceMesh = body.faces.find((plane) => plane.userData.faceParts.includes('eyes')) ?? body.faces[0] ?? null;
	const faceTextures = body.faces.map(() => new Map<string, Texture>());
	const setFace = (name: string) => {
		body.faces.forEach((plane, i) => {
			const material = plane.material as MeshStandardMaterial;
			let texture = faceTextures[i].get(name);
			if (!texture) {
				texture = faceTexture(FACE_AREA, plane.userData.faceStyle, name, plane.userData.faceParts);
				faceTextures[i].set(name, texture);
			}
			if (material.map === texture) return;
			const first = !material.map;
			material.map = texture;
			material.needsUpdate = first;
		});
	};
	setFace('smile');
	const grounded = file.ground !== false && body.grounded;
	const faceAt = (t: number) => plan.faces.findLast((entry) => t >= entry.t)?.face ?? 'smile';
	const words = plan.words ?? [];
	const shot = plan.shot ?? {name: '', length: 0};
	const word = (text: string, nth = 1) => words.filter((each) => each.text.toLowerCase().replace(/[^a-z0-9']/g, '') === text.toLowerCase().replace(/[^a-z0-9']/g, ''))[nth - 1]?.start ?? null;
	root.scale.setScalar(scale);
	root.updateMatrixWorld(true);
	const rest = new Box3().setFromObject(root);
	const ownMouth = secondMouth(body);
	const restLow = rest.min.y;
	const restSize = rest.getSize(new Vector3());
	const tall = restSize.y;
	const half = new Vector3(Math.max(restSize.x, restSize.z) / 2, restSize.y / 2, Math.max(restSize.x, restSize.z) / 2);
	const middle = (rest.min.y + rest.max.y) / 2;
	const restInverse = new Map<Object3D, Matrix4>();
	root.traverse((object) => restInverse.set(object, object.matrixWorld.clone().invert()));
	const restRoot = root.matrixWorld.clone();
	const legLength = body.legLength ? body.legLength * scale : tall * 0.3;
	const meshes = meshesUnder(root);
	const feetMeshes = body.feet.flatMap(meshesUnder);

	const lift = plan.at[1];
	const travels: Travel[] = [];
	const headings: {t: number; angle: number; length: number}[] = [{t: -1, angle: plan.facing * DEG, length: 0.01}];
	const airs: {t: number; from: number; to: number; length: number; kind: string}[] = [{t: -1, from: 0, to: 0, length: 0.01, kind: 'ground'}];
	const dips: {t: number; length: number; rising: boolean}[] = [];
	const hops: {t: number; length: number}[] = [];
	const shows: {t: number; move: BuildMove}[] = [];
	const looks: {t: number; target: Target | null}[] = [{t: -1, target: null}];
	let spot = new Vector3(plan.at[0], 0, plan.at[2]);
	let air = 0;
	let walked = 0;
	const addHeading = (t: number, angle: number, length: number) => headings.push({t, angle: nearestTurn(headings[headings.length - 1].angle, angle), length});
	for (const move of plan.moves) {
		const goes = TRAVELS.includes(move.move) || ((move.move === 'fly' || move.move === 'float') && move.to);
		if (goes) {
			const to = move.to ? new Vector3(move.to[0], 0, move.to[2]) : spot.clone();
			const distance = spot.distanceTo(to);
			const gait = move.move;
			const speed = move.speed ?? (gait === 'fly' ? Math.max(4, speedFor('run', legLength)) : gait === 'float' ? 1.4 : speedFor(gait, legLength));
			const length = move.length ?? Math.max(0.4, distance / speed);
			if (distance > 0.02) addHeading(move.t - 0.05, Math.atan2(to.x - spot.x, to.z - spot.z), Math.min(0.4, length * 0.4));
			travels.push({from: spot, to, start: move.t, end: move.t + length, gait, before: walked, distance});
			spot = to;
			walked += distance;
			if (move.facing !== undefined) addHeading(move.t + length - 0.1, move.facing * DEG, 0.4);
		} else if (move.facing !== undefined) addHeading(move.t, move.facing * DEG, move.length ?? 0.5);
		if (move.move === 'fly' || move.move === 'float') {
			const high = move.height ?? (move.move === 'fly' ? Math.max(2, tall) : Math.max(0.5, tall * 0.4));
			const length = move.length ?? Math.max(0.8, Math.abs(high - air) / 2.5);
			airs.push({t: move.t <= 0 ? -1 : move.t, from: move.t <= 0 ? high : air, to: high, length: move.t <= 0 ? 0.01 : length, kind: high > 0 ? move.move : 'ground'});
			air = high;
		}
		if (move.move === 'rise' || move.move === 'sink') dips.push({t: move.t, length: move.length ?? 2.5, rising: move.move === 'rise'});
		if (move.move === 'jump') hops.push({t: move.t, length: move.length ?? 0.7});
		if (move.move === 'look') looks.push({t: move.t <= 0 ? -1 : move.t, target: move.target ?? null});
		if (move.move === 'roar' || move.move === 'wave') shows.push({t: move.t, move});
	}
	const dipped = (t: number) => {
		if (!dips.length) return 0;
		let under = dips[0].rising ? 1 : 0;
		for (const dip of dips) {
			if (t < dip.t) break;
			const u = smooth((t - dip.t) / dip.length);
			under = dip.rising ? 1 - u : u;
		}
		return under;
	};
	const travelAt = (t: number) => {
		let place = new Vector3(plan.at[0], 0, plan.at[2]);
		let travelled = 0;
		let moving = 0;
		let gait = 'walk';
		for (const leg of travels) {
			if (t < leg.start) break;
			const span = Math.max(0.01, leg.end - leg.start);
			const u = ramped(clamp((t - leg.start) / span), Math.min(0.3, 0.2 / span));
			place = leg.from.clone().lerp(leg.to, u);
			travelled = leg.before + leg.distance * u;
			gait = leg.gait;
			moving = leg.distance > 0.02 && t <= leg.end ? clamp(Math.min((t - leg.start) / 0.2, (leg.end - t) / 0.2) + 0.15) : 0;
		}
		return {place, travelled, moving, gait};
	};
	const airAt = (t: number) => {
		let height = 0;
		let kind = 'ground';
		for (const entry of airs) {
			if (t < entry.t) break;
			height = entry.from + (entry.to - entry.from) * smooth((t - entry.t) / entry.length);
			kind = entry.kind;
		}
		return {height, kind};
	};
	const headingAt = (t: number) => {
		let angle = headings[0].angle;
		for (const heading of headings) if (t >= heading.t) angle += (heading.angle - angle) * smooth((t - heading.t) / Math.max(0.01, heading.length));
		return angle;
	};
	const hopAt = (t: number) =>
		hops.reduce((sum, {t: from, length}) => {
			const u = (t - from) / length;
			return u > 0 && u < 1 ? sum + 4 * u * (1 - u) * Math.max(0.25, legLength * 0.9) : sum;
		}, 0);
	const showing = (t: number, kind: string) =>
		shows.reduce((w, {t: from, move}) => {
			if (move.move !== kind) return w;
			const length = move.length ?? 1.4;
			const s = t - from;
			return s < 0 || s > length ? w : Math.max(w, smooth(s / 0.25) * smooth((length - s) / 0.35));
		}, 0);
	let findTarget: ((target: Target, t: number) => Vector3) | null = null;
	let mount: ((t: number) => Matrix4) | null = null;
	const box = new Box3();
	const lowestOf = (list: Mesh[]) => {
		let low = Infinity;
		for (const mesh of list) {
			box.setFromObject(mesh);
			low = Math.min(low, box.min.y);
		}
		return low;
	};
	let posedAt = Number.NaN;
	const pose = (t: number) => {
		if (t === posedAt) return;
		posedAt = t;
		const {place, travelled, moving, gait} = travelAt(t);
		const {height, kind} = airAt(t);
		const flying = mount ? 0 : clamp(height / 0.4);
		const heading = headingAt(t);
		const spec = GAIT[gait as keyof typeof GAIT] ?? GAIT.walk;
		const phase = travelled / Math.max(0.2, legLength * spec.stride);
		const breath = Math.sin((t * TAU) / 2.6 + seed);
		const roar = showing(t, 'roar');
		root.position.set(place.x, 0, place.z);
		root.rotation.set(0, heading, 0);
		root.scale.setScalar(scale);
		bodyGroup.rotation.set(0, 0, 0);
		bodyGroup.scale.set(1, 1 + 0.012 * breath, 1);
		const bounce = gait === 'run' && body.legCount >= 4 ? 0.12 * moving * Math.sin(TAU * phase) : 0;
		const climb = (airAt(t + 0.1).height - airAt(t - 0.1).height) / 0.2;
		const turning = (headingAt(t + 0.1) - headingAt(t - 0.1)) / 0.2;
		const banked = kind === 'fly' ? flying * clamp(turning * 0.35, -0.6, 0.6) : 0;
		bodyGroup.rotation.x = bounce - roar * 0.18 + flying * (kind === 'fly' ? 0.08 - clamp(climb * 0.12, -0.45, 0.45) : 0);
		bodyGroup.rotation.z = (body.legCount === 2 ? 0.05 : 0.015) * moving * Math.sin(TAU * phase) + (kind === 'float' ? 0.05 * Math.sin(t * 1.3) : 0) - banked;
		if (mount) {
			const position = new Vector3();
			const turned = new Quaternion();
			mount(t).decompose(position, turned, new Vector3());
			root.quaternion.copy(turned);
			root.position.copy(position).add(new Vector3(...plan.at).applyQuaternion(turned));
			root.rotateY(plan.facing * DEG);
		}
		root.updateMatrixWorld(true);
		const look = looks.findLast((entry) => t >= entry.t)?.target ?? null;
		const target = look && findTarget ? bodyGroup.worldToLocal(findTarget(look, t).clone()) : null;
		const raised = mount ? root.position.y : lift + height + hopAt(t) - dipped(t) * (tall + 0.3);
		const at: Vec3 = [root.position.x, raised, root.position.z];
		body.animate({t, moving, travelled, phase, gait, flying, air: height, kind, roar, wave: showing(t, 'wave'), breath, look: target, face: faceAt(t), shot, words, word, moves: plan.moves, at, scale});
		root.updateMatrixWorld(true);
		if (mount) return;
		const planted = grounded ? lowestOf(feetMeshes.length ? feetMeshes : meshes) : 0;
		const footY = grounded ? planted * (1 - flying) + restLow * flying : 0;
		root.position.y = lift - footY + height + hopAt(t) - dipped(t) * (tall + 0.3) + (kind === 'float' ? 0.06 * tall * Math.sin(t * 1.4) : 0);
		root.updateMatrixWorld(true);
	};
	const placeAt = (t: number) => {
		pose(t);
		const ahead = new Vector3(0, 0, 1).applyQuaternion(root.quaternion);
		return {spot: root.position.clone(), turn: mount ? Math.atan2(ahead.x, ahead.z) : headingAt(t)};
	};
	const partNamed = (name: string) => {
		let found: Object3D | null = null;
		bodyGroup.traverse((object) => {
			if (!found && object.name === name && !object.userData.flat) found = object;
		});
		return found as Object3D | null;
	};
	const partNames = () => {
		const out = new Set<string>();
		bodyGroup.traverse((object) => {
			if (object.name && !object.userData.flat) out.add(object.name);
		});
		return [...out];
	};
	const seatAt = (name: string | null, seat: Vec3, t: number) => {
		pose(t);
		const holder = (name ? partNamed(name) : null) ?? bodyGroup;
		const local = new Vector3(...seat).applyMatrix4(restRoot).applyMatrix4(restInverse.get(holder) ?? new Matrix4());
		if (holder === bodyGroup) return {spot: holder.localToWorld(local), turn: placeAt(t).turn};
		const ahead = new Vector3(0, 0, 1).transformDirection(restRoot).transformDirection(restInverse.get(holder) ?? new Matrix4()).transformDirection(holder.matrixWorld);
		return {spot: holder.localToWorld(local), turn: Math.atan2(ahead.x, ahead.z)};
	};
	const aimAt = (t: number) => {
		pose(t);
		if (faceMesh) return faceMesh.getWorldPosition(new Vector3());
		if (body.head) return body.head.getWorldPosition(new Vector3());
		return root.position.clone().setY(root.position.y + middle);
	};
	const airborne = (t: number) => (mount ? 1 : clamp(airAt(t).height / 0.3) || (hopAt(t) > 0.05 ? 1 : 0) || (dipped(t) > 0.02 ? 1 : 0));
	const steps = (length: number) => {
		const out: {t: number; spot: Vector3}[] = [];
		if (!body.legCount || mount) return out;
		const beats = body.legCount === 2 ? 2 : 4;
		let before: number | null = null;
		for (let t = 0; t < length; t += 1 / 120) {
			const {travelled, moving, gait, place} = travelAt(t);
			if (moving < 0.3 || airAt(t).height > 0.2 || gait === 'drive') {
				before = null;
				continue;
			}
			const spec = GAIT[gait as keyof typeof GAIT] ?? GAIT.walk;
			const beat = Math.floor((travelled / Math.max(0.2, legLength * spec.stride)) * beats);
			if (before !== null && beat > before && (!out.length || t - out[out.length - 1].t > 0.11)) out.push({t: Math.round(t * 1000) / 1000, spot: place.clone()});
			before = beat;
		}
		return out;
	};
	const landings = () => [...hops.map(({t, length}) => t + length), ...airs.filter(({to, t}, i) => i > 0 && to === 0 && t > 0).map(({t, length}) => t + length)];
	const sized = meshes.map((mesh) => {
		mesh.geometry.computeBoundingBox();
		const bounds = mesh.geometry.boundingBox!;
		const size = bounds.getSize(new Vector3());
		return {name: mesh.name || 'part', mesh, middle: bounds.getCenter(new Vector3()), half: size.clone().multiplyScalar(0.5), volume: size.x * size.y * size.z};
	});
	const checked = [...sized].sort((a, b) => b.volume - a.volume).slice(0, 40);
	const joined = (a: Mesh, b: Mesh) => a.parent === b.parent || a.parent === b.parent?.parent || b.parent === a.parent?.parent;
	const GRID = [-1, -0.5, 0, 0.5, 1].flatMap((x) => [-1, -0.5, 0, 0.5, 1].flatMap((y) => [-1, -0.5, 0, 0.5, 1].map((z) => new Vector3(x, y, z))));
	const point = new Vector3();
	const unitOf = (mesh: Mesh) => new Vector3().setFromMatrixScale(mesh.matrixWorld).x;
	const sunkInto = (a: (typeof sized)[number], b: (typeof sized)[number]) => {
		const into = new Matrix4().copy(b.mesh.matrixWorld).invert().multiply(a.mesh.matrixWorld);
		let deepest = 0;
		for (const unit of GRID) {
			point.copy(unit).multiply(a.half).add(a.middle).applyMatrix4(into).sub(b.middle);
			deepest = Math.max(deepest, Math.min(b.half.x - Math.abs(point.x), b.half.y - Math.abs(point.y), b.half.z - Math.abs(point.z)));
		}
		return deepest * unitOf(b.mesh);
	};
	const pairs = checked.flatMap((a, i) => checked.slice(i + 1).filter((b) => !joined(a.mesh, b.mesh)).map((b) => ({a, b, rest: 0})));
	const depthOf = ({a, b}: (typeof pairs)[number]) => Math.max(sunkInto(a, b), sunkInto(b, a));
	pose(-1);
	for (const pair of pairs) pair.rest = depthOf(pair);
	posedAt = Number.NaN;
	const crossingsWithin = () => pairs.map((pair) => ({parts: `${pair.a.name} and ${pair.b.name}`, metres: Math.max(0, depthOf(pair) - pair.rest)})).filter(({metres}) => metres > 0.01);
	const depthOfPoints = (points: {part: string; spot: Vector3}[]) => {
		const inverse = checked.filter(({mesh}) => mesh.visible).map((b) => ({b, into: new Matrix4().copy(b.mesh.matrixWorld).invert(), unit: unitOf(b.mesh)}));
		let worst = {theirs: '', ours: '', metres: 0};
		for (const {part, spot: seen} of points) {
			for (const {b, into, unit} of inverse) {
				point.copy(seen).applyMatrix4(into).sub(b.middle);
				const deep = Math.min(b.half.x - Math.abs(point.x), b.half.y - Math.abs(point.y), b.half.z - Math.abs(point.z)) * unit;
				if (deep > worst.metres) worst = {theirs: part, ours: b.name, metres: deep};
			}
		}
		return worst;
	};
	const footSet = new Set(feetMeshes);
	const sunk = () => {
		if (!grounded) return 0;
		const others = meshes.filter((mesh) => !footSet.has(mesh) && !(mesh.material as MeshStandardMaterial).emissiveIntensity);
		if (!others.length || !feetMeshes.length) return 0;
		return Math.max(0, lift - lowestOf(others));
	};
	return {
		name: plan.name,
		root,
		scale,
		tall,
		half,
		middle,
		pose: (t: number) => {
			pose(t);
			setFace(faceAt(t));
		},
		placeAt,
		seatAt,
		part: partNamed,
		partNames,
		aimAt,
		face: faceMesh,
		faces: body.faces,
		ownMouth,
		headSpan: (() => {
			const holder = faceMesh?.parent ?? body.head;
			if (!holder) return null;
			const size = drawnBox(holder).getSize(new Vector3());
			return size.y > 0 ? Math.max(size.y, (size.x * 16) / 9) : null;
		})(),
		grounded,
		ownShadows: file.shadow === false || body.ownShadows,
		airborne,
		steps,
		landings,
		crossingsWithin,
		depthOfPoints,
		sunk,
		setTarget: (find) => {
			findTarget = find;
		},
		mountOn: (fixed) => {
			mount = fixed;
			posedAt = Number.NaN;
		},
		worn: () => mount !== null,
		forget: () => {
			posedAt = Number.NaN;
		},
	};
};

export const mouthFault = ({name, ownMouth}: Pick<Rig, 'name' | 'ownMouth'>) => (ownMouth ? `${name} has two mouths: the kit's drawn one, and its own "${ownMouth}". Leave "mouth" out of "draw" in its face.` : null);

export const drawnBox = (root: Object3D) => {
	const box = new Box3();
	const part = new Box3();
	root.updateMatrixWorld(true);
	root.traverseVisible((object) => {
		const mesh = object as Mesh;
		if (!mesh.isMesh) return;
		if (!mesh.geometry.boundingBox) mesh.geometry.computeBoundingBox();
		box.union(part.copy(mesh.geometry.boundingBox!).applyMatrix4(mesh.matrixWorld));
	});
	return box;
};

export const isSeenThrough = (object: Object3D) => {
	for (let at: Object3D | null = object; at; at = at.parent) if (at.userData.seeThrough) return true;
	const {material} = object as Mesh;
	return Boolean(material) && [material].flat().some((each) => each.transparent && each.opacity < 0.95);
};

export const isPartOfRig = (object: Object3D, rig: Rig) => {
	for (let at: Object3D | null = object; at; at = at.parent) if (at === rig.root) return true;
	return false;
};
