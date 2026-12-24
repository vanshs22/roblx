#!/usr/bin/env python3
"""Measures a finished film, not its plan. usage: video_qa.py <film.mp4> [<project>] [--json out.json]     exit 3 = faults.   selftest: --selftest
Frames: rate, time stamps, missing and repeated pictures, black pictures, jumps that are not cuts. Pace: how long the pictures stay. Sound: loudness, peak, silence.
With the project: is every heavy sound heard when it should be, and does every line start on time (A/V sync)."""
import json, pathlib, re, subprocess, sys, tempfile
import numpy as np
SR, W, H = 16000, 90, 160

def probe(film):
    d = json.loads(subprocess.run(['ffprobe', '-v', 'error', '-show_entries', 'stream=codec_type,width,height,r_frame_rate,duration:packet=pts_time,codec_type', '-of', 'json', str(film)], capture_output=True, text=True, check=True).stdout)
    v = next(s for s in d['streams'] if s['codec_type'] == 'video'); a = next((s for s in d['streams'] if s['codec_type'] == 'audio'), None)
    return v, a, sorted(float(p['pts_time']) for p in d['packets'] if p.get('codec_type') == 'video')

def pictures(film):
    raw = subprocess.run(['ffmpeg', '-v', 'error', '-i', str(film), '-map', '0:v', '-fps_mode', 'passthrough', '-vf', f'scale={W}:{H}:flags=area,format=gray', '-f', 'rawvideo', '-'], capture_output=True, check=True).stdout
    return np.frombuffer(raw, np.uint8).reshape(-1, H, W).astype(np.int16)

def sound(film):
    return np.frombuffer(subprocess.run(['ffmpeg', '-v', 'error', '-i', str(film), '-f', 'f32le', '-ac', '1', '-ar', str(SR), '-'], capture_output=True, check=True).stdout, np.float32)

def flips(shots):
    """[(second, saturation, stopped)] -> the seconds of stopped pictures that are nearly as colourful as the moving ones."""
    live = [s for _, s, stopped in shots if not stopped]
    return [t for t, s, stopped in shots if stopped and live and s > 0.7 * sum(live) / len(live)]

def coloured_again(film, P):
    if not (P / 'storyboard.json').exists(): return []
    import cv2
    cap = cv2.VideoCapture(str(film)); shots = []
    for f, b in zip(sorted((P / 'shots').glob('*.json')), json.load(open(P / 'storyboard.json'))):
        shot = json.load(open(f)); scene = json.load(open(P / shot['scene']))
        for part in (0.08, 0.5, 0.92):   # just after the cut, the middle and the end: colour creeps back at any of them
            cap.set(cv2.CAP_PROP_POS_MSEC, (b['start'] + b['seconds'] * part) * 1000); ok, img = cap.read()
            if ok: shots.append((round(b['start'] + b['seconds'] * part, 2), float(cv2.cvtColor(img, cv2.COLOR_BGR2HSV)[..., 1].mean()), scene.get('stopped') == 0.5))   # 0.5: stopped in an earlier picture already
    return flips(shots)

