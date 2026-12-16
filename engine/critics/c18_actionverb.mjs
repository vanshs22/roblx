// C18 action verbs and payoff order.
//
// Why: the v9 compare render said "lights the lamps" over a face with no flame, "keeps the dark away" with both arms down, "joking" over a straight face and
// "thank you" over normal eyes. The Drive-skill reference draws the verb: flame on "lamps", a raised arm on "keeps away", a laughing face on "joking", void eyes
// on "thank you". C16 only checks nouns; C17 only checks state words (red, dark, open). Nothing checked that an action verb has a picture.
//
//   ACTION_VERB_SHOWN   ERROR  a verb from the lexicon is spoken and, within -0.3..+0.8 s of it, the shot shows no matching evidence: a raised arm (shoulder joint key
//                              past 0.9 rad) or a face expression of a subject character, or a world event (lamp, effect, tint, door, shake)
//   PAYOFF_BEFORE_INTRO ERROR  bible.payoffs = [{subject, intro, payoff, intro_nth?, payoff_nth?}]: the payoff element is on screen (a shot subject) before the
//                              narrator introduces it, or its payoff word is spoken before its intro word, or the intro word is never spoken
//
// Ambient effects (embers, wind, rain) are NOT evidence for a light verb: only a lamp event, a flame or a burst is. Which evidence matched each verb is reported in metrics.evidence.
// A noun use of a verb word ("the lamps", "far away") can be waived per beat: bible.verb_waivers = [{ word, t? , shot? }] (word alone waives every use; t = spoken time +-0.2 s; shot = shot id). Waivers are counted in metrics.waived.
// The lexicon is data (VERBS below). A story can add or replace rows in bible.verbs: { word: { arm?: true, face?: [names], fx?: [kinds] } }.
export const VERBS = {
  // flame / light
  lamps: { fx: ['lamp', 'flame', 'burst', 'sparkle'], why: 'a flame or a lamp that lights' }, lights: { fx: ['lamp', 'flame', 'burst'] }, lit: { fx: ['lamp', 'flame', 'burst'] }, lighting: { fx: ['lamp', 'flame'] },
  flare: { fx: ['lamp', 'flame', 'burst'] }, flares: { fx: ['lamp', 'flame', 'burst'] }, burns: { fx: ['lamp', 'flame'] },
  // hand and arm
  keeps: { arm: true }, away: { arm: true }, stop: { arm: true }, stops: { arm: true }, points: { arm: true }, waves: { arm: true }, holds: { arm: true }, raised: { arm: true }, reached: { arm: true }, reaches: { arm: true },
  // face
  joking: { face: ['happy', 'smile', 'smirk', 'smug', 'cackle', 'evil_grin', 'void_grin', 'closed_smile', 'laugh'] }, laughed: { face: ['happy', 'cackle', 'smirk', 'void_grin', 'laugh'] }, laughing: { face: ['happy', 'cackle', 'void_grin', 'laugh'] },
  thank: { face: ['void', 'void_grin'] }, thanks: { face: ['void', 'void_grin'] },
  screamed: { face: ['scared', 'terror', 'gasp', 'mouth_o'] }, gasped: { face: ['gasp', 'mouth_o', 'scared', 'terror'] },
};
const plain = x => String(x).toLowerCase().replace(/[^a-z0-9_]/g, '');
export const STATIC_S = 1.5, ARM_RAISED = 0.9, WIN_BEFORE = 0.3, WIN_AFTER = 0.8;
const hold = (keys, t) => { let v; for (const k of keys || []) { if (k.t <= t + 1e-9) v = k; else break; } return v; };   // the key in force at t (keys are sorted by time)

