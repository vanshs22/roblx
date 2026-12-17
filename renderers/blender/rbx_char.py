# Roblox-cinematic character v2 for Blender 4.2 (headless).
# Proportions measured from the reference videos (docs/character_reference_comparison.md):
#   torso 2u wide x 2u tall x 1u deep, arms/legs 1u x 1u section, head ~1.2u rounded block, u = 0.25 m.
# The 65-bone UE skeleton (Quaternius UAL clips) is re-proportioned in edit mode (shorter legs, arms moved to the
# torso edge). Bone directions are kept, so the clips' local rotations play unchanged (retarget by rotation).
# Face is modelled (eyes, highlights, lids, brows, mouth shapes), not a decal; expressions switch per frame.
import bpy, bmesh, math
from mathutils import Vector, Matrix

U = .25
KL, KA = .55, .8            # leg and arm length factors vs the mannequin
HIP = .93                   # mannequin hip height
LEG = ('thigh', 'calf', 'foot', 'ball')
ARM = ('upperarm', 'lowerarm', 'hand', 'thumb', 'index', 'middle', 'ring', 'pinky')
DZ = HIP * (1 - KL)         # everything above the hips drops by this

def _map(name, p):
    x, y, z = p
    n = name.lower()
    if n == 'root': return Vector(p)
    if n.startswith(LEG): return Vector((x * 1.4, y, z * KL))
    if n.startswith(ARM) and abs(x) >= .185:
        s = 1 if x > 0 else -1
        return Vector((s * (.375 + (abs(x) - .19) * KA), y, z - DZ - .06))
    return Vector((x, y, z - DZ))

def reproportion(arm):
    bpy.context.view_layer.objects.active = arm; bpy.ops.object.mode_set(mode='EDIT')
    eb = arm.data.edit_bones
    for b in eb:
        if b.name.lower().startswith(('upperarm', 'thigh')): b.use_connect = False
    new = {b.name: (_map(b.name, b.head), _map(b.name, b.tail)) for b in eb}
    for b in eb:
        b.head, b.tail = new[b.name]
    bpy.ops.object.mode_set(mode='OBJECT')

# ---------- materials
def mat(name, rgb, rough=.45, coat=.15, sheen=0.0, emit=0.0):
    m = bpy.data.materials.new(name); m.use_nodes = True; b = m.node_tree.nodes['Principled BSDF']
    b.inputs['Base Color'].default_value = (*rgb, 1); b.inputs['Roughness'].default_value = rough
    b.inputs['Coat Weight'].default_value = coat; b.inputs['Sheen Weight'].default_value = sheen
    if emit: b.inputs['Emission Color'].default_value = (*rgb, 1); b.inputs['Emission Strength'].default_value = emit
    return m

def _parent(o, arm, bone):
    L = arm.data.bones[bone].length
    o.parent = arm; o.parent_type = 'BONE'; o.parent_bone = bone
    o.matrix_parent_inverse = (arm.matrix_world @ arm.data.bones[bone].matrix_local @ Matrix.Translation((0, L, 0))).inverted()

def _finish(o, m, bevel, seg=4, smooth=True):
    if bevel:
        bv = o.modifiers.new('bv', 'BEVEL'); bv.width = bevel; bv.segments = seg; bv.limit_method = 'ANGLE'; bv.harden_normals = False
    if m: o.data.materials.append(m)
    if smooth: o.data.shade_smooth() if hasattr(o.data, 'shade_smooth') else None
    return o

def box(name, center, size, m, bevel=.02, rot=None):
    bpy.ops.mesh.primitive_cube_add(size=1); o = bpy.context.object; o.name = name
    o.scale = size; o.location = center
    if rot: o.rotation_euler = rot
    bpy.ops.object.transform_apply(location=False, rotation=False, scale=True)
    return _finish(o, m, bevel)

def seg_box(name, a, b, wx, wy, m, ext0=0., ext1=0., bevel=.03):
    a, b = Vector(a), Vector(b); d = (b - a).normalized(); a = a - d * ext0; b = b + d * ext1
    o = box(name, (a + b) / 2, (wx, wy, (b - a).length), m, bevel)
    o.rotation_euler = d.to_track_quat('Z', 'Y').to_euler(); return o

