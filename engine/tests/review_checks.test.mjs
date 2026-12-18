// C4 continuity checks (tools/review_checks.mjs): each pure rule against synthetic numbers; a clean case stays silent, a broken one fires.
import assert from 'node:assert'; import { framesOf, cutPairs, pixelStats, clipIssue, faceLightIssue, lightEvents, lightJumps, colorDrift, bandFor } from '../tools/review_checks.mjs';
const look = { clip: { frame_max: 0.04, subject_max: 0.12 }, face_light: { min_L: 30, interior_ratio: 0.5 } };

{ // cut pairs: one per cut, last preview frame of A beside first of B, each shot's own words
  const shots = [{ id: 'a', f0: 0, f1: 29 }, { id: 'b', f0: 30, f1: 59 }, { id: 'c', f0: 60, f1: 89 }], hud = [{ kind: 'caption', t0: 0.1, t1: 0.9, text: 'hello' }, { kind: 'caption', t0: 1.1, t1: 1.5, text: 'there' }, { kind: 'flash', t0: 0, t1: 3 }];
  assert.deepStrictEqual(framesOf(shots[0]), [3, 15, 26]);
  assert.deepStrictEqual(cutPairs(shots, 30, hud), [{ a: 'a', b: 'b', fa: 26, fb: 33, wa: 'hello', wb: 'there' }, { a: 'b', b: 'c', fa: 56, fb: 63, wa: 'there', wb: '' }]);
  console.log('PASS cutPairs: end of A beside start of B, words per shot');
}
{ // CLIP: share of near-white pixels in the frame and in a character's own pixels
  const w = 10, h = 10, rgb = Buffer.alloc(w * h * 3, 60), labels = new Uint8Array(w * h);
  for (let i = 0; i < 20; i++) labels[i] = 1;                       // character 'a' owns the first 20 pixels
  for (const i of [0, 1, 2]) rgb.fill(250, i * 3, i * 3 + 3);       // 3 of them blown
  const st = pixelStats(rgb, labels, w, h, ['a'], {}, 245);
  assert.strictEqual(st.clip, 0.03); assert.deepStrictEqual([st.chars.a.px, st.chars.a.hot], [20, 3]);
  assert.strictEqual(clipIssue(0.03, 0.1, look.clip), null, 'under both limits is silent');
  assert.match(clipIssue(0.05, 0, look.clip), /of the frame is blown/);
  assert.match(clipIssue(0.03, 3 / 20, look.clip), /of the subject is blown/);
  console.log('PASS CLIP: frame share and subject share');
}
{ // FACE_LIGHT: a dark face, and a face darker than half its lit room (interior only)
  assert.match(faceLightIssue(25, 30, false, look.face_light), /does not read/);
  assert.match(faceLightIssue(32, 70, true, look.face_light), /darker than the room/);
  assert.strictEqual(faceLightIssue(32, 70, false, look.face_light), null, 'the ratio only holds indoors');
  console.log('PASS FACE_LIGHT');
}
{ // LIGHT_JUMP: same world, |dL| > 18, no lamp event or flash from the first shot's start to the second's end
  const shots = [{ id: 's1', world: 'room', t0: 0, t1: 2, L: 30 }, { id: 's2', world: 'room', t0: 2, t1: 4, L: 55 }, { id: 's3', world: 'street', t0: 4, t1: 6, L: 80 }];
  assert.deepStrictEqual(lightJumps(shots, [], 18), [{ a: 's1', b: 's2', dL: 25 }], 'a world change is not a jump');
  assert.deepStrictEqual(lightJumps(shots, lightEvents({ lamps: [{ i: 'all', t0: 2.03, t1: 2.4, to: 1 }] }), 18), [], 'a lamp that comes on just inside the second shot explains it');
  assert.deepStrictEqual(lightJumps(shots, lightEvents({ hud: [{ kind: 'flash', t0: 1, t1: 1.3 }] }), 18), [], 'a flash explains it');
  assert.deepStrictEqual(lightJumps(shots, lightEvents({ hud: [{ kind: 'caption', t0: 1, t1: 1.3 }] }), 18).length, 1, 'a caption does not');
  console.log('PASS LIGHT_JUMP');
}
{ // COLOR_DRIFT: same character, same world, previous appearance, L* or chroma off by more than 15 %
  const sk = (shot, who, L, C, world = 'room', t0 = +shot.slice(1) * 2) => ({ shot, world, t0, t1: t0 + 2, who, L, C });
  assert.deepStrictEqual(colorDrift([sk('s0', 'a', 60, 20), sk('s1', 'a', 62, 21), sk('s2', 'b', 30, 5)], [], 0.15), [], 'steady skin is silent');
  const d = colorDrift([sk('s0', 'a', 60, 20), sk('s1', 'b', 40, 10), sk('s2', 'a', 60, 30)], [], 0.15);
  assert.deepStrictEqual(d.map(x => [x.who, x.a, x.b]), [['a', 's0', 's2']], 'a chroma jump between appearances fires');
  assert.strictEqual(colorDrift([sk('s0', 'a', 60, 20), sk('s1', 'a', 45, 20)], [], 0.15).length, 1, 'an L* drop fires');
  assert.strictEqual(colorDrift([sk('s0', 'a', 60, 20), sk('s1', 'a', 45, 20)], [[2.5, 2.9]], 0.15).length, 0, 'a lamp event between explains it');
  assert.strictEqual(colorDrift([sk('s0', 'a', 60, 20), sk('s1', 'a', 45, 20, 'street')], [], 0.15).length, 0, 'another world is another light');
  console.log('PASS COLOR_DRIFT');
}
{ // lamp-aware exposure band: an interior with its lamps up gets the lit band; dimmed, or a street, keeps the mood band
  const bands = { night: { mean_L: [25, 35], p95_max: 80, lit: { at_lamp: 0.5, mean_L: [35, 65] } }, day: { mean_L: [45, 65] } };
  assert.deepStrictEqual(bandFor(bands, 'night', 1, true), { at_lamp: 0.5, mean_L: [35, 65], name: 'night lit' });
  assert.deepStrictEqual(bandFor(bands, 'night', 0.15, true).mean_L, [25, 35], 'dimmed lamps: night band');
  assert.deepStrictEqual(bandFor(bands, 'night', 1, false).mean_L, [25, 35], 'a night street keeps the night band');
  assert.deepStrictEqual(bandFor(bands, 'day', 1, true).mean_L, [45, 65]);
  console.log('PASS exposure band: lamp-aware');
}
