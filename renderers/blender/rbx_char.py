# Roblox-cinematic character v2 for Blender 4.2 (headless).
# Proportions measured from the reference videos (docs/character_reference_comparison.md):
#   torso 2u wide x 2u tall x 1u deep, arms/legs 1u x 1u section, head ~1.2u rounded block, u = 0.25 m.
# The 65-bone UE skeleton (Quaternius UAL clips) is re-proportioned in edit mode (shorter legs, arms moved to the
# torso edge). Bone directions are kept, so the clips' local rotations play unchanged (retarget by rotation).
# Face is modelled (eyes, highlights, lids, brows, mouth shapes), not a decal; expressions switch per frame.
import bpy, bmesh, math, sys
import rbx_hair, rbx_cloth, rbx_acc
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
    rgb = tuple(c ** 2.2 for c in rgb)  # looks are picked in sRGB (from reference frames); Principled wants linear
    m = bpy.data.materials.new(name); m.use_nodes = True; b = m.node_tree.nodes['Principled BSDF']
    b.inputs['Base Color'].default_value = (*rgb, 1); b.inputs['Roughness'].default_value = rough
    b.inputs['Coat Weight'].default_value = coat; b.inputs['Sheen Weight'].default_value = sheen
    if emit: b.inputs['Emission Color'].default_value = (*rgb, 1); b.inputs['Emission Strength'].default_value = emit
    return m

def vary(m, socket, scale, amount):
    """Break up a flat colour: multiply the input by a noise-driven 1 +- amount (object space, so it sticks to the part)."""
    nt = m.node_tree; b = nt.nodes['Principled BSDF']; base = b.inputs[socket].default_value[:]
    tc = nt.nodes.new('ShaderNodeTexCoord'); nz = nt.nodes.new('ShaderNodeTexNoise'); nz.inputs['Scale'].default_value = scale; nz.inputs['Detail'].default_value = 3
    nt.links.new(tc.outputs['Object'], nz.inputs['Vector'])
    mr = nt.nodes.new('ShaderNodeMapRange'); mr.inputs['To Min'].default_value = 1 - amount; mr.inputs['To Max'].default_value = 1 + amount; mr.inputs['From Min'].default_value = .3; mr.inputs['From Max'].default_value = .7
    nt.links.new(nz.outputs['Fac'], mr.inputs['Value'])
    mx = nt.nodes.new('ShaderNodeMix'); mx.data_type = 'RGBA'; mx.blend_type = 'MULTIPLY'; mx.inputs['Factor'].default_value = 1
    mx.inputs['A'].default_value = base; nt.links.new(mr.outputs['Result'], mx.inputs['B']); nt.links.new(mx.outputs['Result'], b.inputs[socket])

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

def zoned_box(name, a, d, L, wx, wy, zones, bevel=.012):
    """One solid block from a along unit dir d, length L; zones = [(t_end 0..1, material)] painted along its length."""
    bm = bmesh.new(); rings = []; ts = [0] + [t for t, _ in zones]
    for t in ts:
        rings.append([bm.verts.new((x * wx / 2, y * wy / 2, t * L)) for x, y in ((-1, -1), (1, -1), (1, 1), (-1, 1))])
    for i in range(len(zones)):
        for k in range(4):
            f = bm.faces.new((rings[i][k], rings[i][(k + 1) % 4], rings[i + 1][(k + 1) % 4], rings[i + 1][k])); f.material_index = i
    bm.faces.new(list(reversed(rings[0]))).material_index = 0
    bm.faces.new(rings[-1]).material_index = len(zones) - 1
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
    me = bpy.data.meshes.new(name); bm.to_mesh(me); bm.free()
    o = bpy.data.objects.new(name, me); bpy.context.collection.objects.link(o)
    o.rotation_euler = Vector(d).to_track_quat('Z', 'Y').to_euler(); o.location = a
    for _, m in zones: o.data.materials.append(m)
    bv = o.modifiers.new('bv', 'BEVEL'); bv.width = bevel; bv.segments = 3; bv.limit_method = 'ANGLE'; bv.harden_normals = True
    o.data.shade_smooth(); return o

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
    def clump(root, tip, r0, bend=(0, 0, 0), taper=.08):
        root, tip = Vector(root), Vector(tip); mid = (root + tip) / 2 + Vector(bend)
        objs.append(curve_tube('clump', [root, mid, tip], [r0, r0 * (.7 + taper * .3), r0 * taper], m))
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
                clump(hc + Vector((sd * hw * .38, -.05 + j * .07, hh * .4)), hc + Vector((sd * (hw / 2 + .015), -.06 + j * .08, hh * (.0 if style != 'long' else -.55))), .05, taper=.6)
        for j in range(5):
            x = -hw * .4 + j * hw * .2
            clump(hc + Vector((x, hd * .3, hh * .45)), hc + Vector((x * 1.05, hd / 2 + .025, hh * (-.05 if style not in ('long', 'ponytail') else -.7))), .06, (0, .04, 0), taper=.6)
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
    'sad': (-18, .0, .8, 'frown'), 'angry': (28, -.008, .8, 'snarl'), 'determined': (16, -.004, .9, 'line'), 'confused': (-4, .006, 1, 'wavy', (.014, -.004)), 'smug': (10, .0, .6, 'smirk', (.012, -.006)),
    'shocked': (-6, .018, 1.25, 'O'), 'oh': (-6, .014, 1.15, 'O'), 'scared': (-20, .012, 1.2, 'open'),
    'worried': (-20, .006, 1, 'wavy'), 'laugh': (-10, .01, .25, 'grin'), 'cry': (-22, .0, .55, 'open'),
    'scream': (-18, .02, 1.3, 'open'), 'smirk': (5, 0, .9, 'smirk'), 'talk': (0, .004, 1, 'talk'),
}

