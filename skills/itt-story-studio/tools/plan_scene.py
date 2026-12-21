#!/usr/bin/env python3
"""Scene preparation: spec -> place JSON + layout report (gate 4).
usage: python3 -I plan_scene.py <spec.json> <out_place.json>
spec: {"recipe": "forest", "seed": 7, "hero": [0,1.5], "cam": [0.6,1.5,12], "fov": 34,
       "props": [{"name":"cart","at":[-3,-3],"turn":20}], "density": 1.0}
Layers (front->back): ground patches+path, scatter, clear acting zone, mid undergrowth+rocks+logs, trees (bigger+paler with depth), hills.
Report: each prop's screen x as a share of half-width (must be <0.95 to be in the 9:16 frame) and distance to hero."""
import json, math, random, sys
spec = json.load(open(sys.argv[1])); R = random.Random(spec.get('seed', 7)); dens = spec.get('density', 1.0)
hero = spec.get('hero', [0, 1.5]); cam = spec.get('cam', [0.6, 1.5, 12]); fov = spec.get('fov', 34)
def inframe(x, z):
    dz = cam[2] - z
    if dz <= 0.5: return None
    half = math.tan(math.radians(fov) / 2) * dz * (9 / 16)
    return (x - cam[0]) / half
def clear(x, z): return (abs(x) < 2.6 and z > -40) or (abs(x) < 6 and -24 < z < 4)
things, scatter = [], []
GREENS = ['#3f7a3a', '#4d8a3c', '#35703a', '#5a9440', '#2f6a42']; AUTUMN = ['#c9822b', '#d9a521', '#b0522a']
for _ in range(int(46 * dens)):
    z = R.uniform(-62, 3); x = R.uniform(-34, 34)
    if clear(x, z) or (abs(x) < 9 and z > -3): continue
    things.append({'thing': 'tree', 'at': [round(x, 2), round(z, 2)], 'scale': round(R.uniform(0.9, 1.5) * (1 + max(0, -z) / 70), 2),
                   'colour': R.choice(AUTUMN) if R.random() < 0.16 else R.choice(GREENS), 'turn': R.randint(0, 359)})
for _ in range(int(70 * dens)):
    z = R.uniform(-70, 2); x = R.uniform(-40, 40)
    if clear(x, z) or (abs(x) < 9 and z > -3): continue
    things.append({'thing': 'pine', 'at': [round(x, 2), round(z, 2)], 'scale': round(R.uniform(0.9, 1.5) * (1 + max(0, -z) / 60), 2),
                   'colour': R.choice(['#2f6a45', '#3a7a50', '#2a5f45']) if z > -30 else R.choice(['#4a8880', '#3d7d6a']), 'turn': R.randint(0, 359)})
for _ in range(int(60 * dens)):
    x = R.uniform(-14, 14); z = R.uniform(-30, 7)
    if abs(x) < 1.9 or (abs(x) < 4 and -1 < z < 5): continue
    things.append({'thing': 'bush', 'at': [round(x, 2), round(z, 2)], 'scale': round(R.uniform(0.6, 1.4), 2), 'colour': R.choice(['#356b32', '#4a7a35', '#2e5f33', '#6b7d2f'])})
for _ in range(int(26 * dens)):
    x = R.uniform(-12, 12); z = R.uniform(-24, 6)
    if abs(x) >= 2.2: things.append({'thing': 'rock', 'at': [round(x, 2), round(z, 2)], 'size': [round(R.uniform(0.3, 1.2), 2), 0, 0], 'turn': R.randint(0, 359)})
for x, z, t in [(-4.2, 1.8, 74), (5.0, -3.5, -40), (-6.5, -9, 20)]: things.append({'thing': 'log', 'at': [x, z], 'turn': t, 'size': [2.4, 0, 0]})
for _ in range(14):
    x = R.choice([-1, 1]) * R.uniform(2.2, 9); z = R.uniform(-8, 6)
    things.append({'thing': 'mushroom', 'at': [round(x, 2), round(z, 2)], 'repeat': {'count': R.randint(2, 4), 'step': [0.25, -0.18]}})
report = []
for p in spec.get('props', []):                       # author-placed props: build instances live in the shot, report framing here
    sx = inframe(*p['at']); d = math.dist(p['at'], hero)
    report.append(f"{p['name']:10s} at {p['at']} screen-x {sx:+.2f} (in frame if |x|<0.95) dist-to-hero {d:.1f} m" if sx is not None else f"{p['name']} BEHIND CAMERA")
place = {'about': f"{spec['recipe']} seed {spec.get('seed', 7)}; acting zone x+-2.5 z -2..4",
 'ambience': 'birds',
 'ground': [{'surface': 'grass', 'size': [260, 260], 'colour': '#3d6b2c'}, {'surface': 'grass', 'size': [9, 7], 'at': [-4, 2], 'lift': 0.008, 'colour': '#527f34'},
  {'surface': 'grass', 'size': [8, 9], 'at': [5, -4], 'lift': 0.008, 'colour': '#2f5a28'}, {'surface': 'grass', 'size': [10, 8], 'at': [-6, -12], 'lift': 0.008, 'colour': '#4c7a30'},
  {'surface': 'sand', 'size': [2.4, 40], 'at': [0, -14], 'lift': 0.012, 'colour': '#8a6a45'}, {'surface': 'sand', 'size': [2.0, 30], 'at': [1.2, -48], 'lift': 0.012, 'colour': '#8a6a45'}],
 'far': 'grass', 'backdrop': [{'kind': 'hills', 'at': [0, -110]}], 'things': things,
 'scatter': [{'kind': 'tufts', 'count': int(5200 * dens), 'area': [-16, -34, 16, 9]}, {'kind': 'flowers', 'count': 650, 'area': [-12, -20, 12, 8]},
  {'kind': 'leaves', 'count': 700, 'area': [-12, -16, 12, 8]}, {'kind': 'pebbles', 'count': 160, 'area': [-1.6, -20, 1.6, 8]}, {'kind': 'gravel', 'count': 260, 'area': [-1.4, -20, 1.4, 8]}]}
json.dump(place, open(sys.argv[2], 'w'), indent=1); print('\n'.join(report) or 'no props'); print('LAYOUT', f"cam {cam} hero {hero} fov {fov}")
