#!/usr/bin/env python3
"""Scene QA negative controls: deliberately bad images/scenes MUST be caught; good ones must pass. plain python (needs numpy+PIL).  python3 tests/blender/test_environment.py"""
import sys, os, json, tempfile, copy
ROOT = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__)))); sys.path.insert(0, os.path.join(ROOT, 'renderers/blender'))
import numpy as np; from PIL import Image
import rbx_scene_qa as Q, rbx_camdir as CD, rbx_director as DR
F = []
def check(n, ok, info=''):
    print(('PASS ' if ok else 'FAIL ') + n + (' ' + str(info) if not ok else '')); 
    if not ok: F.append(n)
T = tempfile.mkdtemp(); rng = np.random.default_rng(1)
def save(name, a): p = os.path.join(T, name); Image.fromarray((np.clip(a, 0, 1) * 255).astype('uint8')).save(p); return p
def scene_like():  # textured, varied picture
    y, x = np.mgrid[0:960, 0:540] / 960.; a = np.stack([.5 + .3 * np.sin(x * 40) * np.cos(y * 33), .45 + .3 * np.sin(y * 50 + x * 7), .4 + .3 * np.cos(x * 23 + y * 31)], -1); return a + rng.normal(0, .03, a.shape)
good = save('good.png', scene_like()); check('good image passes composition', Q.composition(good, 'medium') == [], Q.composition(good, 'medium'))
blue = np.zeros((960, 540, 3)); blue[...] = (.27, .55, .82); blue[:300] = scene_like()[:300]; bp = save('blue.png', blue)
r = Q.composition(bp, 'wide'); check('flat blue floor detected', any('blue' in m for m in r), r)
r = Q.composition(save('empty.png', np.full((960, 540, 3), .6) + rng.normal(0, .001, (960, 540, 3))), 'wide'); check('empty frame detected', any('empty' in m or 'colour' in m for m in r), r)
r = Q.composition(save('dark.png', scene_like() * .05), 'medium'); check('too-dark frame detected', any('dark' in m for m in r), r)
sky = scene_like(); sky[:600] = (.55, .75, .98); r = Q.composition(save('sky.png', sky), 'wide'); check('sky-only wide detected', any('sky' in m or 'colour' in m for m in r), r)
# frame sequences
frames = [save(f'f{i}.png', scene_like() * (.9 + .01 * i)) for i in range(5)]; check('good sequence passes', Q.scene_render_frames(frames) == [], Q.scene_render_frames(frames))
fr = list(frames); fr[2] = save('black.png', np.zeros((960, 540, 3))); r = Q.scene_render_frames(fr); check('black frame detected', any('black' in m for m in r), r)
fr = list(frames); fr[3] = os.path.join(T, 'nope.png'); r = Q.scene_render_frames(fr); check('missing frame detected', any('missing' in m for m in r), r)
fr = list(frames); fr[2] = save('bright.png', scene_like() * 1.5); r = Q.scene_render_frames(fr); check('flicker detected', any('flicker' in m for m in r), r)
fr = list(frames); fr[1] = fr[0]; r = Q.scene_render_frames(fr + []); check('frozen frame detected', any('frozen' in m for m in r), r)
# scene-level
STORY = 'Mia walked into the school courtyard. "Where is Kai?" Mia asked. Kai ran in from the street, scared. "I am late!" Kai said.'
sc = DR.plan(STORY, 1); check('director plan has no issues', DR.audit(sc) == [], DR.audit(sc)); check('shot_variety passes on director plan', Q.shot_variety(sc) == [], Q.shot_variety(sc)); check('continuity passes on director plan', Q.continuity(sc) == [], Q.continuity(sc))
b = copy.deepcopy(sc); b['shots'] = [b['shots'][1]] * 5; r = Q.shot_variety(b); check('repeated shots detected', any('repeats' in m or 'consecutive' in m for m in r), r)
b = copy.deepcopy(sc); b['shots'][1]['actors'][0]['pos'] = [30, 3, 0]; b['shots'][2]['actors'][0]['pos'] = [-30, 3, 0]; r = Q.continuity(b); check('teleporting actor detected', any('jumps' in m for m in r), r)
b = copy.deepcopy(sc); b['locations'][1]['kit'] = b['locations'][0]['kit']; check('shared kit detected', any('share' in m for m in Q.continuity(b)))
seq = [dict(type='wide', camera=sc['shots'][1]['camera'], acts=[])]; check('empty wide detected', any('empty' in m for m in CD.validate(seq, None)))
cam = dict(pos=[0, 3, 1.5], target=[6, 3, 1.5], lens=35, move='static'); check('camera facing set edge detected', any('off +Y' in m for m in CD.validate([dict(type='medium', camera=cam, acts=[([6, 3, 0], 1.)])], None)))
cam = CD.toward_cam([0, 3, 0], 180, 'medium', 1.); cam['target'][2] -= 1.2; check('cropped head detected', any('head' in m for m in CD.validate([dict(type='medium', camera=cam, acts=[([0, 3, 0], 1.)])], None)))
cam = CD.toward_cam([0, 3, 0], 180, 'medium', 1.); cam['target'][2] += .9; check('face in caption band detected', any('caption' in m for m in CD.validate([dict(type='medium', camera=cam, acts=[([0, 3, 0], 1.)])], None)))
# generalization: 6 unrelated stories choose varied kits
S6 = ['Zed raced down the city street at night. "Stop!" Zed shouted.', 'Lily cooked breakfast in the kitchen. "Smells great!" Sam said.', 'The knight walked into the castle. "My king!" the knight said.', 'Ava and Ben played basketball on the court. Ben won and cheered.', 'Noah sat in the classroom. "Where is the teacher?" Noah asked.', 'Rex fought the dragon in the cave. Rex was scared.']
K = [DR.plan(s, 3)['locations'][0]['preset'] for s in S6]; check('6 unrelated stories -> >=5 distinct kits', len(set(K)) >= 5, K)
check('deterministic', json.dumps(DR.plan(STORY, 1), sort_keys=True) == json.dumps(DR.plan(STORY, 1), sort_keys=True)); check('seed varies', json.dumps(DR.plan(STORY, 1)) != json.dumps(DR.plan(STORY, 2)))
for s in S6: i = DR.audit(DR.plan(s, 3)); check('audit clean: ' + s[:24], i == [], i)
print('FAILED' if F else 'ALL PASS', F); sys.exit(1 if F else 0)
