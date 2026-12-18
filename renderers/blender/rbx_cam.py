"""Cinematography: character-aware framing + framing validator (pure python, no bpy). Camera convention matches render_scene (Blender sensor 36 mm on the long side)."""
import math
from rbx_art import AD
CAM = AD['camera']; H0 = 1.5  # nominal standing height of height-scale 1.0 (m), incl. hair
NEED_W = {'wide': .95, 'medium': .58, 'close': .6, 'ots': .58}  # width (x height scale) that must fit: wide=body+arm swing, medium=torso (arms may crop), close=head+hair
EXTENT = {'wide': (0.0, 1.15), 'medium': (0.42, 1.05), 'close': (0.74, 1.08), 'ots': (0.45, 1.05)}  # fraction of height shown (bottom, top) incl. head room

def _fov_v(lens): return 2 * math.atan(18. / lens)

def frame(pos, yaw, shot='medium', height=1.0, side=0., lens=None, aspect=9 / 16):
    """Camera that frames an actor at pos (x,y,z) facing yaw (deg, scene convention: yaw 0 faces +Y, facing = (-sin, cos)).
    side = degrees around the actor (0 = in front, 90 = actor's left/right profile, 180 = behind). Returns dict(pos,target,lens,dof)."""
    lens = lens or CAM['lens_mm'][shot]; h = H0 * height; lo, hi = EXTENT[shot]; ext = (hi - lo) * h
    t = math.tan(_fov_v(lens) / 2); d = max((ext / 2) / t, (NEED_W[shot] * h / 2) / (t * aspect))  # fit both the vertical extent and the width of the subject (portrait frames are narrow)
    face = math.radians(yaw + side); fx, fy = -math.sin(face), math.cos(face)
    tz = pos[2] + h * (lo + hi) / 2; target = [pos[0], pos[1], tz]
    cam = [pos[0] + fx * d, pos[1] + fy * d, tz + (0.05 * h if shot != 'wide' else 0.25 * h)]
    return dict(pos=[round(v, 3) for v in cam], target=[round(v, 3) for v in target], lens=lens, move='static', dof=round(d, 2))

def project(cam, p, aspect=9 / 16):
    """Normalized (0..1, y up) screen position of world point p, or None if behind the camera."""
    cx, cy, cz = cam['pos']; tx, ty, tz = cam['target']; f = [tx - cx, ty - cy, tz - cz]; n = math.sqrt(sum(v * v for v in f)); f = [v / n for v in f]
    r = [f[1], -f[0], 0.]; rn = math.hypot(r[0], r[1]) or 1; r = [r[0] / rn, r[1] / rn, 0.]; u = [r[1] * f[2] - r[2] * f[1], r[2] * f[0] - r[0] * f[2], r[0] * f[1] - r[1] * f[0]]
    v = [p[0] - cx, p[1] - cy, p[2] - cz]; z = sum(a * b for a, b in zip(v, f))
    if z <= 0.01: return None
    t = math.tan(_fov_v(cam['lens']) / 2)
    return (.5 + sum(a * b for a, b in zip(v, r)) / z / (2 * t * aspect), .5 + sum(a * b for a, b in zip(v, u)) / z / (2 * t))

def check(cam, pos, shot, height=1.0):
    """Framing validator. Returns list of problems: head cut, feet cut (wide), subject too small/large, off-centre, lens out of range."""
    h = H0 * height; bad = []
    cx, cy, _ = cam['pos']; fx, fy = pos[0] - cx, pos[1] - cy; n = math.hypot(fx, fy) or 1; rx, ry = fy / n, -fx / n; hw = .21 * h  # head+hair half-width along the camera's right axis
    for sd in (-1, 1):
        q = project(cam, [pos[0] + rx * hw * sd, pos[1] + ry * hw * sd, pos[2] + h * .88])
        if q and not (0 <= q[0] <= 1): bad.append('head/hair cropped at side (x %.2f)' % q[0]); break
    top = project(cam, [pos[0], pos[1], pos[2] + h]); mid = project(cam, [pos[0], pos[1], pos[2] + h * .6]); foot = project(cam, [pos[0], pos[1], pos[2]])
    if not top or not mid: return ['subject behind camera']
    m = CAM['safe_margin']
    if top[1] > 1 - m * .3: bad.append('head cropped (top %.2f)' % top[1])
    if shot == 'wide' and foot and foot[1] < m * .3: bad.append('feet cropped')
    if not (m < mid[0] < 1 - m): bad.append('subject off-centre (x %.2f)' % mid[0])
    if foot:
        frac = (top[1] - foot[1]) if shot == 'wide' else None
        if frac is not None and frac < CAM['subject_min_height_frac']['wide']: bad.append('subject too small (%.2f of frame)' % frac)
    return bad
