import json, random, sys
OUT = sys.argv[1]
def save(path, d): json.dump(d, open(f'{OUT}/{path}', 'w'), indent=1)
def P(name, size, at, colour, look='plain', **k):
    d = {'name': name, 'size': size, 'at': at, 'colour': colour, 'look': look}; d.update(k); return d
# ---- vintage car (1920s tourer). front = +z, length 3.6 m
BODY, FEND, TAN, BRASS = '#1f4d3c', '#15171a', '#c9b68a', '#d9a521'
parts = [
 P('chassis', [1.1, 0.22, 3.3], [0, 0.55, 0], FEND, 'metal'),
 P('hood', [0.95, 0.62, 1.3], [0, 0.98, 1.0], BODY, 'metal', round=0.25),
 P('grille', [0.8, 0.7, 0.07], [0, 0.98, 1.66], BRASS, 'metal'),
 P('cabin', [1.45, 0.72, 1.75], [0, 0.99, -0.55], BODY, 'metal', round=0.18),
 P('seat', [1.2, 0.2, 1.3], [0, 1.4, -0.65], '#7a2b22', 'cloth'),
 P('seatback', [1.2, 0.55, 0.14], [0, 1.7, -1.25], '#7a2b22', 'cloth'),
 P('dash', [1.3, 0.3, 0.12], [0, 1.45, 0.38], BODY, 'metal'),
 P('screen', [1.35, 0.55, 0.04], [0, 1.82, 0.4], '#bcd6e0', 'glass', turn=[-14, 0, 0]),
 P('post', [0.05, 0.7, 0.05], [0.62, 2.0, 0.36], FEND, 'metal', pair=True),
 P('rear_post', [0.05, 0.9, 0.05], [0.66, 2.0, -1.38], FEND, 'metal', pair=True),
 P('roof', [1.5, 0.08, 1.9], [0, 2.46, -0.5], TAN, 'cloth', round=0.5),
 P('wheel_f', [0.2, 0.84, 0.84], [0.8, 0.43, 1.05], '#e8dfc8', 'wood', kind='wheel', shape='wheel', pair=True),
 P('wheel_r', [0.2, 0.84, 0.84], [0.8, 0.43, -1.05], '#e8dfc8', 'wood', kind='wheel', shape='wheel', pair=True),
 P('tyre_f', [0.13, 0.98, 0.98], [0.8, 0.43, 1.05], '#111111', 'plain', kind='wheel', shape='wheel', pair=True),
 P('tyre_r', [0.13, 0.98, 0.98], [0.8, 0.43, -1.05], '#111111', 'plain', kind='wheel', shape='wheel', pair=True),
 P('hub', [0.2, 0.2, 0.2], [0.86, 0.43, 1.05], BRASS, 'metal', shape='ball', pair=True),
 P('fender_f', [0.3, 0.07, 0.9], [0.82, 0.98, 1.05], FEND, 'metal', pair=True, round=0.4),
 P('fender_r', [0.3, 0.07, 0.9], [0.82, 0.98, -1.05], FEND, 'metal', pair=True, round=0.4),
 P('door', [0.03, 0.55, 0.62], [0.74, 1.0, -0.2], '#143d2e', 'metal', pair=True),
 P('door2', [0.03, 0.55, 0.62], [0.74, 1.0, -0.9], '#143d2e', 'metal', pair=True),
 P('step', [0.28, 0.05, 1.3], [0.88, 0.66, 0.0], FEND, 'metal', pair=True),
 P('lamp', [0.24, 0.24, 0.24], [0.5, 1.5, 1.45], BRASS, 'glow', shape='ball', pair=True),
 P('horn', [0.14, 0.14, 0.3], [-0.5, 1.5, 0.35], BRASS, 'metal', shape='cone', turn=[90, 0, 0]),
 P('spare', [0.2, 0.7, 0.7], [0, 0.9, -1.78], '#111111', 'plain', shape='wheel'),
 P('plate', [0.4, 0.14, 0.03], [0, 0.55, -1.7], '#f2f0e6', 'plain'),
]
save('builds/tourer.json', {'about': '1920s open tourer: green body, black fenders, tan roof, wooden wheels', 'parts': parts})
# cloche hat + flat cap worn builds (head origin = neck, top 0.48)
save('builds/cloche.json', {'about': 'cloche hat', 'ground': False, 'parts': [
 P('crown', [0.5, 0.36, 0.5], [0, 0.04, 0.0], '#7b3b52', 'cloth', shape='ball'),
 P('brim', [0.54, 0.04, 0.54], [0, -0.1, 0.02], '#6a2f45', 'cloth', round=0.3),
 P('band', [0.51, 0.05, 0.51], [0, -0.07, 0.0], '#e7c9a0', 'cloth', round=0.3),
 P('flower', [0.1, 0.1, 0.05], [0.18, -0.06, 0.26], '#f3f0e6', 'cloth', shape='ball')]})
save('builds/bowler.json', {'about': 'bowler hat', 'ground': False, 'parts': [
 P('crown', [0.46, 0.26, 0.46], [0, 0.0, 0.0], '#26221f', 'cloth', shape='ball'),
 P('brim', [0.56, 0.035, 0.56], [0, -0.1, 0.0], '#1d1a18', 'cloth', round=0.5),
 P('ribbon', [0.47, 0.05, 0.47], [0, -0.07, 0.0], '#6b1f24', 'cloth', round=0.3)]})