export function c18(tl, bible = {}, opts = {}) {
  const errors = [], warns = [], m = { verbs: 0, shown: 0, waived: 0, payoffs: 0, skipped: [], evidence: [] }, S = tl.shots || [], fps = tl.fps || 30, ch = tl.characters || {}, tr = tl.tracks || {};
  const E = (rule, msg, shot) => errors.push({ shot, rule, msg }), lines = opts.timing?.lines;
  const words = (lines || []).flatMap(l => (l.words || []).map(w => ({ w: plain(w.word), t: w.start, e: w.end })));
  if (!lines) { m.skipped.push('no voice timing'); return { ok: true, errors, warns, metrics: m }; }
  const lex = { ...VERBS, ...(bible.verbs || {}) }, shotAt = t => S.find(s => s.f0 / fps <= t + 1e-6 && (s.f1 + 1) / fps > t + 1e-6);
  const armUp = (id, a, b) => ['L', 'R'].some(side => { const ks = tr[`${id}.j.shoulder${side}`] || [], mag = k => Math.max(...(k.v || [0]).map(Math.abs)), at = hold(ks, a);
    return (at && mag(at) >= ARM_RAISED) || ks.some(k => k.t >= a && k.t <= b && mag(k) >= ARM_RAISED); });
  const faceIs = (id, names, a, b) => { const ks = tr[`${id}.face`] || [], at = hold(ks, a); return (at && names.includes(at.expr)) || ks.some(k => k.t >= a && k.t <= b && names.includes(k.expr)); };
  const events = (kinds, a, b) => { const hit = e => (e.t1 ?? e.t0 ?? e.t) >= a && (e.t0 ?? e.t) <= b;
    if (kinds.includes('lamp') && (tl.lamps || []).some(l => l.to > 0 && hit(l))) return true;
    if ((tl.effects || []).some(e => kinds.includes(e.kind) && hit(e))) return true;
    return kinds.includes('tint') && (tl.tints || []).some(hit) || kinds.includes('door') && (tl.doors || []).some(hit) || kinds.includes('shake') && (tl.shakes || []).some(hit); };
  for (const w of words) {
    const row = lex[w.w]; if (!row) continue; m.verbs++;
    const a = w.t - WIN_BEFORE, b = w.t + WIN_AFTER, s = shotAt(w.t + 0.02); let ok = false, how = '';
    if ((bible.verb_waivers || []).some(x => plain(x.word) === w.w && (x.t == null || Math.abs(x.t - w.t) <= 0.2) && (!x.shot || x.shot === s?.id))) { m.waived++; m.evidence.push({ word: w.w, t: +w.t.toFixed(2), by: 'waived' }); continue; }
    const subj = (s?.intent?.subjects || []).filter(x => ch[x]), cast = subj.length ? subj : Object.keys(ch).filter(x => !(s?.hide || []).includes(x));
    if (row.fx && events(row.fx, a, b)) { ok = true; how = 'event'; }
    if (!ok && row.arm && cast.some(id => armUp(id, a, b))) { ok = true; how = 'arm'; }
    if (!ok && row.face && cast.some(id => faceIs(id, row.face, a, b))) { ok = true; how = 'face'; }
    if (ok) { m.shown++; m.evidence.push({ word: w.w, t: +w.t.toFixed(2), by: how }); continue; }
    const want = [row.fx && `a ${row.fx.slice(0, 3).join('/')} event`, row.arm && 'a raised arm', row.face && `a ${row.face.slice(0, 3).join('/')} face`].filter(Boolean).join(' or ');
    E('ACTION_VERB_SHOWN', `"${w.w}" is said at ${w.t.toFixed(2)} s (shot ${s?.id ?? 'none'}) and the picture does not do it: expected ${want} within -${WIN_BEFORE}..+${WIN_AFTER} s. Add the gesture, face or effect at w:${w.w}, or waive a noun use with bible.verb_waivers`, s?.id);
  }
  // payoff order
  const firstSaid = (word, nth = 1) => words.filter(x => x.w === plain(word))[nth - 1];
  for (const p of bible.payoffs || []) {
    m.payoffs++; const intro = firstSaid(p.intro, p.intro_nth || 1), pay = firstSaid(p.payoff, p.payoff_nth || 1), seen = S.find(s => (s.intent?.subjects || []).includes(p.subject));
    if (!intro) { E('PAYOFF_BEFORE_INTRO', `payoff "${p.subject}": the intro word "${p.intro}" is never spoken, so the audience is never told what ${p.subject} is before the payoff`); continue; }
    if (seen && seen.f0 / fps < intro.t - 0.3) E('PAYOFF_BEFORE_INTRO', `${p.subject} is on screen at ${(seen.f0 / fps).toFixed(2)} s (shot ${seen.id}) but is only introduced at "${p.intro}" ${intro.t.toFixed(2)} s: the viewer sees the payoff before the set-up. Move the shot after the intro or hide ${p.subject} until then`, seen.id);
    if (pay && pay.t < intro.t) E('PAYOFF_BEFORE_INTRO', `the payoff word "${p.payoff}" (${pay.t.toFixed(2)} s) comes before the intro word "${p.intro}" (${intro.t.toFixed(2)} s) for ${p.subject}`);
  }
  // a moving effect (embers, flames, rain, wind) or a walking crowd in every shot longer than 1.5 s (Drive-skill lesson; WARN: not every shot needs one, but a still street reads as dead)
  m.static_shots = 0; for (const s of S) { const a = s.f0 / fps, b = (s.f1 + 1) / fps; if (b - a <= STATIC_S) continue;
    const moving = (tl.effects || []).some(e => ['embers', 'wind', 'rain', 'trail', 'burst', 'sparkle'].includes(e.kind) && e.t1 > a && e.t0 < b) || (tl.walks || []).some(w => (w.t1 ?? w.t0 + 1) > a && w.t0 < b) || (tl.lamps || []).some(l => l.t1 > a && l.t0 < b);
    if (!moving) { m.static_shots++; warns.push({ shot: s.id, rule: 'SHOT_NO_MOTION_FX', msg: `shot ${s.id} runs ${(b - a).toFixed(1)} s with no moving effect, walk or lamp change: add embers, wind or a crowd` }); } }
  return { ok: !errors.length, errors, warns, metrics: m };
}
