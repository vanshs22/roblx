"""Bake (pure python): rbx_perform event timeline -> per-frame animation data (24 fps native; nothing is interpolated afterwards).

What is modelled, per character, per frame (docs/FINAL_VIDEO_FAILURE_AUDIT.md items 2,7,8,12,17,22 are the defects this replaces):
  locomotion   trapezoid speed profile (accel / cruise / decel) -> position; heading-follow yaw; turn-in-place prelude before moving
  gait         idle / walk / jog / sprint chosen from ground speed with hysteresis; clip playback RATE = speed / measured stance speed (feet planted);
               phase-aligned crossfades (left-plant phase of old and new clip match) so a walk->run change keeps the feet in step
  weight       torso lean from acceleration (lean into starts, back on stops), idle sway, breathing, hop on cheer
  acting       emotion -> face + torso lean + head pitch + arm idle pose + tempo (rbx_actions.ACTING), blended over 0.3 s
  business     verb keyframes with anticipation / action / follow-through / recovery (rbx_bake.BIZ), driven through under-damped springs
  secondary    arms use zeta 0.55 springs (overshoot + settle), head lags body, torso lags hips
  speech       mouth openness from the real TTS amplitude envelope, beat gestures from the envelope, head nods
  gaze         head turns toward look targets before the body does
  props        custody timeline: held (hand) / flight (parabola) / world / launch; the object is never absent
  events       footstep contacts from clip phase, impacts, throws, thuds, launch (consumed by rbx_audio)
"""
import math, random
import rbx_actions as A
import rbx_perform as PF
import rbx_voice as V

CLIP_FPS = 30.
HYST = dict(up=dict(walk=1.45, run=2.5), down=dict(sprint=2.2, run=1.2), idle_on=.26, idle_off=.16)
FADE = dict(default=.22, idle=.3)

class Spring:
    def __init__(s, x=0., omega=14., zeta=1.): s.x, s.v, s.w, s.z = x, 0., omega, zeta
    def step(s, target, dt, omega=None, zeta=None):
        w = omega or s.w; z = s.z if zeta is None else zeta; n = max(1, int(dt * w / .25) + 1); h = dt / n
        for _ in range(n): a = w * w * (target - s.x) - 2 * z * w * s.v; s.v += a * h; s.x += s.v * h
        return s.x

