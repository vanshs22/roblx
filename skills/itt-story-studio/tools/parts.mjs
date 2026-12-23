#!/usr/bin/env node
// A film in N parts at once, each in its own browser (one browser with N tabs loses its WebGL), then joined and mixed as one.
// node parts.mjs <engine>/render <project> <name> <N> [--draft|--full]      Writes the usual <name>.mp4 and <name>-checks.md. A part that is already drawn is kept.
import {spawn, spawnSync} from 'node:child_process';
import {existsSync, readFileSync, writeFileSync} from 'node:fs';
import {join, resolve} from 'node:path';
import {pathToFileURL} from 'node:url';

export const split = (shots, n) => {
	const total = shots.at(-1).to, groups = [];
	for (const shot of shots) {
		const k = Math.min(n - 1, Math.floor(((shot.from + shot.to) / 2 / total) * n));
		(groups[k] ??= []).push(shot.name);
	}
	return groups.filter(Boolean);
};
if (process.argv[2] === '--selftest') {
	const shots = [0, 1, 2, 3, 4].map((i) => ({name: `s${i}`, from: i, to: i + 1}));
	if (split(shots, 2).flat().join() !== 's0,s1,s2,s3,s4' || split(shots, 2).length !== 2 || split(shots, 9).flat().length !== 5) process.exit(1);
	console.log('selftest ok'); process.exit(0);
}
const [engine, folder, name, n, ...rest] = process.argv.slice(2);
const root = resolve(engine), project = resolve(folder), out = (end) => join(project, 'renders', `${name}${end}`);
const {resolveShort} = await import(pathToFileURL(join(root, 'resolve.mjs')));
const groups = split(resolveShort(project, {quality: rest.includes('--full') ? 'full' : 'draft'}).plan.shots, Number(n));
const codes = await Promise.all(groups.map((shots, i) => existsSync(out(`.p${i}-checks.md`)) ? 0 : new Promise((done) => {
	const child = spawn('node', ['short.mjs', project, '--name', `${name}.p${i}`, '--shots', ...shots, ...rest], {cwd: root, stdio: ['ignore', 'ignore', 'pipe']});
	let error = ''; child.stderr.on('data', (d) => { error = (error + d).slice(0, 700); });
	child.on('exit', (code) => { if (![0, 3].includes(code)) console.error(`part ${i}: ${error}`); done(code); });
})));
if (codes.some((code) => ![0, 3].includes(code))) process.exit(2);
writeFileSync(out('-parts.txt'), groups.map((_, i) => `file '${out(`.p${i}-silent.mp4`)}'`).join('\n'));
const joined = spawnSync('ffmpeg', ['-y', '-v', 'error', '-f', 'concat', '-safe', '0', '-i', out('-parts.txt'), '-c', 'copy', out('-silent.mp4')], {encoding: 'utf8'});
if (joined.status) { console.error(joined.stderr); process.exit(2); }
const plans = groups.map((_, i) => JSON.parse(readFileSync(out(`.p${i}-plan.json`))));
const plan = {...plans[0], shots: plans[0].shots.map((shot) => plans[groups.findIndex((g) => g.includes(shot.name))].shots.find((s) => s.name === shot.name))};
const {mixShort} = await import(pathToFileURL(join(root, '..', 'sound', 'mix.mjs')));
mixShort({folder: project, plan, silent: out('-silent.mp4'), out: out('.mp4'), from: 0});
const faults = new Set(groups.flatMap((_, i) => (readFileSync(out(`.p${i}-checks.md`), 'utf8').split('Faults:')[1] ?? '').split('Measured:')[0].split('\n').filter((l) => l.startsWith('- '))));
writeFileSync(out('-checks.md'), `Faults:\n${[...faults].join('\n')}\n\nMeasured:\n`);
