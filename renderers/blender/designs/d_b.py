"""Design B: anime cel-shaded 3D characters (Genshin / Guilty Gear Strive-like).

Everything is procedural mesh: lofted garments with sculpted folds, real fabric thickness, inverted-hull
outlines, camera-space toon ramp (Cycles-safe, no ShaderToRGB), projected anime face decals and hair built
from tapered lens-section locks that sway (secondary motion).
API: build(name, spec)->root, set_expression(root, name), sway(root, t).
"""
import bpy, bmesh, math, random
from math import sin, cos, pi
from mathutils import Vector
from mathutils.bvhtree import BVHTree

_REG = {}
F, U = Vector((0, -1, 0)), Vector((0, 0, 1))


def lin(h):
    h = h.lstrip('#'); c = [int(h[i:i + 2], 16) / 255 for i in (0, 2, 4)]
    return tuple(x / 12.92 if x <= .04045 else ((x + .055) / 1.055) ** 2.4 for x in c)


def pal(a, b):
    return (lin(a), lin(b))


def mix(c0, c1, f):
    return tuple(x + (y - x) * f for x, y in zip(c0, c1))


# ---------------------------------------------------------------- materials
def _toon(name, thr, deep=.78, rim=.28):
    m = bpy.data.materials.new(name); m.use_nodes = True
    nt = m.node_tree; N = nt.nodes; Lk = nt.links; N.clear()
    def n(t, **kw):
        x = N.new(t)
        for k, v in kw.items(): setattr(x, k, v)
        return x
    def vm(op, a, b=None, sc=None):
        x = n('ShaderNodeVectorMath', operation=op); Lk.new(a, x.inputs[0])
        if b is not None:
            if isinstance(b, tuple): x.inputs[1].default_value = b
            else: Lk.new(b, x.inputs[1])
        if sc is not None: Lk.new(sc, x.inputs[3])
        return x
    def mr(src, a, b):
        x = n('ShaderNodeMapRange'); x.inputs[1].default_value = a; x.inputs[2].default_value = b
        Lk.new(src, x.inputs[0]); return x.outputs[0]
    lit = n('ShaderNodeAttribute', attribute_name='lit').outputs['Color']
    shd = n('ShaderNodeAttribute', attribute_name='shd').outputs['Color']
    geo = n('ShaderNodeNewGeometry')
    vt = n('ShaderNodeVectorTransform', vector_type='NORMAL', convert_from='WORLD', convert_to='CAMERA')
    Lk.new(geo.outputs['Normal'], vt.inputs[0])
    d = vm('DOT_PRODUCT', vt.outputs[0], (-.6, .45, .66)).outputs['Value']
    fac = mr(d, thr - .015, thr + .015)                     # crisp terminator
    k = n('ShaderNodeMath', operation='MULTIPLY_ADD'); Lk.new(mr(d, thr - .5, thr - .47), k.inputs[0])
    k.inputs[1].default_value = 1 - deep; k.inputs[2].default_value = deep   # deep-shadow band
    s2 = vm('SCALE', shd, sc=k.outputs[0]).outputs[0]
    diff = vm('SUBTRACT', lit, s2).outputs[0]
    col = vm('ADD', s2, vm('SCALE', diff, sc=fac).outputs[0]).outputs[0]
    lw = n('ShaderNodeLayerWeight'); lw.inputs[0].default_value = .45
    side = vm('DOT_PRODUCT', vt.outputs[0], (1, .15, 0)).outputs['Value']
    rf = n('ShaderNodeMath', operation='MULTIPLY'); Lk.new(mr(lw.outputs['Facing'], .7, .74), rf.inputs[0])
    Lk.new(mr(side, .25, .35), rf.inputs[1])
    rf2 = n('ShaderNodeMath', operation='MULTIPLY'); Lk.new(rf.outputs[0], rf2.inputs[0]); rf2.inputs[1].default_value = rim
    col = vm('ADD', col, vm('SCALE', lit, sc=rf2.outputs[0]).outputs[0]).outputs[0]
    em = n('ShaderNodeEmission'); Lk.new(col, em.inputs['Color'])
    out = n('ShaderNodeOutputMaterial'); Lk.new(em.outputs[0], out.inputs['Surface'])
    return m


def _mats():
    if 'B_TOON' in bpy.data.materials: return
    _toon('B_TOON', .30); _toon('B_SKIN', .02, deep=.9, rim=.18); _toon('B_HAIR', .22, deep=.8, rim=.35)
    m = bpy.data.materials.new('B_FLAT'); m.use_nodes = True; nt = m.node_tree; nt.nodes.clear()
    a = nt.nodes.new('ShaderNodeAttribute'); a.attribute_name = 'lit'
    e = nt.nodes.new('ShaderNodeEmission'); o = nt.nodes.new('ShaderNodeOutputMaterial')
    nt.links.new(a.outputs['Color'], e.inputs['Color']); nt.links.new(e.outputs[0], o.inputs['Surface'])
    m = bpy.data.materials.new('B_LINE'); m.use_nodes = True; nt = m.node_tree; nt.nodes.clear()
    a = nt.nodes.new('ShaderNodeAttribute'); a.attribute_name = 'shd'
    sc = nt.nodes.new('ShaderNodeVectorMath'); sc.operation = 'SCALE'; sc.inputs[3].default_value = .22
    e = nt.nodes.new('ShaderNodeEmission'); t = nt.nodes.new('ShaderNodeBsdfTransparent')
    g = nt.nodes.new('ShaderNodeNewGeometry'); mx = nt.nodes.new('ShaderNodeMixShader'); o = nt.nodes.new('ShaderNodeOutputMaterial')
    nt.links.new(a.outputs['Color'], sc.inputs[0]); nt.links.new(sc.outputs[0], e.inputs['Color'])
    nt.links.new(g.outputs['Backfacing'], mx.inputs[0]); nt.links.new(e.outputs[0], mx.inputs[1])
    nt.links.new(t.outputs[0], mx.inputs[2]); nt.links.new(mx.outputs[0], o.inputs['Surface'])


# ---------------------------------------------------------------- mesh helpers
def mesh_obj(name, verts, faces, colfn, parent, mat='B_TOON', outline=.006, sub=1, thick=0., recalc=True):
    me = bpy.data.meshes.new(name); me.from_pydata([tuple(v) for v in verts], [], faces); me.update()
    if recalc:
        bm = bmesh.new(); bm.from_mesh(me); bmesh.ops.recalc_face_normals(bm, faces=bm.faces); bm.to_mesh(me); bm.free()
    lv = [l.vertex_index for l in me.loops]; lp = [0] * len(lv)
    for p in me.polygons:
        for li in p.loop_indices: lp[li] = p.index
    for nm, k in (('lit', 0), ('shd', 1)):
        at = me.color_attributes.new(nm, 'FLOAT_COLOR', 'CORNER'); buf = []
        for li in range(len(lv)): buf += [*colfn(lp[li], lv[li])[k], 1.0]
        at.data.foreach_set('color', buf)
    me.polygons.foreach_set('use_smooth', [True] * len(me.polygons))
    ob = bpy.data.objects.new(name, me); bpy.context.scene.collection.objects.link(ob)
    ob.parent = parent
    ob.data.materials.append(bpy.data.materials[mat]); ob.data.materials.append(bpy.data.materials['B_LINE'])
    if sub:
        m = ob.modifiers.new('sub', 'SUBSURF'); m.levels = m.render_levels = sub
    if thick:
        m = ob.modifiers.new('thick', 'SOLIDIFY'); m.thickness = thick; m.offset = -1; m.use_even_offset = True
    if outline:
        m = ob.modifiers.new('line', 'SOLIDIFY'); m.thickness = outline; m.offset = 1; m.use_flip_normals = True
        m.use_rim = False; m.material_offset = 1
    return ob


