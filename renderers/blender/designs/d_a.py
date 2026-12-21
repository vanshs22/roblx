"""Design A: stylized 3D-animation feature look.

Everything is built from one primitive: a loft along a Catmull-Rom centerline with
parallel-transport frames, radius r(t, theta) and UV=(theta, t). Head, garments, hands,
shoes, eyelids and every hair lock come from it.

API: build(name) -> root empty; set_expression(root, 'neutral'|'angry'); sway(root, t).
"""
import bpy, math, json
import numpy as np

TAU = 2 * math.pi
REG = {}
UP = np.array([0., 0., 1.]); DOWN = -UP
FWD = np.array([0., -1., 0.]); BACK = -FWD
XP = np.array([1., 0., 0.])


# ---------------------------------------------------------------- math
def sstep(a, b, x):
    x = np.clip((np.asarray(x, float) - a) / (b - a), 0, 1)
    return x * x * (3 - 2 * x)

def gauss(x, s): return np.exp(-(np.asarray(x, float) / s) ** 2)
def ell(a, b, th): return a * b / np.sqrt((a * np.cos(th)) ** 2 + (b * np.sin(th)) ** 2 + 1e-12)
def wrap(a): return (np.asarray(a, float) + np.pi) % TAU - np.pi
def nz(v):
    v = np.asarray(v, float); return v / max(np.linalg.norm(v), 1e-9)
def nrm(V): return V / np.maximum(np.linalg.norm(V, axis=-1, keepdims=True), 1e-9)
def lerp(t, xs, ys): return np.interp(np.clip(t, 0, 1), xs, ys)


def cr(pts, n, cyc=False):
    P = np.asarray(pts, float); m = len(P)
    if cyc:
        P = np.vstack([P[-1], P, P[0], P[1]]); segs = m; u = np.arange(n) / n * segs
    else:
        P = np.vstack([2 * P[0] - P[1], P, 2 * P[-1] - P[-2]]); segs = m - 1
        u = np.arange(n) / (n - 1) * segs
    k = np.minimum(u.astype(int), segs - 1); f = (u - k)[:, None]
    p0, p1, p2, p3 = P[k], P[k + 1], P[k + 2], P[k + 3]
    return 0.5 * (2 * p1 + (-p0 + p2) * f + (2 * p0 - 5 * p1 + 4 * p2 - p3) * f ** 2
                  + (-p0 + 3 * p1 - 3 * p2 + p3) * f ** 3)


def frames(C, ref, cyc=False):
    T = (np.roll(C, -1, 0) - np.roll(C, 1, 0)) if cyc else np.gradient(C, axis=0)
    T = nrm(T); r = np.asarray(ref, float)
    n = r - np.dot(r, T[0]) * T[0]
    if np.linalg.norm(n) < 0.2 * max(np.linalg.norm(r), 1e-9):  # ref ~ tangent: any perpendicular
        n = np.cross(T[0], UP if abs(T[0][2]) < 0.9 else XP)
    n = nz(n); N = np.zeros_like(C)
    for i in range(len(C)):
        n = nz(n - np.dot(n, T[i]) * T[i]); N[i] = n
    return T, N, np.cross(T, N)


def part(ctrl, rfn, nseg=24, nring=16, ref=FWD, cyc=False, cap=(0, 0), th=None):
    """Loft. theta=0 points along the frame normal (ref), theta=pi/2 along T x N."""
    C = cr(ctrl, nseg if cyc else nseg + 1, cyc)
    T, N, B = frames(C, ref, cyc)
    nv = len(C); ts = np.arange(nv) / (nv if cyc else nv - 1)
    if th is None: ths = np.arange(nring) / nring * TAU; cu = True
    else: ths = np.linspace(th[0], th[1], nring); cu = False
    TT, HH = np.meshgrid(ts, ths, indexing='ij')
    R = np.broadcast_to(rfn(TT, HH), TT.shape)
    V = C[:, None] + R[..., None] * (np.cos(HH)[..., None] * N[:, None] + np.sin(HH)[..., None] * B[:, None])
    return dict(V=V, cu=cu, cv=cyc, c0=C[0] if cap[0] else None, c1=C[-1] if cap[1] else None)


def gridpart(V, cu=False, cv=False, c0=None, c1=None):
    return dict(V=np.asarray(V, float), cu=cu, cv=cv, c0=c0, c1=c1)


class Lathe:
    """Straight vertical loft with analytic surface point lookup pt(t, theta, off)."""
    def __init__(s, cx, cy, z0, z1, rfn): s.cx, s.cy, s.z0, s.z1, s.rfn = cx, cy, z0, z1, rfn
    def pt(s, t, th, off=0.0):
        t = np.asarray(t, float); th = np.asarray(th, float)
        r = s.rfn(t, th) + off
        return np.stack(np.broadcast_arrays(s.cx + r * np.sin(th), s.cy - r * np.cos(th),
                                            s.z0 + t * (s.z1 - s.z0)), -1)
    def part(s, nseg=24, nring=32, cap=(1, 1)):
        return part([(s.cx, s.cy, s.z0), (s.cx, s.cy, s.z1)], s.rfn, nseg, nring, FWD, cap=cap)
    def inside(s, Q):
        t = (Q[..., 2] - s.z0) / (s.z1 - s.z0)
        th = np.arctan2(Q[..., 0] - s.cx, -(Q[..., 1] - s.cy))
        rho = np.hypot(Q[..., 0] - s.cx, Q[..., 1] - s.cy)
        return (t > 0) & (t < 1) & (rho < s.rfn(np.clip(t, 0, 1), th))
    def normal(s, t, th):
        e = 1e-3
        a = s.pt(t + e, th) - s.pt(t - e, th); b = s.pt(t, th + e) - s.pt(t, th - e)
        n = nrm(np.cross(b, a))
        hc = np.array([s.cx, s.cy, (s.z0 + s.z1) / 2])
        flip = np.sum(n * (s.pt(t, th) - hc), -1) < 0
        return np.where(flip[..., None], -n, n)


def collide(h, P, m):
    """Push points out of the head lathe to surface+m (bisection along rays from head centre)."""
    c = np.array([h.cx, h.cy, h.z0 + 0.55 * (h.z1 - h.z0)])
    d = P - c; L = np.linalg.norm(d, axis=-1); u = d / np.maximum(L, 1e-9)[..., None]
    lo = np.zeros_like(L); hi = np.full_like(L, h.z1 - h.z0)
    for _ in range(14):
        mid = (lo + hi) / 2; ins = h.inside(c + u * mid[..., None])
        lo = np.where(ins, mid, lo); hi = np.where(ins, hi, mid)
    S = lo + m
    return np.where((L < S)[..., None], c + u * S[..., None], P)


# ---------------------------------------------------------------- mesh / objects
def _verts(parts):
    out = []
    for p in parts:
        out.append(p['V'].reshape(-1, 3))
        for c in (p['c0'], p['c1']):
            if c is not None: out.append(np.asarray(c, float)[None])
    return np.concatenate(out)


