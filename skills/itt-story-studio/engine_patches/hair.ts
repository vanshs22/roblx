import {BufferGeometry, Color, Float32BufferAttribute, Group, IcosahedronGeometry, Matrix4, Mesh, MeshPhysicalMaterial, MeshStandardMaterial, Quaternion, TorusGeometry, Vector3} from 'three';
import {mergeGeometries} from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import {type HeadShape, headGeometry, solid} from './body';
import {seeded} from './pen';

type Spot = [angle: number, reach: number, out: number];
type Lock = {path: Spot[]; width: number; thick?: number; blunt?: number; shade?: number; skew?: number; spike?: boolean};
type Hairline = (x: number, z: number) => number;
type Curl = {at: Spot; size: number};
type Style = {hairline: Hairline; grow?: number; locks: Lock[]; curls?: Curl[]; bands?: {at: Spot; size: number}[]; roughness?: number};

const DEG = Math.PI / 180;
const SEGMENTS = 14;

const scalp = (shape: HeadShape) => {
	const exponent = shape.square ?? 3.1;
	const a = shape.w / 2;
	const b = shape.d / 2;
	const flat = a - shape.r;
	const arc = (shape.r * Math.PI) / 2;
	return ([angle, reach, out]: Spot) => {
		const s = Math.sin(angle * DEG);
		const c = Math.cos(angle * DEG);
		const ex = Math.sign(s) * Math.abs(s) ** (2 / exponent);
		const ez = Math.sign(c) * Math.abs(c) ** (2 / exponent);
		const side = new Vector3(Math.sign(ex) * (Math.abs(ex) ** (exponent - 1) / a), 0, Math.sign(ez) * (Math.abs(ez) ** (exponent - 1) / b)).normalize();
		let scale = Math.max(0, reach) / a;
		let y = shape.h;
		let tilt = 0;
		if (reach > flat && reach <= flat + arc) {
			tilt = (reach - flat) / shape.r;
			scale = (flat + shape.r * Math.sin(tilt)) / a;
			y = shape.h - shape.r * (1 - Math.cos(tilt));
		} else if (reach > flat + arc) {
			tilt = Math.PI / 2;
			scale = 1;
			y = shape.h - shape.r - (reach - flat - arc);
		}
		const normal = side.multiplyScalar(Math.sin(tilt)).add(new Vector3(0, Math.cos(tilt), 0)).normalize();
		const point = new Vector3(ex * a * scale, y, ez * b * scale).addScaledVector(normal, out);
		return {point, normal};
	};
};

const along = (path: Spot[], u: number): Spot => {
	const at = u * (path.length - 1);
	const i = Math.min(path.length - 2, Math.floor(at));
	const t = at - i;
	const p0 = path[Math.max(0, i - 1)];
	const p1 = path[i];
	const p2 = path[i + 1];
	const p3 = path[Math.min(path.length - 1, i + 2)];
	return [0, 1, 2].map((k) => 0.5 * (2 * p1[k] + (p2[k] - p0[k]) * t + (2 * p0[k] - 5 * p1[k] + 4 * p2[k] - p3[k]) * t * t + (3 * p1[k] - p0[k] - 3 * p2[k] + p3[k]) * t * t * t)) as Spot;
};

const traced = (surface: ReturnType<typeof scalp>, lock: Lock) => {
	if (!lock.spike) return (u: number) => surface(along(lock.path, u));
	const root = surface(lock.path[0]);
	const tip = surface(lock.path[lock.path.length - 1]);
	return (u: number) => ({
		point: root.point.clone().lerp(tip.point, u).addScaledVector(root.normal, 0.2 * u * (1 - u)),
		normal: root.normal.clone().lerp(tip.normal, 0.35).normalize(),
	});
};

const lockWidth = (u: number, blunt: number) => {
	if (u < 0.3) return 0.4 + 0.6 * Math.sin((u / 0.3) * (Math.PI / 2));
	const t = (u - 0.3) / 0.7;
	return blunt + (1 - blunt) * (1 - t ** 1.5);
};

