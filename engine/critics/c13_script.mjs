// C13 script critic (Phase 2): the voice of the references, checked on beats.json (+ voice/timing.json when it exists).
//   voice      first person, past tense, short fragments of 2-6 words (the references speak in clipped lines: "I ran. Another lamp died.")
//   hook       the first sentence ends within 3 s (ERROR over 6 s)
//   structure  hook, rule, example, consequence, twist, then a cliffhanger or withheld reveal, in that order
//   series     a "Part N" tag and an end card (bible.part, bible.end_card)
//   cliffhanger the last line withholds something (a question, a cut-off, "until", a new threat) instead of closing the story
// Tiers as C1: structure holes WARN (hook missing is C1's ERROR); all numbers WARN; taste INFO. Rule names carry a script_ prefix so a waiver can name them.
const SENT = /(?<=[.!?\u2026])\s+|\s+[\u2014;]\s+/, FRAG = /(?<=[.!?\u2026,:;])\s+|\s+[\u2014\u2013]\s+/;
const words = s => s.trim().split(/\s+/).filter(Boolean), strip = s => s.replace(/["\u201c\u201d]([^"\u201c\u201d]*)["\u201c\u201d]/g, ' ');   // dialogue in quotes is not narration
const FIRST = /\b(i|i'm|i've|i'd|i'll|my|me|mine|myself|we|we're|our|us|ours)\b/i;
const PAST_IRREG = new Set('was were had did went ran came saw said told took made knew thought felt heard found left kept got gave stood sat held fell brought began won lost met sent built bought caught taught woke wrote spoke drove rose broke chose threw grew flew sang swam hid hit cut put let set shut slept sold swept stuck swung wept'.split(' '));
const PRESENT = /\b(is|are|am|has|have|does|do|goes|go|comes|come|runs|run|says|say|sees|see|gets|get|makes|make|knows|know|walks|walk|lives|live|means|mean|stays|stay|turns|turn)\b/i;
const isPast = s => words(s.toLowerCase().replace(/[^a-z' ]/g, '')).some(w => PAST_IRREG.has(w) || (/ed$/.test(w) && w.length > 3 && !/^(need|speed|feed|seed|bleed|indeed|red|bed|shed|embed)$/.test(w)));
const STAGE = { hook: 'hook', rule: 'rule', cost: 'consequence', consequence: 'consequence', love: 'example', want: 'example', example: 'example', crisis: 'consequence', try: 'example', push: 'consequence', turn: 'twist', twist: 'twist', payoff: 'twist', button: 'cliffhanger', cliffhanger: 'cliffhanger', reveal: 'twist' };
const ORDER = ['hook', 'rule', 'example', 'consequence', 'twist', 'cliffhanger'];

export function c13(beats, timing = null, bible = {}, gate = {}) {
  const warns = [], infos = [], errors = [], m = {}, W = (rule, msg, beat) => warns.push({ rule, msg, beat, tier: 'warn' }), I = (rule, msg) => infos.push({ rule, msg, tier: 'info' });
  // ---- fragments
  const frags = beats.flatMap((b, bi) => strip(b.line).split(FRAG).map(f => f.trim()).filter(f => /[a-z0-9]/i.test(f)).map(f => ({ bi, text: f, n: words(f).length, job: b.job })));
  const short = frags.filter(f => f.n >= 2 && f.n <= 6).length / frags.length, long = frags.filter(f => f.n > 12);
  m.fragments = frags.length; m.fragment_share = +short.toFixed(2); m.longest_fragment = Math.max(...frags.map(f => f.n)); m.mean_fragment = +(frags.reduce((a, f) => a + f.n, 0) / frags.length).toFixed(1);
  if (short < 0.6) W('script_fragments', `${(short * 100).toFixed(0)} % of fragments are 2-6 words (want 60 % or more); the references speak in clipped lines. Longest: "${frags.reduce((a, f) => (f.n > a.n ? f : a)).text.slice(0, 70)}"`);
  for (const f of long.slice(0, 3)) W('script_long_fragment', `a ${f.n}-word fragment: "${f.text.slice(0, 70)}": break it up`, beats[f.bi].id);
  // ---- person and tense (narration only; the hook and rule beats may state the rule in present tense)
  const sents = beats.flatMap((b, bi) => strip(b.line).split(SENT).map(t => ({ t: t.trim(), bi, job: b.job })).filter(s => words(s.t).length >= 2));
  const first = sents.filter(s => FIRST.test(s.t)).length / sents.length; m.first_person_share = +first.toFixed(2);
  if (first < 0.35) W('script_person', `${(first * 100).toFixed(0)} % of sentences are first person (want 35 % or more): the narrator is in the story ("I ran", "my sister")`);
  const body = sents.filter(s => !['hook', 'rule'].includes(s.job) && s.bi > 1), nonPast = body.filter(s => !isPast(s.t) && PRESENT.test(s.t)).length / Math.max(1, body.length); m.non_past_share = +nonPast.toFixed(2);
  if (nonPast > 0.3) W('script_tense', `${(nonPast * 100).toFixed(0)} % of story sentences read as present tense (max 30 %): tell it in past tense after the rule`);
  // ---- hook within 3 s
  const l0 = timing?.lines?.[0], first1 = strip(beats[0].line).split(SENT)[0];
  let hookT; if (l0?.words?.length) { const n = words(first1).length; hookT = l0.words[Math.min(n, l0.words.length) - 1].end; } else hookT = words(first1).length / 3.6;   // 215 wpm = 3.6 words/s when there is no voice yet
  m.hook_s = +hookT.toFixed(1); if (hookT > 6) errors.push({ rule: 'script_hook_late', msg: `the first sentence ends at ${hookT.toFixed(1)} s (max 6 s, aim for 3): a stranger must hear the premise before they scroll`, tier: 'error' }); else if (hookT > 3.5) W('script_hook_late', `the first sentence ends at ${hookT.toFixed(1)} s (aim for 3 s)`);
  // ---- structure in order
  const stages = {}; beats.forEach((b, i) => { const s = STAGE[b.job]; if (s && stages[s] === undefined) stages[s] = i; }); m.stages = stages;
  const need = gate.teaser ? ['hook', 'rule', 'cliffhanger'] : ORDER;   // a teaser is hook, rule, cliffhanger
  for (const s of need) if (stages[s] === undefined) W('script_structure', `no beat does the "${s}" job (hook > rule > example > consequence > twist > cliffhanger; beat jobs: ${Object.keys(STAGE).join(', ')})`);
  const seq = need.filter(s => stages[s] !== undefined).map(s => stages[s]); if (seq.some((v, i) => i && v < seq[i - 1])) W('script_order', `the story beats come out of order (${need.filter(s => stages[s] !== undefined).map(s => `${s}@${stages[s]}`).join(', ')})`);
  // ---- cliffhanger / withheld reveal
  const last = beats.at(-1), lt = last.line.trim(), withheld = last.withheld || last.job === 'cliffhanger' || /[?\u2026\u2014]$|\.\.\.$/.test(lt) || /\b(until|but then|and then|still|yet|waiting|next|behind me|was there|wasn't alone|something)\b/i.test(lt);
  m.cliffhanger = !!withheld; if (!withheld) I('script_cliffhanger', 'the last line closes the story; a withheld reveal or an open threat gives people a reason to watch the next part (set beat.withheld:true if it is intended)');
  // ---- series tag and end card
  m.part = bible.part?.n ?? null; m.end_card = !!bible.end_card;
  if (!bible.part?.n) (gate.pace === 'reel_short' ? I : W)('script_part_tag', 'no "Part N" tag (bible.part = {"n": 1}): series Shorts open with it');
  if (!bible.end_card) (gate.pace === 'reel_short' || gate.teaser ? I : W)('script_end_card', 'no end card (bible.end_card = {"text": "Part 2 soon"}): ask for the next part on the last 2 s');
  m.score = Math.max(0, 100 - 20 * errors.length - 5 * warns.length);
  return { ok: !errors.length, errors, warns, infos, metrics: m, score: m.score };
}
