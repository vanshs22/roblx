"""The castle world: python3 generators/castle.py [library folder]. Writes builds and places; a place may list "builds" (scenery) that direct.py puts in every scene there."""
import json, math, pathlib, sys
LIB = pathlib.Path(sys.argv[1] if len(sys.argv) > 1 else pathlib.Path(__file__).parent.parent / 'library')
STONE, STONE2, DARK, GOLD, RED, DEEP, WOOD, WOOD2, IRON = '#b3aca0', '#978f86', '#2a2530', '#e0ac2c', '#b3242e', '#7a1622', '#7a4a28', '#5a3520', '#3f434c'
def P(name, size, at, colour, look='stone', **k): return {'name': name, 'size': size, 'at': at, 'colour': colour, 'look': look, **k}
def build(n, about, parts): json.dump({'about': about, 'parts': parts}, open(LIB / f'builds/{n}.json', 'w'), indent=1)
def place(n, d): json.dump(d, open(LIB / f'places/{n}.json', 'w'), indent=1)
B = lambda b, at, **k: {'build': b, 'at': at, **k}
T = lambda t, at, **k: {'thing': t, 'at': at, **k}

build('throne', 'royal throne: gold frame, red cushions, crown on top. 2.5 m tall, seat faces +z', [
 P('foot', [1.35, 0.2, 1.1], [0, 0.1, 0], GOLD, 'metal', round=0.2), P('seat', [1.15, 0.42, 0.9], [0, 0.41, 0], WOOD2, 'wood', round=0.15), P('cushion', [0.95, 0.14, 0.82], [0, 0.68, 0.04], RED, 'cloth', round=0.5),
 P('back', [1.2, 1.75, 0.2], [0, 1.45, -0.42], GOLD, 'metal', round=0.2), P('pad', [0.88, 1.3, 0.1], [0, 1.4, -0.3], RED, 'cloth', round=0.35),
 P('arm', [0.18, 0.16, 0.86], [0.6, 1.0, 0], GOLD, 'metal', pair=True, round=0.4), P('post', [0.16, 0.5, 0.16], [0.6, 0.72, 0.36], WOOD2, 'wood', pair=True), P('knob', [0.24, 0.24, 0.24], [0.6, 1.08, 0.44], GOLD, 'metal', pair=True, shape='ball'),
 P('horn', [0.2, 0.3, 0.2], [0.52, 2.45, -0.42], GOLD, 'metal', pair=True, shape='cone'), P('top', [0.7, 0.26, 0.2], [0, 2.42, -0.42], GOLD, 'metal', round=0.3), P('gem', [0.2, 0.2, 0.12], [0, 2.44, -0.33], '#2f6fd0', 'glass', shape='ball'), P('peak', [0.2, 0.32, 0.2], [0, 2.68, -0.42], GOLD, 'metal', shape='cone')])
build('dais', 'two broad stone steps with a red runner, for a throne', [
 P('step1', [4.6, 0.16, 2.9], [0, 0.08, 0.15], STONE2), P('step2', [3.7, 0.16, 2.2], [0, 0.24, 0], STONE), P('edge1', [4.62, 0.04, 0.05], [0, 0.15, 1.6], GOLD, 'metal'), P('edge2', [3.72, 0.04, 0.05], [0, 0.31, 1.1], GOLD, 'metal'),
 P('runner1', [1.5, 0.03, 0.55], [0, 0.17, 1.35], RED, 'cloth'), P('runner2', [1.5, 0.03, 2.15], [0, 0.33, 0], RED, 'cloth')])
build('pillar', 'round stone column with a gold ring, 5.2 m', [P('base', [1.0, 0.35, 1.0], [0, 0.17, 0], STONE2, round=0.1), P('ring0', [0.86, 0.14, 0.86], [0, 0.42, 0], GOLD, 'metal', shape='cylinder'),
 P('shaft', [0.72, 4.1, 0.72], [0, 2.5, 0], STONE, shape='cylinder'), P('ring1', [0.86, 0.14, 0.86], [0, 4.5, 0], GOLD, 'metal', shape='cylinder'), P('head', [1.05, 0.5, 1.05], [0, 4.85, 0], STONE2, round=0.15)])
