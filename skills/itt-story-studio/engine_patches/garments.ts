import {Color} from 'three';
import type {Paint} from './body';
import {blob, grain, meshHeight, noiseHeight, outline, type Pen, type Point, puffs, quilt, ribsHeight, twillHeight, weave} from './pen';

export type Trim = {colour: string; trim: string; text?: string; emblem?: string; second: string};

export const tint = (hex: string, amount: number) => {
	const colour = new Color(hex);
	colour.lerp(new Color(amount > 0 ? '#ffffff' : '#000000'), Math.abs(amount));
	return `#${colour.getHexString()}`;
};

export const fill = (pen: Pen, w: number, h: number, colour: string, seed = 1) => {
	const fade = pen.createLinearGradient(0, 0, 0, h);
	fade.addColorStop(0, tint(colour, 0.05));
	fade.addColorStop(1, tint(colour, -0.1));
	pen.fillStyle = fade;
	pen.fillRect(0, 0, w, h);
	grain(pen, w, h, seed, 0.07);
};

export const shape = (pen: Pen, points: Point[], colour: string, line?: string, width = 0) => {
	pen.beginPath();
	pen.moveTo(...points[0]);
	for (const p of points.slice(1)) pen.lineTo(...p);
	pen.closePath();
	pen.fillStyle = colour;
	pen.fill();
	if (line) outline(pen, points, width, line, true);
};

export const band = (pen: Pen, w: number, top: number, height: number, colour: string, ppu: number) => {
	pen.fillStyle = colour;
	pen.fillRect(0, top, w, height);
	pen.fillStyle = tint(colour, -0.28);
	for (let x = ppu * 0.02; x < w; x += ppu * 0.06) pen.fillRect(x, top + height * 0.08, ppu * 0.016, height * 0.84);
	pen.fillStyle = tint(colour, -0.5);
	pen.fillRect(0, top - ppu * 0.008, w, ppu * 0.016);
};

const words = (pen: Pen, text: string, x: number, y: number, size: number, colour: string, edge?: string) => {
	pen.font = `900 ${size}px "Segoe UI Black", "Arial Black", Arial, sans-serif`;
	pen.textAlign = 'center';
	pen.textBaseline = 'middle';
	if (edge) {
		pen.lineJoin = 'round';
		pen.strokeStyle = edge;
		pen.lineWidth = size * 0.14;
		pen.strokeText(text, x, y);
	}
	pen.fillStyle = colour;
	pen.fillText(text, x, y);
};

const disc = (pen: Pen, x: number, y: number, r: number, colour: string) => {
	pen.fillStyle = colour;
	pen.beginPath();
	pen.arc(x, y, r, 0, Math.PI * 2);
	pen.fill();
};

const star = (cx: number, cy: number, r: number): Point[] =>
	Array.from({length: 10}, (_, i) => {
		const a = -Math.PI / 2 + (i * Math.PI) / 5;
		const reach = i % 2 ? r * 0.42 : r;
		return [cx + Math.cos(a) * reach, cy + Math.sin(a) * reach];
	});

export const EMBLEMS: Record<string, (pen: Pen, x: number, y: number, r: number, colour: string) => void> = {
	star: (pen, x, y, r, colour) => shape(pen, star(x, y, r), colour, tint(colour, -0.5), r * 0.1),
	heart: (pen, x, y, r, colour) => {
		const points = Array.from({length: 40}, (_, i) => {
			const a = (i / 40) * Math.PI * 2;
			return [x + Math.sin(a) ** 3 * r, y - ((13 * Math.cos(a) - 5 * Math.cos(2 * a) - 2 * Math.cos(3 * a) - Math.cos(4 * a)) / 16) * r] as Point;
		});
		shape(pen, points, colour, tint(colour, -0.5), r * 0.1);
	},
	bolt: (pen, x, y, r, colour) => {
		const points: Point[] = [[0.2, -1], [-0.6, 0.15], [-0.05, 0.15], [-0.25, 1], [0.6, -0.2], [0.05, -0.2]];
		shape(pen, points.map(([px, py]) => [x + px * r, y + py * r]), colour, tint(colour, -0.5), r * 0.1);
	},
	wave: (pen, x, y, r, colour) => {
		for (const row of [-0.45, 0.05, 0.55]) outline(pen, Array.from({length: 25}, (_, i) => [x - r + (i / 24) * r * 2, y + row * r + Math.sin((i / 24) * Math.PI * 4) * r * 0.16] as Point), r * 0.2, colour);
	},
	sun: (pen, x, y, r, colour) => {
		for (let i = 0; i < 8; i++) {
			const a = (i / 8) * Math.PI * 2;
			outline(pen, [[x + Math.cos(a) * r * 0.66, y + Math.sin(a) * r * 0.66], [x + Math.cos(a) * r, y + Math.sin(a) * r]], r * 0.18, colour);
		}
		disc(pen, x, y, r * 0.48, colour);
	},
	shield: (pen, x, y, r, colour) => {
		const edge = (k: number): Point[] => ([[-0.8, -1], [0.8, -1], [0.8, 0.2], [0.45, 0.75], [0, 1.1], [-0.45, 0.75], [-0.8, 0.2]] as Point[]).map(([px, py]) => [x + px * r * k, y + py * r * k]);
		shape(pen, edge(1), colour, tint(colour, -0.55), r * 0.08);
		shape(pen, edge(0.78), '#2c6e63');
		shape(pen, [[x - r * 0.5, y - r * 0.12], [x, y - r * 0.46], [x + r * 0.5, y - r * 0.12], [x + r * 0.5, y + r * 0.2], [x, y - r * 0.14], [x - r * 0.5, y + r * 0.2]], colour);
	},
};

