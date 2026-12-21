#!/usr/bin/env python3
"""Keyframe contact sheet with the mood grade applied. python3 tools/kf_sheet.py film.json kfdir out.jpg [cols] [--raw]"""
import sys, os, json; sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'renderers/blender'))
import numpy as np; from PIL import Image, ImageDraw; import rbx_look as K
F = json.load(open(sys.argv[1])); d = sys.argv[2]; cols = int(sys.argv[4]) if len(sys.argv) > 4 and sys.argv[4].isdigit() else 8; raw = '--raw' in sys.argv; tiles = []
for s in F['shots']:
    f = (s['f0'] + s['f1']) // 2; p = os.path.join(d, f's{f:05d}.png')
    if not os.path.exists(p): continue
    im = np.asarray(Image.open(p).convert('RGB')); m = K.mood_for(s, F['time_of_day'], None)
    if not raw: im = K.grade(im, m)
    t = Image.fromarray(im).resize((162, 288)); dr = ImageDraw.Draw(t); dr.rectangle([0, 0, 162, 12], fill=(0, 0, 0)); dr.text((2, 0), f"{s['id'][:4]} {s['type'][:9]} {s['t1']-s['t0']:.1f}s", fill=(255, 220, 0)); tiles.append(np.asarray(t))
rows = [np.concatenate(tiles[i:i + cols] + [np.zeros_like(tiles[0])] * (cols - len(tiles[i:i + cols])), 1) for i in range(0, len(tiles), cols)]
Image.fromarray(np.concatenate(rows, 0)).save(sys.argv[3], quality=88); print(len(tiles), 'tiles')