def curve_tube(name, pts, radii, m, bevel_res=3):
    cu = bpy.data.curves.new(name, 'CURVE'); cu.dimensions = '3D'; cu.bevel_depth = 1; cu.bevel_resolution = bevel_res; cu.use_fill_caps = True
    sp = cu.splines.new('POLY'); sp.points.add(len(pts) - 1)
    for p, q, r in zip(sp.points, pts, radii): p.co = (*q, 1); p.radius = r
    sp.use_smooth = True
    o = bpy.data.objects.new(name, cu); bpy.context.collection.objects.link(o); cu.materials.append(m); return o

def to_mesh(o):
    bpy.ops.object.select_all(action='DESELECT'); o.select_set(True); bpy.context.view_layer.objects.active = o
    bpy.ops.object.convert(target='MESH'); return bpy.context.object

# ---------- hair: a cap that follows the head block + tapered clump tubes (silhouette from front, side and back)
def hair(style, hc, hw, hh, hd, m, rng):
    objs = []
    top = hc.z + hh / 2
    # front cap stops above the brows; a back slab covers the rear half lower down
    objs.append(box('hair_cap', hc + Vector((0, .006, hh * .42)), (hw + .03, hd + .03, hh * .3), m, bevel=.06))
    objs.append(box('hair_back', hc + Vector((0, hd * .3, hh * .05)), (hw + .028, hd * .45, hh * .95), m, bevel=.06))
    def clump(root, tip, r0, bend=(0, 0, 0)):
        root, tip = Vector(root), Vector(tip); mid = (root + tip) / 2 + Vector(bend)
        objs.append(curve_tube('clump', [root, mid, tip], [r0, r0 * .7, r0 * .08], m))
    F = -hd / 2  # face side is -Y
    if style in ('swept', 'side_part', 'short', 'messy', 'spiky', 'long', 'ponytail', 'bangs'):
        # crown clumps radiating from a part line
        part = .3 * hw if style in ('swept', 'side_part') else 0
        for i in range(9):
            a = -math.pi * .9 + i * math.pi * .225
            root = hc + Vector((part * .5, .02, hh * .5 + .02))
            tip = hc + Vector((math.cos(a) * hw * .5, math.sin(a) * hd * .5 + .03, hh * .22))
            clump(root, tip, .055, (0, 0, .05))
        # fringe: clumps over the forehead, swept to one side
        n = 6 if style != 'short' else 4
        for i in range(n):
            x = -hw * .45 + i * hw * .9 / (n - 1)
            sw = .07 if style in ('swept', 'side_part', 'bangs', 'messy') else 0
            clump(hc + Vector((x * .6, F + .05, hh * .5 + .015)), hc + Vector((max(-hw * .42, min(hw * .42, x + sw)), F - .022, hh * (.18 if style == 'bangs' else .3) - rng() * .03)), .04, (0, -.03, .02))
        # sides and back
        for sd in (-1, 1):
            for j in range(3):
                clump(hc + Vector((sd * hw * .38, -.05 + j * .07, hh * .4)), hc + Vector((sd * (hw / 2 + .015), -.06 + j * .08, hh * (.0 if style != 'long' else -.55))), .045)
        for j in range(5):
            x = -hw * .4 + j * hw * .2
            clump(hc + Vector((x, hd * .3, hh * .45)), hc + Vector((x * 1.05, hd / 2 + .025, hh * (-.05 if style not in ('long', 'ponytail') else -.7))), .05, (0, .04, 0))
    if style == 'spiky':
        for i in range(8):
            a = i / 8 * 2 * math.pi + rng() * .4
            clump(hc + Vector((math.cos(a) * hw * .2, math.sin(a) * hd * .2 + .03, hh * .5)), hc + Vector((math.cos(a) * hw * .62, math.sin(a) * hd * .55 + .1, hh * .5 + .05 + rng() * .08)), .055, (0, .03, .03))
    if style == 'messy':
        for i in range(8):
            a = rng() * 2 * math.pi
            clump(hc + Vector((math.cos(a) * hw * .3, math.sin(a) * hd * .3, hh * .52)), hc + Vector((math.cos(a) * hw * .6, math.sin(a) * hd * .6, hh * .45 + rng() * .08)), .045)
    if style == 'ponytail':
        clump(hc + Vector((0, hd / 2, hh * .3)), hc + Vector((0, hd / 2 + .12, -hh * .9)), .07, (0, .08, .05))
        objs.append(box('tie', hc + Vector((0, hd / 2 + .025, hh * .25)), (.06, .04, .04), mat('tie', (.85, .15, .2)), .015))
    if style == 'curly':
        for i in range(40):
            a, b = rng() * 2 * math.pi, rng() * .9
            p = hc + Vector((math.cos(a) * hw * .55 * (1 - b * .3), math.sin(a) * hd * .55 * (1 - b * .3), hh * (.15 + b * .45)))
            if p.y < hc.y - hd * .35 and p.z < hc.z + hh * .32: continue
            bpy.ops.mesh.primitive_uv_sphere_add(radius=.045 + rng() * .02, location=p, segments=12, ring_count=8); s = bpy.context.object; _finish(s, m, 0); objs.append(s)
    if style == 'bun':
        bpy.ops.mesh.primitive_uv_sphere_add(radius=.08, location=hc + Vector((0, .05, hh * .62)), segments=16, ring_count=10); objs.append(_finish(bpy.context.object, m, 0))
    out = []
    for o in objs:
        if o.type == 'CURVE': o = to_mesh(o)
        o.data.shade_smooth() if hasattr(o.data, 'shade_smooth') else None
        out.append(o)
    return out

