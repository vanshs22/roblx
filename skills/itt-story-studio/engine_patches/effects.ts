import {
	AdditiveBlending,
	AmbientLight,
	CanvasTexture,
	CircleGeometry,
	Color,
	DoubleSide,
	Group,
	InstancedMesh,
	Matrix4,
	Mesh,
	MeshBasicMaterial,
	NormalBlending,
	type Object3D,
	type PerspectiveCamera,
	PlaneGeometry,
	PointLight,
	Quaternion,
	ShaderMaterial,
	SRGBColorSpace,
	Vector3,
} from 'three';
import type {Figure} from './body';
import {canvasOf, seeded} from './pen';
import type {EffectPlan} from './plan';

type Frame = {t: number; spot: Vector3; camera: PerspectiveCamera; look: Vector3; strength: number};
type Effect = {object: Object3D; pose: (frame: Frame) => void};
type Maker = (plan: EffectPlan, roll: () => number) => Effect;
type Grain = {at: Vector3; size: [number, number]; spin?: number; colour?: Color; upright?: boolean; flat?: boolean};

const UP = new Vector3(0, 1, 0);
const wrap = (v: number, size: number) => ((v % size) + size) % size;
const hot = (colour: string, power: number) => new Color(colour).multiplyScalar(power);

const softDot = (() => {
	let texture: CanvasTexture | null = null;
	return () => {
		if (texture) return texture;
		const {canvas, pen} = canvasOf(128, 128);
		const fade = pen.createRadialGradient(64, 64, 0, 64, 64, 64);
		fade.addColorStop(0, 'rgba(255,255,255,1)');
		fade.addColorStop(0.35, 'rgba(255,255,255,0.55)');
		fade.addColorStop(1, 'rgba(255,255,255,0)');
		pen.fillStyle = fade;
		pen.fillRect(0, 0, 128, 128);
		texture = new CanvasTexture(canvas);
		return texture;
	};
})();

const swarm = (count: number, material: MeshBasicMaterial, place: (i: number, frame: Frame) => Grain | null): Effect => {
	const mesh = new InstancedMesh(new PlaneGeometry(1, 1), material, count);
	mesh.frustumCulled = false;
	mesh.userData.flat = true;
	mesh.renderOrder = 6;
	const matrix = new Matrix4();
	const turn = new Quaternion();
	const spin = new Quaternion();
	const scale = new Vector3();
	const front = new Vector3(0, 0, 1);
	const white = new Color('#ffffff');
	const pose = (frame: Frame) => {
		for (let i = 0; i < count; i++) {
			const grain = place(i, frame);
			if (!grain) {
				mesh.setMatrixAt(i, matrix.makeScale(0, 0, 0));
				continue;
			}
			if (grain.flat) turn.setFromAxisAngle(front.clone().set(1, 0, 0), -Math.PI / 2);
			else if (grain.upright) turn.setFromAxisAngle(UP, Math.atan2(frame.camera.position.x - grain.at.x, frame.camera.position.z - grain.at.z));
			else turn.copy(frame.camera.quaternion);
			if (grain.spin) turn.multiply(spin.setFromAxisAngle(front, grain.spin));
			mesh.setMatrixAt(i, matrix.compose(grain.at, turn, scale.set(grain.size[0], grain.size[1], 1)));
			mesh.setColorAt(i, grain.colour ?? white);
		}
		mesh.instanceMatrix.needsUpdate = true;
		if (mesh.instanceColor) mesh.instanceColor.needsUpdate = true;
	};
	return {object: mesh, pose};
};

const flat = (extra: ConstructorParameters<typeof MeshBasicMaterial>[0]) => new MeshBasicMaterial({transparent: true, depthWrite: false, fog: false, side: DoubleSide, ...extra});

const together = (...effects: Effect[]): Effect => {
	const object = new Group();
	for (const effect of effects) object.add(effect.object);
	return {object, pose: (frame) => effects.forEach((effect) => effect.pose(frame))};
};

const lamp = (colour: string, power: number, reach: number, flicker: number): Effect => {
	const light = new PointLight(colour, power, reach, 1.6);
	return {
		object: light,
		pose: ({t, spot, strength}) => {
			light.position.copy(spot);
			light.intensity = power * strength * (1 - flicker * (0.5 + 0.3 * Math.sin(t * 23) + 0.2 * Math.sin(t * 37 + 1)));
		},
	};
};

const FALL_BOX = new Vector3(14, 9, 14);

const around = (frame: Frame, seeds: number[], drop: number, drift: number): Vector3 => {
	const centre = frame.camera.position.clone().lerp(frame.look, 0.45);
	const x = centre.x + wrap(seeds[0] * FALL_BOX.x + drift - centre.x, FALL_BOX.x) - FALL_BOX.x / 2;
	const z = centre.z + wrap(seeds[2] * FALL_BOX.z - centre.z, FALL_BOX.z) - FALL_BOX.z / 2;
	return new Vector3(x, wrap(seeds[1] * FALL_BOX.y - drop, FALL_BOX.y) + Math.max(0, centre.y - 4.5), z);
};