def mesh(name, parts):
    faces, uvs, off = [], [], 0
    for p in parts:
        nv, nu = p['V'].shape[:2]
        du = 1 / (nu if p['cu'] else nu - 1); dv = 1 / (nv if p['cv'] else nv - 1)
        I = lambda i, j: off + (i % nv) * nu + (j % nu)
        for i in range(nv if p['cv'] else nv - 1):
            for j in range(nu if p['cu'] else nu - 1):
                faces.append((I(i, j), I(i, j + 1), I(i + 1, j + 1), I(i + 1, j)))
                uvs += [(j * du, i * dv), ((j + 1) * du, i * dv), ((j + 1) * du, (i + 1) * dv), (j * du, (i + 1) * dv)]
        k = off + nv * nu
        for ci, row, v in ((p['c0'], 0, 0.0), (p['c1'], nv - 1, 1.0)):
            if ci is None: continue
            for j in range(nu if p['cu'] else nu - 1):
                f = (k, I(row, j + 1), I(row, j)) if row == 0 else (k, I(row, j), I(row, j + 1))
                faces.append(f); uvs += [(0.5, v), ((j + 1) * du, v), (j * du, v)]
            k += 1
        off = k
    me = bpy.data.meshes.new(name)
    me.from_pydata(_verts(parts).tolist(), [], faces)
    uv = me.uv_layers.new(name='UV')
    uv.data.foreach_set('uv', np.asarray(uvs, np.float32).ravel())
    me.update(); me.shade_smooth()
    return me


def obj(name, parts, mat, root, subd=2, solid=0.0, tag=None):
    ob = bpy.data.objects.new(name, mesh(name, parts))
    bpy.context.scene.collection.objects.link(ob)
    ob.parent = root; ob.data.materials.append(mat)
    if solid:
        s = ob.modifiers.new('solid', 'SOLIDIFY'); s.thickness = solid; s.offset = 0.0
    if subd:
        m = ob.modifiers.new('subd', 'SUBSURF'); m.levels = 1; m.render_levels = subd
    if tag: ob[tag] = 1
    return ob


def set_verts(ob, parts):
    ob.data.vertices.foreach_set('co', _verts(parts).astype(np.float32).ravel()); ob.data.update()


# ---------------------------------------------------------------- materials
def mat(name, col, rough=0.5, sss=0.0, sheen=0.0, coat=0.0, metal=0.0, bump=None, bs=0.3,
        ramp=None, rampsrc='uvy', stripe=None, aniso=0.0):
    m = bpy.data.materials.new(name)
    if m.node_tree is None: m.use_nodes = True
    nt = m.node_tree; L = nt.links
    p = next(n for n in nt.nodes if n.type == 'BSDF_PRINCIPLED'); I = p.inputs
    I['Base Color'].default_value = (*col, 1); I['Roughness'].default_value = rough
    I['Metallic'].default_value = metal
    if sss:
        I['Subsurface Weight'].default_value = sss
        I['Subsurface Radius'].default_value = (1.0, 0.4, 0.25); I['Subsurface Scale'].default_value = 0.012
    if sheen:
        I['Sheen Weight'].default_value = sheen; I['Sheen Roughness'].default_value = 0.4
        I['Sheen Tint'].default_value = (*[min(1, c * 1.6 + .25) for c in col], 1)
    if coat:
        I['Coat Weight'].default_value = coat; I['Coat Roughness'].default_value = 0.04
    if aniso: I['Anisotropic'].default_value = aniso
    tc = nt.nodes.new('ShaderNodeTexCoord')
    def sep():
        s = nt.nodes.new('ShaderNodeSeparateXYZ'); L.new(tc.outputs['UV'], s.inputs[0]); return s
    if ramp:  # list of (pos, rgb), driven by UV v (along lock / garment) or UV u
        cr_ = nt.nodes.new('ShaderNodeValToRGB'); e = cr_.color_ramp.elements
        e[0].position, e[0].color = ramp[0][0], (*ramp[0][1], 1)
        e[1].position, e[1].color = ramp[-1][0], (*ramp[-1][1], 1)
        for pos, c in ramp[1:-1]: el = e.new(pos); el.color = (*c, 1)
        L.new(sep().outputs['Y' if rampsrc == 'uvy' else 'X'], cr_.inputs['Fac'])
        L.new(cr_.outputs['Color'], I['Base Color'])
    if stripe:  # side stripe at u=.25/.75 of a leg loft
        x = sep(); a = nt.nodes.new('ShaderNodeMath'); a.operation = 'MULTIPLY'; a.inputs[1].default_value = 2
        b = nt.nodes.new('ShaderNodeMath'); b.operation = 'PINGPONG'; b.inputs[1].default_value = 0.5
        c = nt.nodes.new('ShaderNodeMath'); c.operation = 'LESS_THAN'; c.inputs[1].default_value = stripe[1]
        L.new(x.outputs['X'], a.inputs[0]); L.new(a.outputs[0], b.inputs[0])
        d = nt.nodes.new('ShaderNodeMath'); d.operation = 'ABSOLUTE'
        s2 = nt.nodes.new('ShaderNodeMath'); s2.operation = 'SUBTRACT'; s2.inputs[1].default_value = 0.5
        L.new(b.outputs[0], s2.inputs[0]); L.new(s2.outputs[0], d.inputs[0])
        L.new(d.outputs[0], c.inputs[0])
        r = nt.nodes.new('ShaderNodeValToRGB'); r.color_ramp.interpolation = 'CONSTANT'
        e = r.color_ramp.elements; e[0].color = (*col, 1); e[1].position = 0.5; e[1].color = (*stripe[0], 1)
        L.new(c.outputs[0], r.inputs['Fac']); L.new(r.outputs['Color'], I['Base Color'])
    if bump:
        bp = nt.nodes.new('ShaderNodeBump'); bp.inputs['Strength'].default_value = bs
        bp.inputs['Distance'].default_value = 0.002
        if bump in ('knit', 'hair', 'rib', 'zip'):
            w = nt.nodes.new('ShaderNodeTexWave'); w.wave_type = 'BANDS'
            w.bands_direction = 'Y' if bump == 'zip' else 'X'
            w.inputs['Scale'].default_value = {'knit': 90, 'hair': 9, 'rib': 40, 'zip': 160}[bump]
            w.inputs['Distortion'].default_value = {'knit': 3, 'hair': 2.5, 'rib': 0, 'zip': 0}[bump]
            w.inputs['Detail'].default_value = 2
            L.new(tc.outputs['UV'], w.inputs['Vector']); L.new(w.outputs['Fac'], bp.inputs['Height'])
        else:  # fleece / twill / leather grain: fine object-space noise
            n = nt.nodes.new('ShaderNodeTexNoise')
            n.inputs['Scale'].default_value = {'fleece': 600, 'twill': 900, 'leather': 260, 'rubber': 120}[bump]
            n.inputs['Detail'].default_value = 3
            L.new(tc.outputs['Object'], n.inputs['Vector']); L.new(n.outputs['Fac'], bp.inputs['Height'])
        L.new(bp.outputs['Normal'], I['Normal'])
    return m


def eye_mat(name, iris_dark, iris_light):
    sclera = (0.82, 0.8, 0.76)
    m = mat(name, sclera, rough=0.25, coat=1.0, sss=0.05,
            ramp=[(0.0, (0.004, 0.004, 0.004)), (0.05, (0.004, 0.004, 0.004)), (0.062, iris_dark),
                  (0.11, iris_light), (0.15, tuple(c * 0.35 for c in iris_dark)), (0.165, sclera), (1.0, sclera)])
    return m


