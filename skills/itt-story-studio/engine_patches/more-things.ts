import {Color, ConeGeometry, CylinderGeometry, DoubleSide, Group, LatheGeometry, Mesh, MeshBasicMaterial, type Object3D, Shape, ExtrudeGeometry, SphereGeometry, TorusGeometry, Vector2} from 'three';
import {model} from './photo';
import {BODY, solid, STUD} from './body';
import {tint} from './garments';
import {at, ball, board, box, bulb, doorAt, glowOf, group, lettering, lines, noteWords, lit, METAL, painted, plain, post, rockShape, type ThingLook, type ThingMaker, windowAt} from './parts';
import {seeded} from './pen';
import {block} from './surfaces';

const CREAM = '#f7efe0';
const NAVY = '#22375c';
const WOOD = '#9a6238';

const lathe = (points: [number, number][], colour: string, roughness = 0.5) => solid(new LatheGeometry(points.map(([x, y]) => new Vector2(x, y)), 36), plain(colour, roughness, {side: DoubleSide}));

const tilted = <T extends Object3D>(object: T, x: number, z: number) => {
	object.rotation.x = x;
	object.rotation.z = z;
	return object;
};

const extruded = (points: [number, number][], depth: number, colour: string, roughness = 0.8) => {
	const shape = new Shape(points.map(([x, y]) => new Vector2(x, y)));
	const geometry = new ExtrudeGeometry(shape, {depth, bevelEnabled: false});
	geometry.translate(0, 0, -depth / 2);
	return solid(geometry, plain(colour, roughness));
};

const starPoints = (r: number): [number, number][] => Array.from({length: 10}, (_, i) => [Math.sin((i / 10) * Math.PI * 2) * r * (i % 2 ? 0.45 : 1), Math.cos((i / 10) * Math.PI * 2) * r * (i % 2 ? 0.45 : 1)]);

const shining = (w: number, h: number, paint: Parameters<typeof painted>[2]) => {
	const {geometry, material} = painted(w, h, paint);
	return new Mesh(geometry, new MeshBasicMaterial({map: material.map, color: new Color(1.25, 1.25, 1.25)}));
};

const planks = (w: number, h: number, d: number, colour: string, rows: number) => {
	const g = new Group();
	for (let i = 0; i < rows; i++) g.add(at(box(w, h / rows - 0.012, d, tint(colour, i % 2 ? -0.07 : 0), 0.012, 0.9), 0, (h * (i + 0.5)) / rows, 0));
	return g;
};

const timberFront = (o: ThingLook, w: number, h: number, d: number) => {
	const wall = o.colour ?? CREAM;
	const beam = o.trim ?? '#5a3b26';
	const g = group(at(block(w, 2.6, d, 'rock', '#a59a8c'), 0, 1.3, 0), at(box(w + 0.3, h - 2.6, d + 0.3, wall, 0.02, 0.95), 0, 2.6 + (h - 2.6) / 2, 0));
	const front = d / 2 + 0.16;
	const bar = (length: number, x: number, y: number, lean = 0) => {
		const piece = at(box(0.17, length, 0.08, beam, 0.01, 0.9), x, y, front);
		piece.rotation.z = lean;
		g.add(piece);
	};
	for (const y of [2.68, 2.6 + (h - 2.6) / 2, h - 0.08]) g.add(at(box(w + 0.34, 0.19, 0.12, beam, 0.01, 0.9), 0, y, front));
	for (const x of [-0.5, -0.17, 0.17, 0.5]) bar(h - 2.6, x * (w + 0.1), 2.6 + (h - 2.6) / 2);
	const floor = (h - 2.6) / 2;
	for (const side of [-1, 1]) for (const f of [0, 1]) bar(floor * 1.02, side * w * 0.335, 2.6 + floor * (f + 0.5), side * (f ? -0.42 : 0.42));
	for (const f of [0, 1]) g.add(at(windowAt(w * 0.22, 1.05, beam, o.lamps, o.seed * 5 + f, 2), 0, 2.6 + floor * (f + 0.5), front));
	return g;
};

const steepRoof = (w: number, d: number, rise: number, colour: string) => {
	const prism = extruded([[-w / 2, 0], [w / 2, 0], [0, rise]], d, colour, 0.9);
	return prism;
};