# ---------- face: modelled features on the -Y face of the head block
EXPR = {  # brow tilt (deg, + = inner end down = angry), brow lift (m), eye open (0..1), mouth shape
    'neutral': (0, 0, 1, 'line'), 'happy': (-8, .006, .75, 'smile'), 'smile': (-5, .004, 1, 'smile'),
    'sad': (-18, .0, .8, 'frown'), 'angry': (22, -.006, .85, 'frown_flat'), 'determined': (14, -.004, .9, 'line'),
    'shocked': (-6, .018, 1.25, 'O'), 'oh': (-6, .014, 1.15, 'O'), 'scared': (-20, .012, 1.2, 'open'),
    'worried': (-20, .006, 1, 'wavy'), 'laugh': (-10, .01, .25, 'grin'), 'cry': (-22, .0, .55, 'open'),
    'scream': (-15, .016, 1.25, 'open'), 'smirk': (5, 0, .9, 'smirk'), 'talk': (0, .004, 1, 'talk'),
}

def face(arm, hc, hw, hh, hd, look):
    F = hc.y - hd / 2 - .002
    ink = mat('ink', (.02, .02, .025), .3, .3); white = mat('eyewhite', (1, 1, 1), .25, .4, emit=.0)
    lid = mat('lid', look['skin'], .45); mouth_dark = mat('mouthdark', (.25, .03, .04), .5); teeth = mat('teeth', (.97, .97, .95), .3)
    iris = look.get('eyes', 'dot'); ex = hw * .2; ey = hc.z + hh * .05
    parts = {'pupils': [], 'eyes': [], 'lids': [], 'brows': [], 'mouths': {}, 'hl': [], 'tears': []}
    for sd in (-1, 1):
        if iris == 'anime':
            bpy.ops.mesh.primitive_uv_sphere_add(radius=1, segments=20, ring_count=12); e = bpy.context.object; e.scale = (.03, .012, .042)
            e.location = (hc.x + sd * ex, F, ey); _finish(e, mat('iris', look.get('iris', (.65, .42, .1)), .2, .5), 0)
            bpy.ops.mesh.primitive_uv_sphere_add(radius=1, segments=16, ring_count=10); pu = bpy.context.object; pu.scale = (.016, .008, .024)
            pu.location = (hc.x + sd * ex, F - .005, ey - .004); _finish(pu, ink, 0); parts['pupils'].append(pu)
        else:
            bpy.ops.mesh.primitive_uv_sphere_add(radius=1, segments=20, ring_count=12); e = bpy.context.object; e.scale = (.021, .01, .03)
            e.location = (hc.x + sd * ex, F, ey); _finish(e, ink, 0)
        parts['eyes'].append(e)
        bpy.ops.mesh.primitive_uv_sphere_add(radius=1, segments=12, ring_count=8); h = bpy.context.object; h.scale = (.007, .004, .008)
        h.location = (hc.x + sd * ex - .007, F - .011, ey + .013); _finish(h, white, 0); parts['hl'].append(h)
        # upper lid: skin coloured block that slides down to close the eye (blink / squint)
        l = box('lid', (hc.x + sd * ex, F - .003, ey + .055), (.06, .012, .05), lid, .004); parts['lids'].append(l)
        b = box('brow', (hc.x + sd * ex, F - .009, ey + .062), (.052, .01, .011), ink, .004); parts['brows'].append(b)
        t = box('tear', (hc.x + sd * ex, F - .006, ey - .05), (.012, .008, .05), mat('tearm', (.4, .75, 1), .1, .5), .005); parts['tears'].append(t)
    my = hc.z - hh * .2
    def arc(name, depth, width=.07, r=.006, m=ink, y=my):
        pts = [Vector((hc.x + (i / 6 - .5) * width, F - .002, y + depth * (1 - ((i / 6 - .5) * 2) ** 2))) for i in range(7)]
        return to_mesh(curve_tube(name, pts, [r] * 7, m))
    M = parts['mouths']
    M['line'] = arc('m_line', 0, .055)
    M['smile'] = arc('m_smile', -.016)
    M['frown'] = arc('m_frown', .014)
    M['frown_flat'] = arc('m_frownf', .006, .06)
    M['smirk'] = to_mesh(curve_tube('m_smirk', [Vector((hc.x - .03, F - .002, my)), Vector((hc.x + .01, F - .002, my - .004)), Vector((hc.x + .035, F - .002, my + .012))], [.006] * 3, ink))
    M['wavy'] = to_mesh(curve_tube('m_wavy', [Vector((hc.x + (i / 6 - .5) * .07, F - .002, my + .006 * math.sin(i * 1.6))) for i in range(7)], [.005] * 7, ink))
    def oval(name, w, h, m, y=my):
        bpy.ops.mesh.primitive_uv_sphere_add(radius=1, segments=20, ring_count=10); o = bpy.context.object; o.scale = (w, .008, h); o.location = (hc.x, F, y); return _finish(o, m, 0)
    M['O'] = oval('m_O', .016, .022, mouth_dark)
    M['open'] = oval('m_open', .034, .022, mouth_dark)
    M['talk'] = oval('m_talk', .026, .014, mouth_dark)
    g = oval('m_grin', .04, .022, mouth_dark); tb = box('m_teeth', (hc.x, F - .006, my + .01), (.06, .006, .012), teeth, .003); M['grin'] = g; M['grin_teeth'] = tb
    allp = parts['eyes'] + parts['pupils'] + parts['hl'] + parts['lids'] + parts['brows'] + parts['tears'] + list(M.values())
    for o in allp: _parent(o, arm, 'Head')
    rest = {o.name: (o.location.copy(), o.rotation_euler.copy(), o.scale.copy()) for o in allp}
    return parts, rest, allp

