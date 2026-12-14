// C1 plan critic: story rubric + edit plan + action density. Runs on the compiled timeline BEFORE any camera is solved or frame rendered.
// Errors block the render. Thresholds live in skills/roblox-story-studio/data/profiles.json (plan_gate, limits, banned_phrases).
import { sampleCharacter } from '../src/timeline.js';
const SZ = { wide: 0, landmark: 0, full: 1, medium: 2, face: 3 };
export const deviceOf = (s, p) => s.device || (s.intent.move?.auto ? 'cut' : s.intent.move?.kind === 'snap' ? 'snap' : s.intent.move?.kind === 'push' ? 'push' : s.intent.move?.kind === 'pull' ? 'pull' : s.intent.move?.kind === 'grow' ? 'rise'
  : p && p.intent.subjects.join() === s.intent.subjects.join() ? (SZ[s.intent.size] > SZ[p.intent.size] ? 'punch' : 'recut') : 'cut');

// How much the subject DOES in a shot (idle sway excluded): joint, root and scale travel, plus a small credit for a face swap.
export function energy(tl, id, t0, t1) {
  let e = 0, prev = null; const vec = t => { const s = sampleCharacter(tl, id, t, { idle: false }); return { v: [...s.pos.map(x => 3 * x), s.rotY, 2 * s.scale, ...Object.keys(s.joints).sort().flatMap(k => s.joints[k] || []), 3 * (s.ik.handL?.w || 0), 3 * (s.ik.handR?.w || 0)], face: s.faceName, k: Object.keys(s.joints).sort().join() }; };
  for (let t = t0; t <= t1 + 1e-6; t += 1 / 15) { const c = vec(t); if (prev) { if (prev.k === c.k) c.v.forEach((x, i) => (e += Math.abs(x - prev.v[i]))); if (prev.face !== c.face) e += 0.2; } prev = c; }
  return e;
}