const tower = (r: number, h: number, stone: string, roof: string) => {
	const g = group(at(post(r, h, plain(stone, 0.9), r * 0.94, 24), 0, h / 2, 0), at(post(r * 1.14, 0.5, plain(tint(stone, -0.08), 0.9), r * 1.14, 24), 0, h, 0), at(solid(new ConeGeometry(r * 1.25, r * 2.6, 24), plain(roof, 0.6)), 0, h + 0.25 + r * 1.3, 0));
	for (let k = 0; k < 3; k++) g.add(at(box(0.4, 1, 0.1, '#33405e', 0.15, 0.4), 0, h * (0.32 + k * 0.24), r * 0.98));
	return g;
};

const stoneFigure = (colour: string) => {
	const stone = plain(colour, 0.95);
	const {torso, arm, leg} = BODY;
	const g = group(
		at(box(torso.w, torso.h, torso.d, stone, 0.06), 0, leg.h + torso.h / 2, 0),
		at(box(leg.w - 0.02, leg.h, leg.d, stone, 0.05), -0.5, leg.h / 2, 0),
		at(box(leg.w - 0.02, leg.h, leg.d, stone, 0.05), 0.5, leg.h / 2, 0),
		at(box(arm.w, arm.h, arm.d, stone, 0.06), -1.5, leg.h + torso.h / 2, 0),
		at(box(1.32, 1.4, 1.24, stone, 0.4), 0, leg.h + torso.h + 0.7, 0),
	);
	const raised = at(box(arm.w, arm.h, arm.d, stone, 0.06), 1.42, leg.h + torso.h - 0.35, 0);
	raised.rotation.z = -0.06;
	g.add(raised);
	g.scale.setScalar(STUD);
	return g;
};

// scanned things (tools/polyhaven.py); a plain shape of the same size stands in when they are not there
const SCANNED: Record<string, [number, number, string]> = {hydrant: [0.16, 0.85, '#c8322b'], trash_can: [0.28, 0.95, '#8a8f94'], utility_box: [0.45, 1.25, '#7f8a83'], drum: [0.3, 0.95, '#a63a2c'], wood_box: [0.35, 0.5, '#9a7448'], carton: [0.26, 0.4, '#b98d5c'], tyre: [0.3, 0.62, '#2b2b2e'], boulder: [0.6, 0.9, '#8b8a80'], pot_plant: [0.2, 0.6, '#4f8a45'], fern: [0.4, 0.55, '#4f8a45'], floor_sign: [0.18, 0.65, '#f0c030']};
const scanned: Record<string, ThingMaker> = Object.fromEntries(Object.entries(SCANNED).map(([name, [r, h, colour]]) => [name, (o) => group(model(name, o.colour) ?? at(post(r, h, o.colour ?? colour), 0, h / 2, 0))]));

