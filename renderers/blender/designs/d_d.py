"""Design D: hand-painted stylised game-cinematic characters.

build(name, spec) -> root empty; set_expression(root, 'neutral'|'angry'); sway(root, t).
Everything is built in character-local space (feet at z=0, facing -Y) with the root at the origin.
"""
import bpy, bmesh, math, random
import numpy as np
from mathutils import Vector, Matrix

PI = math.pi


def lin(c):
    return tuple(x ** 2.2 for x in c) + (1.0,)


# ---------------------------------------------------------------- materials
def _mix(nt, fac, a, b):
    m = nt.nodes.new('ShaderNodeMix'); m.data_type = 'RGBA'
    if isinstance(fac, float): m.inputs[0].default_value = fac
    else: nt.links.new(fac, m.inputs[0])
    for sock, v in ((m.inputs[6], a), (m.inputs[7], b)):
        if isinstance(v, tuple): sock.default_value = v
        else: nt.links.new(v, sock)
    return m.outputs[2]


def _ramp(nt, src, stops):
    r = nt.nodes.new('ShaderNodeValToRGB'); nt.links.new(src, r.inputs[0])
    el = r.color_ramp.elements
    while len(el) < len(stops): el.new(0.5)
    for e, (p, c) in zip(el, stops): e.position = p; e.color = c
    return r.outputs[0]


def pmat(name, col, rough=0.6, var=0.14, bump=0.25, bscale=90.0, wear=0.0, sss=0.0, metal=0.0,
         sheen=0.0, coat=0.0, ao=0.6, rib=0.0, hair=None, emit=0.0, radial=None):
    """Painterly PBR: noise colour patches + height gradient + AO cavity tint + edge wear + fabric bump."""
    m = bpy.data.materials.new(name)
    try: m.use_nodes = True
    except Exception: pass
    nt = m.node_tree; nt.nodes.clear()
    out = nt.nodes.new('ShaderNodeOutputMaterial'); bsdf = nt.nodes.new('ShaderNodeBsdfPrincipled')
    nt.links.new(bsdf.outputs[0], out.inputs[0])
    tc = nt.nodes.new('ShaderNodeTexCoord')
    base = lin(col)
    dark = tuple(c * 0.55 for c in base[:3]) + (1,)
    lite = tuple(min(1, c * 1.35 + 0.02) for c in base[:3]) + (1,)
    if hair:
        at = nt.nodes.new('ShaderNodeAttribute'); at.attribute_name = 'hw'
        c = _ramp(nt, at.outputs['Fac'], [(0.0, lin(hair[0])), (0.45, base), (1.0, lin(hair[1]))])
    elif radial:  # eye iris: radial gradient in object space
        ln = nt.nodes.new('ShaderNodeVectorMath'); ln.operation = 'LENGTH'
        nt.links.new(tc.outputs['Object'], ln.inputs[0])
        mr = nt.nodes.new('ShaderNodeMapRange'); nt.links.new(ln.outputs['Value'], mr.inputs[0])
        mr.inputs[2].default_value = radial
        c = _ramp(nt, mr.outputs[0], [(0.0, lite), (0.55, base), (0.85, dark), (1.0, (0.01, 0.01, 0.01, 1))])
    else:
        nz = nt.nodes.new('ShaderNodeTexNoise'); nz.inputs['Scale'].default_value = 5.0
        nz.inputs['Detail'].default_value = 3.0
        nt.links.new(tc.outputs['Object'], nz.inputs['Vector'])
        c = _ramp(nt, nz.outputs['Fac'], [(0.3, tuple(x * (1 - var) for x in base[:3]) + (1,)),
                                         (0.7, tuple(min(1, x * (1 + var)) for x in base[:3]) + (1,))])
        # vertical gradient: a touch darker toward the feet, painted-game style
        sp = nt.nodes.new('ShaderNodeSeparateXYZ'); nt.links.new(tc.outputs['Object'], sp.inputs[0])
        mr = nt.nodes.new('ShaderNodeMapRange'); nt.links.new(sp.outputs[2], mr.inputs[0])
        mr.inputs[2].default_value = 1.6; mr.inputs[3].default_value = 0.35; mr.inputs[4].default_value = 0.0
        c = _mix(nt, mr.outputs[0], c, dark)
    if ao:
        a = nt.nodes.new('ShaderNodeAmbientOcclusion'); a.inputs['Distance'].default_value = 0.04
        cav = tuple(min(1, x * 0.35) for x in base[:3]) + (1,)
        inv = nt.nodes.new('ShaderNodeMath'); inv.operation = 'SUBTRACT'; inv.inputs[0].default_value = 1.0
        nt.links.new(a.outputs['AO'], inv.inputs[1])
        mul = nt.nodes.new('ShaderNodeMath'); mul.operation = 'MULTIPLY'; mul.inputs[1].default_value = ao
        nt.links.new(inv.outputs[0], mul.inputs[0])
        c = _mix(nt, mul.outputs[0], c, cav)
    if wear:
        g = nt.nodes.new('ShaderNodeNewGeometry')
        mr = nt.nodes.new('ShaderNodeMapRange'); nt.links.new(g.outputs['Pointiness'], mr.inputs[0])
        mr.inputs[1].default_value = 0.52; mr.inputs[2].default_value = 0.6
        mul = nt.nodes.new('ShaderNodeMath'); mul.operation = 'MULTIPLY'; mul.inputs[1].default_value = wear
        nt.links.new(mr.outputs[0], mul.inputs[0])
        c = _mix(nt, mul.outputs[0], c, lite)
    nt.links.new(c, bsdf.inputs['Base Color'])
    bsdf.inputs['Roughness'].default_value = rough
    bsdf.inputs['Metallic'].default_value = metal
    if sss:
        bsdf.inputs['Subsurface Weight'].default_value = sss
        bsdf.inputs['Subsurface Radius'].default_value = (1.0, 0.35, 0.2)
        bsdf.inputs['Subsurface Scale'].default_value = 0.015
    if sheen: bsdf.inputs['Sheen Weight'].default_value = sheen
    if coat: bsdf.inputs['Coat Weight'].default_value = coat; bsdf.inputs['Coat Roughness'].default_value = 0.08
    if emit:
        bsdf.inputs['Emission Color'].default_value = base; bsdf.inputs['Emission Strength'].default_value = emit
    if bump or rib:
        if rib:
            tx = nt.nodes.new('ShaderNodeTexWave'); tx.inputs['Scale'].default_value = rib
            tx.wave_type = 'BANDS'; tx.bands_direction = 'Z'
        else:
            tx = nt.nodes.new('ShaderNodeTexNoise'); tx.inputs['Scale'].default_value = bscale
        nt.links.new(tc.outputs['Object'], tx.inputs['Vector'])
        bp = nt.nodes.new('ShaderNodeBump'); bp.inputs['Strength'].default_value = bump or 0.4
        bp.inputs['Distance'].default_value = 0.003
        nt.links.new(tx.outputs['Fac'] if 'Fac' in tx.outputs else tx.outputs[0], bp.inputs['Height'])
        nt.links.new(bp.outputs[0], bsdf.inputs['Normal'])
    return m