build('wall_banner', 'long hanging banner with a gold crown. origin = floor under it, cloth faces +z', [P('rod', [1.3, 0.07, 0.07], [0, 3.95, 0.08], GOLD, 'metal'), P('end', [0.13, 0.13, 0.13], [0.67, 3.95, 0.08], GOLD, 'metal', pair=True, shape='ball'),
 P('cloth', [1.1, 2.3, 0.04], [0, 2.78, 0.07], RED, 'cloth'), P('hem', [1.1, 0.12, 0.05], [0, 1.66, 0.075], GOLD, 'cloth'), P('point', [0.5, 0.5, 0.04], [0, 1.66, 0.066], RED, 'cloth', turn=[0, 0, 45]),
 P('crown', [0.56, 0.2, 0.05], [0, 2.75, 0.1], GOLD, 'metal'), P('c1', [0.14, 0.24, 0.05], [0, 2.95, 0.1], GOLD, 'metal', shape='cone'), P('c2', [0.14, 0.22, 0.05], [0.2, 2.93, 0.1], GOLD, 'metal', shape='cone', pair=True)])
build('sconce', 'wall torch. origin = floor under it, flame faces +z', [P('plate', [0.2, 0.34, 0.05], [0, 2.1, 0.03], IRON, 'metal'), P('stick', [0.09, 0.5, 0.09], [0, 2.22, 0.2], WOOD2, 'wood', turn=[22, 0, 0]), P('cup', [0.2, 0.14, 0.2], [0, 2.44, 0.29], IRON, 'metal', shape='cylinder'),
 P('flame', [0.2, 0.36, 0.2], [0, 2.68, 0.29], '#ff9a2a', 'glow', shape='cone'), P('core', [0.12, 0.2, 0.12], [0, 2.6, 0.29], '#ffe08a', 'glow', shape='ball')])
build('stained_window', 'tall arched window of coloured glass. origin = floor under it, faces +z', [P('frame', [1.5, 2.6, 0.12], [0, 2.9, 0.02], STONE2), P('arch', [1.5, 1.5, 0.12], [0, 4.0, 0.02], STONE2, shape='ball'), P('sky', [1.2, 2.3, 0.1], [0, 2.9, 0.06], '#7fc4f2', 'glow'), P('top', [1.2, 1.2, 0.11], [0, 3.98, 0.06], '#ffd76a', 'glow', shape='ball'),
 P('red', [0.36, 0.8, 0.03], [0.36, 3.1, 0.12], '#e2505a', 'glow', pair=True), P('green', [0.36, 0.6, 0.03], [0.36, 2.2, 0.12], '#63c178', 'glow', pair=True), P('bar_v', [0.06, 2.8, 0.05], [0, 3.1, 0.14], IRON, 'metal'), P('bar_h1', [1.2, 0.06, 0.05], [0, 2.6, 0.14], IRON, 'metal'), P('bar_h2', [1.2, 0.06, 0.05], [0, 3.6, 0.14], IRON, 'metal')])

tooth = lambda n, xs, y, z, s=0.5, h=0.55, d=0.6: [P(f'{n}{i}', [s, h, d], [x, y + h / 2, z], STONE) for i, x in enumerate(xs)]
blocks = lambda n, pts, z: [P(f'{n}{i}', [0.62, 0.28, 0.05], [x, y, z], STONE2, round=0.15) for i, (x, y) in enumerate(pts)]
round_tower = lambda n, x: [P(f'{n}', [3.0, 7.6, 3.0], [x, 3.8, 0], STONE, shape='cylinder'), P(f'{n}_foot', [3.3, 0.6, 3.3], [x, 0.3, 0], STONE2, shape='cylinder'), P(f'{n}_lip', [3.5, 0.6, 3.5], [x, 7.7, 0], STONE2, shape='cylinder'),
 *[P(f'{n}_t{i}', [0.6, 0.6, 0.45], [x + 1.5 * math.sin(a), 8.3, 1.5 * math.cos(a)], STONE, turn=[0, math.degrees(a), 0]) for i, a in enumerate([k * math.pi / 4 for k in range(8)])],
 P(f'{n}_slit', [0.22, 0.95, 0.1], [x, 4.6, 1.47], DARK, 'plain'), P(f'{n}_slit2', [0.22, 0.8, 0.1], [x, 2.2, 1.47], DARK, 'plain')]