const lockGeometry = (surface: ReturnType<typeof scalp>, lock: Lock, base: Color, shade: number, raised: number) => {
	const thick = lock.thick ?? 0.11;
	const blunt = lock.blunt ?? 0;
	const skew = lock.skew ?? 0.12;
	const trace = traced(surface, lock);
	const rings: Vector3[][] = [];
	for (let j = 0; j <= SEGMENTS; j++) {
		const u = j / SEGMENTS;
		const {point, normal} = trace(u);
		point.addScaledVector(normal, raised - 0.1 * Math.max(0, 1 - u / 0.2) ** 2);
		const ahead = trace(Math.min(1, u + 0.03)).point.sub(trace(Math.max(0, u - 0.03)).point).normalize();
		const up = normal.addScaledVector(ahead, -normal.dot(ahead)).normalize();
		const across = new Vector3().crossVectors(ahead, up).normalize();
		const w = (lock.width / 2) * Math.max(0.004, lockWidth(u, blunt));
		const h = thick * Math.max(0.03, lockWidth(u, blunt * 0.8));
		const to = (x: number, y: number) => point.clone().addScaledVector(across, x).addScaledVector(up, y);
		rings.push([to(-w, -h * 0.15), to(-w * 0.42, h * 0.72), to(w * skew, h), to(w * 0.62, h * 0.6), to(w, -h * 0.15), to(0, -h * 0.55)]);
	}
	const positions: number[] = [];
	const colours: number[] = [];
	const indices: number[] = [];
	const count = rings[0].length;
	for (let k = 0; k < count; k++) {
		const first = positions.length / 3;
		for (let j = 0; j <= SEGMENTS; j++) {
			const u = j / SEGMENTS;
			const tone = shade * (0.74 + 0.34 * Math.sin(Math.min(1, u * 1.35) * Math.PI * 0.5));
			for (const p of [rings[j][k], rings[j][(k + 1) % count]]) {
				positions.push(p.x, p.y, p.z);
				colours.push(base.r * tone, base.g * tone, base.b * tone);
			}
		}
		for (let j = 0; j < SEGMENTS; j++) {
			const a = first + j * 2;
			indices.push(a, a + 1, a + 2, a + 1, a + 3, a + 2);
		}
	}
	if (blunt > 0) {
		const first = positions.length / 3;
		for (const p of rings[SEGMENTS]) {
			positions.push(p.x, p.y, p.z);
			colours.push(base.r * shade, base.g * shade, base.b * shade);
		}
		for (let k = 1; k < count - 1; k++) indices.push(first, first + k, first + k + 1);
	}
	const geometry = new BufferGeometry();
	geometry.setAttribute('position', new Float32BufferAttribute(positions, 3));
	geometry.setAttribute('color', new Float32BufferAttribute(colours, 3));
	geometry.setIndex(indices);
	geometry.computeVertexNormals();
	return geometry;
};

const capGeometry = (shape: HeadShape, grow: number, hairline: Hairline) => {
	const geometry = headGeometry({...shape, w: shape.w + grow * 2, h: shape.h + grow * 2, d: shape.d + grow * 2, r: shape.r + grow});
	const position = geometry.attributes.position;
	for (let i = 0; i < position.count; i++) {
		const x = position.getX(i);
		const z = position.getZ(i);
		const line = hairline(x / (shape.w / 2), z / (shape.d / 2)) - shape.h / 2;
		const below = line - position.getY(i);
		if (below <= 0) continue;
		const squeeze = 1 - (grow * 1.3 * Math.min(1, below / 0.06)) / (shape.w / 2);
		position.setXYZ(i, x * squeeze, line, z * squeeze);
	}
	geometry.computeVertexNormals();
	return geometry;
};

const trimmed =
	(front: number, side: number, back: number): Hairline =>
	(x, z) => {
		const f = Math.max(0, z) ** 2.2;
		const b = Math.max(0, -z) ** 2;
		return side + (front - side) * f + (back - side) * b - (Math.abs(x) > 0.82 && z > 0.3 ? 0.1 : 0);
	};