# ---------------------------------------------------------------- mesh helpers
class Ctx:
    def __init__(s, name, coll, root):
        s.name, s.coll, s.root = name, coll, root


def mk(cx, name, verts, faces, mat, sub=2, parent=None, loc=None, recalc=True):
    me = bpy.data.meshes.new(f"{cx.name}_{name}")
    me.from_pydata([tuple(v) for v in verts], [], faces)
    if recalc:
        bm = bmesh.new(); bm.from_mesh(me); bmesh.ops.recalc_face_normals(bm, faces=bm.faces); bm.to_mesh(me); bm.free()
    me.shade_smooth()
    ob = bpy.data.objects.new(f"{cx.name}_{name}", me); cx.coll.objects.link(ob)
    ob.parent = parent or cx.root
    if loc is not None: ob.location = loc
    me.materials.append(mat)
    if sub:
        m = ob.modifiers.new('sub', 'SUBSURF'); m.levels = sub; m.render_levels = sub
    return ob


def sphere_data(seg=16, ring=10, p=1.0):
    vs = [(0, 0, -1)]
    for i in range(1, ring):
        th = -PI / 2 + PI * i / ring
        for j in range(seg):
            ph = 2 * PI * j / seg
            v = (math.cos(th) * math.cos(ph), math.cos(th) * math.sin(ph), math.sin(th))
            vs.append(tuple(math.copysign(abs(c) ** p, c) for c in v))
    vs.append((0, 0, 1))
    fs = [(0, 1 + (j + 1) % seg, 1 + j) for j in range(seg)]
    for i in range(ring - 2):
        for j in range(seg):
            a = 1 + i * seg + j; b = 1 + i * seg + (j + 1) % seg
            fs.append((a, b, b + seg, a + seg))
    top = len(vs) - 1; base = 1 + (ring - 2) * seg
    fs += [(top, base + j, base + (j + 1) % seg) for j in range(seg)]
    return [Vector(v) for v in vs], fs


def compact(vs, fs, keep):
    idx = {}; nv = []
    for i, v in enumerate(vs):
        if keep(v): idx[i] = len(nv); nv.append(v)
    return nv, [tuple(idx[i] for i in f) for f in fs if all(i in idx for i in f)]


def ell(cx, name, c, r, mat, rot=None, seg=16, ring=10, p=1.0, sub=1, fn=None, keep=None, parent=None):
    vs, fs = sphere_data(seg, ring, p)
    if keep: vs, fs = compact(vs, fs, keep)
    R = rot.to_matrix() if hasattr(rot, 'to_matrix') else (rot or Matrix.Identity(3))
    out = []
    for v in vs:
        w = Vector((v.x * r[0], v.y * r[1], v.z * r[2]))
        if fn: w = fn(w)
        out.append(R @ w + Vector(c))
    return mk(cx, name, out, fs, mat, sub, parent)


def torus(cx, name, c, R, r, mat, rot=None, fz=1.0, seg=24, tseg=8, sy=1.0, sub=1):
    vs, fs = [], []
    M = rot.to_matrix() if rot else Matrix.Identity(3)
    for i in range(seg):
        u = 2 * PI * i / seg
        for j in range(tseg):
            v = 2 * PI * j / tseg
            p = Vector(((R + r * math.cos(v)) * math.cos(u), (R + r * math.cos(v)) * math.sin(u) * sy, r * math.sin(v) * fz))
            vs.append(M @ p + Vector(c))
    for i in range(seg):
        for j in range(tseg):
            a = i * tseg + j; b = i * tseg + (j + 1) % tseg
            a2 = ((i + 1) % seg) * tseg + j; b2 = ((i + 1) % seg) * tseg + (j + 1) % tseg
            fs.append((a, b, b2, a2))
    return mk(cx, name, vs, fs, mat, sub)


def spline(ctrl, n):
    P = [Vector(p) for p in ctrl]; P = [P[0] * 2 - P[1]] + P + [P[-1] * 2 - P[-2]]
    out = []
    for k in range(n):
        u = k / (n - 1) * (len(P) - 3); i = min(int(u), len(P) - 4); t = u - i
        p0, p1, p2, p3 = P[i:i + 4]
        out.append(0.5 * ((2 * p1) + (-p0 + p2) * t + (2 * p0 - 5 * p1 + 4 * p2 - p3) * t * t + (-p0 + 3 * p1 - 3 * p2 + p3) * t ** 3))
    return out


def prof(vals, u):
    x = u * (len(vals) - 1); i = min(int(x), len(vals) - 2); t = x - i
    return vals[i] * (1 - t) + vals[i + 1] * t


def tube_data(pts, radii, segs=12, fx=1.0, fy=1.0, rmod=None, ref=(0, 0, 1), caps=True):
    n = len(pts); pts = [Vector(p) for p in pts]
    T = [(pts[min(i + 1, n - 1)] - pts[max(i - 1, 0)]).normalized() for i in range(n)]
    ref = Vector(ref); N = ref - T[0] * ref.dot(T[0])
    if N.length < 1e-4: N = Vector((1, 0, 0)) - T[0] * T[0].x
    N.normalize(); s = 0.0; vs, ws = [], []
    for i in range(n):
        if i:
            N = (N - T[i] * N.dot(T[i])).normalized(); s += (pts[i] - pts[i - 1]).length
        B = T[i].cross(N)
        for j in range(segs):
            a = 2 * PI * j / segs
            r = radii[i] * (rmod(s, a, i / (n - 1)) if rmod else 1.0)
            vs.append(pts[i] + N * math.cos(a) * r * fx + B * math.sin(a) * r * fy); ws.append(i / (n - 1))
    fs = [(i * segs + j, i * segs + (j + 1) % segs, (i + 1) * segs + (j + 1) % segs, (i + 1) * segs + j)
          for i in range(n - 1) for j in range(segs)]
    if caps:
        c0 = len(vs); vs.append(pts[0] - T[0] * radii[0] * 0.25); ws.append(0.0)
        fs += [(c0, (j + 1) % segs, j) for j in range(segs)]
        c1 = len(vs); vs.append(pts[-1] + T[-1] * radii[-1] * 0.25); ws.append(1.0); b = (n - 1) * segs
        fs += [(c1, b + j, b + (j + 1) % segs) for j in range(segs)]
    return vs, fs, ws


