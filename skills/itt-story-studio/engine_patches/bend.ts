import {BufferAttribute, BufferGeometry, Group, Matrix4, Mesh, Vector3} from 'three';

// Limbs that bend: every mesh hung on a limb (skin, sleeve, cuff, boot) is cut into thin rings near the joints and
// curled along one smooth arc, so any outfit bends without a rig of its own. Bends are about the limb's own x axis.
export type Hinge = {at: number; long: number};   // distance from the pivot down the limb, and how long the curve is (studs)

const PINCH = 0.94;

// Where a point of the straight limb ends up. angles: positive swings the lower part backwards (a knee), negative forwards (an elbow).
export const bentAt = (hinges: Hinge[], angles: number[], s: number) => {
	let [y, z, turn, curl] = [0, 0, 0, 0];
	let from = 0;
	const straight = (to: number) => {
		const d = to - from;
		y -= Math.cos(turn) * d;
		z -= Math.sin(turn) * d;
		from = to;
	};
	hinges.forEach(({at, long}, i) => {
		const start = at - long / 2;
		if (s <= start) return;
		straight(start);
		const part = Math.min(long, s - start);
		const k = angles[i] / long;
		if (Math.abs(k) < 1e-5) straight(start + part);
		else {
			const next = turn + k * part;
			y -= (Math.sin(next) - Math.sin(turn)) / k;
			z += (Math.cos(next) - Math.cos(turn)) / k;
			turn = next;
			from = start + part;
		}
		curl = s < start + long ? k : 0;
	});
	straight(s);
	return {y, z, turn, curl};
};

export const bentPoint = (hinges: Hinge[], angles: number[], p: Vector3) => {
	if (p.y >= 0) return p.clone();
	const {y, z, turn, curl} = bentAt(hinges, angles, -p.y);
	const deep = curl && p.z * -curl > PINCH ? PINCH / -curl : p.z;
	return new Vector3(p.x, y - deep * Math.sin(turn), z + deep * Math.cos(turn));
};

// Cut every triangle at the given heights so that the limb has rings to bend at.
export const sliced = (geometry: BufferGeometry, cuts: number[]) => {
	const g = geometry.index ? geometry.toNonIndexed() : geometry;
	const names = ['position', 'normal', 'uv'].filter((name) => g.attributes[name]);
	const sizes = names.map((name) => g.attributes[name].itemSize);
	const total = sizes.reduce((a, b) => a + b, 0);
	let triangles: number[][][] = [];
	for (let i = 0; i < g.attributes.position.count; i += 3) {
		triangles.push([0, 1, 2].map((k) => names.flatMap((name, n) => Array.from({length: sizes[n]}, (_, c) => g.attributes[name].getComponent(i + k, c)))));
	}
	for (const cut of cuts) {
		triangles = triangles.flatMap((tri) => {
			const side = tri.map((v) => v[1] - cut);
			if (side.every((d) => d >= -1e-5) || side.every((d) => d <= 1e-5)) return [tri];
			const [above, below]: number[][][] = [[], []];
			tri.forEach((v, k) => {
				const next = tri[(k + 1) % 3];
				const [a, b] = [side[k], side[(k + 1) % 3]];
				if (a >= 0) above.push(v);
				if (a <= 0) below.push(v);
				if (a * b < 0) {
					const u = a / (a - b);
					const mid = v.map((x, c) => x + (next[c] - x) * u);
					above.push(mid);
					below.push(mid);
				}
			});
			return [above, below].flatMap((poly) => Array.from({length: Math.max(0, poly.length - 2)}, (_, k) => [poly[0], poly[k + 1], poly[k + 2]]));
		});
	}
	const out = new BufferGeometry();
	const flat = new Float32Array(triangles.length * 3 * total);
	triangles.forEach((tri, i) => tri.forEach((v, k) => flat.set(v, (i * 3 + k) * total)));
	let offset = 0;
	names.forEach((name, n) => {
		const data = new Float32Array(triangles.length * 3 * sizes[n]);
		for (let i = 0; i < triangles.length * 3; i++) for (let c = 0; c < sizes[n]; c++) data[i * sizes[n] + c] = flat[i * total + offset + c];
		out.setAttribute(name, new BufferAttribute(data, sizes[n]));
		offset += sizes[n];
	});
	return out;
};

