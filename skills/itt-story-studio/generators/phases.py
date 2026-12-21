"""Phase 6-7 interaction film + Phase 8 benchmark stills. usage: python3 -I phases.py <engine_dir>"""
import json, pathlib, sys
E = pathlib.Path(sys.argv[1])
here = pathlib.Path(__file__).resolve().parent.parent / 'projects'
cast = {'finn': json.load(open(here/'forest1/cast.json'))['finn'], 'arthur': json.load(open(here/'vintage1/cast.json'))['arthur']}
cast['arthur']['top']['colour'] = '#1f8a5c'  # gate: colour was too flat
cast['finn']['top']['colour'] = '#1f8ff0'
def fig(who, x, z, face, facing, moves=None):
    return {'who': who, 'at': [x, z], 'facing': facing, 'moves': moves or [{'at': 0, 'move': 'stand'}], 'faces': [[0, face]]}
def cam(frm, look, include, fov=34, to=None):
    k = lambda at, p: {'at': at, 'from': p, 'look': look, 'fov': fov, 'include': include, 'focus': include[0]}
    return {'keys': [k(0, frm), k('end', to or frm)]}
def write(name, shots, words, secs):
    p = E/name; (p/'shots').mkdir(parents=True, exist_ok=True); (p/'places').mkdir(exist_ok=True); (p/'builds').mkdir(exist_ok=True)
    for n, base in [('town', 'old_town'), ('room', 'living_room')]:
        json.dump({'base': base}, open(p/f'places/{n}.json', 'w'))
    for n, s in shots: json.dump(s, open(p/f'shots/{n}.json', 'w'), indent=1)
    part = lambda n, size, at, c: {'name': n, 'size': size, 'at': at, 'colour': c, 'look': 'cloth'}
    json.dump({'about': 'red parcel with a gold ribbon', 'parts': [part('box', [0.34, 0.3, 0.34], [0, 0.15, 0], '#b52b2b'),
        part('band', [0.36, 0.31, 0.07], [0, 0.15, 0], '#e2b33c'), part('bow', [0.16, 0.08, 0.16], [0, 0.34, 0], '#e2b33c')]}, open(p/'builds/parcel.json', 'w'))
    json.dump(cast, open(p/'cast.json', 'w'), indent=1)
    json.dump({'voice_seconds': secs, 'words': words}, open(p/'words.json', 'w'))
    json.dump({'name': name, 'words': 'words.json', 'cast': 'cast.json',
               'shots': [{'name': n, 'file': f'shots/{n}.json', 'starts_on': w[0]} for (n, _), w in zip(shots, words)]}, open(p/'short.json', 'w'), indent=1)

def shot(figs, camera, place='town', time='noon', things=None, builds=None):
    s = {'place': f'../places/{place}.json', 'time': time, 'figures': figs, 'camera': camera}
    if things: s['things'] = things
    if builds: s['builds'] = builds
    return s