def limb(cx, name, ctrl, radii, mat, n=18, sub=2, **kw):
    pts = spline(ctrl, n)
    rr = [prof(radii, k / (n - 1)) for k in range(n)]
    vs, fs, _ = tube_data(pts, rr, **kw)
    return mk(cx, name, vs, fs, mat, sub)


def folds(amp, freq, seed, bunch=0.0, at=1.0):
    """Cloth wrinkles: diagonal-ish sine folds whose phase wanders around the tube; 'bunch' piles them up near u=at."""
    rng = random.Random(seed); p1, p2, p3 = (rng.uniform(0, 6.3) for _ in range(3))
    def f(s, a, u):
        k = amp * (1 + bunch * max(0.0, 1 - abs(u - at) * 4))
        w = math.sin(freq * s + 1.7 * math.sin(a + p1) + 0.8 * math.sin(2 * a + p2) + p3)
        return 1 + k * (w ** 3 * 0.6 + w * 0.4)
    return f


def baffles(amp, period):
    return lambda s, a, u: 1 + amp * abs(math.sin(PI * s / period)) ** 0.6


def hit(ob, origin, d=(0, 1, 0)):
    dg = bpy.context.evaluated_depsgraph_get()
    ev = ob.evaluated_get(dg)
    ok, loc, nor, _ = ev.ray_cast(Vector(origin), Vector(d))
    if not ok: return Vector(origin), Vector(d) * -1
    return loc, nor


def stitches(cx, name, target, path, mat, d=(0, 1, 0), gap=0.011, size=0.0055):
    """Raised dashed stitching projected onto a garment surface."""
    bpy.context.view_layer.update()
    pts = spline(path, max(4, int(sum((Vector(path[i + 1]) - Vector(path[i])).length for i in range(len(path) - 1)) / gap)))
    vs, fs = [], []
    for i in range(len(pts) - 1):
        o = (pts[i] + pts[i + 1]) / 2 - Vector(d) * 0.3
        p, nrm = hit(target, o, d)
        t = (pts[i + 1] - pts[i]).normalized(); b = nrm.cross(t).normalized(); t = b.cross(nrm)
        c = p + nrm * 0.0012; k = len(vs)
        for sx, sy, sz in ((-1, -1, 0), (1, -1, 0), (1, 1, 0), (-1, 1, 0), (-1, -1, 1), (1, -1, 1), (1, 1, 1), (-1, 1, 1)):
            vs.append(c + t * sx * size * 0.5 + b * sy * 0.0012 + nrm * sz * 0.0016)
        fs += [(k, k + 3, k + 2, k + 1), (k + 4, k + 5, k + 6, k + 7), (k, k + 1, k + 5, k + 4),
               (k + 1, k + 2, k + 6, k + 5), (k + 2, k + 3, k + 7, k + 6), (k + 3, k, k + 4, k + 7)]
    return mk(cx, name, vs, fs, mat, 0)


def patch(cx, name, target, origin, r, mat, d=(0, 1, 0), p=0.45, sub=1):
    """A garment panel (pocket, emblem) seated on a surface, local -Y along the surface normal."""
    bpy.context.view_layer.update()
    loc, nrm = hit(target, origin, d)
    q = (nrm).to_track_quat('-Y', 'Z')
    return ell(cx, name, loc + nrm * r[1] * 0.4, r, mat, rot=q, p=p, sub=sub), loc, nrm


