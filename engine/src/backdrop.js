// Backdrop: a procedural sky dome (gradient, sun or moon, clouds, stars), layered hills, a tree line, a far city and a horizon haze.
// The HDRI still lights the scene (scene.environment); it is no longer drawn, because a 1024 px photo stretched over a phone frame is soft
// and shows real buildings. Every colour comes from MOODS[mood].bg in world.js, and the horizon colour IS the fog colour, so ground,
// hills and sky meet without a seam. Pure functions of the timeline time: deterministic.
import * as THREE from 'three';

const SKY = {
  uniforms: { zen: { value: new THREE.Color() }, hor: { value: new THREE.Color() }, sunDir: { value: new THREE.Vector3(0, 1, 0) }, sunCol: { value: new THREE.Color() }, cloudCol: { value: new THREE.Color() }, cloudShade: { value: new THREE.Color() },
    sunSize: { value: 0.03 }, glow: { value: 0.5 }, cloud: { value: 0.5 }, stars: { value: 0 }, moon: { value: 0 }, t: { value: 0 } },
  vertexShader: 'varying vec3 vDir; void main(){ vDir = position; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
  fragmentShader: `varying vec3 vDir; uniform vec3 zen, hor, sunDir, sunCol, cloudCol, cloudShade; uniform float sunSize, glow, cloud, stars, moon, t;
  float h21(vec2 p){ return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
  float vn(vec2 p){ vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f); return mix(mix(h21(i), h21(i + vec2(1,0)), f.x), mix(h21(i + vec2(0,1)), h21(i + vec2(1,1)), f.x), f.y); }
  float fbm(vec2 p){ float a = 0.5, s = 0.0; for (int i = 0; i < 5; i++){ s += a * vn(p); p = p * 2.03 + 17.0; a *= 0.5; } return s; }
  void main(){
    vec3 d = normalize(vDir); float y = d.y;
    vec3 col = mix(hor, zen, pow(clamp(y, 0.0, 1.0), 0.5));                       // fast rise from the horizon, then deep
    col = mix(col, hor * 0.7, clamp(-y * 5.0, 0.0, 1.0));                         // below the horizon (hidden by the ground)
    float s = max(dot(d, sunDir), 0.0), ang = acos(clamp(s, 0.0, 1.0));
    col += sunCol * glow * (0.25 * pow(s, 6.0) + 0.5 * pow(s, 48.0));             // sky glow round the sun or moon
    float disc = smoothstep(sunSize, sunSize * 0.82, ang);
    col = mix(col, mix(sunCol * 1.8, vec3(0.86, 0.9, 1.0) * 1.3, moon), disc);    // sun disc (bloom makes it glow) or a pale moon
    if (moon > 0.5) col -= vec3(0.05, 0.05, 0.04) * disc * smoothstep(0.55, 0.9, vn(d.xz * 90.0 + 4.0));   // moon maria
    vec2 uv = d.xz / (y + 0.28) * 0.85 + vec2(t * 0.006, t * 0.002);             // clouds: a flat layer seen in perspective
    float c = fbm(uv * 1.6), edge = 1.0 - cloud;
    float cm = smoothstep(edge, edge + 0.22, c) * smoothstep(-0.01, 0.14, y) * (1.0 - 0.5 * smoothstep(0.6, 1.0, y));
    float lit = smoothstep(0.35, 0.75, fbm(uv * 1.6 + sunDir.xz * 0.35));         // lit side faces the sun
    col = mix(col, mix(cloudShade, cloudCol, lit), cm * 0.92);
    if (stars > 0.0 && y > 0.0){ vec3 q = floor(d * 700.0); float r = h21(q.xy + q.z * 17.0); float st = step(0.9984, r) * (0.5 + 0.5 * h21(q.zx));
      vec3 q2 = floor(d * 260.0); float r2 = h21(q2.xy * 1.7 + q2.z * 9.0); st += step(0.9975, r2) * 1.2;
      col += vec3(0.85, 0.9, 1.0) * st * stars * 2.2 * smoothstep(0.0, 0.07, y) * (1.0 - cm); }
    gl_FragColor = vec4(col, 1.0);
  }`,
};