const chestMark = (pen: Pen, w: number, h: number, ppu: number, g: Trim) => {
	if (g.text) words(pen, g.text.toUpperCase(), w / 2, h * 0.46, Math.min(ppu * 0.6, (w * 1.15) / Math.max(1.6, g.text.length)), g.second, g.text.length < 3 ? undefined : tint(g.colour, -0.45));
	else if (g.emblem) EMBLEMS[g.emblem](pen, w / 2, h * 0.46, ppu * 0.36, g.second);
};

const collar = (pen: Pen, w: number, ppu: number, colour: string, inner: string) => {
	const rings = [[0.58, 0.15, tint(colour, -0.45)], [0.56, 0.135, colour], [0.46, 0.075, inner]] as const;
	for (const [rx, ry, tone] of rings) {
		pen.fillStyle = tone;
		pen.beginPath();
		pen.ellipse(w / 2, 0, ppu * rx, ppu * ry, 0, 0, Math.PI);
		pen.fill();
	}
};

export const stripes = (pen: Pen, w: number, h: number, ppu: number, a: string, b: string, step: number, offset = 0) => {
	fill(pen, w, h, a, 3);
	pen.fillStyle = b;
	for (let y = offset * step * ppu; y < h; y += step * ppu) pen.fillRect(0, y, w, step * ppu * 0.5);
};

const plaid = (pen: Pen, w: number, h: number, ppu: number, base: string, dark: string, light: string) => {
	fill(pen, w, h, base, 2);
	const step = ppu * 0.5;
	pen.globalAlpha = 0.5;
	pen.fillStyle = dark;
	for (let x = step * 0.1; x < w; x += step) pen.fillRect(x, 0, step * 0.4, h);
	for (let y = step * 0.1; y < h; y += step) pen.fillRect(0, y, w, step * 0.4);
	pen.globalAlpha = 0.85;
	pen.fillStyle = light;
	for (let x = step * 0.72; x < w; x += step) pen.fillRect(x, 0, ppu * 0.022, h);
	for (let y = step * 0.72; y < h; y += step) pen.fillRect(0, y, w, ppu * 0.022);
	pen.globalAlpha = 1;
};

const cable = (pen: Pen, w: number, h: number, ppu: number, colour: string) => {
	fill(pen, w, h, colour, 4);
	for (let x = ppu * 0.16; x < w; x += ppu * 0.34) {
		pen.strokeStyle = tint(colour, -0.28);
		pen.lineWidth = ppu * 0.022;
		for (let y = 0; y < h; y += ppu * 0.1) {
			pen.beginPath();
			pen.moveTo(x - ppu * 0.07, y);
			pen.quadraticCurveTo(x, y + ppu * 0.09, x + ppu * 0.07, y);
			pen.stroke();
		}
		pen.fillStyle = tint(colour, -0.2);
		pen.fillRect(x + ppu * 0.12, 0, ppu * 0.014, h);
		pen.fillRect(x - ppu * 0.13, 0, ppu * 0.014, h);
	}
};

const HEM = 0.16;

export type Top = {torso: Paint; sleeve: Paint; bump: Paint; length: number; cuff: 'rib' | 'trim' | 'hem'; roughness: number; bumpScale: number};

const isSide = (side: string) => side === 'px' || side === 'nx';
const isCap = (side: string) => side === 'py' || side === 'ny';

const plain =
	(colour: string): Paint =>
	(side, pen, w, h) =>
		fill(pen, w, h, colour, side.charCodeAt(1));


// --- depth pass: soft fabric folds, edge occlusion, thread sheen, wrinkle height ---
const rnd = (seed: number) => {
	let a = (seed * 9301 + 49297) % 233280;
	return () => ((a = (a * 9301 + 49297) % 233280) / 233280);
};