# ---------------------------------------------------------------- character
def build(name, spec):
    S = spec; rng = random.Random(S.get('seed', 1))
    coll = bpy.data.collections.new(name); bpy.context.scene.collection.children.link(coll)
    root = bpy.data.objects.new(name, None); coll.objects.link(root)
    cx = Ctx(name, coll, root)
    h, heads, g = S['h'], S['heads'], S.get('girth', 1.0)
    H = h / heads; rz = 0.5 * H * 0.93; rx, ry = rz * 0.82, rz * 0.9; zc = h - rz * 1.03
    zs = h - H * 1.2; zh = h * (0.40 + 0.013 * heads); sh, hip = S['sh'], S['hip']
    top, P, B = S['top'], S['pants'], S['boots']
    M = {
        'skin': pmat(name + 'skin', S['skin'], rough=0.5, var=0.08, bump=0.05, bscale=300, sss=0.25, ao=0.5),
        'top': pmat(name + 'top', top['col'], rough=top.get('rough', 0.75), bump=0.3, wear=0.35, sheen=0.3),
        'acc': pmat(name + 'acc', top['acc'], rough=0.55, bump=0.2, wear=0.3, metal=top.get('accmetal', 0.0)),
        'rib': pmat(name + 'rib', top.get('rib', top['col']), rough=0.8, bump=0.5, rib=180, ao=0.4),
        'pants': pmat(name + 'pants', P['col'], rough=0.8, bump=0.35, bscale=140, wear=0.4, sheen=0.25),
        'boot': pmat(name + 'boot', B['col'], rough=B.get('rough', 0.55), bump=0.15, wear=0.6, coat=B.get('coat', 0)),
        'bacc': pmat(name + 'bacc', B['acc'], rough=0.45, wear=0.4, metal=B.get('accmetal', 0.0)),
        'sole': pmat(name + 'sole', B['sole'], rough=0.7, bump=0.4, rib=60),
        'metal': pmat(name + 'metal', S.get('metal', (0.8, 0.8, 0.82)), rough=0.3, metal=1.0, wear=0.5, bump=0),
        'stitch': pmat(name + 'stitch', top.get('stitch', (0.95, 0.9, 0.8)), rough=0.7, bump=0, ao=0.3),
        'hair': pmat(name + 'hair', S['hair']['mid'], rough=0.38, coat=0.25, sheen=0.6, bump=0.15, bscale=400,
                     hair=(S['hair']['root'], S['hair']['tip']), ao=0.9),
        'brow': pmat(name + 'brow', S['hair']['root'], rough=0.7, bump=0, ao=0),
        'white': pmat(name + 'white', (0.96, 0.95, 0.93), rough=0.25, coat=1.0, bump=0, ao=0.4),
        'iris': pmat(name + 'iris', S['eye'], rough=0.2, coat=1.0, bump=0, ao=0, radial=1.0),
        'black': pmat(name + 'black', (0.02, 0.02, 0.025), rough=0.3, coat=1.0, bump=0, ao=0),
        'glint': pmat(name + 'glint', (1, 1, 1), rough=0.2, emit=4.0, bump=0, ao=0),
        'lip': pmat(name + 'lip', S.get('lip', tuple(c * 0.6 for c in S['skin'])), rough=0.45, bump=0, ao=0.3, sss=0.2),
        'mouth': pmat(name + 'mouth', (0.3, 0.06, 0.07), rough=0.5, bump=0, ao=0.8),
        'teeth': pmat(name + 'teeth', (0.95, 0.94, 0.88), rough=0.3, bump=0, ao=0.5),
        'tie': pmat(name + 'tie', S['hair'].get('tie', top['acc']), rough=0.4, coat=0.5, bump=0),
    }

    # ---- head
    def headfn(w):
        z = w.z / rz
        w.x *= 1 - 0.2 * max(0, -z) ** 1.6
        if w.y < 0: w.y *= 0.9 - 0.08 * max(0, -z)
        if z < -0.4: w.y -= 0.012 * (z + 0.4) * 2
        return w
    head = ell(cx, 'head', (0, 0, zc), (rx, ry, rz), M['skin'], seg=32, ring=20, fn=headfn, sub=2)
    limb(cx, 'neck', [(0, 0.012, zc - rz * 0.5), (0, 0.01, zs + 0.03)], [0.058 * g, 0.066 * g], M['skin'], n=6, segs=14)
    for sx in (-1, 1):
        ell(cx, f'ear{sx}', (sx * rx * 0.96, 0.012, zc - rz * 0.08), (rz * 0.1, rz * 0.17, rz * 0.27), M['skin'],
            rot=Matrix.Rotation(sx * 0.25, 3, 'Z'), sub=2)
    bpy.context.view_layer.update()
    np_, nn = hit(head, (0, -1, zc - rz * 0.22))
    ell(cx, 'nose', np_ + Vector((0, -0.006, 0)), (rz * 0.085, rz * 0.1, rz * 0.13), M['skin'],
        rot=Matrix.Rotation(-0.35, 3, 'X'), sub=2)
    for sx in (-1, 1):  # nostril wings
        ell(cx, f'nostril{sx}', np_ + Vector((sx * rz * 0.07, 0.002, -rz * 0.07)), (rz * 0.05, rz * 0.05, rz * 0.04), M['skin'], sub=2)

    # ---- eyes
    re = rz * S.get('eye_size', 0.2); eh = S.get('eye_h', 1.0); ez = zc - rz * 0.08; ex = rx * 0.41
    for sx in (-1, 1):
        p, nrm = hit(head, (sx * ex, -1, ez))
        E = p + Vector((0, re * 0.5, 0))
        ell(cx, f'sclera{sx}', E, (re, re * 0.8, re * 1.12 * eh), M['white'], sub=2)
        ell(cx, f'iris{sx}', (0, 0, 0), (re * 0.6, re * 0.21, re * 0.6 * min(1, eh * 1.05)), M['iris'], sub=2,
            ).location = E + Vector((0, -re * 0.66, 0))
        ell(cx, f'pupil{sx}', E + Vector((0, -re * 0.8, 0)), (re * 0.26, re * 0.08, re * 0.3), M['black'], sub=1)
        ell(cx, f'glint{sx}', E + Vector((-sx * re * 0.22 + re * 0.1, -re * 0.9, re * 0.26)), (re * 0.11, re * 0.03, re * 0.11), M['glint'], sub=1)
        ell(cx, f'glint2{sx}', E + Vector((sx * re * 0.2, -re * 0.88, -re * 0.25)), (re * 0.05, re * 0.02, re * 0.05), M['glint'], sub=1)
        # upper lid: half shell + chunky lash line, both rotate as one
        lid = ell(cx, f'lid{sx}', (0, 0, 0), (re * 1.1, re * 0.9, re * 1.2 * eh), M['skin'], seg=24, ring=12,
                  keep=lambda v: v.z > -0.05, sub=2)
        lid.location = E; lid.rotation_euler = (math.radians(S.get('lid', -40)), 0, 0)
        lash = []
        for k in range(9):
            ph = math.radians(-70 + 165 * k / 8)
            lash.append((sx * math.sin(ph) * re * 1.12, -math.cos(ph) * re * 0.93, 0.0))
        lash.append((sx * re * 1.45, re * 0.05, re * 0.32 * S.get('wing', 1.0)))
        rr = [0.12 * re + 0.12 * re * (k / 9) for k in range(10)]; rr[-1] = 0.03 * re
        vs, fs, _ = tube_data(lash, rr, segs=8, fx=0.7)
        mk(cx, f'lash{sx}', vs, fs, M['black'], sub=1, parent=lid)
        lid['rest_x'] = lid.rotation_euler.x; lid['sx'] = sx
        # brows: two meshes (neutral / angry), swapped by set_expression
        bz = ez + re * 1.55 * eh
        for ex_name, offs in (('neutral', S.get('brow_n', [0.0, 0.25, 0.3, 0.05])), ('angry', [-0.7, -0.25, 0.1, 0.2])):
            pts = []
            for k, xo in enumerate((-0.75, 0.0, 0.75, 1.35)):
                q, qn = hit(head, (sx * ex + sx * xo * re, -1, bz + offs[k] * re))
                pts.append(q + qn * 0.004)
            bw = S.get('brow_w', 1.0)
            vs, fs, _ = tube_data(spline(pts, 8), [re * bw * x for x in (0.2, 0.24, 0.24, 0.2, 0.17, 0.13, 0.09, 0.05)],
                                  segs=8, fx=0.55, ref=(0, -1, 0))
            me = bpy.data.meshes.new(f"{name}_brow{sx}_{ex_name}"); me.from_pydata([tuple(v) for v in vs], [], fs)
            me.shade_smooth(); me.materials.append(M['brow'])
        b = mk(cx, f'brow{sx}', [(0, 0, 0)], [], M['brow'], sub=2)
        b.data = bpy.data.meshes[f"{name}_brow{sx}_neutral"]

    # ---- mouth: lip line + open-snarl variant
    mz = zc - rz * 0.5
    mp, mn = hit(head, (0, -1, mz))
    mw = rz * 0.22
    shapes = {'neutral': [(-1, 0.06), (-0.5, -0.02), (0, -0.04), (0.5, -0.02), (1, 0.06)],
              'angry': [(-1, -0.12), (-0.55, 0.13), (0, 0.15), (0.55, 0.13), (1, -0.12), (0.5, -0.3), (0, -0.36), (-0.5, -0.3), (-1, -0.12)]}
    for k, sh_ in shapes.items():
        pts = []
        for xo, zo in sh_:
            q, qn = hit(head, (xo * mw, -1, mz + zo * mw))
            pts.append(q + qn * 0.0015)
        vs, fs, _ = tube_data(spline(pts, 14), [mw * 0.07] * 14, segs=8, fx=0.8)
        me = bpy.data.meshes.new(f"{name}_mouth_{k}"); me.from_pydata([tuple(v) for v in vs], [], fs)
        me.shade_smooth(); me.materials.append(M['lip'])
    mo = mk(cx, 'mouth', [(0, 0, 0)], [], M['lip'], sub=1); mo.data = bpy.data.meshes[f"{name}_mouth_neutral"]
    ell(cx, 'lowlip', mp + Vector((0, 0.002, -mw * 0.32)), (mw * 0.55, mw * 0.14, mw * 0.16), M['lip'], sub=2)
    ell(cx, 'mouthin', mp + Vector((0, 0.004, -mw * 0.07)), (mw * 0.92, mw * 0.18, mw * 0.24), M['mouth'], sub=1)
    ell(cx, 'teeth', mp + Vector((0, 0.0, -mw * 0.0)), (mw * 0.7, mw * 0.16, mw * 0.1), M['teeth'], p=0.6, sub=1)
    ell(cx, 'teethlo', mp + Vector((0, 0.001, -mw * 0.17)), (mw * 0.6, mw * 0.15, mw * 0.07), M['teeth'], p=0.6, sub=1)

    # ---- torso garment
    kind = top['kind']
    zt0 = zh - (0.06 if kind != 'puffer' else 0.02)
    tz = [zt0, zh + 0.05, zh + 0.4 * (zs - zh), zh + 0.78 * (zs - zh), zs, zs + 0.04, zs + 0.065]
    tr = [hip * 1.08, hip * 1.02, (hip + sh) * 0.43 * g, sh * 0.9, sh * 0.93, sh * 0.55, 0.075 * g]
    if kind == 'jacket': tr[3] = sh * 0.96; tr[2] = (hip + sh) * 0.41
    rm = baffles(0.09, 0.085) if kind == 'puffer' else folds(0.025, 30, rng.random(), bunch=1.5, at=0.25)
    if kind == 'puffer': tr = [r * 1.12 for r in tr[:-1]] + [0.09 * g]
    pts = spline([(0, 0.0, z) for z in tz], 24)
    rr = [prof(tr, k / 23) for k in range(24)]
    vs, fs, _ = tube_data(pts, rr, segs=24, fx=1.0, fy=S.get('depth', 0.66), rmod=rm, ref=(1, 0, 0))
    torso = mk(cx, 'torso', vs, fs, M['top'], 2)
    zw = tz[2]

    # ---- arms + hands
    ua, fa = 0.165 * h, 0.15 * h
    sr = top.get('sleeve', 1.0) * g
    for sx in (-1, 1):
        Sj = Vector((sx * sh * 0.82, 0.005, zs - 0.035))
        El = Sj + Vector((sx * 0.075, 0.03, -ua)); Wr = El + Vector((sx * 0.035, -0.04, -fa))
        ctrl = [Sj + Vector((-sx * 0.03, 0, 0.02)), Sj, (Sj + El) / 2 + Vector((sx * 0.006, 0, 0)), El, (El + Wr) / 2, Wr]
        rad = [0.086, 0.08, 0.072, 0.066, 0.062, 0.056]
        rmA = baffles(0.12, 0.07) if kind == 'puffer' else folds(0.07, 55, rng.random(), bunch=1.2, at=0.6)
        limb(cx, f'sleeve{sx}', ctrl, [r * sr for r in rad], M['top'], n=22, segs=16, rmod=rmA, ref=(0, 1, 0))
        ell(cx, f'shcap{sx}', Sj + Vector((-sx * 0.01, 0, 0.005)), (0.08 * sr, 0.075 * sr, 0.07 * sr), M['top'], sub=2)
        d = (Wr - El).normalized()
        cuffM = M['acc'] if kind == 'jacket' else M['rib']
        torus(cx, f'cuff{sx}', Wr - d * 0.01, 0.046 * sr, 0.014, cuffM, rot=d.to_track_quat('Z', 'Y'), fz=1.6)
        # chunky hand
        hs = S.get('hand', 1.0) * 1.35 * h / 1.72
        fwd = Vector((0, -1, 0)); fwd = (fwd - d * fwd.dot(d)).normalized(); inw = d.cross(fwd) * -sx
        side = Vector((-sx, 0, 0)); side = (side - d * side.dot(d) - fwd * side.dot(fwd)).normalized()
        Hc = Wr + d * 0.045 * hs
        Rm = Matrix((side, fwd, d)).transposed()
        ell(cx, f'palm{sx}', Hc, (0.026 * hs, 0.042 * hs, 0.05 * hs), M['skin'], rot=Rm, p=0.8, sub=2)
        for k in range(4):
            b0 = Hc + d * 0.042 * hs + fwd * (0.03 - 0.02 * k) * hs
            ln = (0.05 - 0.006 * abs(k - 1.3)) * hs
            fp = [b0, b0 + d * ln * 0.5 + side * 0.005, b0 + d * ln * 0.85 + side * 0.022 * hs, b0 + d * ln * 0.95 + side * 0.04 * hs]
            limb(cx, f'fing{sx}{k}', fp, [0.0115 * hs, 0.011 * hs, 0.0105 * hs, 0.0095 * hs], M['skin'], n=8, segs=8)
        tb = Hc + fwd * 0.035 * hs + d * -0.005
        limb(cx, f'thumb{sx}', [tb, tb + fwd * 0.025 * hs + d * 0.025 * hs + side * 0.01, tb + fwd * 0.02 * hs + d * 0.05 * hs + side * 0.025 * hs],
             [0.014 * hs, 0.012 * hs, 0.01 * hs], M['skin'], n=7, segs=8)

    # ---- legs / pants
    tall = B.get('tall', False); za = 0.21 * h if tall else 0.085 * h
    ell(cx, 'pelvis', (0, 0.005, zh + 0.03), (hip * 1.02, hip * 0.66, 0.12), M['pants'], sub=2)
    lr = P.get('fit', 1.0) * g
    for sx in (-1, 1):
        x0 = sx * hip * 0.52
        ctrl = [(x0, 0.0, zh + 0.04), (x0 * 1.04, -0.012, (zh + za) * 0.55), (x0 * 1.1, 0.005, za + 0.03), (x0 * 1.12, 0.008, za - 0.01)]
        rad = [0.098, 0.082, 0.072, 0.075 if not P.get('cuffed') else 0.06]
        limb(cx, f'leg{sx}', ctrl, [r * lr for r in rad], M['pants'], n=26, segs=16, ref=(0, 1, 0),
             rmod=folds(0.06, 48, rng.random(), bunch=1.6, at=0.92))
        if P.get('cuffed'):
            torus(cx, f'pcuff{sx}', (x0 * 1.12, 0.008, za + 0.005), 0.052 * lr, 0.016, M['rib'], fz=1.5)
        if P.get('cargo'):
            patch(cx, f'cargo{sx}', bpy.data.objects[f'{name}_leg{sx}'], (sx * 1, 0.0, zh * 0.62), (0.05, 0.016, 0.065),
                  M['pants'], d=(-sx, 0, 0))
            stitches(cx, f'cargost{sx}', bpy.data.objects[f'{name}_leg{sx}'],
                     [(sx * 1, -0.05, zh * 0.62 + 0.072), (sx * 1, 0.0, zh * 0.62 + 0.08), (sx * 1, 0.05, zh * 0.62 + 0.072)], M['stitch'], d=(-sx, 0, 0))
        # side seam stitch on the pants
        stitches(cx, f'pseam{sx}', bpy.data.objects[f'{name}_leg{sx}'],
                 [(sx, 0.0, zh), (sx, 0.0, (zh + za) * 0.55), (sx, 0.0, za + 0.05)], M['stitch'], d=(-sx, 0, 0), gap=0.014)
        # ---- boots
        bs = B.get('scale', 1.0) * h / 1.72; bx = x0 * 1.12
        ell(cx, f'sole{sx}', (bx, -0.03 * bs, 0.022 * bs), (0.068 * bs, 0.135 * bs, 0.024 * bs), M['sole'], p=0.55, sub=2)
        ell(cx, f'boot{sx}', (bx, -0.025 * bs, 0.065 * bs), (0.062 * bs, 0.118 * bs, 0.052 * bs), M['boot'], p=0.75, sub=2,
            fn=lambda w: w + Vector((0, 0, max(0, w.y) * 0.4)))
        ell(cx, f'toe{sx}', (bx, -0.1 * bs, 0.048 * bs), (0.058 * bs, 0.05 * bs, 0.035 * bs), M['bacc'], p=0.8, sub=2)
        if tall:
            limb(cx, f'shaft{sx}', [(bx, 0.005, 0.06 * bs), (bx, 0.004, za + 0.01)], [0.07 * bs, 0.074 * bs], M['boot'], n=8, segs=16)
            for zb in (0.42, 0.75):
                torus(cx, f'strap{sx}{zb}', (bx, 0.004, za * zb + 0.03), 0.073 * bs, 0.008, M['bacc'], fz=1.8)
                ell(cx, f'buckle{sx}{zb}', (bx + sx * 0.068 * bs, -0.02, za * zb + 0.03), (0.008, 0.016, 0.014), M['metal'], p=0.5)
        else:
            torus(cx, f'collar{sx}', (bx, 0.0, za - 0.004), 0.062 * bs, 0.02 * bs, M['boot'], fz=1.2)
            limb(cx, f'stripe{sx}', [(bx + sx * 0.062 * bs, 0.05 * bs, 0.05 * bs), (bx + sx * 0.064 * bs, -0.02 * bs, 0.07 * bs),
                                     (bx + sx * 0.06 * bs, -0.09 * bs, 0.055 * bs)], [0.008, 0.012, 0.006], M['bacc'], n=10, segs=8, fx=0.4, ref=(1, 0, 0))
        for k in range(4):  # laces
            yl = (-0.035 - 0.022 * k) * bs
            limb(cx, f'lace{sx}{k}', [(bx - 0.025 * bs, yl, 0.112 * bs - k * 0.009 * bs), (bx + 0.025 * bs, yl, 0.112 * bs - k * 0.009 * bs)],
                 [0.005, 0.005], M['stitch'] if not tall else M['bacc'], n=4, segs=6, ref=(0, 0, 1))

    # ---- garment-specific dressing
    bpy.context.view_layer.update()
    torus(cx, 'hem', (0, 0.0, zt0 + 0.012), hip * 1.04, 0.022, M['rib'] if kind != 'jacket' else M['acc'],
          fz=1.4, sy=S.get('depth', 0.66) * 1.05)
    fz_ = [zt0 + 0.03, zw, (zw + zs) / 2, zs + 0.02]
    front = [hit(torso, (0, -1, z))[0] + Vector((0, -0.004, 0)) for z in fz_]
    if kind in ('hoodie', 'jacket', 'puffer'):
        limb(cx, 'zip', front, [0.007] * 4, M['metal'] if kind != 'jacket' else M['acc'], n=24, segs=8, fx=0.5, ref=(0, 1, 0))
        pz = zs - 0.04 if kind != 'jacket' else zw + 0.06
        ell(cx, 'zippull', hit(torso, (0.0, -1, pz))[0] + Vector((0, -0.012, -0.012)), (0.008, 0.004, 0.018), M['metal'], p=0.5)
        for sx in (-1, 1):
            stitches(cx, f'zipst{sx}', torso, [(sx * 0.02, -1, z) for z in fz_], M['stitch'])
    if kind == 'hoodie':
        pk, pl, pn = patch(cx, 'pocket', torso, (0, -1, zw - 0.02), (0.13 * g, 0.014, 0.075), M['top'], p=0.5)
        stitches(cx, 'pocketst', pk, [(-0.115 * g, -1, zw - 0.085), (-0.09 * g, -1, zw + 0.045), (0.09 * g, -1, zw + 0.045), (0.115 * g, -1, zw - 0.085)],
                 M['stitch'])
        limb(cx, 'hood', [(-0.14, 0.03, zs + 0.0), (-0.11, 0.1, zs + 0.06), (0, 0.13, zs + 0.075), (0.11, 0.1, zs + 0.06), (0.14, 0.03, zs + 0.0)],
             [0.04, 0.055, 0.06, 0.055, 0.04], M['top'], n=20, segs=14, fy=0.6, ref=(0, 0, 1), rmod=folds(0.08, 60, 3))
        ell(cx, 'hoodback', (0, 0.11 + sh * 0.25, zs - 0.06), (0.13, 0.05, 0.11), M['top'], sub=2,
            fn=lambda w: w + Vector((0, 0, 0.0)))
        for sx in (-1, 1):
            a0 = hit(torso, (sx * 0.04, -1, zs + 0.0))[0]
            limb(cx, f'string{sx}', [a0 + Vector((0, -0.008, 0)), a0 + Vector((sx * 0.005, -0.02, -0.08)), a0 + Vector((sx * 0.01, -0.03, -0.16))],
                 [0.0055] * 3, M['stitch'], n=10, segs=6)
            ell(cx, f'aglet{sx}', a0 + Vector((sx * 0.01, -0.03, -0.17)), (0.007, 0.007, 0.016), M['metal'])
    elif kind == 'jacket':
        torus(cx, 'collar', (0, 0.008, zs + 0.06), 0.085 * g, 0.022, M['top'], fz=2.0, sy=0.9)
        torus(cx, 'collartrim', (0, 0.008, zs + 0.103), 0.087 * g, 0.006, M['acc'])
        em, el_, en = patch(cx, 'emblem', torso, (sh * 0.42, -1, zs - 0.1), (0.04, 0.008, 0.04), M['acc'], p=1.0, sub=2)
        q = en.to_track_quat('-Y', 'Z')
        star = []
        for k in range(10):
            a = PI / 2 + k * PI / 5; r = 0.026 if k % 2 == 0 else 0.011
            star.append((r * math.cos(a), r * math.sin(a)))
        vs = [q @ Vector((x, -yo, y)) + el_ + en * 0.009 for yo in (0.0, 0.007) for x, y in star]
        fs = [tuple(range(10)), tuple(range(19, 9, -1))] + [(k, (k + 1) % 10, 10 + (k + 1) % 10, 10 + k) for k in range(10)]
        mk(cx, 'star', vs, fs, M['top'], 0)
        torus(cx, 'emring', el_ + en * 0.007, 0.038, 0.004, M['metal'], rot=q @ Matrix.Rotation(PI / 2, 4, 'X').to_quaternion())
        stitches(cx, 'emst', torso, [(sh * 0.42 + 0.052 * math.cos(a), -1, zs - 0.1 + 0.052 * math.sin(a)) for a in np.linspace(0, 2 * PI, 14)],
                 M['stitch'])
        for sx in (-1, 1):  # gold shoulder piping + yoke seams
            limb(cx, f'pipe{sx}', [(sx * 0.08, -0.02, zs + 0.06), (sx * sh * 0.6, -0.01, zs + 0.03), (sx * sh * 1.02, 0.0, zs - 0.04)],
                 [0.007] * 3, M['acc'], n=12, segs=6)
            stitches(cx, f'yoke{sx}', torso, [(sx * 0.03, -1, zs - 0.03), (sx * sh * 0.5, -1, zs - 0.05), (sx * sh * 0.85, -1, zs - 0.07)], M['stitch'])
    elif kind == 'puffer':
        torus(cx, 'collar', (0, 0.008, zs + 0.065), 0.1 * g, 0.04, M['top'], fz=1.3, sy=0.9)
        torus(cx, 'lining', (0, 0.008, zs + 0.098), 0.098 * g, 0.012, M['acc'], sy=0.9)
        torus(cx, 'tee', (0, 0.0, zt0 - 0.012), hip * 1.0, 0.026, M['acc'], fz=1.4, sy=S.get('depth', 0.66) * 1.05)
        for sx in (-1, 1):
            ell(cx, f'badge{sx}', hit(torso, (sx * sh * 0.45, -1, zw + 0.02))[0], (0.022, 0.008, 0.022), M['acc'], p=0.5) if sx > 0 else None

    # ---- hair
    _hair(cx, S['hair'], (0, 0.008, zc + rz * 0.02), (rx * 1.04, ry * 1.04, rz * 1.04), M['hair'], M['tie'], rng)
    root['h'] = h; root['zc'] = zc; root['rz'] = rz
    set_expression(root, 'neutral')
    return root


