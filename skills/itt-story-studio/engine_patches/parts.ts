import {
	BufferGeometry,
	Color,
	CylinderGeometry,
	DoubleSide,
	ExtrudeGeometry,
	Float32BufferAttribute,
	Group,
	IcosahedronGeometry,
	type Material,
	Mesh,
	MeshBasicMaterial,
	MeshStandardMaterial,
	type Object3D,
	PlaneGeometry,
	PointLight,
	Shape,
	SphereGeometry,
	Vector3,
} from 'three';
import {mergeGeometries, mergeVertices} from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import {rounded, solid} from './body';
import {tint} from './garments';
import {asTexture, canvasOf, fbm, type Pen, seeded} from './pen';
import {block, surface} from './surfaces';

export type ThingLook = {colour?: string; trim?: string; text?: string; seed: number; lamps: number; dark?: boolean; size?: [number, number, number]};
export type ThingMaker = (o: ThingLook) => Object3D;

export const plain = (colour: string, roughness = 0.7, extra: ConstructorParameters<typeof MeshStandardMaterial>[0] = {}) => new MeshStandardMaterial({color: colour, roughness, ...extra});
export const box = (w: number, h: number, d: number, colour: string | Material, r = 0.02, roughness = 0.7) => solid(rounded(w, h, d, r, 3), typeof colour === 'string' ? plain(colour, roughness) : colour);
export const post = (r: number, h: number, colour: string | Material, top = r, sides = 20) => solid(new CylinderGeometry(top, r, h, sides), typeof colour === 'string' ? plain(colour, 0.6) : colour);
export const ball = (r: number, colour: string | Material, roughness = 0.6) => solid(new SphereGeometry(r, 28, 20), typeof colour === 'string' ? plain(colour, roughness) : colour);
export const at = <T extends Object3D>(object: T, x: number, y: number, z: number, turn = 0) => {
	object.position.set(x, y, z);
	object.rotation.y = turn;
	return object;
};
export const group = (...parts: Object3D[]) => {
	const g = new Group();
	for (const part of parts) g.add(part);
	return g;
};
export const glowOf = ({lamps, dark}: ThingLook, least: number) => (dark ? 0 : Math.max(lamps, least));

export const METAL = {metalness: 0.75, roughness: 0.35};

export const painted = (w: number, h: number, paint: (pen: Pen, w: number, h: number) => void, ppm = 360, roughness = 0.7) => {
	const {canvas, pen} = canvasOf(w * ppm, h * ppm);
	paint(pen, canvas.width, canvas.height);
	const mesh = new Mesh(new PlaneGeometry(w, h), new MeshStandardMaterial({map: asTexture(canvas), roughness}));
	mesh.receiveShadow = true;
	const words = writtenOn.get(canvas);
	if (words) mesh.userData.words = words.map(([x, y]) => new Vector3((x / canvas.width - 0.5) * w, (0.5 - y / canvas.height) * h, 0));
	return mesh;
};

export const lines = (text: string) => text.split('\n');

const writtenOn = new WeakMap<HTMLCanvasElement, [number, number][]>();

export const noteWords = (pen: Pen, rows: string[], x: number, y: number, rowHeight: number) => {
	const wide = Math.max(...rows.map((row) => pen.measureText(row).width)) / 2;
	const high = (rows.length * rowHeight) / 2;
	const {e, f} = pen.getTransform();
	writtenOn.set(pen.canvas, [-1, 1].flatMap((sx) => [-1, 1].map((sy): [number, number] => [e + x + sx * wide, f + y + sy * high])));
};

export const lettering = (pen: Pen, w: number, h: number, text: string, colour: string, reach = 0.86) => {
	const rows = lines(text.toUpperCase());
	pen.textAlign = 'center';
	pen.textBaseline = 'middle';
	pen.font = `900 100px "Segoe UI Black", "Arial Black", Arial, sans-serif`;
	const widest = Math.max(...rows.map((row) => pen.measureText(row).width));
	const size = Math.min((w * reach * 100) / widest, (h * 0.74) / rows.length);
	pen.font = `900 ${size}px "Segoe UI Black", "Arial Black", Arial, sans-serif`;
	pen.fillStyle = colour;
	rows.forEach((row, i) => pen.fillText(row, w / 2, h / 2 + (i - (rows.length - 1) / 2) * size * 1.12 + size * 0.04));
	noteWords(pen, rows, w / 2, h / 2, size);
};

