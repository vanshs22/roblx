// Shared helpers for the fx act tests (aura, impact, glitch): compile the night-lamps-v2 example with extra acts, render frames of a timeline, decode a PNG.
import fs from 'node:fs'; import os from 'node:os'; import path from 'node:path'; import { spawnSync } from 'node:child_process';
import { compile, loadSets } from '../src/compile.js'; import { open, grab } from '../render.mjs';
const root = new URL('..', import.meta.url).pathname, ex = path.join(root, '../skills/roblox-story-studio/examples/night-lamps-v2/'), rd = f => JSON.parse(fs.readFileSync(ex + f));
const defs = {}; for (const f of fs.readdirSync(path.join(root, 'sets'))) defs[f.replace('.json', '')] = JSON.parse(fs.readFileSync(path.join(root, 'sets', f)));
// beat 3 is Juno alone on the street; extra acts are appended to its "do" list
export function compileWith(acts) { const scene = rd('scene.json'); scene.beats[3].do.push(...acts); return compile({ bible: rd('bible.json'), beats: rd('beats.json'), scene, timing: rd('voice/timing.json') }, loadSets(defs, scene.worlds)); }
export const refuses = (acts, re) => { try { compileWith(acts); } catch (e) { return re.test(e.message) ? e.message : `wrong error: ${e.message}`; } return 'compiled without error'; };
export const fixture = () => JSON.parse(fs.readFileSync(new URL('./fixtures/p1.json', import.meta.url)));   // two characters, a fixed camera, 5 s
export async function frames(tl, ns, w = 180, h = 320) {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'fx-')); fs.writeFileSync(path.join(dir, 'timeline.json'), JSON.stringify(tl));
  const { p, close } = await open('player.html', w, h, { dirs: { '/data/': dir }, query: '&tl=/data/timeline.json' }), out = [];
  for (const n of ns) out.push((await grab(p, n)).png); await close(); fs.rmSync(dir, { recursive: true }); return out;
}
export const rgb = png => spawnSync(process.env.FFMPEG || 'ffmpeg', ['-v', 'error', '-i', 'pipe:0', '-f', 'rawvideo', '-pix_fmt', 'rgb24', 'pipe:1'], { input: png, maxBuffer: 1 << 26 }).stdout;
export const mean = (buf, ch) => { let s = 0; for (let i = ch; i < buf.length; i += 3) s += buf[i]; return s / (buf.length / 3); };