export function makeSky() {
  const m = new THREE.Mesh(new THREE.SphereGeometry(500, 48, 24), new THREE.ShaderMaterial({ ...SKY, uniforms: THREE.UniformsUtils.clone(SKY.uniforms), side: THREE.BackSide, depthWrite: false, fog: false }));
  m.renderOrder = -10; m.frustumCulled = false; m.userData.isSky = true; return m;
}
const C = (v) => new THREE.Color(v);
export function applySky(sky, m, sunDir, t) {
  const u = sky.material.uniforms, b = m.bg || {};
  u.zen.value.set(b.zen ?? 0x4a86d0); u.hor.value.set(m.fog ? m.fog[0] : b.hor ?? 0xcfe0f0); u.sunDir.value.copy(sunDir); u.sunCol.value.set(b.sunCol ?? m.sun);
  u.cloudCol.value.set(b.cloudCol ?? 0xffffff); u.cloudShade.value.set(b.cloudShade ?? 0x9aa8bd); u.sunSize.value = b.sunSize ?? 0.035; u.glow.value = b.glow ?? 0.5;
  u.cloud.value = b.clouds ?? 0.5; u.stars.value = b.stars ?? 0; u.moon.value = b.moon ? 1 : 0; u.t.value = t;
}

// ---------- the pieces that sit in a set
function ridge(R, H, seed, base = -4, N = 220) {   // a ring of hills: a strip whose top edge rises and falls
  const pos = [], idx = [], ph = [seed * 1.7, seed * 2.9 + 1, seed * 4.1 + 2, seed * 5.3 + 3];
  for (let i = 0; i <= N; i++) { const a = (i / N) * Math.PI * 2, k = 0.5 + 0.26 * Math.sin(3 * a + ph[0]) + 0.14 * Math.sin(7 * a + ph[1]) + 0.07 * Math.sin(17 * a + ph[2]) + 0.04 * Math.sin(41 * a + ph[3]), x = Math.cos(a) * R, z = Math.sin(a) * R;
    pos.push(x, base, z, x, base + H * Math.max(0.12, k), z); if (i < N) { const j = i * 2; idx.push(j, j + 1, j + 2, j + 1, j + 3, j + 2); } }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setIndex(idx); return g;
}
function facade(night, seed) {   // a tiny window-grid texture for the far buildings: lit windows at night, glassy blue by day
  if (typeof document === 'undefined') return null;   // node-side set build (colliders only)
  const cv = document.createElement('canvas'); cv.width = 32; cv.height = 64; const x = cv.getContext('2d'); let s = seed;
  const r = () => ((s = (Math.imul(s, 1664525) + 1013904223) >>> 0) / 4294967296);
  x.fillStyle = night ? '#1a2036' : '#aeb9c9'; x.fillRect(0, 0, 32, 64);
  for (let yy = 3; yy < 62; yy += 6) for (let xx = 3; xx < 30; xx += 6) { x.fillStyle = night ? (r() < 0.42 ? (r() < 0.3 ? '#ffe9a8' : '#ffc860') : '#0e1220') : (r() < 0.5 ? '#7d94b0' : '#c9d6e6'); x.fillRect(xx, yy, 3, 4); }
  const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace; t.magFilter = THREE.NearestFilter; return t;
}

