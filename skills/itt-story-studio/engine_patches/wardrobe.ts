import {BoxGeometry, CatmullRomCurve3, ConeGeometry, CylinderGeometry, TubeGeometry, DoubleSide, Group, IcosahedronGeometry, LatheGeometry, type Material, type Mesh, MeshStandardMaterial, SphereGeometry, TorusGeometry, Vector2, Vector3} from 'three';
import {type Detail, type Figure, headShape, type Look, matte, type Paint, paintedBox, rounded, solid, type Surface} from './body';
import type {FaceStyle} from './faces';
import {FEET_NAMES, footwearOf} from './feet';
import {band, EMBLEMS, fill, LEGS, stripes, tint, TOPS, type Trim} from './garments';
import {buildHair, type Cover, HAIR_STYLES} from './hair';
import {noiseHeight, outline, ribsHeight, seeded, weave} from './pen';
import type {CastEntry, Garment} from './plan';

const flat =
	(colour: string): Paint =>
	(side, pen, w, h) =>
		fill(pen, w, h, colour, side.charCodeAt(1));

const cloth = (colour: string, roughness = 0.85) => matte({color: colour, roughness});

const turned = (points: [number, number][], colour: string, roughness = 0.9) =>
	solid(
		new LatheGeometry(
			points.map(([x, y]) => new Vector2(x, y)),
			48,
		),
		new MeshStandardMaterial({color: colour, roughness, side: DoubleSide}),
	);

const dome = (colour: string, roughness = 0.85) => solid(new SphereGeometry(0.8, 40, 20, 0, Math.PI * 2, 0, Math.PI / 2), cloth(colour, roughness));