const seedsFor = (count: number, roll: () => number) => Array.from({length: count}, () => [roll(), roll(), roll(), roll()]);

const rain: Maker = ({amount}, roll) => {
	const seeds = seedsFor(Math.round(2600 * amount), roll);
	const drops = swarm(seeds.length, flat({color: new Color('#dbe9ff').multiplyScalar(1.05), opacity: 0.32}), (i, frame) => {
		const at = around(frame, seeds[i], frame.t * (11 + seeds[i][3] * 3), -frame.t * 1.2);
		return seeds[i][3] < frame.strength && at.distanceTo(frame.camera.position) > 2.4 ? {at, size: [0.008, 0.34 + seeds[i][3] * 0.3], spin: -0.1, upright: true} : null;
	});
	const ringPen = canvasOf(64, 64);
	ringPen.pen.strokeStyle = '#ffffff';
	ringPen.pen.lineWidth = 5;
	ringPen.pen.arc(32, 32, 26, 0, 7);
	ringPen.pen.stroke();
	const rings = new InstancedMesh(new CircleGeometry(0.5, 20), flat({map: new CanvasTexture(ringPen.canvas), color: '#cfe0f5', opacity: 0.5}), Math.round(260 * amount));
	rings.frustumCulled = false;
	rings.userData.flat = true;
	rings.renderOrder = 5;
	const spots = seedsFor(rings.count, roll);
	const down = new Quaternion().setFromAxisAngle(new Vector3(1, 0, 0), -Math.PI / 2);
	const matrix = new Matrix4();
	const splashes: Effect = {
		object: rings,
		pose: (frame) => {
			const floor = frame.look.clone().lerp(frame.camera.position, 0.4);
			spots.forEach(([a, b, c], i) => {
				const turn = Math.floor(frame.t * 2.6 + c * 7);
				const life = wrap(frame.t * 2.6 + c * 7, 1);
				const jump = wrap(turn * 0.618 + a, 1);
				const size = (0.03 + life * 0.22) * (life < 0.85 ? 1 : 0) * (c < frame.strength ? 1 : 0);
				rings.setMatrixAt(i, matrix.compose(new Vector3(floor.x + (jump - 0.5) * 12, 0.03, floor.z + (wrap(b + turn * 0.37, 1) - 0.5) * 12), down, new Vector3(size, size, 1)));
			});
			rings.instanceMatrix.needsUpdate = true;
		},
	};
	return together(drops, splashes);
};

const snow: Maker = ({amount}, roll) => {
	const seeds = seedsFor(Math.round(1100 * amount), roll);
	return swarm(seeds.length, flat({map: softDot(), color: new Color(1.15, 1.15, 1.2)}), (i, frame) => {
		const at = around(frame, seeds[i], frame.t * (0.9 + seeds[i][3] * 0.7), Math.sin(frame.t * 0.8 + seeds[i][0] * 30) * 0.4);
		const size = 0.05 + seeds[i][3] * 0.06;
		return seeds[i][3] < frame.strength && at.distanceTo(frame.camera.position) > 2 ? {at, size: [size, size]} : null;
	});
};

const confetti: Maker = ({amount, size}, roll) => {
	const seeds = seedsFor(Math.round(170 * amount), roll);
	const colours = ['#ff4d4d', '#ffd23f', '#3fc1ff', '#5fd068', '#ff8ad1', '#ffffff'].map((colour) => new Color(colour));
	return swarm(seeds.length, flat({}), (i, {t, spot, strength}) => {
		const [a, b, c, d] = seeds[i];
		const s = t - d * 0.25;
		if (s < 0 || !strength) return null;
		const speed = 2.2 + c * 2.6;
		const out = (1 - Math.exp(-s * 2.4)) * 0.42 * speed * size;
		const angle = a * 6.283;
		const up = (1 - Math.exp(-s * 2.6)) * (0.3 + b * 0.9) * size - 0.6 * Math.max(0, s - 0.25) * (0.8 + c * 0.5);
		const at = new Vector3(spot.x + Math.cos(angle) * out + Math.sin(t * 3 + i) * 0.05, spot.y + up, spot.z + Math.sin(angle) * out);
		return at.y < 0.02 ? null : {at, size: [0.075, 0.05 * Math.abs(Math.cos(t * (5 + a * 6) + i)) + 0.008], spin: t * (2 + b * 5) + i, colour: colours[i % colours.length]};
	});
};

