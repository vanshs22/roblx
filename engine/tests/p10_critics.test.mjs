// C5 (picture matches words) and C6 (script quality): each must catch the failure it exists for, and pass a good plan.
import assert from 'node:assert'; import fs from 'node:fs';
import { c5 } from '../critics/c5_literal.mjs'; import { c6 } from '../critics/c6_script.mjs';
const load = n => JSON.parse(fs.readFileSync(new URL(`../sets/${n}.json`, import.meta.url))), places = JSON.parse(fs.readFileSync(new URL('../../skills/roblox-story-studio/data/places.json', import.meta.url)));
const defs = { schoolyard: load('schoolyard'), street: load('street') }, bible = { cast: { maya: { name: 'Maya', role: 'new kid', look: { top: { color: '#1f9d8a' }, pants: {}, hair: {} } } } };
const mk = (set, line, doo, extra = {}) => ({ beats: [{ line }], bible, defs, places, scene: { worlds: { w: { set, mood: 'day' } }, beats: [{ beat: 0, world: 'w', place: { maya: { at: 'yard' } }, do: doo, shots: [{ subjects: ['maya'] }], ...extra }] } });
const rules = r => r.errors.map(e => e.rule);
assert.ok(rules(c5(mk('street', 'Maya ran to the swings.', []))).includes('object_missing'), 'a swing in a street set is a lie');
assert.ok(rules(c5(mk('schoolyard', 'At night, Maya waited.', []))).includes('time_mismatch'), 'night in a day mood');
assert.ok(rules(c5(mk('schoolyard', 'Maya was scared.', []))).includes('emotion_unshown'), 'a feeling with no face');
assert.ok(c5(mk('schoolyard', 'Maya was scared of the clock tower.', [{ act: 'face', who: 'maya', v: 'scared' }])).ok, 'a matching plan passes');
assert.ok(c5(mk('street', 'Maya ran to the swings.', [], { ir: { not_literal: ['swings'] } })).errors.every(e => e.rule !== 'object_missing'), 'not_literal exempts a figure of speech');
const L = lines => lines.map((line, i) => ({ id: 'b' + i, job: ['hook', 'rule', 'want', 'crisis', 'try', 'try', 'try', 'turn', 'payoff', 'button'][i], line }));
assert.ok(rules(c6(L(['So today I will tell you about a town where the clock is wrong and nobody fixes it for many years.']))).includes('hook_throat'), 'throat clearing');
assert.ok(rules(c6(L(['The town has a clock.']))).includes('hook_flat'), 'a flat hook');
assert.ok(c6(L(['In this town, the clock tower is eight minutes fast.'])).errors.every(e => !e.rule.startsWith('hook')), 'a good hook passes');
console.log('p10 ok: C5 catches wrong place, object, time, feeling; C6 catches throat-clearing and flat hooks');