const HATS: Record<string, (g: Trim) => Group> = {
	cap: (g) => {
		const hat = new Group();
		const top = dome(g.colour);
		top.scale.set(0.96, 0.78, 0.92);
		hat.add(top);
		for (let i = 0; i < 6; i++) {
			const seam = solid(new TorusGeometry(0.8, 0.012, 6, 40, Math.PI / 2), cloth(tint(g.colour, -0.35)));
			seam.rotation.y = (i / 6) * Math.PI * 2;
			seam.scale.set(0.965, 0.785, 0.925);
			hat.add(seam);
		}
		const peak = solid(new CylinderGeometry(0.62, 0.66, 0.06, 40, 1, false, -Math.PI / 2, Math.PI), cloth(g.trim));
		peak.position.set(0, 0.03, 0.62);
		peak.rotation.x = 0.12;
		hat.add(peak);
		const button = solid(new SphereGeometry(0.06, 12, 8), cloth(g.trim));
		button.position.y = 0.63;
		hat.add(button);
		hat.position.set(0, 1.04, -0.02);
		return hat;
	},
	beanie: (g) => {
		const hat = new Group();
		const top = dome(g.colour, 0.98);
		top.scale.set(0.98, 0.86, 0.94);
		hat.add(top);
		for (let i = 0; i < 40; i++) {
			const a = (i / 40) * Math.PI * 2;
			const rib = solid(new CylinderGeometry(0.06, 0.06, 0.3, 8), cloth(i % 2 ? g.trim : tint(g.trim, -0.14), 0.98));
			rib.position.set(Math.sin(a) * 0.8, 0.06, Math.cos(a) * 0.76);
			hat.add(rib);
		}
		const pom = solid(new IcosahedronGeometry(0.2, 2), cloth(g.trim, 1));
		pom.position.y = 0.78;
		hat.add(pom);
		hat.position.set(0, 1.02, -0.02);
		return hat;
	},
	straw: (g) => {
		const hat = new Group();
		hat.add(turned([[0, 0.5], [0.5, 0.48], [0.64, 0.4], [0.7, 0.04], [0.9, 0], [1.22, 0.05], [1.24, 0.02], [0.9, -0.04], [0.68, -0.03]], g.colour));
		const ribbon = solid(new CylinderGeometry(0.695, 0.715, 0.16, 48, 1, true), new MeshStandardMaterial({color: g.trim, roughness: 0.7, side: DoubleSide}));
		ribbon.position.y = 0.12;
		hat.add(ribbon);
		hat.position.set(0, 1.12, -0.02);
		return hat;
	},
	hard_hat: (g) => {
		const hat = new Group();
		hat.add(turned([[0, 0.62], [0.3, 0.59], [0.58, 0.42], [0.74, 0.1], [0.76, 0.02], [0.98, -0.03], [0.96, -0.07], [0.74, -0.03]], g.colour, 0.3));
		const ridge = solid(rounded(0.2, 0.1, 1.25, 0.05), matte({color: g.colour, roughness: 0.3}));
		ridge.position.y = 0.58;
		hat.add(ridge);
		hat.position.set(0, 1.12, 0);
		return hat;
	},
	top_hat: (g) => {
		const hat = new Group();
		const felt = matte({color: g.colour, roughness: 0.7});
		hat.add(put(solid(new CylinderGeometry(0.86, 0.86, 0.06, 40), felt), 0, 0, 0));
		hat.add(put(solid(new CylinderGeometry(0.56, 0.6, 0.9, 40), felt), 0, 0.47, 0));
		hat.add(put(solid(new CylinderGeometry(0.605, 0.61, 0.16, 40), matte({color: g.trim, roughness: 0.55})), 0, 0.12, 0));
		hat.position.set(0, 1.44, 0);
		return hat;
	},
	crown: (g) => {
		const hat = new Group();
		const gold = matte({color: g.colour, metalness: 0.35, roughness: 0.42, side: DoubleSide});
		hat.add(solid(new CylinderGeometry(0.62, 0.58, 0.3, 40, 1, true), gold));
		for (let i = 0; i < 8; i++) {
			const a = (i / 8) * Math.PI * 2;
			const point = solid(new ConeGeometry(0.16, 0.34, 4), gold);
			point.position.set(Math.sin(a) * 0.62, 0.28, Math.cos(a) * 0.62);
			hat.add(point);
			const gem = solid(new IcosahedronGeometry(0.07, 0), matte({color: i % 2 ? g.trim : '#3f8fe0', roughness: 0.15}));
			gem.position.set(Math.sin(a) * 0.64, 0, Math.cos(a) * 0.64);
			hat.add(gem);
		}
		hat.position.set(0, 1.56, 0);
		return hat;
	},
	headphones: (g) => {
		const hat = new Group();
		hat.add(solid(new TorusGeometry(0.8, 0.06, 12, 40, Math.PI), matte({color: g.colour, roughness: 0.4})));
		for (const s of [-1, 1]) {
			const cup = solid(new CylinderGeometry(0.26, 0.26, 0.18, 28), matte({color: g.trim, roughness: 0.5}));
			cup.rotation.z = Math.PI / 2;
			cup.position.set(s * 0.76, -0.02, 0);
			hat.add(cup);
		}
		hat.position.y = 0.82;
		return hat;
	},
	bow: (g) => {
		const hat = new Group();
		for (const s of [-1, 1]) {
			const loop = solid(new SphereGeometry(0.24, 20, 14), cloth(g.colour));
			loop.scale.set(1.15, 0.85, 0.5);
			loop.rotation.z = s * 0.35;
			loop.position.x = s * 0.24;
			hat.add(loop);
		}
		hat.add(solid(new SphereGeometry(0.11, 14, 10), cloth(tint(g.colour, -0.2))));
		hat.position.set(0.34, 1.56, 0.28);
		hat.rotation.z = -0.25;
		return hat;
	},
};

const HEAVY = {metalness: 0.45, roughness: 0.4};

HATS.anvil = (g) => {
	const hat = new Group();
	const iron = matte({color: g.colour, ...HEAVY});
	const edge = matte({color: g.trim, ...HEAVY});
	const part = (w: number, h: number, d: number, y: number, x = 0, material = iron) => {
		const piece = solid(rounded(w, h, d, 0.05), material);
		piece.position.set(x, y, 0);
		hat.add(piece);
		return piece;
	};
	part(1.5, 0.22, 1.2, 0.11);
	part(0.95, 0.2, 0.8, 0.3);
	part(0.66, 0.34, 0.56, 0.54);
	part(1.75, 0.4, 0.86, 0.88);
	part(1.77, 0.08, 0.88, 1.06, 0, edge);
	const horn = solid(new ConeGeometry(0.34, 0.95, 24), iron);
	horn.rotation.z = -Math.PI / 2;
	horn.scale.y = 1;
	horn.position.set(1.3, 0.9, 0);
	hat.add(horn);
	hat.position.set(0, 1.36, 0);
	return hat;
};