def _cr(pts, n):
    m = len(pts) - 1; out = []
    for i in range(n):
        t = i / (n - 1) * m; k = min(int(t), m - 1); f = t - k
        p0, p1, p2, p3 = pts[max(k - 1, 0)], pts[k], pts[k + 1], pts[min(k + 2, m)]
        out.append(.5 * (2 * p1 + (p2 - p0) * f + (2 * p0 - 5 * p1 + 4 * p2 - p3) * f * f + (3 * p1 - p0 - 3 * p2 + p3) * f ** 3))
    return out


def loft(name, keys, radii, parent, paint, seg=32, rings=None, disp=None, ref=F, caps=(True, True), arc=None,
         mat='B_TOON', outline=.006, sub=1, thick=0., warp=None):
    """Tube through keys with elliptic sections (rx side, ry front). disp(u,a,D)->radial offset, paint(u,a,D)->(lit,shd)."""
    m = len(keys) - 1; n = rings or 12 * m + 1
    P = _cr([Vector(k) for k in keys], n); Rr = _cr([Vector((r[0], r[1], 0)) for r in radii], n)
    closed = arc is None; ns = seg if closed else seg + 1
    a0, a1 = arc or (0, 2 * pi)
    V, Fc, info, ref = [], [], [], Vector(ref)
    for i in range(n):
        T = (P[min(i + 1, n - 1)] - P[max(i - 1, 0)]).normalized()
        Y = ref - T * ref.dot(T)
        if Y.length < 1e-5: Y = U - T * U.dot(T)
        Y.normalize(); X = T.cross(Y); u = i / (n - 1)
        for j in range(ns):
            a = a0 + (a1 - a0) * j / seg; D = X * cos(a) + Y * sin(a)
            dd = disp(u, a, D) if disp else 0.
            p = P[i] + X * cos(a) * (Rr[i].x + dd) + Y * sin(a) * (Rr[i].y + dd)
            V.append(warp(p) if warp else p); info.append((u, a, D))
    for i in range(n - 1):
        for j in range(seg):
            j2 = (j + 1) % ns
            Fc.append((i * ns + j, (i + 1) * ns + j, (i + 1) * ns + j2, i * ns + j2))
    if closed:
        for end, ring in ((0, 0), (1, n - 1)):
            if caps[end]:
                c = len(V); V.append(warp(P[ring]) if warp else P[ring]); info.append(info[ring * ns])
                for j in range(seg): Fc.append((c, ring * ns + (j + 1) % ns, ring * ns + j))
    cache = {}
    def colfn(fi, vi):
        if callable(paint):
            k = (fi, vi) if False else vi
            if k not in cache: cache[k] = paint(*info[vi])
            return cache[k]
        return paint
    # paint by face centre so colour borders stay crisp
    fcol = []
    for f in Fc:
        u = sum(info[v][0] for v in f) / len(f); a = info[f[0]][1]; D = sum((info[v][2] for v in f), Vector()) / len(f)
        fcol.append(paint(u, a, D) if callable(paint) else paint)
    return mesh_obj(name, V, Fc, lambda fi, vi: fcol[fi], parent, mat, outline, sub, thick, recalc=closed)


def ellip(name, c, r, parent, paint, rings=10, seg=20, **kw):
    c = Vector(c); ks = [c + Vector((0, 0, r[2] * (-1 + 2 * i / (rings - 1)))) for i in range(rings)]
    rad = [(max(r[0] * math.sqrt(max(0, 1 - (-1 + 2 * i / (rings - 1)) ** 2)), 1e-4),
            max(r[1] * math.sqrt(max(0, 1 - (-1 + 2 * i / (rings - 1)) ** 2)), 1e-4)) for i in range(rings)]
    return loft(name, ks, rad, parent, paint, seg=seg, rings=rings * 2, ref=F, **kw)


def tent(u, c, w): return max(0., 1 - abs(u - c) / w)
def ridge(x): return abs(sin(x))


# ---------------------------------------------------------------- specs
SPECS = {
    'hero': dict(H=1.70, R=.124, sw=.175, hw=.092, outfit='hoodie', hair='messy', eye='normal', seed=3,
                 skin=('#ffe3d3', '#eaa898'), iris=('#3a1d0e', '#e0a033'), brow='#3b2216',
                 hairc=('#5b3a26', '#9a6440', '#3a2116'), under=('#1aa6a0', '#46d6c4', '#0d5f60'), hl='#d39a6a'),
    'rival': dict(H=1.84, R=.120, sw=.195, hw=.088, outfit='coat', hair='swept', eye='sharp', seed=11,
                  skin=('#f6dccf', '#c99a9c'), iris=('#4a0716', '#e0303f'), brow='#14151f',
                  hairc=('#1c2133', '#2d3956', '#0c0e18'), under=('#3a2a6e', '#5e45a8', '#1e1540'), hl='#6f86b8'),
    'friend': dict(H=1.50, R=.128, sw=.150, hw=.085, outfit='sweater', hair='twintail', eye='round', seed=7,
                   skin=('#ffe8dc', '#f0aaa6'), iris=('#0f4a3a', '#6fe0a8'), brow='#8c5a7a',
                   hairc=('#c7a6e8', '#f2b3d6', '#8a6aad'), under=('#e98fc0', '#ffc6df', '#a8558a'), hl='#f6e8ff'),
}


def _lm(sp):
    R = sp['R']; chin = sp['H'] - 2.28 * R; s = chin / 1.4
    Z = lambda f: chin * f
    return dict(R=R, s=s, Z=Z, chin=chin, hc=chin + 1.3 * R)


# ---------------------------------------------------------------- face
def _bez(p0, p1, p2, n):
    return [((1 - t) ** 2 * p0[0] + 2 * (1 - t) * t * p1[0] + t * t * p2[0],
             (1 - t) ** 2 * p0[1] + 2 * (1 - t) * t * p1[1] + t * t * p2[1]) for t in (i / (n - 1) for i in range(n))]


def _clip(poly, clip):  # Sutherland-Hodgman, clip polygon convex & CCW
    def inside(p, a, b): return (b[0] - a[0]) * (p[1] - a[1]) - (b[1] - a[1]) * (p[0] - a[0]) >= 0
    def inter(p, q, a, b):
        x1, y1, x2, y2, x3, y3, x4, y4 = *p, *q, *a, *b
        d = (x1 - x2) * (y3 - y4) - (y1 - y2) * (x3 - x4)
        if abs(d) < 1e-12: return q
        t = ((x1 - x3) * (y3 - y4) - (y1 - y3) * (x3 - x4)) / d
        return (x1 + t * (x2 - x1), y1 + t * (y2 - y1))
    out = poly
    for i in range(len(clip)):
        a, b = clip[i], clip[(i + 1) % len(clip)]; inp, out = out, []
        for j in range(len(inp)):
            p, q = inp[j - 1], inp[j]
            if inside(q, a, b):
                if not inside(p, a, b): out.append(inter(p, q, a, b))
                out.append(q)
            elif inside(p, a, b): out.append(inter(p, q, a, b))
        if not out: return []
    return out


def _ccw(poly):
    a = sum(poly[i - 1][0] * poly[i][1] - poly[i][0] * poly[i - 1][1] for i in range(len(poly)))
    return poly if a > 0 else poly[::-1]


