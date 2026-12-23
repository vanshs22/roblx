import {BoxGeometry, Mesh, MeshStandardMaterial, PlaneGeometry, Vector2} from 'three';
import {tint} from './garments';
import {photo} from './photo';
import {canvasOf, fbm, normalTexture, type Pen, seeded, wrap} from './pen';

type Maker = (colour: string) => {paint: (pen: Pen, size: number) => void; height: (u: number, v: number) => number; strength: number; metres: number; roughness: number};

const SIZE = 1024;
const fract = (v: number) => v - Math.floor(v);

const mottle = (pen: Pen, size: number, seed: number, amount: number) => {
	const noise = fbm(seed, 5, 5);
	const image = pen.getImageData(0, 0, size, size);
	for (let y = 0; y < size; y++) {
		for (let x = 0; x < size; x++) {
			const n = (noise(x / size, y / size) - 0.5) * amount;
			const i = (y * size + x) * 4;
			image.data[i] += n;
			image.data[i + 1] += n;
			image.data[i + 2] += n * 0.9;
		}
	}
	pen.putImageData(image, 0, 0);
};

const flood = (pen: Pen, size: number, colour: string) => {
	pen.fillStyle = colour;
	pen.fillRect(0, 0, size, size);
};

const specks = (pen: Pen, size: number, colours: string[], count: number, big: number, seed: number) => {
	const roll = seeded(seed);
	for (let i = 0; i < count; i++) {
		pen.fillStyle = colours[Math.floor(roll() * colours.length)];
		pen.globalAlpha = 0.25 + roll() * 0.5;
		pen.beginPath();
		pen.ellipse(roll() * size, roll() * size, big * (0.3 + roll()), big * (0.3 + roll() * 0.7), roll() * 3, 0, Math.PI * 2);
		pen.fill();
	}
	pen.globalAlpha = 1;
};

const slabs = (seed: number) => {
	const roll = seeded(seed);
	const rows: number[][] = [];
	for (let r = 0; r < 4; r++) {
		const cuts = [0];
		while (cuts[cuts.length - 1] < 0.8) cuts.push(cuts[cuts.length - 1] + 0.2 + roll() * 0.2);
		rows.push([...cuts.filter((c) => c < 0.86), 1]);
	}
	return rows;
};

const PAVING = slabs(5);

