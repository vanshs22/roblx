# Roblox-style (R15-like) character: rounded blocks rigidly bone-parented to the 65-bone UE skeleton, so every UAL clip plays on it.
import bpy, math, os
from mathutils import Vector, Matrix

def _mat(name, rgb, rough=.55):
    m = bpy.data.materials.new(name); m.use_nodes = True; b = m.node_tree.nodes['Principled BSDF']
    b.inputs['Base Color'].default_value = (*rgb, 1); b.inputs['Roughness'].default_value = rough; return m

def _bone_parent(obj, arm, bone):
    L = arm.data.bones[bone].length
    obj.parent = arm; obj.parent_type = 'BONE'; obj.parent_bone = bone
    obj.matrix_parent_inverse = (arm.matrix_world @ arm.data.bones[bone].matrix_local @ Matrix.Translation((0, L, 0))).inverted()

def _block(name, arm, bone, a, b, wx, wy, mat, grow=0.0, bevel=.025):
    # block spanning rest-pose points a..b (world), cross-section wx*wy
    a, b = Vector(a), Vector(b); d = b - a; L = d.length * (1 + grow); c = (a + b) / 2
    bpy.ops.mesh.primitive_cube_add(size=1); o = bpy.context.object; o.name = name
    o.scale = (wx, wy, L)
    o.rotation_euler = d.to_track_quat('Z', 'Y').to_euler() if d.length > 1e-6 else (0, 0, 0)
    o.location = c; bpy.context.view_layer.update()
    bpy.ops.object.transform_apply(location=False, rotation=False, scale=True)
    bv = o.modifiers.new('bv', 'BEVEL'); bv.width = bevel; bv.segments = 3; bv.limit_method = 'ANGLE'
    o.data.materials.append(mat); bpy.ops.object.shade_smooth()
    _bone_parent(o, arm, bone); return o

