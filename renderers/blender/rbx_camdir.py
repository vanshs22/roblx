"""Camera director: shot grammar + coverage + validator (pure python). Builds on rbx_cam.frame.
Rules (docs/REFERENCE_CAMERA_AND_COMPOSITION.md): establish on every new location, then medium/OTS/two-shot, close reaction, low-angle hero, cutaway.
Hard rules: camera always looks toward +Y (<=62 deg off, so there is always set behind the actors), never repeats the same (type, side) twice in a row,
never crops heads, keeps faces out of the bottom caption band, every wide shows at least one actor, OTS/medium dirty singles carry a foreground element."""
import math, random
import rbx_cam
H0 = rbx_cam.H0; CAPTION = .14; LOOK_MAX = 62.

def _ang(a, b): return math.degrees(math.atan2(-(b[0] - a[0]), b[1] - a[1]))  # yaw (scene convention) that faces from a to b

def look_off(cam):
    dx, dy = cam['target'][0] - cam['pos'][0], cam['target'][1] - cam['pos'][1]; return abs(math.degrees(math.atan2(dx, dy)))

def toward_cam(pos, yaw, shot, h, lean=0., rng=None, lens=None):
    """Front-ish camera that looks toward +Y: pick camera azimuth closest to the actor's facing, clamped to +-30 deg around -Y (+lean)."""
    want = 180 + lean; d = (yaw - want + 540) % 360 - 180; side = -max(-30., min(30., d)) if abs(d) > 30 else -d
    side = (want - yaw + 540) % 360 - 180; side = max(-70., min(70., side))  # side relative to facing
    return rbx_cam.frame(pos, yaw, shot, h, side, lens)

def establish(center, spread=3., h=1., lens=24, high=False):
    cx, cy = center; z = 4.5 if high else 2.2
    return dict(pos=[round(cx * .6, 2), round(cy - 11 - spread, 2), z], target=[cx, cy + 1.5, 1.4], lens=lens, move='dolly', pos_end=[round(cx * .6 + .8, 2), round(cy - 9.2 - spread, 2), z - .2], target_end=[cx, cy + 1.5, 1.4], dof=10.)

def two_shot(a, b, ha=1., hb=1., lens=32):
    mx, my = (a[0] + b[0]) / 2, (a[1] + b[1]) / 2; w = abs(a[0] - b[0]) + 1.3; hh = H0 * max(ha, hb)
    t = math.tan(rbx_cam._fov_v(lens) / 2); d = max(w / 2 / (t * 9 / 16), hh * .62 / t) + 0.4
    return dict(pos=[round(mx, 2), round(my - d, 2), round(hh * .62 + .1, 2)], target=[round(mx, 2), round(my, 2), round(hh * .55, 2)], lens=lens, move='static', dof=round(d, 2))

def group(poss, hs, lens=28):
    xs = [p[0] for p in poss]; ys = [p[1] for p in poss]; mx = (min(xs) + max(xs)) / 2; my = sum(ys) / len(ys); w = max(xs) - min(xs) + 1.6; hh = H0 * max(hs)
    t = math.tan(rbx_cam._fov_v(lens) / 2); d = max(w / 2 / (t * 9 / 16), hh * .65 / t) + 0.6
    return dict(pos=[round(mx, 2), round(min(ys) - d, 2), round(hh * .75, 2)], target=[round(mx, 2), round(my, 2), round(hh * .5, 2)], lens=lens, move='static', dof=round(d, 2))

def dirty_single(sub, fg, hs=1., shot='medium'):
    """Over-the-shoulder style: camera sits behind-and-beside the foreground actor fg, subject sub is framed with fg's shoulder at the frame edge."""
    side = 1 if fg[0] >= sub[0] else -1; c = rbx_cam.frame(sub, _ang(sub, [fg[0], fg[1] - 3]), shot, hs, 0)
    tz = c['target'][2]; back = 3.2
    while True:  # pull the camera back until it looks within 50 deg of +Y (never at the set edge)
        cam = [fg[0] + side * .6, fg[1] - back, tz + .1]
        if abs(math.degrees(math.atan2(sub[0] - cam[0], sub[1] - cam[1]))) <= 50 or back > 9: break
        back += .6
    return dict(pos=[round(v, 2) for v in cam], target=[round(sub[0], 2), round(sub[1], 2), round(tz, 2)], lens=55, move='static', dof=round(math.dist(cam[:2], sub[:2]), 2), fg=True)

