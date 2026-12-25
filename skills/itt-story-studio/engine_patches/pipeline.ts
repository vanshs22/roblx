import {ACESFilmicToneMapping, type Object3D, PCFShadowMap, type PerspectiveCamera, type Scene, SRGBColorSpace, Vector2, Vector3, WebGLRenderer} from 'three';
import {EffectComposer} from 'three/examples/jsm/postprocessing/EffectComposer.js';
import {GTAOPass} from 'three/examples/jsm/postprocessing/GTAOPass.js';
import {OutputPass} from 'three/examples/jsm/postprocessing/OutputPass.js';
import {RenderPass} from 'three/examples/jsm/postprocessing/RenderPass.js';
import {ShaderPass} from 'three/examples/jsm/postprocessing/ShaderPass.js';
import {UnrealBloomPass} from 'three/examples/jsm/postprocessing/UnrealBloomPass.js';
import {buildAir} from './air';
import {type Air, FINISH} from './light';

const SCREEN = 'varying vec2 vUv; void main() { vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }';

const finishShader = {
	uniforms: {tDiffuse: {value: null}, seed: {value: 0}, grain: {value: 0}, vignette: {value: 0}, black: {value: 0}, saturation: {value: 1}, contrast: {value: 1}, drained: {value: 0}, shade: {value: new Vector3(1, 1, 1)}, light: {value: new Vector3(1, 1, 1)}, top: {value: 0}},
	vertexShader: SCREEN,
	fragmentShader: `
		uniform sampler2D tDiffuse; uniform float seed; uniform float grain; uniform float vignette; uniform float black; uniform float saturation; uniform float contrast; uniform float drained; uniform vec3 shade; uniform vec3 light; uniform float top;
		varying vec2 vUv;
		float hash(vec2 p) { return fract(sin(dot(p, vec2(12.9898, 78.233)) + seed) * 43758.5453); }
		void main() {
			vec3 c = texture2D(tDiffuse, vUv).rgb;
			c = max(c - black, 0.0) / (1.0 - black);
			float l = dot(c, vec3(0.299, 0.587, 0.114));
			c = clamp(mix(vec3(l), c, saturation), 0.0, 1.0);
			vec3 each = c * c * (3.0 - 2.0 * c);
			l = dot(c, vec3(0.299, 0.587, 0.114));
			vec3 whole = clamp(c * (l * (3.0 - 2.0 * l)), 0.0, 1.0);
			c = mix(c, mix(each, whole, 0.55), contrast - 1.0);
			l = dot(c, vec3(0.299, 0.587, 0.114));
			c *= mix(shade, light, smoothstep(0.05, 0.75, l));   // cool in the shade, warm in the light
			c *= 1.0 - top * smoothstep(0.45, 1.0, vUv.y);
			c = mix(c, (0.09 + 0.91 * pow(max(dot(c, vec3(0.299, 0.587, 0.114)), 0.0), 0.72)) * vec3(0.86, 0.97, 1.12), drained * 0.9);
			vec2 d = vUv - 0.5;
			c *= 1.0 - vignette * dot(d, d) * 2.2;
			c += (hash(vUv * 1000.0) - 0.5) * grain;
			gl_FragColor = vec4(clamp(c, 0.0, 1.0), 1.0);
		}`,
};

const blurShader = {
	uniforms: {tDiffuse: {value: null}, tDepth: {value: null}, near: {value: 0.1}, far: {value: 600}, focus: {value: 8}, deep: {value: 0}, scale: {value: 1}, radius: {value: 12}, texel: {value: new Vector2()}},
	vertexShader: SCREEN,
	fragmentShader: `
		uniform sampler2D tDiffuse; uniform sampler2D tDepth; uniform float near; uniform float far;
		uniform float focus; uniform float deep; uniform float scale; uniform float radius; uniform vec2 texel;
		varying vec2 vUv;
		float distanceAt(vec2 uv) {
			float z = texture2D(tDepth, uv).x * 2.0 - 1.0;
			return 2.0 * near * far / (far + near - z * (far - near));
		}
		float spread(float d) {
			float off = max(abs(d - focus) - deep, 0.0);
			return clamp(off / d * scale, 0.0, 1.0) * radius;
		}
		void main() {
			float dc = distanceAt(vUv);
			float cc = spread(dc);
			vec3 sum = texture2D(tDiffuse, vUv).rgb;
			float weight = 1.0;
			float spin = fract(sin(dot(vUv, vec2(12.9898, 78.233))) * 43758.5453) * 6.2831;
			for (int i = 0; i < 32; i++) {
				float k = (float(i) + 0.5) / 32.0;
				float r = sqrt(k) * radius;
				float a = float(i) * 2.39996 + spin;
				vec2 uv = vUv + vec2(cos(a), sin(a)) * r * texel;
				float ds = distanceAt(uv);
				float cs = spread(ds);
				if (ds > dc) cs = min(cs, cc);
				float w = clamp(cs - r + 1.0, 0.0, 1.0);
				sum += texture2D(tDiffuse, uv).rgb * w;
				weight += w;
			}
			gl_FragColor = vec4(sum / weight, 1.0);
		}`,
};

