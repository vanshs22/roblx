// Blocky character in metres. u = height_m / 5.2; legs 2u (thigh 1u + shin 1u), torso 2u, head 1.2u. Root at the feet, faces +z.
// "L" is the character's own left (at +x when it faces +z). Joints: pelvis(position only), chest, neck, shoulderL/R, elbowL/R,
// hipL/R, kneeL/R. Sockets (Groups at the bottom of the limb): handL/R, footL/R. Rotations are Euler XYZ radians.
// Rotation conventions: shoulder.x < 0 swings the arm forward (+z), shoulder.z > 0 swings the L arm outward/up;
// elbow.x < 0 bends the forearm forward; knee.x > 0 bends the shin backward; hip.x < 0 lifts the leg forward.
import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { drawFace } from './face.js';
import { solveTwoBone } from './ik.js';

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
  const socket = (name, parent, y) => { const g = new THREE.Group(); g.position.set(0, y * u, 0); parent.add(g); sockets[name] = g; };

  const pelvis = pivot('pelvis', root, 0, 2, 0);
  for (const [s, x] of [['L', 0.5], ['R', -0.5]]) {
    const hip = pivot('hip' + s, pelvis, x, 0, 0); box(0.95, 1, 1, pal.pants, hip, 0, -0.5, 0);
    const knee = pivot('knee' + s, hip, 0, -1, 0); box(0.95, 1, 1, pal.pants, knee, 0, -0.5, 0); socket('foot' + s, knee, -1);
  }
  const chest = pivot('chest', pelvis, 0, 0, 0), torso = box(2, 2, 1, pal.shirt, chest, 0, 1, 0);
  for (const [s, x] of [['L', 1.45], ['R', -1.45]]) {
    const sh = pivot('shoulder' + s, chest, x, 1.9, 0); box(0.9, 1, 1, pal.shirt, sh, 0, -0.5, 0);
    const el = pivot('elbow' + s, sh, 0, -1, 0); box(0.9, 1, 1, pal.skin, el, 0, -0.5, 0); socket('hand' + s, el, -1);
  }
  const neck = pivot('neck', chest, 0, 2, 0);
  const head = box(1.2, 1.2, 1.2, pal.skin, neck, 0, 0.6, 0);
  if (pal.hair && spec.hair !== 'none') { box(1.3, 0.4, 1.3, pal.hair, neck, 0, 1.3, 0); box(1.3, 0.9, 0.3, pal.hair, neck, 0, 0.8, -0.5); }

  // face = transparent decal plane on the head's front (+z); the canvas exists only in a browser
  let tex = null, ctx = null;
  if (typeof document !== 'undefined') { const cv = document.createElement('canvas'); cv.width = cv.height = 256; ctx = cv.getContext('2d'); tex = new THREE.CanvasTexture(cv); tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = 4; }
  const face = new THREE.Mesh(new THREE.PlaneGeometry(1.15 * u, 1.15 * u), new THREE.MeshStandardMaterial({ map: tex, transparent: true, roughness: 0.6, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2 }));
  face.position.set(0, 0, 0.6005 * u); head.add(face);

  const wp = o => o.getWorldPosition(new THREE.Vector3());
  const limbs = {   // [root joint, mid joint, end socket, parent group, pole in parent space]
    handL: ['shoulderL', 'elbowL', chest, [0.3, -0.2, -1]], handR: ['shoulderR', 'elbowR', chest, [-0.3, -0.2, -1]],
    footL: ['hipL', 'kneeL', pelvis, [0, 0, 1]], footR: ['hipR', 'kneeR', pelvis, [0, 0, 1]],
  };
  const api = {
    id: spec.id, root, joints, sockets, head, height_m, u,
    topOfHead() { root.updateMatrixWorld(true); return new THREE.Box3().setFromObject(head).max.y; },   // world metres
    bodyBox() { root.updateMatrixWorld(true); const b = new THREE.Box3(); bodyMeshes.forEach(m => b.union(new THREE.Box3().setFromObject(m))); return b; },
    // Reach `target` (world metres) with a socket. Blends from the FK pose by w. Returns the miss distance in metres.
    reach(name, target, w = 1, poleOverride = null, local = false) {
      const [j1, j2, par, pole] = limbs[name], a = joints[j1], b = joints[j2];
      root.updateMatrixWorld(true);
      const tw = local ? root.localToWorld(new THREE.Vector3(...target).multiplyScalar(u)) : new THREE.Vector3(...target);
      const t = par.worldToLocal(tw.clone()).sub(a.position);
      const s = solveTwoBone(t, u, u, new THREE.Vector3(...(poleOverride || pole)));
      const qa = a.quaternion.clone().slerp(s.root, w), qb = b.quaternion.clone().slerp(s.mid, w);
      a.quaternion.copy(qa); b.quaternion.copy(qb); root.updateMatrixWorld(true);
      return wp(sockets[name]).distanceTo(tw);
    },
    // state: {pos, rotY, scale (number) , stretch, pelvisY (hip height, root-local metres), joints, ik:{handL:{target,w}}, face, breath}
    apply(st) {
      root.position.set(...st.pos); root.rotation.y = st.rotY;
      const sc = st.scale, sq = st.stretch ?? 1; root.scale.set(sc / Math.sqrt(sq), sc * sq, sc / Math.sqrt(sq));
      pelvis.position.y = st.pelvisY ?? 2 * u;
      for (const n in joints) if (n !== 'pelvis') joints[n].rotation.set(...(st.joints[n] || [0, 0, 0]));
      torso.scale.setScalar(st.breath ?? 1);   // breathing scales the torso mesh only, never a joint (IK needs unit-scale joints)
      root.updateMatrixWorld(true);
      const miss = {};
      for (const [n, k] of Object.entries(st.ik || {})) miss[n] = api.reach(n, k.target, k.w ?? 1, k.pole, k.local);
      if (ctx) { drawFace(ctx, st.face, pal.eye); tex.needsUpdate = true; }
      return miss;
    },
  };
  root.userData.character = api;
  return api;
}
