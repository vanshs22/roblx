"""Stylized nature for procedural sets: a reusable tree library and puffy mesh clouds.

Trees: tapered bent trunk + curve branches, foliage as several displaced (irregular) clusters at branch
tips and crown, leaf material with per-cluster colour variation (Object Info random) and leaf-clump bump.
Variants: oak (round, layered canopy), blossom (oak in pink), poplar (tall columnar), pine (tiers), bush.
Clouds: groups of flattened, displaced puffs far away, soft white with sheen, no shadow casting.
"""
import bpy, math
from mathutils import Vector
import rbx_char as C

_lin = lambda c: (*(v ** 2.2 for v in c), 1)
PALETTES = {'oak': [(.16, .38, .12), (.27, .55, .17), (.45, .68, .22)], 'blossom': [(.85, .45, .6), (.95, .65, .75), (1, .85, .9)],
            'poplar': [(.18, .42, .13), (.3, .58, .2), (.5, .7, .25)], 'pine': [(.08, .25, .13), (.13, .36, .18), (.22, .45, .22)],
            'bush': [(.15, .4, .14), (.25, .52, .18), (.4, .62, .2)]}
_mats = {}


def leaf_mat(kind):
    if kind in _mats: return _mats[kind]
    m = bpy.data.materials.new('leaf_' + kind); m.use_nodes = True; nt = m.node_tree; L = nt.links.new; b = nt.nodes['Principled BSDF']
    oi = nt.nodes.new('ShaderNodeObjectInfo'); oc = nt.nodes.new('ShaderNodeTexCoord').outputs['Object']
    vo = nt.nodes.new('ShaderNodeTexVoronoi'); vo.inputs['Scale'].default_value = 5.; L(oc, vo.inputs['Vector'])  # leaf clumps
    mix = nt.nodes.new('ShaderNodeMath'); mix.operation = 'MULTIPLY_ADD'; mix.inputs[1].default_value = .55
    L(oi.outputs['Random'], mix.inputs[0]); L(vo.outputs['Distance'], mix.inputs[2])
    ramp = nt.nodes.new('ShaderNodeValToRGB'); el = ramp.color_ramp.elements; pal = PALETTES[kind]
    el[0].color = _lin(pal[0]); el[1].color = _lin(pal[2]); el.new(.5).color = _lin(pal[1])
    L(mix.outputs[0], ramp.inputs['Fac']); L(ramp.outputs['Color'], b.inputs['Base Color'])
    bump = nt.nodes.new('ShaderNodeBump'); bump.inputs['Strength'].default_value = .6; bump.inputs['Distance'].default_value = .08
    L(vo.outputs['Distance'], bump.inputs['Height']); L(bump.outputs['Normal'], b.inputs['Normal'])
    b.inputs['Roughness'].default_value = .7; b.inputs['Sheen Weight'].default_value = .3
    _mats[kind] = m; return m


def bark_mat():
    if 'bark' in _mats: return _mats['bark']
    m = C.mat('bark', (.36, .24, .15), .85, 0); C.vary(m, 'Base Color', 6, .25)
    nt = m.node_tree; b = nt.nodes['Principled BSDF']; w = nt.nodes.new('ShaderNodeTexWave'); w.wave_type = 'BANDS'; w.bands_direction = 'Z'
    w.inputs['Scale'].default_value = 3.; w.inputs['Distortion'].default_value = 8.
    bump = nt.nodes.new('ShaderNodeBump'); bump.inputs['Strength'].default_value = .5; bump.inputs['Distance'].default_value = .02
    nt.links.new(w.outputs['Fac'], bump.inputs['Height']); nt.links.new(bump.outputs['Normal'], b.inputs['Normal'])
    _mats['bark'] = m; return m


def _blob(loc, r, m, rng, squash=.85, sub=3, cone=None):
    if cone:
        bpy.ops.mesh.primitive_cone_add(vertices=12, radius1=r, radius2=0, depth=cone, location=loc)
    else:
        bpy.ops.mesh.primitive_ico_sphere_add(subdivisions=sub, radius=r, location=loc)
    o = bpy.context.object; o.scale = (1 + rng() * .25, 1 + rng() * .25, squash); o.rotation_euler.z = rng() * 6.3
    tex = bpy.data.textures.new('lump', 'CLOUDS'); tex.noise_scale = max(.25, r * .45); tex.noise_depth = 1
    d = o.modifiers.new('d', 'DISPLACE'); d.texture = tex; d.strength = r * (.25 if cone else .45); d.mid_level = .5; d.texture_coords = 'GLOBAL'
    o.data.materials.append(m); o.data.shade_smooth(); return o