const folds = (pen: Pen, w: number, h: number, seed: number, kind: 'torso' | 'limb') => {
	const r = rnd(seed + 7);
	pen.save();
	const joint = kind === 'limb' ? [h * 0.5, h * 0.82] : [h * 0.72];
	for (const jy of joint) {
		for (let k = 0; k < 4; k++) {
			const y = jy + (r() - 0.5) * h * 0.2;
			const x0 = -w * 0.05 + r() * w * 0.2;
			const len = w * (0.45 + r() * 0.6);
			const sag = (r() - 0.3) * h * 0.06;
			const g = pen.createLinearGradient(0, y - h * 0.07, 0, y + h * 0.07);
			g.addColorStop(0, 'rgba(0,0,0,0)');
			g.addColorStop(0.45, `rgba(0,0,0,${0.06 + r() * 0.05})`);
			g.addColorStop(0.62, `rgba(255,255,255,${0.05 + r() * 0.08})`);
			g.addColorStop(1, 'rgba(0,0,0,0)');
			pen.fillStyle = g;
			pen.beginPath();
			pen.moveTo(x0, y - h * 0.03);
			pen.quadraticCurveTo(x0 + len / 2, y - h * 0.03 + sag, x0 + len, y - h * 0.03 + sag * 0.4);
			pen.lineTo(x0 + len, y + h * 0.04 + sag * 0.4);
			pen.quadraticCurveTo(x0 + len / 2, y + h * 0.04 + sag, x0, y + h * 0.04);
			pen.closePath();
			pen.fill();
		}
	}
	for (let k = 0; k < 0; k++) {
		const x = r() * w;
		const g = pen.createLinearGradient(x - w * 0.03, 0, x + w * 0.03, 0);
		g.addColorStop(0, 'rgba(0,0,0,0)');
		g.addColorStop(0.5, `rgba(0,0,0,${0.07 + r() * 0.08})`);
		g.addColorStop(1, 'rgba(0,0,0,0)');
		pen.fillStyle = g;
		pen.fillRect(x - w * 0.03, h * (0.1 + r() * 0.3), w * 0.06, h * (0.3 + r() * 0.4));
	}
	// edge occlusion so every box reads as a padded, rounded shell
	const e = Math.min(w, h) * 0.1;
	for (const [x0, y0, x1, y1, rx, ry, rw, rh] of [[0, 0, e, 0, 0, 0, e, h], [w, 0, w - e, 0, w - e, 0, e, h], [0, 0, 0, e, 0, 0, w, e], [0, h, 0, h - e, 0, h - e, w, e]] as number[][]) {
		const g = pen.createLinearGradient(x0, y0, x1, y1);
		g.addColorStop(0, 'rgba(0,0,0,0.1)');
		g.addColorStop(1, 'rgba(0,0,0,0)');
		pen.fillStyle = g;
		pen.fillRect(rx, ry, rw, rh);
	}
	// diagonal thread sheen
	pen.globalAlpha = 0;
	pen.strokeStyle = '#ffffff';
	pen.lineWidth = 1;
	const step = Math.max(2, w / 110);
	for (let x = -h; x < w; x += step) {
		pen.beginPath();
		pen.moveTo(x, 0);
		pen.lineTo(x + h, h);
		pen.stroke();
	}
	pen.restore();
};

const wrinkleHeight = (pen: Pen, w: number, h: number, seed: number, kind: 'torso' | 'limb') => {
	const r = rnd(seed + 31);
	pen.save();
	const joint = kind === 'limb' ? [h * 0.5, h * 0.82] : [h * 0.72, h * 0.4];
	for (const jy of joint) {
		for (let k = 0; k < 5; k++) {
			const y = jy + (r() - 0.5) * h * 0.18;
			const x0 = r() * w * 0.4 - w * 0.05;
			const len = w * (0.4 + r() * 0.6);
			const g = pen.createLinearGradient(0, y - h * 0.06, 0, y + h * 0.06);
			g.addColorStop(0, 'rgba(128,128,128,0)');
			g.addColorStop(0.4, 'rgba(200,200,200,0.5)');
			g.addColorStop(0.62, 'rgba(60,60,60,0.5)');
			g.addColorStop(1, 'rgba(128,128,128,0)');
			pen.fillStyle = g;
			pen.beginPath();
			pen.moveTo(x0, y - h * 0.03);
			pen.quadraticCurveTo(x0 + len / 2, y - h * 0.03 + (r() - 0.4) * h * 0.05, x0 + len, y - h * 0.03);
			pen.lineTo(x0 + len, y + h * 0.03);
			pen.quadraticCurveTo(x0 + len / 2, y + h * 0.03 + (r() - 0.4) * h * 0.05, x0, y + h * 0.03);
			pen.closePath();
			pen.fill();
		}
	}
	pen.restore();
};

const deepen = <T extends {torso?: Paint; sleeve?: Paint; paint?: Paint; bump?: Paint; bumpScale?: number}>(item: T, torsoLike: boolean): T => {
	const kind = torsoLike ? 'torso' : 'limb';
	const wrap = (paint: Paint | undefined, tag: number): Paint | undefined =>
		paint &&
		((side, pen, w, h, ppu) => {
			paint(side, pen, w, h, ppu);
			if (side !== 'py' && side !== 'ny') folds(pen, w, h, side.charCodeAt(0) * 3 + side.charCodeAt(1) + tag, kind);
		});
	const base = item.bump;
	return {
		...item,
		torso: wrap(item.torso, 1),
		sleeve: wrap(item.sleeve, 2),
		paint: wrap(item.paint, 3),
		bump:
			base &&
			((side, pen, w, h, ppu) => {
				base(side, pen, w, h, ppu);
				if (side !== 'py' && side !== 'ny') wrinkleHeight(pen, w, h, side.charCodeAt(0) * 5 + side.charCodeAt(1), kind);
			}),
		bumpScale: (item.bumpScale ?? 1) * 1.15,
	};
};

