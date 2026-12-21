# Design C - "Roblox-premium": blocky-rounded R15 proportions, modern layered-UGC clothing.
# Everything is lofted from superellipse cross-sections along paths, so garments are separate puffed shells
# (solidify = fabric thickness) with folds baked into the geometry and fold-cavity shading baked into vertex colour.
# Face = dynamic-head sculpt (brow ridge, nose bump) + projected decal eyes/mouth + 3D eyelids and brows.
# Hair = many tapered lock-clumps grown over the scalp with a BVH, each with a sway phase (sway(root, t)).
# API: build(name, spec) -> root empty; set_expression(root, 'neutral'|'angry'|'happy'); sway(root, t)
import bpy, bmesh, math, random
import numpy as np
from mathutils import Vector
from mathutils.bvhtree import BVHTree

TAU = math.tau
_S = {}  # root name -> state


def g(x, m, s):
    return math.exp(-((x - m) / s) ** 2)


def lerp(a, b, t):
    return tuple(a[i] + (b[i] - a[i]) * t for i in range(3))


def shade(c, fold, k=4.):
    f = min(1.25, max(.55, 1 + fold * k)); return tuple(min(1, x * f) for x in c)


def spline(pts, n):  # Catmull-Rom through control points
    P = [Vector(p) for p in pts]; P = [P[0] * 2 - P[1]] + P + [P[-1] * 2 - P[-2]]; out = []
    for i in range(n):
        u = i / (n - 1) * (len(P) - 3); k = min(int(u), len(P) - 4); t = u - k
        a, b, c, d = P[k:k + 4]
        out.append(.5 * ((2 * b) + (-a + c) * t + (2 * a - 5 * b + 4 * c - d) * t * t + (-a + 3 * b - 3 * c + d) * t ** 3))
    return out


# ---------------------------------------------------------------- geometry accumulator
class Geo:
    def __init__(s, attrs=()):
        s.v, s.f, s.fu, s.c = [], [], [], []; s.at = {a: [] for a in attrs}

    def _attr(s, attr, t):
        for nm, L in s.at.items():
            a = (attr or {}).get(nm, 0.); L.append(a(t) if callable(a) else a)

    def loft(s, path, prof, segs=32, n=2., ref=(0, -1, 0), refs=None, cap0=True, cap1=True, col=None, attr=None):
        N = len(path); base = len(s.v); ref = Vector(ref)
        for i, p in enumerate(path):
            t = i / (N - 1); T = (path[min(i + 1, N - 1)] - path[max(i - 1, 0)]).normalized()
            r = Vector(refs[i]) if refs else ref; A = r - T * r.dot(T)
            A = A.normalized() if A.length > 1e-6 else Vector((0, 0, 1)); B = A.cross(T)
            for j in range(segs):
                th = TAU * j / segs; c, sn = math.cos(th), math.sin(th)
                x = math.copysign(abs(c) ** (2 / n), c); y = math.copysign(abs(sn) ** (2 / n), sn)
                rx, ry, fold = prof(t, th); k = 1 + fold
                s.v.append(p + B * (x * rx * k) + A * (y * ry * k)); s.c.append(col(t, th, fold) if col else (1, 1, 1)); s._attr(attr, t)
        for i in range(N - 1):
            for j in range(segs):
                a = base + i * segs + j; b = base + i * segs + (j + 1) % segs
                s.f.append((a, b, b + segs, a + segs)); u0, u1 = i / (N - 1), (i + 1) / (N - 1); v0, v1 = j / segs, (j + 1) / segs
                s.fu.append(((u0, v0), (u0, v1), (u1, v1), (u1, v0)))
        for cap, i, t in ((cap0, 0, 0.), (cap1, N - 1, 1.)):
            if not cap: continue
            ci = len(s.v); ring = [base + i * segs + j for j in range(segs)]
            s.v.append(sum((s.v[k] for k in ring), Vector()) / segs); s.c.append(s.c[ring[0]]); s._attr(attr, t)
            for j in range(segs):
                s.f.append((ring[j], ring[(j + 1) % segs], ci)); s.fu.append(((t, j / segs), (t, (j + 1) / segs), (t, .5)))
        return s

    def decal(s, bvh, O, U, V, D, outline, off, col, rings=3, attr=None):
        """Project a star-shaped 2D outline onto a surface (ray along D from plane O,U,V)."""
        O, U, V, D = Vector(O), Vector(U), Vector(V), Vector(D)
        cu = sum(p[0] for p in outline) / len(outline); cv = sum(p[1] for p in outline) / len(outline)

        def P(u, v):
            o = O + U * u + V * v - D * 1.5; loc, nrm, _, _ = bvh.ray_cast(o, D, 4.)
            if loc is None: loc, nrm, _, _ = bvh.find_nearest(o + D * 1.5)  # off-surface miss: clamp to nearest
            return loc + nrm.normalized() * off
        base = len(s.v); m = len(outline)
        s.v.append(P(cu, cv)); s.c.append(col); s._attr(attr, 0)
        for k in range(1, rings + 1):
            f = k / rings
            for (u, v) in outline:
                s.v.append(P(cu + (u - cu) * f, cv + (v - cv) * f)); s.c.append(col); s._attr(attr, 0)
        for j in range(m):
            s.f.append((base, base + 1 + j, base + 1 + (j + 1) % m)); s.fu.append(((0, 0),) * 3)
        for k in range(1, rings):
            a0, b0 = base + 1 + (k - 1) * m, base + 1 + k * m
            for j in range(m):
                s.f.append((a0 + j, b0 + j, b0 + (j + 1) % m, a0 + (j + 1) % m)); s.fu.append(((0, 0),) * 4)
        return s

    def stitches(s, bvh, O, U, V, D, poly, off, col, dash=.013, gap=.011, w=.0035):
        pts = [Vector((p[0], p[1], 0)) for p in poly]
        for a, b in zip(pts, pts[1:]):
            L = (b - a).length; d = (b - a) / L; nrm = Vector((-d.y, d.x, 0)) * w; x = 0.
            while x + dash < L:
                p0, p1 = a + d * x, a + d * (x + dash)
                s.decal(bvh, O, U, V, D, [tuple(p0 - nrm)[:2], tuple(p1 - nrm)[:2], tuple(p1 + nrm)[:2], tuple(p0 + nrm)[:2]], off, col, rings=1)
                x += dash + gap
        return s

    def obj(s, name, mat, root, sub=1, solid=0., solid_off=-1., smooth=True):
        me = bpy.data.meshes.new(name); me.from_pydata([tuple(v) for v in s.v], [], s.f)
        uv = me.uv_layers.new(name='UVMap'); uv.data.foreach_set('uv', [c for fu in s.fu for p in fu for c in p])
        ca = me.color_attributes.new('Col', 'FLOAT_COLOR', 'POINT'); ca.data.foreach_set('color', [x for c in s.c for x in (*c[:3], 1.)])
        for nm, L in s.at.items():
            me.attributes.new(nm, 'FLOAT', 'POINT').data.foreach_set('value', L)
        bm = bmesh.new(); bm.from_mesh(me); bmesh.ops.recalc_face_normals(bm, faces=bm.faces); bm.to_mesh(me); bm.free()
        if smooth: me.shade_smooth()
        me.materials.append(mat); o = bpy.data.objects.new(name, me); bpy.context.scene.collection.objects.link(o); o.parent = root
        if solid:
            m = o.modifiers.new('thick', 'SOLIDIFY'); m.thickness = solid; m.offset = solid_off; m.use_even_offset = True
        if sub:
            m = o.modifiers.new('sub', 'SUBSURF'); m.levels = m.render_levels = sub
        return o


