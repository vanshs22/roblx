#!/usr/bin/env python3
"""Make <project>_fit: the same shot filmed from front, side(+x), back and 3/4, so a worn prop is judged from 4 angles.
usage: python3 -I fit_sheet.py <project_dir> <shot_name> <figure> [dist=7]   then run short.mjs on <project_dir>_fit --stills 0.5 (one per shot)
Camera aims at the figure's `at`; radius `dist`, height 1.2, fov 30."""
import json, math, shutil, sys, os
proj, shot, who = sys.argv[1:4]; dist = float(sys.argv[4]) if len(sys.argv) > 4 else 7
out = proj.rstrip('/') + '_fit'
shutil.rmtree(out, ignore_errors=True); shutil.copytree(proj, out, ignore=shutil.ignore_patterns('renders'))
s = json.load(open(f'{out}/shots/{shot}.json'))
f = next(x for x in s['figures'] if x['who'] == who); cx, cz = f['at']
sh = json.load(open(f'{out}/short.json')); sh['name'] += '_fit'; sh['shots'] = []
W = [w[0] for w in json.load(open(f'{out}/words.json'))['words']]  # each shot needs its own word (>=0.3 s)
for (name, ang), word in zip([('front', 0), ('side', 90), ('back', 180), ('q34', 40)], W):
    a = math.radians(ang); s['camera'] = {'keys': [{'at': 0, 'from': [cx + dist*math.sin(a), 1.2, cz + dist*math.cos(a)], 'look': [cx, 1.0, cz], 'fov': 30, 'focus': who},
        {'at': 'end', 'from': [cx + dist*math.sin(a), 1.2, cz + dist*math.cos(a)], 'look': [cx, 1.0, cz], 'fov': 30, 'focus': who}]}
    json.dump(s, open(f'{out}/shots/fit_{name}.json', 'w'), indent=1)
    sh['shots'].append({'name': 'fit_' + name, 'file': f'shots/fit_{name}.json', 'starts_on': word})
json.dump(sh, open(f'{out}/short.json', 'w'), indent=1); print(out)
