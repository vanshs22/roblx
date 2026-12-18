"""Procedural surface materials in WORLD space (patterns align across neighbouring boxes). kind -> material:
brick, stone_block, roof_tiles, pavers, cobble, tile, wood, asphalt, concrete, plaster, grass, sand, dirt, court.
plane 'xz' = vertical facade facing -Y, 'xy' = floors. rgb is sRGB (converted like rbx_char.mat)."""
import bpy
_cache = {}
lin = lambda c: (*(v ** 2.2 for v in c), 1)
def _scale(c, k): return tuple(min(1., v * k) for v in c)

def mat(kind, rgb, plane='xy', scale=1., rough=None):
    key = (kind, tuple(rgb), plane, scale)
    if key in _cache: return _cache[key]
    m = bpy.data.materials.new('t_' + kind); m.use_nodes = True; nt = m.node_tree; N = nt.nodes; L = nt.links.new; b = N['Principled BSDF']
    pos = N.new('ShaderNodeNewGeometry'); sp = N.new('ShaderNodeSeparateXYZ'); L(pos.outputs['Position'], sp.inputs[0])
    cb = N.new('ShaderNodeCombineXYZ'); a, c = ('X', 'Z') if plane == 'xz' else ('X', 'Y'); L(sp.outputs[a], cb.inputs['X']); L(sp.outputs[c], cb.inputs['Y'])
    vec = cb.outputs[0]; rough_default = {'asphalt': .92, 'concrete': .85, 'plaster': .85, 'grass': .95, 'sand': 1., 'dirt': 1., 'wood': .6, 'tile': .35, 'court': .8, 'brick': .85, 'stone_block': .9, 'roof_tiles': .7, 'pavers': .85, 'cobble': .9}
    b.inputs['Roughness'].default_value = rough if rough is not None else rough_default.get(kind, .8)
    def noise(sc, det=4., v=vec): n = N.new('ShaderNodeTexNoise'); n.inputs['Scale'].default_value = sc; n.inputs['Detail'].default_value = det; L(v, n.inputs['Vector']); return n
    def bump(h, st, d=.01): bp = N.new('ShaderNodeBump'); bp.inputs['Strength'].default_value = st; bp.inputs['Distance'].default_value = d; L(h, bp.inputs['Height']); L(bp.outputs['Normal'], b.inputs['Normal'])
    def mix_col(c1, c2, fac): mx = N.new('ShaderNodeMix'); mx.data_type = 'RGBA'; mx.inputs['A'].default_value = c1; mx.inputs['B'].default_value = c2; L(fac, mx.inputs['Factor']); return mx.outputs['Result']
    if kind in ('brick', 'stone_block', 'roof_tiles', 'pavers', 'tile', 'wood', 'court'):
        br = N.new('ShaderNodeTexBrick'); L(vec, br.inputs['Vector'])
        P = {'brick': (4.2 / scale, .5, .25, .06, .02, .4), 'stone_block': (1.6 / scale, .5, .3, .5, .03, .25), 'roof_tiles': (5. / scale, .5, .5, .5, .02, .2),
             'pavers': (3. / scale, .5, .5, .5, .03, .4), 'tile': (2.5 / scale, 0., 1., 1., .015, .0), 'wood': (.8 / scale, .5, 4., .5, .008, .0), 'court': (1.0 / scale, .5, 1.6, .5, .012, .0)}[kind]
        br.inputs['Scale'].default_value = P[0]; br.offset = P[1]; br.squash = P[2] if kind != 'stone_block' else .6; br.offset_frequency = 2; br.squash_frequency = 2
        br.inputs['Mortar Size'].default_value = P[4]; br.inputs['Bias'].default_value = 0.
        br.inputs['Color1'].default_value = lin(rgb); br.inputs['Color2'].default_value = lin(_scale(rgb, .78 if kind not in ('tile', 'court') else .55 if kind == 'tile' else .9))
        br.inputs['Mortar'].default_value = lin({'brick': (.78, .76, .7), 'stone_block': (.5, .46, .4), 'roof_tiles': _scale(rgb, .4), 'pavers': (.4, .4, .4), 'tile': (.85, .85, .85), 'wood': _scale(rgb, .3), 'court': _scale(rgb, .55)}[kind])
        n = noise(14., 3., vec)
        mm = N.new('ShaderNodeMix'); mm.data_type = 'RGBA'; mm.blend_type = 'MULTIPLY'; mm.inputs['Factor'].default_value = .5; L(br.outputs['Color'], mm.inputs['A']); L(n.outputs['Color'], mm.inputs['B']); L(mm.outputs['Result'], b.inputs['Base Color'])
        bump(br.outputs['Fac'], .8, .02)
    else:
        base = lin(rgb); dark = lin(_scale(rgb, .72)); light = lin(_scale(rgb, 1.15))
        if kind == 'asphalt': n1 = noise(80., 6.); n2 = noise(2.5, 3.); col = mix_col(dark, light, n1.outputs['Fac']); bump(n1.outputs['Fac'], .5, .004)
        elif kind == 'concrete': n1 = noise(6., 5.); vo = N.new('ShaderNodeTexVoronoi'); vo.inputs['Scale'].default_value = .6; vo.feature = 'DISTANCE_TO_EDGE'; L(vec, vo.inputs['Vector']); col = mix_col(dark, light, n1.outputs['Fac']); bump(vo.outputs['Distance'], .3, .01)
        elif kind == 'cobble':
            vo = N.new('ShaderNodeTexVoronoi'); vo.inputs['Scale'].default_value = 3.2 / scale; L(vec, vo.inputs['Vector']); vo.feature = 'F1'
            col = mix_col(dark, light, vo.outputs['Distance']); bump(vo.outputs['Distance'], 1.0, .03)
        elif kind == 'grass': n1 = noise(.9, 4.); n2 = noise(40., 6.); col = mix_col(dark, light, n1.outputs['Fac']); bump(n2.outputs['Fac'], .6, .03)
        elif kind in ('sand', 'dirt'): n1 = noise(3., 4.); n2 = noise(60., 5.); col = mix_col(dark, light, n1.outputs['Fac']); bump(n2.outputs['Fac'], .5, .01)
        elif kind == 'court': n1 = noise(30., 3.); col = mix_col(base, dark, n1.outputs['Fac']); bump(n1.outputs['Fac'], .15, .002)
        else: n1 = noise(7., 5.); n2 = noise(55., 3.); col = mix_col(dark, light, n1.outputs['Fac']); bump(n2.outputs['Fac'], .3, .006)  # plaster / default
        L(col, b.inputs['Base Color'])
    _cache[key] = m; return m
