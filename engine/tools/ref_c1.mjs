// Phase 1 gate, part 1: judge the reference videos with the same pacing rules C1 applies to a plan (critics/rules.mjs bandFindings).
// Usage: node tools/ref_c1.mjs   (reads data/reference-bands.json; exit 1 if any reference gets an ERROR)
import fs from 'node:fs'; import { bandFindings, resolveGate } from '../critics/rules.mjs';
const root = new URL('../../skills/roblox-story-studio/data/', import.meta.url), bands = JSON.parse(fs.readFileSync(new URL('reference-bands.json', root))), prof = JSON.parse(fs.readFileSync(new URL('profiles.json', root)));
let errs = 0, warns = 0;
for (const [id, r] of Object.entries(bands.references)) {
  const G = resolveGate(prof.plan_gate, { pace: r.profile }, r.duration_s), f = bandFindings({ cuts_per_10s: r.cuts_per_10s_fine, median_shot: r.median_shot_fine_s, duration: r.duration_s, max_hold: r.max_hold_s }, G);
  const e = f.filter(x => x.tier === 'error'), w = f.filter(x => x.tier === 'warn'); errs += e.length; warns += w.length;
  console.log(`${e.length ? 'FAIL' : 'PASS'}  ${id} [${r.profile}] ${r.duration_s} s  ${r.cuts_per_10s_fine} cuts/10 s  median ${r.median_shot_fine_s} s  hold ${r.max_hold_s} s  -> ${e.length} error, ${w.length} warn`);
  for (const x of f) console.log(`      ${x.tier} ${x.rule}: ${x.msg}`);
}
console.log(errs ? `GATE FAIL: ${errs} error(s)` : `GATE PASS: the references score zero ERROR (${warns} warn)`); process.exit(errs ? 1 : 0);