const MAKERS: Record<string, Maker> = {
	sand: (colour) => ({
		metres: 5,
		roughness: 0.95,
		strength: 1.7,
		paint: (pen, size) => {
			flood(pen, size, colour);
			mottle(pen, size, 8, 46);
			specks(pen, size, [tint(colour, 0.5), tint(colour, -0.4), tint(colour, 0.3)], 5200, 1.5, 3);
		},
		height: (() => {
			const wobble = fbm(31, 3, 3);
			const grains = fbm(33, 128, 2);
			const dunes = fbm(34, 9, 4);
			return (u, v) => 0.07 * Math.sin((v * 18 + wobble(u, v) * 9) * Math.PI * 2) + 0.5 * grains(u, v) + 0.9 * dunes(u, v);
		})(),
	}),
	asphalt: (colour) => ({
		metres: 4,
		roughness: 0.92,
		strength: 3,
		paint: (pen, size) => {
			flood(pen, size, colour);
			mottle(pen, size, 12, 34);
			specks(pen, size, [tint(colour, 0.3), tint(colour, -0.4), tint(colour, 0.5)], 9000, 1.6, 7);
		},
		height: fbm(15, 96, 3),
	}),
	paving: (colour) => ({
		metres: 3,
		roughness: 0.86,
		strength: 5,
		paint: (pen, size) => {
			const roll = seeded(9);
			flood(pen, size, tint(colour, -0.45));
			PAVING.forEach((cuts, r) => {
				for (let i = 0; i < cuts.length - 1; i++) {
					pen.fillStyle = tint(colour, (roll() - 0.5) * 0.28);
					pen.beginPath();
					pen.roundRect(cuts[i] * size + 5, (r * size) / 4 + 5, (cuts[i + 1] - cuts[i]) * size - 10, size / 4 - 10, 14);
					pen.fill();
				}
			});
			mottle(pen, size, 14, 40);
			specks(pen, size, [tint(colour, -0.4), tint(colour, 0.3)], 1600, 2, 4);
		},
		height: (() => {
			const rough = fbm(21, 24, 4);
			return (u, v) => {
				const r = Math.min(3, Math.floor(v * 4));
				const across = Math.min(...PAVING[r].map((cut) => Math.abs(cut - u)));
				const down = Math.min(fract(v * 4), 1 - fract(v * 4)) / 4;
				return Math.min(1, Math.min(across, down) / 0.012) * 0.7 + rough(u, v) * 0.35;
			};
		})(),
	}),
	grass: (colour) => ({
		metres: 4,
		roughness: 1,
		strength: 4,
		paint: (pen, size) => {
			flood(pen, size, tint(colour, -0.2));
			mottle(pen, size, 18, 50);
			const roll = seeded(6);
			pen.lineCap = 'round';
			for (let i = 0; i < 9000; i++) {
				pen.strokeStyle = tint(colour, (roll() - 0.45) * 0.5);
				pen.lineWidth = 1.4 + roll() * 1.6;
				const x = roll() * size;
				const y = roll() * size;
				pen.beginPath();
				pen.moveTo(x, y);
				pen.lineTo(x + (roll() - 0.5) * 12, y - 8 - roll() * 14);
				pen.stroke();
			}
		},
		height: fbm(23, 80, 3),
	}),
	boards: (colour) => ({
		metres: 2.4,
		roughness: 0.5,
		strength: 2.6,
		paint: (pen, size) => {
			const roll = seeded(11);
			const rows = 12;
			for (let r = 0; r < rows; r++) {
				pen.fillStyle = tint(colour, (roll() - 0.5) * 0.3);
				pen.fillRect(0, (r * size) / rows, size, size / rows);
				for (let i = 0; i < 16; i++) {
					pen.strokeStyle = tint(colour, -0.45);
					pen.globalAlpha = 0.1 + roll() * 0.16;
					pen.lineWidth = 1 + roll() * 2;
					const y = ((r + roll()) * size) / rows;
					pen.beginPath();
					pen.moveTo(0, y);
					pen.bezierCurveTo(size * 0.3, y + 5 * roll(), size * 0.6, y - 5 * roll(), size, y);
					pen.stroke();
				}
				pen.globalAlpha = 1;
				pen.fillStyle = tint(colour, -0.68);
				pen.fillRect(0, (r * size) / rows, size, 3);
				pen.fillRect(roll() * size, (r * size) / rows, 3, size / rows);
			}
		},
		height: (() => {
			const rough = fbm(25, 8, 4);
			return (u, v) => Math.min(1, Math.min(fract(v * 12), 1 - fract(v * 12)) / 0.04) * 0.6 + rough(u * 0.3, v * 6) * 0.25;
		})(),
	}),
	tiles: (colour) => ({
		metres: 2.4,
		roughness: 0.28,
		strength: 3,
		paint: (pen, size) => {
			const roll = seeded(13);
			flood(pen, size, '#b9b3a8');
			const cell = size / 6;
			for (let y = 0; y < 6; y++) {
				for (let x = 0; x < 6; x++) {
					pen.fillStyle = tint((x + y) % 2 ? colour : '#e8dfcb', (roll() - 0.5) * 0.12);
					pen.beginPath();
					pen.roundRect(x * cell + 3, y * cell + 3, cell - 6, cell - 6, 6);
					pen.fill();
				}
			}
		},
		height: (u, v) => Math.min(1, Math.min(fract(u * 6), 1 - fract(u * 6), fract(v * 6), 1 - fract(v * 6)) / 0.04) * 0.6,
	}),
	carpet: (colour) => ({
		metres: 2,
		roughness: 1,
		strength: 3,
		paint: (pen, size) => {
			flood(pen, size, colour);
			mottle(pen, size, 27, 24);
			specks(pen, size, [tint(colour, 0.22), tint(colour, -0.25)], 14000, 1.8, 8);
		},
		height: fbm(28, 128, 2),
	}),
	brick: (colour) => ({
		metres: 2,
		roughness: 0.88,
		strength: 5,
		paint: (pen, size) => {
			const roll = seeded(15);
			flood(pen, size, '#c9bba6');
			const h = size / 20;
			const w = size / 8;
			for (let r = 0; r < 20; r++) {
				for (let c = -1; c < 9; c++) {
					pen.fillStyle = tint(colour, (roll() - 0.5) * 0.36);
					pen.fillRect(c * w + (r % 2 ? w / 2 : 0) + 3, r * h + 3, w - 6, h - 6);
				}
			}
			mottle(pen, size, 16, 26);
		},
		height: (() => {
			const rough = fbm(29, 40, 3);
			return (u, v) => {
				const r = Math.floor(v * 20);
				const across = fract(u * 8 + (r % 2 ? 0.5 : 0));
				return Math.min(1, Math.min(Math.min(across, 1 - across) * 2, Math.min(fract(v * 20), 1 - fract(v * 20))) / 0.1) * 0.7 + rough(u, v) * 0.3;
			};
		})(),
	}),
	plaster: (colour) => ({
		metres: 3,
		roughness: 0.94,
		strength: 0.7,
		paint: (pen, size) => {
			flood(pen, size, colour);
			mottle(pen, size, 3, 20);
		},
		height: fbm(35, 22, 4),
	}),
	wallpaper: (colour) => ({
		metres: 1.6,
		roughness: 0.9,
		strength: 0.6,
		paint: (pen, size) => {
			flood(pen, size, colour);
			pen.fillStyle = tint(colour, -0.1);
			for (let x = 0; x < 8; x += 2) pen.fillRect((x * size) / 8, 0, size / 8, size);
			mottle(pen, size, 4, 10);
		},
		height: fbm(36, 60, 2),
	}),
	siding: (colour) => ({
		metres: 2,
		roughness: 0.75,
		strength: 5,
		paint: (pen, size) => {
			const roll = seeded(17);
			for (let r = 0; r < 12; r++) {
				pen.fillStyle = tint(colour, (roll() - 0.5) * 0.08);
				pen.fillRect(0, (r * size) / 12, size, size / 12);
				pen.fillStyle = tint(colour, -0.45);
				pen.fillRect(0, ((r + 1) * size) / 12 - 5, size, 5);
			}
		},
		height: (_u, v) => fract(v * 12) * 0.5,
	}),
	rock: (colour) => ({
		metres: 4,
		roughness: 0.96,
		strength: 7,
		paint: (pen, size) => {
			flood(pen, size, colour);
			mottle(pen, size, 44, 70);
			const roll = seeded(21);
			for (let i = 0; i < 150; i++) {
				pen.strokeStyle = roll() < 0.7 ? 'rgba(90,64,44,0.28)' : 'rgba(255,246,226,0.35)';
				pen.lineWidth = 1 + roll() * 3;
				let x = roll() * size;
				let y = roll() * size;
				pen.beginPath();
				pen.moveTo(x, y);
				for (let k = 0; k < 5; k++) {
					x += (roll() - 0.5) * 46;
					y += 14 + roll() * 46;
					pen.lineTo(x, y);
				}
				pen.stroke();
			}
		},
		height: (() => {
			const lumps = fbm(45, 9, 5);
			const beds = fbm(46, 12, 4);
			return (u, v) => lumps(u, v) * 0.8 + beds(u, v * 2) * 0.3;
		})(),
	}),
	roof: (colour) => ({
		metres: 2,
		roughness: 0.85,
		strength: 6,
		paint: (pen, size) => {
			const roll = seeded(19);
			flood(pen, size, tint(colour, -0.5));
			for (let r = 0; r < 10; r++) {
				for (let c = -1; c < 11; c++) {
					pen.fillStyle = tint(colour, (roll() - 0.5) * 0.34);
					pen.beginPath();
					pen.roundRect((c * size) / 10 + (r % 2 ? size / 20 : 0) + 2, (r * size) / 10, size / 10 - 4, size / 10 - 4, [0, 0, 22, 22]);
					pen.fill();
				}
			}
		},
		height: (_u, v) => fract(v * 10) * 0.6,
	}),
};

