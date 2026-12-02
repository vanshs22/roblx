import { readdirSync } from 'node:fs'; import { spawnSync } from 'node:child_process';
let bad = 0; for (const f of readdirSync(new URL('.', import.meta.url)).filter(f => f.endsWith('.test.mjs'))) { const r = spawnSync('node', [new URL(f, import.meta.url).pathname], { stdio: 'inherit' }); if (r.status) bad++; }
process.exit(bad ? 1 : 0);