build('gatehouse', 'castle gate: two round towers, an open arch 2.6 m wide with a raised portcullis and two open doors. Front faces +z', [
 *round_tower('left', -3.0), *round_tower('right', 3.0),
 P('over', [3.6, 2.6, 1.6], [0, 5.0, 0], STONE), P('sill', [3.8, 0.3, 1.8], [0, 6.3, 0], STONE2), *tooth('t', [-1.35, -0.45, 0.45, 1.35], 6.45, 0.65, 0.55, 0.6, 0.45),
 P('jamb', [0.35, 3.8, 1.8], [1.5, 1.9, 0.05], STONE2, pair=True), P('lintel', [3.3, 0.45, 1.8], [0, 3.72, 0.06], STONE2),
 *[P(f'bar{i}', [0.09, 1.0, 0.09], [x, 3.05, 0.3], IRON, 'metal') for i, x in enumerate([-0.9, -0.45, 0, 0.45, 0.9])], P('rail', [2.4, 0.09, 0.09], [0, 2.9, 0.34], IRON, 'metal'), *[P(f'spike{i}', [0.12, 0.2, 0.12], [x, 2.47, 0.3], IRON, 'metal', shape='cone', turn=[180, 0, 0]) for i, x in enumerate([-0.9, -0.45, 0, 0.45, 0.9])],
 P('door', [0.14, 3.2, 1.25], [1.25, 1.6, -1.3], WOOD, 'wood', pair=True), P('strap', [0.17, 0.12, 1.25], [1.24, 2.4, -1.3], IRON, 'metal', pair=True), P('strap2', [0.17, 0.12, 1.25], [1.24, 0.8, -1.3], IRON, 'metal', pair=True)])
build('castle_wall', 'curtain wall with battlements, 9 m long, 5 m high. Front faces +z', [P('wall', [9, 4.6, 1.2], [0, 2.3, 0], STONE), P('foot', [9, 0.5, 1.5], [0, 0.25, 0], STONE2), P('walk', [9, 0.3, 1.5], [0, 4.7, 0], STONE2), *tooth('t', [-4.05 + 0.9 * i for i in range(10)], 4.85, 0.5, 0.52, 0.55, 0.42),
 *blocks('b', [(-3.4, 1.2), (-2.7, 3.4), (-1.2, 2.2), (0.4, 3.7), (1.5, 1.4), (2.6, 2.9), (3.7, 1.9), (-0.3, 1.0)], 0.61)])
build('great_house', 'the castle keep seen through the gate, far away', [P('body', [12, 9, 4], [0, 4.5, 0], '#c2baac'), P('tower', [3, 13, 3], [5, 6.5, 0.6], '#b8b0a2', shape='cylinder', pair=True), P('roof', [3.7, 4, 3.7], [5, 15, 0.6], '#8f3038', 'plain', shape='cone', pair=True), P('door', [2, 3.4, 0.2], [0, 1.7, 2.02], WOOD2, 'wood'),
 P('win', [0.8, 1.6, 0.15], [2.4, 5.6, 2.02], '#4a4660', 'plain', pair=True), P('mid', [0.8, 1.6, 0.15], [0, 5.9, 2.02], '#4a4660', 'plain')])

place('throne_room', {'about': 'The throne room of the castle. Throne on a dais at z -4.2, red carpet down the middle, pillars at x +-3.9. Figures stand between x -2 and x 2, z -1.6 to z 2.5; a king stands at 0, -1.8 before his throne.',
 'ambience': 'room', 'indoors': True, 'ceiling': 5.4, 'ground': [{'surface': 'tiles', 'size': [18, 22], 'at': [0, 3], 'colour': '#b9ae9d'}],
 'things': [T('wall', [0, -5.8], size=[18, 5.6, 0.2], colour='#a39c94', text='brick', trim='#8a8279'), T('wall', [-5.4, 3], turn=90, size=[20, 5.6, 0.2], colour='#aaa299', text='brick', trim='#8a8279'), T('wall', [5.4, 3], turn=-90, size=[20, 5.6, 0.2], colour='#aaa299', text='brick', trim='#8a8279'),
  T('rug', [0, 1.7], size=[1.7, 0, 8.4], colour=RED, trim=GOLD)],
 'builds': [B('dais', [0, -4.3]), B('throne', [0, 0.32, -4.5]), *[B('pillar', [x, z], name=f'pillar_{i}') for i, (x, z) in enumerate([(-3.9, -3.4), (3.9, -3.4), (-3.9, -1.5), (3.9, -1.5)])],
  B('stained_window', [0, 0.55, -5.68], name='window_c'), B('wall_banner', [-2.5, 0.75, -5.6], name='banner_l'), B('wall_banner', [2.5, 0.75, -5.6], name='banner_r'), B('stained_window', [-5.2, -1.5], facing=90, name='window_l'), B('stained_window', [5.2, -1.5], facing=-90, name='window_r'), B('sconce', [-1.4, 0.2, -5.6], name='fire_l'), B('sconce', [1.4, 0.2, -5.6], name='fire_r')]})
