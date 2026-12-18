// Load a GLB prop in three.js (headless Chrome), light it, render one PNG. Usage: node tools/glb_check.mjs <file.glb> <out.png>
import fs from 'node:fs'; import path from 'node:path'; import { open } from '../render.mjs';
const [glb, out] = process.argv.slice(2), dir = path.dirname(path.resolve(glb)), { p, close } = await open('glbcheck.html', 640, 640, { dirs: { '/data/': dir }, query: '&glb=/data/' + path.basename(glb) });
const info = await p.evaluate(() => window.info), png = Buffer.from((await p.evaluate(() => window.png())).split(',')[1], 'base64'); fs.writeFileSync(out, png); await close();
console.log(JSON.stringify({ glb: path.basename(glb), ...info })); 
