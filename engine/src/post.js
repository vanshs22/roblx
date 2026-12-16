// Post chain (Phase 5): the scene is rendered linear into a half-float target, then
//   depth of field (plain path only; the sub-frame path has its own thin lens) -> bloom of bright practical lights (+ optional light shafts)
//   -> composite: exposure, fog layer, whip blur, filmic ACES tone map, sRGB, per-scene grade (lift/gamma/gain, saturation, contrast), vignette, film grain.
// Everything is a pure function of (frame number, timeline, camera): no clock, no Math.random, so a frame is reproducible.
// A look is a plain object (see LOOKS). bible.look = "auto" picks one per mood; a world can override with scene.worlds.<id>.look.
import * as THREE from 'three';

export const LOOKS = {
  neutral: { exposure: 1, lift: [0, 0, 0], gamma: [1, 1, 1], gain: [1, 1, 1], sat: 1.02, contrast: 1.02, bloom: { amount: 0.0, threshold: 1.6, radius: 1 }, vignette: 0.18, grain: 0.012, dof: { aperture: 0.5 } },
  // cold shadows, warm practicals: the reference night town (2b674a59) is teal sky, amber windows, wet cobbles
  teal_night: { exposure: 1.05, lift: [-0.012, 0.004, 0.022], gamma: [1.04, 1.0, 0.94], gain: [0.96, 1.02, 1.1], sat: 1.12, contrast: 1.1, bloom: { amount: 0.4, threshold: 1.35, radius: 1.3 }, vignette: 0.34, grain: 0.03, dof: { aperture: 0.7 }, fog: { color: [0.10, 0.20, 0.27], density: 0.012, base: 0.0, height_k: 0.5 }, shafts: 0 },
  warm_amber: { exposure: 1.02, lift: [0.018, 0.006, -0.012], gamma: [0.98, 1.0, 1.05], gain: [1.08, 1.0, 0.9], sat: 1.1, contrast: 1.08, bloom: { amount: 0.3, threshold: 1.3, radius: 1.2 }, vignette: 0.28, grain: 0.022, dof: { aperture: 0.6 }, fog: { color: [0.55, 0.38, 0.30], density: 0.006, base: 0.0, height_k: 0.35 }, shafts: 0.25 },
  cold_horror: { exposure: 1.0, lift: [-0.015, 0.0, 0.015], gamma: [1.08, 1.0, 0.96], gain: [0.9, 1.0, 1.04], sat: 0.82, contrast: 1.18, bloom: { amount: 0.35, threshold: 1.2, radius: 1.2 }, vignette: 0.45, grain: 0.04, dof: { aperture: 0.8 }, fog: { color: [0.08, 0.12, 0.16], density: 0.016, base: 0.0, height_k: 0.6 } },
  day_clean: { exposure: 1, lift: [0, 0, 0], gamma: [1, 1, 1], gain: [1.02, 1.0, 0.97], sat: 1.12, contrast: 1.06, bloom: { amount: 0.08, threshold: 1.8, radius: 1 }, vignette: 0.14, grain: 0.008, dof: { aperture: 0.4 } },
  // per-beat arc ends: dusk magenta -> ember red (beats.json `grade` names one of these, or gives a look object)
  magenta_dusk: { exposure: 1.04, lift: [0.02, -0.004, 0.018], gamma: [1.0, 1.02, 0.96], gain: [1.1, 0.94, 1.08], sat: 1.18, contrast: 1.1, bloom: { amount: 0.35, threshold: 1.3, radius: 1.3 }, vignette: 0.3, grain: 0.022, dof: { aperture: 0.6 }, fog: { color: [0.42, 0.2, 0.36], density: 0.01, base: 0.0, height_k: 0.4 } },
  ember_red: { exposure: 1.0, lift: [0.03, -0.012, -0.014], gamma: [0.94, 1.06, 1.1], gain: [1.16, 0.86, 0.78], sat: 1.15, contrast: 1.16, bloom: { amount: 0.4, threshold: 1.25, radius: 1.3 }, vignette: 0.4, grain: 0.03, dof: { aperture: 0.7 }, fog: { color: [0.36, 0.1, 0.06], density: 0.014, base: 0.0, height_k: 0.45 } },
  // day with haze (fog 0.004, bloom 0.3: the Drive-skill day recipe), so day shots are not flat
  day_haze: { exposure: 1, lift: [0, 0, 0.004], gamma: [1, 1, 1], gain: [1.03, 1.0, 0.98], sat: 1.12, contrast: 1.06, bloom: { amount: 0.3, threshold: 1.5, radius: 1.2 }, vignette: 0.16, grain: 0.01, dof: { aperture: 0.4 }, fog: { color: [0.72, 0.8, 0.9], density: 0.004, base: 0.0, height_k: 0.3 } },
};
export const AUTO_LOOK = { night: 'teal_night', horror: 'cold_horror', dusk: 'warm_amber', dusk_town: 'warm_amber', golden: 'warm_amber', day: 'day_clean', interior: 'neutral' };
const resolveLook = (v, world) => { const name = v === 'auto' ? AUTO_LOOK[world?.mood || 'day'] || 'neutral' : v; return typeof name === 'string' ? { name, ...LOOKS[name] } : { name: 'custom', ...LOOKS.neutral, ...name }; };
// Blend two looks (numbers and arrays lerp, nested objects recurse; a block only one side has is kept as is).
export const mixLook = (a, b, k) => { if (typeof a === 'number' && typeof b === 'number') return a + (b - a) * k; if (Array.isArray(a) && Array.isArray(b)) return a.map((x, i) => mixLook(x, b[i], k)); if (a && b && typeof a === 'object' && typeof b === 'object') { const o = {}; for (const key of new Set([...Object.keys(a), ...Object.keys(b)])) o[key] = key in a && key in b ? mixLook(a[key], b[key], k) : (key in a ? a[key] : b[key]); return o; } return k < 0.5 ? a : b; };
// Per-beat grade arc: tl.grades = [{t0, t1, look}] (from beats[i].grade). The look at a beat's midpoint is exactly that beat's grade; between midpoints it drifts linearly, so the film moves from magenta dusk to ember red instead of holding one navy grade.
export const gradeAt = (tl, world, t) => { const G = tl.grades; if (!G?.length) return null; const mid = g => (g.t0 + g.t1) / 2, L = g => resolveLook(g.look, world);
  if (t <= mid(G[0])) return L(G[0]); if (t >= mid(G.at(-1))) return L(G.at(-1)); let i = 0; while (mid(G[i + 1]) <= t) i++; const a = G[i], b = G[i + 1], k = (t - mid(a)) / (mid(b) - mid(a)); return { ...mixLook(L(a), L(b), k), name: a.look === b.look ? L(a).name : `${L(a).name}>${L(b).name}` }; };
