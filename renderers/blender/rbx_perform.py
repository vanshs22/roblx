"""Performance compiler (pure python): screenplay + real voice durations + site layout -> ONE continuous, persistent timeline for the whole film.
compile(sp, layout, voice) -> perf   (event level: locomotion segments, business segments, emotion keys, facing, speech, prop custody + flights)
rbx_bake.bake(perf, fps)     -> per-frame arrays that the Blender side just applies.

Persistent world: every character exists for the whole film at a position that is a function of time only. Shots (rbx_cine) are cameras looking at this
world; they never place, hide or re-pose anyone. That is what makes continuity true by construction (docs/FINAL_VIDEO_FAILURE_AUDIT.md #11, #12, #17).
"""
import math, json, os
import rbx_actions as A
import rbx_timing as T
import rbx_screenplay as SP

META = json.load(open(os.path.join(os.path.dirname(os.path.abspath(__file__)), 'clip_meta.json')))
ACCEL = dict(walk=1.6, run=4.6, sprint=6.2)  # m/s^2 (ramp up / down)
TURN_RATE = 380.   # deg/s body turn in place
GAITS = {'walk': ('Walk_Loop', .95), 'run': ('Jog_Fwd_Loop', 3.0), 'sprint': ('Sprint_Loop', 4.4)}   # m/s at height 1; playback rate = speed / fitted stance speed (0.64 / 3.48 / 5.36): rates 1.5 / 0.86 / 0.82
H_DEFAULT = 1.0

def _pt(lo, spec, state, who=None):
    """Resolve a target spec -> (x, y, yaw|None). spec: mark name | [x,y] | character id (stand 1.15 m in front of them, facing them) | prop id."""
    if isinstance(spec, (list, tuple)): return float(spec[0]), float(spec[1]), None
    if spec in lo['marks']: m = lo['marks'][spec]; return m['x'], m['y'], m.get('yaw')
    if spec in state['chars']:
        c = state['chars'][spec]; sx, sy = (state['chars'][who]['pos'][:2] if who in state['chars'] else (c['pos'][0] - 1, c['pos'][1]))
        d = math.hypot(sx - c['pos'][0], sy - c['pos'][1]) or 1.; return c['pos'][0] + (sx - c['pos'][0]) / d * 1.15, c['pos'][1] + (sy - c['pos'][1]) / d * 1.15, None
    raise KeyError(f'cannot resolve target {spec!r}')

def profile(D, vc, v0, v1, a):
    """Trapezoid speed profile over distance D. Returns (T, s(t), v(t))."""
    vp = min(vc, math.sqrt(max(1e-9, (2 * a * D + v0 * v0 + v1 * v1) / 2))); vp = max(vp, v0, v1, .05)
    d1 = (vp * vp - v0 * v0) / (2 * a); d3 = (vp * vp - v1 * v1) / (2 * a); d2 = max(0., D - d1 - d3); t1 = (vp - v0) / a; t2 = d2 / vp; t3 = (vp - v1) / a; Tt = t1 + t2 + t3
    def s(t):
        t = max(0., min(Tt, t))
        if t < t1: return v0 * t + .5 * a * t * t
        if t < t1 + t2: return d1 + vp * (t - t1)
        u = t - t1 - t2; return d1 + d2 + vp * u - .5 * a * u * u
    def v(t):
        t = max(0., min(Tt, t))
        return v0 + a * t if t < t1 else vp if t < t1 + t2 else max(v1, vp - a * (t - t1 - t2))
    return Tt, s, v