export function c1(tl, beats, G, banned = [], limits = {}) {
  const errors = [], warns = [], E = (rule, msg, shot) => errors.push({ shot, rule, msg }), W = (rule, msg, shot) => warns.push({ shot, rule, msg });
  const S = tl.shots, D = tl.duration, dur = s => (s.f1 - s.f0 + 1) / tl.fps, chars = s => s.intent.subjects.filter(x => tl.characters[x]), words = l => l.trim().split(/\s+/).length, m = {};
  // ---------- story
  const jobs = beats.map(b => b.job);
  for (const j of G.required_jobs) if (!jobs.includes(j)) E('story_job', `no beat has job "${j}" (required: ${G.required_jobs.join(', ')})`);
  m.tries = jobs.filter(j => j === 'try').length; if (m.tries < G.tries_min) E('story_escalation', `${m.tries} failed tries; the story needs at least ${G.tries_min} that escalate`);
  const first = beats[0].line.split(/(?<=[.?!])\s+/)[0], last = beats.at(-1).line.split(/(?<=[.?!])\s+/).at(-1);
  if (words(first) > limits.first_sentence_words_max) E('story_hook', `first sentence has ${words(first)} words (max ${limits.first_sentence_words_max}): a stranger must be able to repeat it`);
  if (words(last) > limits.last_sentence_words_max) E('story_ending', `last sentence has ${words(last)} words (max ${limits.last_sentence_words_max})`);
  for (const b of beats) for (const p of banned) if (b.line.toLowerCase().includes(p)) E('story_cliche', `"${p}" in "${b.line.slice(0, 40)}"`);
  const stop = new Set('this that with from have they them then there their what when your into over just only even every each about would could should were been being than also very much more some such like make made'.split(' ')), content = l => new Set((l.toLowerCase().match(/[a-z']{4,}/g) || []).map(w => w.replace(/s$/, '')).filter(w => !stop.has(w)));
  const a = content(beats[0].line), b = content(beats.at(-1).line); m.loop_words = [...a].filter(w => b.has(w));
  if (!m.loop_words.length) W('no_loop', 'the last line shares no content word with the hook: a callback or a loop makes people replay and comment');
  const pj = jobs.indexOf('payoff'); if (pj >= 0) { m.payoff_at = +(tl.beats[pj].t0 / D).toFixed(2); if (m.payoff_at < 0.55 || m.payoff_at > 0.92) W('arc', `the payoff starts at ${(m.payoff_at * 100).toFixed(0)} % of the film; twists that work land at 55-90 % (the references: about 70 %)`); }
  const peaks = tl.beats.filter(b => b.peak); m.peaks = peaks.length; if (peaks.length < G.peaks_min) E('story_peaks', `${peaks.length} beats flagged peak (min ${G.peaks_min}): mark the emotional high points so the edit can punch them`);
  for (const j of ['turn', 'payoff']) { const i = jobs.indexOf(j); if (i >= 0 && !tl.beats[i].peak) E('story_peaks', `the "${j}" beat (${i}) must be a peak`); }
  if (!tl.sfx.some(e => e.t <= G.early_event_s) && !S[0].intent.move?.kind?.startsWith('snap')) E('hook_event', `nothing happens in the first ${G.early_event_s} s (no sound effect, snap or effect): open on an event`);
  // ---------- edit rhythm
  m.shots = S.length; m.cuts_per_10s = +(S.length / D * 10).toFixed(1); m.mean_shot = +(D / S.length).toFixed(2);
  if (m.cuts_per_10s < G.cuts_per_10s[0]) E('cut_rate', `${m.cuts_per_10s} cuts per 10 s (min ${G.cuts_per_10s[0]}; the references run 5.6-10.1): cut more, or shorten the long shots`);
  else if (m.cuts_per_10s > G.cuts_per_10s[1]) W('cut_rate', `${m.cuts_per_10s} cuts per 10 s is above ${G.cuts_per_10s[1]}: the viewer may not read it`);
  if (m.mean_shot > G.mean_shot_max) E('mean_shot', `mean shot ${m.mean_shot} s (max ${G.mean_shot_max})`);
  const dev = S.map((s, i) => deviceOf(s, S[i - 1])); m.devices = dev.reduce((a, d) => ((a[d] = (a[d] || 0) + 1), a), {});
  S.forEach((s, i) => { const d = dur(s); if (d > (s.hold ? G.hold_max : G.max_shot)) E('long_shot', `${d.toFixed(1)} s (max ${s.hold ? G.hold_max : G.max_shot}${s.hold ? '' : '; flag hold:true with a purpose for an emotional hold'})`, s.id); if (!s.purpose || s.purpose.length < 8) E('no_why', 'every shot needs a purpose (what the viewer learns or feels)', s.id); });
  // camera grammar (from the cinematic-skills review): geography first, and no run of same-size shots
  { const sz = s => s.intent.size === 'landmark' ? 'wide' : s.intent.size; let run = 1;
    const key = s => `${(s.intent.subjects || []).join('+')}|${sz(s)}`;   // the same person at the same size again and again reads as a slideshow: three of the last five shots
    S.forEach((s, i) => { if (i >= 4 && sz(s) !== 'wide' && S.slice(i - 4, i + 1).filter(t => key(t) === key(s)).length >= 3) W('repeat_shot', `${s.id}: ${key(s).replace('|', ' ')} is the third of the last five shots; cut to a reaction, the object or another person`, s.id); });
    S.forEach((s, i) => { run = i && sz(s) === sz(S[i - 1]) && sz(s) !== 'wide' ? run + 1 : 1; if (run === 3) W('size_run', `three ${sz(s)} shots in a row ending at ${s.id}: vary the size (wide, medium, close) so the cut means something`, s.id); });
    (tl.worlds || []).forEach((w, wi) => { const f = S.find(s => s.world === w.id && s.t0 >= w.t0 - 1e-6); if (f && wi > 0 && !['wide', 'landmark'].includes(f.intent.size) && !f.intent.newPlace) W('no_establish', `${f.id} opens a new place (${w.id}) on a ${f.intent.size} shot: open on a wide so the viewer knows where we are`, f.id); }); }
  const fxs = [...tl.hud.filter(h => ['flash', 'speedlines', 'vignette'].includes(h.kind)).map(h => h.t0), ...(tl.shakes || []).map(s => s.t0)].sort((a, b) => a - b); m.fx = fxs.length;
  const punches = dev.filter(d => d === 'snap' || d === 'punch').length; m.snap_punch = punches;
  if (punches < Math.floor(D / 12) * G.snap_punch_per_12s) E('no_punch', `${punches} snap/punch-in shots in ${D.toFixed(0)} s (min ${Math.floor(D / 12) * G.snap_punch_per_12s}): emphasis needs a closer cut or a snap zoom`);
  if (fxs.length < G.fx_min) E('no_fx', `${fxs.length} flash/shake/speed-line effects (min ${G.fx_min}): put them on the peaks`);
  if (fxs.length / D > G.fx_per_s_max) W('fx_overuse', `${fxs.length} effects in ${D.toFixed(0)} s is more than ${G.fx_per_s_max}/s: effects stop meaning anything`);
  for (const b of peaks) { const hit = fxs.some(t => t >= b.t0 - 0.2 && t <= b.t1) || S.some((s, i) => dev[i] === 'snap' && s.f0 / tl.fps >= b.t0 - 0.2 && s.f0 / tl.fps <= b.t1); if (!hit) E('peak_unmarked', `peak beat ${b.i} has no snap, flash, shake or speed lines`); }
  const fxIn = s => fxs.some(t => t >= s.f0 / tl.fps - 1e-6 && t < (s.f1 + 1) / tl.fps);   // a shot with a flash, shake or speed lines is not a plain cut
  let run = 0, maxRun = 0; dev.forEach((d, i) => { run = (d === 'cut' || d === 'recut') && !fxIn(S[i]) ? run + 1 : 0; maxRun = Math.max(maxRun, run); }); m.plain_run = maxRun;
  if (maxRun > G.plain_cut_run_max) W('plain_cuts', `${maxRun} plain cuts in a row (max ${G.plain_cut_run_max}): vary the size, add a push, punch-in or effect`);
  // ---------- who is in the frame
  const solo = S.filter(s => chars(s).length === 1).length; m.solo_share = +(solo / S.length).toFixed(2);
  if (m.solo_share < G.solo_share_min) E('solo_share', `only ${(m.solo_share * 100).toFixed(0)} % of shots show one character (min ${(G.solo_share_min * 100).toFixed(0)} %): when the line is about one person, show one person`);
  const crowd = S.filter(s => chars(s).length >= 3 && !s.crowd); m.unflagged_crowd = crowd.length;
  if (crowd.length > G.crowd_shots_max) E('crowd_shots', `${crowd.length} shots show 3+ characters without crowd:true (max ${G.crowd_shots_max}): ${crowd.map(s => s.id).join(', ')}`);
  // ---------- action density
  let moving = 0, rows = [];
  S.forEach((s, i) => { const who = chars(s)[0], d = dur(s); let e = null; if (who) { e = energy(tl, who, s.f0 / tl.fps, (s.f1 + 1) / tl.fps); if (e >= G.energy_min) moving++; else if (d >= 1.0 && !s.hold) E('static_subject', `${who} does nothing for ${d.toFixed(1)} s (action energy ${e.toFixed(2)} < ${G.energy_min}): give them an emote, gesture, walk or hop`, s.id); } else moving++;
    const t0 = s.f0 / tl.fps, t1 = (s.f1 + 1) / tl.fps, inFx = [...tl.hud.filter(h => ['flash', 'speedlines', 'vignette'].includes(h.kind) && h.t0 >= t0 - 1e-6 && h.t0 < t1).map(h => h.kind), ...(tl.shakes || []).filter(k => k.t0 >= t0 - 1e-6 && k.t0 < t1).map(() => 'shake')];
    const cap = tl.hud.filter(h => h.kind === 'caption' && h.t0 >= t0 - 0.05 && h.t0 < t1).map(h => h.text).join(' '); rows.push({ id: s.id, t0, d, who: s.intent.subjects.join('+'), size: s.intent.size, move: s.intent.move?.kind || '-', device: dev[i], fx: inFx.join(','), e, cap, why: s.purpose || '' }); });
  m.moving_share = +(moving / S.length).toFixed(2); if (m.moving_share < G.moving_share_min) E('moving_share', `${(m.moving_share * 100).toFixed(0)} % of shots have the subject doing something (min ${G.moving_share_min * 100} %)`);
  return { ok: !errors.length, errors, warns, metrics: m, rows };
}

export const storyboardMd = (r, title) => `# Storyboard / edit plan: ${title}\n\n${r.ok ? 'C1 PASS' : 'C1 FAIL'}  ${JSON.stringify(r.metrics)}\n\n| shot | t | dur | who | size | move | device | fx | energy | words | why |\n|---|---|---|---|---|---|---|---|---|---|---|\n${r.rows.map(x => `| ${x.id} | ${x.t0.toFixed(1)} | ${x.d.toFixed(1)} | ${x.who} | ${x.size} | ${x.move} | ${x.device} | ${x.fx} | ${x.e == null ? '-' : x.e.toFixed(1)} | ${x.cap} | ${x.why} |`).join('\n')}\n`;
