#!/usr/bin/env python3
"""The school of the fight stories: corridor with lockers, gym with a hole in it, three broken walls, a bus to lift. usage: school_places.py
The fight runs along x and the camera stands at +z or anywhere inside the corridor: x -9..9, z -1.5..3.2."""
import json, pathlib
LIB = pathlib.Path(__file__).resolve().parent.parent / 'library'
def p(name, size, at, colour, **k): return {'name': name, 'size': size, 'at': at, 'colour': colour, **k}
def save(kind, name, d):
    if kind == 'builds' and name in ('school_hall', 'school_ceiling', 'lockers'): d['parts'] = [{**q, 'shadow': False} for q in d['parts']]   # a closed room would stand in its own shade
    (LIB / kind / f'{name}.json').write_text(json.dumps(d, indent=1))

wall, low, trim, locker, dark = '#e8dcc3', '#3f8f8a', '#2c5f63', '#2f8fa8', '#1d5c70'
save('builds', 'lockers', {'about': 'eight school lockers, 6 m, back to the wall', 'parts': [
    *[q for i in range(8) for x in [round(-2.62 + i * .75, 2)] for q in (p(f'door{i}', [.7, 1.86, .1], [x, 1.03, .06], [locker, '#2b86a0', '#35979f'][i * 7 % 3], look='metal'), p(f'slit{i}', [.4, .16, .03], [x, 1.68, .115], dark), p(f'grip{i}', [.05, .2, .05], [x + .23, 1.02, .13], '#dfe6e8', look='metal'))],
    p('top', [6, .14, .4], [0, 2.02, 0], trim), p('foot', [6, .1, .4], [0, .05, 0], trim)]})