const COVERS: Record<string, Cover> = {cap: {from: 1.04, wide: 0.69, high: 0.52}, beanie: {from: 1.0, wide: 0.69, high: 0.56}, straw: {from: 1.08, wide: 0.62, high: 0.38}, hard_hat: {from: 1.08, wide: 0.66, high: 0.48}, anvil: {from: 1.2, wide: 0.66, high: 0.2}, top_hat: {from: 1.2, wide: 0.66, high: 0.2}};

const strap = (from: Vector3, to: Vector3, width: number, material: Material) => {
	const belt = solid(rounded(width, from.distanceTo(to), 0.05, 0.02), material);
	belt.position.copy(from).add(to).multiplyScalar(0.5);
	belt.quaternion.setFromUnitVectors(new Vector3(0, 1, 0), to.clone().sub(from).normalize());
	return belt;
};

// cloth that hangs free: a group pivoting at the shoulders, swung back by the stride in body.ts
const hung = (figure: Figure, piece: Mesh) => {
	let loose = figure.chest.getObjectByName('loose');
	if (!loose) {
		loose = put(new Group(), 0, 2.05, 0);
		loose.name = 'loose';
		figure.chest.add(loose);
	}
	piece.position.y -= 2.05;
	loose.add(piece);
};

const canvasCloth = (colour: string): Surface => ({paint: flat(colour), bump: (_side, pen, w, h, ppu) => weave(pen, w, h, Math.max(3, ppu * 0.018), 66), roughness: 0.94, bumpScale: 1.8});

const put = <T extends Mesh | Group>(object: T, x: number, y: number, z: number) => {
	object.position.set(x, y, z);
	return object;
};

