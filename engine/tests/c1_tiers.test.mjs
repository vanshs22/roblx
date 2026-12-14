// C1 tiers: style numbers WARN, only always-wrong things ERROR, tags change what a shot is judged on, a waiver is visible and costs score.
// Base story: examples/night-lamps-v3 (it FAILED the old C1 with 6 errors: mean shot, long holds, static subjects). Each case mutates one thing.
import assert from 'node:assert'; import fs from 'node:fs'; import path from 'node:path';
import { compile, loadSets } from '../src/compile.js'; import { c1 } from '../critics/c1_plan.mjs'; import { resolveGate, WAIVER_COST } from '../critics/rules.mjs';
const root = new URL('..', import.meta.url).pathname, dir = path.join(root, '../skills/roblox-story-studio/examples/night-lamps-v3/');
const rd = f => JSON.parse(fs.readFileSync(dir + f)), defs = {}; for (const f of fs.readdirSync(path.join(root, 'sets'))) defs[f.replace('.json', '')] = JSON.parse(fs.readFileSync(path.join(root, 'sets', f)));
const prof = JSON.parse(fs.readFileSync(path.join(root, '../skills/roblox-story-studio/data/profiles.json'))), scene = rd('scene.json'), bible = rd('bible.json'), beats = rd('beats.json'), timing = rd('voice/timing.json');
const tl0 = compile({ bible, beats, scene, timing }, loadSets(defs, scene.worlds));
const run = (mut = () => { }, b = bible) => { const tl = structuredClone(tl0), bb = structuredClone(b); mut(tl, bb); return c1(tl, beats, prof.plan_gate, prof.banned_phrases, prof.limits, { bible: bb }); };
const has = (r, tier, rule, shot) => r[tier + 's'].some(f => f.rule === rule && (!shot || f.shot === shot));

// 0. the old failure now passes: the findings that used to be ERRORs are WARNs
const base = run(); assert.ok(base.ok, 'night-lamps-v3 must pass C1: ' + base.errors.map(e => e.rule + ' ' + e.msg).join(' | '));
assert.ok(has(base, 'warn', 'static_subject', 'b11s1') && has(base, 'warn', 'long_shot', 'b13s0'), 'the former ERRORs must still be reported, as WARN');
assert.equal(base.metrics.pace, 'episode'); console.log('PASS former errors (static_subject, long_shot, mean shot) are WARN; score', base.score);

// 1. cut rate below the band is a WARN and never blocks
{ const r = run(tl => { tl.shots = tl.shots.filter((_, i) => i % 2 === 0); }); assert.ok(has(r, 'warn', 'cut_rate'), 'half the cuts must warn'); assert.ok(!has(r, 'error', 'cut_rate')); console.log('PASS cut_rate under the band is WARN, ' + r.metrics.cuts_per_10s + ' cuts/10 s'); }

// 2. holds: a WARN above the pace's real hold, an ERROR above twice the longest real hold in any reference
const plain = tl0.shots.find(x => !x.hold && x.id !== 'b11s1' && x.id !== 'b15s1').id, longShot = sec => tl => { const s = tl.shots.find(x => x.id === plain); s.f1 = s.f0 + Math.round(sec * tl.fps) - 1; };
assert.ok(has(run(longShot(7)), 'warn', 'long_shot', plain) && !has(run(longShot(7)), 'error', 'long_shot'), '7 s hold warns');
assert.ok(has(run(longShot(14)), 'error', 'long_shot', plain), 'a 14 s hold is an ERROR (no reference holds that long)'); console.log('PASS long_shot: 7 s WARN, 14 s ERROR');
// 2b. a reveal or dread hold gets x1.5; hold:true likewise
{ const sec = 5.5; assert.ok(has(run(longShot(sec)), 'warn', 'long_shot', plain)); const r = run((tl, b) => { longShot(sec)(tl); tl.shots.find(x => x.id === plain).tag = 'dread'; }); assert.ok(!has(r, 'warn', 'long_shot', plain), 'a dread-tagged 5.5 s hold is allowed'); console.log('PASS dread tag allows the longer hold'); }

// 3. static subject: a reveal, dread or reaction tag makes stillness legitimate; an untagged still shot is not
{ const r = run((tl) => { tl.shots.find(x => x.id === 'b11s1').tag = 'reaction'; }); assert.ok(!has(r, 'warn', 'static_subject', 'b11s1') && has(r, 'warn', 'static_subject', 'b15s1'), 'only the tagged shot is excused'); console.log('PASS static_subject excused by tag, only on the tagged shot'); }