# ---------------------------------------------------------------- head & face
def head_lathe(sp):
    W, D = sp['hw'], sp['hd']; jaw = sp['jaw']
    def f(t, th):
        t = np.clip(t, 0, 1); w_ = wrap(th)
        prof = np.sin(np.pi * np.clip(0.1 + 0.9 * t, 0, 1)) ** 0.42
        w = W / 2 * prof * (jaw + (1 - jaw) * sstep(0.08, 0.55, t)); d = D / 2 * prof
        r = ell(w, d, th)
        bk = np.clip(-np.cos(th), 0, 1)
        r = r * (1 + 0.09 * sstep(0.45, 0.85, t) * bk) * (1 - 0.22 * (1 - sstep(0.05, 0.5, t)) * bk)
        r = r + sp['nose'] * gauss(t - sp['tn'], 0.05) * gauss(w_, 0.13)
        r = r + sp['nose'] * 0.35 * gauss(t - sp['tn'] + 0.03, 0.03) * (gauss(w_ - 0.11, 0.06) + gauss(w_ + 0.11, 0.06))
        r = r + sp['chin'] * gauss(t - 0.09, 0.07) * gauss(w_, 0.32)
        r = r + sp['cheek'] * gauss(t - 0.30, 0.08) * (gauss(w_ - 0.65, 0.3) + gauss(w_ + 0.65, 0.3))
        for sg in (1, -1):
            r = r - sp['er'] * 0.35 * gauss(t - sp['te'], 0.06) * gauss(w_ - sg * sp['the'], 0.2)
        r = r + 0.004 * gauss(t - sp['te'] - 0.1, 0.045) * gauss(w_, 0.65)
        return r
    return Lathe(0.0, sp['hcy'], sp['z0'], sp['z1'], f)


def sphere(c, R, f, s, up, phi=(0.08, math.pi - 0.08), nphi=14, npsi=20):
    ph = np.linspace(phi[0], phi[1], nphi); ps = np.arange(npsi) / npsi * TAU
    P, S = np.meshgrid(ph, ps, indexing='ij')
    d = np.cos(P)[..., None] * f + np.sin(P)[..., None] * (np.cos(S)[..., None] * s + np.sin(S)[..., None] * up)
    return gridpart(c + R * d, cu=True, c0=c + R * f, c1=c - R * f)


def lid(c, R, f, s, up, edge, upper, nu=18, nv=7):
    az = np.linspace(-1.6, 1.6, nu); e = edge(az)
    v = np.linspace(0, 1, nv)[:, None]
    el = e[None] + v * ((1.45 if upper else -1.35) - e[None])
    A = az[None].repeat(nv, 0)
    d = (np.cos(el) * np.cos(A))[..., None] * f + (np.cos(el) * np.sin(A))[..., None] * s + np.sin(el)[..., None] * up
    return gridpart(c + R * d)


EXPR = {
    'angry': dict(eu=0.17, el=0.24, tilt=0.5, bdrop=0.075, bin=0.06, sl=-0.9, sr=-0.9, op=0.55, teeth=1, tongue=0),
}


def make_face(root, h, sp, M, e):
    tag = 'face'
    for sg in (1, -1):
        a = sg * sp['the'] * 0.3
        f = np.array([math.sin(a), -math.cos(a), 0.0]); s = sg * np.array([math.cos(a), math.sin(a), 0.0])
        c = h.pt(sp['te'], sg * sp['the'], -sp['er'] * 0.5)
        er = sp['er']
        obj('eye%d' % sg, [sphere(c, er, f, s, UP)], M['eye'], root, 2, tag=tag)
        A = 1.3
        eu = lambda az: e['eu'] * np.maximum(1 - (az / A) ** 2, -0.45) - e['tilt'] * 0.4 * np.clip(-az / A, 0, 1) \
            + e['tilt'] * 0.08 * np.clip(az / A, 0, 1)
        el = lambda az: -e['el'] * np.maximum(1 - (az / A) ** 2, -0.45)
        R = er * 1.07
        obj('lids%d' % sg, [lid(c, R, f, s, UP, eu, True), lid(c, R, f, s, UP, el, False)],
            M['skin'], root, 2, solid=0.0018, tag=tag)
        az = np.linspace(-1.15, 1.32, 9)
        lp = c + (R + 0.0012) * (np.cos(eu(az) + 0.03)[:, None] * (np.cos(az)[:, None] * f + np.sin(az)[:, None] * s)
                                + np.sin(eu(az) + 0.03)[:, None] * UP)
        lp[-1] += 0.004 * s + 0.002 * UP  # outer flick
        obj('lash%d' % sg, [part(lp, lambda t, th: 0.0011 + 0.0016 * t, 12, 6, cap=(1, 1))], M['lash'], root, 1, tag=tag)
        # brow: tapered flat loft riding the skull
        u = np.linspace(0, 1, 6)
        bt = sp['te'] + sp['bh'] + 0.022 * np.sin(np.pi * u) * (1 - e['tilt'] * 0.6) - e['bdrop'] * (1 - u) ** 1.5 \
            + e['tilt'] * 0.02 * u
        bth = sg * (sp['the'] - 0.24 + e['bin'] * 0.0 + u * 0.52 - e['bin'] * (1 - u))
        bp = h.pt(bt, bth, 0.0025)
        bw, bk = sp['bw'], sp['bk']
        obj('brow%d' % sg, [part(bp, lambda t, th: ell(bw * (1 - 0.55 * t), bk * (1 - 0.4 * t), th), 14, 10,
                                 ref=np.array([math.sin(sg * sp['the']), -math.cos(sg * sp['the']), 0.3]), cap=(1, 1))],
            M['brow'], root, 2, tag=tag)
    # mouth: polygon from params (width, smile per side, open, teeth)
    s = np.linspace(-1, 1, 15); sm = np.where(s > 0, e['sl'], e['sr'])
    k, ko, tm, mw = 0.03, 0.05, sp['tm'], sp['mw']
    tu = tm + sm * s ** 2 * k + e['op'] * 0.45 * (1 - s ** 2) * ko
    tl = tm + sm * s ** 2 * k - e['op'] * (1 - s ** 2) * ko
    th = s * mw * (1 + 0.08 * np.clip(sm, 0, 1) * s ** 2)
    lipr = lambda a, b: (lambda t, _: a + b * np.sin(np.pi * t) ** 0.7)
    if e['op'] > 0.02:
        v = np.linspace(0, 1, 6)[:, None]
        cav = h.pt(tl[None] + v * (tu - tl)[None], th[None], 0.0007)
        obj('mouth', [gridpart(cav)], M['mouthin'], root, 1, tag=tag)
        if e['teeth']:
            tt = tu[None] - v * 0.42 * (tu - tl)[None]
            obj('teeth', [gridpart(h.pt(tt, th[None] * 0.92, 0.0011))], M['teeth'], root, 1, tag=tag)
        if e['tongue']:
            tt = tl[None] + v * 0.3 * (tu - tl)[None]
            obj('tongue', [gridpart(h.pt(tt, th[None] * 0.7, 0.0010))], M['tongue'], root, 1, tag=tag)
        obj('lipU', [part(h.pt(tu, th, 0.0012), lipr(0.0008, 0.0016), 20, 8, cap=(1, 1))], M['lip'], root, 2, tag=tag)
        obj('lipL', [part(h.pt(tl, th, 0.0014), lipr(0.0008, 0.0024), 20, 8, cap=(1, 1))], M['lip'], root, 2, tag=tag)
    else:
        obj('lipU', [part(h.pt(tu, th, 0.0006), lipr(0.0006, 0.0010), 20, 8, cap=(1, 1))], M['mouthin'], root, 2, tag=tag)
        ss = s * 0.6
        obj('lipL', [part(h.pt(tm - 0.022 + 0.01 * ss ** 2 + sm * 0.0, ss * mw, 0.0006), lipr(0.0006, 0.0032), 16, 8,
                          cap=(1, 1))], M['lip'], root, 2, tag=tag)


