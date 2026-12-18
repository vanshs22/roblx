// Word plan: turn bible.hero rows into the shots that put each spoken noun on screen at its word.
//
//   import { heroShots } from '../../../../engine/tools/wordplan.mjs';
//   B(0, { ..., shots: [ ...heroShots(bible.hero, { beat: 0, words: ['nine','oclock','i','watched','the','first','lamp','die'] }), ...otherShots ] })
//
// A hero row is { word, nth?, subject, kind?: 'object'|'face'|'person'|'place', size?, angle?, dur?, why? }. The shot starts on the word
// (compile.js subtracts a 2-frame lead), holds the subject alone (insert + anchor:false, so no neighbour dilutes the frame) and is tagged so
// the read-time and min-shot rules treat it as an insert. C16 then measures the result: subject on screen, big enough, on time.
const SIZE = { object: 'landmark', place: 'wide', person: 'full', face: 'face' };
export function heroShots(hero = [], opts = {}) {
  const only = opts.words?.map(w => String(w).toLowerCase().replace(/[^a-z0-9]/g, ''));   // restrict to the words of one beat's line
  return hero.filter(h => !only || only.includes(String(h.word).toLowerCase().replace(/[^a-z0-9]/g, ''))).map(h => {
    const kind = h.kind || 'object', size = h.size || SIZE[kind] || 'landmark', at = `w:${h.word}${h.nth > 1 ? '#' + h.nth : ''}`;
    return { subjects: [h.subject], size, angle: h.angle || (kind === 'object' ? 'low' : 'eye'), at, insert: true, anchor: false, ...(kind === 'face' ? { crop: true } : {}), ...(h.lens ? { lens: h.lens } : {}),
      move: h.move ?? { kind: 'push', amount: 0.05 }, tag: h.tag || (kind === 'face' ? 'reaction' : 'insert'), purpose: h.why || `the picture for "${h.word}": ${h.subject}`, ...(h.whip ? { whip: true } : {}) };
  });
}