const sparks: Maker = ({amount, size, colour}, roll) => {
	const seeds = seedsFor(Math.round(46 * amount), roll);
	const tone = hot(colour ?? '#ffb545', 3.2);
	return together(
		swarm(seeds.length, flat({map: softDot(), color: tone, blending: AdditiveBlending}), (i, {t, spot, strength}) => {
			const [a, b, c, d] = seeds[i];
			const life = wrap(t * (0.6 + d * 0.5) + a, 1);
			const reach = life * (0.35 + b * 0.5) * size;
			const bright = Math.sin(life * Math.PI) * strength;
			const at = new Vector3(spot.x + Math.cos(c * 6.283) * reach, spot.y + (life * 1.1 - 0.1) * size * (0.5 + b), spot.z + Math.sin(c * 6.283) * reach);
			return {at, size: [0.07 * bright, 0.07 * bright]};
		}),
		lamp(colour ?? '#ffb545', 2.4 * size, 4, 0.5),
	);
};

// thin gold threads of light that wind round somebody, passing in front and behind
const ribbons: Maker = ({amount, size, colour}, roll) => {
	const each = 70;
	const seeds = seedsFor(Math.round(4 * amount), roll);
	const tone = hot(colour ?? '#ffcc66', 2.6);
	return together(
		swarm(seeds.length * each, flat({map: softDot(), color: tone, blending: AdditiveBlending}), (i, {t, spot, strength}) => {
			const [a, b, c] = seeds[Math.floor(i / each)];
			const along = (i % each) / each;   // 0 the thin tail, 1 the bright head
			const turn = (t * (0.35 + b * 0.2) + a) * 6.283 - (1 - along) * 2.6;
			const reach = size * (0.75 + c * 0.45);
			const at = new Vector3(spot.x + Math.cos(turn) * reach, spot.y - size * (1.15 - 0.55 * b - 0.18 * Math.sin(turn * 1.7 + c * 6)), spot.z + Math.sin(turn) * reach * 0.8);
			const wide = 0.11 * along * strength * size;
			return {at, size: [wide, wide]};
		}),
		lamp(colour ?? '#ffcc66', 1.4 * size, 4, 0.5),
	);
};

// thin curved threads between the lens and the hero: depth
const magicRibbons: Maker = ({amount, size, colour}, roll) => {
	const each = 420;   // close enough to read as one smooth band, not beads
	const seeds = seedsFor(Math.max(2, Math.round(3 * amount)), roll);
	return swarm(seeds.length * each, flat({map: softDot(), color: hot(colour ?? '#ffc85a', 1.5), opacity: 0.16, blending: AdditiveBlending}), (i, {t, spot, camera, strength}) => {
		const k = Math.floor(i / each);
		const [a, b, c] = seeds[k];
		const along = (i % each) / each;
		const right = new Vector3(1, 0, 0).applyQuaternion(camera.quaternion);
		const near = spot.clone().lerp(camera.position, 0.32 + 0.12 * b);
		const sweep = (along - 0.5) * 2.6 + Math.sin(t * 1.3 + a * 6.283) * 0.25;
		const at = near.addScaledVector(right, sweep * size * 0.7);
		at.y += size * (-0.55 + 0.35 * k + 0.16 * Math.sin(sweep * 2.4 + c * 6.283 + t * 2));
		const wide = 0.075 * size * Math.sin(Math.PI * along) ** 1.5 * strength;
		return {at, size: [wide, wide]};
	});
};

const FLAME = `
	uniform float time; uniform float strength; uniform vec3 inner; uniform vec3 outer; uniform float seed;
	varying vec2 vUv;
	float hash(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
	float noise(vec2 p) { vec2 i = floor(p); vec2 f = fract(p); f = f * f * (3.0 - 2.0 * f);
		return mix(mix(hash(i), hash(i + vec2(1, 0)), f.x), mix(hash(i + vec2(0, 1)), hash(i + vec2(1, 1)), f.x), f.y); }
	float fbm(vec2 p) { return noise(p) * 0.55 + noise(p * 2.1 + 7.0) * 0.3 + noise(p * 4.3 + 19.0) * 0.15; }
	void main() {
		float x = (vUv.x - 0.5) * 2.0; float y = vUv.y;
		float bend = (fbm(vec2(y * 2.2 - time * 2.4 + seed, time * 0.6)) - 0.5) * 0.9 * y;
		float body = 1.0 - smoothstep(0.0, 1.0, abs(x + bend) / (0.78 * pow(1.0 - y, 0.62) * smoothstep(-0.08, 0.16, y) + 0.001));
		float lick = fbm(vec2(x * 2.6 + seed, y * 2.4 - time * 3.1));
		float heat = body * 1.5 - y * 0.55 - lick * 0.95 * (0.35 + y);
		float edge = smoothstep(0.02, 0.1, heat);
		vec3 colour = mix(outer, inner, smoothstep(0.12, 0.42, heat));
		colour = mix(colour, vec3(2.7, 2.3, 1.2), smoothstep(0.55, 0.95, heat));
		gl_FragColor = vec4(colour * edge, edge) * strength;
	}`;

