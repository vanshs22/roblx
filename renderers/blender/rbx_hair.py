# Stylized Roblox-cinematic hair: scalp shell + layered sculpted locks (not strands, not repeated lumps).
# Method from EL4CTEO blender-hair-grooming: "build coverage first with broad underlayers, then break the outline with finer locks".
# Locks are lens-section ribbons that hug the head surface (superellipsoid fit of the bevelled head block), taper to a tip,
# droop under gravity and lift at the tip for volume. Every lock is deterministic (seeded) so the hair is identical in every shot.
import bpy, bmesh, math
from mathutils import Vector

N_EXP = 6.0  # superellipsoid exponent ~ rounded box

class Head:
    def __init__(s, c, w, h, d):
        s.c, s.a, s.b, s.cz = Vector(c), w / 2, d / 2, h / 2
    def r(s, d):  # distance from centre to the head surface along unit direction d
        return (abs(d.x / s.a) ** N_EXP + abs(d.y / s.b) ** N_EXP + abs(d.z / s.cz) ** N_EXP) ** (-1 / N_EXP)
    def surf(s, d, off):
        d = Vector(d).normalized(); return s.c + d * (s.r(d) + off)
    def normal(s, p):  # gradient of the superellipsoid implicit function
        q = p - s.c; n = N_EXP
        return Vector((abs(q.x / s.a) ** (n - 1) * math.copysign(1, q.x) / s.a, abs(q.y / s.b) ** (n - 1) * math.copysign(1, q.y) / s.b,
                       abs(q.z / s.cz) ** (n - 1) * math.copysign(1, q.z) / s.cz)).normalized()

def hairline(H, d):
    """Lowest z the hair may reach in direction d: above the brows at the front, ear level at the sides, nape at the back."""
    d = Vector(d).normalized(); front = max(0., -d.y) ** 1.5; back = max(0., d.y)
    return H.c.z + H.cz * (.52 * front - .15 * (1 - front - back) - .62 * back)

def _ring(n, w, t):  # lens-shaped cross-section, flat side facing out
    return [(w * math.cos(2 * math.pi * k / n), t * math.sin(2 * math.pi * k / n)) for k in range(n)]

def lock(bm, H, root_dir, flow, L, w, t, droop=.6, off0=.012, lift=.02, z_stop=None, steps=12, curl=0., taper=.65):
    p = H.surf(root_dir, off0); nrm = H.normal(p); v = (Vector(flow) - nrm * Vector(flow).dot(nrm)).normalized()
    pts = [p.copy()]; ds = L / steps
    for i in range(1, steps + 1):
        s = i / steps
        v = (v + Vector((0, 0, -1)) * droop * ds * 6 + nrm.cross(v) * curl * ds * 6).normalized()
        q = p + v * ds; d = (q - H.c).normalized()
        q = H.c + d * (H.r(d) + off0 + lift * s * s)
        if z_stop is not None and q.z < z_stop: break
        if q.z < hairline(H, d) and i > 2: break
        v = (q - p).normalized(); p = q; nrm = H.normal(p); pts.append(p.copy())
    if len(pts) < 3: return
    rings = []; prof = _ring(6, 1, 1)
    for i, p in enumerate(pts):
        s = i / (len(pts) - 1)
        tng = (pts[min(i + 1, len(pts) - 1)] - pts[max(i - 1, 0)]).normalized(); nrm = H.normal(p)
        b = tng.cross(nrm).normalized(); nrm = b.cross(tng).normalized()
        ww, tt = w * (1 - min(.92, taper * 1.35) * s ** 1.15), t * (1 - .75 * s)   # blade-like strands: thin, sharp tips
        rings.append([bm.verts.new(p + b * (x * ww) + nrm * (y * tt)) for x, y in prof])
    for a, c in zip(rings, rings[1:]):
        for k in range(6): bm.faces.new((a[k], a[(k + 1) % 6], c[(k + 1) % 6], c[k]))
    bm.faces.new(list(reversed(rings[0])))
    tip = bm.verts.new(pts[-1] + (pts[-1] - pts[-2]).normalized() * w * (1 - taper) * .8)
    for k in range(6): bm.faces.new((rings[-1][k], rings[-1][(k + 1) % 6], tip))

def scalp(bm, H, off):
    """Shell over the scalp down to the hairline: no skin shows between locks."""
    seg, ring = 40, 24; grid = {}
    for i in range(ring + 1):
        el = math.pi / 2 - math.pi * i / ring
        for j in range(seg):
            az = 2 * math.pi * j / seg; d = Vector((math.cos(el) * math.cos(az), math.cos(el) * math.sin(az), math.sin(el)))
            q = H.surf(d, off)
            if q.z >= hairline(H, d) - .004: grid[i, j] = bm.verts.new(q)
    for i in range(ring):
        for j in range(seg):
            k = [(i, j), (i, (j + 1) % seg), (i + 1, (j + 1) % seg), (i + 1, j)]
            if all(x in grid for x in k):
                try: bm.faces.new([grid[x] for x in k])
                except ValueError: pass

STYLES = ('side_part', 'swept', 'messy', 'spiky', 'bangs', 'short', 'long', 'ponytail', 'curly', 'bun', 'buzz')

