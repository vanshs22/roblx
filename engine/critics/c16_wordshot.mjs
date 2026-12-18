// C16 word-to-picture critic: every spoken noun the story declares has its picture on screen, big enough, starting on the word.
//
// Why: in the references every spoken noun gets its own hero shot at the moment it is said ("town" -> the town, "bunker" -> the hatch,
// "clock strikes ten" -> the clock face). Our 10 s teaser said "lamp die" over a man in a black suit while the lamp was a speck.
// C0/C8 only asked "is the noun anywhere in some frame within 1 s"; nothing measured how large it was or when it appeared.
//
// bible.hero = [{ word, nth?, subject, part?, min_h?, why? }]   (the word plan: written by tools/plan_words.mjs or by hand, see references/word-plan.md)
//   word     the spoken word (lowercase, as in voice/timing.json); nth = which occurrence (default 1)
//   subject  character id, landmark id (lamp4), or prop id: what the viewer must SEE while the word is said
//   part     which box to measure: 'full' (default for characters), 'head' (faces, landmark tops), 'upper'
//   min_h    smallest visible height as a fraction of the frame height (defaults below)
// Tiers: a declared row that fails is an ERROR (the author promised this picture); an undeclared picture-worthy word is a WARN.
import { sampleCamera } from '../src/timeline.js'; import { camFrame, screenBox, corners } from '../src/camera.js'; import { makeBoxes } from '../src/boxes.js';

