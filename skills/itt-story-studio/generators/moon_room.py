#!/usr/bin/env python3
"""The moon creature and the children's room with a window it can look through. Copy to make another creature or room. usage: moon_room.py"""
import json, pathlib
LIB = pathlib.Path(__file__).resolve().parent.parent / 'library'
def p(name, size, at, colour, **k): return {'name': name, 'size': size, 'at': at, 'colour': colour, **k}
def save(kind, name, d): (LIB / kind / f'{name}.json').write_text(json.dumps(d, indent=1))

# one creature, any size: the parent and the child are the same build with another "height"
craters = [(-1.35, 3.15, .34), (1.45, 2.9, .24), (1.55, .95, .4), (-1.6, 1.0, .22), (.5, 3.55, .2)]
save('builds', 'moon', {'about': 'a fat full moon with a big face, craters and a sleepy cloud round its belly', 'ground': False, 'shadow': False, 'parts': [
    p('head', [4, 4, 3], [0, 2, 0], '#ffe7a3', look='glow', round=.5, face={'draw': ['eyes', 'brows', 'mouth'], 'size': .8, 'eyes': 'big'}),
    *[p(f'crater_{i}', [r * 2, r * 2, .3], [x, y, 1.12], '#e9c777', shape='ball') for i, (x, y, r) in enumerate(craters)],
    p('cheek', [.62, .3, .12], [1.2, 1.35, 1.46], '#ffb58a', shape='ball', pair=True)]})
W, H, D = 6.4, 3.4, 5.2; wall, trim, dark = '#6f8fc4', '#f3e6cf', '#4d6796'; hole = (2.9, 1.0, 2.95)   # width, bottom, top of the window
side = (W - hole[0]) / 2
save('builds', 'kids_room', {'about': "a children's room with a very large window", 'parts': [
    p('floor', [W, .1, D + 3], [0, -.02, 1.5], '#b07a4a', look='wood'),
    p('under', [hole[0], hole[1], .2], [0, hole[1] / 2, -2.6], wall), p('over', [hole[0], H - hole[2], .2], [0, (H + hole[2]) / 2, -2.6], wall),
    p('back', [side, H, .2], [(hole[0] + side) / 2, H / 2, -2.6], wall, pair=True), p('wall', [.2, H, D], [W / 2, H / 2, 0], wall, pair=True),
    p('skirting', [side, .22, .08], [(hole[0] + side) / 2, .13, -2.47], trim, pair=True),
    p('sill', [hole[0] + .5, .12, .4], [0, hole[1], -2.42], trim, look='wood'), p('lintel', [hole[0] + .4, .16, .16], [0, hole[2] + .04, -2.46], trim, look='wood'), p('jamb', [.14, hole[2] - hole[1], .16], [hole[0] / 2 + .05, sum(hole[1:]) / 2, -2.46], trim, pair=True, look='wood'),
    p('curtain', [.42, 2.2, .14], [hole[0] / 2 + .32, 1.95, -2.36], '#d9584a', pair=True, look='stripes', trim='#f0b04a', kind='loose'), p('rod', [hole[0] + 1.5, .07, .07], [0, 3.08, -2.36], '#8a5a34', look='wood'),
    *[p(f'star_{i}', [.2, .2, .04], [x, y, -2.47], '#ffd84a', look='glow', turn=[0, 0, 45]) for i, (x, y) in enumerate([(-2.6, 2.7), (-2.1, 2.2), (2.65, 2.4), (2.15, 2.85), (-2.75, 1.7), (2.8, 1.75)])]]})
save('builds', 'kids_roof', {'about': 'a gable roof that can be torn off', 'ground': False, 'parts': [
    p('ceiling', [W + .4, .14, D + .3], [0, .07, 0], '#e9dcc4', look='wood'), *[p(f'beam_{i}', [W, .16, .16], [0, -.06, z], '#8a5a34', look='wood') for i, z in enumerate((-1.6, 0, 1.6))],
    p('slope', [W * .62, .22, D + .7], [W * .27, 1.05, 0], '#a8432f', turn=[0, 0, -30], look='wood', pair=True), p('chimney', [.6, 1.3, .6], [1.6, 1.9, -.8], '#9a5a44', look='stone')]})