def check(film, project=None):
    v, a, stamps = probe(film); num, den = map(int, v['r_frame_rate'].split('/')); fps = num / den; g = pictures(film); faults = []; bad = lambda kind, t, text: faults.append({'kind': kind, 't': round(float(t), 2), 'text': text})
    ends = pathlib.Path(project or '.') / 'edit.json'; tail = round(json.load(open(ends)).get('black', 0) * fps) if project and ends.exists() else 0
    if tail: g, stamps = g[:-tail], stamps[:-tail]   # the planned black at the very end is no fault
    step = np.diff(stamps)
    for i in np.flatnonzero(np.abs(step - 1 / fps) > 0.25 / fps): bad('STAMP', stamps[i], f'{step[i] * 1000:.0f} ms between two pictures, not {1000 / fps:.0f}')
    if len(g) != len(stamps): bad('MISSING', 0, f'{len(stamps)} pictures in the file, {len(g)} can be decoded')
    d = np.abs(np.diff(g, axis=0)).mean((1, 2)); same = d < 0.02; run = 0
    for i, s in enumerate(same):   # one repeated picture is a held pose; three in a row is a frozen film
        run = run + 1 if s else 0
        if run == 3: bad('FROZEN', i / fps, 'the picture stands completely still')
    flat = g.std((1, 2)) < 14   # one grey all over: nothing stands out from the background
    if flat.mean() > 0.25: bad('FLAT', float(np.argmax(flat)) / fps, f'{flat.mean():.0%} of the film is flat grey: more light on the figure, a darker or softer background')
    idle = 0
    for i, m in enumerate(d):
        idle = idle + 1 if m < 0.15 else 0
        if idle == int(3.5 * fps): bad('STILL', i / fps - 3.5, 'almost nothing moves for 3.5 s: move the camera or somebody')
    dips = []
    if project:
        sys.path.insert(0, str(pathlib.Path(__file__).resolve().parent)); from soundtrack import stretched
        edit = json.load(open(pathlib.Path(project) / 'edit.json')); dips = [stretched(edit['slow'])(t) for t, k in edit['cuts'] if k == 'dip']   # a planned fade is black for a moment
    for i in [i for i in np.flatnonzero(g.mean((1, 2)) < 6) if not any(abs(i / fps - t) < 0.15 for t in dips)][:1]: bad('BLACK', i / fps, 'black picture')
    near = lambda i: np.median(np.r_[d[max(0, i - 6):i], d[i + 1:i + 7]]) if len(d) > 2 else 0
    jumps = [i + 1 for i in range(len(d)) if d[i] > 9 and d[i] > 3.2 * near(i) + 2]; cuts = [j / fps for j in jumps]
    out = {'film': pathlib.Path(film).name, 'size': f"{v['width']}x{v['height']}", 'fps': round(fps, 3), 'pictures': len(g), 'seconds': round(len(g) / fps, 2), 'repeated_pictures': int(same.sum()), 'cuts_seen': len(cuts)}
    lengths = np.diff([0, *cuts, len(g) / fps]); out['shot_seconds'] = {'median': round(float(np.median(lengths)), 2), 'longest': round(float(lengths.max()), 2)}
    if a:
        said = subprocess.run(['ffmpeg', '-hide_banner', '-nostats', '-i', str(film), '-af', 'ebur128=peak=true', '-f', 'null', '-'], capture_output=True, text=True).stderr.rsplit('Summary:', 1)[1]
        lufs, peak = float(re.search(r'I:\s+(-?[\d.]+|-inf)', said)[1]), float(re.search(r'Peak:\s+(-?[\d.]+|-inf)', said)[1]); out |= {'lufs': lufs, 'true_peak': peak}
        if not -15.5 < lufs < -12.5: bad('LOUD', 0, f'{lufs} LUFS, wanted -14')
        if peak > -0.5: bad('CLIP', 0, f'true peak {peak} dB')
        if abs(float(a['duration']) - len(g) / fps - tail / fps) > 0.12: bad('SYNC', len(g) / fps, f"sound lasts {float(a['duration']):.2f} s, pictures {len(g) / fps:.2f} s")
    else: bad('MUTE', 0, 'no sound')
    if project:
        for t in coloured_again(film, pathlib.Path(project)): bad('COLOUR', t, 'time stands still here, but the colour is back')
    heard = pathlib.Path(project or '.') / 'sound/audio_qa.json'
    if project:
        for text in (json.load(open(heard))['faults'] if heard.exists() else ['the sound was never built: run soundtrack.py and give finish.py --sound']): bad('AUDIO', 0, text)
    if project and a:
        P = pathlib.Path(project); when = stretched(edit['slow']); planned = [when(t) for t, k in edit['cuts'] if k == 'cut' and t > 0]
        for t in planned:
            if not any(abs(t - c) < 2.5 / fps for c in cuts): out.setdefault('soft_cuts', []).append(round(t, 2))   # two alike pictures: worth a look, not a fault
        soft = [when(t) for t, k in edit['cuts'] if k != 'cut'] + [when(m['hit']) for m in json.load(open(P / 'mood.json')) if 'hit' in m]   # the white flash of a blow is no jump
        for c in cuts:
            if not any(abs(c - t) < 2.5 / fps for t in planned) and not any(abs(c - t) < 0.6 for t in soft): bad('JUMP', c, 'the picture jumps where no cut is planned')
        x = sound(film); hop = SR // 200; e = np.sqrt((x[:len(x) // hop * hop].reshape(-1, hop) ** 2).mean(1)); offs = []
        for q in json.load(open(P / 'voices.json')):   # the first sound of a line, against where the line should start
            t = when(q['at']); i = int(t * 200); before, after = e[max(0, i - 30):max(1, i - 4)], e[i:i + 80]
            if not len(after) or after.max() < 0.02: bad('SILENT', t, f"{q['who']} should speak and does not"); continue
            quiet = before.max() if len(before) else 0
            if quiet < after.max() * 0.35: offs.append((int(np.argmax(after > max(quiet * 1.6, after.max() * 0.25)))) / 200)
        out['line_starts_ms'] = [round(o * 1000) for o in offs]
        if offs and np.median(offs) > 0.16: bad('SYNC', 0, f'lines start {np.median(offs) * 1000:.0f} ms late')
    return out, faults

def selftest():
    with tempfile.TemporaryDirectory() as tmp:
        base = f"testsrc2=size=270x480:rate=30:duration=4"; tone = 'sine=frequency=300:sample_rate=48000:duration=4'
        def film(name, vf='null', src=base, af='volume=-14dB', extra=()):
            p = f'{tmp}/{name}.mp4'; subprocess.run(['ffmpeg', '-y', '-v', 'error', '-f', 'lavfi', '-i', src, '-f', 'lavfi', '-i', tone, '-vf', vf, '-af', af + ',loudnorm=I=-14:TP=-1.5' if af else 'anull', *extra, '-c:v', 'libx264', '-preset', 'ultrafast', '-ar', '48000', p], check=True); return {f['kind'] for f in check(p)[1]}
        good = film('good'); assert not good, good
        assert flips([(0, 100, False), (1, 30, True), (2, 90, True)]) == [2]
        assert 'FROZEN' in film('frozen', "loop=loop=20:size=1:start=40,setpts=N/30/TB"); assert 'STAMP' in film('gap', "select='not(between(n,40,48))'", extra=('-fps_mode', 'vfr'))
        assert 'BLACK' in film('black', "drawbox=c=black:t=fill:enable='between(n,30,33)'"); assert 'LOUD' in film('quiet', af=''), 'a quiet film must fail'
    print('selftest ok')

if __name__ == '__main__':
    a = sys.argv[1:]
    if '--selftest' in a: selftest(); sys.exit(0)
    to = a[a.index('--json') + 1] if '--json' in a else None; rest = [x for x in a if x not in ('--json', to)]; out, faults = check(*rest[:2])
    print(json.dumps(out)); [print(f"{f['kind']:7} {f['t']:6.2f}s {f['text']}") for f in faults]; print(f'video_qa: {len(faults)} faults')
    if to: json.dump(out | {'faults': faults}, open(to, 'w'), indent=1)
    sys.exit(3 if faults else 0)
