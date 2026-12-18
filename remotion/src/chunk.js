// Caption chunker: word timings in, caption chunks out. Plain ESM (no JSX) so node --test can import it.
// Accepts the blockcine voice/timing.json shape ({lines:[{words:[{word,start,end}]}]}), a flat [{word,start,end}] list,
// or the short form [{w,t0,t1}]. Times are seconds.

export const PRESETS = {
  punch: { max: 3, upper: true, key: true },    // 1-3 words, uppercase, bold, key word yellow, stroke
  soft: { max: 1, upper: false, key: false },   // one word, lowercase white, soft shadow
  sketch: { max: 3, upper: false, key: true },  // 1-3 words, lowercase, key word yellow, centred
};
// same list as engine/src/compile.js FW: a chunk never ends on one of these
export const SMALL = new Set('the a an and or but to of in on at for with from by as is was it its his her their my our your you i he she they we that this then so not no'.split(' '));
const GAP = 0.25, HOLD = 1.0;
const bare = w => w.toLowerCase().replace(/[^a-z0-9']/g, '');
const ends = w => /[.,?!;:]["')]*$/.test(w);

// flatten to [{word,start,end,lineEnd}]; the last word of each timing.json line counts as punctuated (real timing words are bare)
export function normalize(input) {
  const lines = Array.isArray(input) ? [input] : (input?.lines || []).map(l => l.words);
  return lines.flatMap(ws => ws.map((x, i) => ({ word: x.word ?? x.w, start: x.start ?? x.t0, end: x.end ?? x.t1, lineEnd: !Array.isArray(input) && i === ws.length - 1 })));
}

// break between word i and i+1: punctuation, end of a line, or a silence over 0.25 s
const brk = (W, i) => ends(W[i].word) || W[i].lineEnd || W[i + 1].start - W[i].end > GAP;

export function chunkWords(input, preset = 'punch') {
  const W = normalize(input), { max, key } = PRESETS[preset], out = [];
  let cur = [];
  for (let i = 0; i < W.length; i++) {
    cur.push(W[i]);
    const last = i === W.length - 1, b = last || brk(W, i);
    // a small word rides with the next word, unless a break follows it or the next word would overflow the cap
    const ride = !b && SMALL.has(bare(W[i].word)) && cur.length < max;
    if (b || cur.length >= max || (!ride && !nextFits(W, i, cur.length, max))) { out.push(cur); cur = []; }
  }
  if (cur.length) out.push(cur);
  return out.map((ws, k) => {
    const t1 = ws.at(-1).end, next = out[k + 1]?.[0].start ?? Infinity;
    return { words: ws.map(w => w.word.replace(/[.,?!;:"]/g, '')), t0: ws[0].start, t1: Math.max(t1, Math.min(next, t1 + HOLD)), key: key ? keyIndex(ws) : -1 };
  });
}

// can the next unit join this chunk? A unit is a run of small words plus the word they ride with (cut short by a break).
function nextFits(W, i, n, max) {
  let j = i + 1;
  while (SMALL.has(bare(W[j].word)) && j < W.length - 1 && !brk(W, j)) j++;
  return n + (j - i) <= max;
}

// key word: the longest non-small word (first on ties)
function keyIndex(ws) {
  let best = -1;
  ws.forEach((w, i) => { if (!SMALL.has(bare(w.word)) && (best < 0 || bare(w.word).length > bare(ws[best].word).length)) best = i; });
  return best;
}
