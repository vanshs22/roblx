import assert from 'node:assert'; import { compileCameras } from '../src/compile_camera.js'; import { c3 } from '../critics/c3_storyboard.mjs'; import { grow, planWalk, faceTo } from '../src/anim.js';
const lk = c => ({ top: { kind: 'tee', color: c }, hair: { style: 'swept', color: '#3a2620' } });
const cast = { a: { height_m: 1.75, look: lk('#3a6ea5') }, b: { height_m: 1.3, look: lk('#d0453a') }, c: { height_m: 1.8, look: lk('#2e9c6a') }, baker: { height_m: 2.74, look: lk('#f4f4f4') } };
const mk = (chars, shots, extra = {}) => ({ fps: 30, duration: 10, characters: Object.fromEntries(chars.map(k => [k, cast[k]])), tracks: {}, walks: [], speech: [], shots, ...extra });
const set = { lanes: [{ box: [-40, -5, 40, 60], y: [0.3, 40] }], colliders: [] };
const show = r => r.errors.slice(0, 4).map(e => `${e.shot}@${e.frame} ${e.rule}: ${e.msg}`).join('\n');

// golden 1: three people in a wide, all whole in every frame, zero roll
{
  const tl = mk(['a', 'b', 'c'], [{ id: 's1', f0: 0, f1: 89, intent: { subjects: ['a', 'b', 'c'], size: 'wide', angle: 'eye', move: { kind: 'pull', amount: 0.06 } } }]);
  tl.tracks['a.pos'] = [{ t: 0, v: [-1.8, 0, 0] }]; tl.tracks['b.pos'] = [{ t: 0, v: [0.2, 0, 0.5] }]; tl.tracks['c.pos'] = [{ t: 0, v: [2.2, 0, -0.3] }];
  const r = compileCameras(tl, set); assert.ok(r[0].ok, JSON.stringify(r[0])); const c = c3(tl, set); assert.ok(c.ok, show(c)); console.log('wide x3 ok,', c.frames, 'frames checked');
}
// golden 2: growth to 12 m, camera keeps the whole body inside the frame every frame
{
  const tl = mk(['a'], [{ id: 'g', f0: 0, f1: 149, intent: { subjects: ['a'], size: 'full', angle: 'low', move: { kind: 'grow' } } }]);
  grow(tl.tracks, 'a', 12 / 1.75, 0.5, 0.9);
  const r = compileCameras(tl, set); assert.ok(r[0].ok, JSON.stringify(r[0])); const c = c3(tl, set); assert.ok(c.ok, show(c)); console.log('growth ok');
}
// golden 3: a walker crossing 6 m stays whole
{
  const tl = mk(['a'], [{ id: 'w', f0: 0, f1: 119, intent: { subjects: ['a'], size: 'full', angle: 'eye', profile: true, move: { kind: 'follow' } } }]); tl.walks.push(planWalk({ id: 'w' && 'a', from: [-3, 0], to: [3, 0], t0: 0.2, u: 1.75 / 5.2 }));
  const r = compileCameras(tl, set); assert.ok(r[0].ok, JSON.stringify(r[0])); const c = c3(tl, set); assert.ok(c.ok, show(c)); console.log('walk ok');
}
// golden 4: baker 2.74 m beside an adult in one full shot, then a face close-up of the baker
{
  const tl = mk(['a', 'baker'], [{ id: 'two', f0: 0, f1: 59, intent: { subjects: ['a', 'baker'], size: 'full', angle: 'low' } }, { id: 'face', f0: 60, f1: 104, intent: { subjects: ['baker'], size: 'face', crop: true, angle: 'eye', foreground: [] } }]);
  tl.tracks['a.pos'] = [{ t: 0, v: [-1, 0, 0] }]; tl.tracks['baker.pos'] = [{ t: 0, v: [1, 0, 0] }];
  const r = compileCameras(tl, set); assert.ok(r.every(x => x.ok), JSON.stringify(r)); const c = c3(tl, set); assert.ok(c.ok, show(c)); console.log('baker+face ok');
}
// a deliberately bad plan is caught with the right message (camera hand-written, not solved)
{
  const tl = mk(['a', 'b'], [{ id: 'bad', f0: 0, f1: 29, intent: { subjects: ['a'], size: 'full', angle: 'eye' } }]); tl.tracks['a.pos'] = [{ t: 0, v: [0, 0, 0] }]; tl.tracks['b.pos'] = [{ t: 0, v: [1.6, 0, 0] }];
  tl.tracks['cam.pos'] = [{ t: 0, v: [0.9, 1.4, 6] }]; tl.tracks['cam.target'] = [{ t: 0, v: [0.9, 1, 0] }]; tl.tracks['cam.fov'] = [{ t: 0, v: 38 }];
  let r = c3(tl, set); assert.ok(!r.ok); assert.ok(r.errors.some(e => e.rule === 'partly_in_frame' || e.rule === 'subject_cut'), show(r));
  tl.tracks['cam.target'][0].v = [0.9, 1, 0]; tl.tracks['cam.pos'][0].v = [0.9, 1.4, 1.2]; r = c3(tl, set); assert.ok(r.errors.some(e => e.rule === 'subject_cut'), 'too close: ' + show(r));
  // roll cannot be expressed; a pitch snap and a zoom snap are caught
  tl.tracks['cam.pos'] = [{ t: 0, v: [0, 1.4, 6], e: 'linear' }, { t: 1 / 30, v: [0, 6, 6], e: 'linear' }]; tl.tracks['cam.target'] = [{ t: 0, v: [0, 1, 0] }]; tl.tracks['cam.fov'] = [{ t: 0, v: 30, e: 'linear' }, { t: 1 / 30, v: 60 }];
  r = c3(tl, set); assert.ok(r.errors.some(e => e.rule === 'zoom_snap') && r.errors.some(e => e.rule === 'pitch_speed'), show(r)); console.log('bad plan caught:', [...new Set(r.errors.map(e => e.rule))].join(', '));
}
// face angle: a subject facing away is caught unless back:true
{
  const tl = mk(['a'], [{ id: 'x', f0: 0, f1: 20, intent: { subjects: ['a'], size: 'full', angle: 'eye', back: true } }]); tl.tracks['a.rotY'] = [{ t: 0, v: Math.PI }];
  const r1 = compileCameras(tl, set); assert.ok(r1[0].ok && c3(tl, set).ok);
  tl.shots[0].intent.back = false; const r2 = compileCameras(tl, set); assert.ok(r2[0].ok); const cam = tl.tracks['cam.pos'][0].v; assert.ok(cam[2] < -1, 'camera moved behind to see his face: ' + cam);
}
console.log('p4 ok');
