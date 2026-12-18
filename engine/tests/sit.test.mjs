// D3 sit: a 'sit' stance with on:<seat> puts the seated contact (the underside of the level, rigid thighs) on the seat top, centres the hips on the seat,
// lets the feet dangle above the floor, and a later stand restores the standing height and the spot they sat down from. Story: proof-lantern beat 5 (Ottie on the crate).
import assert from 'node:assert'; import fs from 'node:fs'; import path from 'node:path'; import * as THREE from 'three';
import { compile, loadSets } from '../src/compile.js'; import { sampleCharacter } from '../src/timeline.js'; import { buildCharacter } from '../src/rig.js';
const root = new URL('..', import.meta.url).pathname, dir = path.join(root, '../skills/roblox-story-studio/examples/proof-lantern/');
const rd = f => JSON.parse(fs.readFileSync(dir + f)), defs = {}; for (const f of fs.readdirSync(path.join(root, 'sets'))) defs[f.replace('.json', '')] = JSON.parse(fs.readFileSync(path.join(root, 'sets', f)));
const scene = rd('scene.json'), bible = rd('bible.json'), beats = rd('beats.json'), timing = rd('voice/timing.json'), ws = loadSets(defs, scene.worlds);
bible.cast.ottie.look = { ...bible.cast.ottie.look, body: 'boy' };   // the outfit's body (resolved in the browser), so compile and rig agree on the thigh
const b5 = scene.beats.find(b => b.beat === 5); b5.do.push({ act: 'stance', who: 'ottie', pose: 'stand', at: 't:3' });
const tl = compile({ bible, beats, scene, timing }, ws), t0 = tl.beats[5].t0, seat = bible.props.crate.seat, col = ws.room.colliders.find(c => c.id === 'crate');
const c = buildCharacter({ id: 'ottie', ...tl.characters.ottie }); new THREE.Scene().add(c.root);
const box = m => new THREE.Box3().setFromObject(m), wp = o => o.getWorldPosition(new THREE.Vector3());
// seated, 1 s into the beat
c.apply(sampleCharacter(tl, 'ottie', t0 + 1, { idle: false }));
const under = Math.min(box(c.classic.parts.legL).min.y, box(c.classic.parts.legR).min.y), hip = wp(c.joints.hipL).add(wp(c.joints.hipR)).multiplyScalar(0.5);
assert.ok(Math.abs(under - seat) <= 0.02, `seated contact ${under.toFixed(3)} m vs seat top ${seat} m`);
assert.ok(Math.abs(hip.x - (col.x0 + col.x1) / 2) < 0.02 && Math.abs(hip.z - (col.z0 + col.z1) / 2) < 0.02, `hips not over the seat centre: ${hip.x.toFixed(2)}, ${hip.z.toFixed(2)}`);
for (const s of ['L', 'R']) {
  const d = wp(c.sockets['foot' + s]).sub(wp(c.joints['hip' + s])).normalize(), ang = Math.asin(d.y);
  assert.ok(Math.abs(ang) < 0.15, `thigh ${s} ${ang.toFixed(3)} rad from level`);
  const foot = box(c.classic.parts['leg' + s]).min.y; assert.ok(foot > 0.05, `foot ${s} at ${foot.toFixed(3)} m: should dangle above the floor`);
}
// stood up again: feet on the floor, back on the spot they sat down from
const pl = b5.place.ottie.at, o = scene.worlds.room.origin, st = sampleCharacter(tl, 'ottie', t0 + 4, { idle: false }); c.apply(st);
const low = c.bodyBox().min.y; assert.ok(Math.abs(low) < 0.03, `standing lowest point ${low.toFixed(3)} m`);
assert.ok(Math.hypot(st.pos[0] - (pl[0] + o[0]), st.pos[2] - (pl[1] + o[2])) < 1e-6, `stood up at ${st.pos} not the place ${pl}`);
console.log(`sit ok: contact ${under.toFixed(3)} m on a ${seat} m seat, hips ${hip.y.toFixed(3)} m, stands at ${low.toFixed(3)} m`);