def face(arm, hc, hw, hh, hd, look):
    F = hc.y - hd / 2 - .002
    ink = mat('ink', (.02, .02, .025), .3, .3); white = mat('eyewhite', (1, 1, 1), .25, .4, emit=.0)
    lid = mat('lid', look['skin'], .45); mouth_dark = mat('mouthdark', (.1, .01, .02), .5); teeth = mat('teeth', (.97, .97, .95), .3)
    iris = 'classic';   # reference faces: dark decal-style eyes, not coloured irises
    ex = hw * .2 * look.get('eye_gap', 1); ey = hc.z + hh * .05; es = look.get('eye_s', 1); bt = look.get('brow_t', 1); mw = look.get('mouth_w', 1)
    parts = {'hl2': [], 'lash': [], 'pupils': [], 'eyes': [], 'lids': [], 'scl': [], 'brows': [], 'mouths': {}, 'hl': [], 'tears': []}
    for sd in (-1, 1):
        if iris == 'anime':
            bpy.ops.mesh.primitive_uv_sphere_add(radius=1, segments=20, ring_count=12); e = bpy.context.object; e.scale = (.034 * es, .013, .047 * es)
            e.location = (hc.x + sd * ex, F, ey); _finish(e, mat('iris', look.get('iris', (.65, .42, .1)), .35, .08), 0)
            bpy.ops.mesh.primitive_uv_sphere_add(radius=1, segments=16, ring_count=10); pu = bpy.context.object; pu.scale = (.02, .009, .03)
            pu.location = (hc.x + sd * ex, F - .005, ey - .004); _finish(pu, ink, 0); pu.name = 'pupil'; parts['pupils'].append(pu)
        else:
            # glossy disc set into the face (domes ~2 mm), not a sphere stuck on
            bpy.ops.mesh.primitive_uv_sphere_add(radius=1, segments=24, ring_count=12); e = bpy.context.object; e.scale = (.024 * es, .006, .038 * es)
            e.location = (hc.x + sd * ex, F, ey); _finish(e, mat('eyeink', (.025, .02, .028), .1, .8), 0)
        e.name = 'eye'; parts['eyes'].append(e)
        bpy.ops.mesh.primitive_uv_sphere_add(radius=1, segments=20, ring_count=10); sl = bpy.context.object; sl.scale = (.036 * es, .004, .05 * es); sl.location = (hc.x + sd * ex, F + .0015, ey); _finish(sl, white, 0); sl.name = 'scl'; parts['scl'].append(sl)
        bpy.ops.mesh.primitive_uv_sphere_add(radius=1, segments=12, ring_count=8); h = bpy.context.object; h.scale = (.007, .004, .008)
        h.scale = (.011, .003, .013); h.location = (hc.x + sd * ex - .01, F - .0062, ey + .017); _finish(h, white, 0); h.name = 'eyehl'; parts['hl'].append(h)
        bpy.ops.mesh.primitive_uv_sphere_add(radius=1, segments=12, ring_count=8); h2 = bpy.context.object; h2.scale = (.003, .002, .003)
        h2.location = (hc.x + sd * ex + .011, F - .0062, ey - .017); _finish(h2, white, 0); h2.name = 'eyehl'; parts['hl2'].append(h2)
        # upper lid / lash line: follows the eye's top edge, thicker at the outer corner; drops with blinks
        xo = hc.x + sd * ex
        la = to_mesh(curve_tube('lash', [Vector((xo - sd * .02, F - .0042, ey + .018)), Vector((xo, F - .0042, ey + .031)), Vector((xo + sd * .024, F - .0042, ey + .026))], [.0025, .0035, .0045], ink))
        bpy.context.view_layer.objects.active = la; la.select_set(True); bpy.ops.object.origin_set(type='ORIGIN_GEOMETRY'); parts['lash'].append(la)
        # upper lid: skin coloured block that slides down to close the eye (blink / squint)
        l = box('lid', (hc.x + sd * ex, F - .003, ey + .055), (.06, .012, .05), lid, .004); parts['lids'].append(l)
        # brow: tapered, arched stroke (thick inner end, thin outer tail)
        b = to_mesh(curve_tube('brow', [Vector((xo - sd * .034, F - .004, ey + .056)), Vector((xo, F - .004, ey + .066)), Vector((xo + sd * .038, F - .004, ey + .058))], [.0125 * bt, .0095 * bt, .0045 * bt], ink))
        bpy.ops.object.select_all(action='DESELECT'); bpy.context.view_layer.objects.active = b; b.select_set(True); bpy.ops.object.origin_set(type='ORIGIN_GEOMETRY'); parts['brows'].append(b)
        t = box('tear', (hc.x + sd * ex, F - .003, ey - .05), (.012, .008, .05), mat('tearm', (.4, .75, 1), .1, .5), .005); parts['tears'].append(t)
    my = hc.z - hh * .2
    def arc(name, depth, width=.07, r=.0095, m=ink, y=my):
        width *= mw
        pts = [Vector((hc.x + (i / 6 - .5) * width, F - .002, y + depth * (1 - ((i / 6 - .5) * 2) ** 2))) for i in range(7)]
        return to_mesh(curve_tube(name, pts, [r] * 7, m))
    M = parts['mouths']
    M['line'] = arc('m_line', 0, .055)
    M['smile'] = arc('m_smile', -.016)
    M['frown'] = arc('m_frown', .014)
    M['frown_flat'] = arc('m_frownf', .006, .06)
    M['smirk'] = to_mesh(curve_tube('m_smirk', [Vector((hc.x - .03, F - .002, my)), Vector((hc.x + .01, F - .002, my - .004)), Vector((hc.x + .035, F - .002, my + .012))], [.0095] * 3, ink))
    M['wavy'] = to_mesh(curve_tube('m_wavy', [Vector((hc.x + (i / 6 - .5) * .07, F - .002, my + .006 * math.sin(i * 1.6))) for i in range(7)], [.0085] * 7, ink))
    def oval(name, w, h, m, y=my):
        bpy.ops.mesh.primitive_uv_sphere_add(radius=1, segments=20, ring_count=10); o = bpy.context.object; o.scale = (w, .008, h); o.location = (hc.x, F, y); return _finish(o, m, 0)
    M['O'] = oval('m_O', .016, .022, mouth_dark)
    M['open'] = oval('m_open', .04, .03, mouth_dark); M['open_teeth'] = box('m_oteeth', (hc.x, F - .0075, my + .019), (.07, .006, .013), teeth, .003)
    M['snarl'] = oval('m_snarl', .038, .017, mouth_dark); M['snarl_teeth'] = box('m_steeth', (hc.x, F - .0075, my + .008), (.068, .006, .014), teeth, .003)
    M['snarl_low'] = box('m_slow', (hc.x, F - .0075, my - .006), (.05, .006, .009), teeth, .003)
    M['talk'] = oval('m_talk', .026, .014, mouth_dark)
    g = oval('m_grin', .04, .022, mouth_dark); tb = box('m_teeth', (hc.x, F - .006, my + .01), (.06, .006, .012), teeth, .003); M['grin'] = g; M['grin_teeth'] = tb
    allp = parts['eyes'] + parts['pupils'] + parts['hl'] + parts['hl2'] + parts['lash'] + parts['lids'] + parts['scl'] + parts['brows'] + parts['tears'] + list(M.values())
    for o in allp: _parent(o, arm, 'Head')
    rest = {o.name: (o.location.copy(), o.rotation_euler.copy(), o.scale.copy()) for o in allp}
    return parts, rest, allp