# ---------------------------------------------------------------- materials (base colour always from 'Col')
def _in(n, k, v):
    if k in n.inputs: n.inputs[k].default_value = v


def mat(name, rough=.8, sheen=0., coat=0., bump='none', bs=.15, metal=0., sss=0., aniso=0.):
    m = bpy.data.materials.new(name)
    try: m.use_nodes = True
    except Exception: pass
    N, L = m.node_tree.nodes, m.node_tree.links; b = next(n for n in N if n.type == 'BSDF_PRINCIPLED')
    a = N.new('ShaderNodeAttribute'); a.attribute_name = 'Col'; L.new(a.outputs['Color'], b.inputs['Base Color'])
    _in(b, 'Roughness', rough); _in(b, 'Sheen Weight', sheen); _in(b, 'Sheen Roughness', .35); _in(b, 'Coat Weight', coat); _in(b, 'Coat Roughness', .15)
    _in(b, 'Metallic', metal)
    if sss:
        _in(b, 'Subsurface Weight', sss); _in(b, 'Subsurface Radius', (1., .45, .3)); _in(b, 'Subsurface Scale', .02)
    if aniso:
        _in(b, 'Anisotropic', aniso); tg = N.new('ShaderNodeTangent'); tg.direction_type = 'UV_MAP'; tg.uv_map = 'UVMap'; L.new(tg.outputs[0], b.inputs['Tangent'])
    if bump != 'none':
        tc = N.new('ShaderNodeTexCoord'); w = N.new('ShaderNodeTexWave'); nz = N.new('ShaderNodeTexNoise'); add = N.new('ShaderNodeMath'); bp = N.new('ShaderNodeBump')
        src = tc.outputs['UV'] if bump == 'strand' else tc.outputs['Object']
        L.new(src, w.inputs['Vector']); L.new(src, nz.inputs['Vector']); nz.inputs['Scale'].default_value = 320; _in(nz, 'Detail', 3.)
        w.wave_type = 'BANDS'; w.bands_direction = {'knit': 'X', 'twill': 'DIAGONAL', 'nylon': 'Z', 'strand': 'Y', 'leather': 'Z'}[bump]
        w.inputs['Scale'].default_value = {'knit': 260, 'twill': 210, 'nylon': 30, 'strand': 14, 'leather': 5}[bump]
        _in(w, 'Distortion', 2. if bump == 'strand' else .4)
        L.new(w.outputs['Fac'], add.inputs[0]); L.new(nz.outputs['Fac'], add.inputs[1]); L.new(add.outputs[0], bp.inputs['Height'])
        bp.inputs['Strength'].default_value = bs; _in(bp, 'Distance', .3); L.new(bp.outputs['Normal'], b.inputs['Normal'])
    return m


