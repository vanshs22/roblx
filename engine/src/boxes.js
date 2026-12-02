// Character boxes per frame from the real rig (no WebGL needed): the solver and the C3 critic share this.
import * as THREE from 'three';
import { buildCharacter } from './rig.js';
import { sampleCharacter } from './timeline.js';
const o3 = b => ({ min: { x: b.min.x, y: b.min.y, z: b.min.z }, max: { x: b.max.x, y: b.max.y, z: b.max.z } });
export function makeBoxes(tl) {
  const chars = Object.fromEntries(Object.entries(tl.characters).map(([id, spec]) => [id, buildCharacter({ ...spec, id })])), cache = new Map();
  const at = f => {
    if (cache.has(f)) return cache.get(f);
    const out = {};
    for (const [id, c] of Object.entries(chars)) {
      const st = sampleCharacter(tl, id, f / tl.fps); c.apply(st);
      const full = c.bodyBox(), head = new THREE.Box3().setFromObject(c.head), waist = new THREE.Vector3(); c.joints.chest.getWorldPosition(waist);
      const upper = full.clone(); upper.min.y = Math.max(full.min.y, waist.y - 0.1 * c.u * st.scale);
      const r = 1.6 * c.u * st.scale, px = st.pos[0], pz = st.pos[2], top = full.max.y, hh = head.max.y;
      const stable = { min: { x: px - r, y: 0, z: pz - r }, max: { x: px + r, y: hh, z: pz + r } };   // pose-independent envelope: root +/- arm span, feet to head top
      out[id] = { stable, full: o3(full), head: o3(head), upper: o3(upper), facing: [Math.sin(st.rotY), Math.cos(st.rotY)], feet: st.pos };
    }
    cache.set(f, out); return out;
  };
  return { at, chars };
}
