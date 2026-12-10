// C6 script critic: is the writing worth filming? Deterministic lints on beats.json (the narration). Errors stop the build before any voice is made.
// It cannot judge taste. The independent script-critic agent (agents/script-critic.md) does that; this catches the failures a checklist can see.
//   node critics/c6_script.mjs <storyDir>      or   import { c6 } from './c6_script.mjs'
import fs from 'node:fs'; import path from 'node:path';
const STOP = new Set('about after again also around because before being could every from have into just like made make more most much never only other over really some still than that their them then there these they this those very what when where which while with would your were been each even here know many must name should today town'.split(' '));
const ABSTRACT = ['somehow', 'really', 'very', 'suddenly', 'basically', 'literally', 'actually', 'amazing', 'incredible', 'awesome', 'crazy', 'insane', 'weird', 'strange', 'something', 'anything', 'everything', 'stuff', 'things', 'realized', 'realised', 'decided', 'little did', 'unbeknownst'];
const TELL = /\b(was|were|felt|feel|feeling|am|is|are)\s+(so\s+|very\s+|really\s+)?(scared|afraid|happy|sad|angry|nervous|excited|sure|proud|worried|terrified|surprised|shocked)\b/i;
const sentences = t => t.replace(/\b(Mr|Mrs|Ms|Dr|St)\./g, '$1').split(/(?<=[.!?])\s+/).map(s => s.trim()).filter(Boolean), wc = s => (s.match(/[A-Za-z0-9']+/g) || []).length;

export function c6(beats, limits = {}) {
  const errors = [], warns = [], E = (rule, msg) => errors.push({ shot: '', rule, msg }), W = (rule, msg) => warns.push({ shot: '', rule, msg });
  const text = beats.map(b => b.line).join(' '), S = sentences(text), n = S.map(wc), total = n.reduce((a, b) => a + b, 0), m = { sentences: S.length, words: total, first: n[0], last: n.at(-1) };
  // ---- hook
  const hook = S[0] || '', hookMax = limits.first_sentence_words_max || 20;
  if (n[0] > hookMax) E('hook_long', `the hook is ${n[0]} words (max ${hookMax}): a stranger must be able to repeat it after one hearing`);
  if (/^(so|okay|ok|hey|hi|hello|today|let me|welcome|guys|what if|have you ever|did you know|this is|i want to|in this video)\b/i.test(hook)) E('hook_throat', `the hook starts with throat-clearing ("${hook.split(' ').slice(0, 3).join(' ')}"): start on the strange fact itself`);
  const device = /^in this town/i.test(hook) || /\d/.test(hook) || /\b(every|never|nobody|no one|always|only|must|cannot|can't|forbidden|illegal|against the law|rule|banned|allowed|exactly|once a|each)\b/i.test(hook);
  if (!device) E('hook_flat', 'the hook states no rule, cost or oddity ("In this town, nobody...", a number, an absolute). It must make a stranger ask "why?" in 3 seconds');
  if (!/\b(kid|boy|girl|i|my|me|we|he|she|they|everyone|nobody|mom|dad|teacher|neighbor|neighbour|baker|mayor|man|woman|student|child|children|people|dog|cat)\b/i.test(S.slice(0, 3).join(' ')) && !/[a-z,;:]\s+(?!I\b)[A-Z][a-z]+/.test(S.slice(0, 3).join(' '))) W('hook_no_person', 'no person in the first three sentences: open on someone the viewer can follow');
  // ---- show, do not tell
  const abs = ABSTRACT.flatMap(w => (text.toLowerCase().match(new RegExp(`\\b${w}\\b`, 'g')) || []).map(() => w)); m.abstract = abs.length;
  if (abs.length > 3) W('abstract_words', `${abs.length} vague words (${[...new Set(abs)].slice(0, 6).join(', ')}): name the thing you would film instead`);
  const tells = S.filter(s => TELL.test(s)); if (tells.length > 1) W('tells_emotion', `${tells.length} sentences name a feeling instead of an action ("${tells[0].slice(0, 50)}"): show it (shaking hands, a dropped ball) and let the face carry the word`);
  for (const [i, b] of beats.entries()) if (/\b(moral|lesson|learned that|that's when i learned|the end)\b/i.test(b.line)) E('moral', `beat ${i} states a moral or says "the end": end on a fact or an image`);
  // ---- rhythm
  const sorted = [...n].sort((a, b) => a - b), med = sorted[Math.floor(sorted.length / 2)]; m.median = med;
  if (med > 9) W('long_sentences', `median sentence is ${med} words (spoken stories run 4-8): cut`); if (new Set(n).size <= 2 && n.length > 6) W('monotone', 'every sentence has about the same length: vary it, put a 2-word sentence before the turn');
  const short = n.filter(x => x <= 4).length / n.length; m.short_share = +short.toFixed(2); if (short < 0.15) W('no_short_sentences', `only ${(short * 100).toFixed(0)} % of sentences are 4 words or fewer (spoken shorts use 20-45 %)`);
  const opener = S.map(s => s.split(/\s+/)[0].toLowerCase()); for (let i = 1; i < opener.length; i++) if (opener[i] === opener[i - 1] && opener[i] !== 'in' && !['i', 'he', 'she', 'they', 'we'].includes(opener[i])) W('repeat_opener', `two sentences in a row start with "${opener[i]}" ("${S[i].slice(0, 30)}")`);
  if (total < 60) W('too_short', `${total} words: under about 60 there is no room for a turn`); if (total > 230) W('too_long', `${total} words is more than about 90 s of speech: cut to one idea`);
  // ---- plants and payoffs: a concrete word from the first 40 % returns in the last 30 %
  const toks = text.toLowerCase().match(/[a-z']{5,}/g) || [], cut1 = Math.floor(toks.length * 0.4), cut2 = Math.floor(toks.length * 0.7), early = new Set(toks.slice(0, cut1).filter(w => !STOP.has(w))), late = new Set(toks.slice(cut2).filter(w => !STOP.has(w)));
  m.callbacks = [...early].filter(w => late.has(w)); if (m.callbacks.length < 2) W('no_callback', `only ${m.callbacks.length} word(s) planted early return at the end: plant two clues in the first half and pay them off (a twist must make sense in hindsight)`);
  const jobs = beats.map(b => b.job); for (const j of ['hook', 'turn', 'payoff', 'button']) if (!jobs.includes(j)) E('missing_job', `no beat has job "${j}"`);
  if (jobs.includes('turn') && jobs.indexOf('turn') < beats.length * 0.4) W('early_turn', 'the turn lands before 40 % of the story: the middle will sag');
  if (/\?\s*$/.test(S.at(-1) || '')) W('ends_on_question', 'the last line is a question: end on a fact that re-colours the hook');
  const quotes = (text.match(/["“]/g) || []).length / 2; if (quotes > 9) W('quotes', `${quotes} quoted lines`);
  return { ok: !errors.length, errors, warns, metrics: m };
}

if (process.argv[1] === new URL(import.meta.url).pathname) {
  const dir = path.resolve(process.argv[2] || '.'), beats = JSON.parse(fs.readFileSync(path.join(dir, 'beats.json'))), r = c6(beats, { first_sentence_words_max: 20 });
  console.log(`C6 script: ${r.ok ? 'PASS' : 'FAIL'}`, JSON.stringify(r.metrics)); for (const e of r.errors) console.log(`  ERROR ${e.rule}: ${e.msg}`); for (const e of r.warns) console.log(`  warn ${e.rule}: ${e.msg}`);
  process.exit(r.ok ? 0 : 1);
}