# ---------------------------------------------------------------- presets
CAST = {
    'hero': dict(h=1., bw=1., bd=1., belly=0., skin=(.86, .6, .45), eye=(.35, .16, .05),
                 top='hoodie', top_col=(.95, .38, .07), top_acc=(.98, .93, .85),
                 pants=(.06, .065, .07), stripe=(.92, .92, .9), cuff='jogger',
                 shoe=(.96, .95, .93), shoe_acc=(.95, .38, .07), boot=False,
                 hair='swoop', hair_root=(.035, .025, .025), hair_tip=(.22, .12, .07), streak=(.85, .2, .05)),
    'rival': dict(h=1.1, bw=1.16, bd=1.05, belly=0., skin=(.55, .36, .25), eye=(.1, .2, .45),
                  top='bomber', top_col=(.04, .07, .19), top_acc=(.85, .62, .15), tee=(.02, .02, .025),
                  pants=(.16, .16, .17), stripe=(.75, .08, .07), cuff='wide',
                  shoe=(.03, .03, .035), shoe_acc=(.75, .08, .07), boot=True,
                  hair='spike', hair_root=(.55, .56, .6), hair_tip=(.95, .96, .98), streak=(.2, .45, .95)),
    'friend': dict(h=.88, bw=1.06, bd=1.25, belly=.12, skin=(.95, .74, .6), eye=(.12, .3, .15),
                   top='puffer', top_col=(.98, .72, .08), top_acc=(.15, .5, .45),
                   pants=(.24, .38, .55), stripe=None, cuff='rolled',
                   shoe=(.92, .92, .9), shoe_acc=(.15, .5, .45), boot=False,
                   hair='curly', hair_root=(.32, .08, .03), hair_tip=(.85, .4, .14), streak=(.95, .5, .65)),
}
HEAD = dict(c=Vector((0, 0, 1.885)), hw=.3, hd=.28, hh=.27)


# ---------------------------------------------------------------- body pieces
def _bvh(o):
    bpy.context.view_layer.update(); dg = bpy.context.evaluated_depsgraph_get()
    return BVHTree.FromObject(o, dg)


def head(st, root):
    c, hw, hd, hh = HEAD['c'], HEAD['hw'], HEAD['hd'], HEAD['hh']; sk = st['sp']['skin']
    path = [c + Vector((0, 0, hh - 2 * hh * i / 39)) for i in range(40)]

    def prof(t, th):
        e = (max(0., 1 - abs(2 * t - 1) ** 3)) ** (1 / 3); z = hh - 2 * hh * t
        jaw = 1 - .1 * max(0., (t - .62) / .38) ** 1.5; front = g(th, math.pi / 2, .55)
        fold = .035 * g(z, .085, .035) * front - .012 * g(z, .03, .025) * front + .045 * g(z, -.03, .03) * g(th, math.pi / 2, .1)
        fold += .02 * g(z, -.075, .04) * (g(th, math.pi / 2 - .55, .3) + g(th, math.pi / 2 + .55, .3))  # cheeks
        return hw * max(e, .02) * jaw, hd * max(e, .02) * jaw, fold
    return Geo().loft(path, prof, segs=64, n=2.4, col=lambda t, th, f: sk).obj('head', st['m']['skin'], root, sub=2)


def limb(geo, path, R, segs=40, n=2.4, col=None, round0=.12, round1=.0, fold=None, cap=(True, True), ry=None):
    def prof(t, th):
        r = R(t); e = 1.
        if round0 and t < round0: e = (1 - (1 - t / round0) ** 3) ** (1 / 3)
        if round1 and t > 1 - round1: e = (1 - ((t - 1 + round1) / round1) ** 3) ** (1 / 3)
        e = max(e, .3); return r * e, (ry(t) if ry else r) * e, fold(t, th) if fold else 0.
    return geo.loft(path, prof, segs=segs, n=n, col=col, cap0=cap[0], cap1=cap[1])