# ---------------------------------------------------------------- hair
def _fib(n):
    ga = PI * (3 - math.sqrt(5))
    return [Vector((math.cos(ga * i) * math.sqrt(1 - (1 - 2 * (i + .5) / n) ** 2),
                    math.sin(ga * i) * math.sqrt(1 - (1 - 2 * (i + .5) / n) ** 2), 1 - 2 * (i + .5) / n)) for i in range(n)]


def _hair(cx, hs, C, R, mat, tiemat, rng):
    C, R = Vector(C), Vector(R)
    style = hs['style']; sc = R.z / 0.15
    hl_ = lambda d: 0.05 - 0.55 * d.y + (0.12 if style == 'slick' and d.y < -0.3 else 0)

    def onsurf(d, k=1.0): return C + Vector((d.x * R.x, d.y * R.y, d.z * R.z)) * k

    def push(p, k=1.06):
        q = p - C; e = Vector((q.x / R.x, q.y / R.y, q.z / R.z))
        return C + Vector((e.x * R.x, e.y * R.y, e.z * R.z)) * (k / e.length) if e.length < k else p

    def grow(d, flow, L, grav=0.05, curl=0.0, wave=0.0, n=9, to=None, k=1.07, dn=0.9):
        p = onsurf(d, 0.92); dr = (d * dn + flow).normalized(); pts = [p.copy()]
        for i in range(n):
            if to is not None: dr = (to - p).normalized()
            dr = (dr + Vector((0, 0, -grav)) + Vector((rng.uniform(-1, 1), rng.uniform(-1, 1), rng.uniform(-1, 1))) * curl).normalized()
            p = push(p + dr * (L / n), k)
            if wave: p = p + dr.cross(Vector((0, 0, 1))).normalized() * math.sin(i * 1.4) * wave
            pts.append(p.copy())
        return pts

    locks = []  # (pts, width, ref)
    dirs = _fib(260)
    if style == 'spiky':
        for d in dirs:
            if d.z < hl_(d) or rng.random() > 0.38: continue
            if d.y < -0.35:  # swept fringe falling across the forehead
                fl = Vector((0.9, -0.35, -0.15)); L = rng.uniform(0.11, 0.15) * sc; gr = 0.09
            else:
                fl = Vector((rng.uniform(-0.2, 0.2) + d.x * 0.4, 0.55, 0.55)); L = rng.uniform(0.09, 0.15) * sc; gr = 0.02
            locks.append((grow(d, fl, L, gr, 0.08, dn=0.45), rng.uniform(0.026, 0.034) * sc, d))
    elif style == 'slick':
        for d in dirs:
            if d.z < hl_(d) or rng.random() > 0.5: continue
            fl = Vector((d.x * 0.3, 1.0, 0.35 if d.y < 0 else -0.1))
            L = rng.uniform(0.24, 0.33) * sc * (1.0 if d.z > 0 else 0.8)
            locks.append((grow(d, fl, L, 0.12, 0.03, n=11, k=1.06, dn=0.15), rng.uniform(0.02, 0.026) * sc, d))
        for sx in (-1, 0.4):  # loose strands over the brow
            d = Vector((0.35 * sx, -0.75, 0.56)).normalized()
            locks.append((grow(d, Vector((0.2 * sx, -0.5, -0.4)), 0.16 * sc, 0.12, 0.05, n=9, k=1.09), 0.011 * sc, d))
    elif style == 'pigtails':
        ties = [C + Vector((sx * R.x * 0.82, 0.03, R.z * 0.62)) for sx in (-1, 1)]
        for d in dirs:
            if d.z < hl_(d) - 0.05 or rng.random() > 0.42: continue
            t = ties[0] if d.x < 0 else ties[1]
            L = (t - onsurf(d)).length
            locks.append((grow(d, Vector(), L, 0.0, 0.0, n=8, to=t, k=1.05), rng.uniform(0.026, 0.032) * sc, d))
        for sx, t in zip((-1, 1), ties):
            torus(cx, f'tie{sx}', t, 0.026 * sc, 0.011 * sc, tiemat, rot=Vector((sx, 0, 0.7)).normalized().to_track_quat('Z', 'Y'))
            for k in range(26):
                a = rng.uniform(0, 2 * PI); rr = rng.uniform(0.2, 1.0)
                out = Vector((sx * 1.0, math.cos(a) * rr * 0.9, 0.5 + math.sin(a) * rr * 0.8)).normalized()
                p = t + out * 0.01 * sc; dr = out; pts = [p.copy()]
                L = rng.uniform(0.2, 0.3) * sc; n = 10
                for i in range(n):
                    dr = (dr + Vector((0, 0, -0.22))).normalized()
                    p = push(p + dr * (L / n), 1.1)
                    p = p + dr.cross(out).normalized() * math.sin(i * 1.1 + a) * 0.008 * sc
                    pts.append(p.copy())
                locks.append((pts, rng.uniform(0.024, 0.032) * sc, out))
    # scalp cap so locks never show skin gaps (sits under the locks; locks carry the silhouette)
    cap_keep = lambda v: v.z > hl_(v.normalized()) - 0.08
    vs, fs = sphere_data(32, 18); vs, fs = compact(vs, fs, cap_keep)
    cap = mk(cx, 'scalp', [C + Vector((v.x * R.x, v.y * R.y, v.z * R.z)) * 0.985 for v in vs], fs, mat, 2)

    V, F, W, LEN, PH = [], [], [], [], []
    for pts, w, d in locks:
        n = len(pts); L = sum((pts[i + 1] - pts[i]).length for i in range(n - 1))
        rr = [w * (0.75 + 0.5 * math.sin(min(1, i / (n - 1) * 2.2) * PI / 2)) * (1 - i / (n - 1)) ** 0.8 + 0.0008 for i in range(n)]
        vs, fs, ws = tube_data(pts, rr, segs=8, fx=0.42, fy=1.0, ref=d)
        o = len(V); V += vs; F += [tuple(i + o for i in f) for f in fs]; W += ws
        LEN += [L] * len(vs); ph = rng.uniform(0, 2 * PI); PH += [ph] * len(vs)
    ob = mk(cx, 'hair', V, F, mat, 2)
    me = ob.data
    for nm, typ, vals, key in (('hw', 'FLOAT', W, 'value'), ('hl', 'FLOAT', LEN, 'value'), ('ph', 'FLOAT', PH, 'value')):
        a = me.attributes.new(nm, typ, 'POINT'); a.data.foreach_set(key, vals)
    rest = me.attributes.new('rest', 'FLOAT_VECTOR', 'POINT')
    co = np.empty(len(me.vertices) * 3, dtype=np.float32); me.vertices.foreach_get('co', co)
    rest.data.foreach_set('vector', co)