export const board = (w: number, h: number, text: string, back: string, ink: string) =>
	painted(w, h, (pen, pw, ph) => {
		pen.fillStyle = back;
		pen.fillRect(0, 0, pw, ph);
		lettering(pen, pw, ph, text, ink);
	});

export const hour = {night: false};   // set by the stage: a window never shows a blue day in a night picture

export const pane = (w: number, h: number, lamps: number, seed: number) => {
	const {night} = hour;
	const glowing = (night || lamps > 0) && seeded(seed * 31 + 3)() < 0.35 + lamps * 0.4;
	const glass = painted(
		w,
		h,
		(pen, pw, ph) => {
			const sky = pen.createLinearGradient(0, 0, pw * 0.3, ph);
			sky.addColorStop(0, glowing ? '#ffe3a1' : night ? '#22345c' : '#a9d3ee');
			sky.addColorStop(0.55, glowing ? '#ffc766' : night ? '#131f3d' : '#5f95bd');
			sky.addColorStop(1, glowing ? '#f2a44c' : night ? '#0b1226' : '#36607f');
			pen.fillStyle = sky;
			pen.fillRect(0, 0, pw, ph);
			pen.fillStyle = night && !glowing ? 'rgba(170,200,255,0.10)' : 'rgba(255,255,255,0.28)';
			pen.beginPath();
			pen.moveTo(pw * 0.1, ph);
			pen.lineTo(pw * 0.5, 0);
			pen.lineTo(pw * 0.72, 0);
			pen.lineTo(pw * 0.32, ph);
			pen.fill();
			pen.fillStyle = glowing ? 'rgba(160,80,30,0.4)' : night ? 'rgba(40,48,74,0.75)' : 'rgba(245,240,228,0.75)';
			pen.beginPath();
			pen.moveTo(0, 0);
			pen.quadraticCurveTo(pw * 0.2, ph * 0.5, 0, ph);
			pen.moveTo(pw, 0);
			pen.quadraticCurveTo(pw * 0.8, ph * 0.5, pw, ph);
			pen.fill();
		},
		120,
		0.12,
	);
	if (glowing) {
		const material = glass.material as MeshStandardMaterial;
		material.emissive = new Color('#ffb65c');
		material.emissiveMap = material.map;
		material.emissiveIntensity = 0.9 * Math.max(lamps, night ? 0.7 : 0);
	}
	return glass;
};

export const windowAt = (w: number, h: number, trim: string, lamps: number, seed: number, panes = 2) => {
	const frame = group(at(pane(w, h, lamps, seed), 0, 0, 0.02));
	const bar = 0.07;
	for (const [bw, bh, x, y] of [
		[w + bar * 2, bar, 0, h / 2 + bar / 2],
		[bar, h, -w / 2 - bar / 2, 0],
		[bar, h, w / 2 + bar / 2, 0],
		[w, 0.04, 0, 0],
	])
		frame.add(at(box(bw, bh, 0.1, trim, 0.01), x, y, 0.04));
	for (let i = 1; i < panes; i++) frame.add(at(box(0.04, h, 0.08, trim, 0.01), -w / 2 + (w * i) / panes, 0, 0.04));
	frame.add(at(box(w + 0.3, 0.09, 0.22, trim, 0.015), 0, -h / 2 - 0.045, 0.08));
	return frame;
};

