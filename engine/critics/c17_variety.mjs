// C17 variety, hook and payoff: the cut list must change picture, open on a character, and show every state change it names.
//
// Why: two independent reviewers watched the rendered v7 "Thirteen" and both found the same faults that every earlier critic passed:
// five near-identical clock-tower shots in a row (1-5 s), a hook with no face in it, six identical adjacent pairs, and a line
// ("the clock turned red") whose picture never changed colour. The references change subject, size or angle at nearly every cut and
// show the thing the narrator says changed. C14 scores variety as a ratio; C17 measures the worst run and the worst share.
//
//   subject_run     ERROR  more than 2 shots in a row on the same subject set (a third cut to the same picture is a repeat, not a cut)
//   subject_share   ERROR  one non-character subject is on screen for more than 25 % of the film
//   near_duplicate  WARN   two adjacent shots with the same subjects, size and angle (the viewer sees no cut)
//   hook_no_character WARN no character is the subject of any shot in the first 3 s (the references open on a face or a threat)
//   state_no_change ERROR  a state word (red, dark, open, ...) is said and nothing on the subject changes within -0.3..+0.6 s
//   state_no_change_door WARN a door word with no door act nearby ("nobody ever opened it" is a negation, so this one cannot be an error)
//   no_people_run   WARN   shots with no character in them add up to more than 3 s in a row (a clock, a lamp, an empty street). Viewers on the v7 panel left on exactly these stretches: "the story left the two characters for a clock and an empty street"
//   threat_absent   ERROR  bible.threat (a character id) is not the subject of any shot for more than 10 s (WARN above 7 s). Five scroll-panel rounds on v7: everyone who stayed was held by the black-eyed double, everyone who left did so in the 14.5 s it was off screen.
//   dead_air        ERROR  more than 6 s with no event in the world (lamp, tint, door, shake, flash, wash, effect, walk); WARN above 4 s. Cutting between shots is not an event: the picture must
//                          do something. Limits come from the scroll panel on v7 (3 of 4 viewers left at 8-10 s, inside a 6.3 s stretch of clock and face shots where nothing happened), not from a measurement of the references.
//   state_screen_only WARN the only change is a full-frame wash or flash (the object itself must change: a `tint`, `lamp`, `door` act)
export const RUN_MAX = 2, SHARE_MAX = 0.25, HOOK_S = 3, AIR_WARN = 4, AIR_MAX = 6, PEOPLE_GAP = 3, THREAT_WARN = 7, THREAT_MAX = 10;
const STATE = { red: 'tint', dark: 'lamp', dead: 'lamp', black: 'lamp', glowing: 'tint', glowed: 'tint', bright: 'tint', open: 'door', opened: 'door', opens: 'door', creaked: 'door', burst: 'tint', blue: 'tint', green: 'tint' };
// colour and light adjectives name a change only after a change verb ("turned red", "went dark"); "his eyes were black" or "a red car" describe, they do not change
const NEEDS_VERB = new Set(['red', 'dark', 'black', 'blue', 'green', 'bright', 'dead']), CHANGE_VERB = new Set(['turned', 'turn', 'turns', 'went', 'go', 'goes', 'gone', 'got', 'get', 'grew', 'became', 'become', 'fell', 'flickered', 'burned', 'glowed', 'burst']);
const key = s => [...(s.intent?.subjects || [])].sort().join('+');
const plain = x => String(x).toLowerCase().replace(/[^a-z0-9_]/g, '');

