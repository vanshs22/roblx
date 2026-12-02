// Blocky character in metres. u = height_m / 5.2; legs 2u, torso 2u, head 1.2u. Root at the feet, character faces +z.
// "L" is the character's own left (at +x when it faces +z). Joint names: chest, neck, shoulderL/R, hipL/R. Sockets: handL/R.
import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { drawFace } from './face.js';

export function buildCharacter(spec) {
  const { height_m, palette: pal } = spec, u = height_m / 5.2;
  if (!(height_m > 0.3 && height_m < 30)) throw new Error(`height_m out of range: ${height_m}`);
  const root = new THREE.Group(), joints = {}, sockets = {}, bodyMeshes = [];
  const mat = c => new THREE.MeshPhysicalMaterial({ color: c, roughness: 0.45, clearcoat: 0.25, clearcoatRoughness: 0.5 });
  const box = (w, h, d, color, parent, x, y, z) => {
    const m = new THREE.Mesh(new RoundedBoxGeometry(w * u, h * u, d * u, 2, 0.035 * Math.min(w, h, d) * u), mat(color));
    m.position.set(x * u, y * u, z * u); m.castShadow = m.receiveShadow = true; parent.add(m); bodyMeshes.push(m); return m;
  };
  const pivot = (name, parent, x, y, z) => { const g = new THREE.Group(); g.position.set(x * u, y * u, z * u); parent.add(g); joints[name] = g; return g; };

  for (const [s, x] of [['L', 0.5], ['R', -0.5]]) { const h = pivot('hip' + s, root, x, 2, 0); box(0.95, 2, 1, pal.pants, h, 0, -1, 0); }
  const chest = pivot('chest', root, 0, 2, 0); box(2, 2, 1, pal.shirt, chest, 0, 1, 0);
  for (const [s, x] of [['L', 1.45], ['R', -1.45]]) {
    const sh = pivot('shoulder' + s, chest, x, 1.9, 0);
    box(0.9, 1.1, 1, pal.shirt, sh, 0, -0.55, 0); box(0.9, 0.9, 1, pal.skin, sh, 0, -1.45, 0);
    const hand = new THREE.Group(); hand.position.set(0, -1.9 * u, 0); sh.add(hand); sockets['hand' + s] = hand;
  }
  const neck = pivot('neck', chest, 0, 2, 0);
  box(1.2, 1.2, 1.2, pal.skin, neck, 0, 0.6, 0);
  const head = neck.children[0];
  if (pal.hair && spec.hair !== 'none') { box(1.3, 0.4, 1.3, pal.hair, neck, 0, 1.3, 0); box(1.3, 0.9, 0.3, pal.hair, neck, 0, 0.8, -0.5); }

  // face = transparent decal plane on the head's front (+z); canvas only exists in a browser
  let tex = null, ctx = null;
  if (typeof document !== 'undefined') { const cv = document.createElement('canvas'); cv.width = cv.height = 256; ctx = cv.getContext('2d'); tex = new THREE.CanvasTexture(cv); tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = 4; }
  const face = new THREE.Mesh(new THREE.PlaneGeometry(1.15 * u, 1.15 * u), new THREE.MeshStandardMaterial({ map: tex, transparent: true, roughness: 0.6, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2 }));
  face.position.set(0, 0, 0.6005 * u); head.add(face);

  const api = {
    id: spec.id, root, joints, sockets, head, height_m, u,
    topOfHead() { root.updateMatrixWorld(true); return new THREE.Box3().setFromObject(head).max.y; },   // world metres, current scale included
    bodyBox() { root.updateMatrixWorld(true); const b = new THREE.Box3(); bodyMeshes.forEach(m => b.union(new THREE.Box3().setFromObject(m))); return b; },
    apply(st) {
      root.position.set(...st.pos); root.rotation.y = st.rotY; root.scale.setScalar(st.scale);
      for (const n in joints) joints[n].rotation.set(...(st.joints[n] || [0, 0, 0]));
      joints.chest.scale.setScalar(st.breath ?? 1);
      if (ctx) { drawFace(ctx, st.face, pal.eye); tex.needsUpdate = true; }
    },
  };
  root.userData.character = api;
  return api;
}
