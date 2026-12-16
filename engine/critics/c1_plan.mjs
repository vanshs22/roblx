// C1 plan critic: story rubric + edit plan + action density. Runs on the compiled timeline BEFORE any camera is solved or frame rendered.
// Three tiers (critics/rules.mjs): ERROR blocks the render, WARN is a style number (costs score, never blocks), INFO is taste.
// Pacing numbers come from the pace profile (reel_short | episode | mystery_calm | action_burst | fantasy_epic) in data/reference-bands.json, not from constants here.
// Shots carry a purpose tag (hook, rule, reveal, reaction, payoff, dread, ...): holds and read-time are judged against the tag.
// A story card may waive ONE named rule with a written reason (bible.waivers); it shows in the report and costs score.
import { sampleCharacter } from '../src/timeline.js';
import { RULE_TIER, TAGS, HOLD_TAGS, NO_READ_TAGS, resolveGate, checkWaivers, bandFindings, score } from './rules.mjs';
const SZ = { wide: 0, landmark: 0, full: 1, medium: 2, face: 3 };
export const deviceOf = (s, p) => s.device || (s.intent.move?.auto ? 'cut' : s.intent.move?.kind === 'snap' ? 'snap' : s.intent.move?.kind === 'push' ? 'push' : s.intent.move?.kind === 'pull' ? 'pull' : s.intent.move?.kind === 'grow' ? 'rise'
  : p && p.intent.subjects.join() === s.intent.subjects.join() ? (SZ[s.intent.size] > SZ[p.intent.size] ? 'punch' : 'recut') : 'cut');

// How much the subject DOES in a shot (idle sway excluded): joint, root and scale travel, plus a small credit for a face swap.
export function energy(tl, id, t0, t1) {
  let e = 0, prev = null; const vec = t => { const s = sampleCharacter(tl, id, t, { idle: false }); return { v: [...s.pos.map(x => 3 * x), s.rotY, 2 * s.scale, ...Object.keys(s.joints).sort().flatMap(k => s.joints[k] || []), 3 * (s.ik.handL?.w || 0), 3 * (s.ik.handR?.w || 0)], face: s.faceName, k: Object.keys(s.joints).sort().join() }; };
  for (let t = t0; t <= t1 + 1e-6; t += 1 / 15) { const c = vec(t); if (prev) { if (prev.k === c.k) c.v.forEach((x, i) => (e += Math.abs(x - prev.v[i]))); if (prev.face !== c.face) e += 0.2; } prev = c; }
  return e;
}

