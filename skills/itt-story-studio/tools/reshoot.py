#!/usr/bin/env python3
"""Render, check, and reshoot only the pictures that failed (3 tries each). usage: reshoot.py <engine> <project> <name> [short.mjs args]
A camera fault gets another camera (swung round, or pulled back); a still picture gets a push in. parts.mjs re-renders only what changed.
exit 0 = gate passes. The log is renders/<name>-reshoot.json."""
import json, math, pathlib, re, subprocess, sys

CAMERA = re.compile(r'no face|face of|cuts the head|leaves the picture|is turned|is not whole|in front of|hides|camera|contrast|too dark')
TRIES = (('swing', 25), ('swing', -25), ('back', 1.18))

def reshot(camera, how, by):
    """A new camera from the first one: swung round what it looks at, pulled back from it, or pushing in."""
    keys = json.loads(json.dumps(camera['keys']))
    for k in keys:
        (x, y, z), (a, b, c) = k['from'], k['look']; dx, dz = x - a, z - c
        if how == 'swing': r = math.radians(by); k['from'] = [round(a + dx * math.cos(r) + dz * math.sin(r), 3), y, round(c - dx * math.sin(r) + dz * math.cos(r), 3)]
        elif how == 'back': k['from'] = [round(a + dx * by, 3), round(b + (y - b) * by, 3), round(c + dz * by, 3)]
    if how == 'push': keys[-1]['from'] = [round(f + (l - f) * by, 3) for f, l in zip(keys[0]['from'], keys[0]['look'])]
    return {**camera, 'keys': keys}

def shot_at(t, seconds, names):
    """The picture on screen at second t."""
    end = 0
    for name, s in zip(names, seconds):
        end += s
        if t < end: return name
    return names[-1] if names else None

def main(engine, proj, name, *rest):
    here = pathlib.Path(__file__).parent; proj = pathlib.Path(proj).resolve(); first, tried, log = {}, {}, []
    while True:
        r = subprocess.run([sys.executable, '-I', str(here / 'gate.py'), str(pathlib.Path(engine) / 'render'), str(proj), name, *rest], capture_output=True, text=True)
        print(r.stdout[-3000:], r.stderr[-800:], sep='')
        names = sorted(f.stem for f in (proj / 'shots').glob('*.json')); bad = {}
        for line in r.stdout.splitlines():
            if line.startswith('BLOCK ') and (m := re.match(r'BLOCK (\w+):\s*(.*)', line)) and m[1] in names: bad.setdefault(m[1], []).append(m[2])
        film = proj / 'renders' / f'{name}.mp4'
        if film.exists() and (proj / 'storyboard.json').exists():
            q = subprocess.run([sys.executable, '-I', str(here / 'video_qa.py'), str(film)], capture_output=True, text=True)
            board = json.loads((proj / 'storyboard.json').read_text())
            for t, text in re.findall(r'"kind": "STILL",\s*"t": ([\d.]+),\s*"text": "([^"]*)"', q.stdout): bad.setdefault(shot_at(float(t) + 1.7, [b['seconds'] for b in board], names), []).append(text)
        todo = [n for n, why in bad.items() if tried.get(n, 0) < len(TRIES) and any(CAMERA.search(w) or 'still' in w for w in why)]
        log.append({'faults': bad, 'reshot': todo})
        (proj / 'renders').mkdir(exist_ok=True); (proj / 'renders' / f'{name}-reshoot.json').write_text(json.dumps(log, indent=1))
        if not todo: print(f'reshoot: {len(log) - 1} rounds, {sum(tried.values())} pictures taken again, {len(bad)} still failing'); return r.returncode
        for n in todo:
            f = proj / 'shots' / f'{n}.json'; shot = json.loads(f.read_text()); first.setdefault(n, shot['camera'])
            how, by = ('push', 0.22) if any('still' in w for w in bad[n]) else TRIES[tried.get(n, 0)]
            shot['camera'] = reshot(first[n], how, by); tried[n] = tried.get(n, 0) + 1; f.write_text(json.dumps(shot, indent=1))
            print(f'reshoot {n}: {how} {by} because {bad[n][0][:90]}')

if __name__ == '__main__':
    if sys.argv[1] == '--selftest':
        c = {'keys': [{'from': [0, 1, 4], 'look': [0, 1, 0]}, {'from': [0, 1, 4], 'look': [0, 1, 0]}]}
        s = reshot(c, 'swing', 90)['keys'][0]['from']; assert abs(s[0] - 4) < 1e-6 and abs(s[2]) < 1e-6
        assert reshot(c, 'back', 1.5)['keys'][0]['from'] == [0, 1, 6] and reshot(c, 'push', 0.25)['keys'][1]['from'] == [0, 1, 3] and c['keys'][0]['from'] == [0, 1, 4]
        assert shot_at(2.5, [2, 2], ['a', 'b']) == 'b' and shot_at(9, [2], ['a']) == 'a'
        print('selftest ok'); sys.exit(0)
    sys.exit(main(*sys.argv[1:]))