# ---------- business keyframes: (u, dict) ; arms (pitch, spread), others scalar; interpolated with smoothstep between keys
BIZ = {
 'reach':     [(0, dict(R=(20, 4))), (.3, dict(R=(50, 4), lean=-2)), (.6, dict(R=(98, 6), L=(40, 10), lean=11)), (1, dict(R=(95, 6), L=(35, 10), lean=9))],
 'snatch':    [(0, dict(R=(15, 4))), (.22, dict(R=(40, 6), lean=-4)), (.45, dict(R=(102, 3), L=(45, 12), lean=15)), (.7, dict(R=(78, -4), lean=7)), (1, dict(R=(66, -6), lean=3))],
 'hold_up':   [(0, dict(R=(18, 3))), (.3, dict(R=(34, 5), lean=-3)), (.6, dict(R=(166, 4), lean=-7, head=-6)), (1, dict(R=(160, 4), lean=-5, head=-6))],
 'protect':   [(0, dict(L=(30, 0), R=(30, 0))), (.35, dict(L=(72, -6), R=(72, -6), lean=-2)), (1, dict(L=(80, -12), R=(80, -12), lean=-8, twist=18, head=4))],
 'plead':     [(0, dict(L=(20, 0), R=(20, 0))), (.5, dict(L=(58, -8), R=(58, -8), lean=8)), (1, dict(L=(64, -10), R=(64, -10), lean=9, head=6))],
 'react_hit': [(0, dict()), (.15, dict(lean=-17, head=-12, L=(30, 28), R=(30, 28))), (.5, dict(lean=-7, L=(22, 20), R=(22, 20))), (1, dict(lean=0))],
 'pull':      [(0, dict(L=(60, 4), R=(60, 4))), (.3, dict(L=(84, 3), R=(84, 3), lean=-6)), (1, dict(L=(84, 3), R=(84, 3), lean=-14, osc=('lean', 5, 3.2)))],
 'throw':     [(0, dict(R=(30, 4))), (.28, dict(R=(-38, 6), L=(60, 18), lean=-9, twist=-24)), (.45, dict(R=(125, 3), L=(30, 20), lean=15, twist=20)), (.62, dict(R=(150, 4), lean=11, twist=10)), (1, dict(R=(60, 2), lean=4))],
 'catch':     [(0, dict(L=(100, 12), R=(100, 12), lean=6)), (.45, dict(L=(124, 10), R=(124, 10), lean=9)), (.68, dict(L=(76, -6), R=(76, -6), lean=2)), (1, dict(L=(70, -4), R=(70, -4)))],
 'give':      [(0, dict(L=(70, -4), R=(70, -4))), (.3, dict(L=(88, -2), R=(88, -2), lean=8)), (.55, dict(L=(86, -2), R=(86, -2), lean=8)), (.8, dict(L=(36, 6), R=(36, 6), lean=2)), (1, dict(L=(14, 5), R=(14, 5)))],
 'point':     [(0, dict(R=(20, 4))), (.3, dict(R=(88, 4), lean=4)), (1, dict(R=(90, 3), lean=4))],
 'wave':      [(0, dict(R=(30, 6))), (.25, dict(R=(150, 22), head=-4)), (1, dict(R=(150, 22), osc=('R_spread', 15, 3.4)))],
 'cheer':     [(0, dict(L=(40, 10), R=(40, 10))), (.2, dict(L=(165, 16), R=(165, 16), lean=-3, head=-8)), (1, dict(L=(165, 18), R=(165, 18), lean=-3, head=-8, osc=('bounce', .1, 2.8)))],
 'clap':      [(0, dict(L=(60, 6), R=(60, 6))), (.2, dict(L=(86, -8), R=(86, -8), lean=3)), (1, dict(L=(86, -8), R=(86, -8), lean=3, osc=('clap', 9, 3.0)))],
 'shrug':     [(0, dict(L=(8, 6), R=(8, 6))), (.4, dict(L=(30, 40), R=(30, 40), lean=-2, head=6)), (1, dict(L=(12, 14), R=(12, 14)))],
 'cower':     [(0, dict(L=(30, 0), R=(30, 0))), (.4, dict(L=(120, -18), R=(120, -18), lean=-12, head=10, crouch=.12)), (1, dict(L=(120, -18), R=(120, -18), lean=-12, head=10, crouch=.12))],
 'hands_hips':[(0, dict(L=(8, 4), R=(8, 4))), (.5, dict(L=(14, 26), R=(14, 26), lean=-2, head=-4)), (1, dict(L=(14, 26), R=(14, 26), lean=-3, head=-5))],
 'slump':     [(0, dict()), (.6, dict(L=(6, 0), R=(6, 0), lean=14, head=20)), (1, dict(L=(4, 0), R=(4, 0), lean=16, head=22))],
 'place':     [(0, dict(L=(60, 0), R=(60, 0))), (.4, dict(L=(64, -2), R=(64, -2), lean=16, crouch=.18)), (.62, dict(L=(66, -2), R=(66, -2), lean=16, crouch=.18)), (1, dict(L=(25, 2), R=(25, 2), lean=3))],
 'hold':      [(0, dict(L=(40, 0), R=(40, 0))), (.4, dict(L=(68, -4), R=(68, -4)))],
 'pickup':    [(0, dict(L=(20, 0), R=(20, 0))), (.5, dict(L=(66, -4), R=(66, -4), lean=18, crouch=.14)), (1, dict(L=(70, -4), R=(70, -4), lean=4))],
 'nod':       [(0, dict()), (1, dict(osc=('head', 8, 3.0)))],
 'shake_head':[(0, dict()), (1, dict(osc=('head_yaw', 22, 3.4)))],
 'dodge':     [(0, dict()), (.3, dict(lean=-14, twist=24)), (1, dict(lean=0))],
 'stumble':   [(0, dict(L=(30, 10), R=(30, 10))), (.3, dict(L=(46, 40), R=(46, 40), lean=-18)), (1, dict(L=(30, 24), R=(30, 24), lean=8))],
 'fall':      [(0, dict(L=(40, 30), R=(40, 30), lean=-16)), (1, dict(L=(20, 20), R=(20, 20), lean=-6))],
 'get_up':    [(0, dict(L=(20, 10), R=(20, 10), lean=12)), (1, dict())],
}
STICKY = dict(protect=6., hold_up=3., point=2.5, plead=5., cower=5., slump=14., hands_hips=3., reach=1.2, hold=30., cheer=2., shrug=0.)
CLIPS = dict(react_hit='Hit_Chest', pickup='PickUp_Table', punch='Punch_Jab')

def _ease(k): k = max(0., min(1., k)); return k * k * (3 - 2 * k)

