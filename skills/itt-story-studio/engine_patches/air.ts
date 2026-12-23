// The air between the lens and the things: low mist that thickens with distance, sunbeams cut by real shadows, dust in the light.
import {AdditiveBlending, BufferGeometry, Color, type DepthTexture, type DirectionalLight, Float32BufferAttribute, Matrix4, type PerspectiveCamera, Points, type Scene, ShaderMaterial, Vector3} from 'three';
import {ShaderPass} from 'three/examples/jsm/postprocessing/ShaderPass.js';
import type {Air} from './light';
import {seeded} from './pen';

const airShader = {
	uniforms: {tDiffuse: {value: null}, tDepth: {value: null}, tSun: {value: null}, unproject: {value: new Matrix4()}, toSun: {value: new Matrix4()}, eye: {value: new Vector3()}, sunward: {value: new Vector3()}, mistColour: {value: new Color()}, beamColour: {value: new Color()}, mist: {value: 0}, low: {value: 1}, beams: {value: 0}, slats: {value: 0}, seed: {value: 0}},
	vertexShader: 'varying vec2 vUv; void main() { vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
	fragmentShader: `
		uniform sampler2D tDiffuse; uniform sampler2D tDepth; uniform highp sampler2DShadow tSun; uniform mat4 unproject; uniform mat4 toSun;
		uniform vec3 eye; uniform vec3 sunward; uniform vec3 mistColour; uniform vec3 beamColour; uniform float mist; uniform float low; uniform float beams; uniform float slats; uniform float seed;
		varying vec2 vUv;
		const int STEPS = 28;
		void main() {
			vec4 c = texture2D(tDiffuse, vUv);
			float z = texture2D(tDepth, vUv).x;
			vec4 far = unproject * vec4(vec3(vUv, z) * 2.0 - 1.0, 1.0);
			vec3 ray = far.xyz / far.w - eye;
			float away = length(ray);
			ray /= away;
			bool sky = z > 0.99999;
			float reach = min(away, 90.0);
			// mist: thick near the ground, thin above it (the exact sum along the ray)
			float fall = ray.y * reach / low;
			float amount = mist * reach * exp(-max(eye.y, 0.0) / low) * (abs(fall) > 0.001 ? (1.0 - exp(-fall)) / fall : 1.0);
			amount = (1.0 - exp(-amount)) * smoothstep(3.0, 16.0, reach);
			float ahead = max(dot(ray, sunward), 0.0);
			c.rgb = mix(c.rgb, mistColour + beamColour * pow(ahead, 6.0) * 0.35, clamp(amount, 0.0, 0.8) * (sky ? 0.7 : 1.0));
			// beams: how much of the way through the air lies in the sun
			float path = min(away, 16.0);
			float shift = fract(52.9829189 * fract(dot(gl_FragCoord.xy, vec2(0.06711056, 0.00583715))) + seed);
			float lit = 0.0;
			float free = 0.0;
			for (int i = 0; i < STEPS; i++) {
				vec3 p = eye + ray * path * (float(i) + shift) / float(STEPS);
				vec4 s = toSun * vec4(p, 1.0);
				s.xyz /= s.w;
				float open = all(greaterThan(s.xy, vec2(0.0))) && all(lessThan(s.xy, vec2(1.0))) && s.z < 1.0 ? texture(tSun, vec3(s.xy, s.z - 0.0008)) : 1.0;
				if (slats > 0.0) open *= smoothstep(0.35, 0.7, sin(s.x * slats) * 0.5 + 0.5);
				free += open / float(STEPS);
				lit += open * exp(-max(p.y, 0.0) / 7.0);
			}
			lit *= path / 16.0 / float(STEPS) * (0.12 + 3.5 * free * (1.0 - free));   // air in full sun is only a veil: show it where shade cuts it
			c.rgb += beamColour * beams * lit * (0.35 + 1.6 * pow(ahead, 4.0));
			gl_FragColor = c;
		}`,
};

const dustMaterial = (colour: string, height: number) =>
	new ShaderMaterial({
		uniforms: {time: {value: 0}, colour: {value: new Color(colour)}, tall: {value: height}},
		transparent: true,
		depthWrite: false,
		blending: AdditiveBlending,
		vertexShader: `
			attribute float own; uniform float time; uniform float tall; varying float shine;
			void main() {
				vec3 p = position + vec3(sin(time * 0.31 + own * 40.0) * 0.5, sin(time * 0.23 + own * 71.0) * 0.35, cos(time * 0.27 + own * 23.0) * 0.5);
				vec4 v = modelViewMatrix * vec4(p, 1.0);
				gl_Position = projectionMatrix * v;
				gl_PointSize = clamp(tall * 0.0125 * (0.4 + own) / max(-v.z, 0.8), 1.0, tall * 0.006);
				shine = (0.35 + 0.65 * sin(time * 1.3 + own * 90.0) * sin(time * 0.7 + own * 31.0)) * smoothstep(0.9, 2.2, -v.z) * smoothstep(12.0, 6.0, -v.z);
			}`,
		fragmentShader: 'uniform vec3 colour; varying float shine; void main() { float r = length(gl_PointCoord - 0.5) * 2.0; gl_FragColor = vec4(colour * max(shine, 0.0) * smoothstep(1.0, 0.2, r), 1.0); }',
	});

export const buildAir = (scene: Scene, camera: PerspectiveCamera, depth: DepthTexture, air: Air, height: number, centre: Vector3) => {
	const pass = new ShaderPass(airShader);
	const sun = scene.children.find((each) => (each as DirectionalLight).isDirectionalLight && each.castShadow) as DirectionalLight;
	const set = pass.uniforms;
	set.tDepth.value = depth;
	set.mistColour.value.set(air.colour);
	set.beamColour.value.set(air.beam);
	Object.assign(set.mist, {value: air.mist});
	Object.assign(set.low, {value: air.low});
	Object.assign(set.beams, {value: air.beams});
	Object.assign(set.slats, {value: air.slats ?? 0});
	const roll = seeded(77);
	const spots = Array.from({length: air.dust}, () => [centre.x + (roll() - 0.5) * 9, 0.15 + roll() * 3.2, centre.z + (roll() - 0.35) * 10]).flat();
	const geometry = new BufferGeometry();
	geometry.setAttribute('position', new Float32BufferAttribute(spots, 3));
	geometry.setAttribute('own', new Float32BufferAttribute(Array.from({length: air.dust}, () => roll()), 1));
	const material = dustMaterial(air.beam, height);
	const dust = new Points(geometry, material);
	dust.frustumCulled = false;
	dust.userData.flat = true;
	scene.add(dust);
	const move = (seconds: number, seed: number) => {
		material.uniforms.time.value = seconds;
		set.seed.value = seed % 1;
	};
	const render = pass.render.bind(pass);
	pass.render = (...args) => {   // here the shadows of this picture are ready
		set.tSun.value = sun.shadow.map?.depthTexture ?? null;
		set.toSun.value.copy(sun.shadow.matrix);
		set.unproject.value.multiplyMatrices(camera.matrixWorld, camera.projectionMatrixInverse);
		camera.getWorldPosition(set.eye.value);
		set.sunward.value.copy(sun.position).sub(sun.target.position).normalize();
		render(...args);
	};
	return {pass, move};
};