# ---------------------------------------------------------------- runtime controls
def set_expression(root, name):
    nm = root.name
    for sx in (-1, 1):
        b = bpy.data.objects[f'{nm}_brow{sx}']; b.data = bpy.data.meshes[f'{nm}_brow{sx}_{name}']
        lid = bpy.data.objects[f'{nm}_lid{sx}']
        if name == 'angry':
            lid.rotation_euler = (lid['rest_x'] + math.radians(24), math.radians(-sx * 16), 0)
        else:
            lid.rotation_euler = (lid['rest_x'], 0, 0)
    bpy.data.objects[f'{nm}_mouth'].data = bpy.data.meshes[f'{nm}_mouth_{name}']
    angry = name == 'angry'
    for part in ('mouthin', 'teeth', 'teethlo'):
        bpy.data.objects[f'{nm}_{part}'].hide_render = not angry
    bpy.data.objects[f'{nm}_lowlip'].hide_render = angry


def sway(root, t):
    """Secondary motion: tip-weighted wind sway; a coherent gust plus per-lock flutter. t in [0,1] is not periodic."""
    ob = bpy.data.objects[f'{root.name}_hair']; me = ob.data; n = len(me.vertices)
    rest = np.empty(n * 3, dtype=np.float32); me.attributes['rest'].data.foreach_get('vector', rest)
    get = lambda k: (lambda a: (me.attributes[k].data.foreach_get('value', a), a)[1])(np.empty(n, dtype=np.float32))
    hw, hl, ph = get('hw'), get('hl'), get('ph')
    w = 2 * PI * 0.75 * t
    gust = math.sin(w)
    k = hw ** 1.6 * hl
    off = np.stack([k * (0.45 * gust + 0.12 * np.sin(w * 1.7 + ph)),
                    k * (0.30 * math.sin(w + 1.2) + 0.10 * np.sin(w * 2.1 + ph * 1.3)),
                    k * (0.12 * math.cos(w) + 0.05 * np.cos(w + ph))], 1).ravel()
    me.vertices.foreach_set('co', rest + off.astype(np.float32)); me.update()
