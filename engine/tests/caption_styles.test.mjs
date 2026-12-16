// Caption style presets (bible.caption_style) and key-word colour roles (bible.caption_roles / caption_colors). The default must stay today's phrase captions.
import assert from 'node:assert/strict';
import { captionChunks, placeCaptions } from '../src/compile.js'; import { drawHud } from '../src/hud.js';
const line = (text, t = 0) => { let s = t; const words = text.split(' ').map(w => { const x = { word: w.replace(/[^A-Za-z']/g, ''), start: s, end: s + 0.28 }; s += 0.3; return x; }); return { text, words, end: words.at(-1).end }; };
const L = [line('The lamp went out. I yelled, Dad come back! He ran in the dark')], keys = ['lamp', 'dark', 'dad'], nWords = L[0].words.length;
// default = phrase, unchanged: no style fields, same chunks as an explicit phrase
const def = captionChunks(L, keys), phrase = captionChunks(L, keys, undefined, { style: 'phrase' });
assert.deepEqual(def, phrase); assert.ok(def.every(c => !('style' in c) && !('size' in c) && !('caps' in c)), 'phrase items gained fields: ' + JSON.stringify(def));
assert.ok(def.some(c => c.text.split(' ').length > 1), 'phrase chunks hold several words');
// oneword: one word per card, timed to the word, bigger
const one = captionChunks(L, keys, undefined, { style: 'oneword' });
assert.equal(one.length, nWords, 'oneword: one card per word: ' + JSON.stringify(one.map(c => c.text)));
assert.ok(one.every((c, i) => c.text.split(' ').length === 1 && c.t0 === L[0].words[i].start), 'oneword cards start on their word');
assert.ok(one.slice(0, -1).every((c, i) => Math.abs(c.t1 - (one[i + 1].t0 - 0.01)) < 1e-9), 'a oneword card holds until the next word');
assert.ok(one.every(c => c.size > 0.105), 'oneword cards are bigger than phrase captions');
assert.equal(one.find(c => c.text === 'lamp').key, 0);
// caps_dialogue: the spoken words (tl.speech dialogue) are caps with no key colour; narration keeps its case and colour; no chunk mixes the two
const W = L[0].words, sp = [{ who: 'kid', mode: 'dialogue', t0: W[5].start, t1: W[7].end }];   // "Dad come back"
const cd = captionChunks(L, keys, undefined, { style: 'caps_dialogue', speech: sp }), spoken = cd.filter(c => c.caps);
assert.deepEqual(spoken.map(c => c.text).join(' '), 'Dad come back', 'dialogue chunks: ' + JSON.stringify(cd.map(c => [c.text, c.caps])));
assert.ok(spoken.every(c => c.key === null && c.color === undefined), 'a spoken line has no key highlight');
assert.ok(cd.filter(c => !c.caps).every(c => c.caps === false) && cd.find(c => c.text.includes('lamp')).color, 'narration keeps its key highlight');
assert.ok(cd.find(c => /dark/.test(c.text)).key !== null, 'narration key word "dark" highlighted');
// colour roles: danger orange, emotion pink, other keys yellow; story colours override
const R = captionChunks(L, keys, undefined, { roles: { danger: ['dark'], emotion: ['yelled'] } }), col = w => R.find(c => c.key !== null && c.text.split(' ')[c.key].toLowerCase() === w)?.color;
assert.deepEqual([col('dark'), col('yelled'), col('lamp')], ['#FF8A1E', '#FF6FAE', '#FFD21F'], JSON.stringify(R));
assert.equal(captionChunks(L, keys, undefined, { roles: { danger: ['dark'] }, colors: { danger: '#ff0000' } }).find(c => c.text.includes('dark')).color, '#ff0000');
assert.throws(() => captionChunks(L, keys, undefined, { style: 'karaoke' }), /caption_style "karaoke"/);
// drawing: cap height 4.5-5.5 % of a 720x1280 frame for the presets, white fill with a thick black stroke, narration case kept under caps_dialogue
const draw = (item, w = 720, h = 1280) => { const ops = []; const g = new Proxy({}, { get: (o, k) => k in o ? o[k] : k === 'measureText' ? () => ({ width: 10 }) : (...a) => { if (k === 'fillText' || k === 'strokeText') ops.push({ k, text: a[0], fill: o.fillStyle, font: o.font, lw: o.lineWidth }); }, set: (o, k, v) => { o[k] = v; return true; } });
  drawHud(g, w, h, [item], (item.t0 + item.t1) / 2); return ops; };
for (const c of [one[0], spoken[0]]) { const ops = draw(c), px = +ops[0].font.match(/^(\d+)px/)[1], cap = px * 0.704 / 1280;   // Lilita One cap height 704/1000 em
  assert.ok(cap >= 0.045 && cap <= 0.055, `${c.style} cap height ${(cap * 100).toFixed(2)} % of the frame height`); assert.ok(ops.find(o => o.k === 'strokeText').lw >= px * 0.2, 'thick stroke'); }
const narr = cd.find(c => c.caps === false && c.key === null); assert.ok(narr && draw(narr).some(o => o.k === 'fillText' && /[a-z]/.test(o.text)), 'caps_dialogue narration was drawn upper case');
assert.ok(draw(spoken[0]).filter(o => o.k === 'fillText').every(o => o.text === o.text.toUpperCase() && o.fill === '#fff'), 'spoken words: caps, white');
// band: with nothing in frame a preset card sits inside the reference caption rows (data/reference-bands.json caption.target_row 0.60-0.72)
const tl = { fps: 30, characters: {}, worlds: [], props: {}, shots: [{ f0: 0, f1: 59, hide: [] }], tracks: { 'cam.pos': [{ t: 0, v: [0, 1, 5] }], 'cam.target': [{ t: 0, v: [0, 1, 0] }], 'cam.fov': [{ t: 0, v: 35 }] }, hud: [{ ...one[1], t0: 0, t1: 1 }] };
assert.deepEqual(placeCaptions(tl, {}), []); assert.ok(tl.hud[0].y >= 0.6 && tl.hud[0].y <= 0.72, 'band ' + tl.hud[0].y);
console.log('caption styles ok');