def biz_pose(verb, u, t):
    keys = BIZ.get(verb)
    if not keys: return {}
    u = max(0., min(1., u))
    for (u0, p0), (u1, p1) in zip(keys, keys[1:]):
        if u <= u1:
            k = _ease((u - u0) / max(1e-6, u1 - u0)); out = {}
            for key in set(p0) | set(p1):
                a, b = p0.get(key), p1.get(key)
                if key == 'osc': out['osc'] = b or a; continue
                if a is None: a = b
                if b is None: b = a
                out[key] = tuple(A.lerp(x, y, k) for x, y in zip(a, b)) if isinstance(a, tuple) else A.lerp(a, b, k)
            if 'osc' in out:
                kind, amp, hz = out['osc']; w = math.sin(2 * math.pi * hz * t)
                if kind == 'lean': out['lean'] = out.get('lean', 0) + amp * w
                elif kind == 'R_spread' and 'R' in out: out['R'] = (out['R'][0], out['R'][1] + amp * w)
                elif kind == 'bounce': out['bounce'] = amp * abs(w)
                elif kind == 'clap':
                    for s_ in 'LR': out[s_] = (out.get(s_, (86, -8))[0], -8 + 14 * (w * .5 + .5))
                elif kind == 'head': out['head'] = out.get('head', 0) + amp * w
                elif kind == 'head_yaw': out['head_yaw'] = amp * w * (1 - u * .3)
            return out
    return dict(keys[-1][1])

# ---------- locomotion evaluation
class Loco:
    def __init__(s, segs, heights):
        s.segs = sorted(segs, key=lambda g: (g['t0'], g['t1'])); s.cache = {}
    def _prof(s, i):
        g = s.segs[i]
        if i not in s.cache:
            D = math.hypot(g['p1'][0] - g['p0'][0], g['p1'][1] - g['p0'][1]); s.cache[i] = PF.profile(D, g['vc'], 0., 0., g['accel']) if D > .01 else (0., lambda t: 0., lambda t: 0.)
        return s.cache[i]
    def eval(s, t):
        """-> dict(pos[3], speed, heading|None, kind, gait, u, seg)  at time t"""
        pos = list(s.segs[0]['p0']) if s.segs else [0, 0, 0]; last = None
        for i, g in enumerate(s.segs):
            if g['kind'] == 'spawn': pos = list(g['p1']); continue
            if t < g['t0']: break
            if t >= g['t1']:
                pos = list(g['p1']); last = (i, g); continue
            u = (t - g['t0']) / max(1e-6, g['t1'] - g['t0'])
            if g['kind'] == 'move':
                Tt, sf, vf = s._prof(i); tr = t - g['t0'] - g['pre']
                if tr < 0: return dict(pos=list(g['p0']), speed=0., heading=g['yaw_move'], kind='turn', gait=g['gait'], u=u, seg=g, pre=True)
                D = math.hypot(g['p1'][0] - g['p0'][0], g['p1'][1] - g['p0'][1]) or 1.; sx = sf(tr); k = sx / D
                p = [g['p0'][0] + (g['p1'][0] - g['p0'][0]) * k, g['p0'][1] + (g['p1'][1] - g['p0'][1]) * k, 0.]
                return dict(pos=p, speed=vf(tr), heading=g['yaw_move'], kind='move', gait=g['gait'], u=u, seg=g)
            if g['kind'] == 'jump':
                k = u; p = [A.lerp(g['p0'][0], g['p1'][0], k), A.lerp(g['p0'][1], g['p1'][1], k), 4 * g['height'] * u * (1 - u)]
                return dict(pos=p, speed=math.hypot(g['p1'][0] - g['p0'][0], g['p1'][1] - g['p0'][1]) / (g['t1'] - g['t0']), heading=g['yaw_move'], kind='jump', gait=None, u=u, seg=g)
            if g['kind'] in ('fall', 'stumble'):
                k = _ease(u); p = [A.lerp(g['p0'][0], g['p1'][0], k), A.lerp(g['p0'][1], g['p1'][1], k), 0.]
                return dict(pos=p, speed=0., heading=None, kind=g['kind'], gait=None, u=u, seg=g)
            if g['kind'] == 'get_up': return dict(pos=list(g['p1']), speed=0., heading=None, kind='get_up', gait=None, u=u, seg=g)
        sitting = last is not None and last[1]['kind'] == 'fall'
        return dict(pos=pos, speed=0., heading=None, kind='sit' if sitting else 'idle', gait=None, u=0., seg=last[1] if last else None)

