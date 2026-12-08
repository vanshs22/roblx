import test from 'node:test';
import assert from 'node:assert/strict';
import { lintCards } from '../src/lint.js';

const FPS = 30, ok = { kind: 'title', from: 0, dur: 60, title: 'Day one' };
const rules = (cards, cuts) => lintCards(cards, FPS, cuts).map(v => v.rule);

test('clean list passes', () => {
  assert.deepEqual(lintCards([ok, { kind: 'counter', from: 90, dur: 45, label: 'inches', value: 12 }, { kind: 'document', from: 150, dur: 90, title: 'Rules', lines: ['one', 'two'] }], FPS, [80, 140, 240]), []);
});
test('duration under 1 s and over 3 s', () => {
  assert.deepEqual(rules([{ ...ok, dur: 29 }]), ['duration']);
  assert.deepEqual(rules([{ ...ok, dur: 91 }]), ['duration']);
});
test('title over 5 words', () => assert.deepEqual(rules([{ ...ok, title: 'one two three four five six' }]), ['title-words']));
test('over 3 text lines', () => assert.deepEqual(rules([{ ...ok, kind: 'document', title: 'Rules', lines: ['a', 'b', 'c'] }]), ['lines']));
test('overlapping cards', () => assert.deepEqual(rules([{ ...ok, from: 50 }, ok]), ['overlap']));
test('card crossing a cut', () => {
  assert.deepEqual(rules([ok], [30]), ['cut']);
  assert.deepEqual(rules([ok], [0, 60]), []);   // a card may start on a cut and end on the next one
});