const flameMaterial = (colour: string | undefined, seed: number) =>
	new ShaderMaterial({
			transparent: true,
			premultipliedAlpha: true,
			depthWrite: false,
			side: DoubleSide,
			uniforms: {time: {value: 0}, strength: {value: 1}, seed: {value: seed}, inner: {value: hot(colour ?? '#ff9a1e', 2)}, outer: {value: hot(colour ?? '#ee3a12', 1.5)}},
			vertexShader: 'varying vec2 vUv; void main() { vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
			fragmentShader: FLAME,
		});

// somebody blows: one tongue of flame stands on the wick and lies over along a curve, embers torn off its tip
const flameBend: Maker = ({size, colour, t0}, roll) => {
	const seeds = seedsFor(80, roll);
	const rows = 20;
	const geometry = new PlaneGeometry(1, 1, 1, rows);
	const material = flameMaterial(colour, roll() * 50);
	const tongue = new Mesh(geometry, material);
	tongue.userData.flat = true;
	tongue.frustumCulled = false;
	tongue.renderOrder = 7;
	const long = size * 0.6;
	let away = 1;   // the flame is blown away from the face we are looking at, never into it
	const up = new Vector3(0, 1, 0);
	const tip = new Vector3();
	const bendAt = (t: number) => (t0 <= 0.01 ? 1 : Math.min(1, t / 0.25));   // a picture that opens on it finds it already bent
	const body: Effect = {
		object: tongue,
		pose: ({t, spot, camera, look, strength}) => {
			const right = new Vector3(1, 0, 0).applyQuaternion(camera.quaternion).setY(0).normalize();
			away = spot.clone().sub(look).dot(right) < -0.02 ? -1 : 1;
			right.multiplyScalar(away);
			const bend = bendAt(t);
			const at = spot.clone().addScaledVector(up, -0.05);
			const spots = geometry.attributes.position;
			for (let k = 0; k <= rows; k++) {   // row 0 of a plane is its top edge
				const u = k / rows;
				const lean = bend * (Math.PI / 2) * Math.min(1, u * 1.7) + 0.06 * Math.sin(t * 23 - u * 9) * u;
				const along = right.clone().multiplyScalar(Math.sin(lean)).addScaledVector(up, Math.cos(lean));
				if (k) at.addScaledVector(along, long / rows);
				const side = along.clone().cross(camera.position.clone().sub(at)).normalize().multiplyScalar(size * 0.15 * (1 - 0.25 * bend));
				spots.setXYZ((rows - k) * 2, at.x - side.x, at.y - side.y, at.z - side.z);
				spots.setXYZ((rows - k) * 2 + 1, at.x + side.x, at.y + side.y, at.z + side.z);
			}
			tip.copy(at);
			spots.needsUpdate = true;
			material.uniforms.time.value = t;
			material.uniforms.strength.value = strength;
		},
	};
	return together(
		body,
		swarm(24, flat({map: softDot(), color: hot('#ffb347', 3), opacity: 0.9, blending: AdditiveBlending}), (i, {t, camera, strength}) => {
			const [a, b, c] = seeds[i];
			const go = (t * 1.6 + a) % 1;
			const right = new Vector3(away, 0, 0).applyQuaternion(camera.quaternion);
			const at = tip.clone().addScaledVector(right, go * long * 0.9 * bendAt(t));
			at.y += (b - 0.5) * go * long * 0.5 + go * go * 0.05;
			const wide = (0.008 + c * 0.012) * (1 - go) * strength * bendAt(t);
			return {at, size: [wide, wide]};
		}),
		swarm(40, flat({map: softDot(), color: new Color('#e8f0ff'), opacity: 0.35}), (i, {t, spot, camera, strength}) => {
			const [a, b, c] = seeds[40 + i];
			const go = (t * 1.8 + a) % 1;
			const right = new Vector3(away, 0, 0).applyQuaternion(camera.quaternion);
			const at = spot.clone().lerp(camera.position, 0.1).addScaledVector(right, (go - 0.75) * size * 1.2);
			at.y += (b - 0.5) * go * size * 0.35 + 0.02;
			const wide = size * (0.03 + 0.1 * go * c) * strength;
			return {at, size: [wide, wide]};
		}),
		lamp(colour ?? '#ffb347', 1.6 * size, 4, 0),
	);
};

const puffs = (count: number, colour: string, opacity: number, place: (seed: number[], frame: Frame) => {at: Vector3; size: number} | null, roll: () => number) => {
	const seeds = seedsFor(count, roll);
	const {canvas, pen} = canvasOf(160, 160);
	for (let i = 0; i < 26; i++) {
		const angle = roll() * 6.283;
		const far = roll() * 42;
		const r = 20 + roll() * 22;
		const x = 80 + Math.cos(angle) * far;
		const y = 80 + Math.sin(angle) * far;
		const fade = pen.createRadialGradient(x, y - r * 0.2, 0, x, y, r);
		const light = Math.round(255 - (y / 160) * 60);
		fade.addColorStop(0, `rgba(${light},${light},${light},0.5)`);
		fade.addColorStop(1, `rgba(${light},${light},${light},0)`);
		pen.fillStyle = fade;
		pen.fillRect(0, 0, 160, 160);
	}
	const map = new CanvasTexture(canvas);
	map.colorSpace = SRGBColorSpace;
	return swarm(count, flat({map, color: colour, opacity}), (i, frame) => {
		const puff = place(seeds[i], frame);
		return puff && {at: puff.at, size: [puff.size, puff.size], spin: seeds[i][0] * 6 + frame.t * (seeds[i][1] - 0.5)};
	});
};