def set_expression(root, e):
    for c in list(root.children):
        if c.get('face'): bpy.data.objects.remove(c, do_unlink=True)
    REG[root.name]['face'](e)


# ---------------------------------------------------------------- hair
def grow(h, R, N, D0, L, bias, nseg, m):
    P = R - N * 0.003; d = nrm(D0); pts = [P.copy()]
    for i in range(nseg):
        d = nrm(d + bias(P, d, (i + 1) / nseg))
        Pn = collide(h, P + d * (L / nseg)[:, None], m)
        d = nrm(Pn - P); P = Pn; pts.append(P)
    return np.stack(pts, 1)


def scalp_roots(h, rng, n, hl):
    th = rng.uniform(-np.pi, np.pi, n)
    lo = hl(th); t = lo + (0.985 - lo) * rng.uniform(0, 1, n) ** 0.8
    return t, th, h.pt(t, th), h.normal(t, th)


def hair_obj(root, h, M, groups, hl, nseg=10):
    """groups: list of dicts with P (n,k,3) centerlines, w, th, a(amp), m, ref (n,3), tp."""
    locks, parts = [], []
    for g in groups:
        for i in range(len(g['P'])):
            l = dict(p=g['P'][i].round(5).tolist(), w=float(g['w'][i]), t=float(g['th'][i]), a=float(g['a']),
                     m=float(g['m'][i]), r=g['ref'][i].round(4).tolist(), tp=g['tp'], ph=float(g['ph'][i]))
            locks.append(l); parts.append(_lock(np.array(l['p']), l))
    ob = obj('hair', parts, M['hair'], root, 1)
    ob['locks'] = json.dumps(locks)
    # dark scalp cap under the locks
    u = np.arange(40) / 40 * TAU; v = np.linspace(0, 1, 12)[:, None]
    lo = hl(u)[None] - 0.03; t = lo + v * (0.99 - lo)
    cap = h.pt(t, u[None], 0.0015)
    obj('scalp', [gridpart(cap, cu=True, c1=h.pt(1.0, 0.0, 0.0) + [0, 0, 0.001])], M['scalp'], root, 2)
    return ob


def _lock(Q, l):
    w, t_, tp = l['w'], l['t'], l['tp']
    rf = lambda t, th: ell(w / 2 * ((0.55 + 0.45 * sstep(0, 0.25, t)) * (1 - t ** tp) + 0.04),
                           t_ / 2 * ((0.6 + 0.4 * sstep(0, 0.25, t)) * (1 - t ** tp) + 0.08), th)
    return part(Q, rf, len(Q) - 1, 6, ref=np.array(l['r']), cap=(0, 1))


WIND = nz([1.0, -0.25, 0.12]); SIDE = nz([0.2, 1.0, 0.3])


def sway(root, t):
    ob = next(c for c in root.children if c.get('locks'))
    h = REG[root.name]['head']; parts = []
    for l in json.loads(ob['locks']):
        P = np.array(l['p']); s = np.linspace(0, 1, len(P))[:, None]
        disp = l['a'] * s ** 2 * (WIND * np.sin(np.pi * t + l['ph']) + 0.35 * SIDE * np.sin(2.6 * np.pi * t + 1.7 * l['ph']))
        Q = P + disp; Q[1:] = collide(h, Q[1:], l['m'])
        parts.append(_lock(Q, l))
    set_verts(ob, parts)


# ---------------------------------------------------------------- body pieces
def neck(root, M, sp):
    z = sp['z0']
    obj('neck', [Lathe(0, sp['hcy'] + 0.01, z - 0.09, z + 0.07, lambda t, th: sp['nr'] * (1 + 0.15 * (1 - t)) + 0 * th)
                 .part(10, 20, cap=(0, 0))], M['skin'], root, 2)


def hand(W, E, sg, s, M):
    d = nz(W - E); pn = nz(np.array([-sg, 0, 0]) - np.dot([-sg, 0, 0], d) * d); wa = np.cross(d, pn)
    th = -sg * wa  # thumb side (forward)
    parts = [part([W - d * 0.01 * s, W + d * 0.03 * s, W + d * 0.06 * s],
                  lambda t, q: ell(0.031 * s * (0.8 + 0.2 * np.sin(np.pi * t)), 0.012 * s, q), 10, 14, ref=pn, cap=(1, 1))]
    for i, ln in enumerate((0.95, 1.0, 0.95, 0.78)):
        b = W + d * 0.055 * s + th * (0.018 - 0.012 * i) * s
        L = 0.045 * s * ln
        pts = [b, b + d * L * 0.45 + pn * 0.003 * s, b + d * L * 0.8 + pn * 0.012 * s, b + d * L * 0.95 + pn * 0.022 * s]
        parts.append(part(pts, lambda t, q: 0.0056 * s * (1 - 0.25 * t) * (1 + 0.06 * np.cos(2 * q)), 10, 8, ref=pn, cap=(1, 1)))
    b = W + d * 0.02 * s + th * 0.02 * s + pn * 0.006 * s
    parts.append(part([b, b + d * 0.02 * s + th * 0.012 * s + pn * 0.008 * s, b + d * 0.04 * s + th * 0.006 * s + pn * 0.016 * s],
                      lambda t, q: 0.0068 * s * (1 - 0.25 * t), 10, 8, ref=pn, cap=(1, 1)))
    return parts


def arm_pts(sp, sg):
    sx, zs = sp['sx'], sp['zs']
    S = np.array([sg * sx, 0.0, zs]); E = np.array([sg * (sx + sp['ao']), 0.03, zs - sp['ua']])
    W = np.array([sg * (sx + sp['ao'] * 1.6), -0.005, zs - sp['ua'] - sp['fa']])
    return S, E, W


def sleeve(S, E, W, r0, r1, cuff, rib=True, blouse=0.008, fold=0.004, extra=0.0, puff=1.0):
    def f(t, th):
        r = lerp(t, [0, 0.12, 0.5, 0.88, 1], [r0, r0 * 0.95 * puff, (r0 + r1) / 2 * 1.05 * puff, r1 * puff, cuff])
        r = r + fold * np.sin(55 * t + 1.2 * np.sin(2 * th + 0.7)) * gauss(t - 0.5, 0.09)
        r = r + fold * 0.6 * np.sin(38 * t + 0.8 * np.sin(3 * th)) * gauss(t - 0.75, 0.08)
        r = r + blouse * gauss(t - 0.86, 0.04) * (1 + 0.3 * np.sin(3 * th))
        r = r - 0.0012 * gauss(wrap(th - np.pi), 0.05)  # underarm seam
        if rib: r = r + 0.0016 * (0.5 + 0.5 * np.cos(28 * th)) * sstep(0.9, 0.93, t)
        return r + extra
    ext = W + nz(W - E) * 0.005
    return part([S, E, ext], f, 40, 40, ref=FWD)