// 4. purpose checks
{ const r = run(tl => { tl.shots.at(-1).tag = 'hook'; tl.shots[0].tag = 'payoff'; }); assert.ok(has(r, 'warn', 'hook_late') && has(r, 'warn', 'payoff_early')); assert.ok(r.ok);
  const r2 = run(tl => { tl.shots[3].tag = 'banana'; }); assert.ok(has(r2, 'warn', 'tag_unknown'));
  const r3 = run(tl => { const s = tl.shots.find(x => x.intent.size === 'wide'); s.tag = 'reaction'; }); assert.ok(has(r3, 'warn', 'reaction_shape')); console.log('PASS hook_late, payoff_early, tag_unknown, reaction_shape'); }

// 5. always-wrong stays ERROR: no purpose, banned cliche, missing story job
assert.ok(has(run(tl => { tl.shots[2].purpose = ''; }), 'error', 'no_why', tl0.shots[2].id));
assert.ok(has(run(), 'error', 'story_cliche') === false);
{ const b = structuredClone(beats); b[1].line = 'Little did I know the moral of this story.'; const tl = structuredClone(tl0); const r = c1(tl, b, prof.plan_gate, prof.banned_phrases, prof.limits, { bible }); assert.ok(has(r, 'error', 'story_cliche') && !r.ok); }
{ const b = structuredClone(beats).map(x => ({ ...x, job: x.job === 'payoff' ? 'rule' : x.job })); const r = c1(structuredClone(tl0), b, prof.plan_gate, prof.banned_phrases, prof.limits, { bible }); assert.ok(has(r, 'error', 'story_job') && !r.ok); }
console.log('PASS no_why, story_cliche, story_job stay ERROR');

// 6. waivers: one rule, written reason; moved to `waived`, listed in the report, charged WARN-free score
{ const w = { rule: 'static_subject', reason: 'the lamplighter stands still on purpose while the lamps die around him' };
  const r = run((tl, b) => { b.waivers = [w]; }); assert.ok(!has(r, 'warn', 'static_subject') && r.waived.length >= 2 && r.waived[0].reason === w.reason, 'waived findings are listed with their reason');
  assert.ok(r.infos.some(f => f.rule === 'waiver_used'), 'the report says a waiver was used');
  const noWaiver = run(); const expected = Math.max(0, 100 - 20 * r.errors.length - Math.min(30, 2 * r.warns.length) - WAIVER_COST * r.waived.length); assert.equal(r.score, expected);
  assert.ok(r.score < 100 && noWaiver.waived.length === 0); console.log(`PASS waiver listed with reason, costs ${WAIVER_COST} points per waived finding (score ${noWaiver.score} -> ${r.score})`);
  assert.ok(has(run((tl, b) => { b.waivers = [w, { rule: 'long_shot', reason: 'a second waiver is not allowed at all' }]; }), 'error', 'waiver_limit'), 'two waivers are refused');
  assert.ok(has(run((tl, b) => { b.waivers = [{ rule: 'static_subject', reason: 'because' }]; }), 'error', 'waiver_invalid'), 'a one-word reason is refused');
  assert.ok(has(run((tl, b) => { b.waivers = [{ rule: 'not_a_rule', reason: 'this rule does not exist anywhere at all' }]; }), 'error', 'waiver_invalid'), 'an unknown rule is refused');
  console.log('PASS waiver_limit, short reason, unknown rule are ERRORs'); }

// 7. pace profiles: the same film is judged against its own band
{ const e = resolveGate(prof.plan_gate, { pace: 'episode' }, 100), m = resolveGate(prof.plan_gate, { pace: 'mystery_calm' }, 100), r = resolveGate(prof.plan_gate, {}, 40);
  assert.ok(m.hold_warn > e.hold_warn && m.cuts_per_10s[1] < e.cuts_per_10s[1], 'mystery_calm holds longer and cuts slower than episode'); assert.equal(r.pace, 'reel_short', 'under 60 s defaults to reel_short');
  assert.throws(() => resolveGate(prof.plan_gate, { pace: 'nope' }, 100)); console.log('PASS pace profile resolution'); }
console.log('c1_tiers ok');