W, H = 20, 3.3
save('builds', 'school_hall', {'about': 'a long school corridor, lockers on both sides, doors at both ends; it throws no shadow, or the sun would never get in', 'parts': [
    p('floor', [W, .1, 8.6], [0, -.03, 2.4], '#cfc6b2', look='tiles'), *[p(f'line{i}', [W, .012, .1], [0, .028, z], '#3f8f8a') for i, z in enumerate((-.9, 5.4))],
    *[p(f'tile{i}', [.95, .012, .95], [-9 + (i % 10) * 2, .026, [.2, 1.8][i // 10]], '#b9d0c4') for i in range(3, 17)],
    p('back', [W, H, .2], [0, H / 2, -1.7], wall), p('front', [W, H, .2], [0, H / 2, 6.7], wall), p('step', [W, .1, .5], [0, .05, -1.45], trim), p('step2', [W, .1, .5], [0, .05, 6.45], trim),
    p('board', [1.7, 1.15, .06], [3.2, 1.55, -1.56], '#c98f54', look='cloth'), p('frame', [1.86, 1.3, .04], [3.2, 1.55, -1.585], '#7a4f2c', look='wood'),
    *[p(f'note{i}', [.34, .42, .02], [3.2 + x, 1.55 + y, -1.51], c, turn=[0, 0, a]) for i, (x, y, c, a) in enumerate([(-.55, .22, '#ffe27a', 4), (-.1, .26, '#ffffff', -5), (.45, .2, '#ff9d8a', 3), (-.4, -.28, '#a8e0ff', -4), (.2, -.26, '#ffffff', 6)])],
    p('end', [.2, H, 8.6], [W / 2, H / 2, 2.4], wall), p('end2', [.2, H, 8.6], [-W / 2, H / 2, 2.4], wall),
    *[p(f'exit{s}{k}', [.12, 2.3, 1.05], [s * (W / 2 - .14), 1.15, 1 + k * .55], '#b5402f', look='metal') for s in (1, -1) for k in (1, -1)], *[p(f'pane{s}{k}', [.14, .7, .5], [s * (W / 2 - .15), 1.6, 1 + k * .55], '#dff3ff', look='glow') for s in (1, -1) for k in (1, -1)],
    p('sign', [.1, .3, 1], [W / 2 - .2, 2.65, 1], '#3ddc7a', look='glow')]})
save('builds', 'school_ceiling', {'about': 'the ceiling of the corridor; it throws no shadow, so the corridor is bright', 'ground': False, 'parts': [p('ceiling', [W, .1, 8.8], [0, H, 2.4], '#d8cfbd', look='glow'), *[p(f'lamp{i}', [1.5, .06, .4], [x, H - .08, 1], '#fff6da', look='glow') for i, x in enumerate((-7, -3.5, 0, 3.5, 7))],
    *[p(f'beam{i}', [.22, .3, 8.4], [x, H - .16, 2.4], '#d2c5a6') for i, x in enumerate((-8.7, -5.2, -1.7, 1.7, 5.2, 8.7))]]})
d = json.loads((LIB / 'builds/school_ceiling.json').read_text()); d['about'] = 'the same ceiling with the lamps off. A scene with "lamps": 0 takes it by itself'
for q in d['parts']: q.update(look='plain', colour='#3b4256' if q['name'] == 'ceiling' else '#8f97a8' if q['name'].startswith('lamp') else '#2c3140')
save('builds', 'school_ceiling_off', d)

def holed(x, colour, n):   # a wall across the corridor with the hole a flying body leaves: head, arms spread, legs
    z0, z1, c = -1.6, 6.6, 1.0; d = '#8a6a55'
    row = lambda i, y0, y1, half: [p(f'w{n}_{i}a', [.28, y1 - y0, c - half - z0], [x, (y0 + y1) / 2, (z0 + c - half) / 2], colour, look='stone'), p(f'w{n}_{i}b', [.28, y1 - y0, z1 - c - half], [x, (y0 + y1) / 2, (c + half + z1) / 2], colour, look='stone')]
    bits = [p(f'b{n}_{i}', [s, s * .7, s * 1.1], [x + dx, s * .3, c + dz], d if i % 2 else colour, look='stone', turn=[10 * i, 25 * i, 0]) for i, (dx, dz, s) in enumerate([(.5, -.9, .3), (.8, .6, .22), (-.4, .9, .25), (1.1, -.2, .16), (.3, 1.4, .2), (.9, -1.5, .24), (1.4, .8, .14)])]
    return [*row(0, 0, .95, .5), *row(1, .95, 1.7, 1.02), *row(2, 1.7, 2.35, .42), p(f'w{n}_top', [.28, H - 2.35, 8.2], [x, (H + 2.35) / 2, 2.5], colour, look='stone'), *[p(f'e{n}_{i}', [.3, .16, .16], [x, y, c + z], d, look='stone', turn=[35 * i, 0, 0]) for i, (y, z) in enumerate([(.95, .55), (.95, -.55), (1.7, 1.0), (1.7, -1.0), (2.3, .45), (2.3, -.42), (1.3, 1.05), (.4, -.52)])], *bits]
save('builds', 'three_walls', {'about': 'three walls in a row, each with the hole of somebody who flew through them. Stand at x 0, look along +x', 'parts': [*holed(2.2, '#d9785f', 1), *holed(4.3, '#7fa8c9', 2), *holed(6.4, '#e2c069', 3)]})

save('builds', 'low_wall', {'about': 'a low brick wall with a stone cap, 3 m; put it behind the people: it gives every picture a middle layer', 'parts': [
    p('wall', [3, .55, .3], [0, .275, 0], '#a8503c', look='brick'), p('cap', [3.1, .1, .42], [0, .6, 0], '#d8cfbd', look='stone'), *[p(f'post{s}', [.46, .82, .46], [s * 1.5, .41, 0], '#a8503c', look='brick') for s in (1, -1)], *[p(f'top{s}', [.58, .1, .58], [s * 1.5, .87, 0], '#d8cfbd', look='stone') for s in (1, -1)]]})

save('builds', 'gym', {'about': 'a school gym; the back wall has a ragged hole as big as a house, daylight behind it', 'ground': False, 'parts': [
    p('floor', [14, .1, 10], [0, -.03, 0], '#d79a55', look='wood'), p('ring', [3.4, .012, 3.4], [0, .03, 1], '#b5402f', shape='cylinder'), p('ring_in', [3.2, .014, 3.2], [0, .032, 1], '#d79a55', shape='cylinder'), p('line', [14, .013, .1], [0, .031, 1], '#ffffff'),
    p('left', [4.2, 6, .4], [-4.9, 3, -4], '#c9b48f', look='stone'), p('right', [4.2, 6, .4], [4.9, 3, -4], '#c9b48f', look='stone'), p('over', [6, 1.3, .4], [0, 5.4, -4], '#c9b48f', look='stone'),
    *[p(f'rag{i}', [s, s * .9, .5], [x, y, -4], '#b39c78', look='stone', turn=[0, 0, a]) for i, (x, y, s, a) in enumerate([(-2.8, .5, 1.1, 20), (-2.6, 1.7, .9, -12), (-2.8, 3, 1.2, 33), (-2.1, 4.4, 1.1, 14), (-.8, 4.8, .9, 40), (.7, 4.9, 1.1, 10), (2, 4.5, 1.2, 28), (2.8, 3.1, 1, -22), (2.7, 1.8, 1.1, 15), (2.9, .5, 1, 38)])],
    *[p(f'rock{i}', [s, s * .7, s], [x, s * .3, z], c, look='stone', turn=[12 * i, 31 * i, 0]) for i, (x, z, s, c) in enumerate([(-2, -3, .8, '#b39c78'), (-1, -2.6, .5, '#c9b48f'), (1.3, -2.9, .9, '#b39c78'), (2.3, -2, .55, '#c9b48f'), (.3, -3.3, .6, '#a58f6d'), (-3, -1.8, .45, '#c9b48f'), (3.2, -3, .7, '#b39c78'), (-1.8, -1.4, .25, '#a58f6d'), (1.5, -1.3, .28, '#c9b48f')])],
    p('stripe', [4.2, .5, .06], [-4.9, 2.6, -3.77], '#3f8f8a'), p('stripe2', [4.2, .5, .06], [4.9, 2.6, -3.77], '#3f8f8a'),
    p('post', [.16, 3.4, .16], [-3.6, 1.7, -2.4], '#5b6785', look='metal', turn=[0, 0, -14]), p('glass', [1.5, 1, .08], [-3.1, 3.5, -2.3], '#eef6fb', turn=[0, 0, -26]), p('hoop', [.5, .06, .5], [-2.9, 3.1, -1.95], '#f26a2e', shape='cylinder', turn=[0, 0, -26]),
    p('side', [.3, 6, 10], [6.9, 3, 0], '#d6c49f', pair=True), p('seats', [1, .5, 6], [6.1, .25, 0], '#b5402f', pair=True), p('seats2', [.6, .5, 6], [6.4, .75, 0], '#c9573f', pair=True)]})

save('builds', 'school_bus', {'about': 'a yellow school bus, 5 m long, to stand on the road or on one hand', 'ground': False, 'parts': [
    p('body', [5, 1.5, 1.9], [0, 1.25, 0], '#ffc21f', round=.14), p('roof', [4.8, .2, 1.8], [0, 2.05, 0], '#fff3d0', round=.3), p('nose', [.9, .85, 1.7], [2.8, .95, 0], '#ffc21f', round=.2), p('band', [5.02, .1, 1.94], [0, .95, 0], '#2b2b30'), p('band2', [5.02, .1, 1.94], [0, 1.25, 0], '#2b2b30'),
    *[p(f'win{i}{s}', [.62, .5, .05], [-2 + i * .82, 1.68, s * .95], '#5a7f98', look='glass') for i in range(6) for s in (1, -1)], p('front', [.05, .6, 1.5], [2.5, 1.68, 0], '#5a7f98', look='glass'), p('bumper', [.12, .2, 1.9], [3.28, .5, 0], '#2b2b30'), *[p(f'light{s}', [.08, .22, .26], [3.27, .95, s * .55], '#fff6c8', look='glow') for s in (1, -1)],
    *[p(f'wheel{i}{s}', [.86, .86, .3], [x, .43, s * .86], '#26262b', shape='wheel') for i, x in enumerate((-1.6, 2.1)) for s in (1, -1)]]})

row = [{'build': 'school_hall', 'name': 'hall', 'at': [0, 0]}, {'build': 'school_ceiling', 'name': 'ceiling', 'at': [0, 0, 0]}, *[{'build': 'lockers', 'name': f'row{i}', 'at': [x, z], 'facing': f} for i, (x, z, f) in enumerate([(-.8, -1.45, 0), (-6.9, -1.45, 0), (7.3, -1.45, 0), (-6.2, 6.45, 180), (0, 6.45, 180), (6.2, 6.45, 180)])]]
inside = {'ground': [{'surface': 'paving', 'size': [60, 60], 'lift': -.09}], 'ambience': 'crowd'}
save('places', 'school_hall', {**inside, 'things': [], 'builds': row, 'views': {'hall': {'from': [-3, 1.5, 2.6], 'look': [2, 1.1, .2], 'fov': 58}}})
save('places', 'broken_hall', {**inside, 'things': [], 'builds': [*row, {'build': 'three_walls', 'name': 'walls', 'at': [0, 0]}], 'views': {'hall': {'from': [-3, 1.5, 2.6], 'look': [2, 1.1, .2], 'fov': 58}}})
save('places', 'gym', {'ground': [{'surface': 'grass', 'size': [200, 200], 'lift': -.09}], 'far': 'grass', 'ambience': 'birds', 'backdrop': [{'kind': 'hills', 'at': [0, -60]}], 'things': [{'thing': 'tree', 'at': [-3, -11], 'scale': 1.2}, {'thing': 'tree', 'at': [2.6, -13], 'scale': 1.4}, {'thing': 'house', 'at': [.5, -20]}], 'builds': [{'build': 'gym', 'name': 'gym', 'at': [0, 0]}], 'views': {'hole': {'from': [1.6, .7, 5.2], 'look': [-.2, 2.1, -4], 'fov': 58}}})
save('places', 'school_front', {'ground': [{'surface': 'grass', 'size': [200, 200], 'lift': -.02}, {'surface': 'asphalt', 'size': [60, 7], 'at': [0, 1.5]}, {'surface': 'paving', 'size': [60, 3], 'at': [0, -3.4], 'lift': .02}], 'far': 'grass', 'ambience': 'birds', 'backdrop': [{'kind': 'hills', 'at': [0, -60]}],
    'things': [{'thing': 'school', 'at': [0, -12], 'text': 'HILL SCHOOL'}, {'thing': 'tree', 'at': [-7, -6], 'scale': 1.2}, {'thing': 'tree', 'at': [7.5, -6.5], 'scale': 1.3}, {'thing': 'lamp_post', 'at': [-4.2, -2.6]}, {'thing': 'post_box', 'at': [4.4, -2.7]}, {'thing': 'bench', 'at': [3, -4.2]}], 'views': {'front': {'from': [2, 1, 8], 'look': [0, 2, -3], 'fov': 52}}})
