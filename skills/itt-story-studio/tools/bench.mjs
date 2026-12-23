// Where the time of a picture goes. node bench.mjs <engine> <short folder> [--shot s01] [--full] [--frames 3] [--set key=value ...] [--save folder]
// Prints milliseconds for each stage: animation (rig + scene update), every render pass, reading the picture, encoding it.
import {createRequire} from 'node:module';
import {join, resolve} from 'node:path';
import {pathToFileURL} from 'node:url';
import {mkdirSync, writeFileSync} from 'node:fs';

const [engine, folder, ...rest] = process.argv.slice(2);
const option = (name, usual) => (rest.includes(name) ? rest[rest.indexOf(name) + 1] : usual);
const root = resolve(engine);
const need = createRequire(join(root, 'render/package.json'));
const {resolveShort} = await import(pathToFileURL(join(root, 'render/resolve.mjs')).href);
const {plan} = resolveShort(resolve(folder), {quality: rest.includes('--full') ? 'full' : 'draft'});
for (const pair of rest.filter((each, i) => rest[i - 1] === '--set')) plan[pair.split('=')[0]] = JSON.parse(pair.split('=')[1]);
const shot = plan.shots.find(({name}) => name === option('--shot', plan.shots[0].name));
const code = need('esbuild').buildSync({stdin: {contents: `
	import {buildRenderer} from './pipeline'; import {buildStage} from './stage'; import {addFaces} from './faces'; import {photosReady} from './photo';
	window.ready = photosReady.then(() => true);
	window.start = (plan, shot) => {
		addFaces(plan.faces);
		const canvas = document.createElement('canvas');
		const t0 = performance.now();
		const renderer = buildRenderer(canvas, plan.width, plan.height, plan.fine);
		if (plan.noshadow) renderer.shadowMap.enabled = false;
		if (plan.ratio) renderer.setPixelRatio(plan.ratio), renderer.setSize(plan.width, plan.height, false);
		const gl = renderer.getContext();
		const flush = () => gl.readPixels(0, 0, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, new Uint8Array(4));
		const stage = buildStage(renderer, plan, shot, plan.width, plan.height);
		const built = performance.now() - t0;
		window.PASS = (name, run) => { flush(); const t = performance.now(); run(); flush(); (window.spent ??= {})[name] = performance.now() - t; };
		window.frame = (t) => {
			window.spent = {};
			let a = performance.now(); stage.pose(t); const pose = performance.now() - a; renderer.info.autoReset = false; renderer.info.reset();
			a = performance.now(); stage.draw(t); flush(); const draw = performance.now() - a;
			a = performance.now(); const out = document.createElement('canvas'); out.width = plan.width; out.height = plan.height;
			const pen = out.getContext('2d'); pen.imageSmoothingQuality = 'high'; pen.drawImage(canvas, 0, 0, plan.width, plan.height); const data = out.toDataURL('image/jpeg', 0.96);
			return {ms: {'animation, rig, scene': pose, ...window.spent, 'all passes': draw, 'read back + jpeg': performance.now() - a}, triangles: renderer.info.render.triangles, calls: renderer.info.render.calls, heap: performance.memory?.usedJSHeapSize, data};
		};
		return {built, gpu: gl.getParameter(gl.RENDERER)};
	};`, resolveDir: join(root, 'render/src'), loader: 'ts'}, bundle: true, write: false, format: 'iife', logLevel: 'error', external: []}).outputFiles[0].text;
const {chromium} = createRequire('/')(process.env.PLAYWRIGHT ?? 'playwright');
const browser = await chromium.launch({args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--enable-precise-memory-info']});
const page = await browser.newPage();
page.on('pageerror', (error) => console.error(String(error)));
await page.addScriptTag({content: code});
await page.evaluate(() => window.ready);
const {built, gpu} = await page.evaluate(([p, s]) => window.start(p, s), [plan, shot]);
const n = Number(option('--frames', 3));
const all = [];
await page.evaluate((t) => window.frame(t), 0.01);   // the first picture compiles the shaders
for (let i = 0; i < n; i++) all.push(await page.evaluate((t) => window.frame(t), (i + 0.5) * ((shot.to - shot.from) / n)));
await browser.close();
const save = option('--save');
if (save) mkdirSync(save, {recursive: true}), all.forEach(({data}, i) => writeFileSync(join(save, `${i}.jpg`), Buffer.from(data.split(',')[1], 'base64')));
const keys = Object.keys(all[0].ms);
const mean = Object.fromEntries(keys.map((key) => [key, Math.round(all.reduce((sum, {ms}) => sum + (ms[key] ?? 0), 0) / n)]));
console.log(JSON.stringify({shot: shot.name, size: [plan.width, plan.height], fine: plan.fine, build_ms: Math.round(built), triangles: all[0].triangles, heap_mb: Math.round((all[0].heap ?? 0) / 1e6), gpu, mean}, null, 1));
