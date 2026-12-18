// Captions: keyword colour is fixed per word, keyword-less chunks get no accent, punctuation/pauses end a chunk, holds release, and a caption never sits on a subject silently.
import assert from 'node:assert/strict';
import { captionChunks, placeCaptions } from '../src/compile.js'; import { drawHud } from '../src/hud.js';
const line = (text, t = 0, gaps = {}) => { let s = t; const words = text.toLowerCase().replace(/[^a-z' ]/g, '').split(' ').map((w, i) => { s += gaps[i] || 0; const x = { word: w, start: s, end: s + 0.28 }; s += 0.3; return x; }); return { text, words, end: words.at(-1).end }; };
const L = [line('The lamp is out, go home. The dark lamp waits'), line('Lamp again', 6)], keys = ['lamp', 'dark'];
const before = JSON.stringify(L), C = captionChunks(L, keys), txt = C.map(c => c.text);
assert.equal(JSON.stringify(L), before, 'captionChunks must not mutate the voice timing words');
// C1: same keyword -> same colour every time it is said
const lampCols = C.filter(c => c.key !== null && c.text.split(' ')[c.key] === 'lamp').map(c => c.color);
assert.ok(lampCols.length >= 3, 'lamp chunks: ' + JSON.stringify(txt));
assert.equal(new Set(lampCols).size, 1, 'same keyword got different colours: ' + JSON.stringify(C));
assert.notEqual(C.find(c => c.key !== null && c.text.split(' ')[c.key] === 'dark').color, lampCols[0], 'different keywords share the first palette slots');
// C2: a chunk with no keyword has no accent, and hud draws it all white
const plain = C.find(c => c.text === 'go home'); assert.ok(plain, 'chunks: ' + JSON.stringify(txt)); assert.equal(plain.key, null); assert.equal(plain.color, undefined);
const fills = []; const g = new Proxy({}, { get: (o, k) => k in o ? o[k] : k === 'measureText' ? () => ({ width: 10 }) : (...a) => { if (k === 'fillText') fills.push(o.fillStyle); }, set: (o, k, v) => { o[k] = v; return true; } });
drawHud(g, 100, 100, [{ ...plain, color: '#ffd21f' }], plain.t0 + 0.2); assert.deepEqual([...new Set(fills)], ['#fff'], 'keyword-less chunk drew an accent');
// C3: "out," and "home." end a chunk; a pause over 0.35 s ends a chunk; never a chunk across a comma
assert.ok(txt.includes('go home') && txt.some(t => t.endsWith('out')) && !txt.some(t => /out go|home the/.test(t)), 'punctuation must end a chunk: ' + JSON.stringify(txt));
const H = captionChunks([line('Home, lamp. Dark sky')], keys).map(c => c.text); assert.deepEqual(H, ['home', 'lamp', 'dark sky'], '"home," must end a chunk even as its first word: ' + JSON.stringify(H));
const P = captionChunks([line('red lamp glows', 0, { 1: 0.4 })], keys).map(c => c.text); assert.deepEqual(P, ['red', 'lamp glows'], 'pause over 0.35 s must end a chunk: ' + JSON.stringify(P));
assert.deepEqual(captionChunks([line('red lamp glows', 0, { 1: 0.3 })], keys).map(c => c.text), ['red lamp glows'], 'a 0.32 s pause does not end a chunk, and no one-word scrap is left behind (phrase chunks, FEAT-003)');
// phrase chunks: a lone non-key word after a sentence's chunk joins it (up to 4 words); a stop or a key word keeps its own caption
assert.ok(captionChunks([line('the kids all ran home')], keys).every(c => c.text.split(' ').length <= 4), 'chunks stay at 4 words or fewer');
assert.ok(captionChunks([line('we sat by the fire and listened')], keys).every(c => c.text.split(' ').length > 1), 'no one-word scraps inside a sentence');
assert.ok(captionChunks([line('we ran. Dark')], keys).some(c => c.text === 'dark'), 'a key word after a full stop keeps its own caption');
// hold and release: a chunk holds until the next one starts; the last chunk of a line holds at most 1 s past the line end
const lastOfLine0 = C.filter(c => c.t0 < 6).at(-1); assert.ok(Math.abs(lastOfLine0.t1 - (L[0].end + 1 - 0.01)) < 1e-6, 'last chunk of a line holds 1 s then releases: ' + lastOfLine0.t1);
assert.ok(C.slice(0, -1).filter(c => c.t0 < 6 && c !== lastOfLine0).every((c, i, a) => Math.abs(c.t1 - (C[C.indexOf(c) + 1].t0 - 0.01)) < 1e-6), 'inner chunks hold until the next chunk');
// C4: a caption moves off a prop in the lower third; a subject that fills every band is reported
const tl = (size, y) => ({ fps: 30, characters: {}, worlds: [], props: { orb: { kind: 'orb', size_m: size, stages: [{ t0: 0, world: [0, y, 0] }] } }, shots: [{ f0: 0, f1: 59, hide: [] }],
  tracks: { 'cam.pos': [{ t: 0, v: [0, 1, 5] }], 'cam.target': [{ t: 0, v: [0, 1, 0] }], 'cam.fov': [{ t: 0, v: 35 }] }, hud: [{ kind: 'caption', t0: 0, t1: 1, text: 'look', key: null }] });
const yAt = 1 - 0.4 * 5 * Math.tan(17.5 * Math.PI / 180);   // world height that projects to the 0.70 caption band
const small = tl(0.1, yAt), w1 = placeCaptions(small, {}); assert.notEqual(small.hud[0].y, 0.70, 'caption stayed on the prop'); assert.equal(w1.length, 0, JSON.stringify(w1));
const big = tl(6, 1), w2 = placeCaptions(big, {}); assert.equal(w2.length, 1, 'CAPTION_COVERS_SUBJECT fixture did not fire'); assert.equal(w2[0].rule, 'CAPTION_COVERS_SUBJECT');
console.log('captions ok');