def pants(sp, sg, radii, cuff=None, fold=0.004):
    H = np.array([sg * sp['hx'], 0.0, sp['zh'] + 0.03]); K = np.array([sg * (sp['hx'] + 0.006), -0.012, sp['zk']])
    A = np.array([sg * (sp['hx'] + 0.012), 0.004, sp['za']])
    def f(t, th):
        r = lerp(t, [0, 0.3, 0.55, 0.8, 1], radii)
        r = r + fold * np.sin(45 * t + 1.2 * np.sin(2 * th + 1.0)) * gauss(t - 0.5, 0.08)
        r = r + fold * 0.8 * np.sin(90 * t + 0.8 * np.sin(2 * th)) * gauss(t - 0.88, 0.06)  # ankle stacking
        r = r - 0.0012 * (gauss(wrap(th - np.pi / 2), 0.04) + gauss(wrap(th + np.pi / 2), 0.04))  # side seams
        if cuff:
            r = np.where(t > 0.93, cuff + 0.0016 * (0.5 + 0.5 * np.cos(28 * th)), r)
        return r
    return part([H, K, A], f, 44, 40, ref=FWD)


def pelvis(sp, a, b):
    return Lathe(0, 0, sp['zh'] - 0.13, sp['zh'] + 0.12,
                 lambda t, th: ell(a, b, th) * (0.35 + 0.65 * sstep(0, 0.45, t))).part(16, 32, cap=(1, 0))


def shoe(sp, sg, M, root, h=0.05, w=0.044, ln=0.2, sole=0.022, kind='sneaker'):
    x = sg * (sp['hx'] + 0.016); y0 = 0.055; zc = sole + h * 0.42
    ctrl = [(x, y0, zc + 0.004), (x, y0 - ln * 0.35, zc), (x, y0 - ln * 0.7, zc - 0.004), (x, y0 - ln, zc - 0.008)]
    def up(t, th):
        hh = lerp(t, [0, 0.3, 0.6, 1], [h * 0.62, h * 0.6, h * 0.42, h * 0.3])
        ww = lerp(t, [0, 0.4, 0.75, 1], [w * 0.8, w, w * 1.02, w * 0.85])
        r = ell(ww, hh, th) * (1 - 0.45 * np.clip(-np.cos(th), 0, 1)) * np.sqrt(np.clip(np.sin(np.pi * (0.03 + 0.94 * t)), 0, 1))
        return r + 0.0012 * gauss(t - 0.62, 0.01)  # toe-cap seam ridge
    up_p = part(ctrl, up, 30, 28, ref=UP, cap=(1, 1))
    def so(t, th):
        ww = lerp(t, [0, 0.4, 0.75, 1], [w * 0.95, w * 1.1, w * 1.14, w * 0.95]) + 0.004
        r = ell(ww, sole * 0.55, th) * np.sqrt(np.clip(np.sin(np.pi * (0.02 + 0.96 * t)), 0, 1))
        return r + 0.0015 * np.sin(70 * t) * np.clip(-np.cos(th), 0, 1) + 0.001 * gauss(np.cos(th), 0.15)
    sc = [(x, y0 + 0.004, sole * 0.5), (x, y0 - ln * 0.5, sole * 0.5), (x, y0 - ln - 0.006, sole * 0.55)]
    obj('sole%d' % sg, [part(sc, so, 30, 28, ref=UP, cap=(1, 1))], M['sole'], root, 2)
    parts = [up_p]
    if kind == 'boot':
        parts.append(Lathe(x, y0 - 0.035, zc, zc + 0.16,
                           lambda t, th: ell(0.05, 0.055, th) * (1 - 0.12 * t) + 0.003 * gauss(t - 0.95, 0.03)).part(12, 28, cap=(0, 0)))
    obj('shoe%d' % sg, parts, M['shoe'], root, 2)
    lp = []
    for i in range(4 if kind == 'sneaker' else 5):
        yy = y0 - ln * (0.26 + 0.09 * i) + (0.02 if kind == 'boot' else 0); zz = zc + h * (0.55 - 0.07 * i) - 0.004
        lp.append(part([(x - w * 0.55, yy, zz), (x, yy - 0.003, zz + 0.006), (x + w * 0.55, yy, zz)],
                       lambda t, th: 0.0025 + 0 * t, 8, 6, cap=(1, 1)))
    obj('laces%d' % sg, lp, M['lace'], root, 1)


# ---------------------------------------------------------------- characters
SPECS = {
    'hero': dict(z0=1.15, z1=1.405, hw=0.215, hd=0.215, hcy=0.005, jaw=0.84, te=0.46, the=0.37, er=0.0235,
                 nose=0.02, tn=0.33, tm=0.195, mw=0.3, chin=0.004, cheek=0.006, bh=0.1, bw=0.0062, bk=0.0024,
                 nr=0.041, sx=0.13, zs=1.05, ao=0.055, ua=0.19, fa=0.18, hx=0.072, zh=0.70, zk=0.40, za=0.10, hs=1.0,
                 skin=(0.62, 0.36, 0.24), iris=((0.12, 0.05, 0.01), (0.45, 0.22, 0.05)), seed=3,
                 neutral=dict(eu=0.44, el=0.3, tilt=0, bdrop=0, bin=0, sl=0.7, sr=0.55, op=0.16, teeth=1, tongue=0)),
    'rival': dict(z0=1.33, z1=1.585, hw=0.195, hd=0.21, hcy=0.0, jaw=0.76, te=0.45, the=0.35, er=0.0205,
                  nose=0.022, tn=0.32, tm=0.185, mw=0.27, chin=0.007, cheek=0.002, bh=0.095, bw=0.0068, bk=0.0028,
                  nr=0.042, sx=0.175, zs=1.235, ao=0.07, ua=0.22, fa=0.2, hx=0.085, zh=0.80, zk=0.45, za=0.11, hs=1.15,
                  skin=(0.74, 0.52, 0.41), iris=((0.03, 0.12, 0.25), (0.25, 0.55, 0.8)), seed=7,
                  neutral=dict(eu=0.34, el=0.28, tilt=0.12, bdrop=0.01, bin=0.0, sl=0.7, sr=-0.15, op=0.0, teeth=0, tongue=0)),
    'friend': dict(z0=0.975, z1=1.235, hw=0.218, hd=0.214, hcy=0.0, jaw=0.9, te=0.43, the=0.385, er=0.026,
                   nose=0.015, tn=0.31, tm=0.185, mw=0.31, chin=0.002, cheek=0.009, bh=0.105, bw=0.0052, bk=0.0021,
                   nr=0.034, sx=0.14, zs=0.88, ao=0.06, ua=0.16, fa=0.15, hx=0.068, zh=0.55, zk=0.31, za=0.085, hs=0.9,
                   skin=(0.36, 0.19, 0.11), iris=((0.06, 0.1, 0.02), (0.3, 0.38, 0.1)), seed=11,
                   neutral=dict(eu=0.5, el=0.3, tilt=0, bdrop=-0.012, bin=0, sl=0.95, sr=0.95, op=0.3, teeth=1, tongue=1)),
}