def build(style, hc, hw, hh, hd, m, rng, name='hair'):
    H = Head(hc, hw, hh, hd); bm = bmesh.new(); J = lambda a: (rng() - .5) * 2 * a
    scalp(bm, H, .006)
    part = .35 if style in ('side_part', 'swept') else 0.
    long_ = style in ('long', 'ponytail')
    if style == 'buzz':  # close crop: just the shell, slightly proud
        scalp(bm, H, .01)
        return _finish(bm, m, name)
    # 1. underlayer: broad locks all round the back and sides, flowing down to the hairline
    for k in range(22):
        az = math.radians(-60 + k * 300 / 21 + J(5)) - math.pi / 2  # skip the face (-Y)
        root = Vector((math.cos(az) * .45, math.sin(az) * .45, .9))
        lock(bm, H, root, Vector((math.cos(az), math.sin(az), -1.2)), (.5 if long_ else .36) * (1 + J(.12)), .075 * (1 + J(.3)), .024,
             droop=1.2 + J(.2), off0=.012, lift=.02, taper=.5, curl=J(.25))
    # 2. top layer: from the parting, sweeping over the crown (the silhouette mass)
    n_top = 19  # narrower, staggered locks: separate strands on the crown, not wide plates
    for k in range(n_top):
        y = -.85 + 1.7 * k / (n_top - 1)
        root = Vector((part + J(.06), y * .9, 1.0))
        side = -1 if k % 4 else 1  # most go over to one side, a few to the other: a parting, not a helmet
        flow = Vector((side * 1.0, .15 * y + J(.2), -.15))
        lock(bm, H, root, flow, (.24 if side < 0 else .12) * (1 + J(.2)), .062 * (1 + J(.35)), .032, droop=.45 + J(.15),
             off0=.02 + .012 * (k % 2), lift=.035 + .015 * (k % 3 == 0), taper=.7, curl=J(.3) + (.9 * J(1) if style == 'curly' else 0))
    # 2b. temple bridge: top layer flows into the side locks (no hard step between the crown and the sides)
    for sx in (-1, 1):
        for k in range(3):
            root = Vector((sx * .72, -.3 + k * .3 + J(.05), .78))
            lock(bm, H, root, Vector((sx * .5, .1 * k, -1)), .17 * (1 + J(.2)), .065 * (1 + J(.25)), .026, droop=1., off0=.018, lift=.03, taper=.6, curl=J(.3))
    # 3. fringe: forward then down over the forehead, swept, tips lifted off the skin, stopping above the brows
    n_f = 7 if style != 'short' else 5
    for k in range(n_f):
        x = -.8 + 1.6 * k / (n_f - 1) + J(.06)
        sweep = -.55 if part else J(.2)
        root = Vector((x * .7, -.55, .9))
        lock(bm, H, root, Vector((sweep, -1, -.35)), .2 * (1 + J(.15)), .07 * (1 + J(.2)), .024, droop=.9, off0=.026, lift=.03, taper=.6,
             z_stop=H.c.z + H.cz * (.58 if style != 'bangs' else .42) + J(.01))
    # 4. side locks in front of the ears
    for sx in (-1, 1):
        for k in range(2):
            root = Vector((sx * .9, -.35 + k * .3, .45))
            lock(bm, H, root, Vector((sx * .2, -.1, -1)), (.14 if not long_ else .32) * (1 + J(.1)), .06, .02, droop=1.4, off0=.014, lift=.015, taper=.55)
    # 5. flyaways: a few short locks that break the outline on top
    for k in range(2 if style != 'short' else 0):
        root = Vector((part * .6 + J(.5), -.2 + J(.6), 1)); a = J(math.pi)
        lock(bm, H, root, Vector((math.cos(a), math.sin(a) + .4, .5)), .08 * (1 + J(.3)), .04, .016, droop=.5, off0=.035, lift=.03,
             curl=.8 if style == 'messy' else 0)
    if style == 'spiky':
        for k in range(9):
            a = 2 * math.pi * k / 9 + J(.3); root = Vector((math.cos(a) * .5, math.sin(a) * .5 + .1, .9))
            lock(bm, H, root, Vector((math.cos(a) * .7, math.sin(a) * .7 + .3, 1.2)), .12 * (1 + J(.25)), .06, .022, droop=-.4, off0=.02, lift=.08)
    if style == 'curly':  # extra volume: short curled locks all over the crown
        for k in range(16):
            a = 2 * math.pi * k / 16 + J(.2); root = Vector((math.cos(a) * .55, math.sin(a) * .55 + .05, .85))
            lock(bm, H, root, Vector((math.cos(a), math.sin(a), .3)), .1 * (1 + J(.3)), .055, .03, droop=.3, off0=.035, lift=.05, curl=1.4 * (1 if k % 2 else -1))
    if style == 'bun':  # hair pulled up into a bun on top-back
        top = H.c + Vector((0, H.b * .45, H.cz * 1.05))
        for k in range(10):
            a = 2 * math.pi * k / 10; d = Vector((math.cos(a), math.sin(a), .4)).normalized()
            q = top + d * .045; pts_r = Vector((0, .4, 1)) + d * .3
            lock(bm, H, pts_r, Vector((-math.sin(a), math.cos(a), .2)), .12, .05, .03, droop=-.2, off0=.05 + .01 * (k % 2), lift=.04, curl=1.6)
    if style == 'ponytail':
        base = H.c + Vector((0, H.b + .01, H.cz * .1))
        for k in range(5):
            root = Vector((J(.2), 1, .1 + J(.1)))
            lock(bm, H, root, Vector((J(.3), .2, -1)), .32 * (1 + J(.1)), .05, .02, droop=1.5, off0=.02, lift=.06)
    return _finish(bm, m, name)

def _finish(bm, m, name):
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces)  # qa_check found 54 inside-out lock islands
    me = bpy.data.meshes.new(name); bm.normal_update(); bm.to_mesh(me); bm.free()
    o = bpy.data.objects.new(name, me); bpy.context.collection.objects.link(o); me.materials.append(m); me.shade_smooth()
    sd = o.modifiers.new('sd', 'SUBSURF'); sd.levels = sd.render_levels = 1
    return [o]
