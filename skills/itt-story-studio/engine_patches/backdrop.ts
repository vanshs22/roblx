import {BufferGeometry, Color, DoubleSide, Float32BufferAttribute, Group, IcosahedronGeometry, InstancedMesh, LatheGeometry, Matrix4, Mesh, MeshStandardMaterial, type Object3D, PlaneGeometry, Quaternion, Vector2, Vector3} from 'three';
import {mergeVertices, toCreasedNormals} from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import {tint} from './garments';
import {asTexture, canvasOf, fbm, seeded} from './pen';
import {surface} from './surfaces';
import {foliage, rockShape} from './parts';
import {THINGS} from './things';

export type BackdropPlan = {kind: string; at?: [number, number]; turn?: number; size?: [number, number]; colour?: string; seed?: number};
export type ScatterPlan = {kind: string; count: number; area: [number, number, number, number]; size?: number; colour?: string; seed?: number};
export type Spot = {x: number; z: number; r: number};

const UP = new Vector3(0, 1, 0);

const STRATA = ['#cda877', '#b98f63', '#d9bb8d', '#a87d58', '#c9a273', '#9a7454', '#d2b081', '#c39a6c'];

type Cell = {at: number; half: number; out: number};

const cells = (span: number, gap: number, seed: number) => {
	const roll = seeded(seed);
	const list: Cell[] = [];
	for (let x = -span / 2 - gap; x < span / 2 + gap; x += gap * (0.55 + roll() * 0.9)) list.push({at: x, half: gap * (0.5 + roll() * 0.5), out: roll()});
	return list;
};

const blockAt = (list: Cell[], x: number) => {
	let k = 0;
	while (k < list.length - 2 && list[k + 1].at < x) k++;
	const gap = Math.min(x - list[k].at, list[k + 1].at - x);
	const crevice = 1 - Math.min(1, Math.max(0, gap) / (0.1 + list[k].half * 0.12));
	return {out: list[k].out, crevice: list[k].half > 0.9 ? crevice : crevice * 0.6};
};

const bulge = (list: Cell[], x: number, sharp: number) => {
	let best = 0;
	for (const cell of list) {
		const u = Math.abs(x - cell.at) / cell.half;
		if (u < 1.6) best = Math.max(best, (0.45 + cell.out * 0.55) * (1 - Math.min(1, u / 1.6) ** sharp));
	}
	return best;
};