def _ell(cx, cz, rx, rz, n=24, rot=0.):
    return [(cx + rx * cos(2 * pi * i / n) * cos(rot) - rz * sin(2 * pi * i / n) * sin(rot),
             cz + rx * cos(2 * pi * i / n) * sin(rot) + rz * sin(2 * pi * i / n) * cos(rot)) for i in range(n)]


def decal(name, poly, head, bvh, R, off, col, cuts=2):
    """poly in R units (x right, z up, viewer's view) projected onto the face along +Y. col(x,z)->linear rgb."""
    if len(poly) < 3: return
    bm = bmesh.new(); vs = [bm.verts.new((x * R, 0, z * R)) for x, z in _ccw(poly)]
    bm.faces.new(vs); bmesh.ops.triangulate(bm, faces=bm.faces[:])
    if cuts: bmesh.ops.subdivide_edges(bm, edges=bm.edges[:], cuts=cuts, use_grid_fill=True)
    V, Fc, C = [], [], []
    for v in bm.verts:
        x, z = v.co.x, v.co.z; hit = bvh.ray_cast(Vector((x, -5 * R, z)), Vector((0, 1, 0)))
        V.append(hit[0] + hit[1] * off * R if hit[0] else Vector((x, -R, z))); C.append(col(x / R, z / R))
    bm.verts.index_update(); Fc = [[v.index for v in f.verts] for f in bm.faces]; bm.free()
    ob = mesh_obj(name, V, Fc, lambda fi, vi: (C[vi], C[vi]), head, 'B_FLAT', 0, 0, recalc=False)
    ob['b_decal'] = 1


def _eye(side, sp, angry):
    """Polygons for one eye (side=+1 viewer right). Returns list of (poly, colfn, layer)."""
    st = sp['eye']; ir0, ir1 = lin(sp['iris'][0]), lin(sp['iris'][1])
    w, h, cx, cz, sl = {'normal': (.40, .34, .40, -.24, .06), 'sharp': (.42, .25, .41, -.22, .11),
                        'round': (.40, .40, .40, -.27, .03)}[st]
    I = (cx - w / 2, cz - .02); O = (cx + w / 2, cz + sl)
    up = _bez(I, (cx - .06, cz + h * .95), O, 14)
    lo = _bez(O, (cx + .04, cz - h * .78), I, 12)
    if angry:  # lid drops toward the nose, eye narrows
        up = [(x, z - .17 * h * max(0., 1 - (x - I[0]) / w) ** 1.2 - .05 * h) for x, z in up]
        lo = [(x, z + .1 * h) for x, z in lo]
    white = up + lo[1:-1]
    if side < 0:
        fl = lambda P: [(-x, z) for x, z in P]
    else:
        fl = lambda P: P
    top = max(z for _, z in up)
    out = [(fl(white), lambda x, z: mix(lin('#fbfbff'), lin('#b9c3dc'), min(1, max(0, (z - top + .11) / .1))), .006)]
    ic = (cx + .005, cz - .03 + (.0 if not angry else -.02)); irx, irz = .105 * (1.05 if st == 'round' else 1), .145
    if st == 'sharp': irx, irz = .095, .13
    ipoly = _clip(_ell(*ic, irx, irz, 28), _ccw(white))
    def icol(x, z, ic=ic, irx=irx, irz=irz):
        x = abs(x); t = min(1, max(0, (z - (ic[1] - irz)) / (2 * irz))); rr = math.hypot((x - ic[0]) / irx, (z - ic[1]) / irz)
        c = mix(ir1, ir0, t ** .8)
        return mix(c, mix(ir0, (0, 0, 0), .4), min(1, max(0, (rr - .82) / .12)))
    out.append((fl(ipoly), icol, .011))
    pr = .55 if not angry else .38
    out.append((fl(_clip(_ell(ic[0], ic[1] + .01, irx * pr * .62, irz * pr * .7, 20), _ccw(white))),
                lambda x, z: mix(ir0, (0, 0, 0), .55), .014))
    hw = lin('#ffffff')
    out.append((fl(_clip(_ell(ic[0] - .035, ic[1] + .055, .036, .05, 16, -.3), _ccw(white))), lambda x, z: hw, .018))
    out.append((fl(_clip(_ell(ic[0] + .04, ic[1] - .07, .016, .016, 10), _ccw(white))), lambda x, z: hw, .018))
    # thick upper lash line with an outer flick
    n = len(up); tk = [(.022 + .05 * (i / (n - 1)) ** 1.6) * (1.25 if st == 'sharp' else 1) for i in range(n)]
    band = [(x, z + t) for (x, z), t in zip(up, tk)]
    flick = [(O[0] + .07, O[1] + .06 + (.02 if st == 'round' else 0)), (O[0] + .02, O[1] - .005)]
    lash = band + flick + [(x, z - .01) for x, z in up[::-1]]
    lc = lin('#24161a') if st != 'round' else lin('#3a2030')
    out.append((fl(lash), lambda x, z: lc, .02))
    lol = [(x, z - .012) for x, z in lo[:6]] + [(x, z + .002) for x, z in lo[:6][::-1]]
    out.append((fl(lol), lambda x, z: mix(lc, lin('#a06070'), .3), .02))
    # brow: thick, slanted
    bcol = lin(sp['brow'])
    bi, bo = (cx - w / 2 + .02, cz + h * .78 + .08), (cx + w / 2 + .03, cz + h * .7 + .1)
    if st == 'sharp': bi = (bi[0], bi[1] - .03)
    if angry: bi = (bi[0] - .03, bi[1] - .17); bo = (bo[0], bo[1] + .04)
    th0, th1 = (.075, .035) if not angry else (.09, .04)
    if st == 'round': th0, th1 = .05, .03
    mid = ((bi[0] + bo[0]) / 2, (bi[1] + bo[1]) / 2 + (.03 if not angry else -.01))
    top_ = _bez((bi[0], bi[1] + th0), (mid[0], mid[1] + (th0 + th1) / 2), (bo[0], bo[1] + th1 * .3), 8)
    bot = _bez((bo[0] - .02, bo[1] - th1 * .4), (mid[0], mid[1] - .01), (bi[0], bi[1] - .005), 8)
    out.append((fl(top_ + bot), lambda x, z: bcol, .015))
    return out


