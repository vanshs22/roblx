// Build a story package into a timeline and run the pre-render critics.
// Usage: node tools/build_story.mjs <storyDir> [--voice-rate +32] [--voice en-US-AvaNeural]
// storyDir has bible.json, beats.json, scene.json. Writes voice/ (if missing), timeline.json, critique/{c2,c3}.json and critique/summary.md.
import fs from 'node:fs'; import path from 'node:path'; import { execFileSync } from 'node:child_process';
import { compile, solveCameras, loadSets, placeCaptions } from '../src/compile.js'; import { c3 } from '../critics/c3_storyboard.mjs'; import { c2 } from '../critics/c2_logic.mjs'; import { c1, storyboardMd } from '../critics/c1_plan.mjs'; import { c0 } from '../critics/c0_state.mjs'; import { c5 } from '../critics/c5_literal.mjs'; import { c6 } from '../critics/c6_script.mjs';
const dir = path.resolve(process.argv[2]), arg = n => { const i = process.argv.indexOf(n); return i > 0 ? process.argv[i + 1] : undefined; };
const rd = f => JSON.parse(fs.readFileSync(path.join(dir, f))), root = new URL('..', import.meta.url).pathname;
const bible = rd('bible.json'), beats = rd('beats.json'), scene = rd('scene.json');
{ // C6: the writing, before any voice is made
  const prof0 = JSON.parse(fs.readFileSync(path.join(root, '../skills/roblox-story-studio/data/profiles.json'))), r6 = c6(beats, prof0.limits); fs.mkdirSync(path.join(dir, 'critique'), { recursive: true }); fs.writeFileSync(path.join(dir, 'critique/c6.json'), JSON.stringify(r6, null, 1));
  console.log(`C6 script: ${r6.ok ? 'PASS' : 'FAIL'}`, JSON.stringify(r6.metrics)); for (const e of r6.errors) console.log(`  ERROR ${e.rule}: ${e.msg}`); for (const e of r6.warns) console.log(`  warn ${e.rule}: ${e.msg}`);
  if (!r6.ok && !process.argv.includes('--skip-script')) { console.log('\nC6 failed: fix the narration (beats.json). No voice was made.'); process.exit(1); } }
const vArgs = [arg('--voice') || bible.voice?.name || 'en-US-AvaNeural', arg('--voice-rate') || bible.voice?.rate || '+8', arg('--voice-pitch') || bible.voice?.pitch || '+0Hz'];
const vKey = (await import('node:crypto')).createHash('sha1').update(JSON.stringify([beats, vArgs])).digest('hex'), vKeyFile = path.join(dir, 'voice/src.key');
const stale = !fs.existsSync(path.join(dir, 'voice/timing.json')) || !fs.existsSync(vKeyFile) || fs.readFileSync(vKeyFile, 'utf8') !== vKey;   // any edit to a line, pad, voice or rate re-voices
if (stale || process.argv.includes('--revoice')) { if (!stale) console.log('--revoice'); else console.log('voice: script or voice settings changed, making the voice again'); execFileSync('node', [path.join(root, 'tools/voice.mjs'), path.join(dir, 'beats.json'), path.join(dir, 'voice'), ...vArgs], { stdio: 'inherit', env: process.env }); fs.writeFileSync(vKeyFile, vKey); }
const timing = rd('voice/timing.json'), defs = {}; for (const f of fs.readdirSync(path.join(root, 'sets'))) defs[f.replace('.json', '')] = JSON.parse(fs.readFileSync(path.join(root, 'sets', f)));
const worldSets = loadSets(defs, scene.worlds);
let tl; try { tl = compile({ bible, beats, scene, timing }, worldSets); } catch (e) { console.error('\n' + e.message); process.exit(2); }
// C5: does the picture say what the narration says (place, objects, time, feelings, who is on screen, wardrobe)?
{ const places = JSON.parse(fs.readFileSync(path.join(root, '../skills/roblox-story-studio/data/places.json'))), r5 = c5({ beats, scene, bible, defs, places }); fs.mkdirSync(path.join(dir, 'critique'), { recursive: true }); fs.writeFileSync(path.join(dir, 'critique/c5.json'), JSON.stringify(r5, null, 1));
  console.log(`C5 literal: ${r5.ok ? 'PASS' : 'FAIL'}`); for (const e of r5.errors) console.log(`  ERROR ${e.shot} ${e.rule}: ${e.msg}`); for (const e of r5.warns) console.log(`  warn ${e.shot} ${e.rule}: ${e.msg}`);
  if (!r5.ok && !process.argv.includes('--skip-literal')) { console.log('\nC5 failed: the picture does not match the words. Fix scene.json (critique/c5.json).'); process.exit(1); } }
