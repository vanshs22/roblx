import test from 'node:test';
import assert from 'node:assert/strict';
import { chunkWords, normalize } from '../src/chunk.js';

// evenly spaced words, 0.3 s each, no gaps; `gaps` maps word index -> extra silence before it
const say = (text, gaps = {}) => { let t = 0; return text.split(' ').map((w, i) => { t += gaps[i] || 0; const x = { w, t0: t, t1: t + 0.28 }; t += 0.3; return x; }); };
const texts = (words, preset) => chunkWords(words, preset).map(c => c.words.join(' '));

test('small word rides with the next word', () => {
  assert.deepEqual(texts(say('big dog in the town'), 'punch'), ['big dog', 'in the town']);
  assert.deepEqual(texts(say('look at the moon'), 'sketch'), ['look', 'at the moon']);
});
test('breaks on punctuation', () => assert.deepEqual(texts(say('wait, the lamp is out'), 'punch'), ['wait', 'the lamp', 'is out']));
test('breaks on a gap over 0.25 s but not at 0.25 s', () => {
  assert.deepEqual(texts(say('red lamp glows', { 2: 0.24 }), 'punch'), ['red lamp', 'glows']);   // 0.02 + 0.24 = 0.26 s silence
  assert.deepEqual(texts(say('red lamp glows', { 2: 0.2 }), 'punch'), ['red lamp glows']);       // 0.22 s
});
test('a small word before a break stands alone instead of riding', () => assert.deepEqual(texts(say('go to', {}).concat(say('sleep').map(x => ({ ...x, t0: 2, t1: 2.3 }))), 'punch'), ['go to', 'sleep']));
test('preset max sizes: punch 3, sketch 3, soft 1 (hard cap, small words stand alone)', () => {
  const w = say('every lamp on this street turned green tonight');
  for (const [p, max] of [['punch', 3], ['sketch', 3], ['soft', 1]]) assert.ok(chunkWords(w, p).every(c => c.words.length <= max && c.words.length >= 1), p);
  assert.ok(chunkWords(w, 'punch').some(c => c.words.length === 3));
  assert.deepEqual(texts(say('the whale'), 'soft'), ['the', 'whale']);
});
test('key word is the longest non-small word; soft has none', () => {
  const [c] = chunkWords(say('the lighthouse glows'), 'punch');
  assert.equal(c.words[c.key], 'lighthouse');
  assert.equal(chunkWords(say('lighthouse'), 'soft')[0].key, -1);
});
test('timing.json shape: lines flatten and each line end breaks', () => {
  const timing = { lines: [{ words: [{ word: 'Red', start: 0, end: 0.2 }, { word: 'lamp', start: 0.2, end: 0.4 }] }, { words: [{ word: 'glows', start: 0.45, end: 0.7 }] }] };
  assert.equal(normalize(timing).length, 3);
  assert.deepEqual(texts(timing, 'punch'), ['Red lamp', 'glows']);
});
test('a chunk holds until the next starts, at most 1 s past its last word', () => {
  const c = chunkWords([{ w: 'one.', t0: 0, t1: 0.3 }, { w: 'two', t0: 0.5, t1: 0.8 }, { w: 'three.', t0: 5, t1: 5.3 }], 'soft');
  assert.deepEqual(c.map(x => x.t1), [0.5, 1.8, 6.3]);
});
