// Browser: draws effects, props and the HUD for frame time t onto the scene. Everything comes from pure functions of t (effects.js, props.js, hud.js).
import * as THREE from 'three';
import { wind, burst, trail, embers, sway } from './effects.js';
import { propState, propLit } from './props.js';
import { drawHud } from './hud.js';
import { makeProp, LANTERN_MAX_E } from './world.js';

const tex = (draw, s = 64) => { const c = document.createElement('canvas'); c.width = c.height = s; draw(c.getContext('2d'), s); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t; };
const TEX = {
  heart: tex((g, s) => { g.fillStyle = '#ff4f7b'; g.beginPath(); g.moveTo(s / 2, s * 0.85); g.bezierCurveTo(s * 0.05, s * 0.5, s * 0.15, s * 0.1, s / 2, s * 0.32); g.bezierCurveTo(s * 0.85, s * 0.1, s * 0.95, s * 0.5, s / 2, s * 0.85); g.fill(); g.lineWidth = 3; g.strokeStyle = '#fff'; g.stroke(); }),
  sparkle: tex((g, s) => { g.fillStyle = '#fff6b0'; g.beginPath(); for (let i = 0; i < 8; i++) { const a = (i * Math.PI) / 4, r = i % 2 ? s * 0.12 : s * 0.46; g.lineTo(s / 2 + Math.cos(a) * r, s / 2 + Math.sin(a) * r); } g.closePath(); g.fill(); }),
  puff: tex((g, s) => { const r = g.createRadialGradient(s / 2, s / 2, 2, s / 2, s / 2, s / 2); r.addColorStop(0, 'rgba(255,255,255,0.95)'); r.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = r; g.fillRect(0, 0, s, s); }),
};
const crackTex = seed => tex((g, s) => { const h = k => Math.abs(Math.sin((k + 1) * 12.9898 + seed * 78.233) * 43758.5453) % 1, r = g.createRadialGradient(s / 2, s / 2, 2, s / 2, s / 2, s / 2); r.addColorStop(0, 'rgba(20,16,12,0.85)'); r.addColorStop(0.35, 'rgba(40,32,24,0.5)'); r.addColorStop(1, 'rgba(40,32,24,0)'); g.fillStyle = r; g.fillRect(0, 0, s, s);
  g.strokeStyle = 'rgba(10,8,6,0.95)'; g.lineCap = 'round'; for (let i = 0; i < 7; i++) { let a = (i / 7) * 2 * Math.PI + h(i) * 0.6, x = s / 2, y = s / 2; g.lineWidth = s * 0.03; g.beginPath(); g.moveTo(x, y); for (let j = 0; j < 4; j++) { a += (h(i * 4 + j + 9) - 0.5) * 0.9; const l = s * (0.06 + 0.07 * h(i * 4 + j + 40)); x += Math.cos(a) * l; y += Math.sin(a) * l; g.lineTo(x, y); g.lineWidth *= 0.7; } g.stroke(); } }, 128);   // seeded crack star: same picture every render