const spread = (from: number, to: number, count: number) => Array.from({length: count}, (_, i) => from + ((to - from) * i) / Math.max(1, count - 1));

type Roll = () => number;
const near = (roll: Roll, amount: number) => (roll() - 0.5) * 2 * amount;

const nape = (roll: Roll, to = 1.62, width = 0.46): Lock[] => [
	...spread(110, 250, 7).map((angle): Lock => ({path: [[angle, 0.2, 0.03], [angle, 0.85, 0.09], [angle + near(roll, 4), to + near(roll, 0.06), 0.1]], width, thick: 0.1, blunt: 0.06})),
	...spread(125, 235, 5).map((angle): Lock => ({path: [[angle, 0.15, 0.06], [angle, 0.75, 0.15], [angle + near(roll, 6), to - 0.28, 0.17]], width, thick: 0.11})),
];

const temples = (roll: Roll, to = 1.22, flare = 0.1): Lock[] =>
	[-1, 1].flatMap((side) =>
		[72, 90, 106].map((angle): Lock => ({path: [[side * angle, 0.2, 0.04], [side * angle, 0.8, 0.09], [side * (angle + 4), to + near(roll, 0.08), flare]], width: 0.42, thick: 0.1, blunt: 0.04})),
	);

const STYLES: Record<string, (roll: Roll) => Style> = {
	spiky: (roll) => ({
		hairline: trimmed(1.12, 0.78, 0.34),
		locks: [
			...nape(roll, 1.5, 0.5),
			...[-1, 1].flatMap((side) => [
				{path: [[side * 78, 0.3, 0.04], [side * 88, 0.9, 0.12], [side * 92, 1.42, 0.16]], width: 0.5, thick: 0.13} as Lock,
				{path: [[side * 100, 0.3, 0.06], [side * 112, 0.86, 0.2], [side * 120, 1.3, 0.44]], width: 0.52, thick: 0.15} as Lock,
				{path: [[side * 62, 0.3, 0.06], [side * 76, 0.78, 0.2], [side * 84, 1.08, 0.46]], width: 0.5, thick: 0.15} as Lock,
			]),
			...[-58, -40, -23, -6, 11, 29, 48].map((angle, i): Lock => ({path: [[angle * 0.35 + 22, 0.16, 0.08], [angle * 0.72 + 12, 0.56, 0.18], [angle, 0.9 + [0.02, 0.07, 0, 0.08, 0.03, 0.06, 0][i], 0.1]], width: 0.42, thick: 0.13, blunt: 0.1, skew: 0.2})),
			...[[-88, 0.74, 0.6], [-56, 0.66, 0.5], [44, 0.68, 0.5], [82, 0.76, 0.62], [116, 0.7, 0.56], [-124, 0.7, 0.58]].map(([angle, reach, out]): Lock => ({spike: true, path: [[angle * 0.8, 0.22, 0.02], [angle + near(roll, 5), reach, out]], width: 0.62, thick: 0.2, skew: 0.24})),
			...[[-62, 0.5, 0.66], [70, 0.46, 0.7], [152, 0.5, 0.64], [-160, 0.56, 0.6], [20, 0.16, 0.6]].map(([angle, reach, out]): Lock => ({spike: true, path: [[angle, 0.06, 0], [angle, reach, out]], width: 0.56, thick: 0.22, skew: 0.24})),
		],
	}),
	swept: (roll) => ({
		hairline: trimmed(1.14, 0.8, 0.34),
		locks: [
			...nape(roll),
			...temples(roll, 1.18, 0.07),
			...spread(0, 1, 8).map((u): Lock => ({path: [[52 - u * 18, 0.24 + u * 0.2, 0.06], [8 - u * 12, 0.42 + u * 0.3, 0.2 - u * 0.04], [-44 - u * 6, 0.66 + u * 0.36, 0.2], [-74 + near(roll, 3), 0.86 + u * 0.36, 0.16 + (1 - u) * 0.08]], width: 0.36, thick: 0.13})),
			...spread(0, 1, 5).map((u): Lock => ({path: [[60, 0.2 + u * 0.3, 0.05], [84, 0.5 + u * 0.2, 0.12], [98 + near(roll, 4), 0.9 + u * 0.18, 0.09]], width: 0.34, thick: 0.1})),
			...spread(-160, -80, 5).map((angle): Lock => ({path: [[60, 0.16, 0.08], [angle + 30, 0.34, 0.2], [angle, 0.86, 0.2]], width: 0.4, thick: 0.13})),
			...[34, 14, -8].map((angle, i): Lock => ({path: [[angle + 18, 0.5, 0.06], [angle, 0.52, 0.28], [angle - 38, 0.6, 0.44 - i * 0.05]], width: 0.34, thick: 0.13})),
		],
	}),
	mop: (roll) => ({
		hairline: trimmed(1.05, 0.62, 0.28),
		locks: [
			...nape(roll, 1.7, 0.5),
			...spread(-176, 176, 17).map((angle, i): Lock => {
				const front = Math.max(0, Math.cos(angle * DEG));
				return {path: [[angle + 26, 0.1, 0.1], [angle + 14, 0.6, 0.18], [angle, 1.34 - front * 0.38 + (i % 2) * 0.05, 0.13]], width: 0.44, thick: 0.14, blunt: 0.12};
			}),
			...spread(-170, 150, 9).map((angle): Lock => ({path: [[angle + 40, 0.02, 0.14], [angle + 20, 0.46, 0.25], [angle + near(roll, 5), 0.98, 0.24]], width: 0.46, thick: 0.15, blunt: 0.04})),
			{path: [[200, 0.14, 0.12], [40, 0.05, 0.3], [10, 0.34, 0.4]], width: 0.2, thick: 0.1},
		],
	}),
	long: (roll) => ({
		hairline: trimmed(1.32, 0.5, 0.1),
		locks: [
			...spread(128, 232, 8).map((angle, i): Lock => ({path: [[angle, 0.14, 0.05], [angle, 0.8, 0.14], [angle, 1.6, 0.15], [angle + near(roll, 2), 2.75 + (i % 2) * 0.12, 0.2]], width: 0.4, thick: 0.13, blunt: 0.2})),
			...[-1, 1].flatMap((side) => [70, 86, 102, 118].map((angle, i): Lock => ({path: [[side * 8, 0.08, 0.08], [side * angle, 0.7, 0.14], [side * (angle + 2), 1.3, 0.15], [side * (angle + 4), 1.84, 0.1 + (i % 2) * 0.03]], width: 0.38, thick: 0.13, blunt: 0.14}))),
			...[-1, 1].flatMap((side) => [0, 1, 2].map((k): Lock => ({path: [[side * 14, 0.04, 0.08], [side * (24 + k * 17), 0.46 + k * 0.05, 0.17 - k * 0.012], [side * (60 + k * 10), 1.0 + k * 0.05, 0.12]], width: 0.42, thick: 0.13}))),
		],
	}),
	// long and layered, the front swept across one eye
	curtain: (roll) => ({
		hairline: trimmed(1.32, 0.5, 0.1),
		locks: [
			...spread(128, 232, 9).map((angle, i): Lock => ({path: [[angle, 0.14, 0.05], [angle, 0.8, 0.2], [angle, 1.5, 0.18], [angle + near(roll, 6), 2.3 + (i % 3) * 0.2, 0.34]], width: 0.4, thick: 0.14})),
			...[-1, 1].flatMap((side) => [66, 86, 108].map((angle, i): Lock => ({path: [[side * 10, 0.06, 0.1], [side * angle, 0.66, 0.2], [side * (angle + 4), 1.2, 0.17], [side * (angle + near(roll, 6)), 1.7 + i * 0.16, 0.3]], width: 0.36, thick: 0.14}))),
			...spread(-52, 52, 9).map((angle, i): Lock => ({path: [[angle * 0.3, 0.02, 0.18], [angle * 0.8, 0.26, 0.3], [angle + near(roll, 8), 0.56 + (i % 3) * 0.1, 0.14]], width: 0.34, thick: 0.12})),
			...spread(-180, 150, 12).map((angle): Lock => ({path: [[angle, 0.02, 0.2], [angle + 16, 0.4, 0.34], [angle + 26, 0.9, 0.24]], width: 0.44, thick: 0.16})),
			...[0, 1, 2, 3].map((k): Lock => ({path: [[-24 + k * 6, 0.02, 0.12], [2 + k * 9, 0.34 + k * 0.03, 0.28], [22 + k * 9, 0.78 + k * 0.06, 0.2], [34 + k * 11, 1.32 + k * 0.1, 0.16]], width: 0.32, thick: 0.1})),
			...[0, 1, 2].map((k): Lock => ({path: [[-30 - k * 8, 0.04, 0.12], [-36 - k * 12, 0.45, 0.26], [-54 - k * 10, 1.0, 0.2], [-60 - k * 10, 1.6 + k * 0.14, 0.24]], width: 0.3, thick: 0.1})),
			...spread(-60, 60, 6).map((angle): Lock => ({path: [[180, 0.1, 0.1], [angle + 100, 0.02, 0.36], [angle + 40, 0.14, 0.3], [angle, 0.34, 0.14]], width: 0.4, thick: 0.14})),
		],
	}),
	ponytail: (roll) => ({
		hairline: trimmed(1.16, 0.66, 0.42),
		locks: [
			...spread(-50, 50, 7).map((angle, i): Lock => ({path: [[angle * 0.6, 0.12, 0.05], [angle * 0.9, 0.56, 0.14], [angle, 0.9 + (i % 2) * 0.06, 0.09]], width: 0.36, thick: 0.11, blunt: 0.16})),
			...[-108, -94, -80, -66, 66, 80, 94, 108].map((angle): Lock => ({path: [[angle, 0.84 + 0.4 * Math.abs(Math.sin(angle * DEG)), 0.03], [angle * 1.1, 0.6, 0.1], [angle * 1.35, 0.5, 0.11], [angle < 0 ? -176 : 176, 0.78, 0.12]], width: 0.38, thick: 0.08, blunt: 0.3})),
			...spread(150, 210, 4).map((angle): Lock => ({path: [[angle, 1.5, 0.03], [angle, 1.15, 0.08], [180, 0.82, 0.1]], width: 0.36, thick: 0.08, blunt: 0.4})),
			...spread(-24, 24, 5).map((lean, i): Lock => ({path: [[180, 0.8, 0.12], [180 + lean * 0.4, 0.72, 0.5], [180 + lean, 1.3, 0.62], [180 + lean * 1.1 + near(roll, 3), 2.2 + (i % 2) * 0.2, 0.36]], width: 0.4, thick: 0.17})),
			{path: [[20, 0.62, 0.06], [34, 0.8, 0.13], [52, 1.16, 0.08]], width: 0.18, thick: 0.07},
			{path: [[-20, 0.62, 0.06], [-34, 0.8, 0.13], [-52, 1.1, 0.08]], width: 0.18, thick: 0.07},
		],
		bands: [{at: [180, 0.8, 0.2], size: 0.17}],
	}),
	pigtails: (roll) => ({
		hairline: trimmed(1.1, 0.66, 0.36),
		locks: [
			...nape(roll, 1.5),
			...spread(-50, 50, 7).map((angle, i): Lock => ({path: [[angle * 0.6, 0.12, 0.05], [angle * 0.9, 0.6, 0.13], [angle, 0.92 + (i % 2) * 0.05, 0.08]], width: 0.34, thick: 0.1, blunt: 0.2})),
			...[-1, 1].flatMap((side) => [66, 84, 102].map((angle): Lock => ({path: [[side * angle * 0.7, 0.12, 0.05], [side * angle, 0.6, 0.1], [side * 96, 0.98, 0.1]], width: 0.4, thick: 0.09, blunt: 0.4}))),
			...[-1, 1].flatMap((side) => spread(-16, 16, 4).map((lean, i): Lock => ({path: [[side * 96, 0.95, 0.1], [side * (96 + lean * 0.4), 0.9, 0.42], [side * (96 + lean), 1.35, 0.5], [side * (96 + lean) + near(roll, 3), 1.9 + (i % 2) * 0.16, 0.36]], width: 0.36, thick: 0.16}))),
		],
		bands: [
			{at: [96, 0.95, 0.2], size: 0.14},
			{at: [-96, 0.95, 0.2], size: 0.14},
		],
	}),
	bun: (roll) => ({
		hairline: trimmed(1.16, 0.66, 0.42),
		locks: [
			...spread(-176, 176, 19).map((angle): Lock => ({path: [[angle, 0.85 + 0.34 * (1 - Math.cos(angle * DEG)), 0.03], [angle, 0.72, 0.09], [angle, 0.3, 0.1]], width: 0.38, thick: 0.08, blunt: 0.3})),
			...spread(0, 300, 6).map((turn): Lock => ({path: [[turn, 0.16, 0.1], [turn + 40, 0.32, 0.3], [turn + 90, 0.22, 0.5], [turn + 150, 0.04, 0.56]], width: 0.4, thick: 0.14})),
			{path: [[24, 0.7, 0.05], [36, 0.86, 0.12], [50 + near(roll, 2), 1.2, 0.07]], width: 0.16, thick: 0.07},
		],
		bands: [{at: [0, 0.02, 0.12], size: 0.26}],
	}),
	curls: (roll) => ({
		hairline: trimmed(1.08, 0.7, 0.4),
		locks: [],
		curls: [
			...spread(-176, 176, 15).map((angle): Curl => ({at: [angle, 0.78 + 0.22 * (1 - Math.cos(angle * DEG)), 0.06], size: 0.19 + roll() * 0.04})),
			...spread(70, 290, 9).map((angle): Curl => ({at: [angle, 1.32, 0.05], size: 0.17 + roll() * 0.03})),
			...spread(-168, 168, 12).map((angle): Curl => ({at: [angle, 0.6, 0.12], size: 0.23 + roll() * 0.05})),
			...spread(0, 300, 6).map((angle): Curl => ({at: [angle, 0.26, 0.15], size: 0.25 + roll() * 0.04})),
			{at: [0, 0, 0.18], size: 0.26},
		],
	}),
	afro: (roll) => ({
		hairline: trimmed(1.14, 0.66, 0.38),
		locks: [],
		curls: [0.08, 0.36, 0.6, 0.82, 1.06, 1.3].flatMap((reach, row) => {
			const open = reach > 0.95 ? 66 : 0;
			const around = [4, 10, 15, 18, 14, 12][row];
			return spread(open || 10 * row, open ? 360 - open : 350 - 350 / around + 10 * row, around).map((angle): Curl => {
				const front = Math.max(0, Math.cos(angle * DEG));
				return {at: [angle, reach - (row === 3 ? front * 0.12 : 0), 0.24 - Math.max(0, reach - 0.8) * 0.24 - (row === 3 ? front * 0.1 : 0)], size: 0.18 + roll() * 0.05};
			});
		}),
	}),
	buzz: () => ({hairline: trimmed(1.24, 0.78, 0.4), grow: 0.035, locks: [], roughness: 0.95}),
};