const smoke: Maker = ({amount, size, colour}, roll) =>
	puffs(Math.round(34 * amount), colour ?? '#6d6a6c', 0.5, ([a, b, c], {t, spot, strength}) => {
		const life = wrap(t * 0.34 + a, 1);
		const wide = (0.18 + life * 0.9) * size * (0.7 + b * 0.5) * Math.min(1, life * 6) * (life > 0.75 ? (1 - life) * 4 : 1) * strength;
		return {at: new Vector3(spot.x + (c - 0.5) * 0.4 * size + life * 0.35 * size, spot.y + life * 2.2 * size, spot.z + (b - 0.5) * 0.4 * size), size: wide};
	}, roll);

const puff: Maker = ({amount, size, colour}, roll) =>
	puffs(Math.round(20 * amount), colour ?? '#d9cdb8', 0.75, ([a, b, c], {t, spot}) => {
		if (t < 0 || t > 0.9) return null;
		const u = t / 0.9;
		const out = (1 - (1 - u) ** 3) * (0.5 + b * 0.55) * size;
		const angle = a * 6.283;
		return {at: new Vector3(spot.x + Math.cos(angle) * out, spot.y + 0.1 + c * 0.3 * size + u * 0.25, spot.z + Math.sin(angle) * out), size: (0.25 + u * 0.35) * size * (1 - u ** 2)};
	}, roll);

const fire: Maker = ({amount, size, colour}, roll) => {
	const tongues = Array.from({length: 3}, (_, i) => {
		const material = flameMaterial(colour, roll() * 50);
		const geometry = new PlaneGeometry(0.95, 1.35);
		geometry.translate(0, 0.62, 0);
		const mesh = new Mesh(geometry, material);
		mesh.userData.flat = true;
		mesh.renderOrder = 7 + i;
		return {mesh, material, dx: (i - 1) * 0.2, high: [0.78, 1, 0.7][i]};
	});
	const flames = new Group();
	for (const {mesh} of tongues) flames.add(mesh);
	const body: Effect = {
		object: flames,
		pose: ({t, spot, camera, strength}) => {
			const turn = Math.atan2(camera.position.x - spot.x, camera.position.z - spot.z);
			tongues.forEach(({mesh, material, dx, high}, i) => {
				mesh.position.set(spot.x + Math.cos(turn) * dx * size + Math.sin(turn) * i * 0.03, spot.y, spot.z - Math.sin(turn) * dx * size + Math.cos(turn) * i * 0.03);
				mesh.rotation.y = turn;
				mesh.scale.set(size * 0.9, size * high * (0.9 + 0.1 * Math.sin(t * 9 + i * 2)), 1);
				material.uniforms.time.value = t;
				material.uniforms.strength.value = strength;
			});
		},
	};
	const embers = sparks({effect: 'sparks', t0: 0, t1: 0, amount: 0.5 * amount, size: size * 1.2} as EffectPlan, roll);
	const light = lamp(colour ?? '#ff9a3d', 9 * size, 5 + 4 * size, 0.35);
	return together(body, embers, {object: light.object, pose: (frame) => light.pose({...frame, spot: frame.spot.clone().add(new Vector3(0, 0.5 * size, 0))})});
};

const glow: Maker = ({size, colour}) => {
	const tone = colour ?? '#8fe3ff';
	const halo = swarm(2, flat({map: softDot(), color: hot(tone, 1.9), opacity: 0.75, blending: AdditiveBlending}), (i, {t, spot, camera, strength}) => {
		const beat = 1 + 0.07 * Math.sin(t * 4 + i);
		const wide = [1.5, 0.6][i] * size * beat * strength;
		return {at: spot.clone().lerp(camera.position, 0.02), size: [wide, wide]};
	});
	return together(halo, lamp(tone, 7 * size, 4 + 3 * size, 0.12));
};

const textCard = (text: string, colour: string) => {
	const {canvas, pen} = canvasOf(1024, 256);
	const font = (size: number) => `900 ${size}px "Segoe UI Black", "Arial Black", "Segoe UI Symbol", sans-serif`;
	pen.font = font(150);
	const size = 150 * Math.min(1, 900 / pen.measureText(text).width);
	pen.font = font(size);
	pen.textAlign = 'center';
	pen.textBaseline = 'middle';
	pen.lineJoin = 'round';
	pen.lineWidth = size * 0.24;
	pen.strokeStyle = '#141414';
	pen.strokeText(text, 512, 128);
	pen.fillStyle = colour;
	pen.fillText(text, 512, 128);
	const texture = new CanvasTexture(canvas);
	texture.colorSpace = SRGBColorSpace;
	texture.anisotropy = 8;
	return texture;
};