def compile(sp, lo, voice, seed=1):
    cmap = {c['id']: c for c in sp['characters']}; heights = {c['id']: c.get('height', H_DEFAULT) for c in sp['characters']}
    state = dict(chars={}); perf = dict(version=2, title=sp['title'], beats=[], scenes=[], loco={}, biz={}, emo={}, facing={}, look={}, speech=[], props={}, events=[], heights=heights, site=lo['name'], marks=lo['marks'])
    for c in sp['characters']: state['chars'][c['id']] = dict(pos=[0., 0., 0.], yaw=0.); perf['loco'][c['id']] = []; perf['biz'][c['id']] = []; perf['emo'][c['id']] = []; perf['facing'][c['id']] = []; perf['look'][c['id']] = []
    holders = {p['id']: [(0., dict(mode='held', who=p['start']['held_by'], hand='both'))] if p['start'].get('held_by') else [(0., dict(mode='world', at=p['start'].get('at'), on=p['start'].get('on')))] for p in sp['props']}
    perf['props_def'] = {p['id']: p for p in sp['props']}; perf['holders'] = holders; perf['flights'] = []; perf['env'] = []; perf['npc_defs'] = lo.get('npcs', []); perf['launch'] = []
    first = sp['scenes'][0]
    for c, cs in first['cast_start'].items():  # initial placement (mark or explicit pos)
        if 'mark' in cs: m = lo['marks'][cs['mark']]; state['chars'][c].update(pos=[m['x'], m['y'], 0.], yaw=cs.get('yaw', m.get('yaw', 0.)))
        else: state['chars'][c].update(pos=[cs['pos'][0], cs['pos'][1], 0.], yaw=cs.get('yaw', 0.))
        perf['emo'][c].append((0., cs.get('emotion', 'neutral')))
    for c in sp['characters']:
        perf['loco'][c['id']].append(dict(t0=0., t1=0., kind='spawn', p0=list(state['chars'][c['id']]['pos']), p1=list(state['chars'][c['id']]['pos'])))
    t = 0.; carrying = {}
    for sc in sp['scenes']:
        s_t0 = t
        for c, cs in sc.get('cast_start', {}).items():
            if cs.get('emotion'): perf['emo'][c].append((t, cs['emotion']))
        for c in sc['characters']:
            if c in sc['emotions']: perf['emo'][c].append((t, sc['emotions'][c]['start']))
        for b in sc['beats']:
            b_t0 = t; loco_busy = {c: state['chars'][c]['pos'][:] for c in state['chars']}; seg_end = {}
            pend = {}   # beat-local chain of (t_end, pos, yaw) so an action that starts when another ends begins where that one ended
            def cur(who, ts):
                best = None
                for te, pos, yaw in pend.get(who, []):
                    if te <= ts + 1e-6 and (best is None or te >= best[0]): best = (te, pos, yaw)
                return (best[1], best[2]) if best else (_loco_pos(perf['loco'][who], ts, state['chars'][who]['pos']), _yaw_at(perf['loco'][who], ts, state['chars'][who]['yaw']))
            def dur_fn(item, ts, _b=b):
                if 'text' in item: return voice.get(item['id'], dict(dur=.4 * len(item['text'].split()) + .5))['dur']
                v = A.VERBS[item['do']]; who = item['who']
                if item.get('dur'): return item['dur']
                if v['kind'] == 'loco' and v.get('gait'):
                    p0, cur_yaw = cur(who, ts); x, y, yw = _pt(lo, item['to'], state, who); D = math.hypot(x - p0[0], y - p0[1]); g = v['gait']; vc = GAITS[g][1] * heights[who] ** .5
                    yaw_t = math.degrees(math.atan2(-(x - p0[0]), y - p0[1])) if D > .05 else cur_yaw; pre = min(.55, abs(A.ang_diff(cur_yaw, yaw_t)) / TURN_RATE) if D > .3 else 0.
                    d = pre + (profile(D, vc, 0., 0., ACCEL[g])[0] if D > .01 else 0.); pend.setdefault(who, []).append((ts + d, [x, y], yaw_t)); return d
                if item['do'] == 'jump':
                    d = .95 if item.get('to') else .9
                    if item.get('to'):
                        x, y, _ = _pt(lo, item['to'], state, who); p0, _y = cur(who, ts); pend.setdefault(who, []).append((ts + d, [x, y], math.degrees(math.atan2(-(x - p0[0]), y - p0[1]))))
                    return d
                return v.get('dur', .8)
            try: res = T.resolve(b, b_t0, dur_fn)
            except ValueError as e: raise ValueError(f"{b['id']}: {e}")
            for e in b.get('env', []) + b.get('sfx', []):
                te = anchor(res, b_t0, e.get('at', 'start')); ee = dict(e); ee['t'] = round(te, 3); ee.pop('at', None); perf['env'].append(ee)
                if e.get('kind') == 'launch': perf['launch'].append(dict(t=te, prop=e['prop']))
            # schedule per item in time order so loco chaining sees earlier segments
            ordered = sorted(res.values(), key=lambda r: (r['t0'], 'text' in r['item']))
            for r in res.values(): r['item']['_t0'] = r['t0']
            for r in ordered:
                it = r['item']; who = it['who']
                if 'text' in it:
                    perf['speech'].append(dict(id=it['id'], who=who, text=it['text'], t0=r['t0'], t1=r['t1'], emotion=it['emotion'], intent=it['intent'], to=it.get('to'), beat=b['id'], scene=sc['id']))
                    perf['emo'][who].append((r['t0'] - .1, it['emotion'])); continue
                _schedule(perf, lo, state, sp, it, r, heights, who, sc, b)
            t = max(max(r['t1'] for r in res.values()), b_t0 + b.get('min_dur', 0.), b_t0 + .9) + (.04 if b is not sc['beats'][-1] else 0.)
            perf['beats'].append(dict(id=b['id'], scene=sc['id'], stage=b.get('stage', sc['stage']), t0=b_t0, t1=t, camera=b.get('camera', {}),
                                      items={k: dict(t0=r['t0'], t1=r['t1'], events={n: r['t0'] + v for n, v in r['events'].items()}, who=r['item']['who'], do=r['item'].get('do'), text=r['item'].get('text'),
                                                     target=r['item'].get('target') or r['item'].get('to')) for k, r in res.items()}))
            _auto_face(perf, sp, sc, b, res, state, lo)
            _release_holders_after(perf, res)
        for c in sc['characters']:
            if c in sc['emotions']: perf['emo'][c].append((t - .4, sc['emotions'][c]['end']))
        perf['scenes'].append(dict(id=sc['id'], stage=sc['stage'], t0=s_t0, t1=t, location=sc['location'], time_of_day=sc['time_of_day'], transition=sc['transition']))
    perf['duration'] = t + .5; perf['speech'].sort(key=lambda s: s['t0']); return perf