def build(arm, look, root):
    """look: skin, shirt, pants, shoes, hair{style,color}, face. Returns dict(face_obj, face_mat, parts)."""
    arm.data.pose_position = 'REST'; bpy.context.view_layer.update()
    W = lambda bn, end='head': arm.matrix_world @ getattr(arm.data.bones[bn], end + '_local')
    skin, shirt, pants, shoes = (_mat('skin', look['skin'], .5), _mat('shirt', look['shirt'], .7), _mat('pants', look['pants'], .75), _mat('shoes', look['shoes'], .5))
    parts = []
    P = lambda *a, **k: parts.append(_block(*a, **k))
    # torso (Roblox torso is wide and flat)
    P('lowtorso', arm, 'pelvis', (0, 0, .9), (0, 0, 1.2), .46, .26, shirt, bevel=.03)
    P('uptorso', arm, 'spine_03', (0, 0, 1.18), (0, 0, 1.52), .5, .28, shirt, bevel=.035)
    for s in 'lr':
        sg = 1 if s == 'l' else -1
        ua0, ua1, la1, h1 = W('upperarm_' + s), W('lowerarm_' + s), W('hand_' + s), W('hand_' + s, 'tail')
        P('uarm_' + s, arm, 'upperarm_' + s, ua0, ua1, .19, .19, shirt, grow=.04)
        P('larm_' + s, arm, 'lowerarm_' + s, ua1, la1, .17, .17, shirt, grow=.04)
        P('hand_' + s, arm, 'hand_' + s, la1, la1 + (h1 - la1) * 2.2, .15, .15, skin, bevel=.03)
        t0, t1, f0, f1 = W('thigh_' + s), W('calf_' + s), W('foot_' + s), W('foot_' + s, 'tail')
        P('thigh_' + s, arm, 'thigh_' + s, t0, t1, .21, .22, pants, grow=.03)
        P('calf_' + s, arm, 'calf_' + s, t1, f0, .19, .2, pants, grow=.03)
        P('foot_' + s, arm, 'foot_' + s, f0 + Vector((0, 0, .03)), f1 + Vector((0, -.12, .03)), .22, .1, shoes, bevel=.03)
    # head: rounded block with the face decal on its -Y side (characters face -Y in this rig)
    hc = W('Head', 'head') + Vector((0, 0, .15)); hr = .19
    bpy.ops.mesh.primitive_cube_add(size=1); h = bpy.context.object; h.name = 'head'; h.scale = (hr * 2, hr * 2, hr * 2 * .95); h.location = hc
    bpy.ops.object.transform_apply(location=False, rotation=False, scale=True)
    bv = h.modifiers.new('bv', 'BEVEL'); bv.width = .06; bv.segments = 5; bv.limit_method = 'ANGLE'
    h.data.materials.append(skin); bpy.ops.object.shade_smooth(); _bone_parent(h, arm, 'Head'); parts.append(h)
    bpy.ops.mesh.primitive_plane_add(size=1); f = bpy.context.object; f.name = 'face'; f.scale = (hr * 1.7, hr * 1.7, 1)
    f.rotation_euler = (math.radians(90), 0, 0); f.location = hc + Vector((0, -hr - .002, 0)); bpy.ops.object.transform_apply(location=False, rotation=False, scale=True)
    fm = bpy.data.materials.new('face'); fm.use_nodes = True; fm.blend_method = 'BLEND' if hasattr(fm, 'blend_method') else None
    nt = fm.node_tree; bsdf = nt.nodes['Principled BSDF']; tex = nt.nodes.new('ShaderNodeTexImage'); tex.name = 'facetex'; tex.interpolation = 'Closest'
    nt.links.new(tex.outputs['Color'], bsdf.inputs['Base Color']); nt.links.new(tex.outputs['Alpha'], bsdf.inputs['Alpha']); bsdf.inputs['Roughness'].default_value = .6
    f.data.materials.append(fm); _bone_parent(f, arm, 'Head'); parts.append(f)
    # hair
    hh = look.get('hair', {}); hmat = _mat('hair', hh.get('color', (.05, .03, .02)), .4); style = hh.get('style', 'short')
    def add(prim, loc, sc, rot=(0, 0, 0)):
        if prim == 'sphere': bpy.ops.mesh.primitive_uv_sphere_add(segments=24, ring_count=12, radius=1)
        elif prim == 'cone': bpy.ops.mesh.primitive_cone_add(vertices=8, radius1=1, depth=2)
        else: bpy.ops.mesh.primitive_cube_add(size=1)
        o = bpy.context.object; o.scale = sc; o.location = hc + Vector(loc); o.rotation_euler = rot
        o.data.materials.append(hmat); bpy.ops.object.shade_smooth(); _bone_parent(o, arm, 'Head'); parts.append(o); return o
    if style in ('short', 'spiky', 'long', 'swept'):
        cap = add('sphere', (0, .02, .07), (hr * 1.18, hr * 1.2, hr * .98))      # cap
        bpy.context.view_layer.objects.active = cap; bpy.ops.object.transform_apply(location=False, rotation=False, scale=True)
        import bmesh
        bm = bmesh.new(); bm.from_mesh(cap.data)
        bmesh.ops.bisect_plane(bm, geom=bm.verts[:] + bm.edges[:] + bm.faces[:], plane_co=(0, 0, .03), plane_no=(0, 0, 1), clear_inner=True)  # upper half only: no hair over the face
        bm.to_mesh(cap.data); bm.free()
    if style == 'spiky':
        for i in range(9):
            a = i / 9 * 2 * math.pi; add('cone', (math.cos(a) * .11, math.sin(a) * .11 + .02, hr * 1.05), (.055, .055, .16), (math.sin(a) * .5, -math.cos(a) * .5, 0))
    if style == 'long':
        add('sphere', (0, hr * .8, -.06), (hr * 1.05, .07, .34))
        for sd in (-1, 1): add('cube', (sd * hr * 1.0, .0, -.02), (.05, hr * 1.6, .22))   # side locks
    if style == 'swept': add('cube', (-.07, -hr * .98, hr * .55), (.2, .05, .25), (0, 0, .3))
    arm.data.pose_position = 'POSE'
    return dict(face=f, facemat=fm, parts=parts)
