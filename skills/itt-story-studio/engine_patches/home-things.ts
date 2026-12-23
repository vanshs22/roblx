import {Color, CylinderGeometry, DoubleSide, Group, IcosahedronGeometry, Mesh, MeshBasicMaterial, MeshPhysicalMaterial, type MeshStandardMaterial, Shape, ExtrudeGeometry, SphereGeometry, TorusGeometry} from 'three';
import {solid, STUD} from './body';
import {bootShape} from './feet';
import {birdShape} from './flocks';
import {tint} from './garments';
import {at, ball, box, group, METAL, painted, plain, post, type ThingMaker} from './parts';
import {seeded} from './pen';

const PORCELAIN = {metalness: 0.02, roughness: 0.16};
const CHROME = {metalness: 0.85, roughness: 0.22};

const foam = (w: number, d: number, seed: number, heaps: number) => {
	const roll = seeded(seed * 29 + 4);
	const white = new MeshPhysicalMaterial({color: '#f8fcff', roughness: 0.35, clearcoat: 0.6});
	const g = new Group();
	for (let i = 0; i < heaps; i++) {
		const edge = roll() < 0.6;
		const size = 0.055 + roll() * 0.085;
		const x = (roll() - 0.5) * w;
		const z = (edge ? (roll() < 0.5 ? -1 : 1) * (0.34 + roll() * 0.14) : roll() - 0.5) * d;
		g.add(at(solid(new SphereGeometry(size, 14, 10), white), x, roll() * 0.05, z));
	}
	return g;
};

const outline = (points: [number, number][], depth: number, colour: string) => {
	const shape = new Shape();
	points.forEach(([x, y], i) => (i ? shape.lineTo(x, y) : shape.moveTo(x, y)));
	const geometry = new ExtrudeGeometry(shape, {depth, bevelEnabled: false});
	geometry.translate(0, 0, -depth / 2);
	return solid(geometry, plain(colour, 0.4, {metalness: 0.6}));
};

const COCKEREL: [number, number][] = [[-0.5, 0.1], [-0.62, 0.34], [-0.6, 0.6], [-0.42, 0.72], [-0.36, 0.46], [-0.2, 0.34], [0.04, 0.36], [0.14, 0.56], [0.12, 0.72], [0.2, 0.84], [0.25, 0.74], [0.31, 0.84], [0.35, 0.72], [0.36, 0.64], [0.48, 0.58], [0.36, 0.54], [0.34, 0.42], [0.3, 0.2], [0.14, 0.04], [-0.2, 0.02]];

const bootOf = (colour: string, trim: string, side: 1 | -1) => {
	const boot = bootShape(colour, trim, 1.15, side, {wide: 0.98, deep: 0.92, high: 1.5, hollow: true});
	boot.position.y = 2.02 + 0.115;
	const g = group(boot);
	g.scale.setScalar(STUD);
	return g;
};

