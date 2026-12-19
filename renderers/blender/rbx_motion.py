"""Blender-side motion: apply one baked frame (rbx_bake) to a built character. Needs bpy.
  Clips      sample UAL actions by evaluating their fcurves ONCE into numpy tables (Blender 5.x layered-action channelbags), blend two or three clips per frame
  Layers     lean / twist / head / crouch on top of the clip pose, using bone axes calibrated from the rig (UE bones: local X = pitch, Y = twist, Z = side lean)
  Arms       the R6 arm blocks are rigid: direction = clip arm direction blended toward the procedural (pitch, spread) target by weight w; done with matrix math, no depsgraph update per limb
  Ground     feet are re-grounded from the evaluated leg blocks (lowest corner) so crouch / lean / sit never sink into the floor; jump height comes from the bake
  Face       expression blend (a -> b) + mouth openness from the voice envelope + blinking + gaze
One view_layer.update() per frame for ALL characters (apply_all), not one per limb."""
import bpy, math
import numpy as np
from mathutils import Vector, Quaternion, Matrix
import rbx_char as C

CLIPS = ['Idle_Loop', 'Idle_Talking_Loop', 'Walk_Loop', 'Jog_Fwd_Loop', 'Sprint_Loop', 'Jump_Start', 'Jump_Loop', 'Jump_Land', 'Hit_Chest', 'PickUp_Table', 'Punch_Jab',
         'Sitting_Enter', 'Sitting_Idle_Loop', 'Sitting_Talking_Loop', 'Sitting_Exit', 'Dance_Loop', 'Death01']
LOOPING = {'Idle_Loop', 'Idle_Talking_Loop', 'Walk_Loop', 'Jog_Fwd_Loop', 'Sprint_Loop', 'Jump_Loop', 'Sitting_Idle_Loop', 'Sitting_Talking_Loop', 'Dance_Loop'}
BONES = None; TABLE = {}

def _channelbag(a):
    try:
        from bpy_extras import anim_utils
        return anim_utils.action_get_channelbag_for_slot(a, a.slots[0]).fcurves
    except Exception: return a.fcurves

def build_tables(bone_names):
    """action name -> (loc[N+1,nb,3], quat[N+1,nb,4]) sampled at every integer frame. Bones without curves keep identity."""
    global BONES; BONES = list(bone_names); idx = {b: i for i, b in enumerate(BONES)}
    for name in CLIPS:
        a = bpy.data.actions.get(name + '_Armature') or bpy.data.actions.get(name)
        if a is None: raise SystemExit(f'ERROR clip {name} missing')
        f0, f1 = int(a.frame_range[0]), int(a.frame_range[1]); n = f1 - f0 + 1
        loc = np.zeros((n, len(BONES), 3), np.float32); quat = np.zeros((n, len(BONES), 4), np.float32); quat[..., 0] = 1.
        for fc in _channelbag(a):
            dp = fc.data_path
            if not dp.startswith('pose.bones["'): continue
            b = dp.split('"')[1]; prop = dp.rsplit('.', 1)[1]
            if b not in idx: continue
            if prop == 'location': tgt = loc[:, idx[b], fc.array_index]
            elif prop == 'rotation_quaternion': tgt = quat[:, idx[b], fc.array_index]
            else: continue
            for k in range(n): tgt[k] = fc.evaluate(f0 + k)
        TABLE[name] = (loc, quat, n - 1)
    return TABLE

def sample(name, frame):
    loc, quat, N = TABLE[name]
    if name in LOOPING: f = frame % N; i0 = int(f); i1 = (i0 + 1) % N if i0 + 1 >= N else i0 + 1; k = f - i0
    else: f = max(0., min(N, frame)); i0 = int(min(f, N - 1)); i1 = min(i0 + 1, N); k = f - i0
    return loc[i0] * (1 - k) + loc[i1] * k, quat[i0] * (1 - k) + quat[i1] * k

def blend(entries):
    loc = 0; quat = 0; ref = None
    for name, fr, w in entries:
        if w <= 1e-4: continue
        l, q = sample(name, fr)
        if ref is None: ref = q
        s = np.sign((q * ref).sum(axis=1, keepdims=True)); s[s == 0] = 1; loc = loc + l * w; quat = quat + q * s * w
    n = np.linalg.norm(quat, axis=1, keepdims=True); return loc, quat / np.maximum(n, 1e-6)