export const lookFor = (tl, world, t) => { if (t !== undefined && tl.grades?.length && !world?.look) return gradeAt(tl, world, t); const v = world?.look ?? tl.look; if (!v) return null; return resolveLook(v, world); };
// CPU mirror of the composite's colour grade (no tone map, fog or vignette): the mean RGB of a test chart after the look, used by tests to prove two beats grade differently.
export const gradeRGB = (rgb, L) => { let c = rgb.map((x, i) => Math.pow(Math.max(x * L.gain[i] + L.lift[i], 0), 1 / Math.max(L.gamma[i], 0.05))); const l = 0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2]; c = c.map(x => l + (x - l) * L.sat); c = c.map(x => (x - 0.5) * L.contrast + 0.5); return c.map(x => Math.min(1, Math.max(0, x))); };

const VS = 'varying vec2 vUv; void main(){ vUv = uv; gl_Position = vec4(position.xy, 0.0, 1.0); }';
const fsq = (frag, uniforms) => new THREE.ShaderMaterial({ vertexShader: VS, fragmentShader: frag, uniforms, depthTest: false, depthWrite: false, toneMapped: false });
const U = v => ({ value: v });

const DOF = `precision highp float; varying vec2 vUv; uniform sampler2D tColor, tDepth; uniform vec2 px; uniform float near, far, focus, maxR, strength;
float dist(vec2 uv){ float d = texture2D(tDepth, uv).x; float z = d * 2.0 - 1.0; return 2.0 * near * far / (far + near - z * (far - near)); }
void main(){
  float d = dist(vUv); float coc = clamp(strength * abs(1.0 / max(d, 0.01) - 1.0 / focus) * focus, 0.0, 1.0) * maxR;   // 0 at the focus plane, 1 = maxR px
  vec4 acc = texture2D(tColor, vUv); float wsum = 1.0;
  if (coc > 0.6) for (int i = 0; i < 20; i++) { float fi = float(i) + 1.0, a = fi * 2.39996323, r = sqrt(fi / 20.0) * coc; vec2 uv = vUv + vec2(cos(a), sin(a)) * r * px;
    float ds = dist(uv); float cs = clamp(strength * abs(1.0 / max(ds, 0.01) - 1.0 / focus) * focus, 0.0, 1.0) * maxR; float w = (ds >= d - 0.35 || cs > r * 0.6) ? 1.0 : 0.15;   // in-focus foreground does not bleed onto the blurred background
    acc += texture2D(tColor, uv) * w; wsum += w; }
  gl_FragColor = acc / wsum; }`;