def build(arm, look, root):
    reproportion(arm)
    arm.data.pose_position = 'REST'; bpy.context.view_layer.update()
    W = lambda bn, end='head': arm.matrix_world @ getattr(arm.data.bones[bn], end + '_local')
    skin = mat('skin', look['skin'], .42, .12); top = mat('top', look['shirt'], .7, 0, .2); bot = mat('bottom', look['pants'], .72, 0, .15)
    shoe = mat('shoes', look['shoes'], .4, .3); acc = mat('accent', look.get('accent', (.95, .95, .95)), .5)
    style = look.get('top', 'tshirt'); parts = []
    def P(o, bone): _parent(o, arm, bone); parts.append(o); return o
    pz = W('pelvis').z
    tz0, tz1 = pz - .02, W('neck_01').z - .01
    # torso: 2u x 2u x 1u, split at the waist so hips can twist; tucked seam hidden by a belt
    P(box('torso_low', (0, 0, (tz0 + pz + .17) / 2), (2 * U, U * 1.02, pz + .17 - tz0), top if style != 'tshirt_tucked' else bot, .03), 'pelvis')
    P(box('torso_up', (0, 0, (pz + .15 + tz1) / 2), (2 * U, U, tz1 - pz - .15), top, .035), 'spine_03')
    P(box('belt', (0, 0, tz0 + .02), (2 * U + .006, U + .008, .045), bot, .01), 'pelvis')
    if style in ('hoodie', 'jacket', 'duck_hoodie'):
        P(box('collar', (0, .01, tz1 - .01), (U * 1.3, U * .9, .05), acc if style == 'jacket' else top, .02), 'spine_03')
        P(box('zip', (0, -U / 2 - .004, (pz + tz1) / 2), (.012, .006, tz1 - pz - .05), acc, .002), 'spine_03')
        if style != 'jacket':
            hood = box('hood', (0, U * .45, tz1 - .01), (U * 1.5, U * .45, .1), top, .045); P(hood, 'spine_03')
            for sd in (-1, 1): P(box('string', (sd * .04, -U / 2 - .006, tz1 - .07), (.008, .006, .09), acc, .002), 'spine_03')
        if style == 'jacket':
            for sd in (-1, 1): P(box('lapel', (sd * .045, -U / 2 - .003, tz1 - .07), (.028, .007, .11), acc, .004, (0, sd * .35, 0)), 'spine_03')
    if style.startswith('tshirt'):
        P(box('neck_trim', (0, 0, tz1 + .004), (U * .62, U * .62, .018), acc, .006), 'spine_03')
    for s in 'lr':
        ua, la, hd_, ht = W('upperarm_' + s), W('lowerarm_' + s), W('hand_' + s), W('hand_' + s, 'tail')
        sleeve_long = style not in ('tshirt', 'tshirt_tucked', 'tank')
        P(seg_box('uarm_' + s, ua, la, U * .98, U * .98, top, ext0=.12, ext1=.01), 'upperarm_' + s)
        P(seg_box('larm_' + s, la, hd_, U * .94, U * .94, top if sleeve_long else skin, ext0=.02, ext1=.0), 'lowerarm_' + s)
        if style.startswith('tshirt'): P(seg_box('cuff_' + s, la + (la - ua).normalized() * -.06, la, U, U, acc, bevel=.01), 'upperarm_' + s)
        else: P(seg_box('cuff_' + s, hd_ - (hd_ - la).normalized() * .035, hd_, U * .98, U * .98, acc, bevel=.01), 'lowerarm_' + s)
        P(seg_box('hand_' + s, hd_, hd_ + (ht - hd_).normalized() * .13, U * .86, U * .8, skin, bevel=.035), 'hand_' + s)
        t0, t1, f0, f1 = W('thigh_' + s), W('calf_' + s), W('foot_' + s), W('ball_' + s, 'tail')
        P(seg_box('thigh_' + s, t0, t1, U * .98, U * .98, skin if look.get('bottom') == 'skirt' else bot, ext0=.05, ext1=.01), 'thigh_' + s)
        bare = look.get('bottom') in ('shorts', 'skirt')
        P(seg_box('calf_' + s, t1, f0, U * .94, U * .94, skin if bare else bot, ext0=.01), 'calf_' + s)
        P(box('shoe_' + s, (f0.x, f0.y - .03, .045), (U * .98, U * 1.25, .09), shoe, .025), 'foot_' + s)
        P(box('sole_' + s, (f0.x, f0.y - .03, .01), (U, U * 1.28, .02), acc, .006), 'foot_' + s)
    if look.get('bottom') == 'skirt':
        sk = box('skirt', (0, 0, tz0 - .06), (2 * U + .05, U + .06, .16), bot, .02); P(sk, 'pelvis')
        for v in sk.data.vertices:
            if v.co.z < 0: v.co.x *= 1.15; v.co.y *= 1.2
    # head: rounded block ~1.2u, not a cube: generous bevel, slightly deeper than tall
    hw, hh, hd = U * 1.2, U * 1.15, U * 1.15
    hc = Vector((0, 0, tz1 + .02 + hh / 2))
    h = box('head', hc, (hw, hd, hh), skin, .085); h.modifiers['bv'].segments = 8; P(h, 'Head')
    P(seg_box('neck', Vector((0, 0, tz1 - .03)), Vector((0, 0, hc.z - hh / 2 + .02)), .11, .11, skin, bevel=.02), 'neck_01')
    seed = [look.get('seed', 7)]
    def rng():
        seed[0] = (seed[0] * 1103515245 + 12345) % 2 ** 31; return seed[0] / 2 ** 31
    hm = mat('hair', look['hair']['color'], .38, .35, .3)
    for o in hair(look['hair']['style'], hc, hw, hh, hd, hm, rng): P(o, 'Head')
    for a in look.get('accessories', []):
        if a == 'glasses':
            gm = mat('frame', (.05, .05, .06), .3, .5)
            for sd in (-1, 1): P(to_mesh(curve_tube('lens', [Vector((sd * hw * .2 + .036 * math.cos(t / 16 * 2 * math.pi), hc.y - hd / 2 - .012, hc.z + hh * .05 + .028 * math.sin(t / 16 * 2 * math.pi))) for t in range(17)], [.0065] * 17, gm)), 'Head')
            P(box('bridge', (0, hc.y - hd / 2 - .012, hc.z + hh * .05 + .01), (hw * .4 - .064, .008, .008), gm, .003), 'Head')
        if a == 'cap':
            cm = mat('capm', look.get('cap_color', (.1, .2, .7)), .6)
            P(box('cap', hc + Vector((0, .01, hh * .5 + .02)), (hw + .04, hd + .04, .09), cm, .04), 'Head')
            P(box('brim', hc + Vector((0, -hd / 2 - .06, hh * .45)), (hw * .9, .14, .02), cm, .01), 'Head')
        if a == 'headphones':
            pm = mat('phones', (.08, .08, .1), .35, .4)
            for sd in (-1, 1): P(box('cup', hc + Vector((sd * (hw / 2 + .02), .0, .0)), (.04, .08, .09), pm, .02), 'Head')
            P(to_mesh(curve_tube('band', [hc + Vector((math.cos(t / 8 * math.pi) * (hw / 2 + .03), 0, .04 + math.sin(t / 8 * math.pi) * (hh / 2 + .05))) for t in range(9)], [.012] * 9, pm)), 'Head')
        if a == 'backpack':
            bm = mat('bag', look.get('bag_color', (.15, .35, .2)), .7)
            P(box('bag', (0, U / 2 + .07, (pz + tz1) / 2), (2 * U * .75, .13, (tz1 - pz) * .85), bm, .04), 'spine_03')
    fparts, frest, fobjs = face(arm, hc, hw, hh, hd, look)
    parts += fobjs
    arm.data.pose_position = 'POSE'
    for o in parts: o.parent is None and None
    return dict(parts=parts, face=fparts, rest=frest, look=look, hc=hc)