def common_mats(sp, hair_root, hair_tip):
    sk = sp['skin']
    return dict(skin=mat('skin', sk, 0.45, sss=0.15), eye=eye_mat('eye', *sp['iris']),
                lash=mat('lash', (0.015, 0.01, 0.008), 0.5), brow=mat('brow', tuple(c * 0.6 for c in hair_root), 0.7, bump='hair', bs=0.5),
                mouthin=mat('mouthin', (0.09, 0.012, 0.012), 0.6), teeth=mat('teeth', (0.85, 0.82, 0.74), 0.3, sss=0.1),
                tongue=mat('tongue', (0.45, 0.09, 0.08), 0.4), lip=mat('lip', (sk[0] * 0.95, sk[1] * 0.55, sk[2] * 0.55), 0.35, sss=0.15),
                hair=mat('hair', hair_tip, 0.38, sheen=0.25, bump='hair', bs=0.6, aniso=0.5, ramp=[(0, hair_root), (0.35, tuple((a + b) / 2 for a, b in zip(hair_root, hair_tip))), (1, hair_tip)]),
                scalp=mat('scalp', hair_root, 0.7))


def torso_fn(zs, ws, ds, hem=0.06, blouse=0.01, fold=0.004, cable=0.0, zipg=0.0, rib=True):
    ts = [0, 0.15, 0.4, 0.7, 0.85, 0.95, 1]
    def f(t, th):
        r = ell(lerp(t, ts, ws), lerp(t, ts, ds), th)
        if rib: r = r + 0.0018 * (0.5 + 0.5 * np.cos(48 * th)) * (1 - sstep(hem - 0.01, hem, t))
        r = r + blouse * gauss(t - hem - 0.045, 0.035) * (1 + 0.25 * np.sin(4 * th + 1))
        r = r + fold * np.sin(30 * t + 1.5 * np.sin(2 * th + 0.4)) * gauss(t - 0.28, 0.12)
        r = r + fold * 0.7 * np.sin(24 * t + 2 * th) * gauss(t - 0.8, 0.05) * gauss(np.abs(wrap(th)) - 1.4, 0.4)  # armpit drag
        r = r - 0.0014 * (gauss(wrap(th - np.pi / 2), 0.035) + gauss(wrap(th + np.pi / 2), 0.035))
        if cable:  # twisted cable columns (geometry, not texture)
            r = r + cable * np.abs(np.sin(5 * th + 1.8 * np.sin(70 * t))) * sstep(hem, hem + 0.03, t) * (1 - sstep(0.9, 0.95, t))
        if zipg: r = r - zipg * gauss(wrap(th), 0.045)
        return r
    return f


def ring(c, R0, R1, z0, z1, rfn, n=40, tilt_y=0.0):
    """Cyclic loft around the neck: front radius R0/z0, back R1/z1."""
    ph = np.arange(12) / 12 * TAU
    w = 0.5 - 0.5 * np.cos(ph)
    pts = np.stack([c[0] + (R0 + (R1 - R0) * w) * np.sin(ph), c[1] - (R0 + (R1 - R0) * w) * np.cos(ph) + tilt_y * w,
                    z0 + (z1 - z0) * w], -1)
    return part(pts, rfn, n, 16, ref=UP, cyc=True)


def build(name):
    sp = SPECS[name]
    root = bpy.data.objects.new(name, None); bpy.context.scene.collection.objects.link(root)
    h = head_lathe(sp)
    HC = {'hero': ((0.04, 0.018, 0.008), (0.2, 0.1, 0.04)), 'rival': ((0.42, 0.38, 0.32), (0.9, 0.86, 0.74)),
          'friend': ((0.16, 0.03, 0.01), (0.55, 0.15, 0.04))}[name]
    M = common_mats(sp, *HC)
    obj('head', [h.part(40, 48)], M['skin'], root, 2)
    for sg in (1, -1):  # ears
        a, b = h.pt(0.36, sg * 1.57, -0.006), h.pt(0.56, sg * 1.62, -0.004)
        obj('ear%d' % sg, [part([a, (a + b) / 2 + [sg * 0.008, 0.004, 0], b],
                                lambda t, th: ell(0.0165, 0.0055, th) * np.sin(np.pi * (0.04 + 0.92 * t)) ** 0.6, 12, 12,
                                ref=np.array([sg, 0.2, 0]), cap=(1, 1))], M['skin'], root, 2)
    neck(root, M, sp)
    REG[name] = dict(head=h)
    REG[name]['face'] = lambda e: make_face(root, h, sp, M, sp['neutral'] if e == 'neutral' else EXPR[e])
    REG[name]['face']('neutral')
    globals()['_' + name](root, sp, h, M)
    return root


def _hands(root, sp, M, cover=0.0):
    hp = []
    for sg in (1, -1):
        S, E, W = arm_pts(sp, sg); hp += hand(W + nz(W - E) * cover, E, sg, sp['hs'], M)
    obj('hands', hp, M['skin'], root, 2)


