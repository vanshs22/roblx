#!/usr/bin/env python3
"""The whole sound of a film, made from what happens in it. usage: soundtrack.py <engine> <project> <out.wav> --earshot <earshot binary> [--cache dir]
Voices sit where the speaker stands; every step, touch, throw and blow comes from the performance itself (motion.mjs); ambience from the place; music from the
tension of the story (music.py, or library/audio/music_<kind>.* from Openverse). Everything makes room for the voice. -14 LUFS.   selftest: --selftest"""
import hashlib, json, pathlib, re, subprocess, sys, tempfile, wave
from concurrent.futures import ThreadPoolExecutor
import numpy as np
sys.path.insert(0, str(pathlib.Path(__file__).resolve().parent))
from music import SR, compose, scored
from play import LIB, prop_facts
MAP = json.load(open(LIB / 'audio.json')); GENRES = json.load(open(LIB / 'genres.json')); BRIDGE = 0.45; db = lambda x: 10 ** (x / 20)

def read(path):
    raw = subprocess.run(['ffmpeg', '-v', 'error', '-i', str(path), '-f', 'f32le', '-ac', '2', '-ar', str(SR), '-'], capture_output=True, check=True).stdout; return np.frombuffer(raw, np.float32).reshape(-1, 2).astype(float)

def stretched(slow):
    """Time in the shots -> time in the finished film: slow motion makes room."""
    return lambda t: t + sum((min(t, b) - a) * (1 / s - 1) for a, b, s in slow if t > a)

def smooth_env(x, attack, release):
    """How loud, moment by moment (100 a second): quick to rise, slow to fall."""
    hop = SR // 100; e = np.sqrt((x[:len(x) // hop * hop].reshape(-1, hop, *x.shape[1:]) ** 2).reshape(len(x) // hop, -1).mean(1)); out = np.empty_like(e); v = 0.0
    for i, k in enumerate(e): v += (k - v) * (1 - np.exp(-0.01 / (attack if k > v else release))); out[i] = v
    return np.interp(np.arange(len(x)) / hop, np.arange(len(out)), out) if len(out) else np.zeros(len(x))

def silent_cuts(cuts, heard, near=0.1): return [t for t in cuts if not any(abs(t - h) <= near for h in heard)]

def duck(bed, voice, by):
    e = smooth_env(voice, 0.04, 0.35); gain = 1 - (1 - db(by)) * np.clip(e / 0.03, 0, 1); ahead = SR // 12; return bed * np.r_[gain[ahead:], np.full(ahead, gain[-1])][:, None]