export const SURFACES = Object.keys(MAKERS);

export const DEFAULT_COLOUR: Record<string, string> = {sand: '#b98f5c', asphalt: '#4a4d55', paving: '#a59f97', grass: '#5b9a3c', boards: '#a9713f', tiles: '#6fa8b8', carpet: '#8a5f9e', brick: '#a8472f', plaster: '#e8d3a8', wallpaper: '#8fb8c9', siding: '#7fa3c4', roof: '#7d3f36', rock: '#efe6d8'};

const made = new Map<string, {material: MeshStandardMaterial; metres: number}>();

export const surface = (kind: string, colour = DEFAULT_COLOUR[kind]) => {
	const key = `${kind} ${colour}`;
	const known = made.get(key);
	if (known) return known;
	const real = photo(kind, colour);
	if (real) {
		made.set(key, real);
		return real;
	}
	const maker = MAKERS[kind](colour);
	const {canvas, pen} = canvasOf(SIZE, SIZE);
	maker.paint(pen, SIZE);
	const material = new MeshStandardMaterial({map: wrap(canvas, true, [1, 1]), normalMap: normalTexture(512, maker.height, maker.strength, [1, 1]), normalScale: new Vector2(0.8, 0.8), roughness: maker.roughness});
	const entry = {material, metres: maker.metres};
	made.set(key, entry);
	return entry;
};

export const forgetSurfaces = () => made.clear();

const FACE_SPANS: [0 | 1 | 2, 0 | 1 | 2][] = [[2, 1], [2, 1], [0, 2], [0, 2], [0, 1], [0, 1]];

export const block = (w: number, h: number, d: number, kind: string, colour?: string) => {
	const {material, metres} = surface(kind, colour);
	const geometry = new BoxGeometry(w, h, d);
	const uv = geometry.attributes.uv;
	const size = [w, h, d];
	for (let face = 0; face < 6; face++) {
		const [a, b] = FACE_SPANS[face];
		for (let i = face * 4; i < face * 4 + 4; i++) uv.setXY(i, (uv.getX(i) * size[a]) / metres, (uv.getY(i) * size[b]) / metres);
	}
	const mesh = new Mesh(geometry, material);
	mesh.castShadow = true;
	mesh.receiveShadow = true;
	return mesh;
};

export const sheet = (w: number, d: number, kind: string, colour?: string) => {
	const {material, metres} = surface(kind, colour);
	const geometry = new PlaneGeometry(w, d, Math.ceil(w / 5), Math.ceil(d / 5));   // tiles: the depth of one 200 m square is rounded so badly that grass 1 cm lower covered the street in whole frames
	const uv = geometry.attributes.uv;
	for (let i = 0; i < uv.count; i++) uv.setXY(i, (uv.getX(i) * w) / metres, (uv.getY(i) * d) / metres);
	const mesh = new Mesh(geometry, material);
	mesh.rotation.x = -Math.PI / 2;
	mesh.receiveShadow = true;
	return mesh;
};
