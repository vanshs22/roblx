"""Scene dressing: places props by location tags, free space, movement paths and camera positions; never random scatter.
Keep-outs: loc['paths'] = [[x0,y0,x1,y1,width],...] (actor movement) and loc['cams'] = [[x,y],...] (camera positions, 1.6 m radius)."""
import math
import rbx_props

class Dresser:
    def __init__(s, x, region=(-30, 30, -10, 20)):
        s.x = x; s.region = region; s.circles = []; s.placed = []; loc = getattr(x, 'loc', None) or {}
        s.paths = [tuple(p) for p in loc.get('paths', [])]; s.cams = [tuple(c) for c in loc.get('cams', [])]
    def free(s, px, py, r):
        x0, x1, y0, y1 = s.region
        if not (x0 <= px <= x1 and y0 <= py <= y1): return False
        for cx, cy, cr in s.circles:
            if math.hypot(px - cx, py - cy) < r + cr: return False
        for ax, ay, bx, by, w in s.paths:  # distance from point to the actor path segment
            dx, dy = bx - ax, by - ay; L = dx * dx + dy * dy or 1; t = max(0, min(1, ((px - ax) * dx + (py - ay) * dy) / L))
            if math.hypot(px - (ax + t * dx), py - (ay + t * dy)) < w / 2 + r: return False
        for cx, cy in s.cams:
            if math.hypot(px - cx, py - cy) < 1.6 + r: return False
        return True
    def place(s, name, px, py, yaw=0., **k):
        fn, fp, tags = rbx_props.CATALOG[name]
        if not s.free(px, py, fp): return False
        fn(s.x, px, py, yaw, **k); s.circles.append((px, py, fp)); s.placed.append((name, px, py)); return True
    def line(s, name, y, x0, x1, step, yaw=0., jitter=.0, **k):
        n = 0; px = x0
        while px <= x1: n += s.place(name, px + s.x.r(-jitter, jitter), y, yaw, **k); px += step
        return n
    def cluster(s, names, cx, cy, n, spread=2., yaw_jit=3.14):
        c = 0
        for _ in range(n * 3):
            if c >= n: break
            c += s.place(s.x.pick(names), cx + s.x.r(-spread, spread), cy + s.x.r(-spread, spread), s.x.r(-yaw_jit, yaw_jit))
        return c
    def fill(s, tag, n, rect=None, avoid_edges=0.):
        """Place n props whose catalog tags include `tag`, at random free spots of rect (default region)."""
        names = [k for k, v in rbx_props.CATALOG.items() if tag in v[2]]; x0, x1, y0, y1 = rect or s.region; c = 0
        for _ in range(n * 6):
            if c >= n or not names: break
            c += s.place(s.x.pick(names), s.x.r(x0, x1), s.x.r(y0, y1), s.x.r(-3.14, 3.14))
        return c