const BRIGHT = `precision highp float; varying vec2 vUv; uniform sampler2D tColor; uniform float threshold, knee, exposure;
void main(){ vec3 c = texture2D(tColor, vUv).rgb * exposure; float l = max(c.r, max(c.g, c.b)); float soft = clamp(l - threshold + knee, 0.0, 2.0 * knee); soft = soft * soft / (4.0 * knee + 1e-4); float k = max(soft, l - threshold) / max(l, 1e-4); gl_FragColor = vec4(c * k, 1.0); }`;
const BLUR = `precision highp float; varying vec2 vUv; uniform sampler2D tColor; uniform vec2 dir;
void main(){ vec3 a = texture2D(tColor, vUv).rgb * 0.2270270270; a += (texture2D(tColor, vUv + dir * 1.3846153846).rgb + texture2D(tColor, vUv - dir * 1.3846153846).rgb) * 0.3162162162; a += (texture2D(tColor, vUv + dir * 3.2307692308).rgb + texture2D(tColor, vUv - dir * 3.2307692308).rgb) * 0.0702702703; gl_FragColor = vec4(a, 1.0); }`;
const COMPOSITE = `precision highp float; varying vec2 vUv;
uniform sampler2D tColor, tBloom, tBloom2, tDepth; uniform vec2 res; uniform float exposure, bloomAmt, vig, grain, seed, sat, contrast, near, far, fogOn, fogDensity, fogBase, fogK, depthOn, shafts, wash;
uniform vec3 lift, gamma, gain, fogColor, washColor; uniform vec2 whip, lightUv; uniform mat4 projInv, camWorld;
const mat3 AIN = mat3(vec3(0.59719, 0.07600, 0.02840), vec3(0.35458, 0.90834, 0.13383), vec3(0.04823, 0.01566, 0.83777));
const mat3 AOUT = mat3(vec3(1.60475, -0.10208, -0.00327), vec3(-0.53108, 1.10813, -0.07276), vec3(-0.07367, -0.00605, 1.07602));
vec3 fit(vec3 v){ vec3 a = v * (v + 0.0245786) - 0.000090537; vec3 b = v * (0.983729 * v + 0.4329510) + 0.238081; return a / b; }
vec3 aces(vec3 c){ c *= exposure / 0.6; c = AIN * c; c = fit(c); c = AOUT * c; return clamp(c, 0.0, 1.0); }
vec3 enc(vec3 c){ return mix(c * 12.92, 1.055 * pow(c, vec3(1.0 / 2.4)) - 0.055, step(0.0031308, c)); }
float hash(vec2 p){ p = fract(p * vec2(123.34, 456.21)); p += dot(p, p + 45.32); return fract(p.x * p.y); }
void main(){
  vec2 uv = vUv; vec3 c = vec3(0.0);
  if (length(whip) > 1e-5) { for (int i = 0; i < 16; i++) { float f = float(i) / 15.0 - 0.5; c += texture2D(tColor, uv + whip * f).rgb; } c /= 16.0; } else c = texture2D(tColor, uv).rgb;
  float d = texture2D(tDepth, uv).x;
  if (fogOn > 0.5 && depthOn > 0.5 && d < 0.99999) {   // a low-lying haze layer: thicker near the ground, none on the sky
    float z = d * 2.0 - 1.0; float vz = 2.0 * near * far / (far + near - z * (far - near)); vec4 clip = vec4(uv * 2.0 - 1.0, z, 1.0); vec4 v = projInv * clip; v /= v.w; vec3 wp = (camWorld * v).xyz; vec3 cp = (camWorld * vec4(0.0, 0.0, 0.0, 1.0)).xyz;
    float h = exp(-fogK * max(0.0, wp.y - fogBase)), amt = 1.0 - exp(-fogDensity * length(wp - cp) * h); c = mix(c, fogColor * (0.5 + 0.5 * h), clamp(amt, 0.0, 0.85)); }
  vec3 b = texture2D(tBloom, uv).rgb * 0.6 + texture2D(tBloom2, uv).rgb * 0.8; c += b * bloomAmt;
  if (shafts > 0.0) { vec2 dl = (lightUv - uv) / 24.0; vec2 p = uv; vec3 s = vec3(0.0); float decay = 1.0; for (int i = 0; i < 24; i++) { p += dl; s += texture2D(tBloom, p).rgb * decay; decay *= 0.94; } c += s / 24.0 * shafts * exposure; }
  c = aces(c); c = enc(c);
  c = pow(max(c * gain + lift, 0.0), 1.0 / max(gamma, vec3(0.05)));
  float l = dot(c, vec3(0.2126, 0.7152, 0.0722)); c = mix(vec3(l), c, sat); c = (c - 0.5) * contrast + 0.5;
  if (wash > 0.0) c = mix(c, c * washColor * 1.6 + washColor * 0.08, wash);
  vec2 q = (uv - 0.5) * vec2(1.0, res.y / res.x * 1.15); float vg = smoothstep(0.15, 0.62, length(q)); c *= 1.0 - vig * vg;
  float g = (hash(uv * res + seed) - 0.5) * grain * (1.4 - l); c += g;
  gl_FragColor = vec4(clamp(c, 0.0, 1.0), 1.0); }`;

