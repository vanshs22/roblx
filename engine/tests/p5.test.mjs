// C1 plan critic: a static, long, effect-free single shot must still FAIL (it breaks always-wrong rules: a 24 s hold, a still subject, no story jobs); the style numbers (effects, punch-ins, cut rate) are WARN now. The same shot with a gesture must not trip static_subject.
import assert from 'node:assert/strict'; import { c1 } from '../critics/c1_plan.mjs'; import fs from 'node:fs';
const prof = JSON.parse(fs.readFileSync(new URL('../../skills/roblox-story-studio/data/profiles.json', import.meta.url)));
const mk = (moving) => ({ fps: 30, duration: 24, characters: { a: { height_m: 1.5 } }, tracks: { 'a.pos': [{ t: 0, v: [0, 0, 0] }], ...(moving ? { 'a.j.shoulderR': [{ t: 0.5, v: [0, 0, 0], e: 'inOutSine' }, { t: 1.0, v: [0, 0, 3] }] } : {}) }, hud: [], shakes: [], sfx: [], walks: [], speech: [], beats: [{ i: 0, t0: 0, t1: 24, peak: false }], shots: [{ id: 's0', f0: 0, f1: 719, intent: { subjects: ['a'], size: 'full' }, purpose: 'show a' }] });
const beats = [{ line: 'In this town, hats talk.', job: 'hook' }];
const rules = r => new Set(r.errors.map(e => e.rule)), warnRules = r => new Set(r.warns.map(e => e.rule));
const bad = c1(mk(false), beats, prof.plan_gate, prof.banned_phrases, prof.limits);
assert.ok(!bad.ok, 'a dead film must fail');
for (const r of ['static_subject', 'long_shot', 'story_job']) assert.ok(rules(bad).has(r), 'expected ERROR ' + r);
for (const r of ['no_fx', 'no_punch', 'cut_rate']) assert.ok(warnRules(bad).has(r) && !rules(bad).has(r), 'expected WARN (not ERROR) ' + r);
const good = c1(mk(true), beats, prof.plan_gate, prof.banned_phrases, prof.limits);
assert.ok(!rules(good).has('static_subject'), 'a gesture counts as action');
console.log('p5 ok: C1 fails a dead shot on', [...rules(bad)].length, 'errors and flags', [...warnRules(bad)].length, 'style warnings');
