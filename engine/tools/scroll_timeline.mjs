// Scroll test, step 1: lay a built story out by the second for the simulated viewers.
// Usage: node tools/scroll_timeline.mjs <storyDir>   -> <storyDir>/critique/scroll/timeline.md (+ roster.json if absent)
import fs from 'node:fs'; import path from 'node:path';
const dir = process.argv[2], tl = JSON.parse(fs.readFileSync(path.join(dir, 'timeline.json'))), fps = tl.fps || 30, out = path.join(dir, 'critique/scroll'); fs.mkdirSync(out, { recursive: true });
const tm = fs.existsSync(path.join(dir, 'voice/timing.json')) ? JSON.parse(fs.readFileSync(path.join(dir, 'voice/timing.json'))) : { lines: [] };
const words = tm.lines.flatMap(l => l.words || []), sec = Math.ceil(tl.duration), rows = [];
for (let s = 0; s < sec; s++) {
  const say = words.filter(w => w.start >= s && w.start < s + 1).map(w => w.word).join(' '), f = Math.min(Math.round((s + 0.5) * fps), tl.shots.at(-1).f1), sh = tl.shots.find(x => f >= x.f0 && f <= x.f1), i = sh?.intent || {};
  const fx = (tl.effects || []).filter(e => e.t != null && e.t >= s && e.t < s + 1).map(e => e.kind).join(', ');
  rows.push(`| ${s}${s < 3 ? ' (hook)' : ''} | ${say || '(silence)'} | ${sh ? `${i.size} of ${(i.subjects || []).join('+')}, ${i.angle || 'eye'}${i.move?.kind && i.move.kind !== 'none' ? ', ' + i.move.kind : ''}: ${sh.purpose || ''}` : ''} | ${fx} |`);
}
fs.writeFileSync(path.join(out, 'timeline.md'), `# Scroll-test timeline (${tl.duration.toFixed(1)} s, ${tl.shots.length} shots)\n\n| second | said (captioned) | on screen | effects |\n|---|---|---|---|\n${rows.join('\n')}\n`);
const roster = path.join(out, 'roster.json');
if (!fs.existsSync(roster)) fs.writeFileSync(roster, JSON.stringify([...Array(3).fill(['ideal', 'a 10-14 year old who watches Roblox story shorts every day']), ...Array(3).fill(['nearby', 'a 15-17 year old who plays Roblox and watches gameplay, not stories']), ...Array(2).fill(['casual', 'an adult scrolling short videos with no stake']), ['skeptic', 'a viewer who has seen a hundred "sad lantern / lost brother" Roblox stories'], ['fan', 'a big fan of Roblox story animation, easy to please']].map(([kind, who], n) => ({ id: n + 1, kind, who })), null, 1));
console.log('scroll timeline ->', path.join(out, 'timeline.md'), '| roster ->', roster);
