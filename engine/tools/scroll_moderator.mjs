// Scroll test, step 4: the moderator. Reads <storyDir>/critique/scroll/viewer-N.json, prints the headline, writes scroll.md/scroll.json.
// viewer file: { id, kind, scroll_s: number|null (null = stayed to the end), moment, why, tag, would_keep }
// Usage: node tools/scroll_moderator.mjs <storyDir> [--strict]. Gate (profiles.json scroll_gate): gone_by_3 <= max_gone_by_3, median scroll >= min_median_frac * duration.
import fs from 'node:fs'; import path from 'node:path';
export const moderate = (views, dur, gate = { max_gone_by_3: 3, min_median_frac: 0.6, min_stayed: 3 }) => {
  const n = views.length, t = v => (v.scroll_s == null ? dur : v.scroll_s), gone = s => views.filter(v => v.scroll_s != null && v.scroll_s < s).length, med = [...views].map(t).sort((a, b) => a - b)[Math.floor((n - 1) / 2)] ?? 0;
  const tags = {}; for (const v of views) if (v.scroll_s != null) (tags[v.tag || 'other'] ??= []).push(v.id);
  const findings = Object.entries(tags).sort((a, b) => b[1].length - a[1].length).map(([tag, ids]) => ({ tag, count: ids.length, ids, kind: ids.length >= 3 ? 'finding' : 'note' }));
  const r = { n, gone_by_3: gone(3), gone_by_10: gone(10), stayed: views.filter(v => v.scroll_s == null).length, median_s: med, findings };
  r.fails = [r.gone_by_3 > gate.max_gone_by_3 && `${r.gone_by_3}/${n} gone by second 3 (max ${gate.max_gone_by_3})`, med < gate.min_median_frac * dur && `median scroll ${med.toFixed(1)} s is under ${(gate.min_median_frac * 100).toFixed(0)} % of ${dur.toFixed(0)} s`, r.stayed < gate.min_stayed && `only ${r.stayed} stayed to the end (min ${gate.min_stayed})`].filter(Boolean); r.ok = !r.fails.length; return r;
};
if (process.argv[1] === new URL(import.meta.url).pathname) {
  const dir = process.argv[2], sd = path.join(dir, 'critique/scroll'), tl = JSON.parse(fs.readFileSync(path.join(dir, 'timeline.json'))), prof = JSON.parse(fs.readFileSync(new URL('../../skills/roblox-story-studio/data/profiles.json', import.meta.url))), bible = fs.existsSync(path.join(dir, 'bible.json')) ? JSON.parse(fs.readFileSync(path.join(dir, 'bible.json'))) : {};
  const views = fs.readdirSync(sd).filter(f => /^viewer-\d+\.json$/.test(f)).map(f => JSON.parse(fs.readFileSync(path.join(sd, f)))).sort((a, b) => a.id - b.id); if (views.length < 10) { console.error(`need 10 viewer-N.json files, found ${views.length}`); process.exit(2); }
  const r = moderate(views, tl.duration, { max_gone_by_3: 3, min_median_frac: 0.6, min_stayed: 3, ...(prof.scroll_gate || {}), ...(prof.profiles?.[bible.profile]?.scroll_gate || prof[bible.profile]?.scroll_gate || {}) });
  const rows = views.map(v => `| ${v.id} | ${v.kind} | ${v.scroll_s == null ? 'stayed' : v.scroll_s + ' s'} | ${v.moment || ''} | ${v.why || ''} |`).join('\n');
  fs.writeFileSync(path.join(sd, 'scroll.json'), JSON.stringify(r, null, 1)); fs.writeFileSync(path.join(sd, 'scroll.md'), `# Scroll test: ${r.gone_by_3} of ${r.n} gone by second 3, ${r.gone_by_10} by second 10, ${r.stayed} stayed; median scroll ${r.median_s.toFixed(1)} s\n\n${r.ok ? 'PASS' : 'FAIL: ' + r.fails.join('; ')}\n\n| viewer | kind | scroll | moment | why |\n|---|---|---|---|---|\n${rows}\n\n## Reasons\n${r.findings.map(f => `- ${f.kind.toUpperCase()} x${f.count}: ${f.tag} (viewers ${f.ids.join(', ')})`).join('\n')}\n\nSimulated viewers: a rehearsal, not a forecast.\n`);
  console.log(`scroll: ${r.ok ? 'PASS' : 'FAIL'} ${JSON.stringify({ gone_by_3: r.gone_by_3, gone_by_10: r.gone_by_10, stayed: r.stayed, median_s: r.median_s, fails: r.fails })}`); process.exit(r.ok || !process.argv.includes('--strict') ? 0 : 1);
}