export const HERO_MIN = { upper: { part: 'upper', min_h: 0.3 }, character: { part: 'full', min_h: 0.4 }, face: { part: 'head', min_h: 0.2 }, landmark: { part: 'head', min_h: 0.18 }, prop: { min_h: 0.15 } };
const low = x => String(x).toLowerCase().replace(/[^a-z0-9_']/g, '').replace(/'s$/, ''), plain = x => low(x).replace(/'/g, '');
const LAG_MAX = 0.25, HOLD_MIN = 0.4;   // a shot may start up to 0.25 s after its word starts; the hero stays up at least 0.4 s (or until the word ends)

export function c16(tl, bible = {}, opts = {}) {
  const errors = [], warns = [], rows = [], m = { rows: 0, ok: 0, undeclared: 0, skipped: [] };
  const S = tl.shots || [], fps = tl.fps || 30, ch = tl.characters || {}, sets = opts.worldSets || {}, lines = opts.timing?.lines;
  if (!lines) { m.skipped.push('no voice timing'); return { ok: true, errors, warns, rows, metrics: m }; }
  if (!S.some(s => tl.tracks?.['cam.pos'])) { m.skipped.push('no solved camera'); return { ok: true, errors, warns, rows, metrics: m }; }
  const words = lines.flatMap(l => (l.words || []).map(w => ({ w: plain(w.word), t: w.start, e: w.end }))), hero = bible.hero || [];
  const B = makeBoxes(tl, sets, true), shotAt = t => S.find(s => s.f0 / fps <= t + 1e-6 && (s.f1 + 1) / fps > t + 1e-6);
  const camAt = f => { const k = sampleCamera(tl, f / fps); return k && camFrame(k.pos, k.target, k.fov, k.roll); };
  const kindOf = id => ch[id] ? 'character' : Object.values(sets).some(w => w.landmarks?.[id]) ? 'landmark' : tl.props?.[id] ? 'prop' : null;
  const vis = (c, bx) => { if (!c) return 0; const sb = screenBox(c, corners(bx)); if (!sb.valid || sb.x1 < -1 || sb.x0 > 1) return 0; return Math.max(0, Math.min(sb.y1, 1) - Math.max(sb.y0, -1)) / 2; };
  const E = (rule, msg, shot) => errors.push({ shot, rule, msg }), W = (rule, msg, shot) => warns.push({ shot, rule, msg });

  for (const r of hero) {
    const nth = r.nth || 1, hits = words.filter(x => x.w === plain(r.word)), w = hits[nth - 1], kind = kindOf(r.subject), row = { word: r.word, nth, subject: r.subject, kind };
    m.rows++; rows.push(row);
    if (!w) { E('word_hero_unspoken', `hero row "${r.word}"${nth > 1 ? ' #' + nth : ''} is never spoken (words: ${hits.length} matches): fix the word plan or the line`); row.status = 'unspoken'; continue; }
    if (!kind) { E('word_hero_subject', `hero row "${r.word}": subject "${r.subject}" is not a character, landmark or prop in this film`); row.status = 'bad_subject'; continue; }
    const s = shotAt(w.t + 0.02); row.t = +w.t.toFixed(2); row.shot = s?.id;
    if (!s) { E('word_hero_missing', `"${r.word}" at ${w.t.toFixed(2)} s: no shot is running`); row.status = 'no_shot'; continue; }
    const subj = s.intent?.subjects || [], lag = s.f0 / fps - w.t, def = kind === 'character' && (r.part === 'head' || s.intent?.size === 'face') ? HERO_MIN.face : HERO_MIN[kind];
    const part = r.part || def.part || 'full', min_h = r.min_h ?? (kind === 'character' && part === 'upper' ? HERO_MIN.upper.min_h : def.min_h); row.lag = +lag.toFixed(2); row.min_h = min_h;
    if (!subj.includes(r.subject)) { E('word_hero_missing', `"${r.word}" is said at ${w.t.toFixed(2)} s over shot ${s.id}, which shows ${subj.join('+') || 'nothing'}: the picture for "${r.word}" is ${r.subject}. Cut to ${r.subject} on the word (shot at w:${r.word}${nth > 1 ? '#' + nth : ''}, insert:true, anchor:false)`, s.id); row.status = 'wrong_subject'; continue; }
    const f0 = Math.max(s.f0, Math.round(w.t * fps)), f1 = Math.min(s.f1, Math.round(Math.max(w.e, w.t + HOLD_MIN) * fps)), hs = [];
    for (let f = f0; f <= f1; f += 2) { const e = B.at(f)[r.subject]; if (kind === 'prop') { const p = B.propAt(r.subject, f / fps), q = (tl.props[r.subject].size_m || 0.3) / 2; hs.push(vis(camAt(f), { min: { x: p[0] - q, y: p[1] - q, z: p[2] - q }, max: { x: p[0] + q, y: p[1] + q, z: p[2] + q } })); } else if (e?.[part]) hs.push(vis(camAt(f), e[part])); else hs.push(0); }
    hs.sort((a, b) => a - b); const h = hs.length ? hs[hs.length >> 1] : 0; row.h = +h.toFixed(2);
    let bad = false;
    if (h < min_h) { bad = true; E('word_hero_small', `"${r.word}" at ${w.t.toFixed(2)} s: ${r.subject} fills only ${(h * 100).toFixed(0)} % of the frame height (min ${(min_h * 100).toFixed(0)} %): the viewer cannot see what the narrator says. Move the camera closer / use a tighter size / drop the foreground`, s.id); }
    if (lag > LAG_MAX) { bad = true; E('word_hero_late', `"${r.word}" is said at ${w.t.toFixed(2)} s but its shot ${s.id} starts ${lag.toFixed(2)} s later (max ${LAG_MAX}): the picture arrives after the word. Anchor the shot at w:${r.word}`, s.id); }
    const held = (s.f1 + 1) / fps - w.t; if (held < Math.min(HOLD_MIN, w.e - w.t + 0.05)) { bad = true; W('word_hero_short', `${r.subject} is up for ${held.toFixed(2)} s after "${r.word}" (min ${HOLD_MIN}): too brief to register`, s.id); }
    row.status = bad ? 'fail' : 'ok'; if (!bad) m.ok++;
  }

  // Picture-worthy words nobody declared: a character name, a landmark kind or a prop kind that is spoken without a hero row.
  const declared = new Set(hero.map(r => plain(r.word))), vocab = new Map();
  for (const id of Object.keys(ch)) vocab.set(plain(id), id); for (const [id, p] of Object.entries(tl.props || {})) { vocab.set(plain(id), id); if (p.kind) vocab.set(plain(p.kind), id); }
  for (const w of Object.values(sets)) for (const id of Object.keys(w.landmarks || {})) vocab.set(id.replace(/\d+$/, ''), id);
  for (const x of new Set(words.map(x => x.w))) if (vocab.has(x) && !declared.has(x)) { m.undeclared++; W('word_hero_undeclared', `"${x}" is spoken but the word plan has no hero row for it (candidate subject: ${vocab.get(x)}): declare what the viewer sees when "${x}" is said`); }
  m.coverage = m.rows ? +(m.ok / m.rows).toFixed(2) : null;
  return { ok: !errors.length, errors, warns, rows, metrics: m };
}

export const wordshotMd = r => ['# C16 word-to-picture', '', '| word | said at | subject | shot | visible height | lag (s) | status |', '|---|---|---|---|---|---|---|', ...r.rows.map(x => `| ${x.word}${x.nth > 1 ? ' #' + x.nth : ''} | ${x.t ?? '-'} | ${x.subject} | ${x.shot ?? '-'} | ${x.h !== undefined ? (x.h * 100).toFixed(0) + ' %' : '-'} (min ${x.min_h !== undefined ? (x.min_h * 100).toFixed(0) + ' %' : '-'}) | ${x.lag ?? '-'} | ${x.status} |`), '', ...r.errors.map(e => `- ERROR ${e.shot || ''} ${e.rule}: ${e.msg}`), ...r.warns.map(e => `- warn ${e.shot || ''} ${e.rule}: ${e.msg}`)].join('\n');