const words: Maker = ({text, colour, size}) =>
	swarm(1, flat({map: textCard((text ?? '').toUpperCase(), colour ?? '#ff4b3e'), depthTest: false}), (_, {t, spot, strength}) => {
		const pop = Math.min(1, t / 0.16);
		const wide = 1.5 * size * (pop + 0.25 * Math.sin(pop * Math.PI)) * strength;
		return {at: spot.clone().add(new Vector3(0, 0.12 + t * 0.14, 0)), size: [wide, wide / 4], spin: 0.06};
	});

const notes: Maker = ({amount, size, colour}, roll) => {
	const seeds = seedsFor(Math.round(7 * amount), roll);
	return swarm(seeds.length, flat({map: textCard('♪', colour ?? '#ffd84a')}), (i, {t, spot, strength}) => {
		const life = wrap(t * 0.45 + i / seeds.length, 1);
		const wide = 1.25 * size * Math.min(1, life * 5) * Math.min(1, (1 - life) * 4) * strength;
		return {at: new Vector3(spot.x + (seeds[i][0] - 0.5) * 1.5 * size + Math.sin(t * 2 + i) * 0.1, spot.y + life * 1.1 * size, spot.z + (seeds[i][1] - 0.5) * 0.4), size: [wide, wide / 4], spin: Math.sin(t * 2 + i * 2) * 0.25};
	});
};

const FLASHES = [0, 0.22, 1.5, 1.68];

const lightning: Maker = ({colour, size}, roll) => {
	const tone = colour ?? '#cfe0ff';
	const light = new AmbientLight(tone, 0);
	const bolt = new Group();
	let [x, y] = [0, 9];
	const material = flat({color: hot(tone, 5)});
	while (y > 0) {
		const nx = x + (roll() - 0.5) * 1.5;
		const ny = y - 0.7 - roll() * 0.8;
		const piece = new Mesh(new PlaneGeometry(0.09, Math.hypot(nx - x, ny - y) * 1.05), material);
		piece.position.set((x + nx) / 2, (y + ny) / 2, 0);
		piece.rotation.z = Math.atan2(x - nx, y - ny) * -1;
		piece.userData.flat = true;
		bolt.add(piece);
		[x, y] = [nx, ny];
	}
	bolt.scale.setScalar(size);
	const object = new Group();
	object.add(light, bolt);
	return {
		object,
		pose: ({t, spot, strength}) => {
			const since = Math.min(...FLASHES.map((start) => (t >= start ? t - start : Infinity)));
			const power = since < 0.16 ? (1 - since / 0.16) * strength : 0;
			bolt.visible = power > 0.15;
			bolt.position.copy(spot);
			light.intensity = power * 4;
		},
	};
};

// Flames of light behind a body: seen round its outline, never over the face.
const aura: Maker = ({colour, size, amount}, roll) => {
	const seeds = seedsFor(Math.round(70 * amount), roll);
	const tone = colour ?? '#7fd0ff';
	const right = new Vector3();
	const away = new Vector3();
	const flames = (power: number, wide: number, opacity: number, from: number) =>
		swarm(seeds.length, flat({map: softDot(), color: hot(tone, power), opacity, blending: AdditiveBlending}), (i, {t, spot, camera, strength}) => {
			const [a, b, c, d] = seeds[i];
			const life = wrap(t * (1.1 + d * 0.9) + a, 1);
			right.set(1, 0, 0).applyQuaternion(camera.quaternion);
			away.copy(spot).sub(camera.position).setY(0).normalize();
			const across = (b - 0.5) * 2;
			const tall = (1 - across * across * 0.75) * size;
			const at = spot.clone().addScaledVector(right, across * 0.62 * size * (1 - 0.35 * life)).addScaledVector(away, from + 0.1 * c);
			at.y += (-1.25 + c * 1.1 + life * (0.55 + 0.75 * tall)) * size;
			const beat = Math.sin(life * Math.PI) * strength;
			return {at, size: [(0.12 + 0.12 * d) * wide * size * beat, (0.5 + 0.5 * d) * wide * size * beat], spin: -across * 0.35};
		});
	return together(flames(1.6, 1.5, 0.3, 0.42), flames(2.6, 0.75, 0.75, 0.36), lamp(tone, 1.6 * size, 5, 0.25));
};

