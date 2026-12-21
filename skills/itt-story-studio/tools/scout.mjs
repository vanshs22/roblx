#!/usr/bin/env node
// Preflight in seconds, no render: engine validation + build lint.  node scout.mjs <engine>/render <project>
import {readdirSync, readFileSync, existsSync} from 'node:fs';
import {join, resolve} from 'node:path';
import {pathToFileURL} from 'node:url';

export const lint = (name, build) => build.parts.flatMap((p) => [
	/wheel|tyre/i.test(p.name) && p.shape !== 'wheel' && `${name}.${p.name}: a wheel needs "shape": "wheel" (else it renders square)`,
	build.ground === false && p.on && `${name}.${p.name}: no "on" between parts of a worn build (part lands far off)`,
	!/^#[0-9a-f]{6}$/i.test(p.colour ?? '') && `${name}.${p.name}: colour must be #rrggbb`,
].filter(Boolean));

if (process.argv[2] === '--selftest') {
	const bad = lint('t', {ground: false, parts: [{name: 'wheel', colour: '#111', on: 'x'}]});
	if (bad.length !== 3 || lint('t', {parts: [{name: 'wheel', shape: 'wheel', colour: '#111111'}]}).length) process.exit(1);
	console.log('selftest ok'); process.exit(0);
}
const [engine, folder] = process.argv.slice(2).map((p) => resolve(p));
const dir = join(folder, 'builds');
const faults = existsSync(dir) ? readdirSync(dir).filter((f) => f.endsWith('.json')).flatMap((f) => lint(f.slice(0, -5), JSON.parse(readFileSync(join(dir, f))))) : [];
try {
	const {resolveShort} = await import(pathToFileURL(join(engine, 'resolve.mjs')));
	resolveShort(folder, {quality: 'draft', final: false, stills: true});
} catch (e) { faults.push(e.message); }
console.log(faults.length ? faults.map((f) => '- ' + f).join('\n') : 'scout: clean');
process.exit(faults.length ? 1 : 0);
