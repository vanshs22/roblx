// C10 motion critic: a clean timeline (a real planned walk, a reach to a point at arm's length) passes; each fixture breaks one rule and must make it fire.
// Timelines are built with the compiler's own animation helpers (planWalk, armReach), and C10 reads them through the real rig FK.
import assert from 'node:assert'; import * as THREE from 'three'; import { c10 } from '../critics/c10_motion.mjs'; import { planWalk, armReach, armRelease } from '../src/anim.js'; import { buildCharacter } from '../src/rig.js'; import { studM } from '../src/units.js';
const spec = { height_m: 1.4 }, u = studM(1.4);
// a point the right hand touches exactly with the arm held straight forward at x=-pi/2 (the rigid arm's reach), character at the origin facing +z
const grip = (() => { const c = buildCharacter({ ...spec, id: 'x' }); c.apply({ pos: [0, 0, 0], rotY: 0, scale: 1, joints: { shoulderR: [-Math.PI / 2, 0, 0] } }); return c.sockets.handR.getWorldPosition(new THREE.Vector3()).toArray(); })();
const clean = () => { const tracks = {}, w = planWalk({ id: 'a', from: [0, -5], to: [0, 0], t0: 0.2, u });
  const t = w.t1 + 0.3; armReach(tracks, 'a', 'R', grip, t); armRelease(tracks, 'a', 'R', t + 1.2);
  return { fps: 30, duration: t + 2, characters: { a: spec }, walks: [w], tracks, contacts: [{ kind: 'grip', who: 'a', t: t + 0.6, point: grip, hand: 'handR' }] }; };
const fires = (rule, tl) => { const r = c10(tl); assert.ok(r.warns.some(w => w.rule === rule), `${rule} fixture did not fire: ${JSON.stringify(r.warns)}`); console.log(`PASS ${rule}: fixture fires:`, r.warns.filter(w => w.rule === rule)[0].msg); return r; };
{ const r = c10(clean()); assert.deepStrictEqual(r.warns, [], 'clean timeline must give no C10 warning: ' + JSON.stringify(r.warns)); assert.ok(r.ok); console.log('PASS clean: no C10 findings', JSON.stringify(r.metrics)); }
// FOOT_SLIDE: a standing character dragged 1 m in 0.5 s by its position track, no walk
{ const tl = { fps: 30, duration: 2, characters: { a: spec }, walks: [], tracks: { 'a.pos': [{ t: 0.5, v: [0, 0, 0] }, { t: 1, v: [1, 0, 0] }] } }; const r = fires('FOOT_SLIDE', tl); assert.ok(r.metrics.slide.a.worst.cm > 2, 'worst slide per character in metrics'); }
// GAIT_PACE: a 20 m walk in under a second
{ const tl = clean(); tl.walks = [planWalk({ id: 'a', from: [0, -20], to: [0, 0], t0: 0.2, u, speed: 30 })]; assert.ok(tl.walks[0].t1 - tl.walks[0].t0 < 1); fires('GAIT_PACE', tl); }
// CONTACT: the grip point is 1.5 m away (the rigid arm points at it but cannot touch it)
{ const tl = clean(), far = [grip[0], grip[1], grip[2] + 1.5]; tl.tracks['a.ikworld.handR'][0].v = far; tl.contacts[0].point = far; fires('CONTACT', tl); }
// CONTACT: the hand snaps onto the point in one frame (IK weight stepped 0 -> 1)
{ const tl = clean(), k = tl.tracks['a.ikwt.handR']; k[1].t = k[0].t + 1 / 60; const r = fires('CONTACT', tl); assert.ok(r.warns.some(w => w.reach_s !== undefined), 'the teleport finding is the reach-time one'); }
// strict turns findings into errors
{ const tl = clean(); tl.walks[0] = planWalk({ id: 'a', from: [0, -20], to: [0, 0], t0: 0.2, u, speed: 30 }); assert.ok(!c10(tl, {}, { strict: true }).ok, 'strict makes C10 fail'); }
// an old story: no walks, no contacts, an unplaced character
{ const r = c10({ fps: 30, duration: 1, characters: { a: spec }, tracks: { 'a.pos': [{ t: -1, v: [-5000, 0, -5000] }] } }); assert.ok(r.ok && !r.warns.length && r.metrics.skipped.length === 2, JSON.stringify(r)); console.log('PASS tolerant:', r.metrics.skipped.join(' | ')); }
console.log('c10 ok');