// Streaks from the edge of the picture towards the middle, new ones twelve times a second.
const speed_lines: Maker = ({colour, amount}, roll) => {
	const seeds = seedsFor(Math.round(54 * amount), roll);
	const [right, up, ahead] = [new Vector3(), new Vector3(), new Vector3()];
	return swarm(seeds.length, flat({color: new Color(colour ?? '#ffffff'), opacity: 0.8, depthTest: false}), (i, {t, camera, strength}) => {
		const [a, b, c, d] = seeds[i];
		const way = c + t * (2.6 + 1.6 * b);   // each line streams outward and comes back elsewhere: a strobe hurts the eye
		const beat = Math.floor(way);
		const gone = way - beat;
		const angle = TURN * wrap(a + beat * 0.377 * (0.5 + b), 1);
		const tall = Math.tan((camera.fov * Math.PI) / 360);
		right.set(1, 0, 0).applyQuaternion(camera.quaternion);
		up.set(0, 1, 0).applyQuaternion(camera.quaternion);
		ahead.set(0, 0, -1).applyQuaternion(camera.quaternion);
		const inner = 0.42 + 0.7 * gone;
		const long = 0.6;
		const far = (inner + long / 2) * tall;
		const at = camera.position.clone().addScaledVector(ahead, 1).addScaledVector(right, Math.cos(angle) * far * 0.8).addScaledVector(up, Math.sin(angle) * far);
		return {at, size: [long * tall, (0.005 + 0.014 * d) * tall * strength * Math.sin(Math.PI * gone)], spin: angle};
	});
};

// The moment of contact: a white star that is gone after five frames.
const impact: Maker = ({colour, size}, roll) => {
	const seeds = seedsFor(14, roll);
	const tone = colour ?? '#fff3c4';
	return together(
		swarm(seeds.length, flat({map: softDot(), color: hot(tone, 2.2), opacity: 0.9, blending: AdditiveBlending}), (i, {t, spot, camera, strength}) => {
			const [a, b, c] = seeds[i];
			const angle = (TURN * (i + a * 0.7)) / seeds.length;
			const go = 1 - (1 - Math.min(1, t / 0.16)) ** 2;
			const long = (0.2 + 0.4 * b) * size * (1 - go * 0.75);
			const out = new Vector3(Math.cos(angle), Math.sin(angle), 0).applyQuaternion(camera.quaternion).multiplyScalar((0.1 + 0.55 * go * (0.6 + c)) * size + long / 2);
			return {at: spot.clone().lerp(camera.position, 0.04).add(out), size: [long * 1.5, 0.07 * size * (1 - go) * strength], spin: angle};
		}),
		swarm(1, flat({map: softDot(), color: hot(tone, 1.3), opacity: 0.8}), (_, {t, spot, camera, strength}) => {
			const wide = size * 0.5 * Math.max(0, 1 - t / 0.14) * strength;
			return {at: spot.clone().lerp(camera.position, 0.05), size: [wide, wide]};
		}),
		lamp(tone, 1.6 * size, 4, 0),
	);
};
const TURN = Math.PI * 2;

// time stopped: motes hang exactly where they were, a cold ring round whatever is held
const timeStop: Maker = ({amount, size, colour, t0}, roll) => {
	const seeds = seedsFor(Math.round(260 * amount), roll);
	const tone = hot(colour ?? '#cfe6ff', 1.6);
	return together(
		swarm(seeds.length, flat({map: softDot(), color: tone, opacity: 0.75, blending: AdditiveBlending}), (i, {spot, strength}) => {
			const [a, b, c, d] = seeds[i];
			const reach = size * (0.9 + b * 2.4);   // not on the chin and eyes of whoever is filmed close
			const at = new Vector3(spot.x + Math.cos(a * TURN) * reach, spot.y + (c - 0.5) * size * 2.6, spot.z + Math.sin(a * TURN) * reach);
			const wide = (0.008 + d * d * 0.032) * strength;
			return {at, size: [wide, wide]};
		}),
		swarm(64, flat({map: softDot(), color: hot('#bfe0ff', 2.2), opacity: 0.6, blending: AdditiveBlending}), (i, {t, spot, camera, strength}) => {
			const go = t / 0.45;   // only in the picture where time stops
			if (go > 1 || t0 <= 0.01) return null;
			const reach = size * (0.2 + 3.2 * go);
			const at = new Vector3(spot.x + Math.cos((i / 64) * TURN) * reach, spot.y, spot.z + Math.sin((i / 64) * TURN) * reach);
			const near = at.distanceTo(camera.position);   // the ring passes the lens: a dot near it shrinks away, never a white blob that pops
			const wide = Math.min(0.16 * (1 - go), 0.03 * near) * Math.min(1, Math.max(0, (near - 1) / 1.5)) * strength;
			return {at, size: [wide, wide]};
		}),
	);
};

// the ground split open round a heavy landing
const crack: Maker = ({size}, roll) => {
	const arms = 9;
	const each = 6;
	const seeds = seedsFor(arms * each, roll);
	return swarm(arms * each, flat({color: new Color('#140e0c'), opacity: 0.85}), (i, {t, spot, camera, strength}) => {
		const [a, b] = seeds[i];
		const arm = Math.floor(i / each);
		const step = i % each;
		const angle = (arm / arms) * TURN + (a - 0.5) * 0.7;
		const reach = size * (0.18 + step * 0.2) * Math.min(1, t / 0.12);
		const at = new Vector3(spot.x + Math.cos(angle) * reach, 0.03, spot.z + Math.sin(angle) * reach);
		const long = size * 0.24 * strength;
		return camera.position.y > 0.3 ? {at, size: [long, 0.05 * size * (1 - step / each) + 0.012 + b * 0.02], spin: -angle, flat: true} : null;
	});
};