def build(name, spec='hero'):
    sp = dict(CAST[spec]) if isinstance(spec, str) else dict(spec)
    root = bpy.data.objects.new(name, None); bpy.context.scene.collection.objects.link(root)
    st = _S[name] = dict(sp=sp, root=root, face=[], hair=[])
    st['m'] = M = dict(
        skin=mat(name + '_skin', .45, sss=.15), knit=mat(name + '_knit', .9, .6, bump='knit', bs=.25),
        nylon=mat(name + '_nylon', .38, .25, .15, bump='nylon', bs=.04), twill=mat(name + '_twill', .85, .4, bump='twill', bs=.22),
        rubber=mat(name + '_rub', .55), leather=mat(name + '_lea', .3, coat=.4, bump='leather', bs=.02),
        gloss=mat(name + '_dec', .22, coat=.3), metal=mat(name + '_met', .25, metal=1.),
        hair=mat(name + '_hair', .36, coat=.25, bump='strand', bs=.35, aniso=.5))
    bw, bd, top = sp['bw'], sp['bd'], sp['top']; tc, ta = sp['top_col'], sp['top_acc']
    cloth = M['nylon'] if top in ('bomber', 'puffer') else M['knit']
    st['head'] = head(st, root); hb = _bvh(st['head'])

    # neck + hands (skin)
    sk = Geo(); limb(sk, spline([(0, 0, 1.5), (0, 0, 1.72)], 6), lambda t: .085, col=lambda *a: sp['skin'], round0=0)
    for sx in (-1, 1):
        wx = sx * (.62 * bw); hp = spline([(wx, -.01, .99), (wx + sx * .01, -.02, .86), (wx + sx * .005, -.03, .76)], 12)
        limb(sk, hp, lambda t: .062 - .012 * t, col=lambda *a: sp['skin'], round0=.2, round1=.25, ry=lambda t: .045,
             fold=lambda t, th: -.09 * (t > .45) * sum(g(math.cos(th), q, .06) for q in (-.33, 0, .33)), n=3.)
        limb(sk, spline([(wx - sx * .045, -.04, .9), (wx - sx * .06, -.08, .84), (wx - sx * .055, -.1, .8)], 8), lambda t: .024,
             col=lambda *a: sp['skin'], round0=.3, round1=.3)
    sk.obj('skin', M['skin'], root, sub=1)

    # ---- top garment: torso shell
    W, D, belly = .43 * bw, .23 * bd, sp['belly']; puff = top == 'puffer'; hem = .84

    def tcol(t, th, f):
        c = tc
        if top == 'bomber':
            if t < .3 and abs(th - math.pi / 2) < .32 * (1 - t / .3): c = sp['tee']
            if t > .9 and .94 < t < .965: c = ta
        if top == 'hoodie' and t > .9: c = shade(tc, -.06)
        return shade(c, f, 3.5)

    def tprof(t, th):
        rnd = (1 - (1 - min(1, t / .13)) ** 3) ** (1 / 3)
        w = W * (1 + .03 * math.sin(t * math.pi)) * (.32 + .68 * rnd) * (1 + .04 * puff)
        d = D * (1 + belly * g(t, .7, .25)) * (.55 + .45 * rnd) * (1 + .08 * puff)
        f = .015 * math.sin(5 * th + 7 * t) * t + .04 * math.sin(9 * th + 3) * g(t, .85, .045)
        if puff: f = .07 * abs(math.sin(t * math.pi * 6)) - .03
        if t > .91: f = -.035 + .012 * math.sin(th * 36)
        return w, d, f
    to = Geo().loft(spline([(0, 0, 1.6), (0, 0, 1.2), (0, 0, hem)], 30), tprof, segs=72, n=2.8, col=tcol, cap0=False, cap1=False) \
        .obj('top', cloth, root, sub=1, solid=.022)
    # sleeves
    sl = Geo()
    for sx in (-1, 1):
        ap = spline([(sx * .47 * bw, 0, 1.58), (sx * .56 * bw, .015, 1.4), (sx * .6 * bw, .02, 1.2), (sx * .62 * bw, -.01, 1.0)], 26)

        def sprof(t, th, sx=sx):
            r = .128 * (1 - .15 * t) * (1 + .06 * puff); inner = math.pi if sx > 0 else 0.
            f = .07 * math.sin(t * 62) * g(t, .55, .09) * (.55 + .45 * math.cos(th - inner)) + .02 * math.sin(3 * th + 11 * t)
            if puff: f = .08 * abs(math.sin(t * math.pi * 5)) - .03
            if t > .88: r, f = .095, .012 * math.sin(th * 28)
            rnd = (1 - (1 - min(1, t / .14)) ** 3) ** (1 / 3)
            return r * max(rnd, .45), r * max(rnd, .45), f
        sl.loft(ap, sprof, segs=48, n=2.4, col=lambda t, th, f: shade(ta if (top == 'bomber' and .91 < t < .94) else tc, f, 3.5), cap1=False,
                ref=(0, -1, 0))
    sl.obj('sleeves', cloth, root, sub=1, solid=.02)
    tb = _bvh(to)
    F = dict(O=(0, -1, 0), U=(1, 0, 0), V=(0, 0, 1), D=(0, 1, 0))
    det = Geo(); met = Geo()
    if top == 'hoodie':
        # hood bunched behind the neck + drawstrings + kangaroo pocket + zip
        hp = [Vector((.16 * math.sin(a), .16 * math.cos(a) + .03, 1.6 + .02 * math.cos(a))) for a in np.linspace(-2.3, 2.3, 24)]
        Geo().loft(hp, lambda t, th: (.075 + .045 * math.sin(t * math.pi), .06 + .05 * math.sin(t * math.pi), .02 * math.sin(th * 5 + t * 9)),
                   segs=32, ref=(0, 0, 1), col=lambda t, th, f: shade(tc, f - .02, 3)).obj('hood', cloth, root, sub=1)
        Geo().loft(spline([(0, .26 * bd, 1.6), (0, .27 * bd, 1.45), (0, .25 * bd, 1.32)], 14),
                   lambda t, th: (.2 * (1 - .4 * t ** 2), .045 * (1 - t ** 2) + .01, .03 * math.sin(th * 4 + t * 6)), segs=32, n=3., ref=(0, 1, 0),
                   col=lambda t, th, f: shade(tc, f - .03, 3)).obj('hood_back', cloth, root, sub=1)
        for sx in (-1, 1):
            dp = spline([(sx * .06, -.2 * bd, 1.56), (sx * .075, -.255 * bd, 1.45), (sx * .07, -.26 * bd, 1.3)], 12)
            limb(det, dp, lambda t: .009, col=lambda *a: ta, round0=0, segs=10)
            limb(met, spline([dp[-1], dp[-1] + Vector((0, 0, -.05))], 4), lambda t: .011, col=lambda *a: (.75, .75, .78), round0=0, segs=10)
        pk = [(-.15, 1.14), (.15, 1.14), (.21, .94), (-.21, .94)]
        pg = Geo().decal(tb, **F, outline=pk, off=.004, col=shade(tc, -.02), rings=3); pg.obj('pocket', cloth, root, sub=0, solid=.014, solid_off=1)
        det.stitches(tb, **F, poly=[(-.13, 1.125), (.13, 1.125)], off=.02, col=ta)
        det.stitches(tb, **F, poly=[(-.19, .955), (.19, .955)], off=.02, col=ta)
        met.decal(tb, **F, outline=[(-.009, 1.56), (.009, 1.56), (.009, .87), (-.009, .87)], off=.024, col=(.55, .55, .58), rings=1)
        met.decal(tb, **F, outline=[(-.014, 1.5), (.014, 1.5), (.012, 1.43), (-.012, 1.43)], off=.03, col=(.8, .8, .82), rings=1)
    else:
        # ribbed collar ring
        cp = [Vector((.15 * bw * math.sin(a), .13 * math.cos(a), 1.58 + .02 * math.cos(a))) for a in np.linspace(0, TAU, 33)[:-1]]
        cp.append(cp[0])
        tall = .06 if puff else .035
        Geo().loft(cp, lambda t, th: (.03, tall, .01 * math.sin(t * 150)), segs=16, ref=(0, 0, 1), cap0=False, cap1=False,
                   col=lambda t, th, f: shade(ta if top == 'bomber' else tc, f, 2)).obj('collar', cloth, root, sub=1)
        z0 = 1.5 if top == 'bomber' else 1.55
        met.decal(tb, **F, outline=[(-.008, z0), (.008, z0), (.008, hem + .02), (-.008, hem + .02)], off=.008, col=(.6, .6, .62), rings=1)
        if top == 'bomber':
            star = [(.17 + (.045 if k % 2 == 0 else .02) * math.sin(k * math.pi / 5), 1.38 + (.045 if k % 2 == 0 else .02) * math.cos(k * math.pi / 5)) for k in range(10)]
            Geo().decal(tb, **F, outline=star, off=.004, col=(1., .72, .25), rings=3).obj('emblem', M['metal'], root, sub=0, solid=.008, solid_off=1)
            det.stitches(tb, **F, poly=[(.1, 1.31), (.24, 1.31)], off=.012, col=ta)
    # ---- pants
    pc = sp['pants']; pg = Geo(); lx = .2 * bw
    limb(pg, spline([(0, 0, 1.0), (0, 0, .8)], 10), lambda t: W * .98, ry=lambda t: D * .98 * (1 + belly * .5), n=2.8, round0=0, col=lambda *a: pc,
         cap=(False, True))
    for sx in (-1, 1):
        lp = spline([(sx * lx, 0, .95), (sx * lx, .0, .55), (sx * lx, -.005, .14)], 30); outer = 0. if sx > 0 else math.pi

        def pprof(t, th, sx=sx, outer=outer):
            cf = sp['cuff']; r = .16 + .02 * g(t, .45, .2) if cf != 'jogger' else .158 - .03 * t
            f = .05 * math.sin(t * 55) * g(t, .5, .07) * (.6 + .4 * math.cos(th - math.pi / 2)) + .02 * math.sin(2 * th + 13 * t)
            f += .07 * math.sin(t * 80 + 2 * math.sin(2 * th)) * max(0, (t - .72) / .28) * (cf != 'rolled')
            if cf == 'jogger' and t > .93: r, f = .105, .01 * math.sin(th * 26)
            if cf == 'rolled' and t > .86: r, f = .19, .03 * math.sin(th * 3) + (.02 if t > .93 else 0)
            if cf == 'wide': r += .012 * t
            return r, r * .95, f

        def pcol(t, th, f, outer=outer):
            c = pc
            if sp['stripe'] and abs(math.atan2(math.sin(th - outer), math.cos(th - outer))) < .16 and t < .92: c = sp['stripe']
            if sp['cuff'] == 'rolled' and t > .86: c = shade(pc, .12)
            return shade(c, f, 3.)
        pg.loft(lp, pprof, segs=48, n=2.4, col=pcol, cap0=False, cap1=False)
    po = pg.obj('pants', M['twill'], root, sub=1, solid=.018); pb = _bvh(po)
    for sx in (-1, 1):  # cargo pocket with flap on outer thigh
        S = dict(O=(sx, 0, 0), U=(0, -sx, 0), V=(0, 0, 1), D=(-sx, 0, 0))
        Geo().decal(pb, **S, outline=[(-.07, .7), (.07, .7), (.065, .5), (-.065, .5)], off=.004, col=shade(pc, -.05), rings=2) \
            .obj('cargo%d' % sx, M['twill'], root, sub=0, solid=.016, solid_off=1)
        Geo().decal(pb, **S, outline=[(-.075, .73), (.075, .73), (.075, .67), (0, .65), (-.075, .67)], off=.024, col=shade(pc, .1), rings=2) \
            .obj('flap%d' % sx, M['twill'], root, sub=0, solid=.01, solid_off=1)
        det.stitches(pb, **S, poly=[(-.06, .52), (.06, .52)], off=.024, col=shade(pc, .9) if sum(pc) < .5 else shade(pc, -.4))
    # ---- shoes
    shg = Geo(); sole = Geo(); sc, sa = sp['shoe'], sp['shoe_acc']
    for sx in (-1, 1):
        x = sx * lx; fp = spline([(x, .13, .075), (x, -.04, .07), (x, -.22, .055)], 20)

        def shp(t, th):
            r = 1 - max(0, (t - .8) / .2) ** 2 * .6 - max(0, (.12 - t) / .12) ** 2 * .4
            return .088 * r, .07 * (1 - .35 * t) * r + .02, .02 * g(t, .82, .05)

        def shcol(t, th, f):
            side = abs(math.cos(th)) > .55 and .3 < t < .72
            return shade(sa if side or t > .86 else sc, f, 3)
        shg.loft(fp, shp, segs=36, n=2.8, ref=(0, 0, 1), col=shcol)
        sole.loft(spline([(x, .145, .025), (x, -.24, .025)], 14), lambda t, th: (.1 * (1 - .4 * max(0, (t - .82) / .18) ** 2), .028, 0),
                  segs=32, n=4., ref=(0, 0, 1), col=lambda *a: (.95, .95, .93) if not sp['boot'] else (.05, .05, .05))
        if sp['boot']:
            limb(shg, spline([(x, .03, .3), (x, .03, .08)], 10), lambda t: .105, col=lambda t, th, f: shade(sc if t > .15 else sa, f), round0=0,
                 fold=lambda t, th: .04 * math.sin(t * 40) * (t < .3), cap=(False, False))
    so = shg.obj('shoes', M['leather' if sp['boot'] else 'rubber'], root, sub=1); sole.obj('soles', M['rubber'], root, sub=1)
    sb = _bvh(so)
    for sx in (-1, 1):
        x = sx * lx
        for k in range(4):
            yy = -.02 - k * .035
            det.decal(sb, O=(0, 0, 1), U=(1, 0, 0), V=(0, 1, 0), D=(0, 0, -1), outline=[(x - .04, yy - .008), (x + .04, yy - .008), (x + .04, yy + .008), (x - .04, yy + .008)],
                      off=.006, col=sa if sp['boot'] else (.97, .97, .97), rings=1)
    det.obj('details', M['knit'], root, sub=1, solid=.004)
    met.obj('metal', M['metal'], root, sub=0, solid=.004)
    st['hb'] = hb
    hair(st, root, hb)
    set_expression(root, 'neutral')
    root.scale = (sp['h'],) * 3
    return root