def _face(head, sp, expr):
    R = sp['R']
    for c in list(head.children):
        if c.get('b_decal'): bpy.data.objects.remove(c, do_unlink=True)
    dg = bpy.context.evaluated_depsgraph_get()
    me = head.data; bvh = BVHTree.FromPolygons([v.co.copy() for v in me.vertices], [p.vertices[:] for p in me.polygons])
    angry = expr == 'angry'; k = 0
    for side in (1, -1):
        for poly, col, off in _eye(side, sp, angry):
            decal('dec%d' % k, poly, head, bvh, R, off, col); k += 1
    sk, sh = lin(sp['skin'][0]), lin(sp['skin'][1])
    nose = [(.0, -.52), (.06, -.6), (.0, -.61)]
    decal('nose', nose, head, bvh, R, .006, lambda x, z: mix(sh, sk, .2), 1)
    mc = lin('#6b2a2e')
    if not angry:
        if sp['eye'] == 'round':
            m = _bez((-.1, -.76), (0, -.9), (.1, -.76), 9); poly = m + _bez((.08, -.765), (0, -.8), (-.08, -.765), 7)
            decal('mouth', poly, head, bvh, R, .006, lambda x, z: mix(lin('#c2405a'), lin('#ff9db0'), max(0, (-.78 - z) / .08)))
        else:
            cur = .015 if sp['eye'] == 'normal' else -.005
            m = _bez((-.11, -.77 + cur), (0, -.785 - cur), (.11, -.765 + cur * 1.5), 9)
            decal('mouth', m + [(x, z - .016) for x, z in m[::-1]], head, bvh, R, .006, lambda x, z: mc)
    else:  # snarl with gritted teeth
        mo = _bez((-.2, -.7), (0, -.73), (.2, -.7), 9) + _bez((.2, -.72), (.12, -.92), (-.14, -.92), 7)[1:] + [(-.2, -.72)]
        decal('mouth', mo, head, bvh, R, .006, lambda x, z: lin('#3a0e14'), 2)
        teeth = _clip(_ccw([(-.17, -.725), (.17, -.725), (.15, -.87), (-.15, -.87)]), _ccw(mo))
        decal('teeth', teeth, head, bvh, R, .009, lambda x, z: mix(lin('#ffffff'), lin('#cfd4e6'), min(1, max(0, (abs(x) - .1) / .07))), 3)
        decal('tline', [(-.16, -.79), (.16, -.79), (.16, -.80), (-.16, -.80)], head, bvh, R, .012, lambda x, z: lin('#6b4048'), 1)
        for i in range(-3, 4):
            x = i * .045; dz = 0 if i % 2 else .0
            decal('tt%d' % i, [(x - .004, -.73), (x + .004, -.73), (x + .004, -.79), (x - .004, -.79)], head, bvh, R, .012, lambda x, z: lin('#9a8a96'), 0)
            x2 = x + .022
            decal('tb%d' % i, [(x2 - .004, -.80), (x2 + .004, -.80), (x2 + .004, -.86), (x2 - .004, -.86)], head, bvh, R, .012, lambda x, z: lin('#9a8a96'), 0)
        for s_ in (1, -1):  # anger crease between brows
            decal('cr%d' % s_, [(s_ * .05, .02), (s_ * .065, .03), (s_ * .03, -.08), (s_ * .02, -.08)], head, bvh, R, .01,
                  lambda x, z: mix(sh, mc, .4), 1)
    if sp['eye'] == 'round':  # blush
        for s_ in (1, -1):
            decal('blush%d' % s_, _ell(s_ * .5, -.52, .13, .055, 16), head, bvh, R, .004, lambda x, z: mix(sk, lin('#ff8fa6'), .45))


# ---------------------------------------------------------------- head, neck, hands, shoes
def _headwarp(R, sp):
    def w(p):
        x, y, z = p.x / R, p.y / R, p.z / R
        if z < 0:
            t = -z
            x *= 1 - .34 * t ** 1.5
            y *= 1 - .12 * t
            z *= 1.2
            if y < 0: z -= .1 * t ** 3 * min(1, -y * 2)
        y *= .9 if y < 0 else 1.08
        if z > 0: z *= 1.04
        return Vector((x, y, z)) * R
    return w


def _head(sp, L, root):
    R = sp['R']; ks = [Vector((0, 0, R * (-1 + 2 * i / 15))) for i in range(16)]
    rad = [(R * math.sqrt(max(1e-4, 1 - (-1 + 2 * i / 15) ** 2)),) * 2 for i in range(16)]
    sk = pal(*sp['skin'])
    head = loft('head', ks, rad, root, sk, seg=48, rings=34, mat='B_SKIN', outline=.0045, sub=1, warp=_headwarp(R, sp))
    # loft bakes positions; move to head centre by shifting vertices
    for v in head.data.vertices: v.co.z += 0
    head.location = (0, 0, L['hc'])
    for s_ in (1, -1):
        ellip('ear', (s_ * .86 * R, .12 * R, -.3 * R), (.09 * R, .15 * R, .22 * R), head, sk, mat='B_SKIN', outline=.004)
    nz = L['chin']
    loft('neck', [(0, .25 * R, nz - .13 * L['s']), (0, .22 * R, nz + .02), (0, .3 * R, L['hc'] - .2 * R)],
         [(.36 * R, .34 * R), (.33 * R, .32 * R), (.3 * R, .3 * R)], root, sk, seg=20, mat='B_SKIN', outline=.004)
    return head


def hand(name, wrist, side, s, col, par, curl=.6, mat='B_SKIN'):
    D = Vector((side * .18, -.05, -1)).normalized(); Fw = F; In = Vector((-side, 0, 0))
    w = Vector(wrist)
    loft(name + 'palm', [w, w + D * .04 * s, w + D * .085 * s], [(.017 * s, .025 * s), (.02 * s, .036 * s), (.017 * s, .034 * s)],
         par, col, seg=16, ref=Fw, mat=mat, outline=.003)
    for i, o in enumerate((-.024, -.008, .008, .024)):
        b = w + D * .08 * s + Fw * o * s; ln = (.05, .058, .055, .045)[i] * s
        m1 = b + D * ln * .5 + In * ln * .12 * curl; tip = m1 + (D * (1 - curl * .5) + In * curl).normalized() * ln * .5
        loft(name + 'f%d' % i, [b, m1, tip], [(.0095 * s,) * 2, (.009 * s,) * 2, (.0075 * s,) * 2], par, col, seg=10,
             ref=Fw, mat=mat, outline=.0025)
    b = w + D * .03 * s + Fw * .03 * s
    loft(name + 'th', [b, b + (D + Fw * .8 + In * .3).normalized() * .035 * s, b + (D * 1.4 + Fw * .5 + In * .7).normalized() * .06 * s],
         [(.009 * s,) * 2, (.008 * s,) * 2, (.0065 * s,) * 2], par, col, seg=10, ref=Fw, mat=mat, outline=.0025)


def shoe(name, x, s, par, up, sole, trim=None, boot=0.):
    h = 1. if not boot else 1.0
    ks = [(x, .055 * s, .07 * s), (x, .0, .085 * s), (x, -.08 * s, .07 * s), (x, -.145 * s, .045 * s), (x, -.165 * s, .035 * s)]
    rd = [(.05 * s, .055 * s), (.058 * s, .06 * s), (.058 * s, .045 * s), (.05 * s, .03 * s), (.025 * s, .018 * s)]
    def pt(u, a, D):
        if trim and D.z > .2 and abs(D.x) < .5 and .35 < u < .75: return trim
        return up
    loft(name, ks, rd, par, pt, seg=24, ref=U, outline=.005)
    loft(name + 'sole', [(x, .08 * s, .018 * s), (x, -.06 * s, .018 * s), (x, -.18 * s, .02 * s)],
         [(.058 * s, .022 * s), (.064 * s, .022 * s), (.04 * s, .02 * s)], par,
         lambda u, a, D: sole if D.z > -.6 else (mix(sole[0], (0, 0, 0), .3), sole[1]), seg=24, ref=U, outline=.005)


# ---------------------------------------------------------------- outfits
def _arm_keys(L, sw, side):
    s, Z = L['s'], L['Z']
    return [Vector((side * (sw - .02 * s), .01, Z(.935))), Vector((side * (sw + .03 * s), .02, Z(.85))),
            Vector((side * (sw + .06 * s), .03, Z(.76))), Vector((side * (sw + .085 * s), .015, Z(.68))),
            Vector((side * (sw + .1 * s), 0, Z(.6)))]


def _leg_keys(L, hw, side, top=.62):
    s, Z = L['s'], L['Z']
    return [Vector((side * hw * .85, 0, Z(top))), Vector((side * hw, -.005, Z(.47))), Vector((side * (hw + .008), -.01, Z(.33))),
            Vector((side * (hw + .012), .005, Z(.19))), Vector((side * (hw + .015), .02, Z(.06)))]


