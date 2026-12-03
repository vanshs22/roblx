// Copies the v3.8 character assets (face pack, outfit templates, Roblox-style hair meshes) from a v3.8 workspace into assets/chars/ (git-ignored).
// Usage: node tools/fetch_chars.mjs /path/to/v3.8-workspace   (the folder that contains faces/, outfits/, hair/)
import fs from 'node:fs'; import path from 'node:path';
const src = process.argv[2] || process.env.V38_WS; if (!src || !fs.existsSync(path.join(src, 'outfits'))) { console.error('give the v3.8 workspace folder (contains faces/, outfits/, hair/)'); process.exit(1); }
const dst = new URL('../assets/chars/', import.meta.url).pathname;
for (const d of ['faces', 'outfits', 'hair']) { fs.cpSync(path.join(src, d), path.join(dst, d), { recursive: true }); console.log('copied', d); }
