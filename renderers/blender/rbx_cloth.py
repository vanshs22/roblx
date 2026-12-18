"""Clothing for the v2 R6 character.

Fabric shading (fine weave, knit rib, fold bands masked to elbows/knees/ankles, roughness breakup) and
garment geometry (jacket shell panels with thickness, ribbed hem/collar/cuffs, zipper teeth, welt and
kangaroo pockets, running stitches, belt, sneakers with sole/toe cap/tongue/laces).
Limb trim is JOINED into the limb block so an R6 limb stays one rigid object (arms_down moves only it).
Coordinates: character faces -Y; torso spans x +-U, y +-U/2, z tz0..tz1.
"""
import bpy, bmesh, math
from mathutils import Vector, Matrix


def _n(nt, kind, **inp):
    n = nt.nodes.new(kind)
    for k, v in inp.items(): n.inputs[k].default_value = v
    return n


def _smooth_window(nt, z, z0, z1):
    """1 inside [z0, z1] with soft edges, 0 outside."""
    f = (z1 - z0) * .35; outs = []
    for a, b in ((z0, z0 + f), (z1, z1 - f)):
        r = _n(nt, 'ShaderNodeMapRange', **{'From Min': a, 'From Max': b}); r.interpolation_type = 'SMOOTHSTEP'
        nt.links.new(z, r.inputs['Value']); outs.append(r.outputs['Result'])
    m = nt.nodes.new('ShaderNodeMath'); m.operation = 'MULTIPLY'
    nt.links.new(outs[0], m.inputs[0]); nt.links.new(outs[1], m.inputs[1]); return m.outputs[0]


def fabric(m, rib=False, folds=(), fold_scale=11.):
    """Bump a cloth material: weave (or knit rib), plus fold bands only inside `folds` = [(z0, z1)] in object-space metres."""
    nt = m.node_tree; L = nt.links.new; b = nt.nodes['Principled BSDF']
    oc = nt.nodes.new('ShaderNodeTexCoord').outputs['Object']
    if rib:  # knit rib: fine vertical ridges (object x runs across a band / limb)
        w = _n(nt, 'ShaderNodeTexWave', Scale=55.); w.wave_type = 'BANDS'; w.bands_direction = 'X'
    else:
        w = _n(nt, 'ShaderNodeTexNoise', Scale=380., Detail=2.)
    L(oc, w.inputs['Vector'])
    b1 = _n(nt, 'ShaderNodeBump', Strength=.45 if rib else .2, Distance=.002 if rib else .0006)
    L(w.outputs['Fac'], b1.inputs['Height']); nrm = b1.outputs['Normal']
    if folds:
        z = nt.nodes.new('ShaderNodeSeparateXYZ'); L(oc, z.inputs['Vector']); z = z.outputs['Z']
        mask = None
        for z0, z1 in folds:
            w1 = _smooth_window(nt, z, z0, z1)
            if mask is None: mask = w1
            else:
                a = nt.nodes.new('ShaderNodeMath'); a.operation = 'ADD'; L(mask, a.inputs[0]); L(w1, a.inputs[1]); mask = a.outputs[0]
        wv = _n(nt, 'ShaderNodeTexWave', Scale=fold_scale, Distortion=3., Detail=1.); wv.wave_type = 'BANDS'; wv.bands_direction = 'Z'
        L(oc, wv.inputs['Vector'])
        h = nt.nodes.new('ShaderNodeMath'); h.operation = 'MULTIPLY'; L(wv.outputs['Fac'], h.inputs[0]); L(mask, h.inputs[1])
        b2 = _n(nt, 'ShaderNodeBump', Strength=.5, Distance=.006); L(h.outputs[0], b2.inputs['Height']); L(nrm, b2.inputs['Normal'])
        nrm = b2.outputs['Normal']
    L(nrm, b.inputs['Normal'])
    r0 = b.inputs['Roughness'].default_value
    rn = _n(nt, 'ShaderNodeTexNoise', Scale=25.); L(oc, rn.inputs['Vector'])
    rr = _n(nt, 'ShaderNodeMapRange', **{'To Min': r0 - .12, 'To Max': min(1., r0 + .12)}); L(rn.outputs['Fac'], rr.inputs['Value'])
    if not b.inputs['Base Color'].links:  # soft dye/wear variation so large panels are not flat colour
        import rbx_char; rbx_char.vary(m, 'Base Color', 7, .06)
    L(rr.outputs['Result'], b.inputs['Roughness'])
    return m


def metal(C, name, rgb, rough=.3):
    m = C.mat(name, rgb, rough, 0); m.node_tree.nodes['Principled BSDF'].inputs['Metallic'].default_value = 1.; return m