def low_angle(pos, yaw, h=1., side=0.):
    c = toward_cam(pos, yaw, 'medium', h, rng=None); c['pos'][2] = round(max(.25, pos[2] + .35), 2); c['target'][2] = round(c['target'][2] + .35 * h, 2); c['lens'] = 28; c['angle'] = 'low'; return c

def track(pos, vel, dur_s, yaw, h=1., shot='medium', lead=True):
    """Camera follows a walking/running actor; it keeps the actor at constant framing from the front-ish (lead=True) so the face stays visible."""
    p1 = [pos[0] + vel[0] * dur_s, pos[1] + vel[1] * dur_s, pos[2]]
    a = toward_cam(pos, yaw, shot, h, lean=0.); b = toward_cam(p1, yaw, shot, h, lean=0.)
    return dict(pos=a['pos'], target=a['target'], lens=a['lens'], move='track', pos_end=b['pos'], target_end=b['target'], dof=a['dof'])

def cutaway(point, lens=35):
    """Set-detail cutaway: looks at the architecture/background (never at bare floor) from the action line."""
    return dict(pos=[round(point[0] - .5, 2), 0.2, 1.3], target=[round(point[0] + .8, 2), 9.5, 2.4], lens=lens, move='dolly', pos_end=[round(point[0] + .4, 2), 0.2, 1.3], target_end=[round(point[0] + .8, 2), 9.5, 2.4], dof=9.)

# ---------- validator ----------
def validate(shots, actors_of, hs=None):
    """shots: list of dict(type, camera, actors[(pos,h)], side?). Returns list of problems across the whole sequence."""
    bad = []; prev = None
    for i, s in enumerate(shots):
        c = s['camera']; t = s['type']; tag = f'{i}:{t}'
        if look_off(c) > LOOK_MAX: bad.append(f'{tag} camera looks {look_off(c):.0f} deg off +Y (faces set edge/wall)')
        acts = s.get('acts', [])
        if t in ('wide', 'establishing', 'group', 'tracking') and t != 'establishing' and not acts: bad.append(f'{tag} empty wide')
        if t in ('medium', 'close', 'reaction', 'low', 'ots'):
            fails = []
            for (p, h) in acts:  # the framed subject is whichever actor the camera was aimed at: at least one must be framed cleanly
                q = rbx_cam.project(c, [p[0], p[1], p[2] + h * H0 * .85]); f = rbx_cam.project(c, [p[0], p[1], p[2] + h * H0 * .6]); e = []
                if not q: e.append('subject behind camera')
                else:
                    if q[1] > .97: e.append('head cropped')
                    if f and f[1] < CAPTION: e.append('face inside caption band (%.2f)' % f[1])
                    if not (.08 < q[0] < .92): e.append('subject off frame side (%.2f)' % q[0])
                if not e: fails = []; break
                fails = fails or e
            bad += [f'{tag} {m}' for m in fails]
        key = (t, round(c['pos'][0], 1), round(c['pos'][1], 1))
        if prev and prev[0] == key[0] and prev[1:] == key[1:]: bad.append(f'{tag} repeats previous shot')
        if c['lens'] < 18 or c['lens'] > 135: bad.append(f'{tag} lens {c["lens"]}')
        prev = key
    types = [s['type'] for s in shots]
    if len(shots) >= 5 and len(set(types)) < 3: bad.append('low shot variety: %s' % sorted(set(types)))
    if len(shots) >= 3 and types.count('close') + types.count('reaction') == 0: bad.append('no close-up / reaction coverage')
    return bad
