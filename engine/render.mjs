// Minimal deterministic driver: serves engine/ + three, renders window.frame(n), writes PNG + telemetry.
import http from 'node:http'; import fs from 'node:fs'; import path from 'node:path'; import crypto from 'node:crypto';
import puppeteer from 'puppeteer-core';
const root = path.dirname(new URL(import.meta.url).pathname);
const types = { '.html': 'text/html', '.js': 'text/javascript', '.mjs': 'text/javascript', '.json': 'application/json', '.glb': 'model/gltf-binary' };
export function serve(dirs = {}) {
  const s = http.createServer((req, res) => {
    const u = decodeURIComponent(req.url.split('?')[0]);
    const d = Object.keys(dirs).find(k => u.startsWith(k));
    const f = d ? path.join(dirs[d], u.slice(d.length)) : u.startsWith('/three/') ? path.join(root, 'node_modules', u) : u.startsWith('/anim/') || u.startsWith('/assets/') || u.startsWith('/sets/') || u.startsWith('/props/') ? path.join(root, u) : path.join(root, 'src', u);
    const base = d ? path.resolve(dirs[d]) : root;
    if (!path.resolve(f).startsWith(base) || !fs.existsSync(f)) { res.writeHead(404).end(); return; }
    res.writeHead(200, { 'content-type': types[path.extname(f)] || 'application/octet-stream' }).end(fs.readFileSync(f));
  });
  return new Promise(r => s.listen(0, '127.0.0.1', () => r(s)));
}
// GL_BACKEND=gpu renders on the machine's GPU through ANGLE/EGL (verified: reports the NVIDIA card on a Vast.ai Quadro RTX 4000 with full Chrome, headless 'new');
// the default is SwiftShader (CPU), which is what the sandbox and the tests use. Goldens (spike.test.mjs hashes) are SwiftShader: regenerate them for a GPU.
const GL_ARGS = process.env.GL_BACKEND === 'gpu' ? ['--use-gl=angle', '--use-angle=gl-egl', '--enable-gpu-rasterization'] : ['--use-angle=swiftshader', '--enable-unsafe-swiftshader'];
export async function open(page, w, h, { dirs = {}, query = '' } = {}) {
  const server = await serve(dirs);
  const browser = await puppeteer.launch({
    executablePath: process.env.PUPPETEER_EXECUTABLE_PATH, headless: process.env.GL_BACKEND === 'gpu' ? 'new' : true,
    args: ['--no-sandbox', '--enable-webgl', '--ignore-gpu-blocklist', '--disable-gpu-vsync', ...GL_ARGS],
  });
  const p = await browser.newPage(); p.on('pageerror', e => console.error('PAGE', e.message)); p.on('console', m => m.type() === 'error' && console.error('CONSOLE', m.text()));
  await p.goto(`http://127.0.0.1:${server.address().port}/${page}?w=${w}&h=${h}${query}`);
  await p.waitForFunction('window.ready === true', { timeout: 30000 });
  return { p, close: async () => { await browser.close(); server.close(); } };
}
// A GPU context can return one all-black frame right after start-up (seen once on a Quadro RTX 4000: 1 of 18 first frames, 0 of 54 on repeat). A black PNG is a few KB,
// a real frame is 100 KB+, so on the GPU a tiny PNG is rendered again (up to 3 times; a real fade-to-black frame stays black and is kept).
export const grab = async (p, n) => {
  let tel, png;
  for (let i = 0; i < (process.env.GL_BACKEND === 'gpu' ? 4 : 1); i++) { tel = await p.evaluate(n => window.frame(n), n); const url = await p.evaluate(() => window.png()); png = Buffer.from(url.split(',')[1], 'base64'); if (png.length > 12000) break; }
  return { tel, png };
};
export const sha = b => crypto.createHash('sha256').update(b).digest('hex');
export const stillArgs = (set, job) => `&set=${set}&job=${encodeURIComponent(JSON.stringify(job))}`;
if (process.argv[1] === new URL(import.meta.url).pathname) {
  const [page, w, h, n0, n1, out] = process.argv.slice(2);
  fs.mkdirSync(out, { recursive: true });
  const { p, close } = await open(page, +w, +h, { dirs: process.env.DATA ? { '/data/': process.env.DATA } : {}, query: process.env.TL ? '&tl=' + process.env.TL : process.env.SET ? stillArgs(process.env.SET, JSON.parse(process.env.JOB || '{}')) : '' }); const tels = [];
  for (let n = +n0; n < +n1; n++) { const { tel, png } = await grab(p, n); fs.writeFileSync(path.join(out, `f${String(n).padStart(5, '0')}.png`), png); tels.push(tel); }
  fs.writeFileSync(path.join(out, 'telemetry.json'), JSON.stringify(tels)); await close();
}