const MAKERS: Record<string, Maker> = {magic_ribbons: magicRibbons, flame_bend: flameBend, time_stop: timeStop, crack, ribbons, aura, speed_lines, impact, rain, snow, fire, smoke, puff, sparks, confetti, glow, notes, words, lightning};
const ON_THE_PICTURE = ['glow_eyes', 'drain', 'shake'];

export const EFFECT_NAMES = [...Object.keys(MAKERS), ...ON_THE_PICTURE];

const FADES: Record<string, number> = {magic_ribbons: 0.25, flame_bend: 0.3, time_stop: 0.2, crack: 0.01, aura: 0.2, speed_lines: 0.06, rain: 0.5, snow: 0.6, fire: 0.25, smoke: 0.3, glow: 0.3, sparks: 0.2, notes: 0.2, words: 0.15, drain: 0.35, shake: 0.15, glow_eyes: 0.12};

const strengthOf = (plan: EffectPlan, t: number) => {
	const fade = FADES[plan.effect] ?? 0.01;
	const up = plan.t0 <= 0.01 ? 1 : Math.min(1, Math.max(0, (t - plan.t0) / fade));
	if (plan.effect === 'drain' || plan.effect === 'time_stop') return t <= plan.t1 + 0.05 ? up : 0;   // a state holds to the cut
	return up * Math.min(1, Math.max(0, (plan.t1 - t) / fade));
};

export const glowingEyes = (figure: Figure, colour: string) => {
	const {head, face} = figure.look;
	const group = new Group();
	for (const side of [-1, 1] as const) {
		const [x, y] = side < 0 ? face.eyeL : face.eyeR;
		const r = side < 0 ? face.radiusL : face.radiusR;
		const front = (head.d / 2) * 1.015;
		for (const [size, power, opacity, ahead] of [
			[r * 2.1, 3.4, 1, 0.012],
			[r * 6, 1.6, 0.6, 0.06],
		]) {
			const eye = new Mesh(new PlaneGeometry(size, size), flat({map: softDot(), color: hot(colour, power), opacity, blending: ahead > 0.02 ? AdditiveBlending : NormalBlending}));
			eye.position.set(x, y, front + ahead);
			eye.renderOrder = 8;
			eye.userData.flat = true;
			group.add(eye);
		}
	}
	const light = new PointLight(colour, 1.6, 2.2, 1.6);
	light.position.set(0, face.eyeL[1], head.d);
	group.add(light);
	figure.head.add(group);
	return group;
};

export const buildEffects = (plans: EffectPlan[], spotOf: (plan: EffectPlan, t: number) => Vector3, figureOf: (who: string) => Figure) => {
	const group = new Group();
	const made = plans
		.filter((plan) => plan.effect in MAKERS)
		.map((plan, i) => {
			const effect = MAKERS[plan.effect](plan, seeded(i * 71 + 11));
			group.add(effect.object);
			return {plan, effect};
		});
	const eyes = plans.filter((plan) => plan.effect === 'glow_eyes').map((plan) => ({plan, object: glowingEyes(figureOf(plan.who!), plan.colour ?? '#5dff8a')}));
	const shakes = plans.filter((plan) => plan.effect === 'shake');
	const drains = plans.filter((plan) => plan.effect === 'drain');
	const shake = (camera: PerspectiveCamera, t: number) => {
		for (const plan of shakes) {
			const size = 0.012 * plan.size * strengthOf(plan, t);
			if (!size) continue;
			camera.rotateX(size * Math.sin(t * 61));
			camera.rotateY(size * Math.sin(t * 53 + 1));
			camera.rotateZ(size * 0.6 * Math.sin(t * 47 + 2));
			camera.updateMatrixWorld(true);
		}
	};
	const pose = (t: number, camera: PerspectiveCamera, look: Vector3) => {
		for (const {plan, effect} of made) {
			const strength = strengthOf(plan, t);
			effect.object.visible = strength > 0 || (t >= plan.t0 && t <= plan.t1);
			if (effect.object.visible) effect.pose({t: t - Math.min(plan.t0, t), spot: spotOf(plan, plan.effect === 'time_stop' ? plan.t0 : t), camera, look, strength});
		}
		for (const {plan, object} of eyes) object.visible = strengthOf(plan, t) > 0.5;
	};
	const drained = (t: number) => Math.max(0, ...drains.map((plan) => strengthOf(plan, t) * Math.min(1, plan.amount ?? 1)));
	return {group, pose, shake, drained};
};
