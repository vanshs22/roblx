"""Hero props (Blender): objects the story is about. build(kind, style) -> dict(root, parts, grip, height)
Origin = centre of the object so it can sit in a hand, be thrown, or stand on a pad. Models are chunky and bevelled like the characters.
kinds: rocket (homemade or big show-off version), trophy, kite-less generic 'orb'.  Add new kinds here and in rbx_story.OBJECTS."""
import bpy, math
from mathutils import Vector
import rbx_char as C

def _cyl(name, r, h, loc, m, v=24, rot=None, r2=None, bev=.01):
    if r2 is None: bpy.ops.mesh.primitive_cylinder_add(vertices=v, radius=r, depth=h, location=loc)
    else: bpy.ops.mesh.primitive_cone_add(vertices=v, radius1=r, radius2=r2, depth=h, location=loc)
    o = bpy.context.object; o.name = name; o.data.materials.append(m)
    if rot: o.rotation_euler = rot
    o.data.shade_smooth()
    if bev: b = o.modifiers.new('bv', 'BEVEL'); b.width = bev; b.segments = 2; b.limit_method = 'ANGLE'
    return o

def _emit(name, rgb, strength):
    m = bpy.data.materials.new(name); m.use_nodes = True; n = m.node_tree.nodes; n.remove(n['Principled BSDF']); e = n.new('ShaderNodeEmission')
    e.inputs['Color'].default_value = (*(c ** 2.2 for c in rgb), 1); e.inputs['Strength'].default_value = strength; m.node_tree.links.new(e.outputs[0], n['Material Output'].inputs[0]); return m

def rocket(style):
    s = style.get('scale', 1.); body = tuple(style.get('body', (.92, .92, .95))); acc = tuple(style.get('accent', (.85, .12, .1)))
    mb = C.mat('rk_body', body, .35, .5); ma = C.mat('rk_accent', acc, .4, .4); mm = C.mat('rk_metal', (.7, .72, .76), .3, 0); mg = C.mat('rk_glass', (.35, .65, .9), .08, .8)
    big = style.get('name') == 'big'; parts = []; H = .62 * s; R = .075 * s
    parts.append(_cyl('body', R, H, (0, 0, 0), mb))
    parts.append(_cyl('nose', R * .98, .24 * s, (0, 0, H / 2 + .12 * s), ma, r2=.005, bev=0))
    for k in range(4 if not big else 3):
        a = k * (2 * math.pi / (4 if not big else 3)); fin = C.box('fin', (math.cos(a) * (R + .035 * s), math.sin(a) * (R + .035 * s), -H / 2 + .07 * s), (.07 * s, .015 * s, .2 * s), ma, .004)
        fin.rotation_euler = (0, 0, a); parts.append(fin)
    parts.append(_cyl('nozzle', R * .65, .06 * s, (0, 0, -H / 2 - .02 * s), mm, r2=R * .9, bev=0))
    for z in (.12, -.1): parts.append(_cyl('band', R * 1.02, .04 * s, (0, 0, z * s), ma))
    bpy.ops.mesh.primitive_uv_sphere_add(radius=.034 * s, location=(0, -R * .98, .13 * s), segments=16, ring_count=10); w = bpy.context.object; w.scale = (1, .3, 1); w.data.materials.append(mg); parts.append(w)
    if big:
        mstar = C.mat('rk_gold', (.98, .85, .2), .25, .6, 0.)
        for z in (.2, -.02): parts.append(_cyl('gold', R * 1.04, .035 * s, (0, 0, z * s), mstar))
    root = bpy.data.objects.new('prop_rocket', None); bpy.context.collection.objects.link(root)
    for o in parts: o.parent = root
    flame = _cyl('flame', R * .6, .5 * s, (0, 0, -H / 2 - .27 * s), _emit('rk_flame', (1, .62, .15), 14), r2=.01, v=16, rot=(math.pi, 0, 0), bev=0); flame.parent = root; flame.hide_render = True; flame.hide_viewport = True
    return dict(root=root, parts=parts, flame=flame, height=H + .3 * s, radius=R)

def trophy(style):
    s = style.get('scale', 1.); g = C.mat('tr_gold', tuple(style.get('body', (.98, .8, .15))), .22, .7, 0.); d = C.mat('tr_base', (.15, .1, .08), .5, .1); parts = []
    parts.append(C.box('base', (0, 0, -.2 * s), (.22 * s, .22 * s, .06 * s), d, .01)); parts.append(_cyl('stem', .025 * s, .2 * s, (0, 0, -.07 * s), g)); parts.append(_cyl('cup', .1 * s, .2 * s, (0, 0, .1 * s), g, r2=.065 * s))
    for sd in (-1, 1): parts.append(_cyl('handle', .045 * s, .015 * s, (sd * .12 * s, 0, .12 * s), g, rot=(0, math.pi / 2, 0)))
    root = bpy.data.objects.new('prop_trophy', None); bpy.context.collection.objects.link(root)
    for o in parts: o.parent = root
    return dict(root=root, parts=parts, flame=None, height=.45 * s, radius=.12 * s)

BUILDERS = dict(rocket=rocket, trophy=trophy)
def build(kind, style):
    if kind not in BUILDERS: raise KeyError(f'unknown prop kind {kind!r}; add it to rbx_prop3d.BUILDERS')
    return BUILDERS[kind](style)