export const HOME_THINGS: Record<string, ThingMaker> = {
	bathtub: (o) => {
		const [w, , d] = o.size ?? [1.9, 0, 0.92];
		const white = plain(o.colour ?? '#f7f6f2', 0.16, PORCELAIN);
		const h = 0.6;
		const g = group(at(box(w, h, 0.09, white, 0.04), 0, h / 2 + 0.1, d / 2), at(box(w, h, 0.09, white, 0.04), 0, h / 2 + 0.1, -d / 2), at(box(0.09, h, d, white, 0.04), -w / 2, h / 2 + 0.1, 0), at(box(0.09, h, d, white, 0.04), w / 2, h / 2 + 0.1, 0), at(box(w, 0.08, d, white, 0.03), 0, 0.14, 0));
		for (const z of [-d / 2, d / 2]) g.add(at(box(w + 0.16, 0.08, 0.17, white, 0.04), 0, h + 0.11, z));
		for (const x of [-w / 2, w / 2]) g.add(at(box(0.17, 0.08, d + 0.16, white, 0.04), x, h + 0.11, 0));
		const gold = plain(o.trim ?? '#d8a63c', 0.3, METAL);
		for (const x of [-w / 2 + 0.16, w / 2 - 0.16]) for (const z of [-d / 2 + 0.1, d / 2 - 0.1]) g.add(at(ball(0.075, gold), x, 0.07, z));
		g.add(at(box(w - 0.1, 0.02, d - 0.1, plain('#8fd2e6', 0.1), 0.005), 0, 0.53, 0), at(foam(w - 0.22, d - 0.22, o.seed, 90), 0, 0.56, 0));
		return g;
	},
	sink: (o) => {
		const white = plain(o.colour ?? '#f7f6f2', 0.16, PORCELAIN);
		const chrome = plain('#d4dade', 0.2, CHROME);
		const tap = at(solid(new TorusGeometry(0.09, 0.02, 10, 20, Math.PI), chrome), 0, 1.0, -0.06, Math.PI / 2);
		return group(at(post(0.11, 0.72, white, 0.09), 0, 0.36, -0.05), at(box(0.66, 0.2, 0.48, white, 0.08), 0, 0.8, 0), at(solid(new CylinderGeometry(0.2, 0.16, 0.04, 28), plain('#cfe3ea', 0.2)), 0, 0.89, 0.04), at(post(0.02, 0.14, chrome, 0.02), 0, 0.94, -0.15), tap);
	},
	toilet: (o) => {
		const white = plain(o.colour ?? '#f7f6f2', 0.16, PORCELAIN);
		return group(at(box(0.34, 0.36, 0.42, white, 0.08), 0, 0.2, 0.04), at(box(0.44, 0.1, 0.54, white, 0.05), 0, 0.42, 0.08), at(box(0.46, 0.05, 0.5, plain(o.trim ?? '#c98c52', 0.5), 0.02), 0, 0.49, 0.1), at(box(0.5, 0.46, 0.2, white, 0.05), 0, 0.68, -0.22), at(ball(0.03, plain('#d4dade', 0.2, CHROME)), 0.16, 0.93, -0.2));
	},
	mirror: (o) => {
		const [w, h] = o.size ?? [0.8, 1.0, 0];
		const glass = painted(w, h, (pen, pw, ph) => {
			const sheen = pen.createLinearGradient(0, 0, pw, ph);
			sheen.addColorStop(0, '#dcebf2');
			sheen.addColorStop(0.5, '#a9c8d6');
			sheen.addColorStop(1, '#86aabb');
			pen.fillStyle = sheen;
			pen.fillRect(0, 0, pw, ph);
			pen.fillStyle = 'rgba(255,255,255,0.45)';
			pen.beginPath();
			pen.moveTo(pw * 0.1, ph * 0.7);
			pen.lineTo(pw * 0.6, 0);
			pen.lineTo(pw * 0.78, 0);
			pen.lineTo(pw * 0.1, ph * 0.95);
			pen.fill();
		}, 360, 0.1);
		return group(box(w + 0.12, h + 0.12, 0.05, o.colour ?? '#e0b04a', 0.03), at(glass, 0, 0, 0.03));
	},
	towel_rail: (o) => {
		const cloth = o.colour ?? '#e4573d';
		return group(at(post(0.018, 0.9, plain('#d4dade', 0.2, CHROME), 0.018), 0, 0, 0.1), at(box(0.5, 0.7, 0.05, cloth, 0.02, 0.98), 0, -0.34, 0.12), at(box(0.5, 0.07, 0.055, tint(cloth, 0.55), 0.01, 0.98), 0, -0.56, 0.12));
	},
	backpack: (o) => {
		const main = o.colour ?? '#3f7fc4', dark = o.trim ?? '#27507f';
		const g = group(at(box(0.4, 0.46, 0.2, main, 0.07), 0, 0.23, 0), at(box(0.3, 0.2, 0.09, dark, 0.04), 0, 0.15, -0.13), at(box(0.42, 0.13, 0.22, dark, 0.05), 0, 0.42, -0.005), at(box(0.05, 0.05, 0.03, '#f2c14e', 0.012), 0, 0.35, -0.12));
		for (const x of [-0.12, 0.12]) g.add(at(box(0.06, 0.4, 0.035, dark, 0.015), x, 0.24, 0.112));
		return g;
	},
	sack: (o) => {
		const cloth = o.colour ?? '#c9a26b';
		const body = ball(0.24, cloth, 0.95);
		body.scale.set(1, 0.95, 0.85);
		const knot = at(new Group(), 0, 0.43, 0);
		for (let i = 0; i < 5; i++) knot.add(at(ball(0.055, cloth, 0.95), Math.cos(i * 1.26) * 0.05, 0.05, Math.sin(i * 1.26) * 0.05));
		const cord = at(solid(new TorusGeometry(0.06, 0.018, 8, 20), plain(o.trim ?? '#7a4a22', 0.9)), 0, 0.42, 0);
		cord.rotation.x = Math.PI / 2;
		return group(at(body, 0, 0.225, 0), knot, cord);
	},
	rubber_duck: (o) => {
		const duck = birdShape(o.colour ?? '#ffd23a', '#f2802a').all;
		for (const leg of duck.children.slice(1)) leg.visible = false;
		duck.position.y = -0.14;
		const g = group(duck);
		g.scale.setScalar(0.62);
		return g;
	},
	bird: (o) => {
		const g = group(birdShape(o.colour ?? '#8d97a8').all);
		g.scale.setScalar(1.2);
		return g;
	},
	boot: (o) => bootOf(o.colour ?? '#7d8899', o.trim ?? '#c99a3c', 1),
	boots: (o) => group(at(bootOf(o.colour ?? '#7d8899', o.trim ?? '#c99a3c', 1), 0.22, 0, 0, 0.12), at(bootOf(o.colour ?? '#7d8899', o.trim ?? '#c99a3c', -1), -0.22, 0, 0, -0.08)),
	straw_hat: (o) => {
		const straw = plain(o.colour ?? '#e6c987', 0.9, {side: DoubleSide});
		return group(at(post(0.24, 0.02, straw, 0.42, 36), 0, 0.02, 0), at(post(0.23, 0.17, straw, 0.19, 32), 0, 0.1, 0), at(post(0.235, 0.05, plain(o.trim ?? '#c8322b', 0.8), 0.23, 32), 0, 0.06, 0));
	},
	rope_coil: (o) => {
		const colour = o.colour ?? '#d9b377';
		const g = new Group();
		for (let i = 0; i < 5; i++) {
			const turn = at(solid(new TorusGeometry(0.2 + (i % 2) * 0.022, 0.036, 10, 34), plain(i % 2 ? tint(colour, -0.18) : colour, 0.95)), 0, 0.26, (i - 2) * 0.045);
			turn.scale.y = 1.12;
			g.add(turn);
		}
		g.add(at(box(0.1, 0.15, 0.27, '#6e4430', 0.03), 0, 0.48, 0));
		return g;
	},
	moon: () => {
		const face = painted(2, 2, (pen, w) => {
			const roll = seeded(12);
			pen.beginPath();
			pen.arc(w / 2, w / 2, w * 0.495, 0, 7);
			pen.fillStyle = '#fff6d8';
			pen.fill();
			pen.clip();
			for (let i = 0; i < 13; i++) {
				const [x, y, r] = [w * (0.15 + roll() * 0.7), w * (0.15 + roll() * 0.7), w * (0.025 + roll() * 0.07)];
				pen.beginPath();
				pen.arc(x, y, r, 0, 7);
				pen.fillStyle = 'rgba(214, 196, 150, 0.6)';
				pen.fill();
			}
		});
		const disc = new Mesh(face.geometry, new MeshBasicMaterial({map: (face.material as MeshStandardMaterial).map, transparent: true, fog: false, color: new Color(1.15, 1.15, 1.15)}));
		disc.userData.flat = true;
		return group(disc);
	},
	blanket: (o) => {
		const [w, h, d] = o.size ?? [1.3, 0.34, 1.2];
		const colour = o.colour ?? '#3f74b8';
		const cloth = painted(w, d, (pen, pw, ph) => {
			pen.fillStyle = colour;
			pen.fillRect(0, 0, pw, ph);
			const step = pw / 6;
			for (let x = 0; x < 6; x++) {
				for (let y = 0; y * step < ph; y++) {
					if ((x + y) % 2) continue;
					pen.fillStyle = o.trim ?? tint(colour, 0.3);
					pen.fillRect(x * step, y * step, step, step);
				}
			}
		});
		cloth.rotation.x = -Math.PI / 2;
		const body = box(w + 0.02, h, d + 0.02, plain(colour, 0.98), 0.08);
		return group(at(body, 0, h / 2, 0), at(cloth, 0, h + 0.004, 0), at(box(w + 0.04, 0.05, 0.16, tint(colour, 0.7), 0.02, 0.98), 0, h - 0.01, -d / 2 + 0.08));
	},
	weathervane: (o) => {
		const iron = plain('#39424f', 0.4, {metalness: 0.6});
		const gold = o.colour ?? '#e8b440';
		const spinner = new Group();
		spinner.name = 'spinner';
		const arrow = group(box(1.9, 0.07, 0.07, plain(gold, 0.3, METAL), 0.02), at(outline([[0, -0.18], [0.36, 0], [0, 0.18]], 0.07, gold), 0.92, 0, 0), at(outline([[0, -0.2], [-0.34, -0.2], [-0.2, 0], [-0.34, 0.2], [0, 0.2], [0.12, 0]], 0.07, gold), -0.88, 0, 0));
		const cockerel = outline(COCKEREL, 0.09, o.trim ?? '#d8432f');
		cockerel.scale.setScalar(1.15);
		spinner.add(arrow, at(cockerel, 0, 0.03, 0), at(ball(0.09, plain(gold, 0.3, METAL)), 0, 0, 0));
		const g = group(at(post(0.05, 1.5, iron, 0.035), 0, 0.75, 0), at(ball(0.12, plain(gold, 0.3, METAL)), 0, 0.5, 0), at(spinner, 0, 1.52, 0));
		for (const turn of [0, Math.PI / 2]) g.add(at(box(1.1, 0.045, 0.045, iron, 0.01), 0, 0.9, 0, turn));
		return g;
	},
	chimney: (o) => {
		const g = group(at(box(0.8, 1.5, 0.8, o.colour ?? '#8d4a3a', 0.03, 0.95), 0, 0.75, 0), at(box(0.95, 0.16, 0.95, '#b9ac9c', 0.03, 0.9), 0, 1.52, 0));
		for (const x of [-0.18, 0.18]) g.add(at(post(0.12, 0.34, '#c96a3c', 0.1), x, 1.76, 0));
		return g;
	},
	oven: (o) => {
		const brick = o.colour ?? '#b4614a';
		const glow = plain('#ff9a3d', 0.6, {emissive: '#ff7a1e', emissiveIntensity: 1.6});
		return group(at(box(1.7, 1.9, 0.9, brick, 0.04, 0.95), 0, 0.95, 0), at(box(1.0, 0.62, 0.06, '#2a1c18', 0.2), 0, 1.0, 0.44), at(box(0.8, 0.3, 0.05, glow, 0.1), 0, 0.88, 0.46), at(box(1.85, 0.14, 1.05, '#d9d0c0', 0.03), 0, 1.92, 0.02), at(box(0.7, 1.4, 0.6, brick, 0.03, 0.95), 0, 2.6, -0.05));
	},
	bread: (o) => {
		const crust = plain(o.colour ?? '#c98536', 0.75);
		const g = new Group();
		for (let i = 0; i < 3; i++) {
			const loaf = at(solid(new IcosahedronGeometry(0.17, 4), crust), -0.3 + i * 0.3, 0.1, (i % 2) * 0.06);
			loaf.scale.set(0.95, 0.62, 1.15);
			g.add(loaf);
			for (const z of [-0.07, 0.02, 0.11]) g.add(at(box(0.16, 0.02, 0.025, '#f3dca8', 0.008), -0.3 + i * 0.3, 0.2, z + (i % 2) * 0.06, 0.4));
		}
		return g;
	},
	lunchbox: (o) => {   // an old tin box: a dent, a scratch, a handle
		const main = o.colour ?? '#ff8a1f', dark = o.trim ?? '#7a3b0c';
		const g = group(at(box(0.38, 0.26, 0.2, main, 0.05), 0, 0.13, 0), at(box(0.39, 0.02, 0.21, dark, 0.005), 0, 0.17, 0), at(box(0.13, 0.03, 0.03, dark, 0.012), 0, 0.34, 0), at(box(0.06, 0.06, 0.03, '#f7e7b8', 0.01), 0, 0.17, 0.1), at(box(0.12, 0.09, 0.012, tint(main, -0.35), 0.03), -0.09, 0.07, 0.097), at(box(0.09, 0.012, 0.01, '#f7e7b8', 0.003), 0.1, 0.07, 0.1, 0.5));
		for (const x of [-0.06, 0.06]) g.add(at(box(0.025, 0.09, 0.025, dark, 0.01), x, 0.3, 0));
		g.scale.setScalar(1.4);
		return group(g);
	},
};