const cliff = (plan: BackdropPlan) => {
	const [width, height] = plan.size ?? [130, 13];
	const seed = plan.seed ?? 3;
	const roll = seeded(seed * 11);
	const across = Math.round(width * 6);
	const buttress = cells(width, 8.5, seed);
	const mottle = fbm(seed + 71, 24, 4);
	const drift = fbm(seed + 61, 5, 3);
	const rise = (x: number) => 0.8 + 0.13 * Math.sin(x / 9 + 1.4) + 0.05 * Math.sin(x / 3.1) + 0.1 * Math.sin(x / 23 + 0.5);
	const layers = Array.from({length: 11}, (_, k) => ({thick: 0.5 + roll() * (k % 3 === 0 ? 1.5 : 0.8), out: roll(), tone: new Color(STRATA[Math.floor(roll() * STRATA.length)]), blocks: cells(width, 1.1 + roll() * 2.2, seed * 31 + k)}));
	const total = layers.reduce((sum, layer) => sum + layer.thick, 0);
	const rows: {k: number; v: number; inset: number; top: boolean}[] = [];
	let base = 0;
	layers.forEach((layer, k) => {
		for (const part of [0, 0.06, 0.5, 0.9, 1]) rows.push({k, v: (base + layer.thick * part) / total, inset: part === 0 || part === 1 ? 0.16 : 0, top: part === 1});
		base += layer.thick;
	});
	const grass = new Color('#7c9c42');
	const positions: number[] = [];
	const colours: number[] = [];
	const uvs: number[] = [];
	const tone = new Color();
	const put = (x: number, y: number, z: number, colour: Color) => {
		positions.push(x, y, z);
		colours.push(colour.r, colour.g, colour.b);
		uvs.push(x / 4, (y - z * 0.6) / 4);
	};
	for (const {k, v, inset, top} of rows) {
		const layer = layers[k];
		for (let i = 0; i <= across; i++) {
			const x = -width / 2 + (i / across) * width;
			const u = x / width + 0.5;
			const {out, crevice} = blockAt(layer.blocks, x + (mottle(u * 9, v) - 0.5) * 0.5);
			const main = bulge(buttress, x, 2.2);
			const y = (v + (drift(u * 4, v * 0.4) - 0.5) * 0.05) * height * rise(x) + x * 0.012;
			const z = main * 3.6 + out * 1.15 - crevice * 0.9 + layer.out * 0.7 - v * 4.6 - inset + (mottle(u * 6, v) - 0.5) * 0.5;
			const hollow = (0.5 + out * 0.5) * (1 - crevice * 0.75) * (0.72 + main * 0.36);
			tone.copy(layer.tone).multiplyScalar((0.36 + hollow * 0.78) * (0.84 + mottle(u * 4, v * 1.3) * 0.32) * (inset && !top ? 0.6 : 1));
			if (top) tone.lerp(new Color('#e6d0a4'), 0.35);
			put(x, y - 0.3, z, tone);
		}
	}
	for (const [lift, back, shade] of [[0.12, 0.1, 0.8], [0.5, -0.5, 1], [0.6, -5, 0.9]]) {
		for (let i = 0; i <= across; i++) {
			const x = -width / 2 + (i / across) * width;
			const u = x / width + 0.5;
			const main = bulge(buttress, x, 2.2);
			const wave = (mottle(u * 5, 0.7) - 0.5) * 0.5;
			tone.copy(grass).multiplyScalar(shade * (0.75 + mottle(u * 7, 0.2) * 0.5));
			put(x, height * rise(x) + x * 0.012 - 0.3 + lift + wave * 0.3, main * 3.6 - 4.6 + 0.9 + back + wave, tone);
		}
	}
	const row = across + 1;
	const indices: number[] = [];
	for (let j = 0; j < rows.length + 2; j++) {
		for (let i = 0; i < across; i++) {
			const a = j * row + i;
			indices.push(a, a + 1, a + row, a + 1, a + row + 1, a + row);
		}
	}
	const smooth = new BufferGeometry();
	smooth.setAttribute('position', new Float32BufferAttribute(positions, 3));
	smooth.setAttribute('color', new Float32BufferAttribute(colours, 3));
	smooth.setAttribute('uv', new Float32BufferAttribute(uvs, 2));
	smooth.setIndex(indices);
	const stone = surface('rock').material.clone();
	stone.vertexColors = true;
	const face = new Mesh(toCreasedNormals(smooth, 0.7), stone);
	face.castShadow = true;
	face.receiveShadow = true;
	const group = new Group();
	group.add(face);
	group.add(
		instanced(rockShape(1, seed + 4), new MeshStandardMaterial({roughness: 0.95, flatShading: true}), 90, (i, matrix, colour) => {
			const size = 0.2 + roll() ** 3 * 0.95;
			matrix.compose(new Vector3((roll() - 0.5) * width, size * 0.22, 4 + roll() * 3 - size * 0.3), new Quaternion().setFromAxisAngle(UP, roll() * 6), new Vector3(size, size * (0.7 + roll() * 0.4), size));
			colour.set(STRATA[i % STRATA.length]).multiplyScalar(0.62 + roll() * 0.22);
		}),
	);
	for (let i = 0; i < 30; i++) {
		const x = (roll() - 0.5) * width;
		const shrub = foliage(0.5 + roll() * 0.8, i % 3 ? '#5f8c3c' : '#86a24a', i + seed, 5);
		shrub.scale.y = 0.7;
		shrub.position.set(x, height * rise(x) + x * 0.012 + 0.4, bulge(buttress, x, 2.2) * 3.6 - 4.6 - roll() * 1.4);
		group.add(shrub);
	}
	return group;
};