export const HAIR_STYLES = [...Object.keys(STYLES), 'bald'];

export type Cover = {from: number; wide: number; high: number};

const tuckUnder = (geometry: BufferGeometry, cover: Cover) => {
	const position = geometry.attributes.position;
	for (let i = 0; i < position.count; i++) {
		const x = position.getX(i);
		const y = position.getY(i);
		const z = position.getZ(i);
		const above = Math.max(0, y - cover.from);
		const near = Math.min(1, Math.max(0, (y - cover.from + 0.22) / 0.22));
		if (near <= 0) continue;
		const length = Math.hypot(x / cover.wide, above / cover.high, z / (cover.wide * 0.96));
		if (length <= 1) continue;
		const k = 1 + (1 / length - 1) * near;
		position.setXYZ(i, x * k, y - above * (1 - k), z * k);
	}
	return geometry;
};

const hashOf = (text: string) => [...text].reduce((sum, letter) => (sum * 31 + letter.charCodeAt(0)) >>> 0, 7);

export const buildHair = (shape: HeadShape, name: string, colour: string, bandColour = '#e2483d', cover: Cover | null = null) => {
	const tucked = (geometry: BufferGeometry) => (cover ? tuckUnder(geometry, cover) : geometry);
	const group = new Group();
	if (name === 'bald') return group;
	const make = STYLES[name];
	if (!make) throw new Error(`No hair style called ${name}. Choose from ${HAIR_STYLES.join(', ')}.`);
	const roll = seeded(hashOf(name));
	const style = make(roll);
	const base = new Color(colour);
	const surface = scalp(shape);
	const cap = solid(capGeometry(shape, style.grow ?? 0.022, style.hairline), new MeshStandardMaterial({color: base.clone().multiplyScalar(0.78), roughness: style.roughness ?? 0.7}));
	cap.position.y = shape.h / 2;
	group.add(cap);
	const pieces = style.locks.map((lock, i) => lockGeometry(surface, lock, base, lock.shade ?? 0.94 + roll() * 0.22, ((i * 7) % 5) * 0.011));
	// strand layer: thin satellite locks beside each main lock, jittered and shaded apart, so hair reads as many strands not a few slabs
	style.locks.forEach((lock, i) => {
		if (lock.spike) return;
		for (const k of [-1, 1]) {
			const jitter = (k * (2.5 + roll() * 3.5)) * (i % 2 ? 1 : -1);
			const path = lock.path.map(([ang, reach, out], j) => [ang + jitter * (0.6 + j * 0.25), reach * (1 + (roll() - 0.5) * 0.05), out + 0.012 + roll() * 0.012] as Spot);
			pieces.push(lockGeometry(surface, {...lock, path, width: lock.width * (0.38 + roll() * 0.14), thick: (lock.thick ?? 0.06) * 0.7}, base, 0.8 + roll() * 0.5, ((i * 5 + k) % 5) * 0.009));
		}
	});
	if (pieces.length) {
		const locks = solid(tucked(mergeGeometries(pieces, false)!), new MeshPhysicalMaterial({vertexColors: true, roughness: 0.62, clearcoat: 0.12, clearcoatRoughness: 0.5, sheen: 0.5, sheenRoughness: 0.4, sheenColor: new Color('#ffffff').lerp(base, 0.5)}));
		locks.name = 'hair';
		group.add(locks);
	}
	if (style.curls?.length) {
		const balls = style.curls.map(({at, size}) => {
			const {point, normal} = surface(at);
			const ball = new IcosahedronGeometry(size, 3);
			const turned = new Quaternion().setFromUnitVectors(new Vector3(0, 1, 0), normal);
			ball.applyMatrix4(new Matrix4().compose(point, turned, new Vector3(1.06, 0.86, 1.06)));
			const tone = 0.86 + roll() * 0.3;
			ball.setAttribute('color', new Float32BufferAttribute(Array.from({length: ball.attributes.position.count}, () => [base.r * tone, base.g * tone, base.b * tone]).flat(), 3));
			return ball;
		});
		const curls = solid(tucked(mergeGeometries(balls, false)!), new MeshStandardMaterial({vertexColors: true, roughness: 0.62}));
		curls.name = 'hair';
		group.add(curls);
	}
	for (const band of cover ? [] : (style.bands ?? [])) {
		const {point, normal} = surface(band.at);
		const tie = new Mesh(new TorusGeometry(band.size, 0.05, 10, 24), new MeshStandardMaterial({color: bandColour, roughness: 0.6}));
		tie.castShadow = true;
		tie.position.copy(point);
		tie.quaternion.setFromUnitVectors(new Vector3(0, 0, 1), normal);
		group.add(tie);
	}
	return group;
};