const EXTRAS: Record<string, (figure: Figure, colour: string | undefined, detail: Detail) => void> = {
	satchel: (figure, colour = '#dccfae', detail) => {
		const leather = matte({color: '#6e4430', roughness: 0.45});
		const bag = new Group();
		bag.add(paintedBox(0.95, 0.86, 0.36, 0.07, canvasCloth(colour), detail));
		bag.add(put(paintedBox(1, 0.4, 0.4, 0.07, canvasCloth(tint(colour, 0.08)), detail), 0, 0.26, 0.015));
		for (const x of [-0.22, 0.22]) {
			bag.add(put(solid(rounded(0.12, 0.46, 0.05, 0.02), leather), x, 0.1, 0.21));
			const buckle = put(solid(new TorusGeometry(0.06, 0.016, 8, 4), matte({color: '#d8b25a', metalness: 0.7, roughness: 0.3})), x, -0.06, 0.24);
			buckle.rotation.z = Math.PI / 4;
			bag.add(buckle);
		}
		figure.chest.add(put(bag, 0.42, -0.24, 0.72));
		figure.chest.add(strap(new Vector3(-0.64, 2.02, 0.53), new Vector3(0.02, 0.1, 0.56), 0.24, leather));
		figure.chest.add(strap(new Vector3(-0.64, 2.02, -0.53), new Vector3(0.75, 0.3, -0.53), 0.24, leather));
		figure.chest.add(strap(new Vector3(-0.64, 2.03, 0.54), new Vector3(-0.64, 2.03, -0.54), 0.24, leather));
	},
	backpack: (figure, colour = '#d24b3e', detail) => {
		figure.chest.add(put(paintedBox(1.4, 1.5, 0.6, 0.16, canvasCloth(colour), detail), 0, 1.05, -0.82));
		figure.chest.add(put(paintedBox(1.1, 0.66, 0.24, 0.1, canvasCloth(tint(colour, -0.18)), detail), 0, 0.72, -1.16));
		const webbing = cloth(tint(colour, -0.35));
		for (const x of [-0.62, 0.62]) {
			figure.chest.add(strap(new Vector3(x, 2.03, 0.53), new Vector3(x * 1.1, 0.7, 0.54), 0.24, webbing));
			figure.chest.add(strap(new Vector3(x, 2.03, 0.54), new Vector3(x, 2.03, -0.6), 0.24, webbing));
		}
	},
	scarf: (figure, colour = '#d8402f', detail) => {
		const wool: Surface = {paint: (_side, pen, w, h, ppu) => stripes(pen, w, h, ppu, colour, tint(colour, 0.65), 0.3), bump: (_side, pen, w, h, ppu) => ribsHeight(pen, w, h, ppu * 0.05, false, 60), roughness: 0.98, bumpScale: 2};
		figure.chest.add(put(paintedBox(1.62, 0.34, 1.36, 0.16, wool, detail), 0, 2.06, 0.04));
		const tail = put(paintedBox(0.42, 1.1, 0.14, 0.05, wool, detail), 0.4, 1.42, 0.62);
		tail.rotation.z = 0.08;
		figure.chest.add(tail);
	},
	rope: (figure, colour = '#d9b377') => {
		const coil = new Group();
		const strand = matte({color: colour, roughness: 0.95});
		const worn = matte({color: tint(colour, -0.2), roughness: 0.95});
		for (let i = 0; i < 5; i++) {
			const turn = solid(new TorusGeometry(0.46 + (i % 2) * 0.05, 0.075, 10, 32), i % 2 ? worn : strand);
			turn.position.z = i * 0.085;
			turn.scale.y = 1.15;
			coil.add(turn);
		}
		coil.add(put(solid(rounded(0.2, 0.34, 0.52, 0.05), matte({color: '#6e4430', roughness: 0.6})), 0, 0.52, 0.17));
		figure.chest.add(put(coil, 0.62, 0.28, 0.58));
		figure.chest.add(put(solid(rounded(2.08, 0.22, 1.08, 0.03), matte({color: '#6e4430', roughness: 0.6})), 0, 0.12, 0));
	},
	glasses: (figure, colour = '#1c1c22') => {
		const frame = matte({color: colour, roughness: 0.3});
		for (const x of [-0.24, 0.24]) {
			figure.head.add(put(solid(new TorusGeometry(0.21, 0.026, 10, 32), frame), x, 0.78, 0.69));
			figure.head.add(put(solid(new BoxGeometry(0.03, 0.04, 0.7), frame), x * 2.85, 0.8, 0.34));
		}
		figure.head.add(put(solid(new BoxGeometry(0.1, 0.03, 0.03), frame), 0, 0.8, 0.69));
	},
	moustache: (figure, colour = '#4a3222') => {
		for (const s of [-1, 1]) {
			const half = put(solid(new SphereGeometry(0.16, 18, 12), cloth(colour, 0.6)), s * 0.15, 0.56, 0.64);
			half.scale.set(1.35, 0.55, 0.5);
			half.rotation.z = -s * 0.28;
			figure.head.add(half);
		}
	},
	// one sculpted beard: a full jaw, a point below the chin and a moustache, never a row of balls
	beard: (figure, colour = '#d9d4ca') => {
		const hair = cloth(colour, 0.85);
		const lock = (points: number[][], wide: number) => solid(new TubeGeometry(new CatmullRomCurve3(points.map(([x, y, z]) => new Vector3(x, y, z))), 24, wide, 8), hair);
		for (const s of [-1, 1]) {
			figure.head.add(lock([[s * 0.64, 0.42, 0.38], [s * 0.5, 0.14, 0.58], [s * 0.2, 0.02, 0.66], [0, -0.02, 0.68]], 0.1));
			figure.head.add(lock([[0, 0.34, 0.69], [s * 0.18, 0.33, 0.69], [s * 0.34, 0.2, 0.66]], 0.05));
			figure.head.add(lock([[s * 0.34, 0.08, 0.6], [s * 0.14, -0.16, 0.66], [0, -0.34, 0.66]], 0.085));
		}
		const point = put(solid(new ConeGeometry(0.28, 0.55, 20), hair), 0, -0.2, 0.55);
		point.rotation.x = Math.PI;
		point.scale.z = 0.55;
		figure.head.add(point);
	},
	highcollar: (figure, colour = '#1c1c24') => {
		const wool = matte({color: colour, roughness: 0.6});
		for (const s of [-1, 1]) {
			const wing = put(solid(rounded(0.16, 0.7, 0.8, 0.06), wool), s * 0.72, 2.3, -0.12);
			wing.rotation.z = -s * 0.28;
			figure.chest.add(wing);
		}
		figure.chest.add(put(solid(rounded(1.4, 0.75, 0.16, 0.06), wool), 0, 2.3, -0.55));
	},
	pauldrons: (figure, colour = '#3a2a22') => {
		const leather = matte({color: colour, roughness: 0.55});
		const metal = matte({color: '#9aa1ad', metalness: 0.85, roughness: 0.3});
		for (const s of [-1, 1]) {
			for (const [y, r, m] of [[2.02, 0.5, leather], [1.86, 0.55, leather], [1.8, 0.57, metal]] as const) {
				const plate = put(solid(new SphereGeometry(r, 24, 12, 0, Math.PI * 2, 0, m === metal ? Math.PI * 0.12 : Math.PI * 0.42), m), s * 1.12, y - r * 0.55, 0);
				plate.rotation.z = -s * 0.25;
				figure.chest.add(plate);
			}
		}
	},
	belt: (figure, colour = '#33241a') => {
		const leather = matte({color: colour, roughness: 0.5});
		const metal = matte({color: '#b9974e', metalness: 0.8, roughness: 0.3});
		figure.chest.add(put(solid(rounded(2.06, 0.26, 1.08, 0.05), leather), 0, 0.12, 0), put(solid(rounded(0.36, 0.32, 0.1, 0.03), metal), 0, 0.12, 0.56));
	},
	stole: (figure, colour = '#7b2d3a') => {
		const silk = matte({color: colour, roughness: 0.6});
		const gold = matte({color: '#d8b25a', metalness: 0.7, roughness: 0.35});
		for (const s of [-1, 1]) {
			const tail = put(solid(rounded(0.34, 2.3, 0.08, 0.03), silk), s * 0.45, 0.9, 0.56);
			tail.rotation.z = s * 0.06;
			figure.chest.add(tail, put(solid(rounded(0.36, 0.1, 0.1, 0.02), gold), s * 0.52, -0.24, 0.57));
		}
	},
	chain: (figure, colour = '#f2c14e') => {
		const gold = matte({color: colour, metalness: 0.45, roughness: 0.35});
		const path = new CatmullRomCurve3([new Vector3(-0.62, 2.04, -0.3), new Vector3(-0.6, 2.05, 0.5), new Vector3(-0.42, 1.55, 0.57), new Vector3(0, 1.22, 0.58), new Vector3(0.42, 1.55, 0.57), new Vector3(0.6, 2.05, 0.5), new Vector3(0.62, 2.04, -0.3)]);
		const links = 44;
		for (let i = 0; i <= links; i++) {
			const link = solid(new TorusGeometry(0.055, 0.02, 6, 14), gold);
			link.position.copy(path.getPoint(i / links));
			link.lookAt(link.position.clone().add(path.getTangent(i / links)));
			link.rotateY(Math.PI / 2);
			link.rotateX(i % 2 ? Math.PI / 2 : 0);
			figure.chest.add(link);
		}
		const medal = put(solid(new CylinderGeometry(0.24, 0.24, 0.05, 32), gold), 0, 0.98, 0.6);
		medal.rotation.x = Math.PI / 2;
		const inner = put(solid(new CylinderGeometry(0.15, 0.15, 0.04, 32), matte({color: tint(colour, -0.25), metalness: 0.5, roughness: 0.3})), 0, 0.98, 0.625);
		inner.rotation.x = Math.PI / 2;
		figure.chest.add(medal, inner);
	},
	// shortcut: the cloak is one stiff curved sheet, give it spring follow-through when somebody has to run in it
	cloak: (figure, colour = '#2a2438') => {
		const wool = matte({color: colour, roughness: 0.9});
		wool.side = DoubleSide;
		const gold = matte({color: '#d8b25a', metalness: 0.75, roughness: 0.32});
		// an arc behind the back and over the sides, wider at the hem
		const sheet = solid(new CylinderGeometry(1.75, 2.35, 3.4, 48, 8, true, Math.PI * 0.58, Math.PI * 0.84), wool);
		sheet.scale.z = 0.42;
		hung(figure, put(sheet, 0, 0.42, -0.02));
		for (const [y, r] of [[2.1, 1.76], [-1.3, 2.35]]) {
			const hem = solid(new TorusGeometry(r, 0.045, 8, 48, Math.PI * 0.84), gold);
			hem.rotation.x = Math.PI / 2;
			hem.rotation.z = Math.PI * 1.08;
			hem.scale.y = 0.42;
			hung(figure, put(hem, 0, y, -0.02));
		}
		for (const s of [-1, 1]) {
			const collar = put(solid(rounded(0.86, 0.26, 1.16, 0.12), wool), s * 0.94, 2.06, -0.05);
			collar.rotation.z = -s * 0.16;
			figure.chest.add(collar);
		}
	},
	// a heavy cloth thrown over one shoulder, with stitched gold, cords and a buckled strap
	drape: (figure, colour = '#22261f') => {
		const wool = matte({color: colour, roughness: 0.95});
				const gold = matte({color: '#b9974e', metalness: 0.6, roughness: 0.42});
		const rope = (points: number[][], wide: number, material: Material) =>
			solid(new TubeGeometry(new CatmullRomCurve3(points.map(([x, y, z]) => new Vector3(x, y, z))), 48, wide, 10), material);
		// cloth with real folds: a cone whose radius ripples round it, deeper toward the hem
		const folds = (top: number, hem: number, high: number, y: number, lean: number) => {
			const shape = new CylinderGeometry(top, hem, high, 96, 16, true);
			const points = shape.attributes.position;
			for (let i = 0; i < points.count; i++) {
				const [x, up, z] = [points.getX(i), points.getY(i), points.getZ(i)];
				const down = 0.5 - up / high;
				const ripple = 1 + (0.02 + 0.11 * down) * Math.sin(Math.atan2(x, z) * 9 + down * 2.2);
				points.setXYZ(i, x * ripple, up, z * ripple);
			}
			shape.computeVertexNormals();
			const sheet = solid(shape, wool);
			wool.side = DoubleSide;
			sheet.scale.z = 0.72;
			sheet.rotation.z = lean;
			hung(figure, put(sheet, -1.45, y, -0.02));
		};
		folds(0.5, 1.12, 1.25, 1.62, -0.32);   // over the shoulder
		folds(0.86, 1.2, 3.1, -0.1, -0.04);   // hanging to the knee
		// the stitched loop on the shoulder
		const loop: number[][] = [];
		for (let i = 0; i <= 24; i++) {
			const a = (i / 24) * Math.PI * 2;
			loop.push([-1.45 + 0.36 * Math.sin(a), 1.3 + 0.15 * Math.sin(a * 2), 0.82]);
		}
		figure.chest.add(rope(loop, 0.022, gold));
		for (const dx of [-0.07, 0.03, 0.13]) figure.chest.add(rope([[-0.55 + dx, 1.6, 0.66], [-0.72 + dx * 2, 0.7, 0.8], [-0.62 + dx, -0.4, 0.72]], 0.024, gold));
		figure.chest.add(strap(new Vector3(-0.5, 1.6, 0.62), new Vector3(0.28, 0.2, 0.64), 0.15, matte({color: '#3b2a20', roughness: 0.6})));
		for (const [y, w] of [[0.18, 0.5], [-0.08, 0.5]]) figure.chest.add(put(solid(rounded(w, 0.07, 0.09, 0.02), gold), 0.3, y, 0.66));
		for (const x of [0.08, 0.52]) figure.chest.add(put(solid(rounded(0.07, 0.3, 0.09, 0.02), gold), x, 0.05, 0.66));
		const disc = put(solid(new TorusGeometry(0.23, 0.055, 10, 28), gold), -0.52, 1.72, 0.72);
		figure.chest.add(disc, put(solid(new SphereGeometry(0.11, 16, 12), gold), -0.52, 1.72, 0.72));
		for (let i = 0; i < 8; i++) {
			const spoke = put(solid(rounded(0.035, 0.42, 0.035, 0.01), gold), -0.52, 1.72, 0.72);
			spoke.rotation.z = (i / 8) * Math.PI;
			figure.chest.add(spoke);
		}
		figure.chest.add(put(solid(new ConeGeometry(0.11, 0.5, 14), matte({color: '#7a3b32', roughness: 0.9})), -0.5, 0.82, 0.86));
		figure.chest.add(rope([[-0.52, 1.5, 0.74], [-0.49, 1.25, 0.86], [-0.5, 1.05, 0.86]], 0.02, gold));
	},
	brooch: (figure, colour = '#e0b85a') => {
		const gold = matte({color: colour, metalness: 0.8, roughness: 0.25});
		const gem = matte({color: '#7a1f3d', metalness: 0.3, roughness: 0.15});
		const disc = put(solid(new CylinderGeometry(0.19, 0.19, 0.07, 24), gold), 0.55, 1.78, 0.6);
		disc.rotation.x = Math.PI / 2;
		figure.chest.add(disc, put(solid(new SphereGeometry(0.09, 16, 12), gem), 0.55, 1.78, 0.66));
		for (const [x, long] of [[0.47, 0.62], [0.63, 0.46]]) {
			figure.chest.add(put(solid(new CylinderGeometry(0.016, 0.016, long, 8), gold), x, 1.72 - long / 2, 0.62), put(solid(new ConeGeometry(0.07, 0.2, 12), gold), x, 1.64 - long, 0.62));
		}
	},
	sash: (figure, colour = '#c8322b') => {
		const silk = matte({color: colour, roughness: 0.55});
		const edge = matte({color: tint(colour, 0.45), roughness: 0.5});
		figure.chest.add(strap(new Vector3(0.6, 2.04, 0.56), new Vector3(-0.78, 0.18, 0.56), 0.4, silk));
		figure.chest.add(strap(new Vector3(0.6, 2.04, -0.56), new Vector3(-0.78, 0.18, -0.56), 0.4, silk));
		figure.chest.add(strap(new Vector3(0.6, 2.06, 0.57), new Vector3(0.6, 2.06, -0.57), 0.4, silk));
		const knot = put(solid(new SphereGeometry(0.2, 16, 12), edge), -0.62, 0.42, 0.6);
		knot.scale.set(1, 0.8, 0.4);
		figure.chest.add(knot);
	},
	apron: (figure, colour = '#f4efe4', detail) => {
		const panel: Paint = (side, pen, w, h, ppu) => {
			fill(pen, w, h, colour, 4);
			if (side === 'pz') outline(pen, [[w * 0.25, h * 0.6], [w * 0.75, h * 0.6], [w * 0.75, h * 0.8], [w * 0.25, h * 0.8]], ppu * 0.02, tint(colour, -0.4), true);
		};
		figure.chest.add(put(paintedBox(1.5, 2.1, 0.06, 0.02, {paint: panel}, detail), 0, 0.62, 0.56));
	},
};

