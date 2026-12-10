// Scaffold a story folder: node tools/new_story.mjs <dir>   (copies the story card and a starter story.mjs, with the dsl import path fixed)
import fs from 'node:fs'; import path from 'node:path';
const dir = path.resolve(process.argv[2] || ''); if (!process.argv[2]) { console.error('usage: node tools/new_story.mjs <storyDir>'); process.exit(1); }
const T = new URL('../../skills/roblox-story-studio/templates/', import.meta.url).pathname, dsl = new URL('./dsl.mjs', import.meta.url).pathname;
fs.mkdirSync(dir, { recursive: true });
fs.copyFileSync(T + 'storycard.md', path.join(dir, 'storycard.md'));
fs.writeFileSync(path.join(dir, 'story.mjs'), fs.readFileSync(T + 'story.mjs', 'utf8').replace("'../../engine/tools/dsl.mjs'", `'${dsl}'`));
console.log(`created ${dir}/storycard.md and story.mjs\nnext: fill storycard.md, write beats in story.mjs, then:\n  node ${dir}/story.mjs && node ${path.dirname(dsl)}/build_story.mjs ${dir}`);