def build(arm, look, root):
    reproportion(arm)
    arm.data.pose_position = 'REST'; bpy.context.view_layer.update()
    W = lambda bn, end='head': arm.matrix_world @ getattr(arm.data.bones[bn], end + '_local')
    skin = mat('skin', look['skin'], .42, .12)
    sb = skin.node_tree.nodes['Principled BSDF']  # stylized skin: a little subsurface softens the block edges, warm scatter
    sb.inputs['Subsurface Weight'].default_value = .12; sb.inputs['Subsurface Radius'].default_value = (1., .45, .3); sb.inputs['Subsurface Scale'].default_value = .02; top = mat('top', look['shirt'], .7, 0, .2); bot = mat('bottom', look['pants'], .72, 0, .15)
    shoe = mat('shoes', look['shoes'], .4, .3); acc = mat('accent', look.get('accent', (.95, .95, .95)), .5)
    style = look.get('top', 'tshirt'); parts = []
    def P(o, bone): _parent(o, arm, bone); parts.append(o); return o
    pz = W('pelvis').z
    tz0, tz1 = W('thigh_l').z, W('neck_01').z - .01
    TB = 'spine_01'  # R6: torso is one rigid block
    jacket = style in ('hoodie', 'jacket', 'duck_hoodie')
    tmats = [acc if jacket else top, top]
    P(zoned_box('torso', Vector((0, 0, tz0)), Vector((0, 0, 1)), tz1 - tz0, 2 * U, U, [(.07, tmats[0]), (1, top)], .014), TB)
    if style == 'jacket':  # open jacket: inner shirt panel down the front
        P(box('inner', (0, -U / 2 - .002, (tz0 + tz1) / 2 + .02), (U * .62, .006, tz1 - tz0 - .04), mat('inner', look.get('inner', (.95, .95, .95)), .7), .002), TB)
    rbx_cloth.fabric(top)
    rbx_cloth.torso(sys.modules[__name__], P, look, U, tz0, tz1, TB, top)
    if style.startswith('tshirt'):
        P(box('neck_trim', (0, 0, tz1 + .004), (U * .62, U * .62, .018), acc, .006), TB)
    # folds: object-space z along the limb from the shoulder / hip (elbow, wrist bunching / hip, knee, ankle)
    slv = rbx_cloth.fabric(mat('sleeve', look.get('sleeve', look['shirt']), .7, 0, .2), folds=[(.02, .08), (.19, .29), (.31, .37)])
    rbx_cloth.fabric(bot, folds=[(.02, .07), (.2, .3), (.33, .41)])
    cuff = rbx_cloth.fabric(mat('cuffrib', look.get('accent', (.95, .95, .95)), .75, 0, .25), rib=True)
    lm = dict(bot=bot, shoe=shoe, acc=acc, thread=mat('thread2', tuple(min(1, c * 1.5 + .08) for c in look['pants']), .8, 0),
              sole=mat('sole', (.95, .94, .9), .6, 0), lace=mat('lace', (.95, .95, .95), .7, 0))
    arms, legs = [], []
    long_sleeve = style not in ('tshirt', 'tshirt_tucked', 'tank')
    stripes = look.get('sleeve_stripes', False)
    lk = look.get('limb', (1, 1))
    for s in 'lr':
        # R6 arm: ONE straight block (sleeve, stripes, cuff, hand flush) pivoting at the shoulder; elbow/wrist ignored
        ua, la = W('upperarm_' + s), W('lowerarm_' + s); d = (la - ua).normalized()
        e0 = max(.05, tz1 - ua.z); L = 2 * U
        if long_sleeve:
            z = [(.6, slv)] + ([(.64, acc), (.68, slv), (.72, acc), (.76, slv)] if stripes else [(.76, slv)]) + [(.8, acc), (1, skin)]
        else:
            z = [(.36, slv), (.41, acc), (1, skin)]
        armbox = zoned_box('arm_' + s, ua - d * e0, d, L, U * .98 * lk[0], U * .98 * lk[1], z, .012)
        rbx_cloth.arm(sys.modules[__name__], armbox, ua - d * e0, d, L, U, look, cuff, long_sleeve)
        P(armbox, 'upperarm_' + s); arms.append((armbox, e0))
        # R6 leg: ONE block from hip to ground (trousers, optional bare shin, shoe band)
        t0, t1 = W('thigh_' + s), W('calf_' + s); d = (t1 - t0).normalized(); L = t0.z
        b = look.get('bottom', 'pants')
        z = ([(.68, bot), (.70, acc), (.72, bot), (.74, acc), (.82, bot), (1, shoe)] if look.get('pant_stripes') else [(.82, bot), (1, shoe)]) if b == 'pants' else ([(.45, bot), (.82, skin), (1, shoe)] if b == 'shorts' else [(.82, skin), (1, shoe)])
        lg = zoned_box('leg_' + s, t0, d, L, U * .98 * lk[0], U * .98 * lk[1], z, .012)
        rbx_cloth.leg(sys.modules[__name__], lg, t0, d, L, U, look, lm)
        legs.append((P(lg, 'thigh_' + s), 0.0))
    if look.get('bottom') == 'skirt':
        sk = box('skirt', (0, 0, tz0 - .05), (2 * U + .05, U + .06, .14), bot, .015); P(sk, TB)
        for v in sk.data.vertices:
            if v.co.z < 0: v.co.x *= 1.12; v.co.y *= 1.18
    # head: rounded block ~1.2u, not a cube: generous bevel, slightly deeper than tall
    hs = look.get('head', (1, 1, 1)); hw, hh, hd = U * 1.2 * hs[0], U * 1.15 * hs[1], U * 1.15 * hs[2]
    hc = Vector((0, 0, tz1 + .02 + hh / 2))
    h = box('head', hc, (hw, hd, hh), skin, .085); h.modifiers['bv'].segments = 8; P(h, 'Head')
    P(seg_box('neck', Vector((0, 0, tz1 - .03)), Vector((0, 0, hc.z - hh / 2 + .02)), .11, .11, skin, bevel=.02), 'neck_01')
    seed = [look.get('seed', 7)]
    def rng():
        seed[0] = (seed[0] * 1103515245 + 12345) % 2 ** 31; return seed[0] / 2 ** 31
    hm = mat('hair', tuple(max(0., c * 0.82) for c in look['hair']['color']), .32, .25, .1); vary(hm, 'Base Color', 90, .3)   # glossy, deeper colour: lit hair keeps its hue  # matte-ish: stylized, not plastic
    for o in rbx_hair.build(look['hair']['style'], hc, hw, hh, hd, hm, rng): P(o, 'Head')
    for a in look.get('accessories', []):
        if rbx_acc.apply(sys.modules[__name__], P, look, hc, hw, hh, hd, U, tz1, a): continue
        if a == 'glasses':
            gm = mat('frame', (.05, .05, .06), .3, .5)
            for sd in (-1, 1): P(to_mesh(curve_tube('lens', [Vector((sd * hw * .2 * look.get('eye_gap', 1) + .036 * math.cos(t / 16 * 2 * math.pi), hc.y - hd / 2 - .012, hc.z + hh * .05 + .028 * math.sin(t / 16 * 2 * math.pi))) for t in range(17)], [.0065] * 17, gm)), 'Head')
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
    for o, _ in arms + legs: o['rest_basis'] = [list(r) for r in o.matrix_basis]
    return dict(parts=parts, arms=arms, legs=legs, face=fparts, rest=frest, look=look, hc=hc, base_z=arm.location.z)