AXES = {}   # calibrated: name -> (bone local axis index, sign)
def calibrate(arm):
    """Find which local bone axis produces forward pitch / left twist / right-side lean in the rest pose (so the rig can be swapped without code changes)."""
    for pb in arm.pose.bones: pb.rotation_mode = 'QUATERNION'; pb.rotation_quaternion = (1, 0, 0, 0); pb.location = (0, 0, 0)
    bpy.context.view_layer.update(); M = arm.matrix_world; hb = arm.pose.bones['Head']
    def hm(): bpy.context.view_layer.update(); return (M @ hb.matrix).to_3x3()
    R0 = hm(); fwd = (M.to_3x3() @ Vector((0, -1, 0))).normalized()
    res = {}
    for ax in range(3):
        pb = arm.pose.bones['spine_02']; pb.rotation_quaternion = Matrix.Rotation(math.radians(20), 3, 'XYZ'[ax]).to_quaternion(); R1 = hm(); axis, ang = (R1 @ R0.inverted()).to_quaternion().to_axis_angle(); pb.rotation_quaternion = (1, 0, 0, 0)
        res[ax] = axis
    for ax, v in res.items():
        if abs(v.z) > .8: AXES['twist'] = (ax, 1. if v.z > 0 else -1.)    # +twist = turn left (rotation about +Z)
        elif abs(v.x) > .8: AXES['pitch'] = (ax, 1. if (v.x > 0) == (fwd.y < 0) else -1.)   # +pitch = lean forward
        elif abs(v.y) > .8: AXES['side'] = (ax, 1.)
    bpy.context.view_layer.update(); return AXES

def _rot(ax_name, deg):
    ax, sg = AXES[ax_name]; return Matrix.Rotation(math.radians(deg * sg), 3, 'XYZ'[ax]).to_quaternion()

class Rig:
    def __init__(self, cid, root, arm, rb, height): self.cid, self.root, self.arm, self.rb, self.h = cid, root, arm, rb, height; self.pb = [arm.pose.bones[b] for b in BONES]
    def pose_clip(self, clips, lean, side, twist, head, crouch, fingers=False):
        loc, quat = blend(clips)
        for i, pb in enumerate(self.pb):
            pb.location = Vector(loc[i].tolist()); pb.rotation_quaternion = Quaternion(quat[i].tolist())
        P = self.arm.pose.bones
        for b, w in (('spine_01', .3), ('spine_02', .4), ('spine_03', .3)):
            q = P[b].rotation_quaternion @ _rot('pitch', lean * w) @ _rot('twist', twist * w) @ _rot('side', side * w); P[b].rotation_quaternion = q
        for b, w in (('neck_01', .3), ('Head', .7)):
            q = P[b].rotation_quaternion @ _rot('pitch', head[0] * w) @ _rot('twist', head[1] * w) @ _rot('side', head[2] * w); P[b].rotation_quaternion = q
        if crouch > .01:
            th = math.degrees(math.acos(max(.2, 1 - crouch / .46)))
            for b in ('thigh_l', 'thigh_r'): P[b].rotation_quaternion = P[b].rotation_quaternion @ _rot('pitch', th)
            P['pelvis'].rotation_quaternion = P['pelvis'].rotation_quaternion @ _rot('pitch', th * .25)
        for o, e0 in self.rb['arms'] + self.rb['legs']: o.matrix_basis = Matrix(o['rest_basis'])

def arm_target(root_yaw_deg, pitch, spread, side, lean):
    """World direction (hanging = -Z) for arm pitch (0 down, 90 forward, 180 up) and spread (outward). Facing follows root yaw (scene yaw 0 faces +Y)."""
    r = math.radians(root_yaw_deg); fwd = Vector((-math.sin(r), math.cos(r), 0)); lat = fwd.cross(Vector((0, 0, 1))).normalized() * (1 if side == 'l' else -1)
    pr, sr = math.radians(pitch + lean * .7), math.radians(spread)
    return (fwd * math.sin(pr) + Vector((0, 0, -1)) * math.cos(pr) + lat * math.sin(sr)).normalized()