export const EYES: Record<string, Partial<FaceStyle>> = {
	round: {eyeL: [-0.24, 0.8], eyeR: [0.21, 0.79], radiusL: 0.165, radiusR: 0.185, mouth: [0, 0.46]},
	wide: {eyeL: [-0.28, 0.8], eyeR: [0.27, 0.79], radiusL: 0.19, radiusR: 0.21, mouth: [0.02, 0.44]},
	small: {eyeL: [-0.22, 0.76], eyeR: [0.22, 0.76], radiusL: 0.13, radiusR: 0.14, mouth: [0, 0.46]},
	sharp: {eyeL: [-0.23, 0.8], eyeR: [0.22, 0.8], radiusL: 0.12, radiusR: 0.12, mouth: [0, 0.45], thick: 0.06, line: 0.03, pupil: 0.05},
	bold: {eyeL: [-0.25, 0.8], eyeR: [0.22, 0.8], radiusL: 0.15, radiusR: 0.15, mouth: [0, 0.45], thick: 0.075, line: 0.035, pupil: 0.045},
	big: {eyeL: [-0.26, 0.8], eyeR: [0.23, 0.8], radiusL: 0.2, radiusR: 0.2, mouth: [0, 0.44], thick: 0.05, line: 0.028, pupil: 0.07},
	storybook: {eyeL: [-0.24, 0.88], eyeR: [0.17, 0.86], radiusL: 0.16, radiusR: 0.2, mouth: [-0.11, 0.55], mouthWidth: 0.24, look: [-0.15, 0.05]},
};