gift = lambda who, hand: [{'thing': 'gift', 'name': 'gift', 'held_by': who, 'hand': hand}]
two = ['finn', 'arthur']
# ---- film: handoff, confrontation, dodge, impact, fall, recovery (10 s)
film = [
 ('handoff', shot([fig('finn', -0.8, 1, 'happy', 50, [{'at': 0.3, 'move': 'hand_over', 'thing': 'gift', 'who': 'arthur'}]),
                   fig('arthur', 0.8, 1, 'smile', -50)], cam([0, 1.5, 7.5], [0, 1.1, 1], two, to=[0, 1.45, 6.8]), things=gift('finn', 'left'))),
 ('confront', shot([fig('finn', -0.9, 1, 'scared', 45, [{'at': 0.2, 'move': 'recoil'}]),
                    fig('arthur', 0.9, 1, 'angry', -45, [{'at': 0.1, 'move': 'point', 'target': 'finn'}])], cam([-2.6, 1.7, 9.0], [-0.2, 1.1, 1], two, 40), things=gift('arthur', 'right'))),
 ('dodge', shot([fig('finn', -1.0, 1, 'surprised', 60, [{'at': 0.5, 'move': 'crouch'}]),
                 fig('arthur', 1.1, 1, 'angry', -60, [{'at': 0.2, 'move': 'throw', 'target': [-1.0, 1.7, 1]}])], cam([3.2, 0.8, 7.2], [0, 1.2, 1], two, 36), things=gift('arthur', 'right'))),
 ('flight', shot([fig('finn', -1.0, 1, 'shock', 60, [{'at': 0, 'move': 'crouch'}]), fig('arthur', 1.1, 1, 'angry', -60)],
                 cam([-1.5, 3.2, 9.5], [-0.3, 0.9, 1], two, 36), builds=[{'build': 'parcel', 'name': 'parcel', 'at': [0.6, 1], 'moves': [{'at': 0, 'move': 'fly', 'height': 1.7, 'to': [-2.4, 1], 'speed': 3}]}])),
 ('fall', shot([fig('finn', -0.4, 1, 'shock', 40, [{'at': 0.1, 'move': 'recoil'}, {'at': 0.7, 'move': 'lie_down'}]),
                fig('arthur', 1.2, 0.6, 'surprised', -50, [{'at': 0.9, 'move': 'shrug'}])], cam([1.0, 2.6, 8.6], [-0.3, 0.8, 1], two, 34), builds=[{'build': 'parcel', 'name': 'parcel', 'at': [-2.0, 1.8]}])),
 ('recover', shot([fig('finn', -0.8, 1, 'worried', 30, [{'at': 0, 'move': 'sit'}, {'at': 0.6, 'move': 'stand'}]),
                   fig('arthur', 1.0, 1, 'worried', -35, [{'at': 0.2, 'move': 'walk', 'to': [0.75, 1.1], 'facing': -35}])], cam([-2.6, 1.6, 8.4], [-0.5, 0.9, 1], two, 40), builds=[{'build': 'parcel', 'name': 'parcel', 'at': [-1.6, 2.0]}])),
]
write('film1', film, [['Here', 0.2], ['How', 2.0], ['Catch!', 3.8], ['Duck!', 5.0], ['Oh!', 6.4], ['Sorry.', 8.2]], 10)
# ---- benchmark: 15 tests, one shot each
solo = lambda face='smile', facing=0, moves=None: [fig('finn', 0, 1, face, facing, moves)]
on = lambda framing: {'keys': [{'at': 0, 'on': 'finn', 'framing': framing}]}
pair = [fig('finn', -0.8, 1, 'happy', 35), fig('arthur', 0.8, 1, 'smug', -35)]
full = cam([0, 1.3, 7], [0, 1.0, 1], ['finn'])
bench = [
 ('full_body', shot(solo(), full)), ('face', shot(solo(), cam([0, 1.7, 4.2], [0, 1.55, 1], ['finn'], 24))), ('hair', shot(solo(facing=40), cam([0, 1.9, 4.6], [0, 1.4, 1], ['finn'], 24))),
 ('clothing', shot(solo(), cam([0, 1.2, 4.2], [0, 1.0, 1], ['finn'], 30))),
 ('side', shot(solo(facing=90), full)), ('rear', shot(solo(facing=180), full)),
 ('talk', shot(pair, cam([0, 1.5, 7.5], [0, 1.1, 1], two))),
 ('walk', shot([fig('finn', -1.6, 1, 'smile', 90, [{'at': 0, 'move': 'walk', 'to': [1.6, 1]}])], cam([0, 1.3, 9], [0, 1, 1], ['finn']), time='golden')),
 ('run', shot([fig('finn', -2, 1, 'scared', 90, [{'at': 0, 'move': 'run', 'to': [2, 1]}])], cam([0, 1.3, 10], [0, 1, 1], ['finn']), time='golden')),
 ('interaction', shot(film[0][1]['figures'], film[0][1]['camera'], things=gift('finn', 'left'))),
 ('action', shot(film[2][1]['figures'], film[2][1]['camera'], things=gift('arthur', 'right'))),
 ('urban_wide', shot(pair, cam([0, 3.5, 17], [0, 2.2, -2], two, 44))),
 ('env_close', shot(solo(), {'keys': [{'at': 0, 'from': [2.5, 1.0, 6], 'look': [-1.5, 1.0, -1], 'fov': 34, 'focus': 'finn'}]})),
 ('night', shot(pair, cam([0, 1.5, 8.5], [0, 1.2, 1], two), time='night')),
 ('golden', shot(pair, cam([0, 1.5, 7.2], [0, 1.2, 1], two, 30), time='golden')),
 ('interior', shot([fig('finn', 0, 0, 'smile', 0)], cam([0, 1.4, 4.4], [0, 1.0, 0], ['finn'], 40), 'room', 'night')),
]
names = 'One Two Three Four Five Six Seven Eight Nine Ten Eleven Twelve Thirteen Fourteen Fifteen Sixteen'.split()
write('bench1', bench, [[w, round(0.2 + i * 1.0, 1)] for i, w in enumerate(names)], 16.4)
print('film1 bench1 written')