# ---------- main
def bake(perf, fps=24, voice=None, seed=1):
    n = int(math.ceil(perf['duration'] * fps)); dt = 1. / fps; film = dict(fps=fps, n=n, duration=n / fps, chars={}, props={}, events=[], npcs=[], scenes=perf['scenes'], speech=perf['speech'], marks=perf['marks'])
    cids = list(perf['loco'].keys()); H = perf['heights']; clipm = PF.META; loco = {c: Loco(perf['loco'][c], H) for c in cids}
    speech = {c: [s for s in perf['speech'] if s['who'] == c] for c in cids}
    pos_cache = {c: [loco[c].eval(i * dt)['pos'] for i in range(n)] for c in cids}   # for look/facing targets

    def target_xy(spec, i, who):
        if isinstance(spec, (list, tuple)): return spec[0], spec[1]
        if spec in pos_cache: p = pos_cache[spec][min(i, n - 1)]; return p[0], p[1]
        if spec in perf['marks']: m = perf['marks'][spec]; return m['x'], m['y']
        if spec in perf['props_def']: p = prop_world(spec, i); return p[0], p[1]
        return None
    # --- props first (positions need characters' positions only)
    holders = perf['holders']
    def holder_at(pid, t):
        cur = None
        for tt, st in holders[pid]:
            if tt <= t + 1e-6: cur = (tt, st)
        return cur
    def prop_world(pid, i):
        pr = film['props'].get(pid)
        return pr['pos'][i] if pr and i < len(pr['pos']) else [0, 0, 0]
    for pid, pd in perf['props_def'].items(): film['props'][pid] = dict(kind=pd['kind'], style=pd['style'], mode=[], who=[], hand=[], pos=[], rot=[], fx=[])
    launch = next((e for e in perf.get('launch', []) if e['prop'] in perf['props_def']), None)
    for i in range(n):
        t = i * dt
        for pid, pd in perf['props_def'].items():
            P = film['props'][pid]; h = holder_at(pid, t); tt, st = h; mode = st['mode']; pos = [0, 0, 0]; rot = [0, 0, 0]; who = st.get('who'); hand = st.get('hand', 'both'); sc_ = pd['style'].get('scale', 1.)
            if mode == 'held':
                p = pos_cache[who][i]; yaw = _yaw_cache(perf, who, i) if False else 0; pos = [p[0], p[1], .9]   # refined in blender (attached to the arm block); approx for planning
            elif mode == 'flight':
                f = next(fl for fl in perf['flights'] if fl['prop'] == pid and abs(fl['t0'] - tt) < 1e-6); k = (t - f['t0']) / (f['t1'] - f['t0']); p0 = pos_cache[f['who']][min(n - 1, int(f['t0'] / dt))]; cx, cy = target_xy(st['to'], i, who) or f['to']
                tgt_c = next((c for c in cids if math.hypot(pos_cache[c][min(n - 1, int(f['t1'] / dt))][0] - cx, pos_cache[c][min(n - 1, int(f['t1'] / dt))][1] - cy) < 2.5), None)
                if tgt_c: q = pos_cache[tgt_c][min(n - 1, int(f['t1'] / dt))]; cx, cy = q[0], q[1]
                pos = [A.lerp(p0[0], cx, k), A.lerp(p0[1], cy, k), A.lerp(1.0, .95, k) + 4 * (f['peak'] - 1.0) * k * (1 - k) * .55]; rot = [k * 540, 0, k * 300]
            elif mode == 'drop':
                p = pos_cache[who][i]; k = min(1., (t - tt) / max(.3, (st.get('land') or tt + .5) - tt)); pos = [p[0], p[1] + .3, A.lerp(.9, 0., k * k)]
            elif mode == 'world' and any(l['prop'] == pid and t >= l['t'] for l in perf.get('launch', [])):
                lt = next(l['t'] for l in perf['launch'] if l['prop'] == pid); u = t - lt; base = film['props'][pid]['pos'][int(lt / dt)] if int(lt / dt) < len(film['props'][pid]['pos']) else [0, 0, 0]
                pos = [base[0] + .25 * math.sin(u * 5) * min(1, u), base[1] + .12 * u * u * .3, .45 + .5 * 3.6 * u * u]; rot = [8 * math.sin(u * 4), 0, u * 120]; mode = 'launch'
            else:
                pos = list(st.get('pos') or (lambda m: [m['x'], m['y'], 0.])(perf['marks'][st['at']])) if st.get('at') or st.get('pos') else [0, 0, 0]
                if not (st.get('at') or st.get('pos')): m = None
            P['mode'].append(mode); P['who'].append(who); P['hand'].append(hand); P['pos'].append([round(v, 3) for v in pos]); P['rot'].append([round(v, 1) for v in rot])
    # --- per-character animation
    for c in cids:
        h = H[c]; rnd = random.Random(hash(c) % 9973 + seed); ph0 = rnd.random() * 6.28
        layers = []; phase_main = rnd.random(); cur_gait = 'idle'
        sp = dict(x=Spring(pos_cache[c][0][0], 40, 1.), y=Spring(pos_cache[c][0][1], 40, 1.))
        yawS = Spring(perf['loco'][c][0].get('yaw1') or perf['loco'][c][0].get('yaw0') or 0., 11., 1.)
        # initial yaw from first loco seg that has one
        yaw0 = next((g.get('yaw0') for g in perf['loco'][c] if g.get('yaw0') is not None), 0.); yawS.x = yaw0
        sl = {k: Spring(0., 12, 1.) for k in ('lean', 'side', 'twist', 'hpitch', 'hyaw', 'hroll', 'crouch')}
        arms = {s_: dict(p=Spring(4., 16, .6), s=Spring(3., 16, .6), w=Spring(1., 10, 1.)) for s_ in 'LR'}
        emos = sorted(perf['emo'][c], key=lambda e: e[0]); looks = perf['look'][c]; facings = sorted(perf['facing'][c], key=lambda f: f[0]); biz = perf['biz'][c]
        out = {k: [] for k in ('pos', 'yaw', 'pitch', 'clips', 'lean', 'side', 'twist', 'head', 'armL', 'armR', 'emo', 'mouth', 'gaze', 'crouch', 'speed', 'gait', 'sit', 'talk', 'bounce')}
        prev_v = 0.; mouth_env = 0.; env_s = Spring(0., 30, 1.); bounce = 0.; sit_state = False; fall_u = 0.; step_acc = {}
        for i in range(n):
            t = i * dt; L = loco[c].eval(t); v = L['speed']; pos = L['pos']; a_lin = (v - prev_v) / dt; prev_v = v
            # ---- yaw (body): heading while moving, facing targets while still
            fac = None
            for ft in facings:
                if ft[0] <= t: fac = ft
            want = yawS.x
            if L['heading'] is not None and L['kind'] in ('move', 'turn', 'jump'): want = L['heading']
            elif fac is not None:
                xy = target_xy(fac[1], i, c)
                if xy and math.hypot(xy[0] - pos[0], xy[1] - pos[1]) > .3: want = A.yaw_to(pos, xy)
            else:
                pass
            tau = 1.0 if (fac is None) else fac[2]; moving = L['kind'] in ('move', 'jump')
            err = A.ang_diff(yawS.x, want); yawS.x = yawS.x + 0.  # keep continuous angle
            target = yawS.x + err
            om = 17. if moving else 7.5 / max(.2, tau * 1.9)
            y = yawS.step(target, dt, omega=om, zeta=1.)
            if abs(yawS.v) > 520: yawS.v = math.copysign(520, yawS.v)
            yaw = y
            # ---- speech state
            sp_now = next((s for s in speech[c] if s['t0'] <= t <= s['t1']), None); env = 0.
            if sp_now and voice and sp_now['id'] in voice: env = V.mouth_open(voice[sp_now['id']]['env'], voice[sp_now['id']]['env_hz'], t - sp_now['t0'])
            envs = env_s.step(env, dt)
            # ---- active business
            act = None
            for g in biz:
                lim = g['t1'] + STICKY.get(g['verb'], 0.)
                if g['t0'] <= t <= lim and (act is None or g['t0'] >= act['t0']): act = g
            # a newer sticky of a different verb supersedes; slump persists while sitting
            pose = {}
            if act is not None:
                dur = max(1e-3, act['t1'] - act['t0']); u = (t - act['t0']) / dur; pose = biz_pose(act['verb'], min(u, 1.0), t) if u <= 1 or STICKY.get(act['verb']) else {}
                if u > 1 and STICKY.get(act['verb']): pose = biz_pose(act['verb'], 1.0, t)
            # ---- held prop: arm pose
            held = None
            for pid in perf['props_def']:
                st = holder_at(pid, t)[1]
                if st['mode'] == 'held' and st['who'] == c: held = st
            # ---- emotion
            ea = 'neutral'; eb = 'neutral'; ew = 1.
            cur = [e for e in emos if e[0] <= t]
            if cur:
                eb = cur[-1][1]; ea = cur[-2][1] if len(cur) > 1 else eb; ew = _ease((t - cur[-1][0]) / .3)
            AC = lambda e: A.ACTING.get(e, A.ACTING['neutral']); acb = AC(eb); aca = AC(ea)
            mix = lambda key: A.lerp(aca[key], acb[key], ew)
            tempo = mix('tempo')
            # ---- gait / clip layers
            kind = L['kind']; clips = []
            if kind in ('move', 'turn'):
                g_name = 'idle'
                if v > (HYST['idle_off'] if cur_gait != 'idle' else HYST['idle_on']):
                    if cur_gait in ('walk', 'idle'): g_name = 'walk' if v < 1.45 else ('run' if v < 3.7 else 'sprint')
                    elif cur_gait == 'run': g_name = 'walk' if v < 1.2 else ('sprint' if v > 3.9 else 'run')
                    else: g_name = 'run' if v < 3.5 else 'sprint'
            elif kind in ('idle',):
                g_name = 'idle'
            else:
                g_name = kind
            held_mode = held['hand'] if held else None
            if g_name != cur_gait:
                if g_name in ('walk', 'run', 'sprint', 'idle') and cur_gait in ('walk', 'run', 'sprint', 'idle'):
                    new = dict(clip=_clip_for(g_name, c, sp_now), phase=0., w=0., rate=0.); old = layers[-1] if layers else None
                    if old and g_name != 'idle' and old['clip'] in clipm and new['clip'] in clipm and clipm[old['clip']]['stance_speed'] > .3: new['phase'] = (old['phase'] + clipm[new['clip']]['left_plant_phase'] - clipm[old['clip']]['left_plant_phase']) % 1.
                    elif g_name != 'idle': new['phase'] = clipm[new['clip']]['left_plant_phase'] if new['clip'] in clipm else 0.
                    else: new['phase'] = rnd.random()
                    new['fade'] = FADE['idle'] if 'idle' in (g_name, cur_gait) else FADE['default']; layers.append(new)
                cur_gait = g_name
            if not layers: layers.append(dict(clip=_clip_for('idle', c, sp_now), phase=rnd.random(), w=1., rate=1., fade=.2))
            ci = _clip_for(cur_gait if cur_gait in ('idle', 'walk', 'run', 'sprint') else 'idle', c, sp_now)
            # advance layers
            for ly in layers:
                m = clipm.get(ly['clip'])
                if m and m['stance_speed'] > .3:
                    rate = max(.55, min(1.9, v / (m['stance_speed'] * h))) if v > .05 else .55
                    ly['phase'] = (ly['phase'] + rate * dt / m['cycle_s']) % 1.
                    ly['rate'] = rate
                elif m: ly['phase'] = (ly['phase'] + dt / m['cycle_s'] * tempo * (1. if 'Idle' in ly['clip'] else 1.)) % 1.
            top = layers[-1]
            if top['clip'] != ci and cur_gait == 'idle': top['clip'] = ci   # swap idle <-> talking idle in place (same pose family)
            if len(layers) > 1:
                for ly in layers[:-1]: ly['w'] = max(0., ly['w'] - dt / layers[-1]['fade'])
                top['w'] = min(1., top['w'] + dt / top['fade']);
                tot = top['w'] + sum(l['w'] for l in layers[:-1]) or 1.
                layers[:] = [l for l in layers if l['w'] > .001 or l is top][-2:]
            else: top['w'] = 1.
            clips = [(ly['clip'], clipm[ly['clip']]['frames'] * ly['phase'] if ly['clip'] in clipm else 0., ly['w']) for ly in layers]
            tw = sum(c_[2] for c_ in clips) or 1.; clips = [(a_, round(b_, 2), round(w_ / tw, 3)) for a_, b_, w_ in clips]
            # special body states override the gait layers
            sit = False
            if kind in ('stumble',): clips = [('Hit_Chest', round(7 * L['u'], 2), 1.)]
            elif kind == 'fall': clips = [('Hit_Chest', round(7 * min(1., L['u'] * 2.2), 2), max(0., 1 - max(0., (L['u'] - .3) / .3))), ('Sitting_Enter', round(30 * max(0., (L['u'] - .25) / .75), 2), min(1., max(0., (L['u'] - .3) / .3)))]; sit = True
            elif kind == 'sit': clips = [('Sitting_Talking_Loop' if sp_now else 'Sitting_Idle_Loop', round((t * 30) % (69 if sp_now else 39), 2), 1.)]; sit = True
            elif kind == 'get_up': clips = [('Sitting_Exit', round(24 * L['u'], 2), 1.)]; sit = True
            elif kind == 'jump':
                u = L['u']; clips = [('Jump_Start', round(31 * min(1., u / .35), 2), 1.)] if u < .35 else ([('Jump_Loop', round(59 * ((u - .35) / .45), 2), 1.)] if u < .8 else [('Jump_Land', round(29 * ((u - .8) / .2), 2), 1.)])
            elif act is not None and CLIPS.get(act['verb']) and act['t0'] <= t <= act['t1']:
                cn = CLIPS[act['verb']]; nf = {'Hit_Chest': 8, 'PickUp_Table': 20, 'Punch_Jab': 21}[cn]; u = (t - act['t0']) / max(1e-3, act['t1'] - act['t0'])
                wblend = min(1., min(u / .12, (1 - u) / .12)); base = clips; clips = [(cn, round(nf * u, 2), round(wblend, 3))] + [(a_, b_, round(w_ * (1 - wblend), 3)) for a_, b_, w_ in base]
            # ---- upper body targets
            moving_clip = kind in ('move', 'turn') and v > .2
            base_lean = mix('lean') * .6; base_head = mix('head') * .6; ia, isp = mix('arms') if False else (A.lerp(aca['arms'][0], acb['arms'][0], ew), A.lerp(aca['arms'][1], acb['arms'][1], ew))
            lean_t = base_lean + pose.get('lean', 0.) + (-a_lin * 2.4 if moving_clip or kind == 'move' else 0.) + (min(14., v * 4.2) if v > 1.4 else 0.) + (5 * math.sin(ph0 + t * 1.3 * tempo) * .3 if kind in ('idle', 'sit') else 0.)
            if kind == 'fall': lean_t -= 18 * (1 - L['u'])
            twist_t = pose.get('twist', 0.); head_t = base_head + pose.get('head', 0.) + 3.0 * envs + (4 * math.sin(ph0 * 2 + t * 1.7) * .6 if kind == 'idle' else 0.) + (sp_now and 3 * math.sin(t * 7.3) * envs or 0.)
            crouch_t = pose.get('crouch', 0.) + (.07 if kind == 'move' and v > 2.4 else 0.) + .03 * (1 - math.cos(t * 2.2 * tempo + ph0)) * (kind == 'idle')
            side_t = 0.
            hyaw_t = pose.get('head_yaw', 0.)
            # arms: business > held > speech gesture > idle pose (override) ; moving & nothing => clip arms (w=0)
            armT = {}
            for s_ in 'LR':
                if s_ in pose: armT[s_] = (pose[s_][0], pose[s_][1], 1.)
            if held and 'L' not in armT and 'R' not in armT:
                if held['hand'] == 'one' or (moving_clip and v > 1.4): armT['R'] = (60., 0., 1.); 
                else: armT['L'] = armT['R'] = (68., -4., 1.)
            elif held and kind == 'move' and v > 1.4 and 'R' not in armT: armT['R'] = (60., 0., 1.)
            if moving_clip and kind == 'move' and cur_gait in ('walk', 'run', 'sprint') and 'swing' not in pose:
                m_ = clipm[layers[-1]['clip']]; ph = (layers[-1]['phase'] - m_['left_plant_phase']) % 1.; cs = math.cos(2 * math.pi * ph)
                base_p, amp, spr = dict(walk=(6., 24., 5.), run=(34., 46., 6.), sprint=(44., 58., 6.))[cur_gait]; amp *= min(1., v / (.9 if cur_gait == 'walk' else 2.8))
                armT.setdefault('L', (base_p - amp * cs, spr, 1.)); armT.setdefault('R', (base_p + amp * cs, spr, 1.))
            if kind == 'jump' and not armT: armT['L'] = (95. + 40 * math.sin(L['u'] * 3.1), 14., 1.); armT['R'] = armT['L']
            if not (moving_clip and kind == 'move') and kind not in ('jump',):   # any arm without business hangs in the acting idle pose (never the raw clip A-pose)
                gest = 22. * envs if sp_now else 0.
                if 'L' not in armT: armT['L'] = (ia + 3, isp, 1.)
                if 'R' not in armT: armT['R'] = (ia + gest + 2 + (10 * math.sin(t * 3.1 + ph0) * envs if sp_now else 0.), isp + (6 * envs if sp_now else 0.), 1.)
            for s_ in 'LR':
                T_ = armT.get(s_)
                ar = arms[s_]
                if T_ is None: ar['w'].step(0., dt); pt, st_ = ar['p'].x, ar['s'].x
                else:
                    ar['w'].step(1., dt); pt = ar['p'].step(T_[0], dt, omega=18 if pose else 12, zeta=.55 if pose else .8); st_ = ar['s'].step(T_[1], dt, omega=18 if pose else 12, zeta=.55 if pose else .8)
            for k_, tgt in (('lean', lean_t), ('twist', twist_t), ('hpitch', head_t), ('crouch', crouch_t), ('side', side_t), ('hyaw', hyaw_t)):
                sl[k_].step(tgt, dt, omega=9. if k_ in ('lean', 'twist') else 13., zeta=.7 if k_ in ('lean',) else 1.)
            bounce_t = pose.get('bounce', 0.)
            # ---- gaze
            lk = next((l for l in looks if l[0] <= t <= l[1] and (True)), None); hy = 0.; gz = (0., 0.)
            emo_g = dict(sad=(0., -1.), disappointed=(0., -1.), cry=(0., -1.), scared=(math.sin(t * 9) * .9, .2), worried=(math.sin(t * 3) * .5, -.2), shocked=(0., .3), angry=(0., -.15)).get(eb)
            if lk is not None:
                xy = target_xy(lk[2], i, c)
                if xy and math.hypot(xy[0] - pos[0], xy[1] - pos[1]) > .3:
                    dy = A.ang_diff(yaw, A.yaw_to(pos, xy)); hy = max(-70., min(70., dy)); gz = (max(-1., min(1., (dy - hy) / 25.)), 0.)
            if emo_g and lk is None: gz = emo_g
            elif emo_g: gz = (gz[0] + emo_g[0] * .4, gz[1] + emo_g[1] * .6)
            sl['hroll'].step(0., dt)
            hyaw = sl['hyaw'].x + hy
            # ---- mouth
            if sp_now: mouth = min(1., envs * 1.15)
            else: mouth = 0.
            # ---- store
            z = pos[2] + bounce_t + (0. if kind != 'jump' else 0.)
            out['pos'].append([round(pos[0], 3), round(pos[1], 3), round(z, 3)]); out['yaw'].append(round(yaw, 2)); out['pitch'].append(0.)
            out['clips'].append(clips); out['lean'].append(round(sl['lean'].x, 2)); out['side'].append(round(sl['side'].x, 2)); out['twist'].append(round(sl['twist'].x, 2))
            out['head'].append([round(sl['hpitch'].x, 2), round(hyaw, 2), round(sl['hroll'].x, 2)])
            out['armL'].append([round(arms['L']['p'].x, 2), round(arms['L']['s'].x, 2), round(max(0., min(1., arms['L']['w'].x)), 3)]); out['armR'].append([round(arms['R']['p'].x, 2), round(arms['R']['s'].x, 2), round(max(0., min(1., arms['R']['w'].x)), 3)])
            out['emo'].append([acb['face'] if ew >= 1 else aca['face'], acb['face'], round(ew, 3)]); out['mouth'].append(round(mouth, 3)); out['gaze'].append([round(gz[0], 2), round(gz[1], 2)])
            out['crouch'].append(round(sl['crouch'].x, 3)); out['speed'].append(round(v, 3)); out['gait'].append(cur_gait if kind in ('move', 'turn', 'idle') else kind); out['sit'].append(bool(sit or kind == 'sit')); out['talk'].append(bool(sp_now)); out['bounce'].append(round(bounce_t, 3))
            # ---- foot-contact events from clip phase (for SFX): the main layer crossing the left/right plant phase
            if kind == 'move' and cur_gait in ('walk', 'run', 'sprint') and v > .3:
                ly = layers[-1]; m = clipm[ly['clip']]; ph = ly['phase']; prev = (ph - ly.get('rate', 1.) * dt / m['cycle_s']) % 1.
                for foot, off in (('l', m['left_plant_phase']), ('r', (m['left_plant_phase'] + .5) % 1.)):
                    if (prev < off <= ph) or (prev > ph and (off > prev or off <= ph)):
                        film['events'].append(dict(t=round(t, 3), kind='step', who=c, foot=foot, gait=cur_gait, speed=round(v, 2), surface='grass'))
        film['chars'][c] = out
    film['events'] += [dict(e) for e in perf['events']]; film['events'].sort(key=lambda e: e['t'])
    for e in perf.get('env', []): film['events'].append(dict(e))
    film['npcs'] = _bake_npcs(perf, film, n, fps)
    return film