# ---------------------------------------------------------------- face
FACE = dict(O=(0, -1, 0), U=(1, 0, 0), V=(0, 0, 1), D=(0, 1, 0))


def set_expression(root, expr='neutral'):
    st = _S[root.name]; sp = st['sp']; hb = st['hb']; cz = HEAD['c'].z
    for o in st['face']:
        me = o.data; bpy.data.objects.remove(o, do_unlink=True); bpy.data.meshes.remove(me)
    angry, happy = expr == 'angry', expr == 'happy'
    dec, lid, brow = Geo(), Geo(), Geo()
    ex, ez, ew, eh = .108, cz + .0, .046, .064
    for sx in (-1, 1):
        cx = sx * ex; oval = lambda a, b, dx=0, dz=0, n=24: [(cx + dx + a * math.cos(TAU * k / n), ez + dz + b * math.sin(TAU * k / n)) for k in range(n)]
        dec.decal(hb, **FACE, outline=oval(ew, eh), off=.002, col=(.012, .01, .012))
        dec.decal(hb, **FACE, outline=oval(ew * .72, eh * .62, 0, -.016), off=.003, col=sp['eye'])
        dec.decal(hb, **FACE, outline=oval(ew * .42, eh * .4, 0, -.012), off=.0035, col=(.005, .005, .005))
        dec.decal(hb, **FACE, outline=oval(.014, .016, -sx * .015, .024, 12), off=.0045, col=(1, 1, 1))
        dec.decal(hb, **FACE, outline=oval(.007, .007, sx * .016, -.03, 10), off=.0045, col=(.9, .9, .95))
        # upper eyelid: skin shell with lash line; angry -> slanted heavy lid (inner side low)
        inner = -sx; lo = lambda u: ez + eh * (.62 if not angry else .05 + .55 * ((u - cx) * sx / ew + 1) / 2) - (.02 if happy else 0)
        us = np.linspace(cx - ew * 1.25, cx + ew * 1.25, 14)
        top = [(u, ez + eh * 1.12 * max(0., 1 - ((u - cx) / ew / 1.3) ** 2) ** .5 + eh * .05) for u in us[::-1]]; edge = [(u, lo(u) - .004 * (1 - ((u - cx) / ew / 1.25) ** 2)) for u in us]
        lid.decal(hb, **FACE, outline=edge + top, off=.004, col=shade(sp['skin'], -.04), rings=3)
        dec.decal(hb, **FACE, outline=[(u, v + .004) for u, v in edge] + [(u, v - .004) for u, v in edge[::-1]], off=.0085, col=(.02, .015, .015), rings=1)
        if happy:  # lower lid smile
            dec.decal(hb, **FACE, outline=[(u, ez - eh * .7 + 12 * (u - cx) ** 2) for u in us] + [(u, ez - eh * 1.3) for u in us[::-1]], off=.004,
                      col=sp['skin'], rings=2)
        # brow: thick tapered lock, inner end thick
        b_in, b_out = (cx - sx * .02, cz + (.045 if angry else .08)), (cx + sx * .07, cz + (.105 if angry else .095))
        bp = []
        for k in range(10):
            t = k / 9; u = b_in[0] + (b_out[0] - b_in[0]) * t; v = b_in[1] + (b_out[1] - b_in[1]) * t + (.012 if not angry else -.004) * math.sin(t * math.pi)
            loc, nrm, _, _ = hb.ray_cast(Vector((u, -1, v)), Vector((0, 1, 0)), 4.); bp.append(loc + nrm * .014)
        brow.loft(bp, lambda t, th: (.022 * (1 - .65 * t ** 1.5), .012 * (1 - .5 * t), 0), segs=12, ref=(0, -1, 0), refs=None,
                  col=lambda *a: sp['hair_root'] if sum(sp['hair_root']) < 1 else (.25, .25, .28))
    # mouth: neutral = confident smirk stroke; angry = open snarl with gritted teeth
    mz = cz - .125; w = .085 if angry else .06
    us = np.linspace(-w, w, 17)
    if angry:
        top = lambda u: mz + .02 - .03 * (u / w) ** 2; bot = lambda u: mz - .032 * (1 - (u / w) ** 2) ** .5 - .02 * (u / w) ** 2
    elif happy:
        top = lambda u: mz + .018 * (u / w) ** 2; bot = lambda u: mz - .035 * (1 - (u / w) ** 2) ** .7 + .018 * (u / w) ** 2
    else:
        c = lambda u: mz + .016 * (u / w) ** 2 + .07 * max(0, u) ** 2 * 3; top = lambda u: c(u) + .004 + .003 * (1 - (u / w) ** 2); bot = lambda u: c(u) - .004 - .003 * (1 - (u / w) ** 2)
    dec.decal(hb, **FACE, outline=[(u, top(u)) for u in us] + [(u, bot(u)) for u in us[::-1]], off=.002, col=(.22, .03, .04) if expr != 'neutral' else (.15, .04, .04), rings=3)
    if angry or happy:
        ui = us[2:-2]; mid = mz - .004
        dec.decal(hb, **FACE, outline=[(u, top(u) - .003) for u in ui] + [(u, max(mid + .002, top(u) - .02)) for u in ui[::-1]], off=.003, col=(.97, .96, .92), rings=2)
        if angry:
            dec.decal(hb, **FACE, outline=[(u, mid - .002) for u in ui] + [(u, max(bot(u) + .004, mid - .016)) for u in ui[::-1]], off=.003, col=(.93, .92, .88), rings=2)
            for u in np.linspace(-w * .6, w * .6, 6):
                dec.decal(hb, **FACE, outline=[(u - .0015, top(u) - .003), (u + .0015, top(u) - .003), (u + .0015, max(bot(u) + .004, mid - .016)), (u - .0015, max(bot(u) + .004, mid - .016))],
                          off=.0034, col=(.55, .45, .42), rings=1)
    else:  # smirk dimple
        dec.decal(hb, **FACE, outline=[(w + .008 + .006 * math.cos(a), mz + .03 + .008 * math.sin(a)) for a in np.linspace(0, TAU, 9)[:-1]], off=.002,
                  col=shade(sp['skin'], -.12), rings=1)
    M = st['m']; root_ = st['root']
    st['face'] = [dec.obj('face_dec', M['gloss'], root_, sub=0), lid.obj('face_lid', M['skin'], root_, sub=1, solid=.004, solid_off=1),
                  brow.obj('face_brow', M['hair'], root_, sub=1)]


