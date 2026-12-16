// FEAT-003: per-beat grade arc (first and last beat differ in mean RGB), lamp-row set (>= 10 lamps, flames capped at 3), embers move.
import assert from 'node:assert'; import fs from 'node:fs'; import { gradeAt, lookFor, gradeRGB, LOOKS } from '../src/post.js'; import { embers } from '../src/effects.js'; import { loadSets } from '../src/compile.js';
const tl = { grades: [{ beat: 0, t0: 0, t1: 4, look: 'magenta_dusk' }, { beat: 1, t0: 4, t1: 8, look: 'teal_night' }, { beat: 2, t0: 8, t1: 12, look: 'ember_red' }], look: 'teal_night' };
// a 5-patch chart: grey ramp, skin, sky blue; the mean RGB after the CPU mirror of the composite grade
const CHART = [[0.2, 0.2, 0.2], [0.5, 0.5, 0.5], [0.8, 0.8, 0.8], [0.8, 0.6, 0.5], [0.4, 0.6, 0.9]], mean = L => [0, 1, 2].map(i => CHART.reduce((s, c) => s + gradeRGB(c, L)[i], 0) / CHART.length);
const first = mean(gradeAt(tl, {}, 2)), last = mean(gradeAt(tl, {}, 10)), mid = mean(gradeAt(tl, {}, 6));
const d = first.reduce((s, v, i) => s + Math.abs(v - last[i]), 0);
assert.ok(d > 0.12, `first and last beat must grade differently: mean RGB ${first.map(v => v.toFixed(3))} vs ${last.map(v => v.toFixed(3))} (sum diff ${d.toFixed(3)})`);
assert.ok(last[0] - last[2] > first[0] - first[2] + 0.05, 'ember_red must be redder than magenta_dusk (R minus B)');
assert.ok(Math.abs(mid[0] - first[0]) > 0.005 || Math.abs(mid[2] - first[2]) > 0.005, 'the middle beat sits between the ends');
assert.strictEqual(gradeAt(tl, {}, 2).name, 'magenta_dusk'); assert.strictEqual(gradeAt(tl, {}, 10).name, 'ember_red'); assert.ok(gradeAt(tl, {}, 6).name.includes('>') || gradeAt(tl, {}, 6).name === 'teal_night');
// smooth: neighbouring frames never jump
let worst = 0, prev = mean(gradeAt(tl, {}, 0)); for (let t = 0.05; t <= 12; t += 0.05) { const m = mean(gradeAt(tl, {}, t)); worst = Math.max(worst, Math.max(...m.map((v, i) => Math.abs(v - prev[i])))); prev = m; } assert.ok(worst < 0.02, 'grade arc jumps by ' + worst);
// no grades: the single bible.look still applies; a world look overrides the arc
assert.strictEqual(lookFor({ look: 'teal_night' }, null, 3).name, 'teal_night'); assert.strictEqual(lookFor(tl, { look: 'day_clean' }, 3).name, 'day_clean'); assert.ok(LOOKS.day_haze.fog.density === 0.004 && LOOKS.day_haze.bloom.amount === 0.3, 'day haze preset');
console.log('PASS grade arc: first', first.map(v => v.toFixed(2)).join(','), 'last', last.map(v => v.toFixed(2)).join(','));

// lamp row: 32 lamps along 88 m, a flame on each, flame size capped at 3, haze planes
const def = JSON.parse(fs.readFileSync(new URL('../sets/lamp_row.json', import.meta.url))), set = loadSets({ lamp_row: def }, { w: { set: 'lamp_row', origin: [0, 0, 0] } }).w.set;
const rows = Object.keys(set.landmarks).filter(k => /^row\d+$/.test(k)); assert.ok(rows.length >= 10, 'lamp row has ' + rows.length + ' lamps');
assert.strictEqual(set.ctx.flames.length, rows.length); assert.ok(set.ctx.flames.every(f => f.userData.base <= 3 * 0.28 + 1e-9), 'flame over size 3');
const big = loadSets({ b: { ...def, pieces: def.pieces.map(p => (p.kind === 'lamprow' ? { ...p, flame: 9 } : p)) } }, { w: { set: 'b', origin: [0, 0, 0] } }).w.set; assert.ok(big.ctx.flames.every(f => f.userData.base <= 3 * 0.28 + 1e-9), 'a night flame above 3 must be clamped');
const zs = rows.map(k => set.landmarks[k].at[1]); assert.ok(Math.min(...zs) < -70 && Math.max(...zs) > 8, 'the row recedes far from the viewer');
console.log('PASS lamp row:', rows.length, 'lamps, flames clamped');

// embers: deterministic, moving, bounded
const e = { kind: 'embers', t0: 0, t1: 5, centre: [0, 1.5, 0], half: [4, 2, 6], count: 80, seed: 2 }, a = embers(e, 1), b = embers(e, 1.4);
assert.strictEqual(a.length, 80); assert.deepStrictEqual(embers(e, 1), a, 'pure function of t'); assert.ok(a.some((p, i) => Math.abs(p.p[1] - b[i].p[1]) > 0.1), 'embers rise'); assert.deepStrictEqual(embers(e, 9), []);
console.log('PASS embers move'); console.log('grade_arc ok');
