// C14 cinematic grammar (Phase 3): does the edit use the shot library on purpose?
//   variety       distinct sizes, angles and moves; no run of identical framings                  -> score 0-100
//   line_180      two characters keep their screen sides across consecutive shots of a scene       -> score 0-100
//   dutch         roll only on a peak/payoff/threat/dread shot, at most one per 30 s
//   whip          the cut into a threat/reveal/dread/payoff shot, never two within 4 s, never in a calm pace
//   one_point     a symmetric shot has its subject centred (the camera really is on the axis)
//   beat_push     how many pushes finish on a word (counted, taste)
// Everything is WARN or INFO (style); the score is what the "direction" gate reads. Geometry ERRORs stay in C3.
import { makeBoxes } from '../src/boxes.js'; import { sampleCamera } from '../src/timeline.js'; import { camFrame, screenBox, corners } from '../src/camera.js';
import { resolveGate } from './rules.mjs';
const sz = s => (s.intent.size === 'landmark' ? 'wide' : s.intent.size);
const entropy = a => { const n = a.length, c = {}; for (const x of a) c[x] = (c[x] || 0) + 1; return -Object.values(c).reduce((h, v) => h + (v / n) * Math.log2(v / n), 0); };

export function c14(tl, planGate = {}, opts = {}) {
  const errors = [], warns = [], infos = [], W = (rule, msg, shot) => warns.push({ shot, rule, msg, tier: 'warn' }), I = (rule, msg, shot) => infos.push({ shot, rule, msg, tier: 'info' });
  const S = tl.shots, D = tl.duration, m = {}, G = planGate.bands ? planGate : resolveGate(planGate, opts.bible || { pace: tl.pace }, D);
  // ---- variety
  const sizes = S.map(sz), angles = S.map(s => s.intent.angle || 'eye'), moves = S.map(s => (s.intent.move?.auto ? 'auto' : s.intent.move?.kind || 'static'));
  const distinct = a => new Set(a).size, same = S.filter((s, i) => i && sz(s) === sz(S[i - 1]) && (s.intent.angle || 'eye') === (S[i - 1].intent.angle || 'eye') && s.intent.subjects.join() === S[i - 1].intent.subjects.join()).length / Math.max(1, S.length - 1);
  const vs = Math.min(1, entropy(sizes) / 1.6) * 40 + Math.min(1, entropy(angles) / 0.8) * 20 + Math.min(1, entropy(moves) / 1.3) * 20 + (1 - Math.min(1, same * 2.5)) * 20;
  m.variety = Math.round(vs); m.sizes = distinct(sizes); m.angles = distinct(angles); m.moves = distinct(moves); m.repeat_share = +same.toFixed(2);
  if (m.variety < 55) W('variety', `shot variety ${m.variety}/100 (${m.sizes} sizes, ${m.angles} angles, ${m.moves} move kinds, ${(same * 100).toFixed(0)} % repeats): use the shot library (one_point, beat_push, whip_in, dutch_climax) and vary size and angle`);
  // ---- 180 degree line: which side of the screen each character of a pair is on
  const B = makeBoxes(tl, undefined, true), side = new Map(); let flips = 0, pairs = 0; const lastSide = {};
  S.forEach(s => { const f = Math.round((s.f0 + s.f1) / 2), k = sampleCamera(tl, f / tl.fps); if (!k.pos) return; const c = camFrame(k.pos, k.target, k.fov, k.roll), boxes = B.at(f), seen = [];
    for (const [id, e] of Object.entries(boxes)) { if (e.landmark || (s.hide || []).includes(id)) continue; const b = screenBox(c, corners(e.full)); if (b.valid && b.x1 > -1 && b.x0 < 1) seen.push([id, (b.x0 + b.x1) / 2]); }
    if (seen.length < 2) return; seen.sort((a, b) => a[1] - b[1]); const [a, z] = [seen[0], seen.at(-1)]; if (Math.abs(a[1] - z[1]) < 0.15) return;   // too close to call
    const key = [a[0], z[0]].sort().join('|'), left = a[0] < z[0] ? a[0] : z[0], sgn = a[0] === left ? -1 : 1, scene = s.scene ?? s.world; pairs++;
    const prev = lastSide[key]; if (prev && prev.scene === scene && s.f0 - prev.f1 < tl.fps * 6 && prev.sgn !== sgn && !s.intent.insert && !prev.insert) { flips++; W('line_180', `${a[0]} and ${z[0]} swap screen sides between ${prev.id} and ${s.id} (the camera crossed the line)`, s.id); }
    lastSide[key] = { sgn, scene, id: s.id, f1: s.f1, insert: s.intent.insert }; });
  m.line_pairs = pairs; m.line_flips = flips; m.line = pairs ? Math.round(100 * (1 - Math.min(1, flips / Math.max(1, pairs * 0.25)))) : 100;
  // ---- dutch tilt
  const dutch = S.filter(s => s.intent.roll); m.dutch = dutch.length;
  for (const s of dutch) { const peak = tl.beats?.[s.beat]?.peak, ok = peak || ['payoff', 'threat', 'dread', 'twist'].includes(s.tag); if (!ok) W('dutch_unmotivated', `a ${s.intent.roll} deg tilt on a shot that is not a peak, payoff, threat or dread shot`, s.id); }
  if (dutch.length > Math.max(1, Math.floor(D / 30))) W('dutch_many', `${dutch.length} tilted shots in ${D.toFixed(0)} s (at most one per 30 s): a tilt only means something once`);
  // ---- whip
  const whips = tl.whips || []; m.whips = whips.length;
  whips.forEach((w, i) => { const s = S.find(x => x.f0 === w.f); if (!s) return; if (!['threat', 'reveal', 'dread', 'payoff'].includes(s.tag)) W('whip_unmotivated', `whip into ${s.id} (tag ${s.tag || 'none'}): whip only on the cut to a threat, reveal, dread or payoff`, s.id);
    if (i && (w.f - whips[i - 1].f) / tl.fps < 4) W('whip_close', `two whips ${((w.f - whips[i - 1].f) / tl.fps).toFixed(1)} s apart (at least 4 s)`, s.id); if (G.pace === 'mystery_calm') W('whip_calm', 'a whip in a calm pace profile', s.id); });
  // ---- one-point framing: the subject sits on the centre line
  for (const s of S.filter(x => x.intent.symmetric)) { const f = Math.round((s.f0 + s.f1) / 2), k = sampleCamera(tl, f / tl.fps), c = camFrame(k.pos, k.target, k.fov, k.roll), e = B.at(f)[s.intent.subjects[0]]; if (!e) continue; const b = screenBox(c, corners(e.full)), cx = (b.x0 + b.x1) / 2;
    if (Math.abs(cx) > 0.1) W('one_point_off', `symmetric shot has its subject ${(cx * 50).toFixed(0)} % off the centre line (the camera could not get on the axis)`, s.id); }
  m.one_point = S.filter(s => s.intent.symmetric).length; m.beat_pushes = S.filter(s => s.intent.move?.land).length;
  I('library', `${m.one_point} one-point, ${m.beat_pushes} beat-timed pushes, ${m.dutch} dutch, ${m.whips} whips`);
  m.score = Math.round((m.variety + m.line) / 2 - 3 * warns.filter(w => !['variety', 'line_180'].includes(w.rule)).length);
  return { ok: true, errors, warns, infos, metrics: m, score: Math.max(0, m.score) };
}