def anchor(res, t0, at):
    ref, ev, off = T.parse(at)
    if ref == 'start': return t0 + off
    r = res[ref]; return r['t0'] + r['events'].get(ev or 'start', 0.) + off

def _loco_pos(segs, t, default):
    pos = list(default)
    for s in segs:
        if s['t0'] <= t + 1e-6: pos = list(s['p1']) if t >= s['t1'] - 1e-6 else list(s['p1'])
    return pos
def _yaw_at(segs, t, default):
    yaw = default
    for s in segs:
        if s['t0'] <= t + 1e-6 and s.get('yaw1') is not None: yaw = s['yaw1']
    return yaw

def _schedule(perf, lo, state, sp, it, r, heights, who, sc, b):
    v = A.VERBS[it['do']]; k = v['kind']; t0, t1 = r['t0'], r['t1']; ev = {n: r['t0'] + f for n, f in r['events'].items()}; cs = state['chars'][who]
    if k == 'loco' and v.get('gait'):
        p0 = _loco_pos(perf['loco'][who], t0, cs['pos']); x, y, yw = _pt(lo, it['to'], state, who); D = math.hypot(x - p0[0], y - p0[1]); g = v['gait']
        yaw_h = math.degrees(math.atan2(-(x - p0[0]), y - p0[1])) if D > .05 else _yaw_at(perf['loco'][who], t0, cs['yaw']); cur = _yaw_at(perf['loco'][who], t0, cs['yaw'])
        pre = min(.55, abs(A.ang_diff(cur, yaw_h)) / TURN_RATE) if D > .3 else 0.; vc = GAITS[g][1] * heights[who] ** .5
        end_yaw = yw if yw is not None else yaw_h
        perf['loco'][who].append(dict(t0=t0, t1=t1, kind='move', gait=g, p0=p0, p1=[x, y, 0.], yaw0=cur, yaw_move=yaw_h, yaw1=yaw_h, pre=pre, vc=vc, accel=ACCEL[g], verb=it['do'], id=it.get('id')))
        cs['pos'] = [x, y, 0.]; cs['yaw'] = yaw_h
        if it.get('prop'): _hold(perf, it['prop'], who, t0, 'one' if g != 'walk' else 'both')
        return
    if it['do'] == 'jump':
        p0 = _loco_pos(perf['loco'][who], t0, cs['pos']); to = it.get('to'); p1 = list(_pt(lo, to, state, who)[:2]) + [0.] if to else list(p0)
        yaw_h = math.degrees(math.atan2(-(p1[0] - p0[0]), p1[1] - p0[1])) if math.hypot(p1[0] - p0[0], p1[1] - p0[1]) > .05 else cs['yaw']
        perf['loco'][who].append(dict(t0=t0, t1=t1, kind='jump', p0=p0, p1=p1, yaw0=cs['yaw'], yaw1=yaw_h, yaw_move=yaw_h, height=.55 if to else .45, id=it.get('id'), dive=bool(to))); cs['pos'] = p1; cs['yaw'] = yaw_h; return
    if it['do'] in ('fall', 'get_up', 'stumble'):
        p0 = _loco_pos(perf['loco'][who], t0, cs['pos']); tgt = it.get('to'); p1 = list(_pt(lo, tgt, state, who)[:2]) + [0.] if tgt and it['do'] == 'fall' else list(p0)
        perf['loco'][who].append(dict(t0=t0, t1=t1, kind=it['do'], p0=p0, p1=p1, yaw0=cs['yaw'], yaw1=cs['yaw'], id=it.get('id'))); cs['pos'] = p1
    if it['do'] == 'step_to' or (k == 'loco' and it['do'] == 'turn_to'):
        pass
    if it['do'] == 'turn_to':
        tgt = it.get('target') or it.get('to'); perf['facing'][who].append((t0, tgt, .35)); return
    if it['do'] == 'look_at':
        perf['look'][who].append((t0, t1 + 1.0, it['target'])); return
    if it['do'] == 'emote':
        perf['emo'][who].append((t0, it['emotion'])); return
    # business: record segment + prop custody events
    seg = dict(t0=t0, t1=t1, verb=it['do'], prop=it.get('prop'), target=it.get('target') or it.get('to'), events=ev, id=it.get('id'), flight=it.get('flight'), scene=sc['id'])
    perf['biz'][who].append(seg)
    if it.get('emotion'): perf['emo'][who].append((t0, it['emotion']))
    if it.get('target') in cs_chars(state) and it['do'] in ('reach', 'point', 'snatch', 'push', 'pull', 'punch', 'give', 'plead', 'hold_up', 'protect'): perf['facing'][who].append((t0, it['target'], .3))
    p = it.get('prop'); vname = it['do']
    if p:
        if vname == 'pickup' or vname == 'hold': _hold(perf, p, who, ev.get('attach', t0), 'both')
        elif vname == 'snatch':
            perf['events'].append(dict(t=ev['contact'], kind='snatch', who=who, target=it.get('from'), prop=p)); _hold(perf, p, who, ev['attach'], 'one')
        elif vname == 'catch': _hold(perf, p, who, ev['attach'], 'both'); perf['events'].append(dict(t=ev['attach'], kind='catch', who=who, prop=p))
        elif vname == 'give':
            to = it['to']; perf['events'].append(dict(t=ev['release'], kind='give', who=who, to=to, prop=p)); _hold(perf, p, to, ev['receive'], 'both')
        elif vname == 'drop': _world(perf, p, ev['release'], pos=None, fall_from=who, land=ev['land'])
        elif vname == 'place': _place(perf, lo, p, who, ev['release'], it['to'])
        elif vname == 'throw':
            tt = it.get('to'); catcher_t = ev['release'] + it.get('flight', 1.1); tgt = _pt(lo, tt, state, who)
            perf['flights'].append(dict(prop=p, t0=ev['release'], t1=catcher_t, who=who, to=tgt[:2], peak=1.9, accident=it.get('accident', False)))
            perf['holders'][p].append((ev['release'], dict(mode='flight', who=who, to=list(tgt[:2]), t1=catcher_t)))
            perf['events'].append(dict(t=ev['release'], kind='throw', who=who, prop=p)); perf['events'].append(dict(t=catcher_t, kind='thud', prop=p))
    if vname in ('snatch', 'push', 'punch', 'pull'): perf['events'].append(dict(t=ev.get('contact', t0 + .4), kind='impact', who=who, target=it.get('target') or it.get('from'), verb=vname))
    if vname == 'react_hit': perf['events'].append(dict(t=t0 + .1, kind='hit', who=who))
    if vname == 'fall': perf['events'].append(dict(t=ev.get('land', t0 + .5), kind='thud', who=who))