export const doorAt = (w: number, h: number, colour: string, trim: string) => {
	const leaf = painted(w, h, (pen, pw, ph) => {
		pen.fillStyle = colour;
		pen.fillRect(0, 0, pw, ph);
		pen.lineWidth = pw * 0.02;
		for (const [x, y, dw, dh] of [[0.12, 0.08, 0.32, 0.36], [0.56, 0.08, 0.32, 0.36], [0.12, 0.52, 0.32, 0.4], [0.56, 0.52, 0.32, 0.4]]) {
			pen.fillStyle = tint(colour, -0.16);
			pen.fillRect(x * pw, y * ph, dw * pw, dh * ph);
			pen.strokeStyle = tint(colour, -0.45);
			pen.strokeRect(x * pw, y * ph, dw * pw, dh * ph);
		}
	});
	const knob = at(ball(0.04, plain('#e0b54a', 0.3, {metalness: 0.8})), w * 0.38, h * 0.47, 0.08);
	return group(at(leaf, 0, h / 2, 0.05), knob, at(box(0.1, h + 0.1, 0.14, trim), -w / 2 - 0.05, h / 2, 0.04), at(box(0.1, h + 0.1, 0.14, trim), w / 2 + 0.05, h / 2, 0.04), at(box(w + 0.3, 0.12, 0.18, trim), 0, h + 0.06, 0.05), at(box(w + 0.5, 0.12, 0.6, '#b9b2a6'), 0, 0.06, 0.3));
};

export const gable = (w: number, d: number, rise: number, colour: string) => {
	const outline = new Shape();
	outline.moveTo(-w / 2 - 0.3, 0);
	outline.lineTo(0, rise);
	outline.lineTo(w / 2 + 0.3, 0);
	outline.lineTo(w / 2 + 0.3, -0.16);
	outline.lineTo(0, rise - 0.18);
	outline.lineTo(-w / 2 - 0.3, -0.16);
	const geometry = new ExtrudeGeometry(outline, {depth: d + 0.6, bevelEnabled: false});
	const uv = geometry.attributes.uv;
	const position = geometry.attributes.position;
	for (let i = 0; i < uv.count; i++) uv.setXY(i, position.getZ(i) / 2, (Math.hypot(position.getX(i), position.getY(i)) * 1) / 2);
	return at(solid(geometry, surface('roof', colour).material), 0, 0, -d / 2 - 0.3);
};

export const gableWall = (w: number, d: number, rise: number, colour: string, kind: string) => {
	const outline = new Shape();
	outline.moveTo(-w / 2, 0);
	outline.lineTo(0, rise - 0.1);
	outline.lineTo(w / 2, 0);
	const {material, metres} = surface(kind, colour);
	const geometry = new ExtrudeGeometry(outline, {depth: d, bevelEnabled: false});
	const uv = geometry.attributes.uv;
	for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) / metres, uv.getY(i) / metres);
	return at(solid(geometry, material), 0, 0, -d / 2);
};