const hills = (plan: BackdropPlan) => {
	const [width, height] = plan.size ?? [260, 16];
	const group = new Group();
	const seed = plan.seed ?? 5;
	const base = plan.colour ?? '#5f9448';
	for (let layer = 0; layer < 3; layer++) {
		const geometry = new PlaneGeometry(width, 30, 160, 16);
		const position = geometry.attributes.position;
		const noise = fbm(seed + layer * 7, 5, 4);
		for (let i = 0; i < position.count; i++) {
			const x = position.getX(i);
			const v = (position.getY(i) + 15) / 30;
			const top = height * (0.45 + layer * 0.3) * (0.45 + noise(x / width + 0.5, 0.3) * 1.1);
			position.setXYZ(i, x, Math.sin(Math.min(1, v * 1.1) * Math.PI * 0.5) * top + noise(x / width + 0.5, v) * 0.8 - 0.4, -v * 22);
		}
		geometry.computeVertexNormals();
		const mesh = new Mesh(geometry, new MeshStandardMaterial({color: tint(base, layer * 0.14), roughness: 1, side: DoubleSide}));
		mesh.receiveShadow = true;
		mesh.position.z = -layer * 20;
		group.add(mesh);
		const roll = seeded(seed * 5 + layer);
		const crown = foliage(1.5, tint('#4d8a3c', layer * 0.1), seed + layer, 6, 5);   // 40 m away: a sixth of the triangles looks the same
		const trees = instanced(crown.geometry, crown.material, 46, (_i, matrix) => {
			const x = (roll() - 0.5) * width;
			const v = 0.15 + roll() * 0.8;
			const top = height * (0.45 + layer * 0.3) * (0.45 + noise(x / width + 0.5, 0.3) * 1.1);
			const size = 0.8 + roll() * 1.1;
			matrix.compose(new Vector3(x, Math.sin(Math.min(1, v * 1.1) * Math.PI * 0.5) * top + size, -v * 22 - layer * 20), new Quaternion().setFromAxisAngle(UP, roll() * 6), new Vector3(size, size * 1.1, size));
		});
		trees.castShadow = false;   // outside the sun's shadow map, which reaches 22 m
		group.add(trees);
	}
	return group;
};

const town = (plan: BackdropPlan) => {
	const [width] = plan.size ?? [90, 10];
	const group = new Group();
	const roll = seeded((plan.seed ?? 2) * 23);
	let x = -width / 2;
	let i = 0;
	while (x < width / 2) {
		const kind = i % 3 === 1 ? 'shop' : 'house';
		const w = 5 + roll() * 1.6;
		const home = THINGS[kind]({seed: i + (plan.seed ?? 2) * 10, lamps: 0, size: [w, 0, 5]});
		home.position.set(x + w / 2, 0, (roll() - 0.5) * 1.6);
		home.scale.y = 0.92 + roll() * 0.25;
		group.add(home);
		x += w + 0.4 + roll() * 1.4;
		i++;
	}
	return group;
};

const islands = (plan: BackdropPlan) => {
	const group = new Group();
	const roll = seeded((plan.seed ?? 4) * 41);
	for (let i = 0; i < 5; i++) {
		const rock = new Mesh(rockShape(6 + roll() * 9, i + 2, 0.5), new MeshStandardMaterial({color: tint('#7f8f84', roll() * 0.2), roughness: 1, flatShading: true}));
		rock.position.set((roll() - 0.5) * 190, 0.2, (roll() - 0.5) * 40);
		group.add(rock);
	}
	return group;
};

const BACKDROPS: Record<string, (plan: BackdropPlan) => Object3D> = {cliff, hills, town, islands};
export const BACKDROP_NAMES = Object.keys(BACKDROPS);

