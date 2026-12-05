// Voice with word timings. Usage: node tools/voice.mjs <beats.json> <outDir> [voice] [rate%]
// beats.json: [{id, line}]. Writes outDir/line-NN.mp3, outDir/voice.mp3 (lines joined with short gaps) and outDir/timing.json:
// { voice, rate, duration, lines:[{index, id, text, start, end, words:[{word,start,end}]}] }  (times in seconds on the joined track)
import fs from 'node:fs'; import path from 'node:path'; import { execFileSync } from 'node:child_process';
import { MsEdgeTTS, OUTPUT_FORMAT } from 'msedge-tts';
const [beatsFile, out, voice = 'en-US-AvaNeural', rateArg = '+18', pitchArg = '+0Hz'] = process.argv.slice(2), FF = process.env.FFMPEG || 'ffmpeg', GAP = +(process.env.GAP || 0.16);
const beats = JSON.parse(fs.readFileSync(beatsFile)); fs.mkdirSync(out, { recursive: true });
const dur = f => +execFileSync(FF, ['-i', f, '-f', 'null', '-'], { encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe'] }).toString() || 0;
const probe = f => { try { execFileSync(FF, ['-i', f], { stdio: 'pipe' }); } catch (e) { const m = /Duration: (\d+):(\d+):([\d.]+)/.exec(String(e.stderr)); return +m[1] * 3600 + +m[2] * 60 + +m[3]; } };
const lines = []; let clock = 0;
for (let i = 0; i < beats.length; i++) {
  const text = beats[i].line, file = path.join(out, `line-${String(i).padStart(2, '0')}.mp3`), tts = new MsEdgeTTS();
  await tts.setMetadata(voice, OUTPUT_FORMAT.AUDIO_24KHZ_96KBITRATE_MONO_MP3, { wordBoundaryEnabled: true });
  const { audioStream, metadataStream } = await tts.toStream(text, { rate: `${rateArg.startsWith('-') ? '' : '+'}${rateArg.replace('+', '')}%`, pitch: pitchArg });
  const chunks = [], meta = []; audioStream.on('data', d => chunks.push(d)); metadataStream?.on('data', d => meta.push(d.toString()));
  await new Promise((ok, no) => { audioStream.on('end', ok); audioStream.on('error', no); });
  fs.writeFileSync(file, Buffer.concat(chunks)); tts.close?.();
  const words = []; for (const m of meta) { try { for (const x of JSON.parse(m).Metadata || []) if (x.Type === 'WordBoundary') words.push({ word: x.Data.text.Text, start: x.Data.Offset / 1e7, end: (x.Data.Offset + x.Data.Duration) / 1e7 }); } catch {} }
  const d = probe(file); if (!d || !words.length) throw new Error(`line ${i}: no audio or no word timings`);
  const lead = beats[i].lead || 0;   // lead: silence BEFORE the words, inside the beat, so the picture can act first
  lines.push({ index: i, id: beats[i].id, text, start: +clock.toFixed(3), end: +(clock + lead + d).toFixed(3), words: words.map(w => ({ word: w.word, start: +(clock + lead + w.start).toFixed(3), end: +(clock + lead + w.end).toFixed(3) })) });
  clock += lead + d + GAP + (beats[i].pad || 0); console.log(i, d.toFixed(2), text.slice(0, 50));
}
// join: concat with silence between lines
const list = path.join(out, 'concat.txt'), sil = path.join(out, 'gap.mp3');
execFileSync(FF, ['-y', '-loglevel', 'error', '-f', 'lavfi', '-i', 'anullsrc=r=24000:cl=mono', '-t', String(GAP), '-c:a', 'libmp3lame', '-b:a', '96k', sil]);
const padFile = secs => { const f = path.join(out, `pad-${secs}.mp3`); if (!fs.existsSync(f)) execFileSync(FF, ['-y', '-loglevel', 'error', '-f', 'lavfi', '-i', 'anullsrc=r=24000:cl=mono', '-t', String(secs), '-c:a', 'libmp3lame', '-b:a', '96k', f]); return path.resolve(f); };
fs.writeFileSync(list, lines.map((l, i) => (beats[i].lead ? `file '${padFile(beats[i].lead)}'\n` : '') + `file '${path.resolve(out, `line-${String(i).padStart(2, '0')}.mp3`)}'\nfile '${path.resolve(sil)}'` + (beats[i].pad ? `\nfile '${padFile(beats[i].pad)}'` : '')).join('\n'));
execFileSync(FF, ['-y', '-loglevel', 'error', '-f', 'concat', '-safe', '0', '-i', list, '-c:a', 'libmp3lame', '-b:a', '96k', path.join(out, 'voice.mp3')]);
fs.writeFileSync(path.join(out, 'timing.json'), JSON.stringify({ voice, rate: rateArg, duration: +clock.toFixed(3), lines }, null, 1)); console.log('total', clock.toFixed(2), 's');