def dashes(name, pts, m, cross=.003, dash=.011, gap=.007):
    """Running stitch (or zipper teeth): short boxes along a world-space polyline, one plain mesh so it joins cleanly."""
    bm = bmesh.new()
    for a, b in zip(pts, pts[1:]):
        a, b = Vector(a), Vector(b); d = b - a; n = int(d.length // (dash + gap))
        q = d.normalized().to_track_quat('Z', 'Y').to_matrix().to_4x4()
        for i in range(n):
            c = a + d.normalized() * ((i + .5) * (dash + gap))
            bmesh.ops.create_cube(bm, size=1, matrix=Matrix.Translation(c) @ q @ Matrix.Diagonal((cross, cross, dash, 1)))
    me = bpy.data.meshes.new(name); bm.to_mesh(me); bm.free(); me.materials.append(m)
    o = bpy.data.objects.new(name, me); bpy.context.collection.objects.link(o); return o


def join(target, objs):
    bpy.ops.object.select_all(action='DESELECT'); bpy.context.view_layer.objects.active = target
    if target.modifiers.get('bv'): bpy.ops.object.modifier_apply(modifier='bv')  # bevel the block alone: on tiny trim it clamps into degenerate faces
    for o in objs: o.select_set(True)
    target.select_set(True); bpy.context.view_layer.objects.active = target
    bpy.ops.object.join()
    return target


def _lighter(rgb, k=1.5): return tuple(min(1., c * k + .08) for c in rgb)


def torso(C, P, look, U, tz0, tz1, TB, top):
    """Garment geometry on the rigid torso (bone-parented separately; the torso block is the body under it)."""
    style = look.get('top', 'tshirt'); yf, yb = -U / 2, U / 2
    acc_c = look.get('accent', (.95, .95, .95)); thread = C.mat('thread', _lighter(look['shirt']), .8, 0)
    rib = fabric(C.mat('rib', acc_c if style == 'jacket' else look['shirt'], .75, 0, .25), rib=True)
    out = []
    if style == 'jacket':
        # open jacket shell: two front panels standing proud of the inner shirt (visible thickness at the opening)
        x0, x1 = .072, U + .01
        for sd in (-1, 1):
            out.append(C.box('panel', (sd * (x0 + x1) / 2, yf - .006, (tz0 + .05 + tz1) / 2), (x1 - x0, .02, tz1 - tz0 - .05), top, .006))
            out.append(C.box('hem', (sd * (x0 + U + .012) / 2, 0, tz0 + .025), (U + .012 - x0, U + .024, .054), rib, .008))
            teeth = metal(C, 'zipteeth', (.78, .78, .74))
            out.append(dashes('teeth', [(sd * (x0 + .002), yf - .017, tz1 - .035), (sd * (x0 + .002), yf - .017, tz0 + .056)], teeth, .006, .0035, .0022))
            out.append(dashes('stitch', [(sd * (x0 + .014), yf - .0165, tz1 - .04), (sd * (x0 + .014), yf - .0165, tz0 + .06)], thread))
            out.append(dashes('stitch', [(sd * (x0 + .016), yf - .0165, tz0 + .058), (sd * (U + .002), yf - .0165, tz0 + .058)], thread))
            trim = C.mat('welt', look.get('sleeve', (.93, .93, .9)), .55, .1)
            out.append(C.box('welt', (sd * .17, yf - .019, tz0 + .16), (.02, .008, .11), trim, .004, (0, sd * .3, 0)))
        out.append(C.box('hem', (0, yb - .006, tz0 + .025), (.16, .036, .054), rib, .008))  # back of the split hem band
        out.append(dashes('stitch', [(-U + .02, yb + .0015, tz1 - .1), (U - .02, yb + .0015, tz1 - .1)], thread))  # back yoke seam
        # ribbed stand collar wrapping the back of the neck, ends meeting the lapel line in front
        pts = [Vector((.095 * math.cos(a), .02 + .085 * math.sin(a), tz1 + .012)) for a in (math.radians(235 - 290 * i / 14) for i in range(15))]
        out.append(C.to_mesh(C.curve_tube('collar', pts, [.022] * 15, rib)))
    elif style in ('hoodie', 'duck_hoodie'):
        out.append(C.box('hem', (0, 0, tz0 + .028), (2 * U + .016, U + .016, .056), rib, .01))
        kp = C.box('pocket', (0, yf - .006, tz0 + .145), (.30, .012, .13), top, .008); out.append(kp)
        out.append(dashes('stitch', [(-.14, yf - .0125, tz0 + .2), (.14, yf - .0125, tz0 + .2)], thread))
        for sd in (-1, 1):  # slanted hand openings
            out.append(dashes('stitch', [(sd * .14, yf - .0125, tz0 + .2), (sd * .145, yf - .0125, tz0 + .09)], thread))
        # hood: thick roll around the back of the neck + drape down the back
        pts = [Vector((.15 * math.cos(a), .03 + .12 * math.sin(a), tz1 + .035)) for a in (math.radians(240 - 300 * i / 16) for i in range(17))]
        out.append(C.to_mesh(C.curve_tube('hood', pts, [.04 + .012 * math.sin(math.pi * i / 16) for i in range(17)], top)))
        out.append(C.box('hood_drape', (0, yb + .014, tz1 - .07), (.3, .022, .15), top, .03))
        acc = C.mat('cord', acc_c, .5)
        for sd in (-1, 1):
            cp = [Vector((sd * (.035 + .004 * i), yf - .012 - .002 * math.sin(i), tz1 + .005 - .03 * i)) for i in range(5)]
            out.append(C.to_mesh(C.curve_tube('string', cp, [.0045] * 5, acc)))
            out.append(C.box('aglet', cp[-1] - Vector((0, 0, .012)), (.009, .009, .022), metal(C, 'aglet', (.85, .85, .82)), .003))
    else:  # t-shirt: hem stitch front and back
        for y in (yf - .0015, yb + .0015):
            out.append(dashes('stitch', [(-U + .02, y, tz0 + .03), (U - .02, y, tz0 + .03)], thread))
    if look.get('bottom', 'pants') == 'pants' and style in ('jacket', 'tshirt_tucked'):
        belt = C.mat('belt', look.get('belt', (.14, .09, .06)), .45, .2)
        out.append(C.box('belt', (0, 0, tz0 + .019), (2 * U + .012, U + .012, .03), belt, .004))
        out.append(C.box('buckle', (0, yf - .009, tz0 + .019), (.045, .006, .028), metal(C, 'buckle', (.8, .78, .7)), .003))
    for o in out: P(o, TB)
    return out


def arm(C, o, start, d, L, U, look, cuff_m, long_sleeve):
    """Ribbed cuff / sleeve hem as a proud ring, joined into the arm block."""
    t0, t1 = (.74, .8) if long_sleeve else (.355, .41)
    ring = C.zoned_box('cuff', start + d * (t0 * L), d, (t1 - t0) * L, U * .98 + .014, U * .98 + .014, [(1, cuff_m)], .005)
    ring.modifiers.clear(); trim = [ring]
    if long_sleeve:  # shoulder seam: a stitch ring just below the shoulder pivot
        R = Vector(d).to_track_quat('Z', 'Y').to_matrix(); ax, ay = R.col[0], R.col[1]; h = U * .49 + .0015
        c = start + d * (.06 * L); sq = [c + ax * sx * h + ay * sy * h for sx, sy in ((-1, -1), (1, -1), (1, 1), (-1, 1), (-1, -1))]
        trim.append(dashes('seam', sq, C.mat('thread_s', _lighter(look.get('sleeve', look['shirt']), 1.1), .8, 0)))
    join(o, trim)


def leg(C, o, t0, d, L, U, look, m):
    """Trouser hem, side seam, pocket opening and a sneaker (sole, toe cap, tongue, laces, heel tab), joined into the leg block."""
    sg = 1 if t0.x >= 0 else -1; yf = t0.y - U * .49; base = t0 + d * L; parts = []
    pants = look.get('bottom', 'pants') == 'pants'
    if pants:
        hem = C.zoned_box('hem', t0 + d * (.79 * L), d, .03 * L, U * .98 + .012, U * .98 + .012, [(1, m['bot'])], .004); hem.modifiers.clear(); parts.append(hem)
        parts.append(dashes('seam', [t0 + Vector((sg * (U * .49 + .001), 0, -.04)), base + Vector((sg * (U * .49 + .001), 0, .12))], m['thread']))
        parts.append(dashes('pocket', [Vector((t0.x - sg * .01, yf - .001, t0.z - .02)), Vector((t0.x + sg * U * .47, yf - .001, t0.z - .11))], m['thread']))
    W = U * .98
    parts += [C.box('sole', base + Vector((0, -.03, .014)), (W + .02, W + .075, .036), m['sole'], 0),
              C.box('toe', base + Vector((0, yf - t0.y - .012, .0525)), (W - .01, .045, .03), m['shoe'], 0),
              C.box('tongue', base + Vector((0, yf - t0.y - .002, .078)), (U * .42, .008, .03), m['shoe'], 0),
              C.box('heel', base + Vector((0, U * .49 + .002, .066)), (U * .3, .008, .04), m['acc'], 0)]
    for i, z in enumerate((.074, .084)):
        for s in (-1, 1):
            parts.append(C.box('lace', base + Vector((0, yf - t0.y - .009 - s * .0013, z)), (U * .34, .005, .005), m['lace'], 0, (0, s * .18, 0)))
    for p in parts: p.modifiers.clear()
    join(o, parts)
