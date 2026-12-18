"""Camera clearance: hide set objects that sit between a camera and its subjects (or contain the camera). Works on every kit.
shots_geometry(S, lid) -> (cams, targets, paths) used before the build for dressing keep-outs; clear_view(objs, cams, targets) after the build."""
import math
def shots_geometry(S, lid):
    """-> (cams, targets, paths, segs): segs = per-shot (camera, subject) pairs only (not all cams x all targets)."""
    cams, tg, paths, segs = [], [], [], []
    for sh in S['shots']:
        if sh['location'] != lid: continue
        c = sh['camera']; T = sh['dur'] / S['meta'].get('fps', 24); ends = []
        for a in sh.get('actors', []):
            v = a.get('vel', [0, 0, 0]); p1 = [a['pos'][0] + v[0] * T, a['pos'][1] + v[1] * T]
            ends.append(([a['pos'][0], a['pos'][1], 1.], [p1[0], p1[1], 1.]))
            if math.hypot(p1[0] - a['pos'][0], p1[1] - a['pos'][1]) > .3: paths.append([a['pos'][0], a['pos'][1], p1[0], p1[1], 2.0])
        for k, tk, ei in (('pos', 'target', 0), ('pos_end', 'target_end', 1)):
            if k in c:
                cams.append(list(c[k])); tg.append(list(c.get(tk, c['target']))); segs.append((list(c[k]), list(c.get(tk, c['target']))))
                for e in ends: tg.append(e[ei]); segs.append((list(c[k]), e[ei]))
    return cams, tg, paths, segs

def _seg_box(a, b, lo, hi, m):
    t0, t1 = 0., 1.
    for i in range(3):
        d = b[i] - a[i]; l, h = lo[i] - m, hi[i] + m
        if abs(d) < 1e-9:
            if a[i] < l or a[i] > h: return False
        else:
            u, v = (l - a[i]) / d, (h - a[i]) / d
            if u > v: u, v = v, u
            t0, t1 = max(t0, u), min(t1, v)
            if t0 > t1: return False
    return True

def clear_view(objs, cams, targets, margin=.35, segs=None):
    """Hide meshes whose world bbox is crossed by any camera->target segment. Skips ground-scale (>14 m) and overhead objects. Returns names hidden."""
    import bpy
    from mathutils import Vector
    hid = []
    segs = segs if segs is not None else [(c, t) for c in cams for t in targets if math.dist(c[:2], t[:2]) < 30]
    for o in objs:
        if o.type != 'MESH' or o.hide_render: continue
        bb = [o.matrix_world @ Vector(v) for v in o.bound_box]; lo = [min(p[i] for p in bb) for i in range(3)]; hi = [max(p[i] for p in bb) for i in range(3)]
        ex = [hi[i] - lo[i] for i in range(3)]
        if max(ex[0], ex[1]) > 14 or ex[2] < .25: continue
        z0 = min(min(c[2] for c in cams), 1.)
        if lo[2] > max(c[2] for c in cams) + .6: continue
        if any(_seg_box(c, t, lo, hi, margin) for c, t in segs): o.hide_render = o.hide_viewport = True; hid.append(o.name)
    return hid
