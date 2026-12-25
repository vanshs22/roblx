#!/usr/bin/env node
// A film in N parts at once, each in its own browser (one browser with N tabs loses its WebGL), then joined and mixed as one.
// node parts.mjs <engine>/render <project> <name> <N> [--draft|--full]      Writes the usual <name>.mp4 and <name>-checks.md. A part that is already drawn is kept, unless the story changed.
import {spawn, spawnSync} from 'node:child_process';
import {createHash} from 'node:crypto';
import {existsSync, mkdirSync, readdirSync, readFileSync, rmSync, writeFileSync} from 'node:fs';
import {join, resolve} from 'node:path';
import {pathToFileURL} from 'node:url';

// One shot is one cached film: its key is everything that shows in it. A change to one shot redraws that shot only.
export const keyOf = (film, shot, engine, rest) => {
	const {shots, frames, sheet, voice, vo, preview, captions = [], ...all} = film;
	const own = captions.filter((c) => (c.from ?? c.t ?? 0) < shot.to && (c.to ?? 1e9) > shot.from);
	return createHash('sha1').update(JSON.stringify([all, shot, own, engine, rest])).digest('hex').slice(0, 16);
};
if (process.argv[2] === '--selftest') {
	const film = {cast: {}, shots: [], captions: [{from: 0, to: 1, text: 'a'}, {from: 1, to: 2, text: 'b'}]}, one = {name: 'x', from: 0, to: 1};
	if (keyOf(film, one, 'e', []) === keyOf(film, {...one, to: 1.1}, 'e', [])) process.exit(1);
	if (keyOf(film, one, 'e', []) !== keyOf({...film, captions: [film.captions[0], {from: 1, to: 2, text: 'c'}]}, one, 'e', [])) process.exit(1);
	console.log('selftest ok'); process.exit(0);
}
const [engine, folder, name, n, ...rest] = process.argv.slice(2);
const root = resolve(engine), project = resolve(folder), out = (end) => join(project, 'renders', `${name}${end}`);
const {resolveShort} = await import(pathToFileURL(join(root, 'resolve.mjs')));
const film = resolveShort(project, {quality: rest.includes('--full') ? 'full' : rest.includes('--hd') ? 'hd' : 'draft'}).plan;
mkdirSync(join(project, 'renders'), {recursive: true});
const sources = createHash('sha1');
for (const dir of [root, join(root, 'src')]) for (const f of readdirSync(dir).sort()) if (/\.(ts|tsx|mjs)$/.test(f) && f !== 'photo-data.ts') sources.update(readFileSync(join(dir, f)));
const built = sources.digest('hex');
const ids = film.shots.map((shot) => `c_${keyOf(film, shot, built, rest)}`), kept = (id, end) => join(project, 'renders', `${id}${end}`);
const todo = film.shots.map((shot, i) => [shot.name, ids[i]]).filter(([, id]) => !existsSync(kept(id, '-checks.md')));
console.log(`parts: ${film.shots.length - todo.length} shots kept, ${todo.length} to draw`);
let failed = false;
const worker = async () => {
	for (let next = todo.shift(); next; next = todo.shift()) {
		const [shot, id] = next;
		for (const f of readdirSync(join(project, 'renders'))) if (f.startsWith(id)) rmSync(join(project, 'renders', f));   // cut off half way
		const code = await new Promise((done) => {
			const child = spawn('node', ['short.mjs', project, '--name', id, '--shots', shot, ...rest], {cwd: root, stdio: ['ignore', 'ignore', 'pipe']});
			let error = ''; child.stderr.on('data', (d) => { error = (error + d).slice(0, 700); });
			child.on('exit', (c) => { if (![0, 3].includes(c)) console.error(`shot ${shot}: ${error}`); done(c); });
		});
		failed ||= ![0, 3].includes(code);
		console.log(`parts: drew ${shot}`);
	}
};
await Promise.all(Array.from({length: Number(n)}, worker));
if (failed) process.exit(2);
writeFileSync(out('-parts.txt'), ids.map((id) => `file '${kept(id, '-silent.mp4')}'`).join('\n'));
const joined = spawnSync('ffmpeg', ['-y', '-v', 'error', '-f', 'concat', '-safe', '0', '-i', out('-parts.txt'), '-c', 'copy', out('-silent.mp4')], {encoding: 'utf8'});
if (joined.status) { console.error(joined.stderr); process.exit(2); }
const plans = ids.map((id) => JSON.parse(readFileSync(kept(id, '-plan.json'))));
const plan = {...film, ...plans[0], frames: film.frames, captions: film.captions, shots: film.shots.map((shot, i) => plans[i].shots.find((s) => s.name === shot.name))};
// Pace is about the whole film: a kept part still carries the pace of an older cut, so it is judged once, on the joined plan.
const {readPace} = await import(pathToFileURL(join(root, 'pace.mjs')));
const faults = new Set(ids.flatMap((id) => (readFileSync(kept(id, '-checks.md'), 'utf8').split('Faults:')[1] ?? '').split('Measured:')[0].split('\n').filter((l) => l.startsWith('- ') && !l.startsWith('- Pace:'))));
for (const f of readPace(plan).faults) faults.add(`- ${f}`);
writeFileSync(out('-checks.md'), `Faults:\n${[...faults].join('\n')}\n\nMeasured:\n`);
const {mixShort} = await import(pathToFileURL(join(root, '..', 'sound', 'mix.mjs')));
mixShort({folder: project, plan, silent: out('-silent.mp4'), out: out('.mp4'), from: 0});
