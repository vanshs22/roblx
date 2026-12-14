// Post chain: scene -> bloom (HDR, so only lamps, windows and the sun glow) -> filmic tone map -> grade (saturation, contrast, split tint, vignette, seeded grain).
// Everything is a pure function of the frame number, so renders stay deterministic. Look numbers come from MOODS[mood].look in world.js.
import * as THREE from 'three';
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/addons/postprocessing/UnrealBloomPass.js';
import { OutputPass } from 'three/addons/postprocessing/OutputPass.js';
import { ShaderPass } from 'three/addons/postprocessing/ShaderPass.js';

const GRADE = {
  uniforms: { tDiffuse: { value: null }, sat: { value: 1 }, con: { value: 1 }, shadowTint: { value: new THREE.Color(0, 0, 0) }, highTint: { value: new THREE.Color(0, 0, 0) }, vig: { value: 0 }, grain: { value: 0 }, seed: { value: 0 }, aspect: { value: 1 } },
  vertexShader: 'varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.0); }',
  fragmentShader: `uniform sampler2D tDiffuse; uniform float sat, con, vig, grain, seed, aspect; uniform vec3 shadowTint, highTint; varying vec2 vUv;
  float h(vec2 p){ return fract(sin(dot(p, vec2(12.9898, 78.233)) + seed) * 43758.5453); }
  void main(){
    vec3 c = texture2D(tDiffuse, vUv).rgb;
    float l = dot(c, vec3(0.2126, 0.7152, 0.0722));
    c = mix(vec3(l), c, sat);                                   // saturation
    c = (c - 0.5) * con + 0.5;                                  // contrast around mid grey
    c += shadowTint * (1.0 - smoothstep(0.0, 0.55, l)) + highTint * smoothstep(0.45, 1.0, l);   // split tone: cool shadows, warm highlights
    vec2 d = (vUv - 0.5) * vec2(aspect, 1.0); c *= 1.0 - vig * smoothstep(0.25, 0.85, length(d) * 1.35);   // vignette
    c += (h(vUv * 811.0) - 0.5) * grain;                        // film grain, seeded by the frame
    gl_FragColor = vec4(clamp(c, 0.0, 1.0), 1.0);
  }`,
};

export function makePost(renderer, scene, camera, W, H) {
  const rt = new THREE.WebGLRenderTarget(W, H, { type: THREE.HalfFloatType, samples: 4 });   // MSAA survives the composer
  const composer = new EffectComposer(renderer, rt); composer.setPixelRatio(1); composer.setSize(W, H);
  composer.addPass(new RenderPass(scene, camera));
  const bloom = new UnrealBloomPass(new THREE.Vector2(Math.round(W / 2), Math.round(H / 2)), 0.3, 0.6, 0.9); composer.addPass(bloom);
  composer.addPass(new OutputPass());   // tone mapping (renderer.toneMapping + exposure) and sRGB happen here
  const grade = new ShaderPass(GRADE); grade.uniforms.aspect.value = W / H; composer.addPass(grade);
  return {
    composer,
    /** look: { bloom:[strength, radius, threshold], sat, con, shadow:[r,g,b], high:[r,g,b], vig, grain } */
    setLook(look = {}) {
      const L = { bloom: [0.3, 0.6, 0.9], sat: 1, con: 1, shadow: [0, 0, 0], high: [0, 0, 0], vig: 0, grain: 0, ...look };
      [bloom.strength, bloom.radius, bloom.threshold] = L.bloom;
      const u = grade.uniforms; u.sat.value = L.sat; u.con.value = L.con; u.shadowTint.value.setRGB(...L.shadow); u.highTint.value.setRGB(...L.high); u.vig.value = L.vig; u.grain.value = L.grain;
    },
    render(n) { grade.uniforms.seed.value = (n * 0.6180339) % 97; composer.render(); },
  };
}