export type Bender = {hinges: Hinge[]; angles: number[]; frames: Group[]; set: (angles: number[]) => void; point: (p: Vector3) => Vector3; skin: () => void; stiff: boolean; quiet: boolean};   // quiet: move the joints only, not the skin (searching for a pose)

// frames[i] is the space below hinge i: anything added to it (a hand, a gauntlet) keeps its straight-limb numbers and follows the bend.
export const makeBender = (pivot: Group, hinges: Hinge[]): Bender => {
	const frames = hinges.map(() => new Group());
	for (const frame of frames) pivot.add(frame);
	const skins: {mesh: Mesh; base: Float32Array; normal: Float32Array}[] = [];
	let behind = false;
	const bender: Bender = {
		hinges,
		angles: hinges.map(() => 0),
		frames,
		stiff: false,
		quiet: false,
		point: (p) => bentPoint(hinges, bender.angles, p),
		skin: () => {
			const found: Mesh[] = [];
			pivot.updateMatrixWorld(true);
			for (const child of pivot.children) if (!frames.includes(child as Group)) child.traverse((each) => (each as Mesh).isMesh && found.push(each as Mesh));
			const rings = hinges.flatMap(({at, long}) => Array.from({length: Math.max(5, Math.round(long / 0.085))}, (_, i, all = Math.max(5, Math.round(long / 0.085))) => -(at - long / 2 + (long * i) / (all - 1))));
			const inverse = new Matrix4().copy(pivot.matrixWorld).invert();
			for (const mesh of found) {
				const geometry = mesh.geometry.clone().applyMatrix4(new Matrix4().multiplyMatrices(inverse, mesh.matrixWorld));
				geometry.computeBoundingBox();
				const {min, max} = geometry.boundingBox!;
				mesh.geometry = sliced(geometry, rings.filter((y) => y > min.y && y < max.y));
				mesh.removeFromParent();
				mesh.position.set(0, 0, 0);
				mesh.rotation.set(0, 0, 0);
				mesh.scale.set(1, 1, 1);
				pivot.add(mesh);
				skins.push({mesh, base: (mesh.geometry.attributes.position.array as Float32Array).slice(), normal: (mesh.geometry.attributes.normal.array as Float32Array).slice()});
			}
		},
		set: (wanted) => {
			if (bender.stiff) return;
			if (!behind && wanted.every((angle, i) => Math.abs(angle - bender.angles[i]) < 1e-4)) return;
			bender.angles = wanted.slice();
			frames.forEach((frame, i) => {
				const below = hinges[i].at + hinges[i].long / 2;
				const {y, z, turn} = bentAt(hinges.slice(0, i + 1), wanted, below);
				frame.rotation.set(turn, 0, 0);
				frame.position.set(0, y + below * Math.cos(turn), z + below * Math.sin(turn));
			});
			behind = bender.quiet;
			if (bender.quiet) return;
			const known = new Map<number, ReturnType<typeof bentAt>>();
			for (const {mesh, base, normal} of skins) {
				const [position, normals] = [mesh.geometry.attributes.position, mesh.geometry.attributes.normal];
				for (let i = 0; i < base.length; i += 3) {
					const s = -base[i + 1];
					let at = known.get(s);
					if (!at) {
						at = s <= 0 ? {y: -s, z: 0, turn: 0, curl: 0} : bentAt(hinges, wanted, s);
						known.set(s, at);
					}
					const [c, n] = [Math.cos(at.turn), Math.sin(at.turn)];
					const deep = at.curl && base[i + 2] * -at.curl > PINCH ? PINCH / -at.curl : base[i + 2];
					position.setXYZ(i / 3, base[i], at.y - deep * n, at.z + deep * c);
					normals.setXYZ(i / 3, normal[i], normal[i + 1] * c - normal[i + 2] * n, normal[i + 1] * n + normal[i + 2] * c);
				}
				position.needsUpdate = true;
				normals.needsUpdate = true;
				mesh.geometry.boundingBox = null;
				mesh.geometry.computeBoundingSphere();
			}
		},
	};
	return bender;
};