const TOPS_RAW: Record<string, (g: Trim) => Top> = {
	hoodie: (g) => ({
		length: 1.62,
		cuff: 'rib',
		roughness: 0.85,
		bumpScale: 1.2,
		bump: (_side, pen, w, h, ppu) => weave(pen, w, h, Math.max(3, ppu * 0.016), 26),
		sleeve: plain(g.colour),
		torso: (side, pen, w, h, ppu) => {
			fill(pen, w, h, g.colour, side.charCodeAt(1));
			if (isCap(side)) return;
			const line = tint(g.colour, -0.45);
			band(pen, w, h - HEM * ppu, HEM * ppu, tint(g.colour, -0.08), ppu);
			if (side === 'pz') {
				collar(pen, w, ppu, tint(g.colour, -0.12), tint(g.colour, -0.5));
				outline(pen, [[w * 0.24, h * 0.9], [w * 0.28, h * 0.62], [w * 0.36, h * 0.57], [w * 0.64, h * 0.57], [w * 0.72, h * 0.62], [w * 0.76, h * 0.9]], ppu * 0.018, line);
				chestMark(pen, w, h * 0.78, ppu * 0.8, g);
				for (const [x, lean] of [[0.41, -0.006], [0.59, 0.006]]) {
					outline(pen, [[w * x, ppu * 0.08], [w * (x + lean), ppu * 0.66]], ppu * 0.062, line);
					outline(pen, [[w * x, ppu * 0.08], [w * (x + lean), ppu * 0.62]], ppu * 0.04, g.trim);
					pen.fillStyle = '#5d5a58';
					pen.fillRect(w * x - ppu * 0.024, ppu * 0.6, ppu * 0.048, ppu * 0.08);
				}
			}
			if (side === 'nz') {
				const hood: Point[] = [[w * 0.18, 0], [w * 0.82, 0], [w * 0.76, h * 0.22], [w * 0.6, h * 0.34], [w * 0.4, h * 0.34], [w * 0.24, h * 0.22]];
				blob(pen, hood, tint(g.colour, 0.08));
				outline(pen, hood, ppu * 0.016, line);
			}
		},
	}),
	tee: (g) => ({
		length: 0.82,
		cuff: 'hem',
		roughness: 0.75,
		bumpScale: 0.9,
		bump: (_side, pen, w, h, ppu) => weave(pen, w, h, Math.max(3, ppu * 0.014), 20),
		sleeve: plain(g.colour),
		torso: (side, pen, w, h, ppu) => {
			fill(pen, w, h, g.colour, side.charCodeAt(1));
			if (side === 'pz' || side === 'nz') collar(pen, w, ppu, g.trim, tint(g.colour, -0.4));
			if (side === 'pz') chestMark(pen, w, h, ppu, g);
		},
	}),
	jersey: (g) => ({
		length: 0.82,
		cuff: 'trim',
		roughness: 0.55,
		bumpScale: 1.1,
		bump: (_side, pen, w, h, ppu) => meshHeight(pen, w, h, Math.max(4, ppu * 0.028)),
		sleeve: plain(g.colour),
		torso: (side, pen, w, h, ppu) => {
			fill(pen, w, h, g.colour, side.charCodeAt(1));
			if (isSide(side)) {
				pen.fillStyle = g.trim;
				pen.fillRect(w * 0.4, 0, w * 0.2, h);
			}
			if (side !== 'pz' && side !== 'nz') return;
			collar(pen, w, ppu, g.trim, tint(g.colour, -0.4));
			words(pen, g.text ?? '7', w / 2, h * 0.54, ppu * (side === 'pz' ? 0.72 : 0.92), g.second, tint(g.colour, -0.5));
			if (side === 'pz') EMBLEMS[g.emblem ?? 'shield'](pen, w * 0.76, h * 0.22, ppu * 0.13, '#f2c94c');
		},
	}),
	stripes: (g) => ({
		length: 0.86,
		cuff: 'hem',
		roughness: 0.75,
		bumpScale: 0.9,
		bump: (_side, pen, w, h, ppu) => ribsHeight(pen, w, h, Math.max(4, ppu * 0.04), true, 30),
		sleeve: (_side, pen, w, h, ppu) => stripes(pen, w, h, ppu, g.trim, g.colour, 0.24, 0.3),
		torso: (side, pen, w, h, ppu) => {
			stripes(pen, w, h, ppu, g.trim, g.colour, 0.24);
			if (side === 'pz' || side === 'nz') collar(pen, w, ppu, g.trim, tint(g.trim, -0.4));
		},
	}),
	// a long dark coat closed to the neck, one stitched gold edge down the front
	tunic: (g) => ({
		length: 2.5,
		cuff: 'rib',
		roughness: 0.93,
		bumpScale: 1.6,
		bump: (_side, pen, w, h, ppu) => weave(pen, w, h, Math.max(3, ppu * 0.02), 70),
		sleeve: (_side, pen, w, h) => fill(pen, w, h, g.colour, 5),
		torso: (side, pen, w, h, ppu) => {
			fill(pen, w, h, g.colour, 5);
			if (isCap(side)) return;
			band(pen, w, 0, 0.16 * ppu, tint(g.colour, 0.08), ppu);
			if (side === 'pz') outline(pen, [[w * 0.62, 0.16 * ppu], [w * 0.56, h * 0.42], [w * 0.57, h]], ppu * 0.03, g.trim, false);
		},
	}),
	// smooth woven cloth, each with its own cut, so that no two roles share a silhouette or a front
	doublet: (g) => ({
		length: 2.5, cuff: 'trim', roughness: 0.72, bumpScale: 0.5,
		bump: (side, pen, w, h) => noiseHeight(pen, w, h, side.charCodeAt(1), 0.1),
		sleeve: (_side, pen, w, h) => fill(pen, w, h, g.colour, 5),
		torso: (side, pen, w, h, ppu) => {
			fill(pen, w, h, g.colour, 5);
			if (side !== 'pz') return;
			shape(pen, [[w * 0.36, 0], [w * 0.64, 0], [w * 0.5, h * 0.36]], tint(g.colour, 0.38), g.trim, ppu * 0.035);
			outline(pen, [[w * 0.5, h * 0.36], [w * 0.5, h]], ppu * 0.03, g.trim, false);
			for (const y of [0.46, 0.58, 0.7]) for (const x of [0.43, 0.57]) shape(pen, [[w * x, h * y - ppu * 0.05], [w * x + ppu * 0.05, h * y], [w * x, h * y + ppu * 0.05], [w * x - ppu * 0.05, h * y]], g.trim);
			outline(pen, [[w * 0.08, h * 0.93], [w * 0.92, h * 0.93]], ppu * 0.05, g.trim, false);
		},
	}),
	coat: (g) => ({
		length: 2.7, cuff: 'trim', roughness: 0.55, bumpScale: 0.5,
		bump: (side, pen, w, h) => noiseHeight(pen, w, h, side.charCodeAt(1), 0.08),
		sleeve: (_side, pen, w, h) => fill(pen, w, h, g.colour, 5),
		torso: (side, pen, w, h, ppu) => {
			fill(pen, w, h, g.colour, 5);
			if (side !== 'pz') return;
			for (const s of [-1, 1]) shape(pen, [[w * (0.5 + s * 0.08), 0], [w * (0.5 + s * 0.4), 0], [w * (0.5 + s * 0.22), h * 0.22], [w * (0.5 + s * 0.3), h * 0.26], [w * (0.5 + s * 0.03), h * 0.52]], tint(g.colour, 0.14), g.trim, ppu * 0.025);
			for (const y of [0.58, 0.7, 0.82]) for (const x of [0.39, 0.61]) shape(pen, [[w * x - ppu * 0.05, h * y - ppu * 0.05], [w * x + ppu * 0.05, h * y - ppu * 0.05], [w * x + ppu * 0.05, h * y + ppu * 0.05], [w * x - ppu * 0.05, h * y + ppu * 0.05]], g.trim);
			outline(pen, [[w * 0.5, h * 0.52], [w * 0.5, h]], ppu * 0.025, tint(g.colour, -0.45), false);
		},
	}),
	robe: (g) => ({
		length: 2.7, cuff: 'hem', roughness: 0.9, bumpScale: 0.8,
		bump: (side, pen, w, h) => noiseHeight(pen, w, h, side.charCodeAt(1), 0.18),
		sleeve: (_side, pen, w, h) => fill(pen, w, h, g.colour, 5),
		torso: (side, pen, w, h, ppu) => {
			fill(pen, w, h, g.colour, 5);
			if (isCap(side)) return;
			for (const x of [0.12, 0.22, 0.78, 0.88]) outline(pen, [[w * x, h * 0.3], [w * (x + (x - 0.5) * 0.12), h]], ppu * 0.035, tint(g.colour, -0.3), false);
			outline(pen, [[w * 0.04, h * 0.95], [w * 0.96, h * 0.95]], ppu * 0.09, g.trim, false);
		},
	}),
	longcoat: (g) => ({
		length: 2.8, cuff: 'trim', roughness: 0.45, bumpScale: 0.4,
		bump: (side, pen, w, h) => noiseHeight(pen, w, h, side.charCodeAt(1), 0.06),
		sleeve: (_side, pen, w, h) => fill(pen, w, h, g.colour, 5),
		torso: (side, pen, w, h, ppu) => {
			fill(pen, w, h, g.colour, 5);
			if (side !== 'pz') return;
			shape(pen, [[w * 0.5, 0], [w * 0.74, 0], [w * 0.34, h], [w * 0.2, h]], tint(g.colour, 0.1), g.trim, ppu * 0.02);
			for (const [x, y] of [[0.57, 0.2], [0.49, 0.42], [0.41, 0.64]]) outline(pen, [[w * x - ppu * 0.14, h * y], [w * x + ppu * 0.14, h * y]], ppu * 0.06, g.trim, false);
		},
	}),
	knit: (g) => ({
		length: 1.62,
		cuff: 'rib',
		roughness: 0.95,
		bumpScale: 2,
		bump: (_side, pen, w, h, ppu) => cable(pen, w, h, ppu, '#a0a0a0'),
		sleeve: (_side, pen, w, h, ppu) => cable(pen, w, h, ppu, g.colour),
		torso: (side, pen, w, h, ppu) => {
			cable(pen, w, h, ppu, g.colour);
			if (isCap(side)) return;
			band(pen, w, h - HEM * ppu, HEM * ppu, tint(g.colour, -0.08), ppu);
			if (side === 'pz' || side === 'nz') collar(pen, w, ppu, g.trim, tint(g.colour, -0.5));
			if (side === 'pz') chestMark(pen, w, h, ppu, g);
		},
	}),
	plaid: (g) => ({
		length: 1.62,
		cuff: 'hem',
		roughness: 0.85,
		bumpScale: 1.1,
		bump: (_side, pen, w, h, ppu) => twillHeight(pen, w, h, Math.max(4, ppu * 0.026)),
		sleeve: (_side, pen, w, h, ppu) => plaid(pen, w, h, ppu, g.colour, tint(g.colour, -0.55), g.trim),
		torso: (side, pen, w, h, ppu) => {
			plaid(pen, w, h, ppu, g.colour, tint(g.colour, -0.55), g.trim);
			if (side !== 'pz') return;
			const line = tint(g.colour, -0.65);
			for (const s of [-1, 1]) shape(pen, [[w / 2, ppu * 0.3], [w / 2 + s * ppu * 0.12, 0], [w / 2 + s * ppu * 0.62, 0], [w / 2 + s * ppu * 0.5, ppu * 0.34]], tint(g.colour, -0.12), line, ppu * 0.016);
			outline(pen, [[w / 2 + ppu * 0.1, ppu * 0.3], [w / 2 + ppu * 0.1, h]], ppu * 0.016, line);
			for (let y = ppu * 0.5; y < h; y += ppu * 0.38) disc(pen, w / 2, y, ppu * 0.034, '#f3ead6');
			outline(pen, [[w * 0.66, h * 0.26], [w * 0.88, h * 0.26], [w * 0.88, h * 0.46], [w * 0.77, h * 0.5], [w * 0.66, h * 0.46]], ppu * 0.016, line, true);
		},
	}),
	blazer: (g) => ({
		length: 1.7,
		cuff: 'hem',
		roughness: 0.7,
		bumpScale: 1,
		bump: (_side, pen, w, h, ppu) => twillHeight(pen, w, h, Math.max(4, ppu * 0.02)),
		sleeve: (side, pen, w, h, ppu) => {
			fill(pen, w, h, g.colour, side.charCodeAt(1));
			if (side === 'nz' || side === 'pz') for (const y of [1.42, 1.54]) disc(pen, w * 0.84, y * ppu, ppu * 0.034, '#e0b54a');
		},
		torso: (side, pen, w, h, ppu) => {
			fill(pen, w, h, g.colour, side.charCodeAt(1));
			if (side !== 'pz') return;
			const line = tint(g.colour, -0.6);
			const thin = ppu * 0.016;
			shape(pen, [[w * 0.28, 0], [w * 0.72, 0], [w * 0.5, h * 0.82]], '#f2f4f8');
			for (const s of [-1, 1]) {
				const m = (v: number) => w * (0.5 + s * v);
				shape(pen, [[m(0.03), h * 0.03], [m(0.1), 0], [m(0.23), 0], [m(0.16), h * 0.15]], '#ffffff', '#8f9bb5', thin * 0.8);
				shape(pen, [[m(0.22), 0], [m(0.34), 0], [m(0.36), h * 0.22], [m(0.31), h * 0.27], [m(0.34), h * 0.36], [m(0), h * 0.84]], tint(g.colour, 0.02), line, thin);
			}
			const knot: Point[] = [[w * 0.465, h * 0.02], [w * 0.535, h * 0.02], [w * 0.52, h * 0.11], [w * 0.48, h * 0.11]];
			const tail: Point[] = [[w * 0.48, h * 0.11], [w * 0.52, h * 0.11], [w * 0.545, h * 0.64], [w * 0.5, h * 0.74], [w * 0.455, h * 0.64]];
			pen.save();
			pen.beginPath();
			for (const p of [...knot.slice(0, 3), tail[2], tail[3], tail[4], knot[3]]) pen.lineTo(...p);
			pen.closePath();
			pen.clip();
			pen.fillStyle = g.trim;
			pen.fillRect(0, 0, w, h);
			pen.strokeStyle = tint(g.trim, -0.6);
			pen.lineWidth = ppu * 0.05;
			for (let y = -h * 0.2; y < h; y += ppu * 0.14) {
				pen.beginPath();
				pen.moveTo(w * 0.4, y);
				pen.lineTo(w * 0.6, y + w * 0.14);
				pen.stroke();
			}
			pen.restore();
			for (const edge of [knot, tail]) outline(pen, edge, thin, tint(g.trim, -0.7), true);
			outline(pen, [[w * 0.5, h * 0.84], [w * 0.5, h]], thin, line);
			outline(pen, [[w * 0.1, h * 0.74], [w * 0.3, h * 0.7]], ppu * 0.026, line);
			outline(pen, [[w * 0.7, h * 0.7], [w * 0.9, h * 0.74]], ppu * 0.026, line);
			disc(pen, w * 0.5, h * 0.92, ppu * 0.045, '#e0b54a');
			EMBLEMS[g.emblem ?? 'shield'](pen, w * 0.8, h * 0.45, ppu * 0.17, '#e8bb4b');
		},
	}),
	puffer: (g) => {
		const puffed = (pen: Pen, w: number, h: number, ppu: number, seed: number) => quilt(pen, puffs(pen, w, h, g.colour, tint(g.colour, 0.28), tint(g.colour, -0.38), seed, ppu * 1.35), ppu * 0.008, tint(g.colour, -0.5), ppu * 0.03);
		return {
			length: 1.62,
			cuff: 'rib',
			roughness: 0.5,
			bumpScale: 2.4,
			bump: (side, pen, w, h, ppu) => quilt(pen, puffs(pen, w, h, '#a0a0a0', '#f2f2f2', '#262626', side.charCodeAt(1), ppu * 1.35), ppu * 0.014, '#202020', ppu * 0.03),
			sleeve: (side, pen, w, h, ppu) => puffed(pen, w, h, ppu, side.charCodeAt(1)),
			torso: (side, pen, w, h, ppu) => {
				puffed(pen, w, h, ppu, side.charCodeAt(1));
				if (isCap(side)) return;
				band(pen, w, h - HEM * ppu, HEM * ppu, tint(g.colour, -0.55), ppu);
				if (side !== 'pz') return;
				shape(pen, [[w * 0.36, 0], [w * 0.64, 0], [w * 0.62, h], [w * 0.38, h]], '#f4f4f2', '#1c1c20', ppu * 0.018);
				for (const s of [-1, 1]) shape(pen, [[w * (0.5 + s * 0.14), 0], [w * (0.5 + s * 0.36), 0], [w * (0.5 + s * 0.26), h * 0.34], [w * (0.5 + s * 0.13), h * 0.62]], g.trim, '#1c1c20', ppu * 0.018);
			},
		};
	},
	raincoat: (g) => ({
		length: 1.7,
		cuff: 'trim',
		roughness: 0.48,
		bumpScale: 0.5,
		bump: (side, pen, w, h) => noiseHeight(pen, w, h, side.charCodeAt(1), 0.12),
		sleeve: plain(g.colour),
		torso: (side, pen, w, h, ppu) => {
			fill(pen, w, h, g.colour, side.charCodeAt(1));
			const line = tint(g.colour, -0.5);
			if (side === 'nz') collar(pen, w, ppu * 1.4, tint(g.colour, 0.1), line);
			if (side !== 'pz') return;
			collar(pen, w, ppu, tint(g.colour, 0.14), '#f4f4f2');
			shape(pen, [[w * 0.43, ppu * 0.12], [w * 0.57, ppu * 0.12], [w * 0.57, h], [w * 0.43, h]], tint(g.colour, 0.08), line, ppu * 0.016);
			for (const y of [0.26, 0.48, 0.7, 0.9]) disc(pen, w * 0.5, h * y, ppu * 0.05, '#3b3f48');
			for (const x of [0.12, 0.64]) shape(pen, [[w * x, h * 0.62], [w * (x + 0.24), h * 0.62], [w * (x + 0.24), h * 0.7], [w * x, h * 0.7]], tint(g.colour, 0.1), line, ppu * 0.016);
		},
	}),
	overalls: (g) => ({
		length: 0.86,
		cuff: 'hem',
		roughness: 0.82,
		bumpScale: 1.1,
		bump: (_side, pen, w, h, ppu) => twillHeight(pen, w, h, Math.max(4, ppu * 0.024)),
		sleeve: (_side, pen, w, h, ppu) => stripes(pen, w, h, ppu, g.trim, g.second, 0.24),
		torso: (side, pen, w, h, ppu) => {
			stripes(pen, w, h, ppu, g.trim, g.second, 0.24);
			if (side === 'py') return;
			const line = tint(g.colour, -0.45);
			pen.fillStyle = g.colour;
			pen.fillRect(0, h * 0.62, w, h);
			if (isSide(side)) return;
			shape(pen, [[w * 0.2, h * 0.3], [w * 0.8, h * 0.3], [w * 0.86, h * 0.66], [w * 0.14, h * 0.66]], g.colour);
			for (const x of [0.2, 0.66]) shape(pen, [[w * x, 0], [w * (x + 0.14), 0], [w * (x + 0.14), h * 0.36], [w * x, h * 0.36]], g.colour, line, ppu * 0.016);
			outline(pen, [[0, h * 0.62], [w * 0.14, h * 0.62], [w * 0.2, h * 0.3], [w * 0.8, h * 0.3], [w * 0.86, h * 0.62], [w, h * 0.62]], ppu * 0.016, line);
			shape(pen, [[w * 0.34, h * 0.46], [w * 0.66, h * 0.46], [w * 0.66, h * 0.68], [w * 0.5, h * 0.73], [w * 0.34, h * 0.68]], tint(g.colour, 0.06), '#e8b45c', ppu * 0.014);
			for (const x of [0.27, 0.73]) disc(pen, w * x, h * 0.34, ppu * 0.05, '#f2c94c');
		},
	}),
};