def _hero(root, sp, h, M):
    O = mat('hoodie', (0.8, 0.22, 0.03), 0.85, sheen=0.7, bump='fleece', bs=0.25)
    Orib = mat('hoodrib', (0.7, 0.18, 0.025), 0.8, sheen=0.6, bump='rib', bs=0.5)
    met = mat('metal', (0.75, 0.75, 0.78), 0.25, metal=1.0, bump='zip', bs=0.4)
    zs, zh = sp['zs'], sp['zh']
    tz0, tz1 = zh - 0.06, zs + 0.09
    tf = torso_fn(None, [0.138, 0.142, 0.136, 0.15, 0.156, 0.11, 0.05], [0.098, 0.102, 0.096, 0.1, 0.094, 0.07, 0.045],
                  blouse=0.011, fold=0.0045, zipg=0.0025)
    T = Lathe(0, 0, tz0, tz1, tf)
    obj('hoodie', [T.part(48, 64, cap=(0, 0))], O, root, 2, solid=0.004)
    for sg in (1, -1):
        S, E, W = arm_pts(sp, sg)
        obj('sleeve%d' % sg, [sleeve(S, E, W, 0.056, 0.05, 0.034, blouse=0.009)], O, root, 2, solid=0.004)
    _hands(root, sp, M)
    # bunched hood around the collar + hood lobe lying on the back
    obj('hood', [ring((0, 0.01), 0.056, 0.072, zs + 0.045, zs + 0.08,
                      lambda t, th: 0.02 + 0.026 * (0.5 - 0.5 * np.cos(TAU * t)) + 0.005 * np.sin(7 * TAU * t + 1.5 * np.sin(th))
                      * (0.5 - 0.5 * np.cos(TAU * t)))], O, root, 2)
    obj('hoodback', [part([(0, 0.1, zs + 0.08), (0, 0.125, zs - 0.0), (0, 0.13, zs - 0.09)],
                          lambda t, th: ell(0.085 * (1 - 0.4 * t ** 2), 0.018 * (1 - 0.3 * t), th) + 0.004 * np.sin(5 * th) * t,
                          16, 24, ref=BACK, cap=(0, 1))], O, root, 2, solid=0.004)
    # zipper, pull, drawstrings, kangaroo pocket
    zt = np.linspace(0.03, 0.9, 6)
    obj('zip', [part(T.pt(zt, 0 * zt, 0.0015), lambda t, th: ell(0.0045, 0.0018, th), 30, 8, ref=FWD, cap=(1, 1))], met, root, 1)
    zp = T.pt(0.86, 0.0, 0.004)
    obj('pull', [part([zp, zp + [0, -0.004, -0.018], zp + [0, -0.005, -0.03]],
                      lambda t, th: ell(0.0055 * (1 - 0.3 * t), 0.0013, th), 8, 8, ref=FWD, cap=(1, 1))], met, root, 1)
    lace = mat('cord', (0.85, 0.83, 0.78), 0.7, sheen=0.4)
    dp = []
    for sg in (1, -1):
        b = np.array([sg * 0.03, -0.072, zs + 0.05])
        dp.append(part([b, b + [sg * 0.006, -0.012, -0.05], b + [sg * 0.004, -0.02, -0.12], b + [sg * 0.008, -0.021, -0.16]],
                       lambda t, th: 0.0032 + 0.0012 * sstep(0.88, 0.9, t), 20, 8, cap=(1, 1)))
    obj('strings', dp, lace, root, 1)
    u = np.linspace(0, 1, 16)[None]; v = np.linspace(0, 1, 10)[:, None]
    hw = 0.78 - 0.28 * v
    pk = T.pt(0.1 + 0.25 * v, (u - 0.5) * 2 * hw, 0.005 + 0.004 * np.sin(np.pi * u) * np.sin(np.pi * v))
    obj('pocket', [gridpart(pk)], O, root, 2, solid=0.003)
    # track pants + sneakers
    P = mat('pants', (0.025, 0.03, 0.05), 0.6, sheen=0.5, bump='twill', bs=0.2, stripe=((0.9, 0.9, 0.88), 0.03))
    obj('legs', [pants(sp, 1, [0.074, 0.062, 0.055, 0.05, 0.046], cuff=0.037),
                 pants(sp, -1, [0.074, 0.062, 0.055, 0.05, 0.046], cuff=0.037)], P, root, 2, solid=0.003)
    obj('pelvis', [pelvis(sp, 0.135, 0.095)], P, root, 2)
    M2 = dict(shoe=mat('shoe', (0.85, 0.85, 0.83), 0.45, bump='leather', bs=0.15), sole=mat('sole', (0.85, 0.3, 0.05), 0.6),
              lace=lace)
    for sg in (1, -1): shoe(sp, sg, M2, root, h=0.055, w=0.046, ln=0.2)
    # hair: spiky, swept up-forward
    rng = np.random.default_rng(sp['seed'])
    hl = lambda th: 0.32 + 0.38 * (0.5 + 0.5 * np.cos(th)) ** 1.5
    n = 115; t, th, R, N = scalp_roots(h, rng, n, hl)
    fr = np.clip(np.cos(th), 0, 1)[:, None]; bk = np.clip(-np.cos(th), 0, 1)[:, None]
    F = FWD * 0.9 * fr + UP * (0.25 + 0.35 * fr) + BACK * 0.7 * bk + DOWN * 0.25 * bk + XP * 0.35
    D0 = N * 0.1 + F + rng.normal(0, 0.12, (n, 3))
    L = 0.08 + 0.07 * fr[:, 0] + rng.uniform(0, 0.03, n)
    m = rng.uniform(0.006, 0.02, n)
    hc = np.array([h.cx, h.cy, h.z0 + 0.55 * (h.z1 - h.z0)])
    P = grow(h, R, N, D0, L, lambda P, d, s: F * 0.12 + UP * 0.1 * fr * s - nrm(P - hc) * 0.3 * (1 - 0.7 * fr) * (1 - s), 10, m)
    hair_obj(root, h, M, [dict(P=P, w=rng.uniform(0.034, 0.05, n), th=np.full(n, 0.009), a=0.022, m=m, ref=N, tp=2.2,
                               ph=rng.uniform(0, 0.6, n))], hl)


def _rival(root, sp, h, M):
    N_ = mat('bomber', (0.02, 0.035, 0.11), 0.45, sheen=0.35, bump='twill', bs=0.12)
    Nrib = mat('bomberrib', (0.012, 0.02, 0.06), 0.8, sheen=0.5, bump='rib', bs=0.6)
    W = mat('tee', (0.85, 0.85, 0.83), 0.85, sheen=0.5, bump='knit', bs=0.15)
    gold = mat('gold', (1.0, 0.68, 0.22), 0.25, metal=1.0)
    trim = mat('trim', (0.85, 0.32, 0.04), 0.6, sheen=0.4)
    zs, zh = sp['zs'], sp['zh']
    ws = [0.15, 0.152, 0.148, 0.172, 0.19, 0.14, 0.05]; ds = [0.1, 0.104, 0.1, 0.11, 0.104, 0.08, 0.048]
    T = Lathe(0, 0, zh - 0.05, zs + 0.09, torso_fn(None, ws, ds, hem=0.0, blouse=0.0, fold=0.0025, rib=False))
    obj('tee', [T.part(40, 56, cap=(0, 0))], W, root, 2)
    u = np.linspace(0, 1, 14)[None]; v = np.linspace(0, 1, 12)[:, None]
    obj('emblem', [gridpart(T.pt(0.56 + 0.2 * v, (u - 0.5) * 2 * 0.2 * np.sqrt(v + 0.02) * (1 - 0.25 * v ** 4),
                                 0.003 + 0.0015 * np.sin(np.pi * u)))], gold, root, 2, solid=0.002)
    J = Lathe(0, 0, zh - 0.02, zs + 0.075,
              lambda t, th: torso_fn(None, [w + 0.02 for w in ws], [d + 0.02 for d in ds], hem=0.08, blouse=0.016, fold=0.006)(t, th)
              - 0.012 * (1 - sstep(0.06, 0.08, t)) + 0.006 * sstep(0.6, 0.9, t) * gauss(wrap(th), 0.9))
    th0 = 0.5
    obj('bomber', [part([(0, 0, J.z0), (0, 0, J.z1)], J.rfn, 44, 56, ref=FWD, th=(th0, TAU - th0))], N_, root, 2, solid=0.007)
    zt = np.linspace(0.03, 0.93, 6)
    obj('piping', [part(J.pt(zt, sg * th0 + 0 * zt, 0.0), lambda t, th: 0.0042, 24, 8, cap=(1, 1)) for sg in (1, -1)], trim, root, 1)
    obj('collar', [ring((0, 0.005), 0.075, 0.07, zs + 0.06, zs + 0.075,
                        lambda t, th: ell(0.012, 0.024, th) + 0.0016 * (0.5 + 0.5 * np.cos(TAU * t * 50)), n=80)], Nrib, root, 2)
    for sg in (1, -1):
        S, E, Wr = arm_pts(sp, sg)
        obj('sleeve%d' % sg, [sleeve(S, E, Wr, 0.068, 0.06, 0.04, blouse=0.014, fold=0.006, puff=1.06)], N_, root, 2, solid=0.006)
    _hands(root, sp, M)
    C = mat('pants', (0.04, 0.04, 0.045), 0.75, sheen=0.3, bump='twill', bs=0.25)
    obj('legs', [pants(sp, sg, [0.078, 0.064, 0.054, 0.048, 0.045], fold=0.003) for sg in (1, -1)], C, root, 2, solid=0.003)
    obj('pelvis', [pelvis(sp, 0.15, 0.1)], C, root, 2)
    belt = mat('belt', (0.03, 0.02, 0.015), 0.4, bump='leather', bs=0.2)
    obj('belt', [Lathe(0, 0, zh + 0.035, zh + 0.07, lambda t, th: ell(0.153, 0.104, th) + 0.003).part(4, 48, cap=(0, 0))], belt, root, 2, solid=0.003)
    M2 = dict(shoe=mat('boot', (0.13, 0.06, 0.03), 0.4, bump='leather', bs=0.3, coat=0.2), sole=mat('sole', (0.03, 0.03, 0.03), 0.8),
              lace=mat('lace', (0.6, 0.45, 0.25), 0.7))
    for sg in (1, -1): shoe(sp, sg, M2, root, h=0.07, w=0.052, ln=0.23, sole=0.035, kind='boot')
    # hair: long side-swept platinum fringe, parted on his left
    rng = np.random.default_rng(sp['seed'])
    hl = lambda th: 0.3 + 0.42 * (0.5 + 0.5 * np.cos(th)) ** 1.5
    n = 150; t, th, R, N = scalp_roots(h, rng, n, hl)
    fr = np.clip(np.cos(th), 0, 1)[:, None]; bk = np.clip(-np.cos(th), 0, 1)[:, None]
    part_side = (th > 0.55)[:, None]  # roots right of the part fall to his left
    sweep = np.where(part_side, XP * 0.5, -XP * 1.0) * (0.3 + fr)
    F = DOWN * 0.45 + sweep + FWD * 0.35 * fr + BACK * 0.6 * bk
    D0 = N * 0.35 + F + rng.normal(0, 0.12, (n, 3))
    L = 0.1 + 0.08 * fr[:, 0] * (~part_side[:, 0]) + rng.uniform(0, 0.03, n) + 0.02 * bk[:, 0]
    m = rng.uniform(0.004, 0.013, n)
    P = grow(h, R, N, D0, L, lambda P, d, s: F * 0.12 + DOWN * 0.18 * s, 10, m)
    hair_obj(root, h, M, [dict(P=P, w=rng.uniform(0.022, 0.03, n), th=np.full(n, 0.0055), a=0.045, m=m, ref=N, tp=1.6,
                               ph=rng.uniform(0, 0.6, n))], hl)