# ---------------------------------------------------------------- hair
def hair(st, root, hb):
    sp = st['sp']; c, hh = HEAD['c'], HEAD['hh']; style = sp['hair']; rnd = random.Random({'swoop': 11, 'spike': 22, 'curly': 33}[style])

    def surf(d, off=0.):
        loc, nrm, _, _ = hb.ray_cast(c, Vector(d).normalized(), 2.); return loc + nrm.normalized() * off, nrm.normalized()

    def hl(az):  # hairline elevation (deg): high at the forehead, ear level at sides, nape at back
        f = max(0, math.cos(az)) ** 1.5; b = max(0, -math.cos(az)) ** 1.2
        return 36 * f - 8 * (1 - f - b) - 38 * b + (8 if style == 'spike' else 0) * (1 - f)

    def D(az, el):
        az, el = az, math.radians(el); return Vector((math.sin(az) * math.cos(el), -math.cos(az) * math.cos(el), math.sin(el)))
    # scalp cap (coverage under-layer)
    cap = Geo(); R, A = 12, 48; base = 0
    for i in range(R):
        for j in range(A):
            az = TAU * j / A; el = 86 - (86 - hl(az)) * i / (R - 1); p, _ = surf(D(az, el), .006); cap.v.append(p)
            fade = style == 'spike' and el < 40
            cap.c.append(lerp(sp['skin'], (.08, .08, .1), .6) if fade else sp['hair_root'])
    for i in range(R - 1):
        for j in range(A):
            a, b = i * A + j, i * A + (j + 1) % A; cap.f.append((a, b, b + A, a + A)); cap.fu.append(((0, 0),) * 4)
    cap.v.append(surf((0, 0, 1), .006)[0]); cap.c.append(sp['hair_root'])
    for j in range(A):
        cap.f.append((j, (j + 1) % A, len(cap.v) - 1)); cap.fu.append(((0, 0),) * 3)
    st['hair'].append(cap.obj('hair_cap', st['m']['hair'], root, sub=1))

    G = Geo(attrs=('hs', 'ph'))

    def lock(az, el, flow, L, w, t, droop=.6, lift=.03, hug=.5, curl=0., flip=0., zmin=-9, steps=14):
        p, n = surf(D(az, el), .012); v = Vector(flow); v = (v - n * v.dot(n)).normalized(); pts, refs = [p], [n]; ds = L / steps
        for i in range(1, steps + 1):
            s = i / steps
            v = (v + Vector((0, 0, -droop * ds * 6)) + n.cross(v) * curl * ds + n * flip * ds * 6 * (s > .6)).normalized(); q = p + v * ds
            loc, nrm, _, _ = hb.find_nearest(q); nrm = nrm.normalized(); want = .012 + lift * s; dd = (q - loc).dot(nrm)
            if s <= hug: q = loc + nrm * want
            elif dd < want * .7: q = loc + nrm * want * .7
            if q.z < zmin: q.z = zmin + (q.z - zmin) * .2
            v = (q - p).normalized(); p = q; n = nrm; pts.append(q); refs.append(nrm)
        if max((q - c).length for q in pts) > .46: return  # runaway lock (spike artifact): skip
        var = rnd.uniform(.8, 1.15); stk = rnd.random() < (.14 if style != 'curly' else .08); ph = rnd.uniform(0, TAU)
        col = lambda tt, th, f: shade(lerp(sp['streak'], sp['hair_tip'], tt * .5) if stk and tt > .25 else tuple(x * var for x in lerp(sp['hair_root'], sp['hair_tip'], tt ** 1.4)), f, 2.5)
        G.loft(pts, lambda tt, th: (w * 1.3 * (1 - tt ** 2) ** .7 * (1 + .3 * g(tt, .2, .2)) + .002, t * .75 * (1 - .6 * tt) + .002, .07 * math.cos(4 * th) * (abs(math.cos(th)) < .7)),
               segs=12, n=2., refs=refs, col=col, attr=dict(hs=lambda tt: tt, ph=ph))
    brow_z = c.z + .15
    if style == 'swoop':
        for k in range(26):  # fringe sweeps across the forehead to the right, tips flick
            az = rnd.uniform(-1.3, 1.1); el = rnd.uniform(32, 70)
            lock(az, el, (.45, -1, -.2), rnd.uniform(.24, .36), rnd.uniform(.05, .075), .02, droop=.5, lift=.035, hug=.45, flip=.5, zmin=brow_z)
        for k in range(16):  # crown volume swept forward
            az = rnd.uniform(-3, 3); el = rnd.uniform(62, 84)
            lock(az, el, (.3, -1, .4), rnd.uniform(.28, .38), .07, .025, droop=.3, lift=.09, hug=.35, flip=.4, zmin=brow_z + .03)
        for k in range(30):  # sides and back fall to the nape and flick out
            az = rnd.uniform(1.1, TAU - 1.3); el = rnd.uniform(10, 60)
            lock(az, el, (0, .3, -1), rnd.uniform(.22, .34), rnd.uniform(.055, .075), .02, droop=.6, lift=.035, hug=.7, flip=.35)
    elif style == 'spike':
        for k in range(46):  # swept-back spikes, rising tips
            az = rnd.uniform(-3.1, 3.1); el = rnd.uniform(38, 84); dirb = D(az, 0)
            fl = Vector((dirb.x * .4, 1., .8 if abs(az) < 1 else .3))
            lock(az, el, fl, rnd.uniform(.26, .42), rnd.uniform(.05, .07), .022, droop=-.55, lift=.14, hug=.25, flip=.3, steps=12)
    else:
        for k in range(120):  # dense short curls, big round silhouette
            az = rnd.uniform(-3.14, 3.14); el = rnd.uniform(hl(az) - 4, 88)
            fl = Vector((rnd.uniform(-1, 1), rnd.uniform(-1, 1), -.5))
            lock(az, el, fl, rnd.uniform(.15, .24), rnd.uniform(.04, .052), .04, droop=.2, lift=.08, hug=.2, curl=rnd.choice((-1, 1)) * rnd.uniform(9, 14),
                 zmin=brow_z if abs(az) < 1. else -9, steps=12)
    o = G.obj('hair_locks', st['m']['hair'], root, sub=1)
    me = o.data; co = np.zeros(len(me.vertices) * 3); me.vertices.foreach_get('co', co)
    st['hair'].append(o); st['rest'] = co.reshape(-1, 3)
    hs = np.zeros(len(me.vertices)); ph = np.zeros(len(me.vertices))
    me.attributes['hs'].data.foreach_get('value', hs); me.attributes['ph'].data.foreach_get('value', ph); st['hs'], st['ph'] = hs, ph
    st['amp'] = {'swoop': .075, 'spike': .04, 'curly': .05}[style]


def sway(root, t):
    """Secondary motion: tips lag the root (travelling wave along each lock), different phase per lock. t in seconds."""
    st = _S[root.name]; o = st['hair'][-1]; hs, ph, A = st['hs'], st['ph'], st['amp']; w = hs ** 1.8 * A
    ang = TAU * .7 * t + ph * .5 - 2.2 * hs
    d = np.stack([w * np.sin(ang), w * .5 * np.cos(ang * 1.3 + ph), -w * .2 * np.abs(np.sin(ang))], 1)
    o.data.vertices.foreach_set('co', (st['rest'] + d).ravel()); o.data.update()
