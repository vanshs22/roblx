// Faces reach the head: the face pack (tools/make_chars.py -> assets/chars/faces/pack.json) draws each expression on the
// head in the headless player. Renders a head close-up with face A, face B, face A with no pack (the fallback), and face A
// talking, all at the same frame, and compares the pixels of the head's front.
import assert from 'node:assert'; import fs from 'node:fs'; import { open, grab, sha } from '../render.mjs';
const dir = new URL('../out/faces_test/', import.meta.url).pathname, empty = dir + 'nofaces/';
fs.mkdirSync(empty, { recursive: true });
if (!fs.existsSync(new URL('../assets/chars/faces/pack.json', import.meta.url))) { console.log('faces skipped: no face pack (python3 tools/make_chars.py)'); process.exit(0); }
const tl = (expr, speech = []) => ({ fps: 30, duration: 2, characters: { kid: { height_m: 1.75, look: { skin: '#f0c39a' } } },
  tracks: { 'kid.pos': [{ t: 0, v: [0, 0, 0] }], 'kid.rotY': [{ t: 0, v: 0 }], 'kid.face': [{ t: 0, expr }], 'kid.noblink': [{ t0: 0, t1: 9 }],
    'cam.pos': [{ t: 0, v: [0, 1.5, 2.2] }], 'cam.target': [{ t: 0, v: [0, 1.5, 0] }], 'cam.fov': [{ t: 0, v: 30 }] }, speech });
const talking = [{ who: 'kid', mode: 'dialogue', t0: 0, t1: 2, words: [{ text: 'ah', t0: 0, t1: 2 }] }];
for (const [f, j] of [['a', tl('smile')], ['b', tl('shock')], ['t', tl('smile', talking)]]) fs.writeFileSync(dir + f + '.json', JSON.stringify(j));
// the head's front: the middle of a 360x640 close-up, as RGBA
async function head(name, nopack) {
  const { p, close } = await open('player.html', 360, 640, { dirs: { '/data/': dir, ...(nopack ? { '/assets/chars/faces/': empty } : {}) }, query: `&tl=/data/${name}.json` });
  await grab(p, 15); const px = await p.evaluate(() => { const c = document.createElement('canvas'); c.width = 160; c.height = 240; const g = c.getContext("2d"); g.drawImage(document.querySelector("canvas"), 100, 180, 160, 240, 0, 0, 160, 240); return [...g.getImageData(0, 0, 160, 240).data]; });
  const faces = await p.evaluate(() => Object.keys(globalThis.FK_FACEPACK?.pack?.faces ?? {}).length); await close(); return { px, faces };
}
const diff = (a, b) => { let n = 0; for (let i = 0; i < a.length; i += 4) if (Math.abs(a[i] - b[i]) + Math.abs(a[i + 1] - b[i + 1]) + Math.abs(a[i + 2] - b[i + 2]) > 60) n++; return n; };
const A = await head('a'), B = await head('b'), F = await head('a', true), T = await head('t');
assert.ok(A.faces >= 40, 'face pack loaded: ' + A.faces); assert.equal(F.faces, 0, 'fallback run has no pack');
const h = x => sha(Buffer.from(x.px)).slice(0, 12), dAB = diff(A.px, B.px), dAF = diff(A.px, F.px), dAT = diff(A.px, T.px);
assert.ok(dAF > 300, `smile from the pack looks like the fallback face (${dAF} px differ; ${h(A)} vs ${h(F)})`);
assert.ok(dAB > 300, `smile and shock draw the same face (${dAB} px differ; ${h(A)} vs ${h(B)})`);
assert.ok(dAT > 100, `talking does not move the mouth (${dAT} px differ)`);
console.log('faces ok', JSON.stringify({ pack: A.faces, smileVsShock: dAB, packVsFallback: dAF, talk: dAT }));