export const buildBackdrop = (plan: BackdropPlan) => {
	const object = BACKDROPS[plan.kind](plan);
	object.position.set(plan.at?.[0] ?? 0, 0, plan.at?.[1] ?? 0);
	object.rotation.y = ((plan.turn ?? 0) * Math.PI) / 180;
	return object;
};

const instanced = (geometry: BufferGeometry, material: MeshStandardMaterial | Mesh['material'], count: number, place: (i: number, matrix: Matrix4, tone: Color) => void) => {
	const mesh = new InstancedMesh(geometry, material, count);
	const matrix = new Matrix4();
	const tone = new Color('#ffffff');
	for (let i = 0; i < count; i++) {
		tone.set('#ffffff');
		place(i, matrix, tone);
		mesh.setMatrixAt(i, matrix);
		mesh.setColorAt(i, tone);
	}
	mesh.castShadow = true;
	mesh.receiveShadow = true;
	mesh.frustumCulled = false;
	return mesh;
};

const pebble = (seed: number) => {
	const ball = new IcosahedronGeometry(1, 3);
	ball.deleteAttribute('uv');
	ball.deleteAttribute('normal');
	const geometry = mergeVertices(ball, 1e-4);
	const noise = fbm(seed, 2, 2);
	const position = geometry.attributes.position;
	const p = new Vector3();
	for (let i = 0; i < position.count; i++) {
		p.fromBufferAttribute(position, i);
		p.multiplyScalar(0.85 + 0.3 * noise(p.x * 0.5 + 0.5, p.z * 0.5 + 0.5 + p.y * 0.2));
		position.setXYZ(i, p.x, p.y * 0.55, p.z);
	}
	geometry.computeVertexNormals();
	return geometry;
};

const tuft = () => {
	const positions: number[] = [];
	const roll = seeded(5);
	for (let i = 0; i < 11; i++) {
		const a = roll() * 6.283;
		const r = roll() * 0.5;
		const x = Math.cos(a) * r;
		const z = Math.sin(a) * r;
		const lean = 0.25 + roll() * 0.4;
		const h = 0.7 + roll() * 0.7;
		positions.push(x - 0.06, 0, z, x + 0.06, 0, z, x + Math.cos(a) * lean, h, z + Math.sin(a) * lean);
	}
	const geometry = new BufferGeometry();
	geometry.setAttribute('position', new Float32BufferAttribute(positions, 3));
	geometry.setAttribute('normal', new Float32BufferAttribute(positions.map((_, i) => (i % 3 === 1 ? 1 : 0)), 3));
	return geometry;
};

const sliver = () => {
	const geometry = new PlaneGeometry(1, 0.62, 4, 1);
	geometry.rotateX(-Math.PI / 2);
	const position = geometry.attributes.position;
	for (let i = 0; i < position.count; i++) position.setY(i, 0.12 * (1 - Math.abs(position.getX(i)) * 2));
	geometry.computeVertexNormals();
	return geometry;
};

const bloom = () => {
	const {canvas, pen} = canvasOf(128, 128);
	for (let i = 0; i < 6; i++) {
		const a = (i / 6) * 6.283;
		pen.fillStyle = '#ffffff';
		pen.beginPath();
		pen.arc(64 + Math.cos(a) * 32, 64 + Math.sin(a) * 32, 24, 0, 7);
		pen.fill();
	}
	pen.fillStyle = '#f6c63c';
	pen.beginPath();
	pen.arc(64, 64, 18, 0, 7);
	pen.fill();
	return asTexture(canvas);
};

type Scatter = {geometries: () => BufferGeometry[]; material: () => MeshStandardMaterial; size: number; spread: number; tones: string[]; lift: number; keepOff: boolean};