place('castle_gate', {'about': 'Outside the castle gate, on the road. The open arch is at z -5 (x -1.2..1.2), towers left and right. Guards stand at x +-1.4, z -2.4; others come up the road between x -2 and x 2, z -2 to z 3.',
 'ambience': 'birds', 'ground': [{'surface': 'grass', 'size': [200, 200], 'colour': '#5f8f3c'}, {'surface': 'sand', 'size': [3.6, 40], 'at': [0, 10], 'lift': 0.012, 'colour': '#bb9f6d'}, {'surface': 'paving', 'size': [4.4, 40], 'at': [0, -18], 'lift': 0.02, 'colour': '#a8a091'}], 'far': 'grass', 'backdrop': [{'kind': 'hills', 'at': [0, -110]}],
 'things': [T('flag', [-3, -5.4], scale=0.01), T('tree', [-9, 1], scale=1.5, colour='#5b9a3a'), T('tree', [9.5, 0], scale=1.6, colour='#4f8f34'), T('bush', [-3.6, -2.6], colour='#3a7036'), T('bush', [3.7, -2.4], colour='#427a3a'), T('bush', [5.4, -2.8], scale=1.2, colour='#3a7036'), T('barrel', [-2.8, -2.9]), T('crate', [3.0, -3.1], turn=12), T('rock', [-3.4, 1.8], size=[0.6, 0, 0]), T('rock', [3.2, 1.2], size=[0.5, 0, 0])],
 'builds': [B('gatehouse', [0, -5.2]), B('castle_wall', [-8.6, -5.4], name='wall_l'), B('castle_wall', [8.6, -5.4], name='wall_r'), B('great_house', [0, -30], name='keep'), B('wall_banner', [-3.0, 1.6, -3.7], name='banner_l'), B('wall_banner', [3.0, 1.6, -3.7], name='banner_r')],
 'scatter': [{'kind': 'tufts', 'count': 900, 'area': [-9, -4, -1.9, 7]}, {'kind': 'tufts', 'count': 900, 'area': [1.9, -4, 9, 7]}, {'kind': 'flowers', 'count': 120, 'area': [-8, -3, -2.2, 6]}, {'kind': 'flowers', 'count': 120, 'area': [2.2, -3, 8, 6]}, {'kind': 'pebbles', 'count': 90, 'area': [-1.9, -4, 1.9, 7]}]})
place('cottage', {'about': 'One room of a poor family in the castle world: hearth at the back, table on the right, bed on the left. Figures stand between x -1.6 and x 1.5, z -1.3 to z 1.8.',
 'ambience': 'room', 'indoors': True, 'ceiling': 3.3, 'ground': [{'surface': 'boards', 'size': [14, 14], 'at': [0, 1], 'colour': '#8f6238'}],
 'things': [T('wall', [0, -3], size=[14, 3.4, 0.15], colour='#e6d3a8', text='plaster', trim=WOOD), T('wall', [-3.7, 1], turn=90, size=[14, 3.4, 0.15], colour='#dcc697', text='plaster', trim=WOOD), T('wall', [3.7, 1], turn=-90, size=[14, 3.4, 0.15], colour='#dcc697', text='plaster', trim=WOOD),
  T('fireplace', [0.2, -2.75]), T('view_window', [-1.9, 1.7, -2.98], text='#7a5a34'), T('table', [2.6, -0.9], size=[1.1, 0.7, 0.8]), T('bread', [2.5, 0.7, -0.9]), T('cup', [2.9, 0.7, -0.7]), T('bed', [-2.8, -1.4], colour='#8a3f3a'), T('barrel', [3.0, -2.4], scale=0.85), T('sack', [2.2, -2.5]), T('rug', [0, 0.1], size=[2.6, 0, 1.9], colour='#7d8a54'), T('lantern', [2.35, 0.7, -1.15])],
 'builds': [B('beams', [0, -2.9])]})
build('beams', 'dark timber posts and beams for a cottage wall 7.4 m wide', [P('post', [0.18, 3.3, 0.12], [3.55, 1.65, 0], WOOD2, 'wood', pair=True), P('post2', [0.16, 3.3, 0.1], [1.15, 1.65, 0], WOOD2, 'wood', pair=True), P('rail', [7.3, 0.16, 0.12], [0, 3.2, 0], WOOD2, 'wood'), P('roof', [0.16, 0.18, 6], [1.9, 3.2, 3], WOOD2, 'wood', pair=True), P('roof2', [0.16, 0.18, 6], [0, 3.2, 3], WOOD2, 'wood')])
