// New real-world piece kinds build headless at real size (set_checklists.json dims), take a colour, and the car has exactly 4 wheels.
import assert from 'node:assert'; import fs from 'node:fs'; import * as THREE from 'three';
import { buildSet } from '../src/world.js';
const CK = JSON.parse(fs.readFileSync(new URL('../../skills/roblox-story-studio/data/set_checklists.json', import.meta.url))), D = CK.dims;
const build = p => { const s = buildSet({ pieces: [{ at: [0, 0], ...p }] }, {}); s.root.updateMatrixWorld(true); return s; };
const box = o => new THREE.Box3().setFromObject(o), size = o => box(o).getSize(new THREE.Vector3());
const inR = (v, [a, b], what) => assert.ok(v >= a - 1e-6 && v <= b + 1e-6, `${what} = ${v.toFixed(3)} not in [${a}, ${b}]`);
const named = (s, n) => { const out = []; s.root.traverse(o => o.isMesh && o.name === n && out.push(o)); return out; };
const sized = (kind, dk = kind, p = {}) => { const s = build({ kind, ...p }), v = size(s.root), d = D[dk];
  if (d.w) inR(v.x, d.w, kind + ' w'); if (d.d) inR(v.z, d.d, kind + ' d'); if (d.h) inR(v.y, d.h, kind + ' h'); assert.ok(box(s.root).min.y > -0.01, kind + ' sits on its origin, not below the floor');
  console.log(`PASS ${kind}: ${v.x.toFixed(2)} x ${v.z.toFixed(2)} x ${v.y.toFixed(2)} m`); return s; };
sized('car'); sized('stool'); sized('round_table'); sized('register'); sized('espresso_machine'); sized('pastry_case'); sized('cup'); sized('plant_pot'); sized('traffic_light');
sized('cafe_counter', 'counter'); sized('menu_board');
{ const s = sized('chair'), seat = box(named(s, 'seat')[0]).max.y; assert.ok(Math.abs(seat - D.chair.seat) <= 0.03, `chair seat ${seat}`); console.log('PASS chair seat', seat.toFixed(3)); }
{ const s = build({ kind: 'cafe_counter' }), top = box(named(s, 'top')[0]); inR(top.max.y, [1.0, 1.1], 'counter top'); const body = s.colliders[0]; assert.ok(top.max.z - (body.z1) >= 0.15, 'counter top overhangs the front'); console.log('PASS counter top', top.max.y.toFixed(3)); }
{ const s = build({ kind: 'pendant_lamp' }), rim = box(named(s, 'shade')[0]).min.y; inR(rim, D.pendant_lamp.hang_h, 'pendant hang'); assert.strictEqual(s.ctx.lamps.length, 1, 'lit pendant adds a light');
  assert.strictEqual(build({ kind: 'pendant_lamp', lit: false }).ctx.lamps.length, 0, 'lit:false adds none'); console.log('PASS pendant_lamp hangs at', rim.toFixed(2)); }
{ const s = build({ kind: 'door' }), v = size(named(s, 'slab')[0]); inR(v.x, D.door.w, 'door w'); inR(v.y, D.door.h, 'door h'); assert.strictEqual(named(s, 'mat').length, 1, 'door has a mat'); console.log('PASS door'); }
{ const w = named(build({ kind: 'car' }), 'wheel'); assert.strictEqual(w.filter(m => m.geometry.type === 'CylinderGeometry').length, D.car.wheels, `car has ${w.length} wheels, want ${D.car.wheels}`);
  for (const m of w) { const b = box(m); assert.ok(Math.abs(b.min.y) < 0.01 && Math.abs(b.max.y - b.min.y - D.car.wheel_d) < 0.02, 'wheel touches the ground at 0.65 m'); } console.log('PASS car: 4 wheels on the ground'); }
for (const kind of ['chair', 'stool', 'round_table', 'cafe_counter', 'register', 'espresso_machine', 'pastry_case', 'menu_board', 'cup', 'plant_pot', 'pendant_lamp', 'door', 'car', 'traffic_light']) {
  let hit = false; build({ kind, color: 0x123456 }).root.traverse(o => { if (o.isMesh && o.material.color?.getHex() === 0x123456) hit = true; }); assert.ok(hit, kind + ' takes p.color'); }
console.log('PASS colour option on every new kind'); console.log('props_new ok');