def apply_arms_and_ground(rig, yaw, armL, armR, lean, base_z):
    """Call after ONE depsgraph update covering every posed rig. Returns the world position of both hand tips."""
    tips = {}
    for o, e0 in rig.rb['arms']:
        side = o.name[4:5]; a = armL if side == 'l' else armR; M = o.matrix_world.copy(); d = (M.to_3x3() @ Vector((0, 0, 1))).normalized(); pivot = M @ Vector((0, 0, e0))
        if a[2] > .01:
            want = arm_target(yaw, a[0], a[1], side, lean); k = a[2]; dn = (d * (1 - k) + want * k).normalized() if d.dot(want) > -.98 else want
            q = d.rotation_difference(dn).to_matrix().to_4x4(); M2 = Matrix.Translation(pivot) @ q @ Matrix.Translation(-pivot) @ M; o.matrix_world = M2; M = M2
        tips[side] = M @ Vector((0, 0, e0 + .5 - .02))
    low = min((o.matrix_world @ Vector(c)).z for o, _ in rig.rb['legs'] for c in o.bound_box)
    shift = base_z - low
    return tips, shift

# ---------------- face
def _lerp(a, b, k): return a + (b - a) * k

def set_face2(rb, ea, eb, w, mouth, frame, blink_seed, gaze, talking):
    from rbx_char import EXPR
    F, R = rb['face'], rb['rest']; A = EXPR.get(ea, EXPR['neutral']); B = EXPR.get(eb, EXPR['neutral'])
    tilt, lift, open_ = (_lerp(A[i], B[i], w) for i in range(3)); base = B[3] if w >= .5 else A[3]
    X = 1.0 + .55 * (1 if eb not in ('neutral',) else 0)   # expressiveness: the references push faces much further than the neutral-tuned table
    tilt *= X; lift *= X * 1.2; open_ = 1 + (open_ - 1) * X
    shape = base
    if talking and mouth > .1:
        happy = eb in ('happy', 'smile', 'laugh', 'excited')
        shape = ('smile' if happy else 'talk') if mouth < .28 else (('grin' if happy else 'talk') if mouth < .55 else ('grin' if happy and mouth < .8 else 'open')) if mouth < .8 else ('open' if not happy else 'grin')
        if mouth > .9 and eb in ('shocked', 'scared', 'scream', 'oh', 'surprised'): shape = 'O'
    blink = ((frame + blink_seed * 17) % 84) < 3; o_ = .05 if blink else open_ * (1 - .12 * (mouth if talking else 0))
    for i, (e, h, l, b) in enumerate(zip(F['eyes'], F['hl'], F['lids'], F['brows'])):
        sd = -1 if i == 0 else 1
        loc, rot, sc = R[e.name]; e.scale = (sc.x, sc.y, sc.z * min(1.25, max(.05, o_))); e.location = loc + Vector((gaze[0] * .008, 0, gaze[1] * .006))
        hl, hr_, hs = R[h.name]; h.location = hl + Vector((gaze[0] * .008, 0, gaze[1] * .006)); h.hide_render = blink or o_ < .3 or rb['look'].get('eyes') == 'classic'
        l.hide_render = True; ll, lr_, ls = R[l.name]; l.location = ll + Vector((0, 0, -.03 * (1 - min(1, o_)) - (0 if o_ <= 1 else -.01)))
        bl, br, bs = R[b.name]; b.location = bl + Vector((0, 0, lift)); b.rotation_euler = (0, -sd * math.radians(tilt), 0)
    for h2, la in zip(F['hl2'], F['lash']):
        h2.hide_render = blink or o_ < .3 or rb['look'].get('eyes') == 'classic'; ll2 = R[la.name][0]; la.location = ll2 + Vector((0, 0, -.026 * (1 - min(1, o_)) + .006 * max(0, o_ - 1)))
    for pu in F['pupils']:
        loc, rot, sc = R[pu.name]; pu.scale = (sc.x, sc.y, sc.z * min(1.25, max(.05, o_))); pu.location = loc + Vector((gaze[0] * .01, 0, gaze[1] * .008))
    for t in F['tears']: t.hide_render = not (eb == 'cry' and w > .5)
    oval = shape in ('talk', 'open', 'O', 'grin')
    for k, o in F['mouths'].items():
        show = (k == shape or (k == 'grin_teeth' and shape == 'grin') or (oval and k == 'smile' and base in ('smile', 'smirk', 'line') and False)); o.hide_render = not show
        if show and k in ('talk', 'open', 'O', 'grin'):   # a mouth that opens from the lip line: scale with the voice envelope
            loc, rot, sc = R[o.name]; o.scale = (sc.x * (1.0 + .25 * mouth), sc.y, sc.z * (.55 + .9 * min(1., mouth))); o.location = loc + Vector((0, 0, -.004 * mouth))
    return shape