def _hoodie(sp, L, root):
    s, Z, sw, hw = L['s'], L['Z'], sp['sw'], sp['hw']
    OR, ORB, RIB = pal('#ff7a1a', '#cc4520'), pal('#ff7a1a', '#c23c1e'), pal('#f06c14', '#b5381c')
    PN, STR = pal('#2b2d3a', '#171823'), pal('#f4f4f6', '#a9adc4')
    # track pants
    loft('pelvis', [(0, 0, Z(.57)), (0, 0, Z(.66)), (0, 0, Z(.72))], [(hw + .07 * s, .12 * s)] * 3, root, PN, seg=32, outline=.005)
    for side in (1, -1):
        ks = _leg_keys(L, hw, side)
        def ld(u, a, D):
            d = .012 * tent(u, .5, .16) * (ridge(u * 40 + 2.2 * a * side) - .55)          # knee folds
            d += .016 * tent(u, .87, .1) * (ridge(u * 75 + .8 * sin(2 * a)) - .5)        # bunching over the cuff
            if u > .95: d -= .022
            return d
        def lp(u, a, D, side=side):
            o = D.x * side
            if .86 < o < .93 or o > .965: return STR
            return PN
        loft('leg%d' % side, ks, [(.088 * s, .09 * s), (.084 * s, .086 * s), (.075 * s, .078 * s), (.074 * s, .074 * s), (.066 * s, .066 * s)],
             root, lp, seg=40, rings=110, disp=ld, outline=.006)
        shoe('shoe%d' % side, side * (hw + .015 * s), s, root, pal('#ffffff', '#b9bfd6'), pal('#ff7a1a', '#c4461d'), trim=pal('#2b2d3a', '#171823'))
    # hoodie body
    zk = [Z(.555), Z(.6), Z(.66), Z(.72), Z(.83), Z(.92), Z(.955), Z(.995)]
    rk = [(.17, .135), (.178, .142), (.18, .145), (.17, .135), (.168, .128), (.14, .112), (.1, .095), (.072, .07)]
    def td(u, a, D):
        d = 0.
        if u < .06: d += .003 * ridge(a * 22) - .006
        d += .007 * tent(u, .12, .07) * (ridge(u * 60 + 3 * a) - .4)                     # blouson over the rib hem
        d += .005 * tent(u, .3, .15) * (ridge(u * 35 + 4 * a) - .5)
        if D.y < -.985: d -= .004                                                         # zipper groove
        return d * s
    def tp(u, a, D):
        if u < .06: return RIB
        if abs(D.x) > .985 and u < .75: return ORB
        return OR
    loft('hoodie', [(0, .004, z) for z in zk], [(x * s / 1.0 * (sw / .175) ** .5, y * s) for x, y in rk], root, tp, seg=64, rings=90, disp=td,
         caps=(True, False), thick=.006, outline=.007)
    # zipper, pocket, drawstrings, hood
    zt = []
    for i in range(len(zk) - 1):
        zt.append(Vector((0, -rk[i][1] * s - .006, zk[i])))
    loft('zip', [(0, -.142 * s, Z(.56)), (0, -.148 * s, Z(.66)), (0, -.137 * s, Z(.72)), (0, -.132 * s, Z(.83)), (0, -.118 * s, Z(.92)), (0, -.075 * s, Z(.975))],
         [(.006 * s, .004 * s)] * 6, root, pal('#9aa0b0', '#4e5262'), seg=8, outline=.003)
    ellip('pull', (.0, -.15 * s, Z(.94)), (.008 * s, .004 * s, .02 * s), root, pal('#d8dce6', '#6a6e7e'), outline=.003)
    loft('pocket', [(0, .004, Z(.585)), (0, .004, Z(.64)), (0, .004, Z(.70))], [(.205 * s, .152 * s), (.21 * s, .152 * s), (.197 * s, .142 * s)],
         root, pal('#ff8226', '#c9441f'), seg=24, arc=(pi / 2 - .75, pi / 2 + .75), thick=.005, outline=.005,
         disp=lambda u, a, D: .003 * ridge(a * 9) * u)
    for side in (1, -1):
        b = Vector((side * .035 * s, -.09 * s, Z(.985)))
        ks = [b, b + Vector((side * .006, -.02 * s, -.06 * s)), b + Vector((side * .01, -.035 * s, -.14 * s)), b + Vector((side * .006, -.04 * s, -.19 * s))]
        loft('cord%d' % side, ks, [(.0045 * s,) * 2] * 4, root, pal('#fafafa', '#b2b6c8'), seg=8, outline=.003, ref=Vector((1, 0, 0)))
        ellip('aglet%d' % side, ks[-1] + Vector((0, 0, -.012 * s)), (.006 * s, .006 * s, .014 * s), root, pal('#2b2d3a', '#14151d'), outline=.003)
    loft('hood', [(-.07 * s, -.05 * s, Z(.975)), (-.11 * s, .03 * s, Z(.985)), (0, .1 * s, Z(.995)), (.11 * s, .03 * s, Z(.985)), (.07 * s, -.05 * s, Z(.975))],
         [(.04 * s, .045 * s), (.05 * s, .055 * s), (.055 * s, .06 * s), (.05 * s, .055 * s), (.04 * s, .045 * s)], root, ORB, seg=20, rings=50,
         ref=U, disp=lambda u, a, D: .004 * s * (ridge(u * 30) - .5), outline=.006)
    loft('hoodback', [(0, .11 * s, Z(.99)), (0, .145 * s, Z(.93)), (0, .15 * s, Z(.86)), (0, .13 * s, Z(.83))],
         [(.12 * s, .03 * s), (.13 * s, .045 * s), (.1 * s, .035 * s), (.05 * s, .01 * s)], root, ORB, seg=24, rings=40,
         disp=lambda u, a, D: .006 * s * (ridge(a * 2.5 + u * 8) - .5), outline=.006)
    # sleeves
    for side in (1, -1):
        ks = _arm_keys(L, sw, side)
        def sd(u, a, D, side=side):
            d = .011 * tent(u, .5, .13) * (ridge(u * 50 + 2.4 * a * side) - .45)           # elbow folds
            d += .013 * tent(u, .8, .1) * (ridge(u * 85 + .7 * sin(3 * a)) - .5)          # stacked over the cuff
            if u > .9: d += -.016 + .0025 * ridge(a * 14)
            return d * s
        def sp_(u, a, D):
            if u > .9: return RIB
            if D.y < -.97: return ORB  # seam
            return OR
        loft('sleeve%d' % side, ks, [(.07 * s, .068 * s), (.066 * s, .064 * s), (.062 * s, .062 * s), (.066 * s, .066 * s), (.062 * s, .06 * s)],
             root, sp_, seg=36, rings=110, disp=sd, caps=(True, False), thick=.005, outline=.006)
        hand('hand%d' % side, ks[-1] + Vector((0, 0, .02 * s)), side, s, pal(*sp['skin']), root)


