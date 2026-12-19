# python3 tests/pipeline/test_storyboard_gate.py -- the storyboard/animatic review must approve the benchmark and reject broken boards
import copy
from common import *
import rbx_storyboard as SB
b, lo, sp, voice, perf, film = world(); shots = CN.plan(perf, film, lo); W = CN.World(film, perf, lo); cams = CN.evaluate_all(shots, W, film['events'])
rv = SB.review(film, perf, shots, sp, lo, cams); check('benchmark storyboard is approved', rv['approved'], rv['failed'])
pans = SB.panels(film, perf, shots, cams); need = {'shot_id', 'start', 'end', 'type', 'camera', 'camera_movement', 'characters', 'dialogue', 'props', 'background', 'visual_focus', 'transition'}
check('every panel has the fields the brief requires', all(need <= set(p) for p in pans), [need - set(p) for p in pans][:1])
check('panel characters carry position, facing, action, expression', all({'pos', 'facing', 'action', 'expression'} <= set(v) for p in pans for v in p['characters'].values()))
x = copy.deepcopy(shots); [s.update(type='medium') for s in x]; rv = SB.review(film, perf, x, sp, lo, cams); check('NEG: one shot type for the whole film is rejected (variety)', not rv['approved'] and any('variety' in k or 'no_type' in k for k in rv['failed']), rv['failed'])
x = [s for s in shots if s['type'] not in ('insert', 'follow')]; rv = SB.review(film, perf, x, sp, lo, cams); check('NEG: coverage without object shots / contact actions rejected', not rv['approved'], rv['failed'])
f2 = copy.deepcopy(film); f2['speech'] = f2['speech'][:4]; p2 = copy.deepcopy(perf)
for c in p2['biz']: p2['biz'][c] = []
for c in p2['loco']: p2['loco'][c] = p2['loco'][c][:1]
rv = SB.review(f2, p2, shots, sp, lo, cams); check('NEG: dialogue with no physical business rejected', 'story.every_line_has_physical_business' in rv['failed'], rv['failed'])
img = SB.draw_panel(pans[5], film, perf, lo, {c['id']: __import__('rbx_design').design(2201, 'student') for c in sp['characters']}, cams); check('storyboard frame renders (270x480)', img.size == (270, 480))
done()