def _friend(root, sp, h, M):
    K = mat('sweater', (0.78, 0.62, 0.45), 0.9, sheen=0.8, bump='knit', bs=0.35)
    Kr = mat('sweaterrib', (0.72, 0.56, 0.4), 0.9, sheen=0.7, bump='rib', bs=0.5)
    zs, zh = sp['zs'], sp['zh']
    T = Lathe(0, 0, zh - 0.08, zs + 0.085,
              torso_fn(None, [0.165, 0.178, 0.178, 0.178, 0.168, 0.12, 0.05], [0.135, 0.145, 0.14, 0.125, 0.112, 0.08, 0.044],
                       hem=0.09, blouse=0.012, fold=0.005, cable=0.0045))
    obj('sweater', [T.part(56, 72, cap=(0, 0))], K, root, 2, solid=0.006)
    obj('crew', [ring((0, 0.0), 0.07, 0.068, zs + 0.07, zs + 0.085,
                      lambda t, th: ell(0.011, 0.018, th) + 0.0016 * (0.5 + 0.5 * np.cos(TAU * t * 46)), n=80)], Kr, root, 2)
    for sg in (1, -1):
        S, E, W = arm_pts(sp, sg)
        obj('sleeve%d' % sg, [sleeve(S, E, W + nz(W - E) * 0.03, 0.068, 0.058, 0.048, blouse=0.012, fold=0.006, puff=1.05)],
            K, root, 2, solid=0.006)
    _hands(root, sp, M, cover=0.0)
    Lg = mat('leggings', (0.12, 0.03, 0.1), 0.35, sheen=0.6, bump='knit', bs=0.05)
    obj('legs', [pants(sp, sg, [0.066, 0.052, 0.044, 0.038, 0.034], fold=0.0012) for sg in (1, -1)], Lg, root, 2, solid=0.002)
    obj('pelvis', [pelvis(sp, 0.13, 0.1)], Lg, root, 2)
    M2 = dict(shoe=mat('shoe', (0.35, 0.68, 0.55), 0.5, bump='leather', bs=0.15), sole=mat('sole', (0.9, 0.88, 0.84), 0.6),
              lace=mat('lace', (0.95, 0.95, 0.93), 0.7))
    for sg in (1, -1): shoe(sp, sg, M2, root, h=0.058, w=0.048, ln=0.18, sole=0.032)
    # hair: scalp locks pulled to a high ponytail + bangs
    rng = np.random.default_rng(sp['seed'])
    hl = lambda th: 0.3 + 0.42 * (0.5 + 0.5 * np.cos(th)) ** 1.5
    A = h.pt(0.86, np.pi, 0.02)
    n = 100; t, th, R, N = scalp_roots(h, rng, n, hl)
    L = np.linalg.norm(A - R, axis=1) * 1.08; m = rng.uniform(0.003, 0.006, n)
    g1 = grow(h, R, N, (A - R) + N * 0.05, L, lambda P, d, s: nrm(A - P) * 1.2, 10, m)
    k = 36; ang = rng.uniform(0, TAU, k); rr = rng.uniform(0, 0.012, k)
    PR = A + np.stack([rr * np.cos(ang), np.zeros(k), rr * np.sin(ang)], 1)
    PN = np.repeat(nz(A - np.array([0, h.cy, (h.z0 + h.z1) / 2]))[None], k, 0)
    D0 = BACK * 0.55 + UP * 0.75 + rng.normal(0, 0.25, (k, 3))
    Lp = rng.uniform(0.22, 0.3, k); mp = rng.uniform(0.01, 0.03, k)
    g2 = grow(h, PR, PN, D0, Lp, lambda P, d, s: DOWN * 0.35 * s + BACK * 0.04, 10, mp)
    b = 18; tb = rng.uniform(0.8, 0.9, b); thb = rng.uniform(-0.75, 0.75, b)
    RB, NB = h.pt(tb, thb), h.normal(tb, thb)
    FB = DOWN * 1.0 + FWD * 0.35
    mb = rng.uniform(0.009, 0.013, b)
    g3 = grow(h, RB, NB, NB * 0.6 + FB, rng.uniform(0.075, 0.095, b), lambda P, d, s: DOWN * 0.15, 10, mb)
    hair_obj(root, h, M, [
        dict(P=g1, w=rng.uniform(0.022, 0.03, n), th=np.full(n, 0.005), a=0.008, m=m, ref=N, tp=3.0, ph=rng.uniform(0, 0.5, n)),
        dict(P=g2, w=rng.uniform(0.018, 0.026, k), th=np.full(k, 0.008), a=0.07, m=mp, ref=PN, tp=1.2, ph=rng.uniform(0, 0.8, k)),
        dict(P=g3, w=rng.uniform(0.02, 0.026, b), th=np.full(b, 0.005), a=0.03, m=mb, ref=NB, tp=1.4, ph=rng.uniform(0, 0.6, b)),
    ], hl)
    tie = mat('tie', (0.9, 0.75, 0.15), 0.4)
    obj('tie', [part(A + 0.014 * np.stack([np.cos(np.arange(8) / 8 * TAU), np.full(8, 0.6), np.sin(np.arange(8) / 8 * TAU)], 1)
                     + BACK * 0.01, lambda t, th: 0.006, 24, 10, ref=BACK, cyc=True)], tie, root, 2)
