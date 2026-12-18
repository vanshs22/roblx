# Grounding / pose tests for rbx_char (no rendering). blender -b -P tests/blender/test_grounding.py
#  - feet never penetrate the floor in any clip/frame, for characters standing at different heights
#  - Idle/Walk/Sprint/Punch keep a foot within a small tolerance of the floor (no hovering)
#  - Jump keeps its air time (grounding must only push UP, never snap a jumper to the floor)
#  - two characters at different heights are grounded independently; floor is recomputed each call (no stale height)
import bpy, sys, os, json
ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), '..', '..'))
sys.path.insert(0, os.path.join(ROOT, 'renderers', 'blender'))
import rbx_char
from mathutils import Vector
fails = []
def check(name, ok, info=''):
    print(('PASS ' if ok else 'FAIL ') + name + (f'  ({info})' if info else '')); ok or fails.append(name)
cast = json.load(open(os.path.join(ROOT, 'asset_registry', 'cast_v2.json')))
bpy.ops.wm.read_factory_settings(use_empty=True)
def spawn(cid, z, x=0.):
    bpy.ops.import_scene.gltf(filepath=os.path.join(ROOT, 'assets_cache', 'ual', 'UAL1_Standard.glb'))
    new = list(bpy.context.selected_objects); arm = next(o for o in new if o.type == 'ARMATURE')
    for o in [o for o in new if o.type == 'MESH']: bpy.data.objects.remove(o, do_unlink=True)
    root = bpy.data.objects.new('root', None); bpy.context.collection.objects.link(root); root.location = (x, 0, 0); arm.parent = root  # characters are built at the origin (as render_scene does), then placed
    bpy.context.view_layer.update(); rb = rbx_char.build(arm, cast[cid]['look'], root)
    root.location.z = z; bpy.context.view_layer.update(); return arm, rb, root
def pose(arm, clip, frame):
    a = bpy.data.actions.get(clip + '_Armature') or bpy.data.actions[clip]
    arm.animation_data_create().action = a; bpy.context.scene.frame_set(int(frame)); bpy.context.view_layer.update()
def low(rb): return min((o.matrix_world @ Vector(c)).z for o, _ in rb['legs'] for c in o.bound_box)
GROUND = {'Idle_Loop': 0, 'Walk_Loop': 0, 'Sprint_Loop': 0, 'Punch_Cross': 0}
for h in (0., 1.5, -.4):  # different starting heights
    arm, rb, root = spawn('kai', h)
    for clip in ('Idle_Loop', 'Walk_Loop', 'Sprint_Loop', 'Punch_Cross', 'Jump_Start', 'Jump_Loop', 'Jump_Land', 'Roll', 'Hit_Chest', 'Dance_Loop'):
        n = int(bpy.data.actions.get(clip + '_Armature', bpy.data.actions.get(clip)).frame_range[1]); lows = []; jump_ok = True
        for f in range(1, n + 1, max(1, n // 8)):
            arm.location.z = rb['base_z']; pose(arm, clip, f); raw = low(rb)  # ungrounded
            rbx_char.arms_down(rb, .85 if clip.startswith('Idle') else 0); lows.append(low(rb) - h)
            if clip.startswith('Jump'): jump_ok = jump_ok and low(rb) >= raw - 1e-4  # grounding only pushes up, never pulls a jumper down
        lo, hi = min(lows), max(lows)
        check(f'h={h} {clip}: no ground penetration', lo > -1e-3, round(lo, 4))
        if clip.startswith('Jump'): check(f'h={h} {clip}: grounding never pulls a jumper down', jump_ok)
        if clip in GROUND: check(f'h={h} {clip}: a foot stays on the floor', hi < .12 and min(abs(v) for v in lows) < .02, f'min|{round(min(abs(v) for v in lows),3)}| max {round(hi,3)}')
    bpy.ops.object.select_all(action='SELECT'); bpy.ops.object.delete()
# two characters at different positions/heights, grounded independently, floor changes between calls
a1, r1, t1 = spawn('kai', 0., -1.); a2, r2, t2 = spawn('mia', 2., 1.)
for clip in ('Walk_Loop', 'Sprint_Loop'):
    pose(a1, clip, 5); pose(a2, clip, 9); rbx_char.arms_down(r1, 0); rbx_char.arms_down(r2, 0)
    check(f'two chars {clip}: both grounded to own floor', abs(low(r1) - 0) < .12 and abs(low(r2) - 2) < .12 and low(r1) > -1e-3 and low(r2) > 2 - 1e-3, (round(low(r1), 3), round(low(r2), 3)))
t2.location.z = 5.; bpy.context.view_layer.update(); pose(a2, 'Idle_Loop', 3); rbx_char.arms_down(r2, .85)
check('floor recomputed after the root moved (no stale height)', abs(low(r2) - 5.) < .02, round(low(r2), 3))
t2.location.z = -1.; bpy.context.view_layer.update(); rbx_char.arms_down(r2, .85)
check('floor recomputed after moving down', abs(low(r2) + 1.) < .02, round(low(r2), 3))
print('RESULT', 'PASS' if not fails else 'FAIL', len(fails), 'failures'); sys.exit(1 if fails else 0)
