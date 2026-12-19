# blender -b -P tests/blender/test_motion_footplant.py    -- measures foot sliding of the planted foot in WORLD space on the real re-proportioned rig
# new pipeline: clip rate = ground speed / stance speed.   old pipeline (render_scene.py): one clip frame per rendered frame at 12 fps against 30 fps clips (rate 0.4) while the root moved at the director's speed.
import bpy, sys, os, math, json
ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), '..', '..')); sys.path.insert(0, os.path.join(ROOT, 'renderers/blender'))
import rbx_char, rbx_motion as M
META = json.load(open(os.path.join(ROOT, 'renderers/blender/clip_meta.json')))
bpy.ops.wm.read_factory_settings(use_empty=True); bpy.ops.import_scene.gltf(filepath=os.path.join(ROOT, 'assets_cache/ual/UAL1_Standard.glb'))
arm = next(o for o in bpy.data.objects if o.type == 'ARMATURE'); rbx_char.reproportion(arm); M.build_tables([b.name for b in arm.data.bones]); M.calibrate(arm); sc = bpy.context.scene
P = [arm.pose.bones[b] for b in M.BONES]; fails = []
def pose(name, frame):
    loc, quat = M.blend([(name, frame, 1.)])
    from mathutils import Vector, Quaternion
    for i, pb in enumerate(P): pb.location = Vector(loc[i].tolist()); pb.rotation_quaternion = Quaternion(quat[i].tolist())
def slide(name, ground_speed, rate, fps=24, secs=2.4):
    """world speed of a foot that is in CONTACT (within 4 cm of its lowest point) as a share of ground speed. Run clips are ~60 % airborne: airborne feet are supposed to move."""
    m = META[name]; ph = 0.; rows = []
    for i in range(int(secs * fps)):
        arm.location.y = -ground_speed * i / fps; pose(name, m['frames'] * ph); bpy.context.view_layer.update(); Mw = arm.matrix_world; rows.append([Mw @ arm.pose.bones[b].head for b in ('foot_l', 'foot_r')]); ph = (ph + rate / fps / m['cycle_s']) % 1.
    zmin = [min(r[k].z for r in rows) for k in (0, 1)]; tot = 0.; c = 0
    for i in range(1, len(rows)):
        for k in (0, 1):
            if rows[i][k].z < zmin[k] + .04 and rows[i - 1][k].z < zmin[k] + .04: tot += abs(rows[i][k].y - rows[i - 1][k].y); c += 1
    return (tot / max(1, c)) * fps / ground_speed
def check(name, ok, info=''):
    print('PASS' if ok else 'FAIL', name, info)
    if not ok: fails.append(name)
OLD = dict(Walk_Loop=(.95, .4), Jog_Fwd_Loop=(2.0, .4), Sprint_Loop=(2.9, .4))   # the old pipeline: rate 0.4 (12 fps against 30 fps clips) at the director's speeds
for clip, v in (('Walk_Loop', .95), ('Jog_Fwd_Loop', 3.0), ('Sprint_Loop', 4.4)):
    m = META[clip]; good = slide(clip, v, v / m['stance_speed']); old = slide(clip, OLD[clip][0], OLD[clip][1])
    print('SLIDE', clip, 'new', round(good, 3), 'old', round(old, 3))
    check(f'{clip}: planted foot slides < 40 % of ground speed with rate = v / stance', good < .40, good)
    check(f'{clip}: old 12 fps pipeline slides more (sprint is the weak case: its clip is mostly airborne, so the gain is modest)', old > good, (old, good))
print('RESULT', 'FAIL' if fails else 'PASS')