def _clip_for(g, who, sp_now):
    return {'idle': 'Idle_Talking_Loop' if sp_now else 'Idle_Loop', 'walk': 'Walk_Loop', 'run': 'Jog_Fwd_Loop', 'sprint': 'Sprint_Loop'}[g]
def _yaw_cache(*a): return 0.

def _bake_npcs(perf, film, n, fps):
    """Background people: idle with phase offsets, heads turn toward the nearest principal, cheer when the screenplay says crowd_cheer. Walkers follow their path."""
    npcs = perf.get('npc_defs', []); out = []; dt = 1. / fps
    cheers = [e for e in film['events'] if e.get('kind') == 'crowd_cheer']; turns = [e for e in film['events'] if e.get('kind') in ('npc_turn_heads', 'npc_gasp')]
    for k, nd in enumerate(npcs):
        rnd = random.Random(1000 + k); ph = rnd.random(); frames = []
        for i in range(n):
            t = i * dt; x, y, yaw = nd['x'], nd['y'], nd['yaw']; clip = nd['clip']; speed = 0.
            if nd.get('walk'):
                tx, ty = nd['walk']['to']; D = math.hypot(tx - nd['x'], ty - nd['y']); s_ = (t * nd['walk']['speed']) % (2 * D); s_ = s_ if s_ < D else 2 * D - s_; x = nd['x'] + (tx - nd['x']) * s_ / D; y = nd['y'] + (ty - nd['y']) * s_ / D
                yaw = A.yaw_to((nd['x'], nd['y']), (tx, ty)) if (t * nd['walk']['speed']) % (2 * D) < D else A.yaw_to((tx, ty), (nd['x'], nd['y'])); speed = nd['walk']['speed']
            cheer = any(e['t'] <= t <= e['t'] + 2.2 for e in cheers); look = None
            focus = min(film['chars'], key=lambda c: math.hypot(film['chars'][c]['pos'][i][0] - x, film['chars'][c]['pos'][i][1] - y)) if turns and any(e['t'] - .2 <= t <= e['t'] + 3. for e in turns) else None
            if focus:
                p = film['chars'][focus]['pos'][i]; yaw = A.yaw_to((x, y), (p[0], p[1])) if math.hypot(p[0] - x, p[1] - y) > .5 else yaw
            frames.append([round(x, 3), round(y, 3), round(yaw, 1), clip, round(((t * 30 * (speed / .62 if speed else 1.)) / 1.) % 32 if 'Walk' in clip else (t * 30 + ph * 60) % 59, 2), 1 if cheer else 0, round(abs(math.sin(t * 6 + ph * 6)) * .12, 3) if cheer else 0.])
        out.append(frames)
    return out
