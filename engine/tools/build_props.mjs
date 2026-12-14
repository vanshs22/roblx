// Build the GLB props: props/sculta/*.sculta -> props/glb/*.glb with Sculta (https://github.com/wrong-nebula/sculta, GPL-3.0-or-later, used as an external tool: nothing of it is vendored).
// Usage: node tools/build_props.mjs [name ...]   (needs network once for `npx sculta-3d`, or a `sculta` binary on PATH; SCULTA=/path/to/sculta overrides)
// Each source is checked --strict (manifold, no shifted booleans). Output size and triangle count are printed so a heavy prop is noticed.
import fs from 'node:fs'; import path from 'node:path'; import { spawnSync } from 'node:child_process';
const root = new URL('../props/', import.meta.url).pathname, src = path.join(root, 'sculta'), out = path.join(root, 'glb'); fs.mkdirSync(out, { recursive: true });
const names = process.argv.slice(2).length ? process.argv.slice(2) : fs.readdirSync(src).filter(f => f.endsWith('.sculta')).map(f => f.replace('.sculta', ''));
const [cmd, ...pre] = process.env.SCULTA ? [process.env.SCULTA] : ['npx', '-y', 'sculta-3d']; let bad = 0;
for (const n of names) { const r = spawnSync(cmd, [...pre, 'eval', '--strict', '--out', path.join(out, n + '.glb'), path.join(src, n + '.sculta')], { encoding: 'utf8' }), line = (r.stdout + r.stderr).split('\n').find(l => /^OK|ERR/.test(l)) || r.stderr.trim().split('\n')[0];
  if (r.status) { bad++; console.log(`FAIL ${n}: ${line}`); } else console.log(`ok   ${n}: ${(fs.statSync(path.join(out, n + '.glb')).size / 1024).toFixed(0)} KB  ${line}`); }
process.exit(bad ? 1 : 0);
