# Regression test for renderers/blender/rbx_char.py (no rendering).
#   blender -b -P tests/blender/test_rbx_char.py      -> prints PASS/FAIL per check, exits 1 on any failure
import bpy, sys, os, json, math
ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), '..', '..'))
sys.path.insert(0, os.path.join(ROOT, 'renderers', 'blender'))
import rbx_char
from mathutils import Vector
fails = []
def check(name, ok, info=''):
    print(('PASS ' if ok else 'FAIL ') + name + (f'  ({info})' if info else '')); ok or fails.append(name)

spec = json.load(open(os.path.join(ROOT, 'scene_schema', 'char_v2.json')))
check('EXPR matches scene_schema/char_v2.json', sorted(rbx_char.EXPR) == sorted(spec['expressions']))
cast = json.load(open(os.path.join(ROOT, 'asset_registry', 'cast_v2.json')))
bpy.ops.wm.read_factory_settings(use_empty=True)
for cid in [k for k in cast if not k.startswith('_')]:
    bpy.ops.import_scene.gltf(filepath=os.path.join(ROOT, 'assets_cache', 'ual', 'UAL1_Standard.glb'))
    new = list(bpy.context.selected_objects); arm = next(o for o in new if o.type == 'ARMATURE')
    for o in [o for o in new if o.type == 'MESH']: bpy.data.objects.remove(o, do_unlink=True)
    rb = rbx_char.build(arm, cast[cid]['look'], None)
    check(f'{cid}: every part is bone-parented', all(o.parent == arm and o.parent_type == 'BONE' for o in rb['parts']))
    names = [o.name.split('.')[0] for o in rb['parts']]
    check(f'{cid}: R6 limbs are single blocks', sorted(n for n in names if n.startswith(('arm_', 'leg_'))) == ['arm_l', 'arm_r', 'leg_l', 'leg_r']
          and not any(n.startswith(('hand_', 'larm_', 'uarm_', 'calf_', 'thigh_')) for n in names))
    rbx_char.arms_down(rb, 1.0); bpy.context.view_layer.update()
    dz = [(o.matrix_world.to_3x3() @ Vector((0, 0, 1))).normalized().z for o, _ in rb['arms']]
    check(f'{cid}: arms_down hangs arms straight', all(z < -.99 for z in dz), [round(z, 3) for z in dz])
    rbx_char.arms_down(rb, 0.0)
    rb['base_z'] -= .05; rbx_char.arms_down(rb, 0.0)  # crouched clip: rigid feet would sink
    low = min((o.matrix_world @ Vector(c)).z for o, _ in rb['legs'] for c in o.bound_box)
    check(f'{cid}: rigid feet lifted back onto the floor', abs(low) < 1e-3, round(low, 4))
    check(f'{cid}: part count plausible (hair is one mesh)', 30 <= len(rb['parts']) <= 400, len(rb['parts']))
    # proportions: R6-like (hip ~half of the old mannequin), head above shoulders
    hip = (arm.matrix_world @ arm.data.bones['thigh_l'].head_local).z; head = (arm.matrix_world @ arm.data.bones['Head'].head_local).z
    check(f'{cid}: re-proportioned legs', .45 < hip < .6, f'hip {hip:.2f}')
    check(f'{cid}: head height', 1.0 < head < 1.25, f'head bone {head:.2f}')
    # face: each expression shows exactly one mouth shape (+teeth for grin), blink closes the eyes
    for em in rbx_char.EXPR:
        rbx_char.set_face(rb, em, 10)
        shown = [k for k, o in rb['face']['mouths'].items() if not o.hide_render and k != 'grin_teeth']
        if len(shown) != 1: check(f'{cid}: {em} one mouth', False, shown)
    check(f'{cid}: all expressions switch one mouth', not any(f.startswith(cid + ':') and 'mouth' in f for f in fails))
    rbx_char.set_face(rb, 'neutral', 10, blink_seed=0); open_z = rb['face']['eyes'][0].scale.z
    rbx_char.set_face(rb, 'neutral', 1, blink_seed=0); blink_z = rb['face']['eyes'][0].scale.z
    check(f'{cid}: blink squashes eyes', blink_z < open_z * .2, f'{blink_z:.4f} vs {open_z:.4f}')
    rbx_char.set_face(rb, 'angry', 10); la, ra = [b.rotation_euler.y for b in rb['face']['brows']]
    check(f'{cid}: angry brows mirrored', abs(la + ra) < 1e-6 and abs(la) > .2, f'{la:.2f} {ra:.2f}')
    bpy.context.view_layer.update(); ok = True
    for b in rb['face']['brows']:  # angry = inner ends (near the nose, x~0) lower than outer ends
        pts = [b.matrix_world @ v.co for v in b.data.vertices]
        inner = min(pts, key=lambda p: abs(p.x)); outer = max(pts, key=lambda p: abs(p.x)); ok &= inner.z < outer.z
    check(f'{cid}: angry brows slope down to the nose', ok)
    rbx_char.set_face(rb, 'neutral', 10, talk=True)
    mouths = set()
    for lf in range(0, 12, 3):
        rbx_char.set_face(rb, 'neutral', lf, talk=True); mouths.add(next(k for k, o in rb['face']['mouths'].items() if not o.hide_render))
    check(f'{cid}: talking cycles mouth shapes', len(mouths) >= 3, sorted(mouths))
    # blinking during dialogue, eye tracking, no hidden geometry exposed while talking
    blink_frames = []
    for lf in range(0, 90):
        rbx_char.set_face(rb, 'neutral', lf, True, 0)
        if rb['face']['eyes'][0].scale.z < .01: blink_frames.append(lf)
    check(f'{cid}: blinks happen while talking', len(blink_frames) >= 2, blink_frames)
    shown = []
    for lf in range(0, 30, 3): rbx_char.set_face(rb, 'neutral', lf, True, 0); shown.append(sum(1 for m in rb['face']['mouths'].values() if not m.hide_render))
    check(f'{cid}: exactly one mouth shown through speech', set(shown) <= {1}, shown)
    rbx_char.set_face(rb, 'neutral', 10, False, 0, (0, 0)); e0 = rb['face']['eyes'][0].location.copy(); h0 = rb['face']['hl'][0].location.copy()
    rbx_char.set_face(rb, 'neutral', 10, False, 0, (1, 0)); e1 = rb['face']['eyes'][0].location.copy(); h1 = rb['face']['hl'][0].location.copy()
    check(f'{cid}: eye tracking moves eye and highlight together', (e1.x - e0.x) > .005 and abs((h1.x - h0.x) - (e1.x - e0.x)) < 1e-6, round(e1.x - e0.x, 4))
    check(f'{cid}: lids stay hidden (no exposed geometry)', all(l.hide_render for l in rb['face']['lids']))
    try: rbx_char.set_face(rb, 'not_an_expression', 0); check(f'{cid}: unknown expression fails loudly', False)
    except SystemExit: check(f'{cid}: unknown expression fails loudly', True)
    for o in list(bpy.data.objects): bpy.data.objects.remove(o, do_unlink=True)
print('RESULT', 'FAIL' if fails else 'PASS', len(fails), 'failures')
sys.exit(1 if fails else 0)
