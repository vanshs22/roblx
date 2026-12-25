#!/usr/bin/env python3
"""Render, check, and reshoot only the pictures that failed (3 tries each). usage: reshoot.py <engine> <project> <name> [short.mjs args]
A camera fault gets another camera (swung round, or pulled back); a still picture gets a push in. parts.mjs re-renders only what changed.
exit 0 = gate passes. The log is renders/<name>-reshoot.json."""
import json, math, pathlib, re, subprocess, sys

CAMERA = re.compile(r'no face|face of|cuts the head|leaves the picture|is turned|is not whole|in front of|hides|camera|contrast|too dark|jumps|same side')
TRIES = (('swing', 25), ('swing', -25), ('back', 1.18))

FRAMINGS = ('face', 'chest_up', 'waist_up', 'knees_up', 'whole_body', 'wide', 'far')   # camera.ts, tight to wide

def reshot(camera, how, by, why=(), times=1):
    """A new camera from the first one, following what the fault asks: higher, or include someone; else swung, pulled back or pushed in.
    A key is either absolute (from/look) or tied to a body or a thing (on/framing/yaw)."""
    keys = json.loads(json.dumps(camera['keys']))
    high = any('camera higher' in w for w in why)
    wanted = [n for w in why for n in re.findall(r'[Aa]dd "include"(?: with |: ")(\w+)', w)]
    step = lambda k, n: FRAMINGS[max(0, min(len(FRAMINGS) - 1, FRAMINGS.index(k.get('framing', 'chest_up')) + n))]
    for k in keys:
        if wanted and 'on' in k: k['include'] = list(dict.fromkeys([*k.get('include', []), *(n for n in wanted if n != k['on'])]))
        if 'from' in k:
            (x, y, z), (a, b, c) = k['from'], k['look']; dx, dz = x - a, z - c
            if high: k['from'] = [x, round(y + 0.35 * times, 3), z]
            elif how == 'swing' and not wanted: r = math.radians(by); k['from'] = [round(a + dx * math.cos(r) + dz * math.sin(r), 3), y, round(c - dx * math.sin(r) + dz * math.cos(r), 3)]
            elif how == 'back' or wanted: f = by if how == 'back' and not wanted else 1.18 ** times; k['from'] = [round(a + dx * f, 3), round(b + (y - b) * f, 3), round(c + dz * f, 3)]
        elif high: k['rise'] = round(k.get('rise', 0.08) + 0.35 * times, 3)
        elif how == 'swing' and not wanted:
            turn = 'yaw' if 'yaw' in k else 'side'; k[turn] = k.get(turn, 0) + by
        elif how == 'back' or wanted: k['framing'] = step(k, 1)
    if how == 'push':
        last = keys[-1]
        if 'from' in last: last['from'] = [round(f + (l - f) * by, 3) for f, l in zip(keys[0]['from'], keys[0]['look'])]
        else: last['framing'] = step(keys[0], -1)
    return {**camera, 'keys': keys}

def shot_at(t, seconds, names):
    """The picture on screen at second t."""
    end = 0
    for name, s in zip(names, seconds):
        end += s
        if t < end: return name
    return names[-1] if names else None

def filmed(said):
    """The faults video_qa found in the film that another take can cure: a picture that stands still, or one that jumps."""
    return [(k, float(t), text.strip()) for k, t, text in re.findall(r'^(STILL|JUMP) +([\d.]+)s (.*)$', said, re.M)]