def _coat(sp, L, root):
    s, Z, sw, hw = L['s'], L['Z'], sp['sw'], sp['hw']
    NV, NVD, GD = pal('#20325e', '#101a38'), pal('#2a3f72', '#142246'), pal('#f2c450', '#a8701e')
    PN, BT = pal('#262833', '#101118'), pal('#4a2d22', '#22130f')
    loft('pelvis', [(0, 0, Z(.57)), (0, 0, Z(.66)), (0, 0, Z(.72))], [(hw + .06 * s, .11 * s)] * 3, root, PN, seg=32, outline=.005)
    for side in (1, -1):
        ks = _leg_keys(L, hw, side)
        loft('leg%d' % side, ks, [(.072 * s, .074 * s), (.066 * s, .068 * s), (.058 * s, .06 * s), (.055 * s, .056 * s), (.05 * s, .05 * s)],
             root, PN, seg=32, rings=80, disp=lambda u, a, D: .006 * s * tent(u, .5, .12) * (ridge(u * 40 + 2 * a) - .5), outline=.006)
        x = side * (hw + .01 * s)
        def bd(u, a, D):
            d = .004 * tent(u, .65, .2) * (ridge(u * 30 + 1.5 * sin(a)) - .5)
            return d * s + (.006 * s if u < .08 else 0)
        loft('boot%d' % side, [(x, .0, Z(.4)), (x, .0, Z(.3)), (x, .01, Z(.15)), (x, .02, .07 * s)],
             [(.066 * s, .07 * s), (.064 * s, .066 * s), (.056 * s, .058 * s), (.056 * s, .06 * s)], root,
             lambda u, a, D: GD if .05 < u < .075 else BT, seg=28, rings=50, disp=bd, caps=(False, True), thick=.005, outline=.006)
        shoe('shoe%d' % side, x, s, root, BT, pal('#1a1214', '#0a0708'))
    zk = [Z(.42), Z(.5), Z(.6), Z(.69), Z(.72), Z(.8), Z(.9), Z(.955), Z(1.0)]
    rk = [(.25, .2), (.22, .17), (.18, .14), (.152, .112), (.158, .116), (.17, .12), (.16, .112), (.11, .095), (.07, .068)]
    def cd(u, a, D):
        d = 0.
        if u < .45: d += .016 * (1 - u / .45) * (ridge(a * 3.5 + .4) - .45)               # flared coat-skirt pleats
        d += .005 * tent(u, .62, .12) * (ridge(u * 40 + 3 * a) - .5)
        return d * s
    def cp(u, a, D):
        if u < .025: return GD
        if abs(D.x - .1) < .025 and D.y < 0 and .1 < u < .88: return GD               # gold placket piping
        if u < .45 and abs(D.x) < .12 and D.y > 0: return NVD
        return NV
    loft('coat', [(0, .004, z) for z in zk], [(x * s, y * s) for x, y in rk], root, cp, seg=72, rings=110, disp=cd, caps=(False, False),
         thick=.007, outline=.007)
    loft('belt', [(0, .004, Z(.685)), (0, .004, Z(.725))], [(.162 * s, .121 * s)] * 2, root, pal('#1b1414', '#0c0909'), seg=40, outline=.004)
    ellip('buckle', (0, -.126 * s, Z(.705)), (.03 * s, .008 * s, .022 * s), root, GD, outline=.004)
    loft('collar', [(0, .008, Z(.985)), (0, .008, Z(1.035))], [(.082 * s, .08 * s), (.088 * s, .086 * s)], root,
         lambda u, a, D: GD if u > .75 else NV, seg=32, rings=10, arc=(pi / 2 + .35, pi / 2 + 2 * pi - .35), thick=.006, outline=.005)
    for i in range(3):
        for c in (-.035, .065):
            ellip('btn', (c * s, -.125 * s + i * .004, Z(.9 - i * .055)), (.011 * s, .006 * s, .011 * s), root, GD, outline=.003, rings=6, seg=12)
    # emblem: gold shield + star on the left chest
    ex, ez = -.1 * s, Z(.86)
    loft('emblem', [(ex, -.128 * s, ez + .03 * s), (ex, -.13 * s, ez), (ex, -.128 * s, ez - .035 * s)],
         [(.026 * s, .004 * s), (.024 * s, .004 * s), (.004 * s, .003 * s)], root, GD, seg=16, outline=.003, ref=Vector((0, 0, 1)))
    st = []
    for i in range(10):
        r = (.016 if i % 2 == 0 else .007) * s; a = pi / 2 + i * pi / 5
        st.append(Vector((ex + r * cos(a), -.137 * s, ez + .002 + r * sin(a))))
    st.append(Vector((ex, -.137 * s, ez + .002)))
    mesh_obj('star', st, [(10, i, (i + 1) % 10) for i in range(10)], lambda f, v: pal('#20325e', '#20325e'), root, 'B_FLAT', 0, 0, recalc=False)
    for side in (1, -1):
        ks = _arm_keys(L, sw, side)
        loft('epaulet%d' % side, [ks[0] + Vector((-side * .04 * s, 0, .015)), ks[0] + Vector((side * .03 * s, 0, .01))],
             [(.06 * s, .03 * s), (.066 * s, .02 * s)], root, NVD, seg=20, outline=.005, ref=U)
        def sd(u, a, D, side=side):
            d = .01 * tent(u, .5, .12) * (ridge(u * 55 + 2.2 * a * side) - .45)
            d += .006 * tent(u, .78, .1) * (ridge(u * 70) - .5)
            if u > .88: d += .006
            return d * s
        loft('sleeve%d' % side, ks, [(.06 * s, .058 * s), (.056 * s, .055 * s), (.052 * s, .052 * s), (.052 * s, .05 * s), (.054 * s, .052 * s)],
             root, lambda u, a, D: GD if .88 < u < .91 else (NVD if u > .91 else NV), seg=32, rings=100, disp=sd, caps=(True, False),
             thick=.005, outline=.006)
        hand('hand%d' % side, ks[-1] + Vector((0, 0, .015 * s)), side, s, pal('#22232c', '#0e0e14'), root, curl=.9, mat='B_TOON')


