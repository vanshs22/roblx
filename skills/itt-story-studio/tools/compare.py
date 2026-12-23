#!/usr/bin/env python3
"""How a film moves next to real videos of the same kind. usage: compare.py <film.mp4> --form power [--json out.json] | --learn <video.mp4> <form> (adds a real video to library/references.json) | --selftest
Measured on the finished picture: how long shots stay, how much moves between two frames, how much of the picture moves, light, colour. It says where we differ, not whether it is good."""
import json, pathlib, subprocess, sys
import numpy as np
LIB = pathlib.Path(__file__).resolve().parent.parent / 'library/references.json'; W, H, FPS = 72, 128, 10
WHAT = {'shot': 'middle shot, seconds', 'first': 'cuts in the first 3 seconds', 'move': 'movement between frames', 'area': 'share of the picture that moves', 'still': 'share of the time nearly nothing moves', 'light': 'brightness 0-255', 'colour': 'colour strength 0-255'}
HELP = {('shot', 1): 'more "angles" to a sentence', ('shot', -1): 'fewer angles; let the big pictures stay', ('first', -1): 'cut the first sentence into two or three angles', ('move', -1): 'people do more on the words; a camera "with" or "round"', ('move', 1): 'fewer shakes and faster moves at once', ('area', -1): 'bodies and hands near the lens; somebody behind also moves', ('still', 1): 'every picture needs one thing that moves on a word', ('light', -1): 'noon or morning; "shadow": false on walls and ceilings', ('light', 1): 'one darker setting, at the worst moment', ('colour', -1): 'one strong colour for each person', ('colour', 1): 'calmer walls and ground'}

def measure(frames):
    f = frames.astype(np.float32); grey = f.mean(3); d = np.abs(np.diff(grey, axis=0)); each = d.mean((1, 2)); near = np.array([np.median(each[max(0, i - 5):i + 6]) for i in range(len(each))])
    cut = [i for i in range(len(each)) if each[i] > 14 and each[i] > 2.2 * near[i] + 4]; cut = [i for k, i in enumerate(cut) if k == 0 or i - cut[k - 1] > 2]; inside = np.ones(len(each), bool); inside[cut] = False
    shots = np.diff([0, *[i + 1 for i in cut], len(f)]) / FPS; m = each[inside]
    return {'shot': round(float(np.median(shots)), 2), 'first': sum(i < 3 * FPS for i in cut), 'move': round(float(m.mean()), 2), 'area': round(float((d[inside] > 12).mean()), 3), 'still': round(float((m < 1.2).mean()), 3), 'light': round(float(grey.mean())), 'colour': round(float((f.max(3) - f.min(3)).mean())), 'seconds': round(len(f) / FPS, 1)}

def read(film, longest=60):
    raw = subprocess.run(['ffmpeg', '-v', 'error', '-t', str(longest), '-i', str(film), '-vf', f'fps={FPS},scale={W}:{H}:flags=area', '-pix_fmt', 'rgb24', '-f', 'rawvideo', '-'], capture_output=True, check=True).stdout
    return np.frombuffer(raw, np.uint8).reshape(-1, H, W, 3)

def verdict(mine, real):
    """[(what, mine, lowest, highest, -1/0/1)]: outside the range of the real ones, with a quarter to spare."""
    out = []
    for k in WHAT:
        lo, hi = min(r[k] for r in real), max(r[k] for r in real); out.append((k, mine[k], lo, hi, -1 if mine[k] < lo * 0.75 else 1 if mine[k] > hi * 1.25 + 0.02 else 0))
    return out

if __name__ == '__main__':
    a = sys.argv[1:]
    if '--selftest' in a:
        still = np.full((30, H, W, 3), 90, np.uint8); other = still + 80; q = measure(np.concatenate([still, other, still])); assert q['shot'] == 3.0 and q['still'] == 1.0 and q['move'] == 0, q
        v = verdict({**q, 'shot': 5}, [{**q, 'shot': 1}, {**q, 'shot': 2}]); assert v[0][4] == 1 and not any(x[4] for x in v[1:]); print('selftest ok'); sys.exit(0)
    known = json.loads(LIB.read_text()) if LIB.exists() else {}
    if '--learn' in a: film, form = a[a.index('--learn') + 1:][:2]; known[pathlib.Path(film).stem] = {'form': form, **measure(read(film))}; LIB.write_text(json.dumps(known, indent=1) + '\n'); print(film, known[pathlib.Path(film).stem]); sys.exit(0)
    form = a[a.index('--form') + 1]; same = [r for r in known.values() if r['form'] == form]; real = same if len(same) > 1 else list(known.values()); mine = measure(read(a[0])); rows = verdict(mine, real)
    print(f'{a[0]} next to {len(real)} real videos' + ('' if real is same else f' of all kinds ({len(same)} of the kind "{form}"' + (f': shot {same[0]["shot"]}, movement {same[0]["move"]})' if same else ')')))
    for k, me, lo, hi, off in rows: print(f"  {'ok  ' if not off else 'LOW ' if off < 0 else 'HIGH'} {WHAT[k]:42} {me:7}   real {lo} to {hi}" + (f'   > {HELP[(k, off)]}' if (k, off) in HELP else ''))
    if '--json' in a: pathlib.Path(a[a.index('--json') + 1]).write_text(json.dumps({'film': mine, 'rows': rows}, indent=1))