def main(engine, proj, name, *rest):
    here = pathlib.Path(__file__).parent; proj = pathlib.Path(proj).resolve(); first, tried, log = {}, {}, []
    while True:
        r = subprocess.run([sys.executable, '-I', str(here / 'gate.py'), str(pathlib.Path(engine) / 'render'), str(proj), name, *rest], capture_output=True, text=True)
        print(r.stdout[-3000:], r.stderr[-800:], sep='')
        names = sorted(f.stem for f in (proj / 'shots').glob('*.json')); bad = {}
        for line in r.stdout.splitlines():
            if m := re.match(r'BLOCK Pace: the cut to "(\w+)" shows the (same place from the same side)', line): bad.setdefault(m[1], []).append(m[2])
            if line.startswith('BLOCK ') and (m := re.match(r'BLOCK (\w+):\s*(.*)', line)) and m[1] in names: bad.setdefault(m[1], []).append(m[2])
        film = proj / 'renders' / f'{name}.mp4'
        if film.exists() and (proj / 'storyboard.json').exists():
            q = subprocess.run([sys.executable, '-I', str(here / 'video_qa.py'), str(film), str(proj)], capture_output=True, text=True)
            board = json.loads((proj / 'storyboard.json').read_text())
            for kind, t, text in filmed(q.stdout): bad.setdefault(shot_at(t + (1.7 if kind == 'STILL' else 0), [b['seconds'] for b in board], names), []).append(text)
        todo = [n for n, why in bad.items() if tried.get(n, 0) < len(TRIES) and any(CAMERA.search(w) or 'still' in w for w in why)]
        log.append({'faults': bad, 'reshot': todo})
        (proj / 'renders').mkdir(exist_ok=True); (proj / 'renders' / f'{name}-reshoot.json').write_text(json.dumps(log, indent=1))
        if not todo: print(f'reshoot: {len(log) - 1} rounds, {sum(tried.values())} pictures taken again, {len(bad)} still failing'); return r.returncode
        for n in todo:
            f = proj / 'shots' / f'{n}.json'; shot = json.loads(f.read_text()); first.setdefault(n, shot['camera'])
            how, by = ('push', 0.22) if any('still' in w for w in bad[n]) else TRIES[tried.get(n, 0)]
            if how == 'swing' and any('same side' in w for w in bad[n]): by *= 1.8   # 25 degrees still reads as the same view
            tried[n] = tried.get(n, 0) + 1; shot['camera'] = reshot(first[n], how, by, bad[n], tried[n]); f.write_text(json.dumps(shot, indent=1))
            print(f'reshoot {n}: {how} {by} because {bad[n][0][:90]}')

if __name__ == '__main__':
    if sys.argv[1] == '--selftest':
        c = {'keys': [{'from': [0, 1, 4], 'look': [0, 1, 0]}, {'from': [0, 1, 4], 'look': [0, 1, 0]}]}
        s = reshot(c, 'swing', 90)['keys'][0]['from']; assert abs(s[0] - 4) < 1e-6 and abs(s[2]) < 1e-6
        assert reshot(c, 'back', 1.5)['keys'][0]['from'] == [0, 1, 6] and reshot(c, 'push', 0.25)['keys'][1]['from'] == [0, 1, 3] and c['keys'][0]['from'] == [0, 1, 4]
        assert shot_at(2.5, [2, 2], ['a', 'b']) == 'b' and shot_at(9, [2], ['a']) == 'a'
        t = {'keys': [{'on': 'kael', 'framing': 'face', 'yaw': 10}]}
        assert reshot(t, 'swing', 25)['keys'][0]['yaw'] == 35 and reshot(t, 'back', 1.18)['keys'][0]['framing'] == 'chest_up'
        assert reshot(t, 'swing', 25, ['put the camera higher'])['keys'][0] == {**t['keys'][0], 'rise': 0.43}
        assert reshot(t, 'swing', 25, ['Add "include" with mira to the camera', 'Add "include": "candle" to the camera.'])['keys'][0]['include'] == ['mira', 'candle']
        assert filmed('STILL    2.00s almost\nJUMP    33.43s the picture jumps\nLOUD 0.00s x\n') == [('STILL', 2.0, 'almost'), ('JUMP', 33.43, 'the picture jumps')]
        assert reshot(c, 'swing', 25, ['put the camera higher'], 2)['keys'][0]['from'] == [0, 1.7, 4]
        print('selftest ok'); sys.exit(0)
    sys.exit(main(*sys.argv[1:]))
