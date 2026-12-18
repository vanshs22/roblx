// Character boxes per frame from the real rig (no WebGL needed): the solver and the C3 critic share this.
import * as THREE from 'three';
import { buildCharacter } from './rig.js';
import { sampleCharacter } from './timeline.js';
const o3 = b => ({ min: { x: b.min.x, y: b.min.y, z: b.min.z }, max: { x: b.max.x, y: b.max.y, z: b.max.z } });
import { propState } from './props.js';
export function makeBoxes(tl, worldSets = {}, visibleOnly = false) {   // visibleOnly: drop characters a solo shot hides (solver, C3, captions); C2 facts see everyone
  const chars = Object.fromEntries(Object.entries(tl.characters).map(([id, spec]) => [id, buildCharacter({ ...spec, id })])), cache = new Map();
  const worldAt = t => tl.worlds?.find(w => t >= w.t0 - 1e-6 && t < w.t1) || tl.worlds?.at(-1);
  const at = f => {
    if (cache.has(f)) return cache.get(f);
    const out = {};
    const w = worldAt(f / tl.fps);   // landmarks of the current world act as static pseudo-characters ("statue")
    if (w && worldSets[w.id]) for (const [lid, L] of Object.entries(worldSets[w.id].landmarks)) {
      const o = w.origin, cx = L.at[0] + o[0], cz = L.at[1] + o[2], hw = L.hw ?? 4, top = L.topY + (L.hw ? 0.1 : 0.8);
      const bx = (y0, y1, hx = hw) => ({ min: { x: cx - hx, y: y0, z: cz - hx }, max: { x: cx + hx, y: y1, z: cz + hx } });
      const y0 = L.y0 ?? 0, tp = L.y0 !== undefined ? L.topY : top; out[lid] = { full: bx(y0, tp), head: bx(L.y0 !== undefined ? y0 : L.topY - L.height_m * 0.24, L.topY + (L.y0 !== undefined ? 0 : 0.3), L.y0 !== undefined ? hw : Math.min(1.5, hw)), upper: bx(y0 + L.height_m * 0.4, tp), stable: bx(y0, tp), facing: L.facing || [0, 1], feet: [cx, 0, cz], landmark: true, noblock: !!L.noblock };
    }
    for (const [id, c] of Object.entries(chars)) {
      const st = sampleCharacter(tl, id, f / tl.fps); c.apply(st);
      const full = c.bodyBox(), head = new THREE.Box3().setFromObject(c.head), waist = new THREE.Vector3(); c.joints.chest.getWorldPosition(waist);
      const upper = full.clone(); upper.min.y = Math.max(full.min.y, waist.y - 0.1 * c.u * st.scale);
      const r = 2.4 * c.u * st.scale, px = st.pos[0], pz = st.pos[2], top = full.max.y, hh = head.max.y;
      const stable = { min: { x: px - r, y: 0, z: pz - r }, max: { x: px + r, y: hh, z: pz + r } };   // pose-independent envelope: root +/- arm span, feet to head top
      out[id] = { stand: c.height_m * st.scale * st.stretch, stable, full: o3(full), head: o3(head), upper: o3(upper), facing: [Math.sin(st.rotY), Math.cos(st.rotY)], feet: st.pos };
    }
    if (visibleOnly) { const sh = tl.shots?.find(s => f >= s.f0 && f <= s.f1); for (const id of sh?.hide || []) delete out[id]; }
    cache.set(f, out); return out;
  };
  // where a prop is at time t: evaluates the rigs at t so a hand or a head is where it really is
  const propAt = (id, t) => {
    const f = Math.round(t * tl.fps); at(f); const resolve = p => {
      const v = new THREE.Vector3();
      if (p.char) { const c = chars[p.char]; sampleCharacter(tl, p.char, f / tl.fps); c.apply(sampleCharacter(tl, p.char, f / tl.fps)); if (p.socket === 'head') { c.head.getWorldPosition(v); v.y = c.topOfHead() + 0.12 * c.u * c.root.scale.y; return v.toArray(); } return c.sockets[p.socket].getWorldPosition(v).toArray(); }
      if (p.landmark) { const w = tl.worlds.find(x => f / tl.fps >= x.t0 && f / tl.fps <= x.t1 && worldSets[x.id]?.landmarks[p.landmark]) || tl.worlds.find(x => worldSets[x.id]?.landmarks[p.landmark]); return worldSets[w.id].landmarks[p.landmark].crownSocket.getWorldPosition(v).toArray(); }
      throw new Error('bad prop parent');
    };
    return propState(tl, id, t, resolve).pos;
  };
  const resolveAt = (p, t) => { const f = Math.round(t * tl.fps); at(f); const c = chars[p.char]; c.apply(sampleCharacter(tl, p.char, f / tl.fps)); return c.sockets[p.socket].getWorldPosition(new THREE.Vector3()).toArray(); };
  return { at, chars, propAt, resolveAt };
}
