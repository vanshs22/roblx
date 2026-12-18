// Engine gaps: hand props are their own shapes (never a fallback crown), the car has a hinged driver door that opens, a traffic light changes state over time.
import assert from 'node:assert'; import * as THREE from 'three';
import { buildSet, makeProp, applyDoors, applySignals, signalState, CAR_DOOR } from '../src/world.js';
import { doorAngle } from '../src/timeline.js';
const isCrown = g => { let cone = false; g.traverse(o => { if (o.isMesh && o.geometry.type === 'ConeGeometry') cone = true; }); return cone; };
assert.ok(isCrown(makeProp('crown', 0.5)), 'the crown check sees a crown');
for (const id of ['lunchbox', 'book', 'cup', 'sandwich', 'wrapper', 'mystery_thing']) { const g = makeProp(id); assert.ok(!isCrown(g), `${id} is not a crown`); assert.strictEqual(g.name, id === 'mystery_thing' ? 'box' : id, `${id} mesh name`); }
{ const v = new THREE.Box3().setFromObject(makeProp('lunchbox')).getSize(new THREE.Vector3()); assert.ok(Math.abs(v.x - 0.28) < 0.03 && v.y > 0.18 && v.y < 0.26 && Math.abs(v.z - 0.1) < 0.02, `lunchbox ${v.toArray()}`); }
console.log('PASS hand props are not crowns');

// car door: closed at t=0, >= 60 deg after an opendoor event (tl.doors entry as compile writes it with the car defaults)
{ const s = buildSet({ pieces: [{ kind: 'car', at: [0, 0] }] }, {}), P = s.points.car_door; assert.ok(P && s.doors.car_door, 'car registers car_door'); assert.strictEqual(P.kind, 'car_door');
  let slab; s.root.traverse(o => { if (o.name === 'car_door') slab = o; }); assert.ok(slab, 'car door mesh');
  const tl = { doors: [{ id: 'car_door', t0: 1, t1: 1 + CAR_DOOR.dur, to: CAR_DOOR.to }] }, ang = t => { applyDoors(s, id => doorAngle(tl, id, t)); return -s.doors.car_door.group.rotation.y * 180 / Math.PI; };
  assert.strictEqual(ang(0), 0, 'closed at t=0'); assert.ok(ang(2) >= 60, `open angle ${ang(2)}`);
  s.root.updateMatrixWorld(true); const z = new THREE.Box3().setFromObject(slab).min.z; assert.ok(z < -1.5, `door swings outward (-z), min z ${z}`);
  console.log('PASS car door opens', ang(2).toFixed(1), 'deg'); }

// traffic light: lamp colour before/after a state change differs; no states = fixed
{ const p = { kind: 'traffic_light', at: [0, 0], states: [{ t: 0, state: 'red' }, { t: 3, state: 'green' }] }, s = buildSet({ pieces: [p] }, {}), lamp = n => { let m; s.root.traverse(o => { if (o.name === 'lamp_' + n) m = o; }); return m.material; };
  applySignals(s, 1); const r1 = lamp('red').emissiveIntensity, g1 = lamp('green').color.getHex();
  applySignals(s, 4); const r2 = lamp('red').emissiveIntensity, g2 = lamp('green').color.getHex();
  assert.ok(r1 > 0 && r2 === 0 && g1 !== g2, `red ${r1}->${r2}, green ${g1}->${g2}`);
  assert.strictEqual(signalState(p, 2.99), 'red'); assert.strictEqual(signalState(p, 3), 'green'); assert.strictEqual(signalState({ state: 'amber' }, 9), 'amber');
  console.log('PASS traffic light changes red -> green at 3 s'); }
console.log('props_gaps ok');