// C0: what each character physically does (posture persists, hiding is concealed, no teleports, narration verbs are shown). Errors stop the build.
const r0 = c0(tl, worldSets, { beats, sceneBeats: scene.beats }); fs.mkdirSync(path.join(dir, 'critique'), { recursive: true }); fs.writeFileSync(path.join(dir, 'critique/c0.json'), JSON.stringify(r0, null, 1));
console.log(`C0 state: ${r0.ok ? 'PASS' : 'FAIL'}`, JSON.stringify(r0.facts)); for (const e of r0.errors) console.log(`  ERROR ${e.rule}: ${e.msg}`); for (const e of r0.warns) console.log(`  warn ${e.rule}: ${e.msg}`);
if (!r0.ok && !process.argv.includes('--skip-state')) { console.log('\nC0 failed: a character does not do what the plan says. Fix the plan (critique/c0.json).'); process.exit(1); }
// C1: story + edit plan + action density, on the compiled plan, before the (slow) camera solver. Errors stop here: fix the plan, not the render.
const prof = JSON.parse(fs.readFileSync(path.join(root, '../skills/roblox-story-studio/data/profiles.json'))), r1 = c1(tl, beats, { ...prof.plan_gate, ...(prof.plan_gate.profiles?.[bible.profile] || {}) }, prof.banned_phrases, prof.limits);
fs.mkdirSync(path.join(dir, 'critique'), { recursive: true }); fs.writeFileSync(path.join(dir, 'critique/c1.json'), JSON.stringify({ ...r1, rows: undefined }, null, 1)); fs.writeFileSync(path.join(dir, 'critique/storyboard.md'), storyboardMd(r1, bible.title) + `\n## C1 findings\n${[...r1.errors.map(e => `- ERROR ${e.shot || ''} ${e.rule}: ${e.msg}`), ...r1.warns.map(e => `- warn ${e.shot || ''} ${e.rule}: ${e.msg}`)].join('\n') || 'none'}\n`);
console.log(`C1 plan: ${r1.ok ? 'PASS' : 'FAIL'}`, JSON.stringify(r1.metrics)); for (const e of r1.errors) console.log(`  ERROR ${e.shot || ''} ${e.rule}: ${e.msg}`); for (const e of r1.warns) console.log(`  warn ${e.shot || ''} ${e.rule}: ${e.msg}`);
if (!r1.ok && !process.argv.includes('--skip-plan')) { console.log('\nC1 failed: nothing was solved or rendered. Fix the plan (see critique/storyboard.md).'); process.exit(1); }
const cams = solveCameras(tl, worldSets), bad = cams.filter(c => !c.ok); if (!bad.length) placeCaptions(tl, worldSets);
fs.mkdirSync(path.join(dir, 'critique'), { recursive: true });
const notes = cams.filter(c => c.notes?.length).map(c => `${c.id}: ${c.notes.join('; ')}`);
bible.__lines = timing.lines;
const r3 = bad.length ? { ok: false, errors: bad.map(c => ({ shot: c.id, rule: 'solver', msg: (c.failed || []).slice(0, +(process.env.NFAIL || 3)).join(' // ') })), warns: [] } : c3(tl, { lanes: [], colliders: Object.values(worldSets).flatMap(w => w.colliders) });
const r2 = bad.length ? { ok: false, facts: [], failed: [], note: 'skipped: cameras failed' } : c2(tl, bible, worldSets);
fs.writeFileSync(path.join(dir, 'critique/c3.json'), JSON.stringify(r3, null, 1)); fs.writeFileSync(path.join(dir, 'critique/c2.json'), JSON.stringify(r2, null, 1));
const L = ['# Pre-render critique', '', `Duration ${tl.duration.toFixed(1)} s, ${tl.shots.length} shots, ${tl.shots.at(-1).f1 + 1} frames.`, '', `## C3 storyboard (geometry): ${r3.ok ? 'PASS' : 'FAIL'}`, ...(r3.errors || []).slice(0, 25).map(e => `- ${e.shot}${e.frame !== undefined ? '@' + e.frame : ''} ${e.rule}: ${e.msg}`), ...(r3.warns || []).map(w => `- warn ${w.shot} ${w.rule}: ${w.msg}`), '', `## C2 logic (facts measured and shown): ${r2.ok ? 'PASS' : 'FAIL'}`];
for (const f of r2.facts || []) L.push(`- ${f.id} ${f.measured?.ok && (!f.shown || f.shown.ok) ? 'OK  ' : 'FAIL'} ${f.claim}`, `    measured: ${f.measured?.ok ? f.measured.evidence : 'FAIL ' + f.measured?.why}`, ...(f.shown ? [`    shown: ${f.shown.ok ? f.shown.evidence : 'FAIL ' + f.shown.why}`] : []));
if (notes.length) L.push('', '## Solver notes', ...notes.map(n => '- ' + n));
fs.writeFileSync(path.join(dir, 'critique/summary.md'), L.join('\n')); console.log(L.join('\n'));
delete bible.__lines; for (const s of tl.shots) s.intent = s.intent; delete tl.__B;
fs.writeFileSync(path.join(dir, 'timeline.json'), JSON.stringify(tl)); process.exit(r3.ok && r2.ok ? 0 : 1);
