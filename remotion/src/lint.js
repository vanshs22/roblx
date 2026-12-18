// Card lint: pure function, cards [{kind, from, dur (frames), title?, label?, lines?}], cuts = frame numbers where a new shot starts.
// Returns [{rule, card, msg}]; an empty list means the cards pass. Text lines = title + label + body lines.
export function lintCards(cards, fps, cuts = []) {
  const out = [], add = (rule, card, msg) => out.push({ rule, card, msg });
  const order = cards.map((c, i) => i).sort((a, b) => cards[a].from - cards[b].from);
  cards.forEach((c, i) => {
    const s = c.dur / fps, words = (c.title || '').split(/\s+/).filter(Boolean).length, lines = [c.title, c.label, ...(c.lines || [])].filter(Boolean).length;
    if (s < 1 || s > 3) add('duration', i, `card ${i} lasts ${s.toFixed(2)} s, keep it 1-3 s`);
    if (words > 5) add('title-words', i, `card ${i} title has ${words} words, max 5`);
    if (lines > 3) add('lines', i, `card ${i} has ${lines} text lines, max 3`);
    for (const f of cuts) if (c.from < f && f < c.from + c.dur) add('cut', i, `card ${i} (frames ${c.from}-${c.from + c.dur}) crosses the cut at ${f}`);
  });
  order.slice(1).forEach((i, k) => { const p = cards[order[k]]; if (p.from + p.dur > cards[i].from) add('overlap', i, `card ${i} starts at ${cards[i].from} before card ${order[k]} ends at ${p.from + p.dur}`); });
  return out;
}