def main(engine, project, out, earshot, cache):
    P = pathlib.Path(project); cache.mkdir(parents=True, exist_ok=True); tools = pathlib.Path(__file__).parent
    ev = P / 'sound/events.json'; r = subprocess.run(['node', str(tools / 'motion.mjs'), str(engine), str(P), '--json', str(ev)], capture_output=True, text=True)
    if not ev.exists(): raise SystemExit(r.stdout + r.stderr)
    shots = json.load(open(ev))['shots']; short = json.load(open(P / 'short.json')); edit = json.load(open(P / 'edit.json')); voices = json.load(open(P / 'voices.json')); mood = json.load(open(P / 'mood.json')); story = json.load(open(P / 'story.json'))
    when = stretched(edit['slow']); seconds = when(mood[-1]['to']) + short.get('hold_after', 0); n = int(seconds * SR); bus = {k: np.zeros((n, 2)) for k in ('voice', 'foley', 'ambience', 'music')}; cues = []
    place_at = lambda t: next((m for m in mood if m['at'] <= t < m['to']), mood[-1])
    def put(k, a, t, level=0.0, pan=0.0):
        i = int(max(0, t) * SR); a = a[:max(0, n - i)] * db(level); pan = float(np.clip(pan, -1, 1)); l, r = np.cos((pan + 1) * np.pi / 4) * 1.414, np.sin((pan + 1) * np.pi / 4) * 1.414; bus[k][i:i + len(a)] += a * [min(l, 1.2), min(r, 1.2)]
    # ---- everything that makes a noise
    wants = []   # (time in the film, words, level, pan, why)
    def want(entry, t, pan, away, why, **fill): words, level = entry; wants.append((when(t), words.format(**fill), level - 12 * np.log10(max(away, 1.5) / 3) * 0.8, pan * 0.7, why))
    for s in shots:
        for e in s['sounds']:
            if e['kind'] not in MAP['events']: continue
            m = place_at(s['from'] + e['t']); ground = MAP['ground'].get(m['place'], MAP['ground']['_default']); stuff = MAP['stuff'][prop_facts(e.get('with') or '')['sound']] if e.get('thing') else 'a wooden box'
            want(MAP['events'][e['kind']], s['from'] + e['t'], e['pan'], e['away'], f"{e.get('who') or e.get('thing')} {e['kind']}", ground=ground, stuff=stuff)
    for t, cut in edit['cuts']:
        if cut in MAP['cuts']: want(MAP['cuts'][cut], t - 0.12, 0, 3, f'{cut} cut')
    offsets = {s['scene']: x['starts_at'] - s['scene_from'] for x in short['shots'] for s in [json.load(open(P / x['file']))]}
    stopped = -9.0
    for scene, at in offsets.items():
        for f in json.load(open(P / scene)).get('effects', []):
            again = f['effect'] == 'time_stop' and at + f['from'] - stopped < 3
            if f['effect'] == 'time_stop': stopped = at + f['from']
            if f['effect'] in MAP['effects'] and not again: want(MAP['effects'][f['effect']], at + f['from'], 0, 3, f['effect'])
    for q in json.load(open(P / 'sounds.json')) if (P / 'sounds.json').exists() else []: want((q['sound'], q['db'] - 3), q['at'], 0, 3, 'written in the story')
    spoke = json.load(open(P / 'words.json'))['words']; story = json.load(open(P / 'story.json')); heard_words = []
    for word, at in spoke:
        for pattern, (words, level, after) in MAP['said'].items():
            if re.fullmatch(pattern, re.sub(r"[^a-z']", '', word.lower())): want((words, level), at + after, 0, 3, f'the word "{word}"'); heard_words.append((at + after, words))
    turn = next((m['at'] for m in mood if m['part'] == 'climax'), None)
    if turn: want(MAP['reveal'], turn - 1.5, 0, 3, 'the climax is coming')
    def make(words, take):
        # a real recording beats a made one: tools/openverse.py "<words>" fx_<slug> puts it here
        own = sorted((LIB / 'audio').glob(f"fx_{re.sub(r'[^a-z]+', '_', words.lower())[:40]}.[!j]*")) if (LIB / 'audio').exists() else []
        if own: return read(own[0])[:SR * 3]
        f = cache / f"{re.sub(r'[^a-z]+', '_', words.lower())[:40]}_{hashlib.sha1(words.encode()).hexdigest()[:6]}_{take}.wav"
        if not f.exists():
            r = subprocess.run([earshot, 'make', words, '--seed', str(take + 1), '-o', str(f)], capture_output=True, text=True)
            if not f.exists(): print('soundtrack: no sound for', words, r.stderr[-120:]); return None
        return read(f)
    beds = {m['place']: MAP['ambience'].get(m['place'], MAP['ambience']['_default']) for m in mood}; need = sorted({(w[1], i % 4) for i, w in enumerate(wants)} | {(b[0], 0) for b in beds.values()})
    with ThreadPoolExecutor(4) as pool: made = dict(zip(need, pool.map(lambda q: make(*q), need)))
    for i, (t, words, level, pan, why) in enumerate(wants):
        a = made[(words, i % 4)]
        if a is None or any(c['sound'] == words and abs(t - c['at']) < 0.06 for c in cues): continue
        a = a / (np.sqrt((a[np.abs(a).max(1) > np.abs(a).max() * 0.1] ** 2).mean()) + 1e-9) * 0.5; hit = int(np.argmax(np.abs(a).max(1))) / SR   # the moment you hear is the moment you see
        put('foley', a, t - (hit if hit < 0.6 or 'riser' in words else 0) + (1.5 if 'riser' in words else 0), level, pan); cues.append({'at': round(t, 3), 'sound': words, 'why': why, 'pan': round(pan, 2), 'db': round(float(level), 1)})
    # ---- the place behind it
    edges = [(m['place'], when(m['at']), when(m['to'])) for m in mood]; joined = []
    for p, a, b in edges:
        if joined and joined[-1][0] == p: joined[-1][2] = b
        else: joined.append([p, a, b])
    for k, (p, a, b) in enumerate(joined):
        a = max(0, a - (BRIDGE if k else 0))   # J cut: the next place is heard before it is seen
        own = next(iter(sorted((LIB / 'audio').glob(f'ambience_{p}.[!j]*'))), None) if (LIB / 'audio').exists() else None; words, level = beds[p]; x = read(own) if own else made[(words, 0)]
        if x is None: continue
        long = int((b - a + 0.5) * SR); x = np.tile(x, (long // len(x) + 1, 1))[:long]; f = min(int(0.25 * SR), long // 3); x[:f] *= np.linspace(0, 1, f)[:, None]; x[-f:] *= np.linspace(1, 0, f)[:, None]; put('ambience', x / (np.sqrt((x ** 2).mean()) + 1e-9), a - 0.25, level)
    # ---- words, from where the speaker stands
    for v in voices:
        with wave.open(str(P / v['file'])) as f: a = np.frombuffer(f.readframes(f.getnframes()), np.int16) / 32768; a = np.interp(np.arange(0, len(a), f.getframerate() / SR), np.arange(len(a)), a)
        s = next((s for s in shots if s['from'] <= v['at'] + 0.2 < s['to']), shots[-1]); pan = s['people'].get(v['who'], 0) if v['who'] != 'narrator' else 0; a = a - np.convolve(a, np.ones(480) / 480, 'same'); a = np.tanh(a / (np.sqrt((a ** 2).mean()) + 1e-9) * 0.11 * 1.6) / 1.6
        put('voice', np.repeat(a[:, None], 2, 1), when(v['at']), v.get('gain', 0), pan * 0.35)
    # ---- music
    timed = [{**m, 'at': when(m['at']), 'to': when(m['to']), 'score': m.get('score', 'wonder')} for m in mood]
    x = scored(timed, seconds)
    # ---- a room answers, a field does not
    wet = np.zeros(n); inside = [(when(m['at']), when(m['to']), MAP['rooms'].get(m['place'], 0)) for m in mood]
    for a, b, size in inside: wet[int(a * SR):int(b * SR)] = size
    if wet.any():
        tail = int(SR * 0.35); hall = np.random.default_rng(3).normal(0, 1, (tail, 2)) * np.exp(-np.arange(tail) / SR * 16)[:, None]; hall[:int(SR * 0.012)] = 0; hall /= np.sqrt((hall ** 2).sum(0)); size = n + tail
        for k, much in (('voice', 0.7), ('foley', 1.0)): bus[k] += np.fft.irfft(np.fft.rfft(bus[k] * wet[:, None], size, 0) * np.fft.rfft(hall, size, 0), size, 0)[:n] * much
    m = min(n, len(x)); bus['music'][:m] = x[:m] / (np.sqrt((x ** 2).mean()) + 1e-9) * db(-26)
    late = int(0.017 * SR); m1 = bus['music'].mean(1); side = np.concatenate([np.zeros(late), m1[:-late]]); low = np.convolve(side, np.ones(110) / 110, 'same'); side = (side - low) * 0.9   # width for the music above 400 Hz only; it cancels out on a mono phone
    bus['music'] = bus['music'] + np.stack([side, -side], 1)
    drops = [b['at'] for a, b in zip(timed, timed[1:]) if b['score'] != a['score'] and b['score'] in ('time_stop_void', 'horror_reveal')]
    for at in drops:   # the vacuum before the twist: 0.9 s with no music at all
        gain = np.interp(np.arange(n) / SR, [at - 0.9, at - 0.75, at, at + 0.3], [1, 0, 0, 1]); bus['music'] *= gain[:, None]; bus['ambience'] *= (0.3 + 0.7 * gain)[:, None]
    for m in timed:   # in stopped time the street is gone
        if m['score'] == 'time_stop_void':
            bus['ambience'][int(m['at'] * SR):int(m['to'] * SR)] *= 0
            hush = np.interp(np.arange(n) / SR, [m['at'] - 0.03, m['at'], m['at'] + 0.45, m['at'] + 0.7], [1, 0, 0, 1]); bus['music'] *= hush[:, None]   # the instant time stops there is nothing at all, then only the drone
    for at in [when(m['blow']) for m in mood if 'blow' in m]:   # half a second of nothing makes the hit twice as big
        gain = np.interp(np.arange(n) / SR, [at - 0.5, at - 0.4, at - 0.03, at], [1, 0, 0, 1])[:, None]; bus['music'] *= gain; bus['ambience'] *= gain; bus['foley'] *= 0.25 + 0.75 * gain
    v = bus['voice']; mix = v + duck(bus['foley'], v, -4) + duck(bus['ambience'], v, -4) + duck(bus['music'], v, -14)
    tmp = pathlib.Path(tempfile.mkdtemp()) / 'mix.raw'; mix.astype(np.float32).tofile(tmp); src = ['-f', 'f32le', '-ar', str(SR), '-ac', '2', '-i', str(tmp)]
    said = subprocess.run(['ffmpeg', '-hide_banner', *src, '-af', 'loudnorm=I=-14:TP=-1.5:LRA=11:print_format=json', '-f', 'null', '-'], capture_output=True, text=True).stderr; q = json.loads(said[said.rindex('{'):])
    subprocess.run(['ffmpeg', '-y', '-v', 'error', *src, '-af', f"loudnorm=I=-14:TP=-1.5:LRA=11:measured_I={q['input_i']}:measured_TP={q['input_tp']}:measured_LRA={q['input_lra']}:measured_thresh={q['input_thresh']}:offset={q['target_offset']}:linear=true,aresample=192000,alimiter=limit=0.68:attack=2:release=60:level=false", '-ar', str(SR), '-c:a', 'pcm_s16le', str(out)], check=True)
    json.dump(sorted(cues, key=lambda c: c['at']), open(P / 'sound/cues.json', 'w'), indent=1)
    said = v[np.abs(smooth_env(v, 0.01, 0.1)) > 0.02]; rest = (mix - v)[np.abs(smooth_env(v, 0.01, 0.1)) > 0.02]; clear = 20 * np.log10((np.sqrt((said ** 2).mean()) + 1e-9) / (np.sqrt((rest ** 2).mean()) + 1e-9)) if len(said) else 99
    credits = ['# Sound credits', '', '- Sound effects and ambience: rendered by Earshot (MIT, https://github.com/Leonxlnx/earshot); its sounds are free to use.', '- Voices: Kokoro text to speech (Apache-2.0).', f'- Music: {"see below" if own else "composed for this film by tools/music.py"}.'] + [f"- {json.load(open(j))['attribution']}" for j in sorted((LIB / 'audio').glob('*.json')) if any(j.stem == f'ambience_{p}' for p in beds) or own and j.stem == own.stem]
    (P / 'CREDITS.md').write_text('\n'.join(credits) + '\n')
    loud = lambda x, a, b: float(np.sqrt((x[int(max(0, a) * SR):int(b * SR)] ** 2).mean() + 1e-12)); faults = []
    if len({m['score'] for m in timed}) < 3: faults.append('the music has fewer than 3 moods')
    if not drops: faults.append('no music drop before a twist')
    for at in drops:
        if loud(bus['music'], at - 0.7, at - 0.05) > 0.2 * loud(bus['music'], 0, seconds): faults.append(f'the music does not stop before the twist at {at:.1f} s')
    for at, words in heard_words:
        if not any(c['sound'] == words and abs(c['at'] - when(at)) < 0.6 for c in cues): faults.append(f'no sound of {words!r} at {when(at):.1f} s')
    swish = [c for c in cues if 'whoosh' in c['sound']]
    if len(swish) > 0.2 * len(cues): faults.append(f'{len(swish)} of {len(cues)} sounds are a whoosh; 1 in 5 at most')
    faults += [f'a whoosh in stopped time at {c["at"]:.1f} s' for c in swish for m in timed if m['score'] == 'time_stop_void' and m['at'] + 0.3 < c['at'] < m['to']]
    ends = [t for _, t in spoke]; gaps = np.diff(ends)
    if len(gaps) > 8 and float(np.std(gaps)) < 0.08: faults.append('the voice never pauses differently: give lines "rest" of different lengths')
    json.dump({'faults': faults, 'drops': drops, 'scores': [m['score'] for m in timed]}, open(P / 'sound/audio_qa.json', 'w'), indent=1); [print('AUDIO BLOCK ' + f) for f in faults]
    print(f"soundtrack: {seconds:.1f} s, {len(cues)} sounds from {len(need)} takes, moods {len({m['score'] for m in timed})}, words {clear:.1f} dB above the rest"); return 0

if __name__ == '__main__':
    a = sys.argv[1:]
    if '--selftest' in a:
        w = stretched([[1.0, 2.0, 0.5]]); assert w(0.5) == 0.5 and w(1.5) == 2.0 and w(3) == 4.0
        v = np.zeros((SR * 3, 2)); v[SR:2 * SR] = 0.2 * np.sin(np.arange(SR) * 0.05)[:, None]; b = duck(np.ones((SR * 3, 2)), v, -9); assert b[SR // 2, 0] > 0.99 and abs(b[int(1.6 * SR), 0] - db(-9)) < 0.02 and b[int(2.95 * SR), 0] > 0.8; assert silent_cuts([1, 2, 3], [1.05, 2.5]) == [2, 3]; print('selftest ok'); sys.exit(0)
    opt = lambda k, d: a[a.index(k) + 1] if k in a else d
    sys.exit(main(pathlib.Path(a[0]), a[1], a[2], opt('--earshot', 'earshot'), pathlib.Path(opt('--cache', '/tmp/earshot_takes'))))
