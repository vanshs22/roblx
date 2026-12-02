// Analytic two-bone IK in the parent's local space. Arm/leg hangs along -y at rest; the mid joint (elbow/knee) bends about the
// upper bone's local x axis. `pole` is the direction the mid joint should point. Returns quaternions {root, mid, reachable}.
import * as THREE from 'three';
export function solveTwoBone(t, L1, L2, pole) {
  const raw = t.length(), d = Math.min(Math.max(raw, Math.abs(L1 - L2) + 1e-4), L1 + L2 - 1e-4);
  const tHat = raw > 1e-9 ? t.clone().divideScalar(raw) : new THREE.Vector3(0, -1, 0);
  let p = pole.clone().addScaledVector(tHat, -pole.dot(tHat)); if (p.lengthSq() < 1e-8) p = new THREE.Vector3(1, 0, 0).addScaledVector(tHat, -tHat.x);
  p.normalize();
  const alpha = Math.acos(THREE.MathUtils.clamp((L1 * L1 + d * d - L2 * L2) / (2 * L1 * d), -1, 1));
  const a = tHat.clone().multiplyScalar(Math.cos(alpha)).addScaledVector(p, Math.sin(alpha)).normalize();   // upper bone direction
  const b = tHat.clone().multiplyScalar(d).addScaledVector(a, -L1).divideScalar(L2).normalize();             // lower bone direction
  const x = new THREE.Vector3().crossVectors(tHat, p).normalize(), y = a.clone().negate(), z = new THREE.Vector3().crossVectors(x, y);
  const root = new THREE.Quaternion().setFromRotationMatrix(new THREE.Matrix4().makeBasis(x, y, z));
  const theta = Math.atan2(-b.dot(z), -b.dot(y));   // lower bone in the upper bone's frame is (0,-cos,-sin)
  const mid = new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(1, 0, 0), theta);
  return { root, mid, reachable: raw <= L1 + L2 - 1e-4 };
}