def _sweater(sp, L, root):
    s, Z, sw, hw = L['s'], L['Z'], sp['sw'], sp['hw']
    CR, CRB = pal('#fbeed8', '#d8b9a4'), pal('#f3e2c8', '#c9a690')
    SK = sp['skin']
    loft('pelvis', [(0, 0, Z(.58)), (0, 0, Z(.66)), (0, 0, Z(.72))], [(hw + .065 * s, .11 * s)] * 3, root, pal(*SK), seg=32, outline=.004, mat='B_SKIN')
    for side in (1, -1):
        ks = _leg_keys(L, hw, side, top=.6)
        loft('leg%d' % side, ks, [(.072 * s, .074 * s), (.064 * s, .066 * s), (.05 * s, .052 * s), (.05 * s, .05 * s), (.036 * s, .038 * s)],
             root, pal(*SK), seg=24, mat='B_SKIN', outline=.005)
        def sp_(u, a, D):
            if u < .06 or .1 < u < .13 or .16 < u < .19: return pal('#ff7fae', '#c74e7f') if u >= .06 else pal('#ffffff', '#c3c3dc')
            return pal('#ffffff', '#c6c8de')
        x0 = ks[2]; x1 = ks[4]
        loft('sock%d' % side, [x0 + Vector((0, 0, .03 * s)), ks[3], x1], [(.056 * s, .058 * s), (.054 * s, .054 * s), (.042 * s, .044 * s)],
             root, sp_, seg=28, rings=50, caps=(False, True), thick=.004, outline=.005,
             disp=lambda u, a, D: .0015 * s * ridge(a * 12) + (.003 * s if u < .06 else 0))
        shoe('shoe%d' % side, side * (hw + .015 * s), s * 1.05, root, pal('#ff8fb8', '#c4567e'), pal('#ffffff', '#c3c4dc'), trim=pal('#7ee0c0', '#3a9c86'))
    # pleated tartan skirt
    def tart(u, a, D):
        g = (a * 6 / pi) % 1; h = (u * 4.0) % 1
        base = pal('#2f5a4c', '#16302a')
        if g < .12 or h < .12: base = pal('#1f2b49', '#0e1428')
        if abs(g - .5) < .03 or abs(h - .5) < .04: base = pal('#e44d5b', '#9a2638')
        return base
    loft('skirt', [(0, .0, Z(.64)), (0, 0, Z(.55)), (0, 0, Z(.47))], [(.15 * s, .115 * s), (.2 * s, .16 * s), (.245 * s, .2 * s)], root, tart,
         seg=72, rings=24, caps=(True, False), thick=.005, outline=.006,
         disp=lambda u, a, D: .018 * s * u * (ridge(a * 8) - .5))
    zk = [Z(.56), Z(.6), Z(.68), Z(.78), Z(.88), Z(.94), Z(.975)]
    rk = [(.2, .16), (.205, .162), (.198, .155), (.18, .145), (.16, .135), (.13, .12), (.1, .095)]
    def kd(u, a, D):
        d = 0.
        if u < .09: d += .003 * ridge(a * 26) - .007
        else: d += .004 * ridge(a * 7 + 1.2 * sin(u * 70 + 2 * cos(a * 7)))                # cable knit braids
        d += .007 * tent(u, .2, .1) * (ridge(u * 30 + 2 * a) - .5)
        return d * s
    loft('sweater', [(0, .004, z) for z in zk], [(x * s, y * s) for x, y in rk], root, lambda u, a, D: CRB if u < .09 else CR,
         seg=84, rings=90, disp=kd, caps=(True, False), thick=.008, outline=.007)
    loft('turtle', [(0, .006, Z(.955)), (0, .006, Z(.99)), (0, .006, Z(1.02))], [(.12 * s, .11 * s), (.105 * s, .1 * s), (.088 * s, .085 * s)],
         root, CRB, seg=48, rings=14, disp=lambda u, a, D: .003 * s * ridge(a * 20) + .01 * s * sin(u * pi), outline=.006)
    for side in (1, -1):
        ks = _arm_keys(L, sw, side)
        ks[-1] = ks[-1] + Vector((side * .005, -.01, -.06 * s))
        def sd(u, a, D, side=side):
            d = .014 * tent(u, .48, .14) * (ridge(u * 48 + 2 * a * side) - .45)
            d += .018 * tent(u, .76, .14) * (ridge(u * 70 + .8 * sin(2 * a)) - .5)
            if u > .9: d += -.012 + .003 * ridge(a * 12)
            return d * s
        loft('sleeve%d' % side, ks, [(.075 * s, .074 * s), (.078 * s, .076 * s), (.08 * s, .08 * s), (.082 * s, .082 * s), (.07 * s, .066 * s)],
             root, lambda u, a, D: CRB if u > .9 else CR, seg=40, rings=110, disp=sd, caps=(True, False), thick=.007, outline=.006)
        # sweater paws: only fingertips peek out
        w = ks[-1]
        for i, o in enumerate((-.018, -.004, .01)):
            ellip('tip%d%d' % (side, i), w + Vector((side * .004, o * s, -.012 * s)), (.008 * s, .008 * s, .012 * s), root, pal(*SK),
                  mat='B_SKIN', outline=.0025, rings=6, seg=10)


# ---------------------------------------------------------------- hair
def _sph(az, el):
    az, el = math.radians(az), math.radians(el)
    return Vector((sin(az) * cos(el), -cos(az) * cos(el), sin(el)))


class _Hair:
    def __init__(s, R): s.R = R; s.V, s.Fc, s.C, s.S, s.PH, s.LN = [], [], [], [], [], []; s.c = Vector((0, .05 * R, .03 * R)); s.rad = Vector((1.04, 1.03, 1.05)) * R

    def push(s, p, m):
        q = p - s.c; e = Vector((q.x / s.rad.x, q.y / s.rad.y, q.z / s.rad.z)); l = e.length
        if l < 1 + m: e *= (1 + m) / max(l, 1e-6)
        return s.c + Vector((e.x * s.rad.x, e.y * s.rad.y, e.z * s.rad.z))

    def lock(s, root, d0, ln, w, th, grav=.25, cols=None, n=10, sides=8, wave=0., flick=None, m=.02, ph=0., hl=None, side_bias=None, pushfrac=.85):
        R = s.R; ln *= R; w *= R; th *= R
        p = s.push(Vector(root), m) if pushfrac else Vector(root); d = Vector(d0).normalized(); pts = [p]
        for i in range(n):
            t = (i + 1) / n
            d = (d + U * -grav + (Vector(flick) * t * t if flick else Vector())).normalized()
            p = p + d * ln / n
            if t < pushfrac: p = s.push(p, m + .02 * t)
            pts.append(p)
        b = len(s.V); lit0, lit1, shd = cols
        for i, p in enumerate(pts):
            t = i / n; T = (pts[min(i + 1, n)] - pts[max(i - 1, 0)]).normalized()
            out = (p - s.c); out = (out - T * out.dot(T)).normalized(); W = T.cross(out).normalized()
            off = W * sin(t * pi * 2.2) * wave * R
            if i == n:
                s.V.append(p + T * .02 * R); s.C.append((lit1, shd)); s.S.append(1.); s.PH.append(ph); s.LN.append(ln)
                break
            wid = w * (1 - t) ** .75 * (1 + .35 * sin(pi * min(1, t * 1.6))); tk = th * (1 - t) ** .6 + .006 * R
            for k in range(sides):
                an = 2 * pi * k / sides
                v = p + off + W * cos(an) * wid + out * (sin(an) * tk - .4 * tk * cos(an) ** 2)
                s.V.append(v); c = mix(lit0, lit1, t ** 1.2)
                if hl and .16 < t < .3 and sin(an) > .3: c = hl
                s.C.append((c, shd)); s.S.append(t); s.PH.append(ph); s.LN.append(ln)
        for i in range(n - 1):
            for k in range(sides):
                k2 = (k + 1) % sides
                s.Fc.append((b + i * sides + k, b + i * sides + k2, b + (i + 1) * sides + k2, b + (i + 1) * sides + k))
        tip = b + n * sides
        for k in range(sides): s.Fc.append((b + (n - 1) * sides + k, b + (n - 1) * sides + (k + 1) % sides, tip))
        s.V.append(pts[0] - (pts[1] - pts[0]).normalized() * .01 * R); c0 = len(s.V) - 1
        s.C.append((lit0, shd)); s.S.append(0.); s.PH.append(ph); s.LN.append(ln)
        for k in range(sides): s.Fc.append((c0, b + (k + 1) % sides, b + k))

    def build(s, head, amp):
        ob = mesh_obj('hair', s.V, s.Fc, lambda fi, vi: s.C[vi], head, 'B_HAIR', outline=.0032, sub=1)
        me = ob.data
        for nm, vals in (('bs', s.S), ('bph', s.PH), ('bln', s.LN)):
            at = me.attributes.new(nm, 'FLOAT', 'POINT'); at.data.foreach_set('value', vals)
        at = me.attributes.new('brest', 'FLOAT_VECTOR', 'POINT'); at.data.foreach_set('vector', [c for v in me.vertices for c in v.co])
        ob['b_amp'] = amp
        return ob