const SCATTERS: Record<string, Scatter> = {
	pebbles: {geometries: () => [11, 12, 13].map(pebble), material: () => new MeshStandardMaterial({roughness: 0.34}), size: 0.02, spread: 0.085, tones: ['#7d7b78', '#8e8a84', '#5f5c59', '#a8a198', '#93603f', '#b9764f', '#4f4c4a', '#e9e3d8', '#c2b6a5'], lift: 0.3, keepOff: true},
	gravel: {geometries: () => [pebble(17)], material: () => new MeshStandardMaterial({roughness: 0.7}), size: 0.025, spread: 0.06, tones: ['#f1ebe0', '#a39686', '#d6c3a8', '#e6dac4'], lift: 0.3, keepOff: false},
	shells: {
		geometries: () => [
			new LatheGeometry(
				Array.from({length: 16}, (_, i) => new Vector2(Math.max(0.001, 0.36 * Math.sin(Math.PI * Math.min(1, (i / 15) * 1.2)) ** 0.7 * (1 - (i / 15) * 0.55) * (1 + 0.14 * Math.sin(i * 2.9))), i / 15 - 0.5)),
				14,
			).rotateX(Math.PI / 2),
		],
		material: () => new MeshStandardMaterial({roughness: 0.35}),
		size: 0.08,
		spread: 0.07,
		tones: ['#f6ead9', '#f4c3ae', '#fbf7ef', '#e8a58d', '#d9c2a4'],
		lift: 0.25,
		keepOff: true,
	},
	tufts: {geometries: () => [tuft()], material: () => new MeshStandardMaterial({roughness: 1, side: DoubleSide}), size: 0.1, spread: 0.12, tones: ['#6aa544', '#7fb850', '#4f8a36', '#8cbf5a'], lift: 0, keepOff: true},
	flowers: {geometries: () => [new PlaneGeometry(1, 1).rotateX(-1.1).translate(0, 1.6, 0)], material: () => new MeshStandardMaterial({map: bloom(), alphaTest: 0.5, side: DoubleSide, roughness: 0.9}), size: 0.07, spread: 0.05, tones: ['#ffffff', '#ff9fb8', '#ffd24a', '#b79bff', '#ff8a5c'], lift: 0, keepOff: true},
	leaves: {geometries: () => [sliver()], material: () => new MeshStandardMaterial({roughness: 0.85, side: DoubleSide}), size: 0.07, spread: 0.07, tones: ['#d9822b', '#c8572a', '#e0b03a', '#8f9c3a', '#a8482a'], lift: 0.08, keepOff: false},
	papers: {geometries: () => [sliver()], material: () => new MeshStandardMaterial({roughness: 0.9, side: DoubleSide}), size: 0.2, spread: 0.08, tones: ['#fbf8ee', '#f1ecdd', '#ffffff', '#ffe99a', '#cfe6f2'], lift: 0.05, keepOff: false},
};
export const SCATTER_NAMES = Object.keys(SCATTERS);

export const buildScatter = (plan: ScatterPlan, avoid: Spot[]) => {
	const kind = SCATTERS[plan.kind];
	const roll = seeded((plan.seed ?? 1) * 53 + plan.count);
	const [x0, z0, x1, z1] = plan.area;
	const tones = plan.colour ? [plan.colour, tint(plan.colour, 0.15), tint(plan.colour, -0.15)] : kind.tones;
	const group = new Group();
	const shapes = kind.geometries();
	for (const geometry of shapes) {
		group.add(
			instanced(geometry, kind.material(), Math.ceil(plan.count / shapes.length), (_i, matrix, tone) => {
				let x = 0;
				let z = 0;
				for (let attempt = 0; attempt < 12; attempt++) {
					x = x0 + roll() * (x1 - x0);
					z = z0 + roll() * (z1 - z0);
					if (!kind.keepOff || !avoid.some((spot) => Math.hypot(spot.x - x, spot.z - z) < spot.r)) break;
				}
				const size = (kind.size + roll() ** 2.4 * kind.spread) * (plan.size ?? 1);
				matrix.compose(new Vector3(x, size * kind.lift + 0.004, z), new Quaternion().setFromAxisAngle(UP, roll() * 6.283), new Vector3(size * (1 + roll() * 0.4), size, size));
				tone.set(tones[Math.floor(roll() * tones.length)]);
			}),
		);
	}
	return group;
};
