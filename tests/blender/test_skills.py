# Static skill-library test (plain python3, no bpy):  python3 tests/blender/test_skills.py
# A skill only counts if: SKILL.md has every section, its modules/tests exist, its validators are real functions, and the design/camera code it names behaves.
import os, sys, json, re, ast
ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), '..', '..')); sys.path.insert(0, os.path.join(ROOT, 'renderers', 'blender'))
fails = []
def check(n, ok, i=''): (print('PASS', n) if ok else (print('FAIL', n, i), fails.append(n)))
SEC = ['## Required inputs', '## Workflow', '## Technical constraints', '## Reusable modules', '## Expected outputs', '## Validation', '## Common failure modes', '## Quality acceptance', '## Blender compatibility', '## Source workflows']
WANT = 'cinematic-scene-design environment-art-direction procedural-environment-modeling procedural-vegetation-and-landscaping environmental-props-and-set-dressing stylized-sky-and-atmosphere cinematic-environment-lighting cinematic-scene-composition environment-continuity cinematic-scene-qa character-design stylized-character-modeling character-face-modeling stylized-hair-modeling clothing-and-garment-modeling character-rigging character-animation character-interactions environment-modeling procedural-vegetation sky-and-atmosphere props-and-asset-creation pbr-materials cinematic-lighting camera-cinematography scene-assembly blender-rendering visual-quality-assurance'.split()
idx = json.load(open(os.path.join(ROOT, 'skills/blender/INDEX.json'))); names = [s['name'] for s in idx]
check('all requested skills present', all(w in names for w in WANT), [w for w in WANT if w not in names])
fn = lambda f: {n.name for n in ast.walk(ast.parse(open(os.path.join(ROOT, 'renderers/blender', f)).read())) if isinstance(n, ast.FunctionDef)}
VAL = {**{k: k for k in ('camera_clearance', 'composition', 'shot_variety', 'continuity', 'set_density', 'ground_material', 'scene_render_frames')}, 'silhouette': 'silhouette', 'hair': 'hair', 'face': 'face', 'clothing': 'clothing', 'rig': 'rig', 'grounding': 'grounding', 'animation': 'animation', 'materials': 'materials', 'environment': 'environment', 'framing': 'subject_in_frame', 'render': 'render_image'}
qa = fn('rbx_qa.py') | fn('rbx_scene_qa.py') | {'camera_clearance': 'camera_clearance'}.keys() & fn('rbx_scene_qa.py'); wired = open(os.path.join(ROOT, 'renderers/blender/rbx_qa.py')).read()
for s in idx:
    t = open(os.path.join(ROOT, s['path'])).read()
    check(s['name'] + ' sections', all(x in t for x in SEC) and t.startswith('---\nname: ' + s['name']) and len(t) > 900, [x for x in SEC if x not in t])
    check(s['name'] + ' modules exist', all(os.path.exists(os.path.join(ROOT, m)) for m in s['modules']), [m for m in s['modules'] if not os.path.exists(os.path.join(ROOT, m))])
    check(s['name'] + ' tests exist', all(os.path.exists(os.path.join(ROOT, m)) for m in s['tests']))
    check(s['name'] + ' validators real', all(VAL[v] in qa for v in s['validators']), s['validators'])
for m in set(m for s in idx for m in s['modules'] if m.endswith('.py') and 'tests/' not in m):  # modules must import cleanly (bpy-free ones) or at least parse
    ast.parse(open(os.path.join(ROOT, m)).read())
# the production engine really calls the skills
rs = open(os.path.join(ROOT, 'renderers/blender/render_scene.py')).read()
for k in ('rbx_design.resolve', 'rbx_qa.run_character', 'rbx_anim.pose_for', 'rbx_anim.yaw_at', 'rbx_qa.render_image'): check('render_scene invokes ' + k, k in rs)
# design system
import rbx_design as D, rbx_art as A, rbx_cam as Cm, rbx_anim as An
check('design deterministic', D.design(7) == D.design(7)); check('design varies', D.design(7) != D.design(8))
R = D.distinct_roster(12, 300); check('roster 12 distinct', all(len(D.different(a, b)) >= 3 for i, a in enumerate(R) for b in R[:i]))
check('roster uses >=5 hair styles and >=4 tops', len({l['hair']['style'] for l in R}) >= 5 and len({l['top'] for l in R}) >= 4)
check('clamp enforces ranges', A.clamp_look(dict(D.design(1), height=5, limb=[3, 3], head=[9, 9, 9]))['height'] <= A.C['height_scale'][1])
try: A.clamp_look(dict(D.design(1), top='cape')); check('clamp rejects unknown vocab', False)
except ValueError: check('clamp rejects unknown vocab', True)
# negative controls for the camera validator
for shot in ('wide', 'medium', 'close'):
    for h in (.9, 1.0, 1.1): c = Cm.frame([0, 3, 0], 180, shot, h); check(f'cam {shot} h{h} ok', not Cm.check(c, [0, 3, 0], shot, h), Cm.check(c, [0, 3, 0], shot, h))
bad = Cm.frame([0, 3, 0], 180, 'medium', 1.0); bad['target'][2] -= .8; check('cam validator catches cropped head', any('head' in p for p in Cm.check(bad, [0, 3, 0], 'medium')))
check('turn takes shortest arc', abs(An.yaw_at(350, 10, 1) - 370) < 1e-6 and An.yaw_at(0, 90, 0) == 0)
# char_v2 vocabulary matches art direction
v = json.load(open(os.path.join(ROOT, 'scene_schema/char_v2.json')))
check('char_v2 vocab covers art direction', set(A.AD['vocab']['hair_styles']) <= set(v['hair_styles']) and set(A.AD['vocab']['accessories']) <= set(v['accessories']) and set(A.AD['vocab']['tops']) <= set(v['tops']), [set(A.AD['vocab']['accessories']) - set(v['accessories'])])
# render validator: real pixels, negative controls
import tempfile, numpy as np
from PIL import Image
import rbx_qa as Q
td = tempfile.mkdtemp(); sv = lambda n, arr: (Image.fromarray(arr.astype('uint8')).save(os.path.join(td, n)), os.path.join(td, n))[1]
rng = np.random.default_rng(1); noise = (rng.random((96, 54, 3)) * 255)
check('render NEG black frame caught', bool(Q.render_image(sv('b.png', np.zeros((96, 54, 3))))))
check('render NEG white-out caught', bool(Q.render_image(sv('w.png', np.full((96, 54, 3), 255)))))
check('render NEG flat grey caught', bool(Q.render_image(sv('g.png', np.full((96, 54, 3), 120)))))
check('render NEG missing file caught', bool(Q.render_image(os.path.join(td, 'none.png'))))
yy, xx = np.mgrid[0:192, 0:108]; good = np.stack([60 + 120 * (xx > 54) + 40 * np.sin(yy / 9.), 90 + 80 * (yy > 100), 110 + 50 * np.cos(xx / 7.)], -1)
check('render good frame passes', not Q.render_image(sv('ok.png', good)), Q.render_image(sv('ok.png', good)))
print('RESULT', 'FAIL' if fails else 'PASS'); sys.exit(1 if fails else 0)
