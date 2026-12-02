// Builds the P4 visual fixture: park, baker + adult + child, solved cameras for 5 shots. Usage: node mk_p4.mjs <out.json>
import fs from 'node:fs'; import { compileCameras } from '../../src/compile_camera.js'; import { c3 } from '../../critics/c3_storyboard.mjs'; import { grow, faceTo, planWalk } from '../../src/anim.js';
const pal = (shirt, hair) => ({ skin: '#f1c27d', shirt, pants: '#334455', hair, eye: '#2b1d14' });
const tl = { fps: 30, duration: 8, world: { set: 'park', mood: 'day', landmarks: { statue: { height_m: 12.19 } } },
  characters: { adult: { height_m: 1.75, palette: pal('#3a6ea5', '#4a2f1b') }, baker: { height_m: 2.74, palette: pal('#f4f4f4', '#222222') }, kid: { height_m: 1.25, palette: pal('#d0453a', '#7a3b1a') } },
  tracks: {}, walks: [], speech: [], shots: [
    { id: 'wide3', f0: 0, f1: 59, intent: { subjects: ['adult', 'baker', 'kid'], size: 'wide', angle: 'eye', move: { kind: 'pull', amount: 0.06 } } },
    { id: 'height', f0: 60, f1: 104, intent: { subjects: ['adult', 'baker'], size: 'full', angle: 'low' } },
    { id: 'face', f0: 105, f1: 149, intent: { subjects: ['baker'], size: 'face', angle: 'eye', move: { kind: 'push', amount: 0.08 } } },
    { id: 'grow', f0: 150, f1: 239, intent: { subjects: ['kid'], size: 'full', angle: 'low', move: { kind: 'grow' } } },
  ] };
const T = tl.tracks; T['adult.pos'] = [{ t: 0, v: [-1.6, 0, 6] }]; T['baker.pos'] = [{ t: 0, v: [0.3, 0, 6.2] }]; T['kid.pos'] = [{ t: 0, v: [4.6, 0, 5.2] }];
T['adult.rotY'] = [{ t: 0, v: 0.25 }]; T['baker.rotY'] = [{ t: 0, v: -0.15 }]; T['kid.rotY'] = [{ t: 0, v: -0.4 }];
T['kid.pos'].push({ t: 5, v: [4.6, 0, 5.2] });
faceTo(T, 'adult', 'happy', 0); faceTo(T, 'baker', 'proud', 0); faceTo(T, 'kid', 'worried', 0); faceTo(T, 'kid', 'shock', 5.2);
grow(T, 'kid', 12 / 1.25, 5.3, 2.2);
const set = JSON.parse(fs.readFileSync(new URL('../../sets/park.json', import.meta.url)));
import * as THREE from 'three'; import { buildSet } from '../../src/world.js';
const fake = Object.fromEntries(['tex_grass', 'tex_asphalt', 'tex_concrete', 'tex_cobble', 'tex_wood'].map(k => [k, new THREE.Texture()])), colliders = buildSet(set, fake).colliders;
const lanes = set.lanes.concat([{ name: 'plaza', box: [-30, -2, 30, 40], y: [0.3, 40] }]), res = compileCameras(tl, { lanes, colliders });
console.log(res.map(r => `${r.id}: ${r.ok ? 'ok ' + (r.notes || []).join(';') : 'FAIL ' + r.failed?.join(' // ')}`).join('\n'));
const rep = c3(tl, { lanes: [], colliders }); console.log('C3', rep.ok, rep.errors.slice(0, 3));
fs.writeFileSync(process.argv[2], JSON.stringify(tl));