def _branch(p0, p1, r0, r1, m, bend=Vector((0, 0, .25))):
    mid = (p0 + p1) / 2 + bend
    pts = [p0.lerp(mid, t / 3) if t <= 3 else mid.lerp(p1, (t - 3) / 3) for t in range(7)]
    return C.to_mesh(C.curve_tube('branch', pts, [r0 + (r1 - r0) * t / 6 for t in range(7)], m, 2))


def tree(kind, x, y, s=1., seed=1):
    """Return the objects of one stylized tree at (x, y) on z=0; s scales it (s=1 is ~4.5 m tall oak)."""
    st = [seed * 7919 + 13]
    def rng():
        st[0] = (st[0] * 1103515245 + 12345) % 2 ** 31; return st[0] / 2 ** 31
    leaf, bark = leaf_mat(kind), bark_mat(); O = Vector((x, y, 0)); out = []
    lean = Vector(((rng() - .5) * .3, (rng() - .5) * .3, 0)) * s
    if kind == 'bush':
        for i in range(4 + int(rng() * 3)):
            a = rng() * 6.3; d = rng() * .5 * s
            out.append(_blob(O + Vector((math.cos(a) * d, math.sin(a) * d, (.35 + rng() * .2) * s)), (.45 + rng() * .3) * s, leaf, rng, .75, 2))
        return out
    H = {'oak': 2.2, 'blossom': 2.0, 'poplar': 1.6, 'pine': 3.4}[kind] * s
    top = O + Vector((0, 0, H)) + lean
    out.append(_branch(O, top, .2 * s, .1 * s, bark, lean * .5 + Vector((0, 0, 0))))
    if kind == 'pine':
        for i in range(4):  # tiers, wider at the bottom, overlapping
            z = (1.3 + i * .75) * s; r = (1.45 - i * .3) * s
            out.append(_blob(O + lean * (z / H) + Vector((0, 0, z + .5 * s)), r, leaf, rng, 1., cone=1.3 * s))
        return out
    if kind == 'poplar':
        for i in range(5):
            z = (1.6 + i * .75) * s; r = (.85 - abs(i - 1.5) * .12) * s
            out.append(_blob(top + Vector(((rng() - .5) * .25 * s, (rng() - .5) * .25 * s, z - H)), r, leaf, rng, 1.35))
        return out
    # oak / blossom: 4-5 branches, a cluster on each tip, a big crown, small gap fillers (layered, irregular canopy)
    nb = 4 + int(rng() * 2)
    for i in range(nb):
        a = i / nb * 6.3 + rng() * .6; h = (.6 + rng() * .3) * H; ln = (1. + rng() * .5) * s
        p0 = O + lean * (h / H) + Vector((0, 0, h)); p1 = p0 + Vector((math.cos(a) * ln, math.sin(a) * ln, (.6 + rng() * .5) * s))
        out.append(_branch(p0, p1, .085 * s, .04 * s, bark, Vector((0, 0, .15 * s))))
        out.append(_blob(p1 + Vector((0, 0, .2 * s)), (.8 + rng() * .35) * s, leaf, rng))
    out.append(_blob(top + Vector((0, 0, .9 * s)), 1.25 * s, leaf, rng, .8))
    for i in range(3):
        a = rng() * 6.3
        out.append(_blob(top + Vector((math.cos(a) * .9 * s, math.sin(a) * .9 * s, (.2 + rng() * 1.) * s)), (.55 + rng() * .25) * s, leaf, rng))
    return out


def clouds(cover=.5, tint=(1, 1, 1), seed=3, center=(0, 0)):
    """Puffy clouds on a far ring (r 90-170 m, 50-110 m up, so they clear the rooftops). cover 0..1 sets how many."""
    st = [seed]
    def rng():
        st[0] = (st[0] * 1103515245 + 12345) % 2 ** 31; return st[0] / 2 ** 31
    m = bpy.data.materials.new('cloud'); m.use_nodes = True; b = m.node_tree.nodes['Principled BSDF']
    b.inputs['Base Color'].default_value = _lin(tint); b.inputs['Roughness'].default_value = 1.; b.inputs['Sheen Weight'].default_value = 1.
    b.inputs['Emission Color'].default_value = _lin(tint); b.inputs['Emission Strength'].default_value = .35
    out = []
    for i in range(int(4 + cover * 22)):
        a = rng() * 6.3; d = 90 + rng() * 80; c = Vector((center[0] + math.cos(a) * d, center[1] + math.sin(a) * d, 50 + rng() * 60))
        along = Vector((-math.sin(a), math.cos(a), 0)); n = 4 + int(rng() * 5); R = 9 + rng() * 9
        for k in range(n):
            t = (k - (n - 1) / 2) / max(1, n - 1)
            r = R * (1 - .55 * abs(t)) * (.8 + rng() * .4)
            o = _blob(c + along * t * R * 2.6 + Vector((0, 0, r * .25 * (1 - abs(t)))), r, m, rng, .55, 3)
            o.visible_shadow = False; out.append(o)
    return out