def cs_chars(state): return state['chars']

def _hold(perf, prop, who, t, hand):
    perf['holders'][prop].append((t, dict(mode='held', who=who, hand=hand)))
def _world(perf, prop, t, pos, fall_from=None, land=None):
    perf['holders'][prop].append((t, dict(mode='drop', who=fall_from, land=land)))
def _place(perf, lo, prop, who, t, mark):
    m = lo['marks'][mark]; perf['holders'][prop].append((t, dict(mode='world', at=mark, pos=[m['x'], m['y'], 0.])))
def _release_holders_after(perf, res): pass

def _auto_face(perf, sp, sc, b, res, state, lo):
    """Conversation facing: speaker faces the addressee, listeners face the speaker; others face the nearest participant. Spring-smoothed in the bake."""
    cids = sc['characters']
    for r in sorted((r for r in res.values() if 'text' in r['item']), key=lambda r: r['t0']):
        l = r['item']; sp_ = l['who']; others = [c for c in cids if c != sp_]
        addr = l.get('to') or _addressee(b, sp_, others, state)
        perf['facing'][sp_].append((r['t0'] - .15, addr, .3))
        for c in others:
            if c != addr or True: perf['facing'][c].append((r['t0'] - .05, sp_, .45))
            perf['look'][c].append((r['t0'], r['t1'] + .3, sp_))
        perf['look'][sp_].append((r['t0'], r['t1'], addr))

def _addressee(b, speaker, others, state):
    tg = [a.get('target') for a in b.get('actions', []) if a['who'] == speaker and a.get('target') in others]
    if tg: return tg[0]
    return min(others, key=lambda c: math.hypot(state['chars'][c]['pos'][0] - state['chars'][speaker]['pos'][0], state['chars'][c]['pos'][1] - state['chars'][speaker]['pos'][1]))
