"""Fit per-clip metadata on the re-proportioned R6 rig (Blender):  blender -b -P tools/measure_clip_meta.py [-- out.json]
For each locomotion clip: frame count, cycle length, the cycle fraction at which the left foot is lowest (phase alignment between gaits), and the STANCE SPEED =
the ground speed at which the planted foot is stationary in world space. It is FITTED, not derived: the root is moved at candidate speeds while the clip plays at its
authored 30 fps, the world velocity of the planted (lowest) foot is measured, and the speed that minimises it wins (coarse grid, then fine grid).
The same simulation is the acceptance test (tests/blender/test_motion_footplant.py)."""
import bpy, sys, os, json, math
ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), '..')); sys.path.insert(0, os.path.join(ROOT, 'renderers/blender'))
import rbx_char, rbx_motion as M
from mathutils import Vector, Quaternion
out = sys.argv[sys.argv.index('--') + 1] if '--' in sys.argv else os.path.join(ROOT, 'renderers/blender/clip_meta.json')
bpy.ops.wm.read_factory_settings(use_empty=True); bpy.ops.import_scene.gltf(filepath=os.path.join(ROOT, 'assets_cache/ual/UAL1_Standard.glb'))
arm = next(o for o in bpy.data.objects if o.type == 'ARMATURE'); rbx_char.reproportion(arm); M.build_tables([b.name for b in arm.data.bones]); M.calibrate(arm); P = [arm.pose.bones[b] for b in M.BONES]
def pose(name, frame):
    loc, quat = M.blend([(name, frame, 1.)])
    for i, pb in enumerate(P): pb.location = Vector(loc[i].tolist()); pb.rotation_quaternion = Quaternion(quat[i].tolist())
def contact_slide(name, q, fps=24, secs=2.4):
    """Playback at rate r moves the root at v = r * q (q = candidate stance speed). Returns the world speed of a foot that is in CONTACT (within 4 cm of its lowest height),
    as a share of ground speed. Run clips are ~60 % airborne, so contact frames only (an airborne foot is supposed to move)."""
    m = M.TABLE[name]; n = m[2]; cyc = n / 30.; ph = 0.; rows = []; v = q   # rate 1.0
    for i in range(int(secs * fps)):
        arm.location.y = -v * i / fps; pose(name, n * ph); bpy.context.view_layer.update(); Mw = arm.matrix_world; rows.append([Mw @ arm.pose.bones[b].head for b in ('foot_l', 'foot_r')]); ph = (ph + 1. / fps / cyc) % 1.
    zmin = [min(r[k].z for r in rows) for k in (0, 1)]; tot = 0.; c = 0
    for i in range(1, len(rows)):
        for k in (0, 1):
            if rows[i][k].z < zmin[k] + .04 and rows[i - 1][k].z < zmin[k] + .04: tot += abs(rows[i][k].y - rows[i - 1][k].y); c += 1
    return (tot / max(1, c)) * fps / v if c >= 6 else 9.
meta = {}; fit = {}
for name in ('Walk_Loop', 'Jog_Fwd_Loop', 'Sprint_Loop', 'Idle_Loop', 'Idle_Talking_Loop', 'Sitting_Idle_Loop', 'Sitting_Talking_Loop'):
    n = M.TABLE[name][2]; P0 = [(M.sample(name, k)) for k in range(n)]
    arm.location = (0, 0, 0); zl = []
    for k in range(n):
        pose(name, k); bpy.context.view_layer.update(); zl.append((arm.matrix_world @ arm.pose.bones['foot_l'].head).z)
    lo = min(range(n), key=lambda i: zl[i]); st = 0.
    if 'Idle' not in name and 'Sitting' not in name:
        best = min(((contact_slide(name, q), q) for q in [.4 + .2 * k for k in range(40)]), key=lambda t: t[0]); c = best[1]
        best = min(((contact_slide(name, q), q) for q in [max(.2, c - .2 + .04 * k) for k in range(11)]), key=lambda t: t[0]); st = best[1]; fit[name] = round(best[0], 3)
    meta[name] = dict(frames=n, fps=30, cycle_s=round(n / 30, 4), left_plant_phase=round(lo / n, 4), stance_speed=round(st, 3), residual_contact_slide=fit.get(name, 0.))
    print('FIT', name, meta[name])
arm.location = (0, 0, 0); json.dump(meta, open(out, 'w'), indent=1); print('CLIP_META_DONE')