def bed(colour, trim): return {'about': 'a high bed with room to hide things under it', 'parts': [
    p('frame', [1.3, .16, 2.3], [0, .66, 0], '#9c6a3e', look='wood'), p('leg', [.13, .66, .13], [.58, .33, 1.05], '#7d5230', pair=True, look='wood', on='frame', kind='fixed'), p('post', [.13, 1.2, .13], [.58, .6, -1.08], '#7d5230', pair=True, look='wood', on='frame', kind='fixed'),
    p('headboard', [1.3, .75, .12], [0, 1.05, -1.12], '#9c6a3e', look='wood', round=.3, on='frame'), p('mattress', [1.2, .22, 2.15], [0, .84, 0], '#f4efe4', look='cloth', round=.35, on='frame'), p('pillow', [.95, .22, .42], [0, 1.02, -.85], '#ffffff', look='cloth', round=.45, on='frame'),
    p('blanket', [1.34, .62, 1.45], [0, 1.12, .45], colour, look='stripes', trim=trim, round=.3, on='frame'), p('hem', [1.36, .4, .06], [0, .8, 1.16], trim, look='cloth', on='frame')]}
save('builds', 'bed_red', bed('#d9584a', '#f6d9b0')); save('builds', 'bed_green', bed('#4f9a5e', '#e8edc0'))
save('builds', 'dinner', {'about': 'a plate with a sandwich and peas', 'parts': [
    p('plate', [.6, .05, .6], [0, .03, 0], '#ffffff', shape='cylinder'), p('rim', [.68, .03, .68], [0, .045, 0], '#6fa8dc', shape='cylinder', on='plate'),
    p('bread', [.34, .07, .3], [-.04, .1, 0], '#e0a860', look='cloth', round=.4, on='plate'), p('salad', [.38, .035, .34], [-.04, .15, 0], '#69b34c', on='plate'), p('cheese', [.35, .03, .32], [-.04, .18, 0], '#ffc93c', on='plate'), p('top', [.34, .1, .3], [-.04, .24, 0], '#d1934a', look='cloth', round=.45, on='plate'),
    *[p(f'pea_{i}', [.06, .06, .06], [x, .09, z], '#7ac74f', shape='ball', on='plate') for i, (x, z) in enumerate([(.2, .08), (.24, 0), (.19, -.08), (.22, .15)])]]})
things = [{'thing': 'timber_house', 'at': [-7.2, -15]}, {'thing': 'house', 'at': [7.4, -16]}, {'thing': 'tree', 'at': [-6, -10], 'scale': 1.2}, {'thing': 'tree', 'at': [6, -9.5]}]
save('places', 'kids_room', {'ground': [{'surface': 'grass', 'size': [200, 200], 'lift': -.08}], 'far': 'grass', 'backdrop': [{'kind': 'hills', 'at': [0, -60]}], 'ambience': 'crickets', 'things': [*things, {'thing': 'rug', 'at': [0, .6]}, {'thing': 'backpack', 'at': [-.35, -2.0]}, {'thing': 'ball', 'at': [-2.55, 0.9]}, {'thing': 'globe', 'at': [.6, 1.06, -2.42], 'scale': .7}],
    'builds': [{'build': 'kids_room', 'name': 'room', 'at': [0, 0]}, {'build': 'kids_roof', 'name': 'roof', 'at': [0, 3.42, 0]}, {'build': 'bed_red', 'name': 'bed_left', 'at': [-1.75, -1.15]}, {'build': 'bed_green', 'name': 'bed_right', 'at': [1.75, -1.15]}],
    'views': {'room': {'from': [0.3, 2.0, 8.6], 'look': [0, 1.5, -2], 'fov': 42}, 'window': {'from': [0.2, 1.6, 2.6], 'look': [0, 1.9, -3], 'fov': 40}, 'down': {'from': [0, 8.5, 3.4], 'look': [0, .6, -.9], 'fov': 44}, 'under_bed': {'from': [1.15, .42, 2.9], 'look': [1.75, .42, -.6], 'fov': 34}}})