// c1(tl, beats, planGate, banned, limits, { bible }): planGate is profiles.json plan_gate; the pace profile from the references is resolved here.
// Passing an already-resolved gate (an object with .bands) is also fine.
export function c1(tl, beats, planGate, banned = [], limits = {}, opts = {}) {
  const bible = opts.bible || {}, G = planGate.bands ? planGate : resolveGate(planGate, bible, tl.duration);
  const all = [], tierOf = rule => G.severity?.[rule] || RULE_TIER[rule] || 'warn';
  const add = (rule, msg, shot, tier) => all.push({ shot, rule, msg, tier: tier || tierOf(rule) });
  const E = (rule, msg, shot) => add(rule, msg, shot), W = (rule, msg, shot) => add(rule, msg, shot, 'warn'), I = (rule, msg, shot) => add(rule, msg, shot, 'info');
  const tag = s => s.tag || s.intent?.tag, isHold = s => s.hold || HOLD_TAGS.has(tag(s));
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
  for (const j of G.series || G.teaser ? [] : ['turn', 'payoff']) { const i = jobs.indexOf(j); if (i >= 0 && !tl.beats[i].peak) E('story_peaks', `the "${j}" beat (${i}) must be a peak`); }
  if (!tl.sfx.some(e => e.t <= G.early_event_s) && !S[0].intent.move?.kind?.startsWith('snap')) E('hook_event', `nothing happens in the first ${G.early_event_s} s (no sound effect, snap or effect): open on an event`);
  // ---------- edit rhythm (bands from the references for this pace profile)
  m.pace = G.pace; m.shots = S.length; m.cuts_per_10s = +((S.length - 1) / D * 10).toFixed(1); m.mean_shot = +(D / S.length).toFixed(2);
  const lens = S.map(dur).sort((a, b) => a - b); m.median_shot = +lens[Math.floor(lens.length / 2)].toFixed(2);
  for (const f of bandFindings({ cuts_per_10s: m.cuts_per_10s, median_shot: m.median_shot, duration: D, max_hold: 0 }, G)) add(f.rule, f.msg, undefined, f.tier);   // per-shot holds are judged below, with their tags
  const dev = S.map((s, i) => deviceOf(s, S[i - 1])); m.devices = dev.reduce((a, d) => ((a[d] = (a[d] || 0) + 1), a), {});
  { const tagged = S.filter(s => tag(s)).length; m.tagged_share = +(tagged / S.length).toFixed(2); if (tagged < S.length * 0.5) I('untagged', `${tagged} of ${S.length} shots have a purpose tag (${TAGS.join(', ')}): tagged shots are judged by what they are for`);
    S.forEach(s => { if (tag(s) && !TAGS.includes(tag(s))) W('tag_unknown', `tag "${tag(s)}" (use ${TAGS.join('|')})`, s.id); }); }
  S.forEach((s, i) => { const d = dur(s), warnAt = G.hold_warn * (isHold(s) ? 1.5 : 1);
    if (d > G.hold_hard) add('long_shot', `${d.toFixed(1)} s is longer than any hold in the references (max real hold ${(G.hold_hard / 2).toFixed(1)} s): cut it or give it something to do`, s.id, 'error');
    else if (d > warnAt) W('long_shot', `${d.toFixed(1)} s (${G.pace} holds up to ${G.hold_warn} s${isHold(s) ? ', x1.5 for a reveal/dread hold' : '; tag it reveal or dread, or flag hold:true, if the long hold is the point'})`, s.id);
    if (!s.purpose || s.purpose.length < 8) E('no_why', 'every shot needs a purpose (what the viewer learns or feels)', s.id); });
  // purpose checks: each tag says what the shot is for, so it is judged on that
  S.forEach(s => { const t = tag(s), t0 = s.f0 / tl.fps, d = dur(s);
    if (t === 'hook' && t0 > G.hook_s) W('hook_late', `a hook shot starts at ${t0.toFixed(1)} s (hook within ${G.hook_s} s)`, s.id);
    if (t === 'payoff' && t0 / D < 0.55) W('payoff_early', `a payoff shot at ${(100 * t0 / D).toFixed(0)} % of the film (payoffs land at 55-95 %)`, s.id);
    if (t === 'reaction' && (!['face', 'medium'].includes(s.intent.size) || d > 2.6)) W('reaction_shape', `a reaction shot should be a face or medium shot under 2.6 s (this is ${s.intent.size}, ${d.toFixed(1)} s)`, s.id);
    if (t === 'rule' && !(s.intent.insert || s.intent.subjects.length) ) W('rule_shape', 'a rule shot should show the rule (an insert or the person it binds)', s.id); });
  { const tags = S.map(tag); if (tags.some(Boolean) && !tags.slice(0, 3).includes('hook') && !tags.slice(0, 3).includes('rule')) I('untagged', 'none of the first three shots is tagged hook or rule'); }

  // camera grammar (from the cinematic-skills review): geography first, and no run of same-size shots
  { const sz = s => s.intent.size === 'landmark' ? 'wide' : s.intent.size; let run = 1;
    S.forEach((s, i) => { run = i && sz(s) === sz(S[i - 1]) && sz(s) !== 'wide' ? run + 1 : 1; if (run === 3) W('size_run', `three ${sz(s)} shots in a row ending at ${s.id}: vary the size (wide, medium, close) so the cut means something`, s.id); });
    (tl.worlds || []).forEach((w, wi) => { const f = S.find(s => s.world === w.id && s.t0 >= w.t0 - 1e-6); if (f && wi > 0 && !['wide', 'landmark'].includes(f.intent.size) && !f.intent.newPlace) W('no_establish', `${f.id} opens a new place (${w.id}) on a ${f.intent.size} shot: open on a wide so the viewer knows where we are`, f.id); }); }
  const fxs = [...tl.hud.filter(h => ['flash', 'speedlines', 'vignette', 'wash'].includes(h.kind)).map(h => h.t0), ...(tl.shakes || []).map(s => s.t0), ...(tl.whips || []).map(w => w.f / tl.fps)].sort((a, b) => a - b); m.fx = fxs.length;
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
  S.forEach((s, i) => { const who = chars(s)[0], d = dur(s); let e = null; if (who) { e = energy(tl, who, s.f0 / tl.fps, (s.f1 + 1) / tl.fps); if (e >= G.energy_min) moving++; else if (HOLD_TAGS.has(tag(s)) || tag(s) === 'reaction') moving++;   // a reveal, a dread hold or a reaction may be still on purpose
      else if (d >= 1.0 && !s.hold) add('static_subject', `${who} does nothing for ${d.toFixed(1)} s (action energy ${e.toFixed(2)} < ${G.energy_min}): give them an emote, gesture, walk or hop, or tag the shot reveal/dread/reaction if the stillness is the point`, s.id, d > G.hold_warn ? 'error' : 'warn'); } else moving++;
    const t0 = s.f0 / tl.fps, t1 = (s.f1 + 1) / tl.fps, inFx = [...tl.hud.filter(h => ['flash', 'speedlines', 'vignette', 'wash'].includes(h.kind) && h.t0 >= t0 - 1e-6 && h.t0 < t1).map(h => h.kind), ...(tl.shakes || []).filter(k => k.t0 >= t0 - 1e-6 && k.t0 < t1).map(() => 'shake')];
    const cap = tl.hud.filter(h => h.kind === 'caption' && h.t0 >= t0 - 0.05 && h.t0 < t1).map(h => h.text).join(' '); rows.push({ id: s.id, t0, d, who: s.intent.subjects.join('+'), size: s.intent.size, move: s.intent.move?.kind || '-', device: dev[i], fx: inFx.join(','), e, cap, why: s.purpose || '' }); });
  m.moving_share = +(moving / S.length).toFixed(2); if (m.moving_share < G.moving_share_min) E('moving_share', `${(m.moving_share * 100).toFixed(0)} % of shots have the subject doing something (min ${G.moving_share_min * 100} %)`);
  // ---------- waiver (one named rule, written reason): moved out of the findings, listed, and charged
  const wv = checkWaivers(bible); for (const p of wv.problems) all.push({ rule: p.rule, msg: p.msg, tier: 'error' });
  const waived = []; if (wv.waiver) { const w = wv.waiver, hit = all.filter(f => f.rule === w.rule && (!w.shot || f.shot === w.shot)); for (const f of hit) { all.splice(all.indexOf(f), 1); waived.push({ ...f, tier: 'waived', was: f.tier, reason: w.reason }); }
    all.push({ rule: 'waiver_used', tier: 'info', msg: `rule "${w.rule}" waived (${hit.length} finding${hit.length === 1 ? '' : 's'}): ${w.reason}` }); }
  m.waivers = (bible.waivers || []).length;
  const errors = all.filter(f => f.tier === 'error'), warns = all.filter(f => f.tier === 'warn'), infos = all.filter(f => f.tier === 'info');
  return { ok: !errors.length, errors, warns, infos, waived, score: score({ errors, warns, waived }), metrics: m, rows };
}

export const storyboardMd = (r, title) => `# Storyboard / edit plan: ${title}\n\n${r.ok ? 'C1 PASS' : 'C1 FAIL'}  ${JSON.stringify(r.metrics)}\n\n| shot | t | dur | who | size | move | device | fx | energy | words | why |\n|---|---|---|---|---|---|---|---|---|---|---|\n${r.rows.map(x => `| ${x.id} | ${x.t0.toFixed(1)} | ${x.d.toFixed(1)} | ${x.who} | ${x.size} | ${x.move} | ${x.device} | ${x.fx} | ${x.e == null ? '-' : x.e.toFixed(1)} | ${x.cap} | ${x.why} |`).join('\n')}\n`;