export function installBackdrop(P, { rng }) {
  /** { kind:'skyline', hills:true, trees:140, city:{n:90, arc:[a0,a1]}, seed } : absolute, centred on the set origin */
  P.skyline = (p, c) => {
    const g = new THREE.Group(), r = rng(p.seed || 3), parts = {}; g.userData.absolute = true; g.userData.skyline = true;
    // far ground: the real ground plane stops at 150 m, this carries the land to the horizon (fog fades it into the sky)
    const far = new THREE.Mesh(new THREE.CircleGeometry(700, 48), new THREE.MeshLambertMaterial({ color: 0x5a8a45 })); far.rotation.x = -Math.PI / 2; far.position.y = -0.12; far.receiveShadow = false; g.add(far); parts.far = far;
    if (p.hills !== false) parts.hills = [[270, 26, 0.78], [205, 15, 0.58], [158, 8, 0.4]].map(([R, H, k], i) => { const m = new THREE.Mesh(ridge(R, H, (p.seed || 3) + i * 5), new THREE.MeshBasicMaterial({ color: 0x4f7a50, side: THREE.DoubleSide, fog: false })); m.userData.k = k; g.add(m); return m; });
    if (p.trees) {   // a tree line: blobs and cones on a ring, one draw call each
      const n = Math.round(p.trees * 1.6), blobs = new THREE.InstancedMesh(new THREE.IcosahedronGeometry(1, 0), new THREE.MeshLambertMaterial({ color: 0xffffff, flatShading: true, fog: false }), n), d = new THREE.Object3D(), col = new THREE.Color();
      for (let i = 0; i < n; i++) { const a = r() * Math.PI * 2, R = 95 + r() * 75, s = 2.5 + r() * 4.5, cone = r() < 0.3; d.position.set(Math.cos(a) * R, s * 0.8, Math.sin(a) * R); d.scale.set(s * (cone ? 0.6 : 1), s * (cone ? 1.7 : 1.1), s * (cone ? 0.6 : 1)); d.rotation.y = r() * 6; d.updateMatrix(); blobs.setMatrixAt(i, d.matrix); blobs.setColorAt(i, col.setScalar(0.75 + r() * 0.5)); }
      g.add(blobs); parts.trees = blobs;
    }
    if (p.city) {   // far buildings: boxes with a window texture, only on an arc of the horizon
      const n = p.city.n || 90, [a0, a1] = p.city.arc || [0, Math.PI * 2], boxes = new THREE.InstancedMesh(new THREE.BoxGeometry(1, 1, 1), new THREE.MeshBasicMaterial({ color: 0xffffff, fog: false }), n), d = new THREE.Object3D(), col = new THREE.Color();
      for (let i = 0; i < n; i++) { const a = a0 + r() * (a1 - a0), R = 135 + r() * 90, w = 7 + r() * 12, h = 10 + Math.pow(r(), 1.8) * 42; d.position.set(Math.cos(a) * R, h / 2 - 1, Math.sin(a) * R); d.scale.set(w, h, w); d.rotation.y = -a + (r() - 0.5) * 0.5; d.updateMatrix(); boxes.setMatrixAt(i, d.matrix); boxes.setColorAt(i, col.setScalar(0.7 + r() * 0.5)); }
      g.add(boxes); parts.city = boxes; parts.facades = [facade(false, 11), facade(true, 12)];
    }
    // horizon haze: a transparent cylinder, thick at the ground and clear at the top, in the horizon colour
    const haze = new THREE.Mesh(new THREE.CylinderGeometry(285, 285, 90, 48, 1, true), new THREE.ShaderMaterial({ transparent: true, depthWrite: false, side: THREE.BackSide, fog: false, uniforms: { col: { value: new THREE.Color() }, amt: { value: 0.8 } },
      vertexShader: 'varying float vY; void main(){ vY = position.y; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }', fragmentShader: 'varying float vY; uniform vec3 col; uniform float amt; void main(){ float k = clamp((vY + 45.0) / 90.0, 0.0, 1.0); gl_FragColor = vec4(col, amt * pow(1.0 - k, 2.2)); }' }));
    haze.position.y = 30; haze.renderOrder = 5; g.add(haze); parts.haze = haze;
    (c.onMood ||= []).push((m, name) => {   // recolour for the mood: far layers sit closer to the horizon colour (atmospheric perspective)
      const b = m.bg || {}, hor = new THREE.Color(m.fog ? m.fog[0] : 0xcfe0f0), night = ['night', 'horror'].includes(name);
      parts.far.material.color.set(b.ground ?? 0x5a8a45);
      for (const h of parts.hills || []) h.material.color.set(b.hill ?? 0x4f7a50).lerp(hor, h.userData.k);
      if (parts.trees) { parts.trees.material.color.set(b.tree ?? 0x2f6a3a).lerp(hor, 0.35); }
      if (parts.city) { const mt = parts.city.material; mt.map = parts.facades[night ? 1 : 0]; mt.color.set(0xffffff).lerp(hor, night ? 0.1 : 0.45); mt.needsUpdate = true; }
      parts.haze.material.uniforms.col.value.copy(hor); parts.haze.material.uniforms.amt.value = b.haze ?? 0.8;
      g.visible = !m.hideBackground;
    });
    return g;
  };
}