export const MORE_THINGS: Record<string, ThingMaker> = {
	...scanned,
	banner: (o) => {
		const [w, h] = o.size ?? [4, 0.9, 0];
		const cloth = o.colour ?? '#d8352c';
		const text = board(w, h, o.text ?? '', cloth, o.trim ?? CREAM);
		const high = 2.7;
		const pole = (x: number) => [at(post(0.045, high + h / 2 + 0.12, '#e9e2d4'), x, (high + h / 2 + 0.12) / 2, 0), at(ball(0.08, '#f2c14e', 0.35), x, high + h / 2 + 0.16, 0)];
		return group(at(text, 0, high, 0.03), at(box(w, h, 0.02, cloth, 0.004, 0.95), 0, high, 0.01), ...pole(-w / 2 - 0.05), ...pole(w / 2 + 0.05));
	},
	wall_sign: (o) => {
		const [w, h] = o.size ?? [1.6, 0.6, 0];
		const trim = o.trim ?? NAVY;
		return group(box(w, h, 0.06, trim), at(board(w - 0.1, h - 0.1, o.text ?? '', o.colour ?? CREAM, trim), 0, 0, 0.035));
	},
	label: (o) => {
		const [w, h] = o.size ?? [0.62, 0.26, 0];
		const ink = o.trim ?? '#c8322b';
		const card = group(at(box(w, h, 0.02, o.colour ?? CREAM, 0.004, 0.9), 0, h / 2, 0), at(board(w - 0.03, h - 0.03, o.text ?? '', o.colour ?? CREAM, ink), 0, h / 2, 0.012), at(box(w * 0.8, 0.015, 0.12, tint(CREAM, -0.2), 0.004), 0, 0.008, -0.05));
		card.rotation.x = -0.1;
		return group(card);
	},
	arrow_sign: (o) => {
		const [w, h] = o.size ?? [1.5, 0.46, 0];
		const colour = o.colour ?? '#c98c52';
		const arrow = extruded([[-w / 2, -h / 2], [w / 2 - h * 0.45, -h / 2], [w / 2 + h * 0.15, 0], [w / 2 - h * 0.45, h / 2], [-w / 2, h / 2], [-w / 2 + h * 0.2, 0]], 0.07, colour);
		const text = board(w * 0.72, h * 0.8, o.text ?? '', colour, o.trim ?? '#3b2416');
		return group(at(post(0.07, 2.2, '#7a5236', 0.06, 12), 0, 1.1, -0.06), at(arrow, 0.12, 1.85, 0.02), at(text, 0.08, 1.85, 0.062));
	},
	podium: (o) => {
		const colour = o.colour ?? '#8f5433';
		const front = painted(0.62, 0.72, (pen, w, h) => {
			pen.fillStyle = o.trim ?? '#2c5fb0';
			pen.fillRect(0, 0, w, h);
			pen.strokeStyle = '#ffd24a';
			pen.lineWidth = w * 0.03;
			pen.strokeRect(w * 0.04, h * 0.04, w * 0.92, h * 0.92);
			pen.fillStyle = '#ffd24a';
			pen.beginPath();
			for (const [x, y] of starPoints(w * 0.2)) pen.lineTo(w / 2 + x, h * 0.34 - y);
			pen.fill();
			pen.save();
			pen.translate(0, h * 0.58);
			lettering(pen, w, h * 0.36, o.text ?? 'MAYOR', '#ffffff', 0.8);
			pen.restore();
		});
		const top = at(box(0.96, 0.06, 0.62, tint(colour, 0.08), 0.015), 0, 1.13, 0.02);
		top.rotation.x = 0.16;
		const stalk = at(post(0.012, 0.34, plain('#2b2f36', 0.4, METAL)), 0.18, 1.3, -0.1);
		stalk.rotation.x = 0.4;
		return group(at(box(0.82, 1.08, 0.46, colour, 0.02), 0, 0.54, 0), at(box(0.94, 0.12, 0.58, tint(colour, -0.2), 0.02), 0, 0.06, 0), at(front, 0, 0.62, 0.235), top, stalk, at(ball(0.04, '#2b2f36'), 0.18, 1.46, -0.03));
	},
	fountain: (o) => {
		const stone = o.colour ?? '#cfc6b6';
		const water = plain('#6fb9d8', 0.08, {transparent: true, opacity: 0.85});
		const g = group(
			lathe([[1.5, 0], [1.6, 0.08], [1.55, 0.5], [1.68, 0.56], [1.68, 0.64], [1.42, 0.64], [1.4, 0.2], [0.01, 0.2]], stone, 0.85),
			at(post(1.4, 0.02, water), 0, 0.5, 0),
			at(lathe([[0.3, 0], [0.18, 0.3], [0.16, 0.9], [0.7, 1.12], [0.76, 1.22], [0.66, 1.2], [0.12, 1.05], [0.1, 1.5], [0.2, 1.6], [0.01, 1.7]], stone, 0.85), 0, 0.4, 0),
			at(post(0.64, 0.02, water), 0, 1.56, 0),
		);
		const jet = plain('#dff2fb', 0.2, {transparent: true, opacity: 0.7});
		for (let i = 0; i < 10; i++) {
			const arc = solid(new TorusGeometry(0.34, 0.022, 8, 18, Math.PI * 0.62), jet);
			const holder = new Group();
			arc.position.set(0.78, 0.98, 0);
			arc.rotation.z = 0.1;
			holder.add(arc);
			holder.rotation.y = (i / 10) * Math.PI * 2;
			g.add(holder);
		}
		return g;
	},
	stall: (o) => {
		const accent = o.trim ?? '#d8352c';
		const g = group(at(planks(2.4, 0.86, 0.7, o.colour ?? '#b87a45', 4), 0, 0.02, 0), at(box(2.6, 0.07, 0.86, '#8a5733'), 0, 0.92, 0));
		for (const x of [-1.2, 1.2]) g.add(at(post(0.045, 2.35, '#7a5236'), x, 1.2, 0.36), at(post(0.045, 2.6, '#7a5236'), x, 1.3, -0.36));
		for (let i = 0; i < 10; i++) g.add(tilted(at(box(0.27, 0.04, 1.25, i % 2 ? '#fbf6ea' : accent, 0.01, 0.9), -1.22 + i * 0.271, 2.5, 0.06), 0.22, 0), at(box(0.27, 0.18, 0.03, i % 2 ? '#fbf6ea' : accent, 0.01, 0.9), -1.22 + i * 0.271, 2.28, 0.67));
		const roll = seeded(o.seed + 31);
		const fruit = ['#e5432f', '#f3b62e', '#7ab23c', '#e97f2a', '#8a4fb0'];
		for (let b = 0; b < 4; b++) {
			g.add(at(box(0.5, 0.14, 0.5, '#a97642', 0.01), -0.87 + b * 0.58, 1.02, 0));
			for (let i = 0; i < 12; i++) g.add(at(ball(0.07, fruit[(b + o.seed) % 5], 0.5), -1.05 + b * 0.58 + (i % 4) * 0.12, 1.13 + roll() * 0.04, -0.14 + Math.floor(i / 4) * 0.14));
		}
		if (o.text) g.add(at(board(1.7, 0.36, o.text, '#fbf6ea', tint(accent, -0.15)), 0, 0.46, 0.37));
		return g;
	},
	campfire: (o) => {
		const g = new Group();
		for (let i = 0; i < 9; i++) g.add(at(solid(rockShape(0.13, o.seed + i), plain(i % 2 ? '#8b8378' : '#6f6a64', 0.95, {flatShading: true})), Math.cos((i / 9) * 6.283) * 0.46, 0.06, Math.sin((i / 9) * 6.283) * 0.46));
		for (let i = 0; i < 5; i++) {
			const stick = at(post(0.045, 0.62, '#5d3d28', 0.04, 8), Math.cos(i * 1.257) * 0.14, 0.2, Math.sin(i * 1.257) * 0.14);
			stick.rotation.set(Math.sin(i * 1.257) * 0.75, 0, -Math.cos(i * 1.257) * -0.75);
			g.add(stick);
		}
		return g;
	},
	tent: (o) => {
		const cloth = o.colour ?? '#e7883a';
		const body = steepRoof(2.4, 2.4, 1.7, cloth);
		const door = extruded([[-0.5, 0], [0.5, 0], [0, 1.25]], 0.02, '#3a2a24');
		const flap = extruded([[-0.5, 0], [-0.28, 0], [0, 1.25]], 0.03, tint(cloth, 0.12));
		return group(body, at(door, 0, 0.02, 1.21), at(flap, -0.06, 0.02, 1.23), at(post(0.03, 0.4, '#7a5236'), 0, 1.75, 1.15), at(post(0.03, 0.4, '#7a5236'), 0, 1.75, -1.15));
	},
	log: (o) => {
		const long = o.size?.[0] ?? 1.8;
		const trunk = solid(new CylinderGeometry(0.24, 0.26, long, 18), plain(o.colour ?? '#6f4a31', 0.95));
		trunk.rotation.z = Math.PI / 2;
		const g = group(at(group(trunk), 0, 0.24, 0));
		for (const side of [-1, 1]) {
			const face = at(post(0.2, 0.02, '#d9b27c', 0.2, 18), (side * long) / 2, 0.24, 0);
			face.rotation.z = Math.PI / 2;
			g.add(face);
		}
		return g;
	},
	stump: (o) => group(at(post(0.34, 0.42, plain(o.colour ?? '#6f4a31', 0.95), 0.3, 14), 0, 0.21, 0), at(post(0.28, 0.015, '#d9b27c'), 0, 0.425, 0), at(post(0.16, 0.018, '#b98a55'), 0, 0.426, 0), at(post(0.07, 0.02, '#d9b27c'), 0, 0.427, 0)),
	mushroom: (o) => {
		const cap = at(solid(new SphereGeometry(0.2, 26, 14, 0, 6.3, 0, 1.6), plain(o.colour ?? '#d8352c', 0.45)), 0, 0.2, 0);
		const g = group(at(post(0.06, 0.22, '#f4ecd9', 0.05), 0, 0.11, 0), cap, at(post(0.19, 0.015, '#eadfc8'), 0, 0.2, 0));
		for (let i = 0; i < 7; i++) {
			const a = i * 2.4;
			const up = 0.35 + (i % 3) * 0.32;
			const spot = at(ball(0.03, '#fff8ea'), Math.cos(a) * 0.19 * Math.sin(up), 0.2 + 0.19 * Math.cos(up), Math.sin(a) * 0.19 * Math.sin(up));
			spot.scale.y = 0.6;
			g.add(spot);
		}
		return g;
	},
	laptop: (o) => {
		const shell = o.colour ?? '#c9ced6';
		const screen = shining(0.56, 0.35, (pen, w, h) => {
			const fade = pen.createLinearGradient(0, 0, w, h);
			fade.addColorStop(0, o.trim ?? '#3aa0f0');
			fade.addColorStop(1, '#1b2a5a');
			pen.fillStyle = fade;
			pen.fillRect(0, 0, w, h);
			lettering(pen, w, h, o.text ?? ':)', '#ffffff', 0.7);
		});
		const lid = group(at(box(0.62, 0.42, 0.02, shell, 0.01, 0.4), 0, 0.21, 0), at(screen, 0, 0.215, 0.012));
		lid.position.set(0, 0.03, -0.18);
		lid.rotation.x = -0.22;
		return group(at(box(0.62, 0.03, 0.42, shell, 0.01, 0.4), 0, 0.015, 0.02), at(box(0.54, 0.006, 0.2, '#3a4048', 0.004), 0, 0.032, -0.04), at(box(0.16, 0.005, 0.1, tint(shell, -0.12), 0.004), 0, 0.032, 0.15), lid);
	},
	fish_bowl: (o) => {
		const glass = plain('#bfe6f5', 0.05, {transparent: true, opacity: 0.32});
		const fish = group(ball(0.055, o.colour ?? '#ff8a2a', 0.4));
		(fish.children[0] as Object3D).scale.set(1.4, 1, 0.6);
		fish.add(at(extruded([[0, 0], [-0.07, 0.05], [-0.07, -0.05]], 0.012, o.colour ?? '#ff8a2a'), -0.06, 0, 0), at(ball(0.012, '#16181d'), 0.045, 0.015, 0.03));
		const bowl = solid(new SphereGeometry(0.2, 30, 22, 0, 6.3, 0.55, 2.1), glass);
		bowl.castShadow = false;
		const water = solid(new SphereGeometry(0.185, 30, 18, 0, 6.3, 1.25, 1.5), plain('#4fb0dc', 0.1, {transparent: true, opacity: 0.45}));
		water.castShadow = false;
		return group(at(bowl, 0, 0.18, 0), at(water, 0, 0.18, 0), at(fish, 0.02, 0.17, 0.02), at(post(0.11, 0.03, '#e9d9b4', 0.12), 0, 0.035, 0));
	},
	cake: (o) => {
		const icing = o.colour ?? '#f7a8c0';
		const g = group(at(post(0.34, 0.03, '#f4f0e6'), 0, 0.015, 0), at(post(0.28, 0.2, '#e9c48a'), 0, 0.13, 0), at(post(0.285, 0.07, plain(icing, 0.4)), 0, 0.245, 0));
		for (let i = 0; i < 9; i++) g.add(at(ball(0.035, '#ffffff', 0.5), Math.cos(i * 0.698) * 0.24, 0.29, Math.sin(i * 0.698) * 0.24));
		for (let i = 0; i < 3; i++) g.add(at(post(0.014, 0.13, ['#ff5a5a', '#5ab4ff', '#ffd23f'][i]), (i - 1) * 0.09, 0.34, 0), at(bulb(0.02, 0.8), (i - 1) * 0.09, 0.425, 0));
		return g;
	},
	gift: (o) => {
		const s = o.size?.[0] ?? 0.42;
		const ribbon = o.trim ?? '#ffd24a';
		const loop = (side: number) => tilted(at(solid(new TorusGeometry(s * 0.14, s * 0.035, 8, 20), plain(ribbon, 0.5)), side * s * 0.13, s * 0.98, 0), 0, side * 0.6);
		return group(at(box(s, s * 0.78, s, o.colour ?? '#e23d30', 0.01, 0.6), 0, s * 0.39, 0), at(box(s * 1.08, s * 0.16, s * 1.08, tint(o.colour ?? '#e23d30', 0.08), 0.01, 0.6), 0, s * 0.8, 0), at(box(s * 0.16, s * 0.9, s * 1.1, ribbon, 0.004), 0, s * 0.45, 0), at(box(s * 1.1, s * 0.9, s * 0.16, ribbon, 0.004), 0, s * 0.45, 0), loop(-1), loop(1));
	},
	trophy: (o) => {
		const gold = plain(o.colour ?? '#f2c14e', 0.25, {metalness: 0.6, side: DoubleSide});
		const cup = solid(new LatheGeometry([[0.02, 0.16], [0.03, 0.26], [0.11, 0.33], [0.15, 0.52], [0.14, 0.53], [0.1, 0.35], [0.01, 0.3]].map(([x, y]) => new Vector2(x, y)), 30), gold);
		const handle = (side: number) => at(solid(new TorusGeometry(0.06, 0.014, 8, 22), gold), side * 0.17, 0.44, 0);
		return group(at(box(0.22, 0.12, 0.22, '#4a2f22', 0.01), 0, 0.06, 0), at(post(0.06, 0.05, gold, 0.03), 0, 0.145, 0), cup, handle(-1), handle(1));
	},
	height_chart: (o) => {
		const high = o.size?.[1] ?? 2.2;
		const face = painted(0.5, high, (pen, w, h) => {
			pen.fillStyle = o.colour ?? '#f7efe0';
			pen.fillRect(0, 0, w, h);
			const steps = Math.round(high * 10);
			for (let i = 0; i <= steps; i++) {
				const y = h - (i / steps) * h;
				pen.fillStyle = i % 5 ? '#4b5568' : (o.trim ?? '#d8352c');
				pen.fillRect(0, y - 2, w * (i % 5 ? 0.22 : 0.45), i % 5 ? 4 : 8);
				if (i % 5 || !i) continue;
				pen.font = `900 ${w * 0.24}px "Segoe UI Black", Arial, sans-serif`;
				pen.textBaseline = 'middle';
				pen.fillText(String(i * 10), w * 0.52, y);
			}
		});
		return group(at(box(0.56, high + 0.06, 0.04, o.trim ?? '#d8352c'), 0, high / 2, 0), at(face, 0, high / 2, 0.023));
	},
	fireplace: (o) => {
		const stone = o.colour ?? '#a9583f';
		return group(at(block(0.5, 1.3, 0.6, 'brick', stone), -0.75, 0.65, 0), at(block(0.5, 1.3, 0.6, 'brick', stone), 0.75, 0.65, 0), at(block(2, 0.35, 0.6, 'brick', stone), 0, 1.3, 0), at(box(2.3, 0.12, 0.8, '#7a4b2c'), 0, 1.53, 0.04), at(block(1.3, 2.1, 0.5, 'brick', stone), 0, 2.6, -0.05), at(box(1.1, 1.2, 0.06, '#1d1714'), 0, 0.6, -0.27), at(box(1.9, 0.08, 0.9, '#8f897e', 0.02, 0.9), 0, 0.04, 0.1), at(MORE_THINGS.log({seed: o.seed, lamps: 0, size: [0.7, 0, 0]}), 0, 0.08, 0.02));
	},
	timber_house: (o) => {
		const [w, , d] = o.size ?? [5, 0, 5];
		const h = 7.2;
		const g = timberFront(o, w, h, d);
		const roof = at(steepRoof(w + 1.1, d + 0.9, 3.1, ['#7b3f34', '#4d4a5c', '#6b4a3a'][o.seed % 3]), 0, h, 0);
		g.add(roof, at(doorAt(1.05, 2.1, '#6b432a', '#4a3020'), w * 0.22, 0, d / 2), at(windowAt(w * 0.3, 1.1, '#4a3020', glowOf(o, 0.3), o.seed + 2, 3), -w * 0.2, 1.4, d / 2));
		if (o.text) g.add(at(board(w * 0.5, 0.42, o.text, '#4a3020', '#ffe3a1'), -w * 0.2, 2.3, d / 2 + 0.06));
		return g;
	},
	castle: (o) => {
		const stone = o.colour ?? '#e6e4ea';
		const roof = o.trim ?? '#4f62b8';
		const g = group(at(box(15, 8, 4, plain(stone, 0.9), 0.05), 0, 4, 0));
		for (let i = 0; i < 13; i++) g.add(at(box(0.7, 0.8, 0.6, stone, 0.03, 0.9), -7.2 + i * 1.2, 8.3, 1.8));
		for (const [x, r, h, z] of [[-7.5, 1.7, 11, 0.8], [7.5, 1.7, 11, 0.8], [-3.1, 1.3, 13.5, -1], [3.4, 1.3, 14.5, -1], [0.2, 1.9, 17.5, -2.4]]) g.add(at(tower(r, h, stone, roof), x, 0, z));
		g.add(at(box(2.8, 4, 0.2, '#6b432a', 0.9), 0, 1.9, 2), at(box(3.4, 4.6, 0.12, tint(stone, -0.14), 1), 0, 2.1, 1.98));
		return g;
	},
	slide: (o) => {
		const colour = o.colour ?? '#ffcf3a';
		const steel = plain(o.trim ?? '#d8352c', 0.45);
		const g = new Group();
		const chute = at(box(0.6, 0.05, 2.7, plain(colour, 0.25), 0.02), 0, 0.98, 0.95);
		chute.rotation.x = 0.66;
		const rail = (x: number) => {
			const side = at(box(0.05, 0.22, 2.7, plain(tint(colour, -0.1), 0.3), 0.02), x, 1.05, 0.98);
			side.rotation.x = 0.66;
			return side;
		};
		g.add(chute, rail(-0.31), rail(0.31), at(box(0.7, 0.06, 0.6, plain(colour, 0.3)), 0, 1.82, -0.36));
		for (const x of [-0.32, 0.32]) g.add(at(post(0.035, 2.6, steel), x, 1.3, -0.62), at(post(0.035, 1.8, steel), x, 0.9, -0.1));
		for (let i = 0; i < 6; i++) g.add(tilted(at(post(0.025, 0.64, steel), 0, 0.28 + i * 0.28, -0.62), 0, Math.PI / 2));
		return g;
	},
	till: (o) => {
		const colour = o.colour ?? '#4b5568';
		const keys = new Group();
		for (let i = 0; i < 12; i++) keys.add(at(box(0.05, 0.03, 0.05, i % 5 ? CREAM : '#d8352c', 0.008), -0.09 + (i % 4) * 0.06, 0, Math.floor(i / 4) * 0.06));
		const bank = at(keys, 0, 0.2, 0.02);
		bank.rotation.x = 0.35;
		return group(at(box(0.46, 0.16, 0.44, colour, 0.015), 0, 0.08, 0), at(box(0.46, 0.2, 0.2, colour, 0.015), 0, 0.22, -0.12), bank, at(board(0.3, 0.12, o.text ?? '$5', '#1d2b26', '#7dffb0'), 0, 0.42, -0.1), at(box(0.34, 0.16, 0.05, '#2b2f36'), 0, 0.42, -0.13));
	},
	statue: (o) => {
		const stone = o.colour ?? '#b9b5ae';
		const g = group(at(box(1.5, 0.22, 1.2, tint(stone, -0.14), 0.02, 0.95), 0, 0.11, 0), at(box(1.2, 0.9, 0.9, stone, 0.02, 0.95), 0, 0.66, 0), at(stoneFigure(stone), 0, 1.11, 0));
		if (o.text) g.add(at(board(0.9, 0.34, o.text, '#8a6a3a', '#fff3cf'), 0, 0.68, 0.455));
		return g;
	},
	tv: (o) => {
		const screen = shining(1.3, 0.76, (pen, w, h) => {
			pen.fillStyle = o.colour ?? '#1e6fc0';
			pen.fillRect(0, 0, w, h);
			lettering(pen, w, h, o.text ?? 'NEWS', '#ffffff', 0.75);
		});
		return group(at(box(1.8, 0.45, 0.45, WOOD), 0, 0.23, 0), at(box(1.42, 0.88, 0.08, '#1b1d22', 0.02, 0.3), 0, 0.98, 0), at(screen, 0, 0.98, 0.045), at(box(0.5, 0.06, 0.22, '#1b1d22'), 0, 0.5, 0));
	},
	well: (o) => {
		const stone = o.colour ?? '#a59a8c';
		const g = group(lathe([[0.75, 0], [0.8, 0.75], [0.6, 0.75], [0.58, 0.1]], stone, 0.95), at(post(0.58, 0.02, plain('#2d5f7d', 0.1)), 0, 0.45, 0), at(steepRoof(1.9, 1.5, 0.75, o.trim ?? '#8a3f34'), 0, 2.1, 0));
		for (const x of [-0.68, 0.68]) g.add(at(box(0.11, 2.1, 0.11, '#7a5236'), x, 1.05, 0));
		const bar = at(post(0.05, 1.3, '#5d3d28'), 0, 1.65, 0);
		bar.rotation.z = Math.PI / 2;
		g.add(bar, at(post(0.012, 0.6, '#e5d7b4'), 0, 1.35, 0), at(post(0.13, 0.22, '#8a5733', 0.16), 0, 0.98, 0));
		return g;
	},
	basket: (o) => {
		const g = group(lathe([[0.18, 0], [0.24, 0.22], [0.26, 0.23], [0.22, 0.2], [0.17, 0.03], [0.01, 0.03]], o.colour ?? '#c08b4f', 0.95), at(solid(new TorusGeometry(0.22, 0.016, 8, 24, Math.PI), plain('#a97642', 0.9)), 0, 0.22, 0));
		for (let i = 0; i < 7; i++) g.add(at(ball(0.075, o.trim ?? (i % 3 ? '#d8352c' : '#8fb339'), 0.4), Math.cos(i * 0.9) * (i ? 0.12 : 0), 0.2 + (i ? 0 : 0.06), Math.sin(i * 0.9) * (i ? 0.12 : 0)));
		return g;
	},
	sandcastle: (o) => {
		const sand = o.colour ?? '#e0b878';
		const turret = (x: number, z: number, h: number) => [at(post(0.14, h, plain(sand, 1), 0.12, 16), x, h / 2, z), at(solid(new ConeGeometry(0.15, 0.17, 16), plain(tint(sand, -0.08), 1)), x, h + 0.08, z)];
		return group(at(box(0.7, 0.3, 0.6, sand, 0.03, 1), 0, 0.15, 0), ...turret(-0.36, 0.3, 0.42), ...turret(0.36, 0.3, 0.42), ...turret(-0.36, -0.3, 0.42), ...turret(0.36, -0.3, 0.42), ...turret(0, 0, 0.62), at(box(0.14, 0.18, 0.02, '#7a5a34', 0.05), 0, 0.1, 0.305), at(post(0.008, 0.3, '#7a5236'), 0, 0.9, 0), at(extruded([[0, 0], [0.16, 0.05], [0, 0.11]], 0.006, o.trim ?? '#d8352c'), 0, 0.93, 0));
	},
	snowman: (o) => {
		const snow = '#f6f8fc';
		const carrot = at(solid(new ConeGeometry(0.035, 0.2, 10), plain('#f08a2c', 0.6)), 0, 1.36, 0.28);
		carrot.rotation.x = Math.PI / 2;
		const g = group(at(ball(0.46, snow, 0.9), 0, 0.4, 0), at(ball(0.33, snow, 0.9), 0, 0.98, 0), at(ball(0.23, snow, 0.9), 0, 1.38, 0), carrot, at(post(0.2, 0.22, '#23262e'), 0, 1.7, 0), at(post(0.3, 0.03, '#23262e'), 0, 1.58, 0));
		for (const x of [-0.08, 0.08]) g.add(at(ball(0.026, '#16181d'), x, 1.45, 0.2));
		for (const y of [0.88, 1.02, 1.14]) g.add(at(ball(0.025, '#16181d'), 0, y, 0.32 - Math.abs(y - 0.98) * 0.2));
		const scarf = at(solid(new TorusGeometry(0.22, 0.055, 10, 28), plain(o.colour ?? '#d8352c', 0.95)), 0, 1.2, 0);
		scarf.rotation.x = Math.PI / 2;
		for (const side of [-1, 1]) g.add(tilted(at(post(0.018, 0.6, '#5d3d28', 0.012, 6), side * 0.52, 1.14, 0), 0, side * -1));
		g.add(scarf);
		return g;
	},
	street_lantern: (o) => {
		const iron = plain(o.colour ?? '#2a2f3a', 0.45, {metalness: 0.5});
		const arm = at(box(0.5, 0.05, 0.05, iron), 0.22, 2.75, 0);
		const g = group(at(post(0.06, 2.9, iron, 0.045), 0, 1.45, 0), arm, at(box(0.22, 0.03, 0.22, iron), 0.42, 2.66, 0), at(box(0.22, 0.03, 0.22, iron), 0.42, 2.32, 0), at(bulb(0.08, glowOf(o, 0.4)), 0.42, 2.48, 0));
		for (const x of [-0.1, 0.1]) for (const z of [-0.1, 0.1]) g.add(at(box(0.02, 0.34, 0.02, iron, 0.002), 0.42 + x, 2.49, z));
		const light = lit(o.lamps, 7, 9, 2.4);
		light.position.x = 0.42;
		g.add(light);
		return g;
	},
	note_card: (o) => {
		const [w, h] = o.size ?? [0.6, 0.42, 0];
		const face = painted(w, h, (pen, pw, ph) => {
			pen.fillStyle = o.colour ?? '#fffdf3';
			pen.fillRect(0, 0, pw, ph);
			pen.fillStyle = o.trim ?? '#22375c';
			pen.textAlign = 'center';
			pen.textBaseline = 'middle';
			const rows = lines(o.text ?? '');
			const size = Math.min((ph * 0.7) / rows.length, (pw * 1.2) / Math.max(1, ...rows.map((row) => row.length)));
			pen.font = `700 ${size}px "Segoe Print", "Comic Sans MS", cursive`;
			rows.forEach((row, i) => pen.fillText(row, pw / 2, ph / 2 + (i - (rows.length - 1) / 2) * size * 1.15));
			noteWords(pen, rows, pw / 2, ph / 2, size);
		});
		return group(at(box(w, h, 0.012, o.colour ?? '#fffdf3', 0.003, 0.9), 0, h / 2, 0), at(face, 0, h / 2, 0.0075));
	},
};
