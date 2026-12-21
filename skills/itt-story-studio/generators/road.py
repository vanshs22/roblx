"""road1 scene: knight stops kid + dog; 4 cameras that all name what must be in frame. usage: python3 -I road.py <engine_dir>"""
import json, sys
P = sys.argv[1] + '/road1/'
W = [w[0] for w in json.load(open(P + 'words.json'))['words']]
old = json.load(open(P + 'shots/wide.json'))
move = lambda *m: [{'at': 0, 'move': 'stand'}, *m]
base = {'place': '../places/road.json', 'time': 'morning',
 'figures': [{'who': 'sir', 'at': [-0.95, 1.0], 'facing': 22, 'moves': move(), 'faces': [[0, 'stern']]},
             {'who': 'finn', 'at': [0.95, 1.2], 'facing': -22, 'moves': move(), 'faces': [[0, 'worried']]}],
 'builds': [b for b in old['builds'] if b.get('on', '').startswith('sir.')] + [
  {'build': 'dog', 'name': 'rex', 'at': [1.75, 2.3], 'facing': -30}, {'build': 'cart', 'name': 'cart', 'at': [-1.5, -3.0], 'facing': 55},
  {'build': 'haystack', 'name': 'hay', 'at': [2.0, -4.2]}, {'build': 'milestone', 'name': 'mile', 'at': [2.1, -0.6], 'facing': -15},
  {'build': 'torch', 'name': 'torch', 'at': [-2.15, 0.2]}, {'build': 'chest', 'name': 'chest', 'at': [0.1, -0.9], 'facing': 10}]}
cams = {'wide': ([0, 2.0, 13.5], [0, 1.2, 0], 38, ['sir', 'finn', 'rex', 'cart', 'torch']), 'knight': ([-0.1, 1.5, 6.6], [-0.95, 1.2, 1.0], 34, ['sir']),
        'two': ([0, 1.3, 10.3], [0, 1.1, 1.1], 34, ['finn', 'sir']), 'dog': ([2.9, 0.8, 8.8], [1.35, 0.95, 1.7], 30, ['finn', 'rex'])}
shots = []
for (n, (fr, lk, fov, inc)), w in zip(cams.items(), W):
    k = lambda at: {'at': at, 'from': fr, 'look': lk, 'fov': fov, 'include': inc, 'focus': inc[0]}
    json.dump({**base, 'camera': {'keys': [k(0), k('end')]}}, open(P + f'shots/{n}.json', 'w'), indent=1)
    shots.append({'name': n, 'file': f'shots/{n}.json', 'starts_on': w})
json.dump({'name': 'road1', 'words': 'words.json', 'cast': 'cast.json', 'shots': shots}, open(P + 'short.json', 'w'), indent=1)