export const CHOICES = {
	top: Object.keys(TOPS),
	legs: Object.keys(LEGS),
	hair: HAIR_STYLES,
	hat: Object.keys(HATS),
	extras: Object.keys(EXTRAS),
	eyes: Object.keys(EYES),
	emblem: Object.keys(EMBLEMS),
	feet: FEET_NAMES,
};

const litSkin = (colour: string) => {
	const channels = [1, 3, 5].map((i) => Number.parseInt(colour.slice(i, i + 2), 16));
	const light = (0.299 * channels[0] + 0.587 * channels[1] + 0.114 * channels[2]) / 255;
	const lift = 1 + 0.5 * Math.min(1, Math.max(0, (0.5 - light) / 0.2));
	return `#${channels.map((v) => Math.min(255, Math.round(v * lift)).toString(16).padStart(2, '0')).join('')}`;
};

const dressed = (g: Garment, trim: string, second: string): Trim => ({colour: g.colour, trim: g.trim ?? trim, text: g.text, emblem: g.emblem, second: g.second ?? second});

const PAPER = '#f3f1ec';

export const lookOf = (entry: CastEntry, detail: Detail, seed: number): Look => {
	if (entry.build !== 'blocky') detail = {...detail, human: true};
	const top = TOPS[entry.top.kind](dressed(entry.top, PAPER, entry.top.kind === 'overalls' ? '#d8402f' : '#f6f3ea'));
	const leg = LEGS[entry.legs.kind](dressed(entry.legs, PAPER, PAPER));
	const tone = litSkin(entry.skin);
	const skin: Surface = {paint: flat(tone), bump: (side, pen, w, h) => noiseHeight(pen, w, h, side.charCodeAt(0), 0.06), roughness: 0.6, bumpScale: 0.5};
	const trim = entry.top.trim ?? PAPER;
	const striped = entry.top.kind === 'stripes' || entry.top.kind === 'overalls';
	const cuffColour = {rib: tint(entry.top.colour, -0.1), trim, hem: tint(striped ? trim : entry.top.colour, -0.22)}[top.cuff];
	const cuffDepth = {rib: 0.18, trim: 0.1, hem: 0.05}[top.cuff];
	const cuffWidth = top.cuff === 'rib' ? 1.05 : 1.1;
	const cuffPaint: Paint = (side, pen, w, h, ppu) => (top.cuff === 'rib' && side !== 'py' && side !== 'ny' ? band(pen, w, 0, h, cuffColour, ppu) : fill(pen, w, h, cuffColour, 2));
	const dressArms = (figure: Figure) => {
		for (const [pivot, side] of [
			[figure.armL, 1],
			[figure.armR, -1],
		] as const) {
			pivot.add(put(paintedBox(1.07, top.length, 1.07, 0.06, {paint: top.sleeve, bump: top.bump, roughness: top.roughness, bumpScale: top.bumpScale}, detail), side * 0.502, 0.535 - top.length / 2, 0));
			const end = 0.535 - top.length;
			pivot.add(put(paintedBox(cuffWidth, cuffDepth, cuffWidth, 0.03, {paint: cuffPaint, roughness: 0.85}, detail), side * 0.502, top.cuff === 'rib' ? end - cuffDepth / 2 + 0.02 : end + cuffDepth / 2, 0));
		}
	};
	const wear = footwearOf(entry.feet ?? {kind: 'shoes'}, {shoes: entry.shoes, soles: entry.soles, skin: tone}, detail);
	const dressLegs = (figure: Figure) => {
		for (const pivot of [figure.legL, figure.legR]) {
			const x = pivot.children[0].position.x;
			const flare = leg.flare ?? 1;
			pivot.add(put(paintedBox(1.04 * flare, leg.length, 1.05 * flare, 0.05, {paint: leg.paint, bump: leg.bump, roughness: leg.roughness, bumpScale: 1.1}, detail), x, 0.01 - leg.length / 2, 0));
			const {foot, shift} = wear.make(pivot === figure.legL ? 1 : -1);
			pivot.add(put(foot, x + shift, 0, 0));
		}
	};
	return {
		head: headShape(tone, entry.build !== 'blocky'),
		detail,
		face: {tall: 1, line: 0.02, thick: 0.038, pupil: 0.03, look: [0, 0], mouthWidth: 0.3, seed, eyeL: [-0.24, 0.8], eyeR: [0.21, 0.79], radiusL: 0.165, radiusR: 0.185, mouth: [0, 0.46], ...EYES[entry.eyes ?? 'round']},
		torso: {paint: top.torso, bump: top.bump, roughness: top.roughness, bumpScale: top.bumpScale},
		arm: skin,
		leg: skin,
		standing: wear.standing,
		dress: (figure) => {
			dressArms(figure);
			dressLegs(figure);
			const hair = entry.hair ?? {style: 'bald', colour: '#000000'};
			figure.head.add(buildHair(figure.look.head, hair.style, hair.colour, hair.band, entry.hat ? COVERS[entry.hat.kind] : null));
			const worn = figure.head.children.length;
			if (entry.hat) figure.head.add(HATS[entry.hat.kind](dressed(entry.hat, PAPER, PAPER)));
			for (const extra of entry.extras ?? []) EXTRAS[extra.kind](figure, extra.colour, detail);
			// hats, glasses and beards are measured for the blocky head: shrink them onto the head this figure has
			const fit = new Vector3(figure.look.head.w / 1.32, figure.look.head.h / 1.46, figure.look.head.d / 1.24);
			for (const piece of figure.head.children.slice(worn)) {
				piece.position.multiply(fit);
				piece.scale.multiply(fit);
			}
		},
	};
};
