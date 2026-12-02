// Minimal deterministic driver: serves engine/ + three, renders window.frame(n), writes PNG + telemetry.
import http from 'node:http'; import fs from 'node:fs'; import path from 'node:path'; import crypto from 'node:crypto';
import puppeteer from 'puppeteer-core';
const root = path.dirname(new URL(import.meta.url).pathname);
const types = { '.html': 'text/html', '.js': 'text/javascript', '.mjs': 'text/javascript', '.json': 'application/json' };
export function serve() {
  const s = http.createServer((req, res) => {
    const u = decodeURIComponent(req.url.split('?')[0]);
    const f = u.startsWith('/three/') ? path.join(root, 'node_modules', u) : path.join(root, 'src', u);
    if (!f.startsWith(root) || !fs.existsSync(f)) { res.writeHead(404).end(); return; }
    res.writeHead(200, { 'content-type': types[path.extname(f)] || 'application/octet-stream' }).end(fs.readFileSync(f));
  });
  return new Promise(r => s.listen(0, '127.0.0.1', () => r(s)));
}
export async function open(page, w, h) {
  const server = await serve();
  const browser = await puppeteer.launch({
    executablePath: process.env.PUPPETEER_EXECUTABLE_PATH, headless: true,
    args: ['--no-sandbox', '--enable-webgl', '--ignore-gpu-blocklist', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--disable-gpu-vsync'],
  });
  const p = await browser.newPage(); p.on('pageerror', e => console.error('PAGE', e.message)); p.on('console', m => m.type() === 'error' && console.error('CONSOLE', m.text()));
  await p.goto(`http://127.0.0.1:${server.address().port}/${page}?w=${w}&h=${h}`);
  await p.waitForFunction('window.ready === true', { timeout: 30000 });
  return { p, close: async () => { await browser.close(); server.close(); } };
}
export const grab = async (p, n) => { const tel = await p.evaluate(n => window.frame(n), n); const url = await p.evaluate(() => window.png()); return { tel, png: Buffer.from(url.split(',')[1], 'base64') }; };
export const sha = b => crypto.createHash('sha256').update(b).digest('hex');
if (process.argv[1] === new URL(import.meta.url).pathname) {
  const [page, w, h, n0, n1, out] = process.argv.slice(2);
  fs.mkdirSync(out, { recursive: true });
  const { p, close } = await open(page, +w, +h); const tels = [];
  for (let n = +n0; n < +n1; n++) { const { tel, png } = await grab(p, n); fs.writeFileSync(path.join(out, `f${String(n).padStart(5, '0')}.png`), png); tels.push(tel); }
  fs.writeFileSync(path.join(out, 'telemetry.json'), JSON.stringify(tels)); await close();
}