export type Leg = {length: number; paint: Paint; bump: Paint; roughness: number; flare?: number};

const LEGS_RAW: Record<string, (g: Trim) => Leg> = {
	jeans: (g) => ({
		length: 1.74,
		roughness: 0.85,
		bump: (_side, pen, w, h, ppu) => twillHeight(pen, w, h, Math.max(4, ppu * 0.02)),
		paint: (side, pen, w, h, ppu) => {
			fill(pen, w, h, g.colour, side.charCodeAt(1));
			if (isCap(side)) return;
			const worn = pen.createRadialGradient(w / 2, h * 0.45, ppu * 0.05, w / 2, h * 0.45, h * 0.5);
			worn.addColorStop(0, 'rgba(255,255,255,0.07)');
			worn.addColorStop(1, 'rgba(255,255,255,0)');
			pen.fillStyle = worn;
			pen.fillRect(0, 0, w, h);
			pen.save();
			pen.setLineDash([ppu * 0.035, ppu * 0.02]);
			if (side === 'nz') outline(pen, [[w * 0.24, h * 0.1], [w * 0.76, h * 0.1], [w * 0.76, h * 0.34], [w * 0.5, h * 0.4], [w * 0.24, h * 0.34]], ppu * 0.02, '#e0a25a', true);
			if (side === 'pz') outline(pen, [[w * 0.08, h * 0.16], [w * 0.4, h * 0.13], [w * 0.6, 0]], ppu * 0.02, '#e0a25a');
			pen.restore();
			pen.fillStyle = tint(g.colour, 0.2);
			pen.fillRect(0, h - ppu * 0.14, w, ppu * 0.14);
			pen.fillStyle = tint(g.colour, -0.4);
			pen.fillRect(0, h - ppu * 0.15, w, ppu * 0.016);
		},
	}),
	shorts: (g) => ({
		length: 0.96,
		roughness: 0.78,
		bump: (_side, pen, w, h, ppu) => twillHeight(pen, w, h, Math.max(4, ppu * 0.026)),
		paint: (side, pen, w, h, ppu) => {
			fill(pen, w, h, g.colour, side.charCodeAt(1));
			if (isCap(side)) return;
			pen.fillStyle = g.trim;
			if (isSide(side)) pen.fillRect(w * 0.42, 0, w * 0.16, h);
			pen.fillRect(0, h - ppu * 0.07, w, ppu * 0.07);
		},
	}),
	trousers: (g) => ({
		length: 1.76,
		roughness: 0.8,
		bump: (_side, pen, w, h, ppu) => twillHeight(pen, w, h, Math.max(4, ppu * 0.022)),
		paint: (side, pen, w, h, ppu) => {
			fill(pen, w, h, g.colour, side.charCodeAt(1));
			if (side === 'pz' || side === 'nz') outline(pen, [[w / 2, ppu * 0.05], [w / 2, h]], ppu * 0.014, tint(g.colour, -0.35));
		},
	}),
	track: (g) => ({
		length: 1.74,
		roughness: 0.6,
		bump: (side, pen, w, h) => noiseHeight(pen, w, h, side.charCodeAt(1), 0.16),
		paint: (side, pen, w, h) => {
			fill(pen, w, h, g.colour, side.charCodeAt(1));
			if (!isSide(side)) return;
			pen.fillStyle = g.trim;
			for (const x of [0.3, 0.47, 0.64]) pen.fillRect(w * x, 0, w * 0.08, h);
		},
	}),
	skirt: (g) => ({
		length: 0.9,
		flare: 1.1,
		roughness: 0.8,
		bump: (side, pen, w, h, ppu) => (isCap(side) ? undefined : ribsHeight(pen, w, h, ppu * 0.25, false, 60)),
		paint: (side, pen, w, h, ppu) => {
			plaid(pen, w, h, ppu, g.colour, tint(g.colour, -0.45), g.trim);
			if (isCap(side)) return;
			for (let x = 0; x < w; x += ppu * 0.25) {
				const fold = pen.createLinearGradient(x, 0, x + ppu * 0.25, 0);
				fold.addColorStop(0, 'rgba(0,0,0,0.35)');
				fold.addColorStop(0.35, 'rgba(0,0,0,0)');
				fold.addColorStop(1, 'rgba(255,255,255,0.1)');
				pen.fillStyle = fold;
				pen.fillRect(x, 0, ppu * 0.25, h);
			}
		},
	}),
};

export const TOPS: Record<string, (g: Trim) => Top> = Object.fromEntries(Object.entries(TOPS_RAW).map(([k, f]) => [k, (g: Trim) => deepen(f(g), true)]));
export const LEGS: Record<string, (g: Trim) => Leg> = Object.fromEntries(Object.entries(LEGS_RAW).map(([k, f]) => [k, (g: Trim) => deepen(f(g), false)]));
