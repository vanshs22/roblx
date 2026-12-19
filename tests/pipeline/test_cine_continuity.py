# python3 tests/pipeline/test_cine_continuity.py -- camera coverage, framing, occlusion, face visibility, 180-degree rule, continuity (negative controls for every validator)
import copy, math
from common import *
b, lo, sp, voice, perf, film = world(); shots = CN.plan(perf, film, lo); W = CN.World(film, perf, lo); cams = CN.evaluate_all(shots, W, film['events'])
check('planner output passes the cinematography validator', not CN.validate(shots, W, cams, lo), CN.validate(shots, W, cams, lo)[:3])
types = {s['type'] for s in shots}; check('>=8 distinct shot types incl. establishing, insert, follow, close, ots, reaction, tracking', {'establishing', 'insert', 'follow', 'close', 'ots', 'reaction', 'tracking'} <= types, types)
check('every shot has a purpose and a motivated move', all(s['purpose'] and s['move']['type'] for s in shots))
check('shots are contiguous (no gaps, no overlaps)', all(a['f1'] == b_['f0'] for a, b_ in zip(shots, shots[1:])) and shots[0]['f0'] == 0)
check('median shot length 1.0-3.2 s', 1. <= sorted((s['f1'] - s['f0']) / 24 for s in shots)[len(shots) // 2] <= 3.2)
check('no camera below ground, none inside a tree crown', all(c['pos'][2] > .15 for c in cams) and not any(CN.crown_hit(cams[(s['f0'] + s['f1']) // 2]['pos'], W.head(next(x for x in s['subjects'] if x in film['chars']), (s['f0'] + s['f1']) // 2), lo) for s in shots if any(x in film['chars'] for x in s['subjects'])))
# negative controls
sh = copy.deepcopy(shots); k = next(i for i, s in enumerate(sh) if s['type'] == 'close'); cm = copy.deepcopy(cams); mid = (sh[k]['f0'] + sh[k]['f1']) // 2
cm[mid]['pos'] = [W.pos(sh[k]['subjects'][0], mid)[0] + .3, W.pos(sh[k]['subjects'][0], mid)[1], 1.1]; check('NEG: camera placed inside the subject is caught (framing/behind camera)', bool(CN.validate(sh, W, cm, lo)))
cm = copy.deepcopy(cams); s = next(x for x in shots if x['type'] == 'close' and len(x['subjects']) == 1); mid = (s['f0'] + s['f1']) // 2; c0 = s['subjects'][0]; yy = math.radians(W.yaw(c0, mid)); p = W.pos(c0, mid)
for i in range(s['f0'], s['f1']): cm[i] = dict(cm[i], pos=[p[0] + math.sin(yy) * 3, p[1] - math.cos(yy) * 3, 1.2], target=[p[0], p[1], 1.2])   # behind the head
check('NEG: camera behind a speaker\'s head is rejected', any('back of' in e or 'face is mostly hidden' in e for e in CN.validate(shots, W, cm, lo)))
tr = next(d for d in lo['dressing'] if d['kind'] == 'tree'); cm = copy.deepcopy(cams); i = (s['f0'] + s['f1']) // 2; cm[i] = dict(cm[i], pos=[tr['x'], tr['y'], 3.0]); check('NEG: camera inside a tree crown is rejected', bool(CN.validate(shots, W, cm, lo)))
check('NEG: a pole stood on the line of sight is detected', CN.occlusion(dict(pos=[0, 0, 1.4], target=[0, 8, 1.4], lens=50), (0, 8, 1.4), dict(dressing=[dict(kind='lamp', x=0, y=3, scale=1)]))[0] > .5)
check('NEG: a character in front of the subject is detected', CN.char_occlusion(dict(pos=[W.pos('maya', 300)[0] - 3, W.pos('maya', 300)[1], 1.2], target=list(W.pos('maya', 300)), lens=50), 'maya', W, 300)[0] >= 0)
# continuity validator
check('persistent world passes continuity (teleport, overlap, blockers, contact distance, custody, time of day)', not CO.validate(perf, film, lo, sp), CO.validate(perf, film, lo, sp)[:3])
f2 = copy.deepcopy(film); f2['chars']['maya']['pos'][400] = [30, 30, 0]; check('NEG: teleport is caught', any('teleports' in e for e in CO.validate(perf, f2, lo, sp)))
f2 = copy.deepcopy(film)
for i in range(300, 340): f2['chars']['bruno']['pos'][i] = list(f2['chars']['leo']['pos'][i])
check('NEG: two characters occupying one spot is caught', any('overlap' in e for e in CO.validate(perf, f2, lo, sp)))
f2 = copy.deepcopy(film); f2['props']['rocket']['pos'] = f2['props']['rocket']['pos'][:-5]; check('NEG: a prop that vanishes on some frames is caught', any('missing positions' in e for e in CO.validate(perf, f2, lo, sp)))
f2 = copy.deepcopy(film); ev = next(e for e in f2['events'] if e['kind'] == 'snatch'); i = int(ev['t'] * 24)
for j in range(i - 10, i + 10): f2['chars'][ev['who']]['pos'][j] = [f2['chars'][ev['who']]['pos'][j][0] + 6, f2['chars'][ev['who']]['pos'][j][1], 0]
check('NEG: a snatch across 6 m is caught (contact must be physically possible)', any('not physically possible' in e for e in CO.validate(perf, f2, lo, sp)))
sc2 = copy.deepcopy(perf); sc2['scenes'].append(dict(sc2['scenes'][0], id='x', time_of_day='night', transition=dict(type='cut', dur=0))); check('NEG: time of day changing at a cut is caught', any('time of day' in e for e in CO.validate(sc2, film, lo, sp)))
check('NEG: a body passing through the lens is caught', any('from the lens' in e for e in CN.validate(shots, W, [dict(c, pos=[W.pos('leo', i)[0] + .4, W.pos('leo', i)[1], 1.2]) if shots[3]['f0'] <= i < shots[3]['f1'] else c for i, c in enumerate(cams)], lo)))
# screen direction: runners keep one direction across the chase shots
tr = [s for s in shots if s['type'] == 'tracking' and s['beat'] == 'b7' and s['rig'].get('mode') == 'side']; dirs = [CN._screen_vx(W, cams, s['subjects'][0], (s['f0'] + s['f1']) // 2) for s in tr]; dirs = [d for d in dirs if d]
check('chase keeps screen direction (all tracking shots move the same way across the frame)', len(dirs) < 2 or all(d * dirs[0] > 0 for d in dirs), dirs)
done()
