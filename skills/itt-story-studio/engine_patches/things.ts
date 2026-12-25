import {CircleGeometry, Color, ConeGeometry, CylinderGeometry, DoubleSide, ExtrudeGeometry, Group, LatheGeometry, Mesh, MeshBasicMaterial, MeshStandardMaterial, PlaneGeometry, Shape, SphereGeometry, TorusGeometry, Vector2} from 'three';
import {rounded, solid} from './body';
import {tint} from './garments';
import {HOME_THINGS} from './home-things';
import {MORE_THINGS} from './more-things';
import {at, ball, board, box, bulb, doorAt, facade, foliage, gable, gableWall, glowOf, group, hour, hull, lines, noteWords, lit, METAL, painted, plain, post, rockShape, ROOFS, shelfRow, type ThingMaker, WARM, windowAt} from './parts';
import {seeded} from './pen';
import {block, surface} from './surfaces';

export const THINGS: Record<string, ThingMaker> = {
	...MORE_THINGS,
	...HOME_THINGS,
	tree: (o) => {
		const roll = seeded(o.seed + 2);
		const height = 2.3 + roll() * 0.6;
		const trunk = at(post(0.2, height, plain('#6f4a31', 0.95), 0.13, 10), 0, height / 2, 0);
		return group(trunk, at(foliage(1.45 + roll() * 0.35, o.colour ?? '#4f9a3a', o.seed, 8), 0, height + 0.9, 0));
	},
	pine: (o) => {
		const g = group(at(post(0.16, 1.2, plain('#5f4230', 0.95), 0.12, 10), 0, 0.6, 0));
		for (let i = 0; i < 4; i++) g.add(at(solid(new ConeGeometry(1.3 - i * 0.27, 1.5, 11), plain(tint(o.colour ?? '#2f6b45', i * 0.05), 0.95, {flatShading: true})), 0, 1.4 + i * 0.82, 0, i));
		return g;
	},
	bush: (o) => at(foliage(0.55, o.colour ?? '#3f8a3a', o.seed, 6), 0, 0.36, 0),
	lamp_post: (o) => {
		const iron = plain(o.colour ?? '#26303a', 0.45, {metalness: 0.5});
		const g = group(at(post(0.14, 0.3, iron, 0.1), 0, 0.15, 0), at(post(0.06, 3.1, iron, 0.045), 0, 1.7, 0), at(post(0.2, 0.06, iron, 0.2), 0, 3.28, 0), at(bulb(0.17, o.lamps), 0, 3.48, 0), at(solid(new ConeGeometry(0.28, 0.24, 8), iron), 0, 3.78, 0));
		g.add(lit(o.lamps, 9, 11, 3.4));
		return g;
	},
	bench: (o) => {
		const wood = o.colour ?? '#a8683a';
		const iron = plain('#2b2f36', 0.5, {metalness: 0.5});
		const g = new Group();
		for (let i = 0; i < 4; i++) g.add(at(box(1.7, 0.05, 0.11, wood), 0, 0.46, -0.2 + i * 0.13));
		for (let i = 0; i < 3; i++) {
			const slat = at(box(1.7, 0.12, 0.04, wood), 0, 0.62 + i * 0.15, -0.3 - i * 0.03);
			slat.rotation.x = -0.18;
			g.add(slat);
		}
		for (const x of [-0.7, 0.7]) g.add(at(box(0.07, 0.46, 0.5, iron), x, 0.23, -0.04), at(box(0.06, 0.6, 0.05, iron), x, 0.75, -0.32));
		return g;
	},
	fence: (o) => {
		const length = o.size?.[0] ?? 4;
		const colour = o.colour ?? '#f4f1ea';
		const g = group(at(box(length, 0.08, 0.04, colour), 0, 0.3, 0), at(box(length, 0.08, 0.04, colour), 0, 0.72, 0));
		for (let x = -length / 2 + 0.1; x < length / 2; x += 0.24) {
			g.add(at(box(0.14, 0.86, 0.03, colour, 0.01), x, 0.48, 0.03));
			const tip = at(solid(new ConeGeometry(0.1, 0.1, 4), plain(colour)), x, 0.95, 0.03, Math.PI / 4);
			tip.scale.z = 0.25;
			g.add(tip);
		}
		return g;
	},
	railing: (o) => {
		const length = o.size?.[0] ?? 6;
		const colour = o.colour ?? '#f2f1ec';
		const g = group(at(box(length, 0.08, 0.1, colour), 0, 1.02, 0), at(box(length, 0.05, 0.06, colour), 0, 0.14, 0));
		for (let x = -length / 2 + 0.12; x < length / 2; x += 0.2) g.add(at(post(0.018, 0.88, colour, 0.018, 8), x, 0.58, 0));
		for (const x of [-length / 2, length / 2]) g.add(at(box(0.36, 1.1, 0.36, '#b3aa9c', 0.04, 0.95), x, 0.55, 0), at(box(0.44, 0.1, 0.44, '#cfc7b9', 0.03, 0.95), x, 1.14, 0));
		return g;
	},
	wall_low: (o) => {
		const length = o.size?.[0] ?? 4;
		return group(at(block(length, 0.8, 0.35, 'brick', o.colour ?? '#a9583f'), 0, 0.4, 0), at(box(length + 0.08, 0.1, 0.46, '#d9d0c0', 0.02, 0.9), 0, 0.85, 0));
	},
	sign: (o) => {
		const [w, h] = o.size ?? [1.8, 0.9, 0.1];
		const trim = o.trim ?? '#22375c';
		const text = board(w - 0.14, h - 0.14, o.text ?? '', o.colour ?? '#f7efe0', trim);
		const lift = 1.15;
		return group(at(box(w, h, 0.08, trim), 0, lift + h / 2, 0), at(text, 0, lift + h / 2, 0.045), at(box(0.1, lift + h, 0.1, '#e9e2d4'), -w / 2 + 0.12, (lift + h) / 2, -0.08), at(box(0.1, lift + h, 0.1, '#e9e2d4'), w / 2 - 0.12, (lift + h) / 2, -0.08), at(box(w + 0.24, 0.1, 0.3, trim), 0, lift + h + 0.05, 0.04));
	},
	notice_board: (o) => {
		const g = group(at(box(1.6, 1.1, 0.08, o.trim ?? '#2d5f9e'), 0, 1.35, 0), at(box(0.1, 1.9, 0.1, '#7a5236'), -0.85, 0.95, 0), at(box(0.1, 1.9, 0.1, '#7a5236'), 0.85, 0.95, 0));
		const face = painted(1.45, 0.95, (pen, w, h) => {
			pen.fillStyle = '#b98a55';
			pen.fillRect(0, 0, w, h);
			const roll = seeded(o.seed + 4);
			for (let i = 0; i < 8; i++) {
				const x = w * (0.04 + (i % 4) * 0.24);
				const y = h * (0.08 + Math.floor(i / 4) * 0.47);
				pen.save();
				pen.translate(x + w * 0.1, y + h * 0.18);
				pen.rotate((roll() - 0.5) * 0.2);
				pen.fillStyle = ['#f7f3e8', '#ffe27a', '#f6b1b4', '#a9d8ea', '#c8e6a6'][Math.floor(roll() * 5)];
				pen.fillRect(-w * 0.1, -h * 0.18, w * 0.2, h * 0.36);
				pen.fillStyle = 'rgba(40,40,60,0.5)';
				for (let k = 0; k < 4; k++) pen.fillRect(-w * 0.08, -h * 0.08 + k * h * 0.06, w * (0.08 + roll() * 0.08), h * 0.018);
				pen.fillStyle = '#d93c32';
				pen.beginPath();
				pen.arc(0, -h * 0.15, w * 0.012, 0, 7);
				pen.fill();
				pen.restore();
			}
		});
		return group(g, at(face, 0, 1.35, 0.045));
	},
	car: (o) => {
		const colour = o.colour ?? '#e0503a';
		const body = plain(colour, 0.28, {metalness: 0.15});
		const glass = plain('#2c4658', 0.08);
		const g = group(at(box(3.5, 0.62, 1.55, body, 0.16), 0, 0.62, 0), at(box(2.0, 0.62, 1.4, glass, 0.18), -0.15, 1.16, 0), at(box(1.75, 0.1, 1.42, body, 0.05), -0.15, 1.48, 0));
		for (const x of [-1.05, -0.15, 0.78]) g.add(at(box(0.1, 0.6, 1.44, body, 0.03), x, 1.16, 0));
		g.add(at(box(3.62, 0.16, 1.6, '#cfd3d8', 0.06), 0, 0.42, 0));
		for (const x of [-1.1, 1.1]) {
			for (const z of [-0.74, 0.74]) {
				const tyre = at(solid(new CylinderGeometry(0.34, 0.34, 0.24, 28), plain('#1d1d20', 0.9)), x, 0.34, z);
				tyre.rotation.x = Math.PI / 2;
				const cap = at(solid(new CylinderGeometry(0.18, 0.18, 0.26, 20), plain('#d9dce0', 0.3, {metalness: 0.7})), x, 0.34, z);
				cap.rotation.x = Math.PI / 2;
				g.add(tyre, cap);
			}
		}
		for (const z of [-0.52, 0.52]) g.add(at(box(0.06, 0.18, 0.3, o.lamps ? new MeshBasicMaterial({color: new Color(2.4, 2.1, 1.5)}) : plain('#fff6da', 0.2), 0.02), 1.75, 0.72, z), at(box(0.06, 0.16, 0.28, '#b3201c', 0.02), -1.75, 0.72, z));
		return g;
	},
	boat: (o) => hull(o.size?.[0] ?? 3.2, o.size?.[2] ?? 1.3, o.size?.[1] ?? 0.55, o.colour ?? '#d9482f', o.trim ?? '#f5efe2'),
	bin: (o) => group(at(post(0.24, 0.8, plain(o.colour ?? '#3c6e56', 0.6), 0.29, 18), 0, 0.4, 0), at(post(0.32, 0.08, plain('#2a3b34', 0.5), 0.32), 0, 0.84, 0), at(solid(new SphereGeometry(0.28, 18, 10, 0, Math.PI * 2, 0, Math.PI / 2), plain('#2a3b34', 0.5)), 0, 0.88, 0)),
	post_box: (o) => group(at(box(0.5, 1.15, 0.42, plain(o.colour ?? '#c8322b', 0.35), 0.1), 0, 0.72, 0), at(box(0.3, 0.05, 0.03, '#1a1a1d'), 0, 1.02, 0.21), at(box(0.34, 0.2, 0.02, '#f5f0e2'), 0, 0.76, 0.215), at(post(0.1, 0.2, '#39393d'), 0, 0.1, 0)),
	hydrant: (o) => {
		const red = plain(o.colour ?? '#d63a2c', 0.4);
		return group(at(post(0.16, 0.08, red), 0, 0.04, 0), at(post(0.12, 0.5, red), 0, 0.3, 0), at(ball(0.135, red), 0, 0.56, 0), at(post(0.04, 0.1, red), 0, 0.7, 0), at(box(0.42, 0.12, 0.12, red, 0.05), 0, 0.42, 0));
	},
	cone: (o) => group(at(box(0.4, 0.05, 0.4, '#e8641f'), 0, 0.025, 0), at(solid(new ConeGeometry(0.15, 0.6, 24), plain(o.colour ?? '#ef6c22', 0.5)), 0, 0.34, 0), at(post(0.098, 0.12, '#f6f4ee', 0.068), 0, 0.34, 0)),
	crate: (o) => {
		const wood = o.colour ?? '#b5824c';
		const g = group(at(box(0.6, 0.6, 0.6, tint(wood, -0.25), 0.01), 0, 0.31, 0));
		for (const y of [0.06, 0.2, 0.34, 0.48, 0.58]) g.add(at(box(0.64, 0.1, 0.64, wood, 0.01), 0, y, 0));
		for (const [x, z] of [[-0.31, -0.31], [0.31, -0.31], [-0.31, 0.31], [0.31, 0.31]]) g.add(at(box(0.07, 0.64, 0.07, tint(wood, 0.14), 0.01), x, 0.32, z));
		return g;
	},
	barrel: (o) => {
		const wood = plain(o.colour ?? '#95613a', 0.8);
		const g = group(solid(new LatheGeometry([[0.001, 0], [0.26, 0], [0.31, 0.2], [0.33, 0.42], [0.31, 0.64], [0.26, 0.84], [0.001, 0.84]].map(([x, y]) => new Vector2(x, y)), 28), wood));
		for (const [y, r] of [[0.16, 0.31], [0.68, 0.31]]) {
			const hoop = at(solid(new TorusGeometry(r, 0.018, 8, 36), plain('#4b4e55', 0.4, {metalness: 0.7})), 0, y, 0);
			hoop.rotation.x = Math.PI / 2;
			g.add(hoop);
		}
		return g;
	},
	flag: (o) => {
		const cloth = painted(1.5, 0.9, (pen, w, h) => {
			pen.fillStyle = o.colour ?? '#2f6fc4';
			pen.fillRect(0, 0, w, h);
			pen.fillStyle = o.trim ?? '#ffd24a';
			pen.beginPath();
			for (let i = 0; i < 10; i++) {
				const a = -Math.PI / 2 + (i * Math.PI) / 5;
				const r = h * (i % 2 ? 0.14 : 0.32);
				pen.lineTo(w / 2 + Math.cos(a) * r, h / 2 + Math.sin(a) * r);
			}
			pen.fill();
		});
		(cloth.material as MeshStandardMaterial).side = DoubleSide;
		cloth.castShadow = true;
		return group(at(post(0.05, 6, plain('#dfe2e6', 0.3, {metalness: 0.6}), 0.035), 0, 3, 0), at(ball(0.1, plain('#e8b93e', 0.25, {metalness: 0.8})), 0, 6.05, 0), at(cloth, 0.78, 5.4, 0));
	},
	bunting: (o) => {
		const length = o.size?.[0] ?? 8;
		const height = o.size?.[1] ?? 3.2;
		const tones = ['#e5483b', '#f6c53d', '#3f8fd4', '#5bb36a', '#f2efe6', '#e98bb0'];
		const g = new Group();
		const count = Math.round(length / 0.38);
		for (let i = 0; i < count; i++) {
			const t = (i + 0.5) / count;
			const y = height - Math.sin(t * Math.PI) * length * 0.07;
			const flag = new Shape();
			flag.moveTo(-0.13, 0);
			flag.lineTo(0.13, 0);
			flag.lineTo(0, -0.3);
			const mesh = at(solid(new ExtrudeGeometry(flag, {depth: 0.01, bevelEnabled: false}), plain(tones[i % tones.length], 0.8)), -length / 2 + t * length, y, 0);
			g.add(mesh, at(box(length / count + 0.02, 0.015, 0.015, '#f0ece2', 0.002), -length / 2 + t * length, y, 0));
		}
		return g;
	},
	house: (o) => {
		const roll = seeded(o.seed * 13 + 1);
		const [w, , d] = o.size ?? [5.4, 5, 5];
		const floors = 2;
		const h = 0.35 + floors * 2.7;
		const kind = ['siding', 'plaster', 'brick'][Math.floor(roll() * 3)];
		const colour = o.colour ?? WARM[Math.floor(roll() * WARM.length)];
		const trim = o.trim ?? '#f6f2e8';
		const roof = ROOFS[Math.floor(roll() * ROOFS.length)];
		const g = facade(o, w, h, d, kind, colour, trim, floors, 3, false);
		g.add(at(gableWall(w, d, 2, colour, kind), 0, h, -d / 2), at(gable(w, d, 2, roof), 0, h, -d / 2 - 0.3));
		g.add(at(doorAt(1, 2.1, ['#2f6f63', '#b5402f', '#2e4f86', '#d99a2b'][Math.floor(roll() * 4)], trim), 0, 0, d / 2));
		g.add(at(block(0.6, 1.6, 0.6, 'brick', '#8d4a3a'), w * 0.28, h + 1.4, -d * 0.2), at(windowAt(0.7, 0.8, trim, o.lamps, o.seed * 3, 2), 0, h + 0.75, d / 2));
		return g;
	},
	shop: (o) => {
		const [w, , d] = o.size ?? [5.6, 6, 5];
		const roll = seeded(o.seed * 19 + 2);
		const h = 6.1;
		const trim = '#f4efe3';
		const colour = o.colour ?? WARM[Math.floor(roll() * WARM.length)];
		const accent = o.trim ?? ['#c8392f', '#2c6fa8', '#3b8a5a', '#d98a21'][Math.floor(roll() * 4)];
		const g = facade(o, w, h, d, roll() < 0.5 ? 'brick' : 'plaster', colour, trim, 2, 3, true);
		g.add(at(box(w + 0.4, 0.3, d + 0.4, trim, 0.03), 0, h, 0), at(box(w + 0.1, 0.5, 0.2, tint(accent, -0.2), 0.02), 0, 3.15, d / 2 + 0.06));
		if (o.text) g.add(at(board(w * 0.8, 0.42, o.text, tint(accent, -0.2), '#fff6df'), 0, 3.15, d / 2 + 0.17));
		g.add(at(windowAt(w * 0.5, 1.7, tint(accent, -0.1), glowOf(o, 0.35), o.seed + 1, 3), -w * 0.17, 1.5, d / 2), at(doorAt(1, 2.2, accent, trim), w * 0.31, 0, d / 2));
		const stripes = 12;
		for (let i = 0; i < stripes; i++) {
			const slat = at(box(w / stripes, 0.04, 1.15, i % 2 ? '#fbf6ea' : accent, 0.01, 0.85), -w / 2 + (w * (i + 0.5)) / stripes, 2.68, d / 2 + 0.55);
			slat.rotation.x = 0.38;
			g.add(slat, at(box(w / stripes, 0.2, 0.03, i % 2 ? '#fbf6ea' : accent, 0.01, 0.85), -w / 2 + (w * (i + 0.5)) / stripes, 2.38, d / 2 + 1.09));
		}
		for (let i = 0; i < 4; i++) g.add(at(ball(0.1, ['#e5432f', '#f3b62e', '#7ab23c', '#e97f2a'][i]), -w * 0.32 + i * 0.24, 0.86, d / 2 + 0.5));
		g.add(at(box(1.3, 0.75, 0.5, '#a97642', 0.02), -w * 0.26, 0.4, d / 2 + 0.5));
		return g;
	},
	school: (o) => {
		const red = o.colour ?? '#a8533c';
		const trim = '#f3ead8';
		const accent = o.trim ?? '#2a5fa5';
		const g = new Group();
		for (const s of [-1, 1]) {
			const wing = facade(o, 8, 5.9, 6, 'brick', red, trim, 2, 4, false);
			g.add(at(wing, s * 6.6, 0, -0.8), at(box(8.4, 0.35, 6.4, trim, 0.03), s * 6.6, 6, -0.8), at(box(8.1, 0.2, 6.1, trim, 0.02), s * 6.6, 3.05, -0.8));
		}
		g.add(at(block(5.4, 7.6, 6.6, 'brick', red), 0, 3.8, 0), at(box(5.9, 0.4, 7.1, trim, 0.03), 0, 7.7, 0));
		for (const x of [-2.6, 2.6]) g.add(at(box(0.5, 7.6, 0.3, trim, 0.03), x, 3.8, 3.3));
		g.add(at(box(4.2, 1.05, 0.14, accent, 0.03), 0, 6.5, 3.36), at(board(4, 0.86, o.text ?? 'SCHOOL', trim, accent), 0, 6.5, 3.44));
		g.add(at(windowAt(2.2, 1.4, trim, o.lamps, o.seed + 3, 3), 0, 4.85, 3.3));
		for (const x of [-0.62, 0.62]) g.add(at(doorAt(1.1, 2.4, o.trim ? tint(accent, -0.1) : '#2d7a55', trim), x, 0.3, 3.3));
		g.add(at(box(3.6, 0.16, 1.5, accent, 0.03), 0, 3.1, 3.95), at(box(4.2, 0.16, 1.9, '#c9c1b2', 0.02, 0.95), 0, 0.08, 4.1), at(box(3.6, 0.16, 1.3, '#d4ccbe', 0.02, 0.95), 0, 0.22, 3.9));
		const clock = painted(1.5, 1.5, (pen, w) => {
			pen.fillStyle = accent;
			pen.beginPath();
			pen.arc(w / 2, w / 2, w * 0.5, 0, 7);
			pen.fill();
			pen.fillStyle = '#fffdf6';
			pen.beginPath();
			pen.arc(w / 2, w / 2, w * 0.43, 0, 7);
			pen.fill();
			pen.strokeStyle = '#1e2430';
			pen.lineCap = 'round';
			for (let i = 0; i < 12; i++) {
				const a = (i / 12) * Math.PI * 2;
				pen.lineWidth = w * 0.02;
				pen.beginPath();
				pen.moveTo(w / 2 + Math.cos(a) * w * 0.36, w / 2 + Math.sin(a) * w * 0.36);
				pen.lineTo(w / 2 + Math.cos(a) * w * 0.4, w / 2 + Math.sin(a) * w * 0.4);
				pen.stroke();
			}
			for (const [a, r, t] of [[-0.6, 0.22, 0.04], [0.9, 0.32, 0.026]]) {
				pen.lineWidth = w * t;
				pen.beginPath();
				pen.moveTo(w / 2, w / 2);
				pen.lineTo(w / 2 + Math.cos(a) * w * r, w / 2 + Math.sin(a) * w * r);
				pen.stroke();
			}
		});
		(clock.material as MeshStandardMaterial).alphaTest = 0.5;
		g.add(at(block(2.6, 2.6, 2.6, 'brick', red), 0, 9.2, 0.6), at(clock, 0, 9.25, 1.92), at(box(3, 0.24, 3, trim, 0.03), 0, 10.6, 0.6));
		for (const [x, z] of [[-1.1, -0.5], [1.1, -0.5], [-1.1, 1.7], [1.1, 1.7]]) g.add(at(box(0.22, 1.3, 0.22, trim, 0.02), x, 11.3, z));
		g.add(at(solid(new SphereGeometry(0.45, 20, 12, 0, Math.PI * 2, 0, Math.PI / 2), plain('#e3b03c', 0.3, {metalness: 0.7})), 0, 11.05, 0.6), at(solid(new ConeGeometry(2.3, 1.6, 4), plain('#2f6a66', 0.7)), 0, 12.75, 0.6, Math.PI / 4), at(ball(0.16, plain('#e3b03c', 0.3, {metalness: 0.7})), 0, 13.6, 0.6));
		return g;
	},
	court: (o) => {
		const [w, , d] = o.size ?? [4, 0, 4];
		const face = painted(w, d, (pen, pw, ph) => {
			const tones = ['#2f7fd0', '#2f9c58', '#f2a52c', '#dd3f30'];
			[[0, 0], [1, 0], [0, 1], [1, 1]].forEach(([x, y], i) => {
				pen.fillStyle = tones[i];
				pen.fillRect((x * pw) / 2, (y * ph) / 2, pw / 2, ph / 2);
				pen.fillStyle = '#fffaf0';
				pen.font = `900 ${ph * 0.16}px "Segoe UI Black", Arial`;
				pen.textAlign = 'center';
				pen.textBaseline = 'middle';
				pen.fillText(String(i + 1), ((x + 0.5) * pw) / 2, ((y + 0.5) * ph) / 2);
			});
			pen.strokeStyle = '#fffaf0';
			pen.lineWidth = pw * 0.025;
			pen.strokeRect(pw * 0.012, ph * 0.012, pw * 0.976, ph * 0.976);
			pen.strokeRect(pw * 0.012, ph * 0.5, pw * 0.976, 0.1);
			pen.strokeRect(pw * 0.5, ph * 0.012, 0.1, ph * 0.976);
			const roll = seeded(3);
			pen.fillStyle = 'rgba(60,60,70,0.16)';
			for (let i = 0; i < 900; i++) pen.fillRect(roll() * pw, roll() * ph, 2 + roll() * 5, 1 + roll() * 3);
		}, 260, 0.85);
		face.rotation.x = -Math.PI / 2;
		face.position.y = 0.012;
		return group(face);
	},
	road_line: (o) => {
		const length = o.size?.[0] ?? 2;
		const line = new Mesh(new PlaneGeometry(length, o.size?.[2] ?? 0.14), plain(o.colour ?? '#f1ead2', 0.85));
		line.rotation.x = -Math.PI / 2;
		line.position.y = 0.01;
		line.receiveShadow = true;
		return group(line);
	},
	kerb: (o) => at(box(o.size?.[0] ?? 10, 0.16, 0.3, o.colour ?? '#bdb6aa', 0.04, 0.95), 0, 0.08, 0),
	swing: (o) => {
		const steel = plain(o.colour ?? '#e2533c', 0.4);
		const g = group(at(box(2.8, 0.1, 0.1, steel), 0, 2.4, 0));
		for (const x of [-1.4, 1.4]) {
			for (const s of [-1, 1]) {
				const leg = at(box(0.09, 2.6, 0.09, steel), x, 1.2, s * 0.45);
				leg.rotation.x = -s * 0.36;
				g.add(leg);
			}
		}
		for (const x of [-0.6, 0.6]) {
			g.add(at(box(0.5, 0.05, 0.22, '#2b3440'), x, 0.6, 0));
			for (const s of [-1, 1]) g.add(at(post(0.01, 1.8, '#a5abb3', 0.01, 6), x + s * 0.22, 1.5, 0));
		}
		return g;
	},
	parasol: (o) => {
		const tones = [o.colour ?? '#e7473a', o.trim ?? '#fbf6ea'];
		const g = group(at(post(0.03, 2.2, '#efe9dc', 0.03, 10), 0, 1.1, 0));
		for (let i = 0; i < 12; i++) {
			const wedge = at(solid(new ConeGeometry(1.15, 0.5, 4, 1, true, (i / 12) * Math.PI * 2, Math.PI / 6), plain(tones[i % 2], 0.8, {side: DoubleSide})), 0, 2.1, 0);
			g.add(wedge);
		}
		g.add(at(ball(0.05, tones[0]), 0, 2.38, 0));
		return g;
	},
	towel: (o) => {
		const face = painted(1.8, 0.9, (pen, w, h) => {
			for (let i = 0; i < 9; i++) {
				pen.fillStyle = i % 2 ? (o.trim ?? '#fbf6ea') : (o.colour ?? '#3f9fc9');
				pen.fillRect((i * w) / 9, 0, w / 9, h);
			}
		});
		face.rotation.x = -Math.PI / 2;
		face.position.y = 0.015;
		return group(face);
	},
	rock: (o) => at(solid(rockShape(o.size?.[0] ?? 0.6, o.seed), plain(o.colour ?? '#8b8378', 0.92, {flatShading: true})), 0, (o.size?.[0] ?? 0.6) * 0.26, 0),
	jetty: (o) => {
		const length = o.size?.[0] ?? 9;
		const g = new Group();
		for (let i = 0; i < length / 0.3; i++) g.add(at(box(0.27, 0.07, 1.8, tint('#a77a4c', ((i * 37) % 7) * 0.03 - 0.1), 0.01, 0.9), -length / 2 + i * 0.3, 0.75, 0));
		for (let x = -length / 2; x <= length / 2; x += 1.8) for (const z of [-0.85, 0.85]) g.add(at(post(0.1, 2, '#6e4d33', 0.1, 10), x, 0.4, z));
		return g;
	},
	lighthouse: (o) => {
		const g = new Group();
		for (let i = 0; i < 5; i++) g.add(at(post(1.5 - i * 0.16, 1.9, plain(i % 2 ? (o.colour ?? '#d8402f') : '#f7f2e6', 0.7), 1.34 - i * 0.16, 36), 0, 0.95 + i * 1.9, 0));
		g.add(at(post(1.15, 0.18, '#2c3742', 1.15, 30), 0, 9.6, 0), at(bulb(0.5, glowOf(o, 0.5)), 0, 10.2, 0), at(post(0.6, 1.1, plain('#bcd9e6', 0.1, {transparent: true, opacity: 0.4}), 0.6), 0, 10.2, 0), at(solid(new ConeGeometry(0.95, 0.9, 28), plain(o.colour ?? '#d8402f', 0.6)), 0, 11.2, 0));
		return g;
	},
	table: (o) => {
		const [w, h, d] = o.size ?? [1.5, 0.78, 0.9];
		const wood = surface('boards', o.colour ?? '#b27a45').material;
		const g = group(at(solid(rounded(w, 0.07, d, 0.02), wood), 0, h - 0.035, 0));
		for (const x of [-1, 1]) for (const z of [-1, 1]) g.add(at(box(0.08, h - 0.07, 0.08, tint(o.colour ?? '#b27a45', -0.2)), x * (w / 2 - 0.08), (h - 0.07) / 2, z * (d / 2 - 0.08)));
		return g;
	},
	chair: (o) => {
		const colour = o.colour ?? '#c98a4b';
		const g = group(at(box(0.62, 0.06, 0.58, colour), 0, 0.6, 0), at(box(0.62, 0.26, 0.05, colour), 0, 1.2, -0.27));
		for (const x of [-0.27, 0.27]) g.add(at(box(0.06, 0.6, 0.06, tint(colour, -0.25)), x, 0.3, 0.24), at(box(0.06, 1.34, 0.06, tint(colour, -0.25)), x, 0.67, -0.27));
		return g;
	},
	desk: (o) => {
		const colour = o.colour ?? '#d9a15e';
		const steel = plain('#5f6f82', 0.4, {metalness: 0.5});
		const g = group(at(box(1.05, 0.06, 0.62, colour), 0, 0.86, 0), at(box(0.95, 0.12, 0.5, steel), 0, 0.77, 0), at(box(0.3, 0.02, 0.22, '#fbf8ee', 0.002), -0.2, 0.9, 0.06, 0.2), at(post(0.008, 0.2, '#f0b429', 0.008, 8), 0.2, 0.9, 0.1));
		(g.children[3] as Mesh).rotation.z = Math.PI / 2;
		for (const x of [-0.46, 0.46]) for (const z of [-0.25, 0.25]) g.add(at(post(0.025, 0.76, steel, 0.025, 10), x, 0.38, z));
		return g;
	},
	shelf: (o) => {
		const [w, h, d] = o.size ?? [1.6, 2, 0.36];
		const wood = o.colour ?? '#9a6238';
		const g = group(at(box(w, h, 0.04, tint(wood, -0.35)), 0, h / 2, -d / 2), at(box(0.05, h, d, wood), -w / 2, h / 2, 0), at(box(0.05, h, d, wood), w / 2, h / 2, 0));
		const rows = Math.max(2, Math.round(h / 0.45));
		for (let r = 0; r <= rows; r++) {
			const y = (r * h) / rows;
			g.add(at(box(w, 0.045, d, wood), 0, y, 0));
			if (r < rows) g.add(at(shelfRow(w - 0.1, 0.025, o.seed * 7 + r, d), 0, y, 0));
		}
		return g;
	},
	sofa: (o) => {
		const colour = o.colour ?? '#c9483c';
		const g = group(at(box(2.1, 0.4, 0.95, tint(colour, -0.15), 0.08, 0.9), 0, 0.3, 0), at(box(2.1, 0.7, 0.28, colour, 0.12, 0.9), 0, 0.78, -0.36));
		for (const x of [-0.48, 0.48]) g.add(at(box(0.92, 0.22, 0.74, colour, 0.09, 0.9), x, 0.54, 0.08));
		for (const x of [-1.05, 1.05]) g.add(at(box(0.26, 0.66, 0.95, colour, 0.12, 0.9), x, 0.46, 0));
		g.add(at(box(0.42, 0.42, 0.16, o.trim ?? '#f2c14e', 0.07, 0.9), -0.66, 0.84, -0.1));
		return g;
	},
	rug: (o) => {
		const [w, , d] = o.size ?? [2.6, 0, 1.8];
		const face = painted(w, d, (pen, pw, ph) => {
			pen.fillStyle = o.colour ?? '#c2473c';
			pen.fillRect(0, 0, pw, ph);
			pen.strokeStyle = o.trim ?? '#f4e6c4';
			for (const k of [0.05, 0.1, 0.22]) {
				pen.lineWidth = pw * (k === 0.1 ? 0.03 : 0.01);
				pen.strokeRect(pw * k, ph * k, pw * (1 - k * 2), ph * (1 - k * 2));
			}
		}, 220, 1);
		face.rotation.x = -Math.PI / 2;
		face.position.y = 0.014;
		return group(face);
	},
	bed: (o) => group(at(box(1.3, 0.4, 2.3, '#8f5c36'), 0, 0.28, 0), at(box(1.34, 0.9, 0.1, '#8f5c36'), 0, 0.62, -1.15), at(box(1.24, 0.22, 2.2, '#f4f0e6', 0.08, 0.95), 0, 0.56, 0), at(box(1.3, 0.16, 1.5, o.colour ?? '#3f79b8', 0.07, 0.95), 0, 0.64, 0.4), at(box(0.8, 0.18, 0.42, '#ffffff', 0.08, 0.95), 0, 0.74, -0.82)),
	lamp: (o) => {
		const g = group(at(post(0.16, 0.04, '#3a3f46', 0.16), 0, 0.02, 0), at(post(0.02, 1.4, '#3a3f46', 0.02, 10), 0, 0.72, 0), at(solid(new CylinderGeometry(0.16, 0.26, 0.3, 28, 1, true), plain(o.colour ?? '#f1d9a2', 0.8, {side: DoubleSide, emissive: new Color('#ffb65c'), emissiveIntensity: 0.5 * o.lamps})), 0, 1.5, 0), at(bulb(0.07, o.lamps), 0, 1.48, 0));
		g.add(lit(o.lamps, 5, 6, 1.5));
		return g;
	},
	pendant: (o) => {
		const colour = o.colour ?? '#2f5b57';
		const g = group(at(solid(new ConeGeometry(0.3, 0.26, 36, 1, true), plain(colour, 0.4, {side: DoubleSide})), 0, 0, 0), at(bulb(0.08, glowOf(o, 0.6)), 0, -0.1, 0), at(post(0.01, 1.4, '#222222', 0.01, 6), 0, 0.8, 0));
		g.add(lit(glowOf(o, 0.5), 5, 6, -0.2));
		return g;
	},
	blackboard: (o) => {
		const [w, h] = o.size ?? [3.2, 1.4, 0.1];
		const face = painted(w, h, (pen, pw, ph) => {
			pen.fillStyle = '#24483c';
			pen.fillRect(0, 0, pw, ph);
			pen.fillStyle = 'rgba(255,255,255,0.05)';
			const roll = seeded(o.seed + 9);
			for (let i = 0; i < 30; i++) pen.fillRect(roll() * pw, roll() * ph, pw * 0.2, ph * 0.03);
			const rows = lines(o.text ?? '2 + 2 = 4');
			const size = Math.min(ph * 0.3, (ph * 0.82) / (rows.length * 1.25), (pw * 1.45) / Math.max(...rows.map((row) => row.length)));
			pen.font = `700 ${size}px "Segoe Print", "Comic Sans MS", cursive`;
			pen.textAlign = 'center';
			pen.textBaseline = 'middle';
			pen.fillStyle = '#f2f1e6';
			rows.forEach((row, i) => pen.fillText(row, pw / 2, ph * 0.5 + (i - (rows.length - 1) / 2) * size * 1.25));
			noteWords(pen, rows, pw / 2, ph / 2, size * 1.1);
		});
		return group(at(box(w + 0.16, h + 0.16, 0.06, '#a06a3c'), 0, 1.7, 0), at(face, 0, 1.7, 0.035), at(box(w, 0.05, 0.12, '#a06a3c'), 0, 1.7 - h / 2 - 0.1, 0.06));
	},
	fridge: (o) => group(at(box(0.85, 1.9, 0.72, plain(o.colour ?? '#9fd6c6', 0.28), 0.09), 0, 0.97, 0), at(box(0.86, 0.02, 0.73, '#5d8379', 0.002), 0, 1.28, 0), at(box(0.05, 0.32, 0.05, plain('#e6e9ec', 0.3, METAL), 0.02), -0.32, 1.52, 0.38), at(box(0.05, 0.4, 0.05, plain('#e6e9ec', 0.3, METAL), 0.02), -0.32, 0.95, 0.38)),
	counter: (o) => {
		const [w, h, d] = o.size ?? [3, 0.92, 0.66];
		const wood = o.colour ?? '#b9713d';
		const g = group(at(box(w, h - 0.05, d, tint(wood, -0.2)), 0, (h - 0.05) / 2, 0), at(box(w + 0.08, 0.06, d + 0.08, o.trim ?? '#efe6d6', 0.02, 0.3), 0, h - 0.03, 0));
		const doors = Math.max(1, Math.round(w / 0.55));
		for (let i = 0; i < doors; i++) {
			const x = -w / 2 + (w * (i + 0.5)) / doors;
			g.add(at(box(w / doors - 0.05, h - 0.2, 0.04, wood, 0.015), x, h / 2 - 0.03, d / 2 + 0.01), at(ball(0.025, plain('#e6c77a', 0.3, {metalness: 0.8})), x + (i % 2 ? -1 : 1) * (w / doors / 2 - 0.1), h * 0.62, d / 2 + 0.05));
		}
		return g;
	},
	stove: (o) => group(at(box(0.8, 0.92, 0.68, plain(o.colour ?? '#e9e6dd', 0.3), 0.03), 0, 0.46, 0), at(box(0.62, 0.42, 0.03, plain('#2a2d33', 0.15), 0.02), 0, 0.42, 0.35), at(box(0.64, 0.04, 0.05, plain('#d6dade', 0.3, METAL), 0.02), 0, 0.7, 0.38), at(post(0.16, 0.2, plain('#c8392f', 0.25), 0.17, 28), -0.18, 1.03, 0), at(post(0.02, 0.06, '#222222'), -0.18, 1.16, 0)),
	picture: (o) => {
		const [w, h] = o.size ?? [0.8, 0.6, 0];
		const face = painted(w - 0.1, h - 0.1, (pen, pw, ph) => {
			const roll = seeded(o.seed * 5 + 1);
			const sky = pen.createLinearGradient(0, 0, 0, ph);
			sky.addColorStop(0, o.colour ?? '#7fc0e6');
			sky.addColorStop(1, '#fbe3b4');
			pen.fillStyle = sky;
			pen.fillRect(0, 0, pw, ph);
			for (let k = 0; k < 3; k++) {
				pen.fillStyle = ['#6fa35a', '#4f8a50', '#39704a'][k];
				pen.beginPath();
				pen.moveTo(0, ph);
				for (let x = 0; x <= 10; x++) pen.lineTo((x * pw) / 10, ph * (0.5 + k * 0.14 + 0.07 * Math.sin(x * 0.9 + k * 2 + roll() * 0.6)));
				pen.lineTo(pw, ph);
				pen.fill();
			}
			pen.fillStyle = '#fff4c8';
			pen.beginPath();
			pen.arc(pw * 0.72, ph * 0.26, ph * 0.1, 0, 7);
			pen.fill();
		});
		return group(box(w, h, 0.05, o.trim ?? '#8a5a34', 0.01), at(face, 0, 0, 0.03));
	},
	clock: (o) => {
		const rim = solid(new CylinderGeometry(0.28, 0.28, 0.06, 36), plain(o.colour ?? '#d1453a', 0.4));
		rim.rotation.x = Math.PI / 2;
		const dial = new Mesh(new CircleGeometry(0.24, 36), plain('#fffdf6', 0.6));
		return group(rim, at(dial, 0, 0, 0.032), at(box(0.02, 0.17, 0.01, '#1e2430', 0.002), 0, 0.07, 0.04), at(box(0.12, 0.02, 0.01, '#1e2430', 0.002), 0.05, 0, 0.04));
	},
	globe: (o) => group(at(post(0.12, 0.04, '#6e4430', 0.12), 0, 0.02, 0), at(post(0.015, 0.12, '#6e4430', 0.015, 8), 0, 0.09, 0), at(ball(0.17, o.colour ?? '#3f8fd0', 0.35), 0, 0.3, 0), at(foliage(0.1, o.trim ?? '#5fae5a', 4, 5), 0.07, 0.33, 0.09)),
	plant: (o) => group(at(post(0.14, 0.26, plain(o.trim ?? '#c96a3c', 0.75), 0.19), 0, 0.13, 0), at(foliage(0.32, o.colour ?? '#469a48', o.seed, 6), 0, 0.55, 0)),
	jars: (o) => {
		const roll = seeded(o.seed + 11);
		const g = new Group();
		const count = Math.round((o.size?.[0] ?? 1.3) / 0.2);
		for (let i = 0; i < count; i++) {
			const h = 0.15 + roll() * 0.14;
			const x = (i - (count - 1) / 2) * 0.2;
			g.add(at(post(0.07, h, plain(['#e05a3f', '#f2c14e', '#5fae8f', '#4f7fc8', '#e88aa0', '#f4efe6'][i % 6], 0.25), 0.07), x, h / 2, 0), at(post(0.074, 0.035, '#7d5233', 0.074), x, h + 0.017, 0));
		}
		return g;
	},
	board_shelf: (o) => group(box(o.size?.[0] ?? 1.5, 0.05, 0.3, o.colour ?? '#9a5d36')),
	wall: (o) => {
		const [w, h, d] = o.size ?? [8, 3.4, 0.15];
		const [kind, colour] = (o.text ?? 'plaster').split(' ');
		return group(at(block(w, h, d, kind, o.colour ?? colour), 0, h / 2, -d / 2), at(box(w, 0.16, 0.05, o.trim ?? '#f4eee0', 0.01), 0, 0.08, 0.02));
	},
	window: (o) => {
		const [w, h] = o.size ?? [1.2, 1.3, 0];
		return windowAt(w, h, o.trim ?? '#f7f2e6', o.lamps, o.seed, 2);
	},
	view_window: (o) => {
		const [w, h] = o.size ?? [1.5, 1.6, 0];
		const view = painted(w, h, (pen, pw, ph) => {
			const sky = pen.createLinearGradient(0, 0, 0, ph);
			const dark = hour.night || o.lamps > 1.2;
			sky.addColorStop(0, o.colour ?? (dark ? '#101c44' : '#6fb4ea'));
			sky.addColorStop(0.8, dark ? '#3a4f8c' : '#e9f3f7');
			pen.fillStyle = sky;
			pen.fillRect(0, 0, pw, ph);
			const roll = seeded(o.seed + 3);
			for (let k = 0; k < 2; k++) {
				let x = -pw * 0.05;
				while (x < pw) {
					const bw = pw * (0.12 + roll() * 0.12);
					const bh = ph * (0.18 + roll() * 0.2 - k * 0.05);
					pen.fillStyle = dark ? ['#1c2750', '#141c3c'][k] : ['#b7c7cf', '#d08f6b'][k];
					pen.fillRect(x, ph - bh, bw * 0.96, bh);
					pen.beginPath();
					pen.moveTo(x - 3, ph - bh);
					pen.lineTo(x + bw / 2, ph - bh - bw * 0.4);
					pen.lineTo(x + bw, ph - bh);
					pen.fill();
					x += bw;
				}
			}
		}, 200);
		(view as Mesh).material = new MeshBasicMaterial({map: view.material.map, color: new Color(1.15, 1.12, 1.05)});
		const g = windowAt(w, h, o.trim ?? '#f7f2e6', 0, 1, 2);
		g.remove(g.children[0]);
		g.add(at(view, 0, 0, 0.015));
		for (const s of [-1, 1]) {
			for (let i = 0; i < 4; i++) {
				const fold = at(solid(new CylinderGeometry(0.07, 0.08, h + 0.5, 10), plain(tint(o.text ?? '#d9574a', i % 2 ? 0 : -0.14), 0.9)), s * (w / 2 + 0.02 + i * 0.09), 0.02, 0.16);
				fold.scale.z = 0.6;
				g.add(fold);
			}
		}
		g.add(at(box(w + 1, 0.05, 0.05, '#7d5233', 0.02), 0, h / 2 + 0.28, 0.18));
		return g;
	},
	door: (o) => doorAt(1.1, 2.3, o.colour ?? '#b5783f', o.trim ?? '#f4eee0'),
	shell: (o) => {
		const points: Vector2[] = [];
		for (let i = 0; i <= 28; i++) {
			const v = i / 28;
			const r = 0.2 * 0.36 * Math.sin(Math.PI * Math.min(1, v * 1.2)) ** 0.7 * (1 - v * 0.55) * (1 + 0.14 * Math.sin(v * 44));
			points.push(new Vector2(Math.max(0.001, r), v * 0.2));
		}
		const cone = solid(new LatheGeometry(points, 22), plain(o.colour ?? '#f4c3ae', 0.35));
		const lip = at(ball(0.04, o.trim ?? '#f58f8f', 0.3), 0.035, 0.05, 0.02);
		lip.scale.set(0.8, 1.5, 0.6);
		return group(cone, lip);
	},
	book: (o) => group(at(box(0.26, 0.06, 0.34, o.colour ?? '#2f6fb3', 0.008), 0, 0.03, 0), at(box(0.24, 0.044, 0.33, '#f7f2e2', 0.002), 0.012, 0.03, 0)),
	phone: (o) => group(at(box(0.15, 0.3, 0.025, o.colour ?? '#20242c', 0.02, 0.3), 0, 0.15, 0), at(new Mesh(new PlaneGeometry(0.13, 0.26), new MeshBasicMaterial({color: new Color(o.trim ?? '#8fd3ff').multiplyScalar(1.2)})), 0, 0.15, 0.014)),
	cup: (o) => {
		const handle = at(solid(new TorusGeometry(0.05, 0.014, 8, 20), plain(o.colour ?? '#e7b13a', 0.35)), 0.085, 0.08, 0);
		return group(at(post(0.07, 0.16, plain(o.colour ?? '#e7b13a', 0.35), 0.08), 0, 0.08, 0), handle);
	},
	bell: (o) => {
		const brass = plain(o.colour ?? '#ffc63d', 0.3, {metalness: 0.05, side: DoubleSide});
		return group(solid(new LatheGeometry([[0.001, 0.215], [0.03, 0.212], [0.054, 0.196], [0.067, 0.168], [0.074, 0.13], [0.081, 0.09], [0.092, 0.055], [0.11, 0.026], [0.132, 0.006], [0.136, -0.002], [0.13, -0.008], [0.118, 0.002], [0.1, 0.03], [0.08, 0.08], [0.066, 0.15], [0.001, 0.185]].map(([x, y]) => new Vector2(x, y)), 28), brass), at(post(0.02, 0.16, o.trim ?? '#7a4b2c', 0.026), 0, 0.28, 0), at(ball(0.03, brass), 0, -0.01, 0));
	},
	key: (o) => {
		const brass = plain(o.colour ?? '#eabf45', 0.25, {metalness: 0.75});
		const ring = at(solid(new TorusGeometry(0.07, 0.02, 10, 24), brass), 0, 0.36, 0);
		return group(ring, at(post(0.018, 0.28, brass, 0.018, 12), 0, 0.15, 0), at(box(0.09, 0.03, 0.025, brass, 0.004), 0.05, 0.03, 0), at(box(0.07, 0.03, 0.025, brass, 0.004), 0.04, 0.09, 0));
	},
	lantern: (o) => {
		const iron = plain(o.colour ?? '#333a44', 0.4, {metalness: 0.5});
		const g = group(at(box(0.2, 0.03, 0.2, iron), 0, 0.02, 0), at(box(0.2, 0.03, 0.2, iron), 0, 0.28, 0), at(solid(new ConeGeometry(0.14, 0.1, 4), iron), 0, 0.34, 0, Math.PI / 4), at(bulb(0.06, Math.max(0.7, o.lamps)), 0, 0.14, 0));
		for (const x of [-0.085, 0.085]) for (const z of [-0.085, 0.085]) g.add(at(box(0.018, 0.26, 0.018, iron, 0.002), x, 0.15, z));
		g.add(lit(Math.max(0.3, o.lamps), 2.5, 4, 0.15));
		return g;
	},
	candle: (o) => {   // a stub in a brass dish, its flame a bright drop
		const g = group(at(post(0.1, 0.02, '#b9974e', 0.1, 20), 0, 0.01, 0), at(post(0.045, 0.16, o.colour ?? '#f1e6c8', 0.045, 16), 0, 0.1, 0));
		const flame = bulb(0.035, Math.max(0.5, o.lamps));
		flame.name = 'wick';   // a flame_bend effect stands on it and takes its place
		flame.scale.set(1, 1.9, 1);
		g.add(at(flame, 0, 0.24, 0), lit(Math.max(0.35, o.lamps), 3.2, 5, 0.24));
		return g;
	},
	umbrella: (o) => {
		const tones = [o.colour ?? '#e6443a', o.trim ?? tint(o.colour ?? '#e6443a', -0.18)];
		const g = group(at(post(0.014, 1.26, '#3a3f46', 0.014, 10), 0, 0.63, 0));
		for (let i = 0; i < 8; i++) g.add(at(solid(new SphereGeometry(0.72, 6, 10, (i / 8) * Math.PI * 2, Math.PI / 4, 0, Math.PI * 0.36), plain(tones[i % 2], 0.6, {side: DoubleSide})), 0, 0.62, 0));
		g.add(at(post(0.012, 0.1, '#3a3f46', 0.004, 8), 0, 1.38, 0));
		return g;
	},
	balloon: (o) => {
		const skin = ball(0.24, plain(o.colour ?? '#ec4b5f', 0.2));
		skin.scale.y = 1.2;
		return group(at(skin, 0, 1.35, 0), at(post(0.004, 1.1, '#f4f0e4', 0.004, 5), 0, 0.55, 0), at(solid(new ConeGeometry(0.03, 0.05, 8), plain(o.colour ?? '#ec4b5f', 0.3)), 0, 1.06, 0));
	},
	ball: (o) => {
		const r = o.size?.[0] ?? 0.2;
		const stripe = solid(new TorusGeometry(r * 0.97, r * 0.07, 10, 40), plain(o.trim ?? '#fdf6e6', 0.4));
		stripe.rotation.x = 1.2;
		return group(at(group(ball(r, o.colour ?? '#e23d30', 0.35), stripe), 0, r, 0));
	},
	flower: (o) => {
		const g = group(at(post(0.012, 0.34, '#4c8f3e', 0.012, 8), 0, 0.17, 0), at(ball(0.04, '#f6c63c'), 0, 0.36, 0.01));
		for (let i = 0; i < 6; i++) {
			const petal = at(ball(0.05, o.colour ?? '#f07fa5'), Math.sin((i / 6) * 6.283) * 0.065, 0.36 + Math.cos((i / 6) * 6.283) * 0.065, 0);
			petal.scale.z = 0.35;
			g.add(petal);
		}
		return g;
	},
	letter: (o) => {
		const face = painted(0.36, 0.26, (pen, w, h) => {
			pen.fillStyle = o.colour ?? '#fbf5e4';
			pen.fillRect(0, 0, w, h);
			pen.strokeStyle = '#b9a988';
			pen.lineWidth = w * 0.02;
			pen.strokeRect(0, 0, w, h);
			pen.beginPath();
			pen.moveTo(0, 0);
			pen.lineTo(w / 2, h * 0.6);
			pen.lineTo(w, 0);
			pen.stroke();
			pen.fillStyle = o.trim ?? '#d23b32';
			pen.beginPath();
			pen.arc(w / 2, h * 0.58, w * 0.08, 0, 7);
			pen.fill();
		});
		return group(at(box(0.36, 0.26, 0.015, o.colour ?? '#fbf5e4', 0.003), 0, 0.13, 0), at(face, 0, 0.13, 0.0085));
	},
	placard: (o) => {
		const [w, h] = o.size ?? [0.7, 0.45, 0];
		return group(at(post(0.018, 0.9, '#a87646', 0.018, 8), 0, 0.2, -0.034), at(box(w, h, 0.03, o.trim ?? '#22375c', 0.01), 0, 0.72, 0), at(board(w - 0.05, h - 0.05, o.text ?? '', o.colour ?? '#fdf6e4', o.trim ?? '#22375c'), 0, 0.72, 0.017));
	},
	box: (o) => {
		const [w, h, d] = o.size ?? [0.4, 0.3, 0.3];
		return group(at(box(w, h, d, o.colour ?? '#c99a5f', 0.01, 0.9), 0, h / 2, 0), at(box(w + 0.004, h + 0.004, d * 0.2, o.trim ?? '#efe0b8', 0.002), 0, h / 2, 0));
	},
};

export const THING_NAMES = Object.keys(THINGS);