export const buildRenderer = (canvas: HTMLCanvasElement, width: number, height: number, fine: boolean) => {
	const renderer = new WebGLRenderer({canvas, antialias: false, preserveDrawingBuffer: true, powerPreference: 'high-performance'});
	renderer.setPixelRatio(fine ? 1.25 : 1);   // 1.5 cost a third more per picture for no visible gain; 1 speckles at edges
	renderer.setSize(width, height, false);
	renderer.outputColorSpace = SRGBColorSpace;
	renderer.shadowMap.enabled = true;
	renderer.shadowMap.type = PCFShadowMap;
	return renderer;
};

export type Focus = {distance: number; deep: number; strength: number};

const leaveOut = (shade: GTAOPass, scene: Scene) => {
	const inner = shade as unknown as {_renderOverride: (...args: unknown[]) => void};
	const render = inner._renderOverride.bind(shade);
	const skipped: Object3D[] = [];
	scene.traverse((object) => {
		if (object.userData.flat) skipped.push(object);
	});
	inner._renderOverride = (...args) => {
		for (const object of skipped) object.visible = false;
		render(...args);
		for (const object of skipped) object.visible = true;
	};
};

export const buildFinish = (renderer: WebGLRenderer, scene: Scene, camera: PerspectiveCamera, exposure: number, air?: Air, centre = new Vector3()) => {
	renderer.toneMapping = ACESFilmicToneMapping;
	renderer.toneMappingExposure = exposure * 1.02;   // the filmic curve sits lower than the neutral one
	const composer = new EffectComposer(renderer);
	const size = renderer.getDrawingBufferSize(new Vector2());
	if (renderer.getPixelRatio() === 1) {
		composer.renderTarget1.samples = 4;
		composer.renderTarget2.samples = 4;
	}
	composer.addPass(new RenderPass(scene, camera));
	const shade = new GTAOPass(scene, camera, size.x, size.y);
	shade.blendIntensity = FINISH.shade.strength;
	shade.updateGtaoMaterial({radius: FINISH.shade.radius, distanceExponent: 1.5, thickness: 1, scale: 1, samples: 8});
	shade.updatePdMaterial({lumaPhi: 10, depthPhi: 2, normalPhi: 3, radius: 8, rings: 2, samples: 8});
	const thin = air && buildAir(scene, camera, shade.depthTexture, air, size.y, centre);
	leaveOut(shade, scene);
	composer.addPass(shade);
	if (thin) composer.addPass(thin.pass);
	composer.addPass(new UnrealBloomPass(size.clone(), FINISH.bloom.strength, FINISH.bloom.radius, FINISH.bloom.threshold));
	const blur = new ShaderPass(blurShader);
	blur.uniforms.tDepth.value = shade.depthTexture;
	blur.uniforms.texel.value = new Vector2(1 / size.x, 1 / size.y);
	composer.addPass(blur);
	composer.addPass(new OutputPass());
	const look = new ShaderPass(finishShader);
	for (const key of ['grain', 'vignette', 'black', 'saturation', 'contrast'] as const) look.uniforms[key].value = FINISH[key];
	if (air) {
		look.uniforms.shade.value.set(...air.shade);
		look.uniforms.light.value.set(...air.light);
		look.uniforms.top.value = air.top;
	}
	composer.addPass(look);
	renderer.shadowMap.autoUpdate = false;   // once for each picture; the shading pass draws the scene again and must not redo it
	const draw = (seed: number, focus: Focus, drained = 0, seconds = 0) => {
		thin?.move(seconds, seed);
		renderer.shadowMap.needsUpdate = true;
		blur.uniforms.near.value = camera.near;
		blur.uniforms.far.value = camera.far;
		blur.uniforms.focus.value = focus.distance;
		blur.uniforms.deep.value = focus.deep;
		blur.uniforms.scale.value = FINISH.blur.scale * focus.strength;
		blur.uniforms.radius.value = (FINISH.blur.radius * size.x) / 720;
		look.uniforms.seed.value = seed;
		look.uniforms.drained.value = drained;
		composer.render();
	};
	const timed = (globalThis as {PASS?: (name: string, run: () => void) => void});   // bench.mjs times each pass
	for (const pass of composer.passes) {
		const render = pass.render.bind(pass);
		pass.render = (...args) => (timed.PASS ? timed.PASS(pass.constructor.name + (pass === blur ? ' blur' : pass === look ? ' finish' : ''), () => render(...args)) : render(...args));
	}
	return {draw};
};

export const closeRenderer = (renderer: WebGLRenderer) => {
	renderer.dispose();
	renderer.forceContextLoss();
};
