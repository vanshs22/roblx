# Cast tests: blender -b -P tests/blender/test_cast.py  (all 8 build, are pairwise distinct, ground correctly at their own scale, Duk has hood)
import bpy, sys, os, json, itertools
ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), '..', '..'))
sys.path.insert(0, os.path.join(ROOT, 'renderers', 'blender'))
import rbx_char
from mathutils import Vector
cast = {c['id']: c['look'] for c in json.load(open(os.path.join(ROOT, 'asset_registry', 'cast_final.json')))['cast']}
fails = []
def check(n, ok, i=''):
    print(('PASS ' if ok else 'FAIL ') + n + (f' ({i})' if i else '')); ok or fails.append(n)
check('8 characters', len(cast) == 8, sorted(cast))
bpy.ops.wm.read_factory_settings(use_empty=True)
sig, tall, unit = {}, {}, {}
for k, (cid, look) in enumerate(cast.items()):
    bpy.ops.import_scene.gltf(filepath=os.path.join(ROOT, 'assets_cache', 'ual', 'UAL1_Standard.glb'))
    new = list(bpy.context.selected_objects); arm = next(o for o in new if o.type == 'ARMATURE')
    for o in [o for o in new if o.type == 'MESH']: bpy.data.objects.remove(o, do_unlink=True)
    root = bpy.data.objects.new('root', None); bpy.context.collection.objects.link(root); arm.parent = root
    bpy.context.view_layer.update(); rb = rbx_char.build(arm, look, root)
    root.location = (k * 2., 0, 0); root.scale = [look.get('height', 1.)] * 3; bpy.context.view_layer.update()
    a = bpy.data.actions.get('Idle_Loop_Armature') or bpy.data.actions['Idle_Loop']
    arm.animation_data_create().action = a; bpy.context.scene.frame_set(5); bpy.context.view_layer.update(); rbx_char.arms_down(rb, .85)
    parts = [o for o in bpy.data.objects if o.type == 'MESH' and o.parent == arm]
    lo = min((o.matrix_world @ Vector(c)).z for o in parts for c in o.bound_box); hi = max((o.matrix_world @ Vector(c)).z for o in parts for c in o.bound_box)
    check(f'{cid} feet on floor', abs(lo) < .02, f'low {lo:.3f}')
    tall[cid] = hi - lo
    tors = [o for o in parts if o.name.split('_', 1)[0] == cid and 'torso' in o.name.lower()] or [o for o in parts if 'torso' in o.name.lower()]
    bh = max((o.matrix_world @ Vector(c)).z for o in tors for c in o.bound_box) - lo; unit[cid] = bh / look.get('height', 1.)  # legs+torso height (hair/hoods excluded)
    sig[cid] = (tuple(round(x, 2) for x in look['skin']), tuple(round(x, 2) for x in look['shirt']), look['hair']['style'], tuple(sorted(look.get('accessories', []))))
    for o in parts: o.name = f'{cid}_{o.name}'
    if cid == 'duk': check('duk has duck hood + beak', any('hood' in o.name.lower() for o in parts) and any('beak' in o.name.lower() for o in parts), [o.name for o in parts if 'hood' in o.name.lower() or 'beak' in o.name.lower()])
for a, b in itertools.combinations(sig, 2):
    diff = sum(sig[a][i] != sig[b][i] for i in range(4))
    check(f'{a}/{b} distinct', diff >= 3, f'{diff}/4 traits differ')
mu = sum(unit.values()) / len(unit); check('body height scales with look.height (+-5%)', all(abs(v / mu - 1) < .05 for v in unit.values()), {k: round(v, 2) for k, v in unit.items()})
check('heights vary', max(tall.values()) / min(tall.values()) > 1.1, {k: round(v, 2) for k, v in tall.items()})
print('RESULT', 'FAIL ' + ', '.join(fails) if fails else 'PASS'); sys.exit(1 if fails else 0)
