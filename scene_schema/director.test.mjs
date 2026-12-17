import test from 'node:test'; import assert from 'node:assert/strict';
import { directShot, directScene, project, facing } from './director.mjs';
const A = (who, x, y, yaw, vel) => ({ who, pos: [x, y, 0], yaw, ...(vel ? { vel } : {}) });
const loc = { bounds: { xmin: -2.7, xmax: 2.7, ymin: -40, ymax: 40 } };
const head = (a) => [a.pos[0], a.pos[1], 1.62];
test('close-up: subject head centred and large, camera in front of face', () => {
  const sh = { id: 'c', type: 'close', dur: 24, camera: { auto: true }, actors: [A('w', .8, 3, 90)] }; const cam = directShot(sh, loc);
  const q = project(cam, head(sh.actors[0])); assert.ok(Math.abs(q.x) < .2 && Math.abs(q.y) < .25, JSON.stringify(q));
  const f = facing(90); assert.ok((cam.pos[0] - .8) * f[0] + (cam.pos[1] - 3) * f[1] > 0, 'camera is behind the head');
});
test('ots: camera behind focus, looks at the other actor, both visible', () => {
  const sh = { id: 'o', type: 'ots', dur: 24, camera: { auto: true }, actors: [A('k', -.8, 3, -90), A('w', .8, 3, 90)] }; const cam = directShot(sh, loc);
  assert.ok(cam.pos[0] < -.8, 'behind kip'); const q = project(cam, head(sh.actors[1])); assert.ok(Math.abs(q.x) < .5);
});
test('wide: every actor head inside the frame; director reports none missing', () => {
  const sc = { locations: [{ id: 'l', ...loc }], shots: [{ id: 'w', location: 'l', type: 'wide', dur: 24, camera: { auto: true, from: [0, -1] }, actors: [A('a', -1, 0, 180), A('b', 1, 2, 180)] }] };
  assert.deepEqual(directScene(sc).warnings, []);
});
test('tracking shot follows the moving actor', () => {
  const sh = { id: 't', type: 'medium', dur: 48, camera: { auto: true, move: 'track' }, actors: [A('r', 0, -6, 0, [0, 4, 0])] }; const cam = directShot(sh, loc);
  assert.ok(cam.pos_end[1] - cam.pos[1] > 6.5, 'camera travels with the 8 m run');
});
test('collision clamps camera inside walls', () => {
  const sh = { id: 'c2', type: 'wide', dur: 24, camera: { auto: true, from: [1, 0] }, actors: [A('a', 0, 0, 0)] }; const cam = directShot(sh, loc);
  assert.ok(cam.pos[0] <= 2.7);
});
test('repeated shot type warns; missing actors / unknown type fail loudly', () => {
  const s = (id, t) => ({ id, location: 'l', type: t, dur: 24, camera: { auto: true }, actors: [A('a', 0, 0, 0)] });
  assert.match(directScene({ locations: [{ id: 'l' }], shots: [s('1', 'close'), s('2', 'close')] }).warnings.join(), /twice/);
  assert.throws(() => directShot({ id: 'x', type: 'close', dur: 1, camera: { auto: true }, actors: [] }, loc), /no actors/);
  assert.throws(() => directShot({ id: 'x', type: 'selfie', dur: 1, camera: { auto: true }, actors: [A('a', 0, 0, 0)] }, loc), /no framing/);
});