def set_face(rb, emotion, lf, talk=False, blink_seed=0, look_dir=(0, 0)):
    """Deterministic per-frame facial pose: expression + talking mouth + blinking + eye direction."""
    if emotion not in EXPR: raise SystemExit(f'ERROR expression {emotion} unknown')
    tilt, lift, open_, mouth = EXPR[emotion][:4]; asym = EXPR[emotion][4] if len(EXPR[emotion]) > 4 else (0, 0)
    F, R = rb['face'], rb['rest']
    blink = ((lf + blink_seed * 17) % 84) < 3            # 3-frame blink every 3.5 s
    if talk: mouth = ('talk', 'open', 'line', 'talk')[(lf // 3) % 4] if emotion not in ('happy', 'smile', 'laugh') else ('smile', 'talk', 'grin', 'talk')[(lf // 3) % 4]
    o_ = 0.05 if blink else open_
    for i, (e, h, l, b) in enumerate(zip(F['eyes'], F['hl'], F['lids'], F['brows'])):
        sd = -1 if i == 0 else 1
        loc, rot, sc = R[e.name]; e.scale = (sc.x, sc.y, sc.z * min(1.25, max(.05, o_))); e.location = loc + Vector((look_dir[0] * .008, 0, look_dir[1] * .006))
        hl, hr_, hs = R[h.name]; h.location = hl + Vector((look_dir[0] * .008, 0, look_dir[1] * .006)); h.hide_render = blink or o_ < .3 or rb['look'].get('eyes') == 'classic'
        l.hide_render = True; ll, lr_, ls = R[l.name]; l.location = ll + Vector((0, 0, -.03 * (1 - min(1, o_)) - (0 if o_ <= 1 else -.01)))
        bl, br, bs = R[b.name]; b.location = bl + Vector((0, 0, lift + asym[i])); b.rotation_euler = (0, -sd * math.radians(tilt), 0)
    for h2, la in zip(F['hl2'], F['lash']):
        h2.hide_render = blink or o_ < .3 or rb['look'].get('eyes') == 'classic'
        ll2 = R[la.name][0]; la.location = ll2 + Vector((0, 0, -.026 * (1 - min(1, o_)) + .006 * max(0, o_ - 1)))
    for i, pu in enumerate(F['pupils']):
        loc, rot, sc = R[pu.name]; pu.scale = (sc.x, sc.y, sc.z * min(1.25, max(.05, o_))); pu.location = loc + Vector((look_dir[0] * .01, 0, look_dir[1] * .008))
    for sl in F['scl']: sl.hide_render = o_ <= 1.1 or blink
    for t in F['tears']: t.hide_render = emotion != 'cry'
    for k, o in F['mouths'].items():
        o.hide_render = not (k == mouth or (k.endswith('_teeth') and k[:-6] == mouth) or (k == 'snarl_low' and mouth == 'snarl'))

def arms_down(rb, k, k_legs=None, pose=None):
    """R6 idle look: swing each rigid limb block about its joint toward hanging straight down (k 0..1). Call after the pose is evaluated."""
    k_legs = k if k_legs is None else k_legs
    limbs = [(o, e0, k) for o, e0 in rb['arms']] + [(o, e0, k_legs) for o, e0 in rb.get('legs', [])]
    for o, e0, _ in limbs:
        o.matrix_basis = Matrix(o['rest_basis'])
    bpy.context.view_layer.update()
    for o, e0, k in limbs:
        if k <= 0 and not (pose and o.name[4:5] in pose): continue
        M = o.matrix_world.copy(); d = (M.to_3x3() @ Vector((0, 0, 1))).normalized()
        pivot = M @ Vector((0, 0, e0))
        want = d.lerp(Vector((0, 0, -1)), k).normalized()
        side = o.name[4:5] if o.name.startswith('arm_') else ''
        if pose and side in pose:  # procedural arm pose (rbx_anim): pitch deg (0 down, 90 forward, 180 up) and spread deg (outward from the body)
            pitch, spread = (pose[side] + (0,))[:2] if not isinstance(pose[side], (int, float)) else (pose[side], 0)
            fwd = (rb['parts'][0].parent.matrix_world.to_3x3() @ Vector((0, -1, 0))).normalized(); lat = fwd.cross(Vector((0, 0, 1))).normalized() * (1 if side == 'l' else -1)
            pr, sr = math.radians(pitch), math.radians(spread)
            want = (fwd * math.sin(pr) + Vector((0, 0, -1)) * math.cos(pr) + lat * math.sin(sr)).normalized()
        q = d.rotation_difference(want).to_matrix().to_4x4()
        o.matrix_world = Matrix.Translation(pivot) @ q @ Matrix.Translation(-pivot) @ M
    # rigid R6 legs ignore the clip's knee bend, so a crouched hip pushes the feet into the floor: lift the rig back onto z=0
    # floor = the scene placement height (the rig's parent/root), height recomputed from the current pose every call
    legs = rb.get('legs', [])
    if legs:
        arm = legs[0][0].parent
        arm.location.z = rb['base_z']; bpy.context.view_layer.update()
        floor = arm.parent.matrix_world.translation.z if arm.parent else 0.
        low = min((o.matrix_world @ Vector(c)).z for o, _ in legs for c in o.bound_box)
        if low < floor: arm.location.z += floor - low; bpy.context.view_layer.update()
