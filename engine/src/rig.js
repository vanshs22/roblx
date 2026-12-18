// A character = the vendored classic Roblox-style avatar (textured outfit, hair, decal faces) driven by the timeline.
// Rigid limbs like the real thing. Units: metres. u = height_m / 5.16 is one stud in metres. Root at the feet, faces +z.
// "L" is the character's own left (at +x when it faces +z). Joint names: chest (waist), neck, shoulderL/R, hipL/R; pelvisY via apply().
// Rotation conventions (radians, Euler XYZ): shoulder.x < 0 swings the arm forward, shoulder.z > 0 swings the L arm outward
// (R arm: z < 0 is outward); hip.x < 0 swings the leg forward; neck.x > 0 nods down; chest.x > 0 leans forward.
import * as THREE from 'three';
import './classic/dom-shim.js';
import { setThree } from './classic/core.js';
import { Classic, BODIES } from './classic/classic.js';
import { attachHair } from './classic/rbxhair.js';
import { STUD_TOP, LEG, ARM } from './units.js';
setThree(THREE);
const V = () => new THREE.Vector3();

export function buildCharacter(spec) {
  const { height_m } = spec; if (!(height_m > 0.3 && height_m < 30)) throw new Error(`height_m out of range: ${height_m}`);
  const look = spec.look || {};
  const C = Classic({ name: spec.id, ...look, scale: 1 });
  C.root.updateMatrixWorld(true); const studs = new THREE.Box3().setFromObject(C.parts.head).max.y, u = height_m / studs;   // calibrate: head top is exactly height_m
  if (look.hairModel) attachHair(C, look.hairModel);
  const root = new THREE.Group(), inner = C.root; inner.scale.setScalar(u); root.add(inner);
  // blob shadows: a tight contact shadow under the feet and a long soft cast shadow thrown along the key-light direction (the sun shadow map is too dim at dusk and night to read)
  const shadows = []; if (typeof document !== 'undefined') {
    const cv = document.createElement('canvas'); cv.width = cv.height = 64; const g2 = cv.getContext('2d'), rg = g2.createRadialGradient(32, 32, 2, 32, 32, 32); rg.addColorStop(0, 'rgba(0,0,0,0.9)'); rg.addColorStop(0.55, 'rgba(0,0,0,0.5)'); rg.addColorStop(1, 'rgba(0,0,0,0)'); g2.fillStyle = rg; g2.fillRect(0, 0, 64, 64); const tx = new THREE.CanvasTexture(cv);
    for (const [r, sx, sz, off, op] of [[0.5, 1, 0.9, 0, 0.95], [0.5, 0.8, 3.2, 1, 0.75]]) { const m = new THREE.Mesh(new THREE.PlaneGeometry(2 * r * height_m, 2 * r * height_m), new THREE.MeshBasicMaterial({ map: tx, transparent: true, opacity: op, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2 })); m.rotation.x = -Math.PI / 2; m.scale.set(sx, sz, 1); m.position.y = 0.045; m.renderOrder = 1; m.userData = { off, noBounds: true }; shadows.push(m); } }
  for (const m of shadows) root.add(m);
  const { sh, hip, neck, body } = C.joints, BD = BODIES[look.body ?? 'normal'] ?? BODIES.normal, HUNCH = ((BD.hunch ?? 0) * Math.PI) / 180;
  const SX = sh.L.position.x, AWm = BD.aw, handL = new THREE.Group(), handR = new THREE.Group(), footL = C.parts.soleL, footR = C.parts.soleR;
  handL.position.set(0, -ARM, 0); sh.L.add(handL); handR.position.set(0, -ARM, 0); sh.R.add(handR);
  const joints = { chest: body, neck, shoulderL: sh.L, shoulderR: sh.R, hipL: hip.L, hipR: hip.R }, sockets = { handL, handR, footL, footR };
  const meshes = ['torso', 'legL', 'legR', 'armL', 'armR', 'head'].map(k => C.parts[k]);
  const world = (o, v = V()) => o.getWorldPosition(v);

  const setArm = (g, sgn, x, z) => { g.rotation.set(x, 0, z); g.position.x = sgn * (SX + 0.56 * AWm * Math.abs(Math.sin(z))); };   // an arm lifted sideways slides out so its corner clears the torso
  const aimArm = (side, target, w, fk) => {   // point the rigid arm at a world target, blended with its FK pose by w (3 passes: the shoulder pivot slides as the arm lifts)
    const g = side === 'L' ? sh.L : sh.R, s = side === 'L' ? 1 : -1; let x = fk[0], z = fk[2];
    for (let i = 0; i < 3; i++) {
      inner.updateMatrixWorld(true);
      const d = body.worldToLocal(new THREE.Vector3(...target)).sub(new THREE.Vector3(g.position.x, g.position.y, g.position.z)); if (d.length() < 1e-6) return; d.normalize();
      const tz = Math.asin(THREE.MathUtils.clamp(d.x * s, -1, 1)) * s, tx = Math.atan2(-d.z, -d.y);
      x = fk[0] + (tx - fk[0]) * w; z = fk[2] + (tz - fk[2]) * w; setArm(g, s, x, z);
    }
  };
  const aimLeg = (side, target, pelvisM) => {   // swing the rigid leg so the sole sits under the target (in the character's sagittal plane)
    const g = side === 'L' ? hip.L : hip.R; root.updateMatrixWorld(true);
    const loc = inner.worldToLocal(new THREE.Vector3(...target)), hp = g.position, dy = loc.y - hp.y, dz = loc.z - hp.z;
    g.rotation.set(-Math.atan2(dz, Math.max(0.2, -dy)), 0, 0);
  };

  const api = {
    id: spec.id, root, joints, sockets, head: C.parts.head, height_m, u, classic: C,
    topOfHead() { root.updateMatrixWorld(true); return new THREE.Box3().setFromObject(C.parts.head).max.y; },   // world metres, current scale included
    bodyBox() { root.updateMatrixWorld(true); const b = new THREE.Box3(); meshes.forEach(m => b.union(new THREE.Box3().setFromObject(m))); if (C.parts.rbxHair) b.union(new THREE.Box3().setFromObject(C.parts.rbxHair)); return b; },
    reach(name, target, w = 1) {   // aim a hand at a world point; returns the distance from the hand to the point
      const side = name.endsWith('L') ? 'L' : 'R'; aimArm(side, target, w, [0, 0, 0]); root.updateMatrixWorld(true); return world(sockets[name]).distanceTo(new THREE.Vector3(...target));
    },
    // state: {pos, rotY, scale, stretch, pelvisY (metres above the feet, root-local), joints, ik:{handL:{target,w}, footL:{target}}, faceName, blinkOn, mouth, breath}
    apply(st) {
      root.position.set(...st.pos); root.rotation.y = st.rotY; for (const m of shadows) { const k = m.userData.off * height_m * 0.55, a = -st.rotY; m.position.x = k * (0.55 * Math.cos(a) + 0.83 * Math.sin(a)) / (st.scale || 1); m.position.z = k * (-0.55 * Math.sin(a) + 0.83 * Math.cos(a)) / (st.scale || 1); m.rotation.z = Math.atan2(0.55, 0.83) - st.rotY; }
      const sc = st.scale, sq = st.stretch ?? 1; root.scale.set(sc / Math.sqrt(sq), sc * sq, sc / Math.sqrt(sq));
      const py = (st.pelvisY ?? LEG * u) / u; hip.L.position.y = hip.R.position.y = body.position.y = py;
      const J = st.joints || {}, r = n => J[n] || [0, 0, 0];
      setArm(sh.L, 1, r('shoulderL')[0], r('shoulderL')[2]); setArm(sh.R, -1, r('shoulderR')[0], r('shoulderR')[2]);
      hip.L.rotation.set(r('hipL')[0], 0, r('hipL')[2]); hip.R.rotation.set(r('hipR')[0], 0, r('hipR')[2]);
      neck.rotation.set(...r('neck')); body.rotation.set(r('chest')[0] + HUNCH, r('chest')[1], r('chest')[2]);
      root.updateMatrixWorld(true);
      const miss = {};
      for (const [n, k] of Object.entries(st.ik || {})) {
        if (n.startsWith('hand')) { const side = n.endsWith('L') ? 'L' : 'R'; aimArm(side, k.target, k.w ?? 1, r('shoulder' + side)); }
        else if (n.startsWith('foot')) aimLeg(n.endsWith('L') ? 'L' : 'R', k.target);
        root.updateMatrixWorld(true); miss[n] = world(sockets[n]).distanceTo(new THREE.Vector3(...k.target));
      }
      C.setFace(st.faceName || look.face || 'neutral'); C.blink(!!st.blinkOn); C.speak(st.mouth || null);
      return miss;
    },
  };
  root.userData.character = api;
  return api;
}