save('builds/scarf.json', {'about': 'long scarf', 'ground': False, 'parts': [
 P('wrap', [0.5, 0.1, 0.42], [0, 0.0, 0.0], '#c8a064', 'cloth', round=0.4),
 P('tail', [0.12, 0.5, 0.04], [0.12, -0.3, 0.22], '#c8a064', 'cloth', kind='loose')]})
# ---- forest place
R = random.Random(7)
things, scatter = [], []
def clear(x, z): return (abs(x) < 2.6 and z > -40) or (abs(x) < 6 and -24 < z < 4)   # path and acting zone stay clear
GREENS = ['#3f7a3a', '#4d8a3c', '#35703a', '#5a9440', '#2f6a42']
AUTUMN = ['#c9822b', '#d9a521', '#b0522a']
for i in range(46):                                 # broadleaf trees, deeper = bigger + paler
    z = R.uniform(-62, 3); x = R.uniform(-34, 34)
    if clear(x, z) or (abs(x) < 9 and z > -3): continue
    s = R.uniform(0.9, 1.5) * (1 + max(0, -z) / 70)
    col = R.choice(AUTUMN) if R.random() < 0.16 else R.choice(GREENS)
    things.append({'thing': 'tree', 'at': [round(x, 2), round(z, 2)], 'scale': round(s, 2), 'colour': col, 'turn': R.randint(0, 359)})
for i in range(70):                                 # pines, thicker toward the back
    z = R.uniform(-70, 2); x = R.uniform(-40, 40)
    if clear(x, z) or (abs(x) < 9 and z > -3): continue
    things.append({'thing': 'pine', 'at': [round(x, 2), round(z, 2)], 'scale': round(R.uniform(0.9, 1.5) * (1 + max(0, -z) / 60), 2),
                   'colour': R.choice(['#2f6a45', '#3a7a50', '#2a5f45']) if z > -30 else R.choice(['#4a8880', '#3d7d6a']), 'turn': R.randint(0, 359)})
for i in range(60):                                 # undergrowth
    x = R.uniform(-14, 14); z = R.uniform(-30, 7)
    if abs(x) < 1.9 or (abs(x) < 4 and -1 < z < 5): continue
    things.append({'thing': 'bush', 'at': [round(x, 2), round(z, 2)], 'scale': round(R.uniform(0.6, 1.4), 2), 'colour': R.choice(['#356b32', '#4a7a35', '#2e5f33', '#6b7d2f'])})
for i in range(26):
    x = R.uniform(-12, 12); z = R.uniform(-24, 6)
    if abs(x) < 2.2: continue
    things.append({'thing': 'rock', 'at': [round(x, 2), round(z, 2)], 'size': [round(R.uniform(0.3, 1.2), 2), 0, 0], 'turn': R.randint(0, 359)})
for x, z, t in [(-4.2, 1.8, 74), (5.0, -3.5, -40), (-6.5, -9, 20)]:
    things.append({'thing': 'log', 'at': [x, z], 'turn': t, 'size': [2.4, 0, 0]})
for x, z in [(3.6, 3.0), (-3.4, -4.6), (6.4, -1.0)]: things.append({'thing': 'stump', 'at': [x, z]})
for i in range(14):
    x = R.choice([-1, 1]) * R.uniform(2.2, 9); z = R.uniform(-8, 6)
    things.append({'thing': 'mushroom', 'at': [round(x, 2), round(z, 2)], 'repeat': {'count': R.randint(2, 4), 'step': [0.25, -0.18]}})
forest = {
 'about': 'Dense sunlit forest with a dirt path. Acting zone x -2.5..2.5, z -2..4; camera z 8-10. Layers: foreground grass+flowers+stones, mid bushes/logs/trunks, back pines in bluer green, hills, low golden sun.',
 'ambience': 'birds',
 'ground': [{'surface': 'grass', 'size': [260, 260], 'colour': '#3d6b2c'},
            {'surface': 'grass', 'size': [9, 7], 'at': [-4, 2], 'lift': 0.008, 'colour': '#527f34'},
            {'surface': 'grass', 'size': [8, 9], 'at': [5, -4], 'lift': 0.008, 'colour': '#2f5a28'},
            {'surface': 'grass', 'size': [10, 8], 'at': [-6, -12], 'lift': 0.008, 'colour': '#4c7a30'},
            {'surface': 'sand', 'size': [2.4, 40], 'at': [0, -14], 'lift': 0.012, 'colour': '#8a6a45'},
            {'surface': 'sand', 'size': [2.0, 30], 'at': [1.2, -48], 'lift': 0.012, 'colour': '#8a6a45'}],
 'far': 'grass', 'backdrop': [{'kind': 'hills', 'at': [0, -110]}],
 'things': things,
 'scatter': [{'kind': 'tufts', 'count': 5200, 'area': [-16, -34, 16, 9]}, {'kind': 'flowers', 'count': 650, 'area': [-12, -20, 12, 8]},
             {'kind': 'leaves', 'count': 700, 'area': [-12, -16, 12, 8]}, {'kind': 'pebbles', 'count': 160, 'area': [-1.6, -20, 1.6, 8]},
             {'kind': 'gravel', 'count': 260, 'area': [-1.4, -20, 1.4, 8]}]}
save('places/deepwood.json', forest)