export class Post {
  constructor(renderer, W, H, { samples = 4 } = {}) {
    this.r = renderer; this.W = W; this.H = H;
    const hf = { type: THREE.HalfFloatType, minFilter: THREE.LinearFilter, magFilter: THREE.LinearFilter, depthBuffer: false };
    this.depth = new THREE.DepthTexture(W, H); this.depth.type = THREE.UnsignedIntType;
    this.rtScene = new THREE.WebGLRenderTarget(W, H, { ...hf, depthBuffer: true, depthTexture: this.depth, samples });
    this.rtDof = new THREE.WebGLRenderTarget(W, H, hf);
    const h = [Math.max(2, W >> 1), Math.max(2, H >> 1)], qd = [Math.max(2, W >> 2), Math.max(2, H >> 2)];
    this.rtB1 = new THREE.WebGLRenderTarget(...h, hf); this.rtB1b = new THREE.WebGLRenderTarget(...h, hf); this.rtB2 = new THREE.WebGLRenderTarget(...qd, hf); this.rtB2b = new THREE.WebGLRenderTarget(...qd, hf);
    this.h = h; this.qd = qd;
    this.quad = new THREE.Mesh(new THREE.PlaneGeometry(2, 2)); this.quad.frustumCulled = false; this.cam = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1); this.scn = new THREE.Scene(); this.scn.add(this.quad);
    this.mDof = fsq(DOF, { tColor: U(null), tDepth: U(this.depth), px: U(new THREE.Vector2(1 / W, 1 / H)), near: U(0.1), far: U(400), focus: U(5), maxR: U(12), strength: U(1) });
    this.mBright = fsq(BRIGHT, { tColor: U(null), threshold: U(1), knee: U(0.5), exposure: U(1) });
    this.mBlur = fsq(BLUR, { tColor: U(null), dir: U(new THREE.Vector2()) });
    this.mComp = fsq(COMPOSITE, { tColor: U(null), tBloom: U(null), tBloom2: U(null), tDepth: U(this.depth), res: U(new THREE.Vector2(W, H)), exposure: U(1), bloomAmt: U(0), vig: U(0), grain: U(0), seed: U(0), sat: U(1), contrast: U(1), near: U(0.1), far: U(400), fogOn: U(0), fogDensity: U(0), fogBase: U(0), fogK: U(0.5), depthOn: U(1), shafts: U(0), wash: U(0), lift: U(new THREE.Vector3()), gamma: U(new THREE.Vector3(1, 1, 1)), gain: U(new THREE.Vector3(1, 1, 1)), fogColor: U(new THREE.Vector3()), washColor: U(new THREE.Vector3(1, 0.2, 0.2)), whip: U(new THREE.Vector2()), lightUv: U(new THREE.Vector2(0.5, 0.5)), projInv: U(new THREE.Matrix4()), camWorld: U(new THREE.Matrix4()) });
  }
  pass(mat, target) { this.quad.material = mat; const r = this.r, ac = r.autoClear, tm = r.toneMapping; r.toneMapping = THREE.NoToneMapping; r.setRenderTarget(target); r.autoClear = true; r.render(this.scn, this.cam); r.autoClear = ac; r.toneMapping = tm; r.setRenderTarget(null); }
  // Render the scene (plain path) into rtScene. The caller then calls finish().
  renderScene(scene, cam) { const r = this.r; r.setRenderTarget(this.rtScene); r.clear(); r.render(scene, cam); r.setRenderTarget(null); }
  // src: HDR colour texture (rtScene.texture, or the sub-frame accumulation); depth is always rtScene's (the last sub-frame in the q path).
  finish(src, cam, look, { n = 0, focus = 5, dof = true, whip = [0, 0], wash = 0, washColor = [1, 0.2, 0.2], lightUv = null } = {}) {
    const L = look, exp = L.exposure * (this.r.toneMappingExposure || 1);
    let color = src;
    if (dof && L.dof && L.dof.aperture > 0) { const m = this.mDof.uniforms; m.tColor.value = src; m.near.value = cam.near; m.far.value = cam.far; m.focus.value = Math.max(0.3, focus); m.maxR.value = this.H * 0.011; m.strength.value = L.dof.aperture * 0.6; this.pass(this.mDof, this.rtDof); color = this.rtDof.texture; }
    const bl = L.bloom || { amount: 0 };
    if (bl.amount > 0 || L.shafts > 0) {
      this.mBright.uniforms.tColor.value = color; this.mBright.uniforms.threshold.value = bl.threshold ?? 1; this.mBright.uniforms.exposure.value = exp; this.pass(this.mBright, this.rtB1);
      const rad = bl.radius ?? 1, blur = (srcT, tmp, dst, w, h) => { this.mBlur.uniforms.tColor.value = srcT; this.mBlur.uniforms.dir.value.set(rad / w, 0); this.pass(this.mBlur, tmp); this.mBlur.uniforms.tColor.value = tmp.texture; this.mBlur.uniforms.dir.value.set(0, rad / h); this.pass(this.mBlur, dst); };
      blur(this.rtB1.texture, this.rtB1b, this.rtB1, this.h[0], this.h[1]);
      this.mBlur.uniforms.tColor.value = this.rtB1.texture; this.mBlur.uniforms.dir.value.set(0, 0); this.pass(this.mBlur, this.rtB2);
      blur(this.rtB2.texture, this.rtB2b, this.rtB2, this.qd[0], this.qd[1]);
    }
    const u = this.mComp.uniforms, f = L.fog;
    u.tColor.value = color; u.tBloom.value = this.rtB1.texture; u.tBloom2.value = this.rtB2.texture; u.exposure.value = exp; u.bloomAmt.value = bl.amount || 0; u.vig.value = L.vignette ?? 0; u.grain.value = L.grain ?? 0; u.seed.value = (n * 0.6180339) % 97;
    u.sat.value = L.sat ?? 1; u.contrast.value = L.contrast ?? 1; u.near.value = cam.near; u.far.value = cam.far; u.lift.value.set(...L.lift); u.gamma.value.set(...L.gamma); u.gain.value.set(...L.gain);
    u.fogOn.value = f ? 1 : 0; if (f) { u.fogColor.value.set(...f.color); u.fogDensity.value = f.density; u.fogBase.value = f.base ?? 0; u.fogK.value = f.height_k ?? 0.5; }
    u.projInv.value.copy(cam.projectionMatrixInverse); u.camWorld.value.copy(cam.matrixWorld); u.whip.value.set(...whip); u.wash.value = wash; u.washColor.value.set(...washColor);
    u.shafts.value = lightUv ? (L.shafts || 0) : 0; if (lightUv) u.lightUv.value.set(...lightUv);
    this.pass(this.mComp, null);
  }
}