const _v = new THREE.Vector3(), _h = new THREE.Vector3();
const nearestHead = (chars, L) => { L.parent.updateMatrixWorld(true); L.getWorldPosition(_v); let d = Infinity; for (const c of chars) if (c.root.visible !== false) d = Math.min(d, c.head.getWorldPosition(_h).distanceTo(_v)); return d; };   // light-to-face distance for a carried practical's irradiance cap (one set down keeps its full room-filling power)
const NEAR_CULL = 0.8;   // metres from the camera inside which translucent effects are not drawn
export class FxRenderer {
  constructor(scene, renderer, tl, W, H, set) {
    this.scene = scene; this.tl = tl; this.set = set; this.W = W; this.H = H;
    this.sprites = Array.from({ length: 260 }, () => { const m = new THREE.Sprite(new THREE.SpriteMaterial({ map: TEX.puff, transparent: true, depthWrite: false })); m.visible = false; scene.add(m); return m; });
    this.streaks = new THREE.InstancedMesh(new THREE.BoxGeometry(0.05, 0.05, 1), new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.55, depthWrite: false }), 600); this.streaks.frustumCulled = false; this.streaks.count = 0; scene.add(this.streaks);
    this.leaves = new THREE.InstancedMesh(new THREE.PlaneGeometry(1, 0.6), new THREE.MeshBasicMaterial({ side: THREE.DoubleSide, depthWrite: false }), 120); this.leaves.frustumCulled = false; this.leaves.count = 0; scene.add(this.leaves);
    this.crowns = {}; for (const [id, p] of Object.entries(tl.props || {})) { const m = makeProp(id, p.size_m, p); m.visible = false; m.traverse(o => { if (o.isMesh) o.castShadow = true; }); scene.add(m); this.crowns[id] = m; }
    this.trees = []; set?.root.traverse(o => { if (o.userData.sway) this.trees.push(o); });
    // HUD: a 2D canvas on an orthographic quad rendered after the scene
    this.hc = document.createElement('canvas'); this.hc.width = W; this.hc.height = H; this.hg = this.hc.getContext('2d'); this.ht = new THREE.CanvasTexture(this.hc); this.ht.colorSpace = THREE.SRGBColorSpace;
    this.hs = new THREE.Scene(); this.hcam = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1); this.hs.add(new THREE.Mesh(new THREE.PlaneGeometry(2, 2), new THREE.MeshBasicMaterial({ map: this.ht, transparent: true, depthTest: false }))); this.renderer = renderer;
    this.o = new THREE.Object3D(); this.col = new THREE.Color();
    // aura: an additive glow sprite at the body's middle (the body itself hides its centre, so it reads as a halo) and a point light, capped like a lantern
    this.auras = (tl.auras || []).map(a => { const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: TEX.puff, color: a.color, blending: THREE.AdditiveBlending, transparent: true, depthWrite: false })), L = new THREE.PointLight(a.color, 0, 12, 1.3); s.visible = false; scene.add(s, L); return { a, s, L }; });
    // impact decals: a seeded crack/scorch texture on a plane, laid on the surface the compiler chose; it stays for the rest of the film
    this.decals = (tl.decals || []).map(d => { const m = new THREE.Mesh(new THREE.PlaneGeometry(d.size, d.size), new THREE.MeshBasicMaterial({ map: crackTex(d.seed), transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2 })); m.position.set(...d.at); m.lookAt(d.at[0] + d.n[0], d.at[1] + d.n[1], d.at[2] + d.n[2]); m.visible = false; scene.add(m); return { d, m }; });
  }
  resolver(chars, landmarks) {
    return p => {
      if (p.char) { const c = chars.find(x => x.id === p.char), v = new THREE.Vector3(); if (p.socket === 'head') { c.head.getWorldPosition(v); v.y = c.topOfHead() + 0.12 * c.u * c.root.scale.y; return v.toArray(); } return c.sockets[p.socket].getWorldPosition(v).toArray(); }
      if (p.landmark) { const L = landmarks[p.landmark]; return L.crownSocket.getWorldPosition(new THREE.Vector3()).toArray(); }
      throw new Error('bad prop parent');
    };
  }
  update(t, cam, chars) {
    const tl = this.tl, ef = tl.effects || [];
    // trees lean with the wind
    const w = ef.find(e => e.kind === 'wind' && t >= e.t0 && t <= e.t1) || ef.find(e => e.kind === 'wind');
    this.trees.forEach((o, i) => { o.rotation.z = w ? -sway(w, t, i * 1.7) * Math.sign(w.dir[0] || 1) : 0; o.rotation.x = w ? sway(w, t + 1, i) * 0.4 * Math.sign(w.dir[1] || 1) : 0; });
    // wind streaks + leaves
    let st = [], lv = []; for (const e of ef) if (e.kind === 'wind') { const r = wind(e, t); st.push(...r.streaks); lv.push(...r.leaves); }
    // a streak, leaf or puff closer than 0.8 m to the lens filled the frame as a white slab (proof-lantern 11.55-12.15 s): drop it
    const C = cam.position, far = p => Math.hypot(p[0] - C.x, p[1] - C.y, p[2] - C.z) >= NEAR_CULL;
    st = st.filter(q => { const k = Math.max(0, Math.min(q.len, (C.x - q.p[0]) * q.dir[0] + (C.z - q.p[2]) * q.dir[2])); return far([q.p[0] + q.dir[0] * k, q.p[1], q.p[2] + q.dir[2] * k]); }); lv = lv.filter(l => far(l.p));
    this.streaks.count = Math.min(600, st.length); st.slice(0, 600).forEach((q, i) => { this.o.position.set(q.p[0] + q.dir[0] * q.len / 2, q.p[1], q.p[2] + q.dir[2] * q.len / 2); this.o.rotation.set(0, Math.atan2(q.dir[0], q.dir[2]), 0); this.o.scale.set(1, 1, q.len); this.o.updateMatrix(); this.streaks.setMatrixAt(i, this.o.matrix); }); this.streaks.instanceMatrix.needsUpdate = true;
    this.leaves.count = lv.length; lv.forEach((l, i) => { this.o.position.set(...l.p); this.o.rotation.set(...l.rot); this.o.scale.setScalar(l.size * 2.2); this.o.updateMatrix(); this.leaves.setMatrixAt(i, this.o.matrix); this.leaves.setColorAt(i, this.col.setHex(l.color)); });
    this.leaves.instanceMatrix.needsUpdate = true; if (this.leaves.instanceColor) this.leaves.instanceColor.needsUpdate = true;
    // props
    const landmarks = this.set?.landmarks || {}, res = this.resolver(chars, landmarks), propPos = {};
    for (const [id, m] of Object.entries(this.crowns)) { const s = propState(tl, id, t, res); propPos[id] = s.pos; const vis = !(this.hidden || []).includes(s.stage.parent?.char); m.visible = true; m.traverse(o => { if (o.isMesh) o.visible = vis; }); m.position.set(...s.pos); m.userData.setLit?.(propLit(tl, id, t), m.userData.light && s.stage.parent?.char ? nearestHead(chars, m.userData.light) : undefined); m.position.set(...s.pos); m.rotation.y = s.spin; m.rotation.z = s.stage.path ? 0.5 * Math.sin(s.spin * 0.5) : 0; m.position.y += s.stage.parent?.socket === 'head' ? 0 : 0; }   // a hidden holder hides the prop's meshes, never its light (the room stays lit across a solo cut)
    const at = (e) => e.follow ? (tt) => propState(tl, e.follow, tt, res).pos : null;
    // bursts, trails -> sprite pool
    let n = 0; const put = (p, tex, size, color, alpha) => { if (!far(p.p ?? p)) return; const sp = this.sprites[n++]; if (!sp) return; sp.visible = true; sp.position.set(...p.p ?? p); sp.scale.setScalar(size); sp.material.map = tex; sp.material.color.setHex(color); sp.material.opacity = alpha; sp.material.needsUpdate = false; };
    for (const e of ef) {
      if (e.kind === 'wind') continue;
      const origin = e.follow ? at(e) : null;
      const ps = e.kind === 'trail' ? trail(e, t, origin) : e.kind === 'embers' ? embers(e, t) : burst(e, t, origin);
      for (const p of ps) put(p, p.kind === 'ember' ? TEX.puff : p.kind === 'hearts' ? TEX.heart : p.kind === 'sparkle' ? TEX.sparkle : TEX.puff, p.size * (p.kind === 'ember' ? 2.4 : p.kind === 'hearts' ? 3 : p.kind === 'sparkle' ? 2.6 : 2.2), p.kind === 'hearts' || p.kind === 'sparkle' ? 0xffffff : p.color, p.alpha);
    }
    for (; n < this.sprites.length; n++) this.sprites[n].visible = false;
    for (const { a, s, L } of this.auras) {   // follows the character every frame (walks, growth, cuts); fades in 0.3 s, out 0.4 s
      const c = chars.find(x => x.id === a.who), k = Math.min(1, Math.max(0, (t - a.t0) / 0.3), Math.max(0, (a.t1 - t) / 0.4)) * a.i, on = k > 0 && t >= a.t0 && t <= a.t1;
      const base = c.root.position, h = c.topOfHead() - base.y; s.visible = on && c.root.visible; s.position.set(base.x, base.y + h * 0.5, base.z); s.scale.set(h * a.scale * 0.75, h * a.scale, 1); s.material.opacity = k * (0.8 + 0.2 * Math.sin(t * 7));
      L.position.set(base.x, base.y + h * 0.55, base.z); L.intensity = on ? k * LANTERN_MAX_E * Math.max(0.3, c.head.getWorldPosition(_h).distanceTo(L.position)) ** L.decay : 0; }
    for (const { d, m } of this.decals) { m.visible = t >= d.t0; m.material.opacity = Math.min(1, (t - d.t0) / 0.1); }
    return propPos;
  }
  drawHud(t) { drawHud(this.hg, this.W, this.H, this.tl.hud || [], t, this.tl.duration); this.ht.needsUpdate = true; }
  renderHud() { const r = this.renderer, ac = r.autoClear; r.autoClear = false; r.render(this.hs, this.hcam); r.autoClear = ac; }
}