export function c17(tl, bible = {}, opts = {}) {
  const errors = [], warns = [], m = { longest_air_s: 0, longest_no_people_s: 0, shots: 0, longest_run: 0, worst_share: 0, worst_subject: null, near_duplicates: 0, hook_character_s: null, state_words: 0, state_ok: 0, skipped: [] };
  const S = tl.shots || [], fps = tl.fps || 30, ch = tl.characters || {}, E = (rule, msg, shot) => errors.push({ shot, rule, msg }), W = (rule, msg, shot) => warns.push({ shot, rule, msg });
  m.shots = S.length; if (!S.length) { m.skipped.push('no shots'); return { ok: true, errors, warns, metrics: m }; }
  const dur = tl.duration || (S.at(-1).f1 + 1) / fps;
  // longest run on one subject set
  let run = 1, best = 1, bestAt = 0; for (let i = 1; i < S.length; i++) { run = key(S[i]) === key(S[i - 1]) ? run + 1 : 1; if (run > best) { best = run; bestAt = i; } }
  m.longest_run = best;
  if (best > RUN_MAX) { const a = bestAt - best + 1; E('subject_run', `${best} shots in a row (${S[a].id}..${S[bestAt].id}, ${(S[a].f0 / fps).toFixed(1)}-${((S[bestAt].f1 + 1) / fps).toFixed(1)} s) show ${key(S[a]) || 'nothing'}: the viewer sees the same picture again. Allow ${RUN_MAX}; cut away to a character, a reaction or another object, then come back`, S[a].id); }
  // share of runtime per non-character subject
  const share = {}; for (const s of S) { const k = key(s); if (!k || (s.intent.subjects || []).some(x => ch[x])) continue; share[k] = (share[k] || 0) + (s.f1 + 1 - s.f0) / fps / dur; }
  for (const [k, v] of Object.entries(share)) if (v > m.worst_share) { m.worst_share = +v.toFixed(2); m.worst_subject = k; }
  if (m.worst_share > SHARE_MAX) E('subject_share', `${m.worst_subject} is on screen for ${(m.worst_share * 100).toFixed(0)} % of the film (limit ${SHARE_MAX * 100} %): one object cannot carry the picture; show its effect on people`);
  // adjacent shots that are the same picture
  for (let i = 1; i < S.length; i++) { const a = S[i - 1].intent || {}, b = S[i].intent || {}; if (key(S[i]) && key(S[i]) === key(S[i - 1]) && a.size === b.size && (a.angle || 'eye') === (b.angle || 'eye')) { m.near_duplicates++; W('near_duplicate', `${S[i - 1].id} and ${S[i].id} show ${key(S[i])} at the same size and angle: no visible cut`, S[i].id); } }
  // dead air: the longest stretch of film in which the world does nothing
  { const ts = [0, dur]; for (const l of tl.lamps || []) ts.push(l.t0); for (const x of [...(tl.tints || []), ...(tl.doors || []), ...(tl.shakes || []), ...(tl.effects || [])]) ts.push(x.t0 ?? x.t); for (const w of tl.walks || []) ts.push(w.t0);
    for (const h of tl.hud || []) if (['flash', 'wash', 'vignette', 'speedlines'].includes(h.kind)) ts.push(h.t0);
    ts.sort((a, b) => a - b); let g = 0;
    for (let i = 1; i < ts.length; i++) { const d = ts[i] - ts[i - 1], at = ts[i - 1]; g = Math.max(g, d);
      if (d > AIR_MAX) E('dead_air', `nothing in the world changes from ${at.toFixed(1)} to ${ts[i].toFixed(1)} s (${d.toFixed(1)} s, limit ${AIR_MAX} s): viewers scroll away here. Add a lamp, tint, door, shake or walk that the narration names, or cut the stretch`);
      else if (d > AIR_WARN) W('dead_air', `nothing in the world changes from ${at.toFixed(1)} to ${ts[i].toFixed(1)} s (${d.toFixed(1)} s, warn above ${AIR_WARN} s): give the picture an event`); }
    m.longest_air_s = +g.toFixed(1); }
  // places without people: consecutive shots with no character subject
  { let t0 = null, worst = 0, at = 0; for (const s of S) { const has = (s.intent?.subjects || []).some(x => ch[x]), a0 = s.f0 / fps, a1 = (s.f1 + 1) / fps;
      if (!has) { if (t0 === null) t0 = a0; if (a1 - t0 > worst) { worst = a1 - t0; at = t0; } } else t0 = null; }
    m.longest_no_people_s = +worst.toFixed(1);
    if (worst > PEOPLE_GAP) W('no_people_run', `${worst.toFixed(1)} s of shots with no character in them from ${at.toFixed(1)} s (limit ${PEOPLE_GAP} s): show who is looking at the clock, the lamp or the street`); }
  // the threat has to stay in the viewer's mind: it is a shot subject at least every THREAT_MAX seconds once it has first appeared (and by THREAT_MAX at the latest)
  if (bible.threat && ch[bible.threat]) { const at = S.filter(s => (s.intent?.subjects || []).includes(bible.threat)).map(s => s.f0 / fps); const seen = [0, ...at, dur].sort((x, y) => x - y); let g = 0, from = 0;
    for (let i = 1; i < seen.length; i++) if (seen[i] - seen[i - 1] > g) { g = seen[i] - seen[i - 1]; from = seen[i - 1]; }
    m.threat_gap_s = +g.toFixed(1);
    if (g > THREAT_MAX) E('threat_absent', `${bible.threat} (the threat) is not on screen from ${from.toFixed(1)} to ${(from + g).toFixed(1)} s (${g.toFixed(1)} s, limit ${THREAT_MAX} s): show it again (a shape at a window, a shadow, a reflection, a hand) so the viewer keeps waiting for it`);
    else if (g > THREAT_WARN) W('threat_absent', `${bible.threat} is off screen for ${g.toFixed(1)} s from ${from.toFixed(1)} s (warn above ${THREAT_WARN} s)`); }
  // hook
  const first = S.find(s => (s.intent?.subjects || []).some(x => ch[x]) && s.f0 / fps < HOOK_S); m.hook_character_s = first ? +(first.f0 / fps).toFixed(2) : null;
  if (!first && dur > HOOK_S + 1) W('hook_no_character', `no character is the subject of a shot in the first ${HOOK_S} s: open on a face or a threat in progress (references/variety-and-payoff.md)`);
  // state words need a visible change
  const lines = opts.timing?.lines;
  if (lines) {
    const iv = (kind, es) => es.map(e => ({ kind, t0: e.t0, t1: e.t1 ?? e.t0 })), ev = [...iv('tint', tl.tints || []), ...iv('lamp', tl.lamps || []), ...iv('door', tl.doors || [])];
    const screen = iv('screen', (tl.hud || []).filter(h => h.kind === 'wash' || h.kind === 'flash'));
    for (const l of lines) for (const [wi, w] of (l.words || []).entries()) {
      const k = plain(w.word), want = STATE[k]; if (!want) continue;
      if (NEEDS_VERB.has(k) && !(l.words || []).slice(Math.max(0, wi - 3), wi).some(p => CHANGE_VERB.has(plain(p.word)))) { m.state_described = (m.state_described || 0) + 1; continue; }
      m.state_words++;
      const near = e => e.t1 >= w.start - 0.3 && e.t0 <= w.start + 0.6;   // the change overlaps the word window
      if (ev.some(near)) { m.state_ok++; continue; }
      if (screen.some(near)) W('state_screen_only', `"${w.word}" at ${w.start.toFixed(2)} s: only a full-frame wash/flash marks it. Change the object itself ({act:'${want}'...}); a tint on the clock face reads, a pink frame does not`);
      else if (want === 'door') W('state_no_change_door', `"${w.word}" at ${w.start.toFixed(2)} s: no door swings near it. Fine if the line only mentions an old opening ("nobody ever opened it"); if the door opens now, add {act:'door'} at w:${w.word}`);
      else E('state_no_change', `"${w.word}" at ${w.start.toFixed(2)} s names a change but nothing on screen changes within -0.3..+0.6 s. Add a ${want} act at w:${w.word}`);
    }
  } else m.skipped.push('no voice timing: state words not checked');
  return { ok: !errors.length, errors, warns, metrics: m };
}