export const foliage = (radius: number, colour: string, seed: number, blobs = 8, detail = 14) => {
	const roll = seeded(seed * 17 + 5);
	const noise = fbm(seed + 3, 7, 3);
	const base = new Color(colour);
	const pieces: BufferGeometry[] = [];
	for (let i = 0; i < blobs; i++) {
		const a = (i / Math.max(1, blobs - 1)) * Math.PI * 2;
		const top = i === blobs - 1;
		const centre = new Vector3(top ? 0 : Math.sin(a) * radius * 0.52, (top ? 0.46 : (roll() - 0.4) * 0.5) * radius, top ? 0 : Math.cos(a) * radius * 0.52);
		const size = radius * (0.58 + roll() * 0.18);
		const ball = new IcosahedronGeometry(size, detail);
		ball.deleteAttribute('uv');
		ball.deleteAttribute('normal');
		const geometry = mergeVertices(ball, 1e-4);
		const position = geometry.attributes.position;
		const colours: number[] = [];
		const p = new Vector3();
		for (let k = 0; k < position.count; k++) {
			p.fromBufferAttribute(position, k);
			const u = p.x / size;
			const v = p.y / size;
			const w = p.z / size;
			const lump = noise(u * 0.5 + 0.5 + w * 0.3, v * 0.5 + 0.5 - w * 0.2);
			const bump = 0.76 + lump * 0.5;
			p.multiplyScalar(bump).add(centre);
			position.setXYZ(k, p.x, p.y, p.z);
			const tone = (0.62 + 0.4 * Math.min(1, Math.max(0, p.y / radius + 0.6))) * (0.66 + lump * 0.7);
			colours.push(base.r * tone, base.g * tone, base.b * tone);
		}
		geometry.setAttribute('color', new Float32BufferAttribute(colours, 3));
		geometry.computeVertexNormals();
		pieces.push(geometry);
	}
	const crown = mergeGeometries(pieces, false)!;
	const from = crown.attributes.position;
	const facing = crown.attributes.normal;
	const spots: number[] = [];
	const tones: number[] = [];
	const [p, n, along, wide, tip] = [new Vector3(), new Vector3(), new Vector3(), new Vector3(), new Vector3()];
	const every = Math.max(1, Math.floor(from.count / Math.min(9000, 2600 + radius * 3600)));
	for (let k = 0; k < from.count; k += every) {   // real leaves on the crown: the outline breaks up and light falls between them
		p.fromBufferAttribute(from, k);
		n.fromBufferAttribute(facing, k);
		along.set(roll() - 0.5, roll() - 0.75, roll() - 0.5).addScaledVector(n, 0.75).normalize();
		wide.set(roll() - 0.5, roll() - 0.5, roll() - 0.5).cross(along).normalize();
		const long = (0.1 + roll() * 0.09) * Math.min(1.25, 0.55 + radius * 0.5);
		p.addScaledVector(n, -0.02);
		tip.copy(p).addScaledVector(along, long);
		const middle = p.clone().addScaledVector(along, long * 0.45);
		const [left, right] = [middle.clone().addScaledVector(wide, long * 0.3), middle.clone().addScaledVector(wide, -long * 0.3)];
		for (const each of [p, left, tip, p, tip, right]) spots.push(each.x, each.y, each.z);
		const light = (0.7 + roll() * 0.65) * (0.62 + 0.45 * Math.min(1, Math.max(0, p.y / radius + 0.6)));
		const warm = 1 + (roll() - 0.4) * 0.3;
		for (let c = 0; c < 6; c++) tones.push(base.r * light * warm, base.g * light, base.b * light * 0.85);
	}
	const leaves = new BufferGeometry();
	leaves.setAttribute('position', new Float32BufferAttribute(spots, 3));
	leaves.setAttribute('color', new Float32BufferAttribute(tones, 3));
	leaves.computeVertexNormals();
	const tree = solid(crown, new MeshStandardMaterial({vertexColors: true, color: '#8c8c8c', roughness: 0.95}));
	tree.add(solid(leaves, new MeshStandardMaterial({vertexColors: true, roughness: 0.7, side: DoubleSide})));
	return tree;
};

export const bulb = (r: number, lamps: number) => new Mesh(new SphereGeometry(r, 18, 12), lamps > 0 ? new MeshBasicMaterial({color: new Color(4.4, 3.3, 1.9).multiplyScalar(0.5 + lamps * 0.5)}) : plain('#f7f1dd', 0.3));

export const lit = (lamps: number, strength: number, reach: number, height: number) => {
	if (!lamps) return new Group();
	const light = new PointLight('#ffbf73', strength * lamps, reach, 1.7);
	light.position.y = height;
	return light;
};

export const rockShape = (size: number, seed: number, squash = 0.7) => {
	const geometry = new IcosahedronGeometry(size, 4);
	const roll = seeded(seed * 101 + 7);
	const planes = Array.from({length: 13}, () => ({n: new Vector3(roll() * 2 - 1, roll() * 1.6 - 0.6, roll() * 2 - 1).normalize(), d: size * (0.62 + roll() * 0.26)}));
	const position = geometry.attributes.position;
	const p = new Vector3();
	for (let i = 0; i < position.count; i++) {
		p.fromBufferAttribute(position, i);
		for (const {n, d} of planes) {
			const over = p.dot(n) - d;
			if (over > 0) p.addScaledVector(n, -over);
		}
		position.setXYZ(i, p.x, p.y * squash, p.z);
	}
	geometry.computeVertexNormals();
	return geometry;
};