def _hair(sp, head):
    R = sp['R']; H = _Hair(R); rnd = random.Random(sp['seed']); J = lambda a: rnd.uniform(-a, a)
    hc = [lin(c) for c in sp['hairc']]; uc = [lin(c) for c in sp['under']]; hl = lin(sp['hl'])
    main = (hc[0], hc[1], hc[2]); und = (uc[0], uc[1], uc[2])
    root = lambda az, el, k=1.: H.c + Vector(tuple(a * b for a, b in zip(_sph(az, el), H.rad))) * k
    st = sp['hair']
    if st == 'messy':
        for i in range(9):  # teal underlayer peeking out at nape and sides
            az = 100 + i * 20 + J(6); H.lock(root(az, -5 + J(8), .96), _sph(az, -60) + U * -.5, 1.0 + J(.15), .3, .08, .3, und, m=.0, ph=i, flick=_sph(az, 0) * .15)
        for i in range(10):  # back / nape
            az = 125 + i * 12 + J(5); H.lock(root(az, 15 + J(10)), _sph(az, -40), 1.05 + J(.15), .32, .09, .28, main, m=.04, ph=i * .7, hl=hl,
                                            flick=_sph(az, 0) * .25)
        for side in (1, -1):  # side locks over the temples
            for i in range(4):
                az = side * (72 + i * 14 + J(5)); H.lock(root(az, 25 + J(8)), _sph(az, -55), 1.0 + J(.12), .27, .08, .35, main, m=.05, ph=i, hl=hl,
                                                         flick=_sph(az, 0) * .2 + F * .1)
        for i in range(16):  # crown spikes, the messy silhouette
            az = 60 + i * 15 + J(6); el = 38 + (i % 3) * 14 + J(5)
            H.lock(root(az, el), _sph(az, el) * .6 + U * .3 - F * .5, 1.0 + J(.25) + (i % 2) * .2, .3, .09, .12, main, m=.07 + (i % 3) * .015,
                   ph=i * .5, hl=hl, flick=_sph(az, -10) * .2)
        for i in range(6):
            az = J(180); H.lock(root(az, 78 + J(6)), -F * .6 + U * .6 + _sph(az, 0) * .3, 1.0 + J(.2), .3, .09, .15, main, m=.1, ph=i, hl=hl)
        for i in range(9):  # bangs over the forehead, two teal streaks
            az = -64 + i * 16 + J(4); side = 1 if az > 0 else -1
            cols = und if i in (2, 6) else main
            H.lock(root(az, 50 + J(5)), F * 1.0 + U * .2 + _sph(az, 0) * .2, 1.15 + J(.1) - abs(az) / 300, .28 + J(.03), .08, .3, cols,
                   m=.1 + (.015 if cols is main else 0), ph=i * .9, hl=hl if cols is main else None, flick=Vector((side * .25, 0, 0)))
        amp = .3
    elif st == 'swept':
        for i in range(8):
            az = 110 + i * 20 + J(6); H.lock(root(az, -10 + J(6), .96), _sph(az, -70), 1.1 + J(.15), .28, .08, .3, und, m=0, ph=i)
        for i in range(8):  # long nape locks / small tail
            az = 150 + i * 8 + J(4); H.lock(root(az, 5 + J(10)), _sph(az, -70) + Vector((0, .3, 0)), 1.6 + J(.3), .28, .08, .3, main, m=.04, ph=i, hl=hl)
        for i in range(18):  # swept-back spikes
            az = 50 + i * 15 + J(5); el = 20 + (i % 3) * 18 + J(6)
            H.lock(root(az, el), -F * 1.0 + _sph(az, el) * .4 + U * .15, 1.4 + J(.25), .3, .085, .1, main, m=.06 + (i % 3) * .015, ph=i * .4,
                   hl=hl, flick=Vector((0, .2, -.1)))
        for side in (1, -1):
            for i in range(4):
                az = side * (75 + i * 12 + J(4)); H.lock(root(az, 20 + J(8)), _sph(az, -65), 1.25 + J(.1), .26, .075, .35, main, m=.05, ph=i, hl=hl,
                                                         flick=F * .15)
        for i in range(8):  # long side-swept bangs falling across the right eye
            az = 40 - i * 12 + J(3)
            H.lock(root(az, 62 + J(4)), F * 1.0 + Vector((-.9, 0, 0)) + U * .1, 1.5 + i * .08 + J(.1), .27, .075, .22, main if i != 5 else und,
                   m=.11, ph=i, hl=hl, flick=Vector((-.15, 0, -.25)))
        amp = .3
    else:  # twin tails
        for i in range(14):  # smooth dome
            az = -180 + i * 25.7 + J(4); H.lock(root(az, 84), _sph(az, 20), 1.35 + J(.1), .35, .08, .45, main, m=.04, ph=i, hl=hl)
        for i in range(12):
            az = 90 + i * 16 + J(4); H.lock(root(az, 10 + J(8)), _sph(az, -75), 1.1 + J(.1), .3, .08, .35, main, m=.02, ph=i)
        for i in range(13):  # blunt bangs
            az = -66 + i * 11 + J(2); H.lock(root(az, 55), F + U * .1, 1.0 - abs(az) / 500, .2, .06, .45, main, m=.11, ph=i * .6, hl=hl, n=8)
        for side in (1, -1):
            for i in range(2):  # face-framing side locks
                az = side * (64 + i * 9); H.lock(root(az, 25), _sph(az, -80) + F * .2, 2.4 + i * .2, .24, .06, .5, main, m=.08, ph=i, wave=.08)
            tie = H.c + Vector((side * 1.02 * R, .32 * R, .38 * R))
            ellip('tie%d' % side, tie, (.09 * R, .09 * R, .09 * R), head, pal('#7ee0c0', '#3a9c86'), outline=.003)
            for i in range(15):  # tails, lilac -> pink tips
                a = 2 * pi * i / 15; o = Vector((side * .03, cos(a) * .07, sin(a) * .07)) * R
                H.lock(tie + o, Vector((side * .7, .35, -.1)) + o / R * 2, 3.6 + J(.5), .22, .07, .2, (hc[0], uc[0], hc[2]), m=0, ph=i * .4 + side,
                       wave=.25, pushfrac=0, n=14, flick=Vector((side * -.1, .05, 0)))
        amp = .45
    H.build(head, amp)


# ---------------------------------------------------------------- API
def build(name, spec):
    _mats()
    if isinstance(spec, str): spec = SPECS[spec]
    root = bpy.data.objects.new(name, None); bpy.context.scene.collection.objects.link(root)
    L = _lm(spec)
    head = _head(spec, L, root)
    {'hoodie': _hoodie, 'coat': _coat, 'sweater': _sweater}[spec['outfit']](spec, L, root)
    _hair(spec, head)
    _REG[root.name] = spec
    _face(head, spec, 'neutral')
    return root


def _find(root, nm):
    for o in root.children_recursive:
        if o.name.split('.')[0] == nm: return o


def set_expression(root, name):
    _face(_find(root, 'head'), _REG[root.name], name)


def sway(root, t):
    """Wind-driven secondary motion: displacement grows with s^1.7 along each lock, per-lock phase."""
    hair = _find(root, 'hair'); me = hair.data; A = hair['b_amp']
    n = len(me.vertices); rest = [0.] * (3 * n); S = [0.] * n; PH = [0.] * n; LN = [0.] * n
    me.attributes['brest'].data.foreach_get('vector', rest); me.attributes['bs'].data.foreach_get('value', S)
    me.attributes['bph'].data.foreach_get('value', PH); me.attributes['bln'].data.foreach_get('value', LN)
    g = sin(2 * pi * .75 * t - pi / 2); co = []
    for i in range(n):
        s = S[i] ** 1.7; ph = PH[i]
        wx = A * (g + .3 * sin(2 * pi * 1.3 * t + ph)); wy = A * .35 * cos(2 * pi * .9 * t + ph * 1.7)
        dx, dy = wx * s * LN[i], wy * s * LN[i]; dz = .3 * math.hypot(dx, dy)
        co += [rest[3 * i] + dx, rest[3 * i + 1] + dy, rest[3 * i + 2] + dz]
    me.vertices.foreach_set('co', co); me.update()
