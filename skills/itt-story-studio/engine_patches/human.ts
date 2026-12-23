// The "human" build: the same joints as the blocky figure, with rounder limbs, shaped shoulders and waist, a neck and fingers.
import {BoxGeometry, type BufferGeometry, CylinderGeometry, Group, Matrix4, Mesh, MeshPhysicalMaterial, type Object3D} from 'three';
import {RoundedBoxGeometry} from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
import {sliced} from './bend';

// A box with a rounded cross-section, whatever its height, so sleeves and cuffs stay concentric. Keeps BoxGeometry's six groups.
export const roundLimb = (w: number, h: number, d: number): BufferGeometry => {
	const geometry = new BoxGeometry(w, h, d, 16, 1, 16);
	const p = geometry.attributes.position;
	const n = geometry.attributes.normal;
	const e = 3.4;
	for (let i = 0; i < p.count; i++) {
		const u = p.getX(i) / (w / 2);
		const v = p.getZ(i) / (d / 2);
		const k = Math.max(Math.abs(u), Math.abs(v)) / ((Math.abs(u) ** e + Math.abs(v) ** e) ** (1 / e) || 1);
		p.setXYZ(i, p.getX(i) * k, p.getY(i), p.getZ(i) * k);
		if (Math.abs(n.getY(i)) > 0.5) continue;
		const gx = (Math.sign(u) * Math.abs(u * k) ** (e - 1)) / (w / 2);
		const gz = (Math.sign(v) * Math.abs(v * k) ** (e - 1)) / (d / 2);
		const long = Math.hypot(gx, gz) || 1;
		n.setXYZ(i, gx / long, 0, gz / long);
	}
	return geometry;
};

// [height, width, depth] control points, straight lines between them
type Profile = [number, number, number][];
const at = (profile: Profile, y: number): [number, number] => {
	const next = profile.findIndex((point) => point[0] >= y);
	if (next === 0) return [profile[0][1], profile[0][2]];
	if (next < 0) return [profile[profile.length - 1][1], profile[profile.length - 1][2]];
	const [a, b] = [profile[next - 1], profile[next]];
	const t = (y - a[0]) / (b[0] - a[0]);
	return [a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t];
};

export const TORSO: Profile = [[-2, 1, 1], [0, 0.97, 0.98], [0.55, 0.83, 0.88], [1.4, 1.03, 1], [1.8, 1.05, 0.98], [2.05, 0.94, 0.86], [2.4, 0.9, 0.84]];
export const ARM: Profile = [[-1.5, 0.64, 0.66], [-0.9, 0.7, 0.72], [-0.45, 0.68, 0.7], [0, 0.82, 0.82], [0.35, 0.88, 0.86], [0.55, 0.72, 0.76]];
export const LEG: Profile = [[-2, 0.8, 0.82], [-1.55, 0.7, 0.72], [-1.15, 0.84, 0.86], [-0.95, 0.76, 0.8], [0, 0.94, 0.94]];

// Reshapes everything hung on `group` about the line x = centre, moving that line inward by `inward`.
export const reshape = (group: Object3D, skip: Object3D[], profile: Profile, centre: number, inward = 0, floor = -Infinity) => {
	group.updateMatrixWorld(true);
	const inverse = new Matrix4().copy(group.matrixWorld).invert();
	const found: Mesh[] = [];
	for (const child of group.children) if (!skip.includes(child)) child.traverse((each) => (each as Mesh).isMesh && found.push(each as Mesh));
	for (const mesh of found) {
		let geometry = mesh.geometry.clone().applyMatrix4(new Matrix4().multiplyMatrices(inverse, mesh.matrixWorld));
		geometry.computeBoundingBox();
		const {min, max} = geometry.boundingBox!;
		if (max.y < floor) continue;   // shoes keep their shape
		const rings: number[] = [];
		for (let y = Math.ceil(min.y / 0.12) * 0.12; y < max.y; y += 0.12) if (y > min.y) rings.push(y);
		geometry = sliced(geometry, rings.reverse());
		const p = geometry.attributes.position;
		for (let i = 0; i < p.count; i++) {
			const [wide, deep] = at(profile, p.getY(i));
			p.setXYZ(i, centre - Math.sign(centre) * inward + (p.getX(i) - centre) * wide, p.getY(i), p.getZ(i) * deep);
		}
		geometry.computeVertexNormals();
		mesh.geometry = geometry;
		mesh.removeFromParent();
		mesh.position.set(0, 0, 0);
		mesh.rotation.set(0, 0, 0);
		mesh.scale.set(1, 1, 1);
		group.add(mesh);
	}
};

export const neckAndHands = (chest: Group, hands: [Group, Group], skin: string, torsoHigh: number) => {
	const flesh = new MeshPhysicalMaterial({color: skin, roughness: 0.7, specularIntensity: 0.3});
	const make = (parent: Group, geometry: BufferGeometry, x: number, y: number, z: number, rx = 0, rz = 0) => {
		const mesh = new Mesh(geometry, flesh);
		mesh.position.set(x, y, z);
		mesh.rotation.set(rx, 0, rz);
		mesh.castShadow = true;
		mesh.receiveShadow = true;
		parent.add(mesh);
	};
	make(chest, new CylinderGeometry(0.29, 0.34, 0.5, 24), 0, torsoHigh + 0.1, 0);   // the neck
	hands.forEach((hand, i) => {
		const side = i === 0 ? 1 : -1;
		for (let f = 0; f < 4; f++) make(hand, new RoundedBoxGeometry(0.13, 0.36, 0.18, 3, 0.064), -0.21 + f * 0.14, -0.14 - (f === 3 ? -0.03 : 0), 0.14, 0.42);
		make(hand, new RoundedBoxGeometry(0.16, 0.34, 0.18, 3, 0.075), -side * 0.3, 0.04, 0.2, 0.3, -side * 0.55);
	});
};