export const facade = (o: ThingLook, w: number, h: number, d: number, kind: string, colour: string, trim: string, floors: number, across: number, skipGround: boolean) => {
	const g = group(at(block(w, h, d, kind, colour), 0, h / 2, 0), at(box(w + 0.16, 0.4, d + 0.16, '#8f897e', 0.02, 0.9), 0, 0.2, 0));
	for (let f = skipGround ? 1 : 0; f < floors; f++) {
		for (let i = 0; i < across; i++) {
			if (f === 0 && across % 2 && i === (across - 1) / 2) continue;
			g.add(at(windowAt(0.95, 1.25, trim, o.lamps, o.seed * 7 + f * 5 + i), -w / 2 + (w * (i + 0.5)) / across, 1.65 + f * 2.7, d / 2));
		}
	}
	return g;
};

export const WARM = ['#e7b565', '#d98b62', '#e9d9b4', '#93b8a8', '#d7a3a0', '#9fb4d0', '#cf7a55'];
export const ROOFS = ['#8a3f34', '#5a4a55', '#6b4a3a', '#3f5a6a'];

export const hull = (length: number, width: number, height: number, colour: string, trim: string) => {
	const stations = 22;
	const rows = 8;
	const shell = (grow: number, from: number, to: number, material: Material) => {
		const positions: number[] = [];
		const indices: number[] = [];
		for (let i = 0; i <= stations; i++) {
			const t = (i / stations) * 2 - 1;
			const beam = (width / 2) * (1 - Math.abs(t) ** 2.6) + 0.015;
			const sheer = height * (1 + 0.32 * t * t);
			for (let k = 0; k <= rows * 2; k++) {
				const a = (k / (rows * 2)) * 2 - 1;
				const up = from + (to - from) * Math.abs(a);
				positions.push((t * length) / 2, sheer * up ** 1.6 + 0.02, Math.sign(a) * (beam + grow) * Math.min(1, up) ** 0.55);
			}
		}
		const row = rows * 2 + 1;
		for (let i = 0; i < stations; i++) for (let k = 0; k < rows * 2; k++) indices.push(i * row + k, i * row + k + 1, (i + 1) * row + k, (i + 1) * row + k, i * row + k + 1, (i + 1) * row + k + 1);
		const geometry = new BufferGeometry();
		geometry.setAttribute('position', new Float32BufferAttribute(positions, 3));
		geometry.setIndex(indices);
		geometry.computeVertexNormals();
		return solid(geometry, material);
	};
	const side = plain(colour, 0.5, {side: DoubleSide});
	const g = group(shell(0, 0, 1, side));
	for (const s of [-1, 1]) {
		const rail: Vector3[] = [];
		for (let i = 0; i <= stations; i++) {
			const t = (i / stations) * 2 - 1;
			rail.push(new Vector3((t * length) / 2, height * (1 + 0.32 * t * t) + 0.02, s * ((width / 2) * (1 - Math.abs(t) ** 2.6) + 0.015)));
		}
		for (let i = 0; i < stations; i++) {
			const piece = box(rail[i].distanceTo(rail[i + 1]) + 0.02, 0.07, 0.08, trim, 0.02);
			piece.position.copy(rail[i]).add(rail[i + 1]).multiplyScalar(0.5);
			piece.quaternion.setFromUnitVectors(new Vector3(1, 0, 0), rail[i + 1].clone().sub(rail[i]).normalize());
			g.add(piece);
		}
	}
	for (const x of [-0.22, 0.2]) g.add(at(box(0.24, 0.04, width * 0.9, '#b9864f'), x * length, height * 0.72, 0));
	return g;
};

export const shelfRow = (w: number, y: number, seed: number, d: number) => {
	const roll = seeded(seed);
	const row = new Group();
	const tones = ['#d9483b', '#2f6fb3', '#f0b93a', '#3f9a68', '#7d4fa3', '#f1ece0', '#e07a3a', '#30475e'];
	let x = -w / 2 + 0.05;
	while (x < w / 2 - 0.1) {
		const bw = 0.035 + roll() * 0.045;
		const bh = 0.2 + roll() * 0.1;
		if (roll() > 0.1) {
			const book = at(box(bw, bh, d * 0.7, tones[Math.floor(roll() * tones.length)], 0.005), x + bw / 2, y + bh / 2, 0);
			if (roll() < 0.08) book.rotation.z = 0.22;
			row.add(book);
		}
		x += bw + 0.004;
	}
	return row;
};