def set_face(rb, emotion, lf, talk=False, blink_seed=0, look_dir=(0, 0)):
    """Deterministic per-frame facial pose: expression + talking mouth + blinking + eye direction."""
    if emotion not in EXPR: raise SystemExit(f'ERROR expression {emotion} unknown')
    tilt, lift, open_, mouth = EXPR[emotion]
    F, R = rb['face'], rb['rest']
    blink = ((lf + blink_seed * 17) % 84) < 3            # 3-frame blink every 3.5 s
    if talk: mouth = ('talk', 'open', 'line', 'talk')[(lf // 3) % 4] if emotion not in ('happy', 'smile', 'laugh') else ('smile', 'talk', 'grin', 'talk')[(lf // 3) % 4]
    o_ = 0.05 if blink else open_
    for i, (e, h, l, b) in enumerate(zip(F['eyes'], F['hl'], F['lids'], F['brows'])):
        sd = -1 if i == 0 else 1
        loc, rot, sc = R[e.name]; e.scale = (sc.x, sc.y, sc.z * min(1.25, max(.05, o_))); e.location = loc + Vector((look_dir[0] * .008, 0, look_dir[1] * .006))
        hl, hr_, hs = R[h.name]; h.location = hl + Vector((look_dir[0] * .008, 0, look_dir[1] * .006)); h.hide_render = blink or o_ < .3
        l.hide_render = True; ll, lr_, ls = R[l.name]; l.location = ll + Vector((0, 0, -.03 * (1 - min(1, o_)) - (0 if o_ <= 1 else -.01)))
        bl, br, bs = R[b.name]; b.location = bl + Vector((0, 0, lift)); b.rotation_euler = (0, -sd * math.radians(tilt), 0)
    for i, pu in enumerate(F['pupils']):
        loc, rot, sc = R[pu.name]; pu.scale = (sc.x, sc.y, sc.z * min(1.25, max(.05, o_))); pu.location = loc + Vector((look_dir[0] * .01, 0, look_dir[1] * .008))
    for t in F['tears']: t.hide_render = emotion != 'cry'
    for k, o in F['mouths'].items():
        o.hide_render = not (k == mouth or (k == 'grin_teeth' and mouth == 'grin'))
