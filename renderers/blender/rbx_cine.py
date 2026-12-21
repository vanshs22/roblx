"""Cinematography planner + camera evaluator (pure python). Understands the story (beats, lines, key action events) and the baked world (where everyone is, each frame).

plan(perf, film, layout)      -> shots [dict(id, t0, t1, f0, f1, type, purpose, subjects, rig, move, beat, scene, transition)]
camera_at(shot, film, i)      -> dict(pos, target, lens, dof, roll)   (evaluated per frame, so cameras follow the persistent world)
validate(shots, film, layout) -> problems  (cropping, empty space, caption collisions, screen direction, 180-degree rule, repeats, variety, lens, shot length)

Rules encoded (docs/REFERENCE_CAMERA_AND_COMPOSITION.md + arjun988 camera-move-library: slow dolly = focus/dread, handheld = unease, crane = reveal scale):
  * one camera side per scene (180-degree rule); chase moves keep one screen direction
  * every cut is motivated by a line, an action event, a movement, or a reaction; nothing is a random zoom
  * a confrontation is covered: relationship wide -> speaker OTS/medium -> object insert -> reaction -> consequence
  * subjects sit in the upper two thirds; the bottom band is kept free of faces for captions
"""
import math
import rbx_actions as A
import rbx_cam

H0 = rbx_cam.H0
FOVV = lambda lens: 2 * math.atan(18. / lens)
TAN = lambda lens: math.tan(FOVV(lens) / 2)
HAF = lambda lens: math.atan(10.125 / lens)          # half horizontal fov (portrait 9:16 on a 36 mm long side)
SHOT_FRAC = dict(wide=.22, full=.5, medium=1.1, mcu=1.45, close=2.0, ecu=4.0)   # subject height / frame height
MIN_LEN, MAX_LEN = .8, 4.6
KEY_VERBS = {'snatch': 'insert', 'give': 'insert', 'catch': 'follow', 'throw': 'follow', 'place': 'insert', 'pull': 'action2', 'push': 'action2', 'punch': 'action2', 'fall': 'action2', 'react_hit': 'react', 'stumble': 'action2'}

NEED_W = dict(close=1.3, mcu=1.5, medium=1.75, full=2.3)   # metres of frame width that must fit (head+shoulders / chest / waist-up / body) at height scale 1 (portrait frames are narrow)
def dist_for(h, frac, lens, kind=None):
    d = h / (frac * 2 * TAN(lens))
    if kind in NEED_W: d = max(d, NEED_W[kind] * (h / H0) / (2 * math.tan(HAF(lens))))
    return d
def kind_of(frac): return 'close' if frac >= 1.9 else 'mcu' if frac >= 1.4 else 'medium' if frac >= 1.0 else 'full' if frac >= .45 else None

class World:
    def __init__(s, film, perf, layout):
        s.film, s.perf, s.lo = film, perf, layout; s.n = film['n']; s.fps = film['fps']; s.H = {c: perf['heights'][c] * H0 for c in film['chars']}
    def _raw(s, c, i):
        i = min(max(i, 0), s.n - 1)
        if c in s.film['chars']: p = s.film['chars'][c]['pos'][i]; return (p[0], p[1], p[2])
        if c in s.film['props']:
            P = s.film['props'][c]
            if P['mode'][i] == 'held': q = s.film['chars'][P['who'][i]]['pos'][i]; return (q[0], q[1], .95)
            p = P['pos'][i]; return (p[0], p[1], p[2])
        if c in s.lo['marks']: m_ = s.lo['marks'][c]; return (m_['x'], m_['y'], 0.)
        if isinstance(c, (list, tuple)): return tuple(c) + (0.,) * (3 - len(c))
        raise KeyError(c)
    def pos(s, c, i):
        if c in s.film['props']:   # cameras aim at a 13-frame average of the prop: holder/flight hand-offs would otherwise snap the aim point
            w = [s._raw(c, j) for j in range(i - 6, i + 7)]; return tuple(sum(x[d] for x in w) / len(w) for d in range(3))
        return s._raw(c, i)
    def yaw(s, c, i): return s.film['chars'][c]['yaw'][min(i, s.n - 1)]
    def head(s, c, i): p = s.pos(c, i); return (p[0], p[1], p[2] + s.H[c] * .86)
    def chest(s, c, i): p = s.pos(c, i); return (p[0], p[1], p[2] + s.H[c] * .62)
    def speed(s, c, i): return s.film['chars'][c]['speed'][min(i, s.n - 1)]
    def vel(s, c, i):
        a, b = s.pos(c, max(0, i - 3)), s.pos(c, min(s.n - 1, i + 3)); d = max(1, min(s.n - 1, i + 3) - max(0, i - 3)) / s.fps; return ((b[0] - a[0]) / d, (b[1] - a[1]) / d)

# ------------------------------------------------------------------ planning
def plan(perf, film, layout, seed=1):
    W = World(film, perf, layout); fps = film['fps']; shots = []; scene_side = {}
    prev_scene = None
    for bi, bt in enumerate(perf['beats']):
        sc = bt['scene']; first_of_scene = sc != prev_scene; prev_scene = sc; items = bt['items']; t0, t1 = bt['t0'], bt['t1']
        cast = _cast(items, perf, bt)
        side = scene_side.setdefault(sc, _scene_side(W, cast, int(t0 * fps)))
        cov = bt['camera'].get('coverage', '')
        ivs = _intervals(bt, items, perf, W, fps)
        beat_shots = _fill(ivs, bt, W, perf, layout, fps, side, cov, first_of_scene, bi == len(perf['beats']) - 1, shots)
        for s in beat_shots: s['beat'] = bt['id']; s['scene'] = sc; shots.append(s)
    shots = _inject_launch(shots, perf, W, fps)
    shots = _finish(shots, perf, fps, W)
    return shots

def _inject_launch(shots, perf, W, fps):
    """The launch is the film's pay-off: a low-angle follow of the rocket leaving the pad, then the wide that holds the three of them under it."""
    if not perf.get('launch'): return shots
    lt = perf['launch'][0]['t']; pid = perf['launch'][0]['prop']; cast = [c for c in W.film['chars']]; t1 = perf['duration']; keep = []
    for s in shots:
        if s['type'] in ('payoff_wide',) or (s['type'] == 'follow' and s['rig'].get('kind') == 'rise'): continue   # superseded by the dedicated launch coverage below
        if s['t1'] <= lt - .15: keep.append(s)
        elif s['t0'] < lt - .75: s = dict(s); s['t1'] = lt - .15; keep.append(s)
    keep.append(dict(type='follow', t0=lt - .15, t1=lt + 2.15, subjects=[pid] + cast[:1], rig=dict(kind='rise', subj=[pid], extra=cast, frac=.3, lens=22, z=1.4, side=1), move=dict(type='operator'), purpose='the rocket leaves the pad: low angle, tilt up with it', shake=.01, beat='b14', scene='s7_launch'))
    keep.append(dict(type='payoff_wide', t0=lt + 2.15, t1=t1, subjects=cast, rig=dict(kind='wide', center='cast', az=-90 + 14, dist=8.8, z=1.2, lens=22, look_z=3.2, look='sky', frac=None), move=dict(type='crane_up', amount=1.2), purpose='final image: the three of them under the launched rocket, on the field they started in', launch=True, beat='b14', scene='s7_launch'))
    return keep

def _cast(items, perf, bt):
    seen = []
    for k, it in items.items():
        if it['who'] not in seen: seen.append(it['who'])
        if it.get('target') in perf['heights'] and it['target'] not in seen: seen.append(it['target'])
    return seen

def _scene_side(W, cast, i):
    """+1: camera on the south side (lower Y) of the action, looking north. Chosen once per scene so screen direction never flips inside it."""
    return 1

def _intervals(bt, items, perf, W, fps):
    """Attention intervals inside a beat, priority: key action > speech > movement > object business > idle."""
    out = []
    for k, it in items.items():
        if it['text'] is not None: out.append(dict(kind='speech', t0=it['t0'], t1=it['t1'], who=it['who'], id=k, pr=2, emotion=_emotion_of(perf, k)))
        elif it['do'] in KEY_VERBS or (it['do'] == 'hold_up' and bt['camera'].get('coverage') == 'hero_object'):
            ev = it['events'].get('contact') or it['events'].get('release') or it['events'].get('attach') or it['events'].get('land') or (it['t0'] + .4)
            out.append(dict(kind='action', verb=it['do'] if it['do'] != 'hold_up' else 'give', t0=max(it['t0'] - .15, ev - .55), t1=min(it['t1'] + .35, ev + .75), ev=ev, who=it['who'], target=it['target'], id=k, pr=2.8 if it['do'] == 'react_hit' else 3))
            if it['do'] in ('snatch', 'catch', 'give', 'fall', 'throw'):
                wit = it['target'] if it.get('target') in perf['heights'] and it['target'] != it['who'] else None
                if it['do'] == 'catch': wit = it['who']
                if it['do'] == 'give': wit = it['target']; 
                if it['do'] == 'snatch': wit = it['target'] or wit
                if it['do'] in ('fall', 'throw'): wit = next((c for c in perf['heights'] if c != it['who'] and c.startswith('m')), None) or wit
                if wit: out.append(dict(kind='witness', t0=ev + (.45 if it['do'] == 'catch' else .6), t1=ev + (1.9 if it['do'] == 'catch' else 1.7), who=wit, id=k + '_wit', pr=2.4, emotion='shocked', payoff=it['do'] == 'catch'))
        elif it['do'] in ('walk_to', 'run_to', 'sprint_to') and it['t1'] - it['t0'] > (.9 if it['do'] != 'walk_to' else 2.2):   # repositioning steps and short walks are covered by the surrounding dialogue / master shots
            i0 = int((it['t0'] + .3) * fps); sp = W.speed(it['who'], min(W.n - 1, i0 + int(.5 * fps)))
            out.append(dict(kind='move', gait=it['do'], t0=it['t0'], t1=it['t1'], who=it['who'], id=k, pr=1, fast=it['do'] in ('run_to', 'sprint_to')))
    return sorted(out, key=lambda x: (x['t0'], -x['pr']))

def _emotion_of(perf, line_id):
    for s in perf['speech']:
        if s['id'] == line_id: return s['emotion']
    return 'neutral'

STRONG = {'angry', 'scared', 'sad', 'shocked', 'excited', 'determined', 'scream', 'cry', 'worried'}

def _fill(ivs, bt, W, perf, lo, fps, side, cov, first_scene, last_beat, prior):
    t0, t1 = bt['t0'], bt['t1']; segs = []
    # 1. resolve overlaps: build a timeline of the highest priority interval at each moment
    cuts = sorted({t0, t1} | {x for iv in ivs for x in (iv['t0'], iv['t1']) if t0 <= x <= t1}); tl = []
    for a, b in zip(cuts, cuts[1:]):
        if b - a < .05: continue
        m = (a + b) / 2; act = [iv for iv in ivs if iv['t0'] <= m <= iv['t1']]; top = max(act, key=lambda iv: (iv['pr'], iv['t0'])) if act else None
        if tl and ((top is None and tl[-1]['iv'] is None) or (top is not None and tl[-1]['iv'] is top)): tl[-1]['t1'] = b
        else: tl.append(dict(t0=a, t1=b, iv=top))
    # 2. merge too-short pieces into the previous piece
    merged = []
    for p in tl:
        if merged and p['t1'] - p['t0'] < MIN_LEN: merged[-1]['t1'] = p['t1']
        else: merged.append(p)
    if len(merged) > 1 and merged[0]['t1'] - merged[0]['t0'] < MIN_LEN: merged[1]['t0'] = merged[0]['t0']; merged.pop(0)
    cast = _cast(bt['items'], perf, bt); princ = [c for c in cast if c in W.film['chars']]
    n_lines = 0
    for pi, p in enumerate(merged):
        iv = p['iv']; a, b = p['t0'], p['t1']; ia = int(a * fps)
        if pi == 0 and (first_scene or cov in ('establish', 'ritual', 'payoff_wide')) and not prior and cov == 'establish':
            segs.append(_mk('establishing', a, min(b, a + 2.0), princ[:1] + [], dict(kind='wide', center='field', az=-90 + 10, frac=None, dist=17., z=6.0, lens=26, look_z=1.2, look='cast'), dict(type='crane_down', amount=1.1), 'show the festival and the hero carrying the rocket')); 
            if b - (a + 2.0) > MIN_LEN: p = dict(t0=a + 2.0, t1=b, iv=iv); a = p['t0']
            else: continue
        if iv and iv['kind'] == 'move' and not iv['fast'] and segs and segs[-1]['type'] == 'tracking' and segs[-1]['t1'] >= p['t0'] - .01 and iv['who'] in segs[-1]['subjects']: segs[-1]['t1'] = p['t1']; continue
        segs += _shots_for(p['t0'], p['t1'], iv, bt, W, perf, lo, fps, side, cov, princ, n_lines, last_beat, segs, pi == 0)
        if iv and iv['kind'] == 'speech': n_lines += 1
    return segs

def _mk(typ, t0, t1, subjects, rig, move, purpose, **k):
    return dict(type=typ, t0=t0, t1=t1, subjects=subjects, rig=rig, move=move, purpose=purpose, **k)

def _pair(W, a, b, i):
    pa, pb = W.pos(a, i), W.pos(b, i); return pa, pb

def _other(princ, who, iv=None):
    o = [c for c in princ if c != who]; return o[0] if o else None

def _shots_for(a, b, iv, bt, W, perf, lo, fps, side, cov, princ, n_lines, last_beat, prev, first_piece):
    """Concrete shots for one attention interval. Long intervals are split so no shot exceeds MAX_LEN, alternating angle/size."""
    out = []; ia = int((a + b) / 2 * fps); dur = b - a
    kind = iv['kind'] if iv else 'idle'
    def split(builder):
        n = max(1, int(math.ceil(dur / MAX_LEN))); w = dur / n
        for k in range(n): out.append(builder(a + k * w, a + (k + 1) * w, k, n))
    if kind == 'move':
        who = iv['who']; fast = iv['fast']; chaser = [c for c in princ if c != who and W.speed(c, ia) > (1.2 if fast else .35)]; heading = W.vel(who, ia)
        chaser = [c for c in sorted(chaser, key=lambda c: math.dist(W.pos(c, ia)[:2], W.pos(who, ia)[:2]))[:1] if math.dist(W.pos(c, ia)[:2], W.pos(who, ia)[:2]) < 2.2]; both = [who] + chaser
        if prev and prev[-1]['type'] == 'tracking' and prev[-1]['subjects'] == both and prev[-1]['t1'] > a - .01: pass
        if not fast and chaser:
            return [_mk('tracking', a, b, both, dict(kind='track', subj=both, mode='side', frac=SHOT_FRAC['wide'] * 2.2, lens=30, z=1.1, side=side), dict(type='track'), 'the three walk to the pad together')]
        def bld(x0, x1, k, n):
            lead = (k % 2 == 1) or (fast and n == 1 and who == princ[0] and False)
            if fast and chaser and k == 0: return _mk('tracking', x0, x1, both, dict(kind='track', subj=both, mode='side', frac=SHOT_FRAC['wide'] * 2.2, lens=35, z=1.1, side=side), dict(type='track'), f'follow the chase: {who} runs, pursuers close in', shake=.012)
            if fast: return _mk('tracking', x0, x1, [who], dict(kind='track', subj=[who], mode='lead', frac=SHOT_FRAC['full'] * 1.15, lens=32, z=.75, side=side), dict(type='track'), f'lead {who} head-on to show speed', shake=.016)
            return _mk('tracking', x0, x1, [who], dict(kind='track', subj=[who], mode='side', frac=SHOT_FRAC['full'] * .95, lens=35, z=1.0, side=side), dict(type='track'), f'follow {who} walking', shake=0.)
        split(bld); return out
    if kind == 'action':
        who, tgt, v, ev = iv['who'], iv.get('target'), iv['verb'], iv['ev']; ev_i = int(ev * fps); typ = KEY_VERBS[v]
        prop = next((p for p in W.film['props'] if perf['props_def'][p]), None)
        if typ == 'insert':
            subj = [who] + ([tgt] if tgt in W.film['chars'] else [])
            sub_t = [s for s in subj]; out.append(_mk('insert', a, b, sub_t, dict(kind='insert', subj=sub_t, frac=SHOT_FRAC['mcu'] * .75, lens=24 if len(subj) > 1 else 55, z=1.0, side=side, point='hands'), dict(type='push', amount=.12), f'{v}: show the hand contact and the object'))
            return out
        if typ == 'follow':
            pid = next(iter(perf['props_def'])); thrower, catcher = (who, _other(princ, who)) if v == 'throw' else (_other(princ, who) or who, who)
            catcher = next((c for c in princ if c not in (thrower,) and W.speed(c, ia) >= 0 and c != 'maya' or False), None) or catcher
            if v == 'throw': catcher = next((e['who'] for e in W.film['events'] if e.get('kind') == 'catch'), catcher); thrower = who
            else: thrower = next((e['who'] for e in W.film['events'] if e.get('kind') == 'throw'), thrower); catcher = who
            sh_ = _mk('follow', a, b, [pid, catcher], dict(kind='follow', subj=[pid], extra=[catcher], frac=SHOT_FRAC['wide'] * 1.2, lens=30, z=1.3, side=side), dict(type='operator'), f'{v}: follow the object through the air from the thrower to the catcher', shake=.01); sh_['pair'] = [thrower, catcher]; out.append(sh_); return out
        if typ == 'react':
            out.append(_mk('reaction', a, b, [who], dict(kind='single', subj=[who], frac=SHOT_FRAC['mcu'], lens=60, z=.9, side=side, ang=38), dict(type='push', amount=.1), f'{who} is hit: show the impact on the body')); return out
        subj = [c for c in (who, tgt) if c in W.film['chars']]
        out.append(_mk('action', a, b, subj, dict(kind='two', subj=subj, frac=SHOT_FRAC['medium'] * 1.0, lens=35, z=.9, side=side), dict(type='operator'), f'{v}: cover the physical action with both bodies in frame', shake=.014)); return out
    if kind == 'witness':
        pay = iv.get('payoff'); out.append(_mk('medium' if pay else 'reaction', a, b, [iv['who']], dict(kind='single', subj=[iv['who']], frac=SHOT_FRAC['medium' if pay else 'mcu'], lens=50 if pay else 60, z=.9, side=side, ang=22 if pay else -36), dict(type='push', amount=.1),
                       (f"payoff: {iv['who']} holds up the rescued object" if pay else f"consequence: {iv['who']} sees what just happened"))); return out
    if kind == 'speech':
        who = iv['who']; other = _other(princ, who); emo = iv['emotion']; strong = emo in STRONG; same_last = prev and prev[-1].get('subjects', [None])[0] == who
        if W.speed(who, ia) > 1.1 and dur > .8:
            return [_mk('tracking', a, b, [who], dict(kind='track', subj=[who], mode='lead' if W.speed(who, ia) > 1.9 else 'side', frac=SHOT_FRAC['full'] * 1.1, lens=34, z=.8, side=side), dict(type='track'), f'{who} speaks while moving: stay with the body', shake=.012)]
        want_close = emo in ('sad', 'scared', 'cry', 'scream', 'worried', 'shocked') or (emo in ('angry', 'determined') and (n_lines % 2 == 0))
        def bld(x0, x1, k, n):
            idx = n_lines + k
            if want_close and not (prev and prev[-1]['type'] == 'close'): return _mk('close', x0, x1, [who], dict(kind='single', subj=[who], frac=SHOT_FRAC['close'], lens=85, z=.95, side=side, ang=34), dict(type='push', amount=.1), f'{who} delivers a {emo} line: close-up for the performance')
            if other and idx % 3 == 0 and not same_last and cov not in ('ritual',): return _mk('ots', x0, x1, [who], dict(kind='ots', fg=other, subj=[who], frac=SHOT_FRAC['mcu'] * .95, lens=50, z=.95, side=side), dict(type='push', amount=.06), f'{who} speaks to {other}: over-the-shoulder keeps their relationship in frame')
            if strong and idx % 3 != 0: return _mk('close', x0, x1, [who], dict(kind='single', subj=[who], frac=SHOT_FRAC['close'], lens=85, z=.95, side=side, ang=34), dict(type='push', amount=.1), f'{who} delivers a {emo} line: close-up for the performance')
            if len(princ) >= 3 and idx % 4 == 2: return _mk('group', x0, x1, princ[:3], dict(kind='group', subj=princ[:3], frac=SHOT_FRAC['full'] * 1.25, lens=28, z=1.1, side=side), dict(type='drift', amount=.35), 'group shot keeps all three characters connected')
            return _mk('medium', x0, x1, [who], dict(kind='single', subj=[who], frac=SHOT_FRAC['medium'], lens=50, z=.9, side=side, ang=-34), dict(type='push', amount=.08), f'{who} speaks')
        split(bld)
        # reaction cut: at the tail of a long line, show the listener (when somebody is there and the line is emotional)
        if other and dur > 1.25 and emo in STRONG | {'excited', 'smirk', 'happy'} and out:
            last = out[-1]; cut = max(last['t0'] + .9, last['t1'] - .7)
            if last['t1'] - cut >= MIN_LEN:
                last['t1'] = cut; out.append(_mk('reaction', cut, b, [other], dict(kind='single', subj=[other], frac=SHOT_FRAC['mcu'], lens=60, z=.9, side=side, ang=36), dict(type='push', amount=.08), f'reaction of {other} to what was said'))
        return out
    # idle / relationship coverage
    if cov in ('establish',) and not prev and first_piece: kind_ = 'wide'
    subj = [c for c in princ if c in W.film['chars']][:3] or [next(iter(W.film['chars']))]
    if cov == 'payoff_wide' and last_beat:
        lt = perf['launch'][0]['t'] if perf.get('launch') else a + 1.0; pid = perf['launch'][0]['prop'] if perf.get('launch') else None
        if a < lt + .2 and b - a > 1.6:
            out.append(_mk('follow', a, lt + 1.6, [pid] + subj[:1] if pid else subj, dict(kind='rise', subj=[pid] if pid else subj, extra=subj, frac=.3, lens=24, z=1.4, side=side), dict(type='operator'), 'the rocket leaves the pad: low angle, tilt up with it', shake=.01))
            a = lt + 1.6
        if b - a > .7: out.append(_mk('payoff_wide', a, b, subj, dict(kind='wide', center='cast', az=-90 + 16, dist=13.5, z=2.2, lens=26, look_z=2.0, look='cast', frac=None), dict(type='crane_up', amount=1.6), 'final image: the three of them under the launched rocket on the field they started in', launch=True))
        return out
    def bld(x0, x1, k, n):
        if len(subj) >= 3: return _mk('group', x0, x1, subj, dict(kind='group', subj=subj, frac=SHOT_FRAC['full'] * 1.2, lens=28, z=1.1, side=side), dict(type='drift', amount=.3), 'relationship master: where everyone stands')
        if len(subj) == 2: return _mk('two', x0, x1, subj, dict(kind='two', subj=subj, frac=SHOT_FRAC['medium'] * .9, lens=35, z=1.0, side=side), dict(type='drift', amount=.25), 'relationship master: distance and posture between the two')
        return _mk('medium', x0, x1, subj, dict(kind='single', subj=subj, frac=SHOT_FRAC['medium'], lens=50, z=.9, side=side, ang=-30), dict(type='push', amount=.08), 'hold on the character')
    split(bld); return out

def _finish(shots, perf, fps, W):
    """Number shots, snap to frames, make contiguous, avoid exact repeats."""
    shots = [s for s in shots if s['t1'] - s['t0'] > .2]; shots.sort(key=lambda s: s['t0']); t_end = perf['duration']
    for k, s in enumerate(shots):
        if k + 1 < len(shots): s['t1'] = shots[k + 1]['t0']
    shots[-1]['t1'] = t_end
    for k, s in enumerate(shots):
        s['f0'] = int(round(s['t0'] * fps)); s['f1'] = int(round(s['t1'] * fps)) if k + 1 < len(shots) else int(math.ceil(t_end * fps)); s['id'] = f"sh{k:02d}_{s['type']}"
        s['transition'] = 'cut'
    # variation: if two consecutive shots share (type, subjects), change the second one's angle sign / lens a little (a new angle is a legitimate cut)
    for a, b in zip(shots, shots[1:]):
        if a['type'] == b['type'] and a['subjects'] == b['subjects'] and a['rig'].get('kind') == b['rig'].get('kind'):
            r = b['rig']
            if 'ang' in r: r['ang'] = -r['ang'] if abs(r['ang']) > 1 else 30
            else: r['lens'] = r.get('lens', 35) + 12
            b['varied'] = True
    shots[0]['transition_in'] = 'fade_in'; shots[-1]['transition'] = 'fade_out'; return shots

# ------------------------------------------------------------------ evaluation
def yaw_track(W, c, f0, f1, tau=.14):
    """Zero-phase low-pass of a character's facing over [f0-18, f1+18] (time constant tau s) plus a short look-ahead: the camera swings round with the face instead of being locked to one azimuth."""
    a = max(0, f0 - 18); b = min(W.n - 1, f1 + 18); y = [W.yaw(c, i) for i in range(a, b + 1)]; un = [y[0]]
    for v in y[1:]: un.append(un[-1] + ((v - un[-1] + 180) % 360 - 180))
    k = 1 - math.exp(-1. / (tau * W.fps)); fw = []; acc = un[0]
    for v in un: acc += k * (v - acc); fw.append(acc)
    out = []; acc = fw[-1]
    for v in reversed(fw): acc += k * (v - acc); out.append(acc)
    out.reverse(); look = int(.3 * W.fps); res = {}
    prev = None; lim = 85. / W.fps   # the camera may orbit a turning character at most 85 deg/s (about 4.5 m/s at close-up distance); faster turns are followed with a lag
    for i in range(a, b + 1):
        v = out[min(len(out) - 1, i - a + look)]
        if prev is not None: v = prev + max(-lim, min(lim, v - prev))
        res[i] = v; prev = v
    return res

def _centroid(W, subj, i, z=.62):
    pts = []
    for c in subj:
        if c in W.film['chars']: pts.append(W.chest(c, i) if z == .62 else (lambda p: (p[0], p[1], p[2] + W.H[c] * z))(W.pos(c, i)))
        else: pts.append(W.pos(c, i))
    n = len(pts); return [sum(p[k] for p in pts) / n for k in range(3)]

def _extent_h(W, subj, i, lens):
    """Horizontal footprint of the subjects perpendicular to the view: radius to fit."""
    pts = [W.pos(c, i) for c in subj]; cx = sum(p[0] for p in pts) / len(pts); cy = sum(p[1] for p in pts) / len(pts)
    return max([math.hypot(p[0] - cx, p[1] - cy) for p in pts] + [0.])

def camera_at(shot, W, i):
    """Raw (unsmoothed) camera for frame i: pos, target, lens."""
    R = shot['rig']; u = max(0., min(1., (i - shot['f0']) / max(1, shot['f1'] - shot['f0']))); ue = u * u * (3 - 2 * u); mv = shot['move']; k = R['kind']; side = R.get('side', 1); lens = R.get('lens', 40)
    amt = mv.get('amount', 0.)
    if k == 'wide':
        subj = shot['subjects']; c = _centroid(W, subj, i) if R.get('center') == 'cast' else [W.lo['marks']['pad']['x'] - 3.0, W.lo['marks']['pad']['y'] - 3.5, 1.] if R.get('center') == 'field' else [0, 0, 1]
        if R.get('center') == 'field': c = [2.0, 8.0, 1.]
        th = math.radians(R['az']); d = R['dist'] * (1 - .18 * ue * (mv['type'] in ('crane_down', 'dolly_in'))) ; z = R['z'] * (1 - .35 * ue if mv['type'] == 'crane_down' else 1 + (amt * .5 * ue if mv['type'] == 'crane_up' else 0))
        pos = [c[0] + d * math.cos(th), c[1] + d * math.sin(th), z]; tgt = [c[0], c[1] + 2, R['look_z'] if R['look'] == 'cast' else R['look_z'] + (2.2 * ue if mv['type'] == 'crane_up' else 0)]
        if R['look'] == 'cast' and subj: q = _centroid(W, subj, i); tgt = [q[0] * .6 + c[0] * .4, q[1] * .6 + c[1] * .4, 1.1]
        return dict(pos=pos, target=tgt, lens=lens)
    subj = R['subj']; h = max(W.H.get(c, H0) for c in subj if c in W.H) if any(c in W.H for c in subj) else H0
    if k == 'single':
        c = subj[0]; p = W.pos(c, i)
        if '_ytrack' not in shot: shot['_ytrack'] = yaw_track(W, c, shot['f0'], shot['f1'])   # the camera azimuth follows the (smoothed) facing: a face stays visible through a turn
        yaw = shot['_ytrack'].get(min(max(i, min(shot['_ytrack'])), max(shot['_ytrack'])), 0.); frac = R['frac']; d = dist_for(h, frac, lens, kind_of(frac)) * (1 - amt * ue * (mv['type'] == 'push')); d = max(d, .9)
        if '_ang' not in shot:   # choose the camera azimuth (relative to the character's facing) that no other body or trunk occludes; prefer the planned one
            best = None; base = R['ang'] * side * (1 if side > 0 else -1)
            for off in (0, 15, -15, 30, -30, 45, -45, 60, -60):
                a_ = max(-58., min(58., base + off)); fc = math.radians(yaw + a_); cand = []
                for fi in [shot['f0'], shot['f0'] + 3, shot['f0'] + 6] + [shot['f0'] + int(k * (shot['f1'] - shot['f0'] - 1)) for k in (.25, .5, .75, 1.)]:
                    fi = min(max(fi, 0), W.n - 1); pp = W.pos(c, fi); fh = h / frac; fc = math.radians(shot['_ytrack'].get(fi, yaw) + a_); tz_ = pp[2] + h * .84 - .12 * fh if frac > 1.2 else pp[2] + h * .5
                    cam_ = dict(pos=push_out([pp[0] - math.sin(fc) * d, pp[1] + math.cos(fc) * d, tz_ + .03 * h], W.lo), target=[pp[0], pp[1], tz_], lens=lens); co, cc = char_occlusion(cam_, c, W, fi)
                    ov, cv = occlusion(cam_, W.head(c, fi), W.lo); yy_ = math.radians(W.yaw(c, fi)); vx_, vy_ = cam_['pos'][0] - pp[0], cam_['pos'][1] - pp[1]; nn_ = math.hypot(vx_, vy_) or 1.
                    face_ = math.degrees(math.acos(max(-1., min(1., (-math.sin(yy_) * vx_ + math.cos(yy_) * vy_) / nn_)))); cand.append(co * 3 + min(cc, 1.) * 1.5 + ov * 2 + cv * 3 + max(0., face_ - 45) * .06)
                sc_ = max(cand) + abs(off) * .004
                if best is None or sc_ < best[0]: best = (sc_, a_)
            shot['_ang'] = best[1]
        face = math.radians(yaw + shot['_ang']); fx, fy = -math.sin(face), math.cos(face)
        # camera sits on the scene side of the character's facing direction
        fh = h / frac; head_z = p[2] + h * .84; tz = head_z - .12 * fh if frac > 1.2 else p[2] + h * .5; pos = [p[0] + fx * d, p[1] + fy * d, tz + .03 * h + (0. if frac > 1.2 else h * .35) + R.get('dz', 0.) * h]   # dz: low (<0) / high (>0) camera, the target stays on the face
        return dict(pos=pos, target=[p[0], p[1], tz], lens=lens)
    if k == 'ots':
        a = W.pos(R['fg'], i); b = W.pos(subj[0], i); dx, dy = b[0] - a[0], b[1] - a[1]; L = math.hypot(dx, dy) or 1.; ux, uy = dx / L, dy / L; nx, ny = -uy, ux
        if ny > 0: nx, ny = -nx, -ny   # scene side: camera toward -Y
        hh = W.H.get(subj[0], H0); back = 1.75 - amt * ue * .0; pos = [a[0] - ux * back + nx * .55, a[1] - uy * back + ny * .55, a[2] + hh * .9]
        tgt = [b[0] - nx * .12, b[1] - ny * .12, b[2] + hh * .72]; return dict(pos=pos, target=tgt, lens=lens)
    if k in ('two', 'group', 'action'):
        pts = [W.pos(c, i) for c in subj]; cx = sum(p[0] for p in pts) / len(pts); cy = sum(p[1] for p in pts) / len(pts)
        if len(pts) >= 2:
            a, b = pts[0], pts[-1]; dx, dy = b[0] - a[0], b[1] - a[1]; L = math.hypot(dx, dy) or 1.; nx, ny = -dy / L, dx / L
            if ny > 0: nx, ny = -nx, -ny
        else: nx, ny = 0., -1.
        spread = max([math.hypot(p[0] - cx, p[1] - cy) for p in pts] + [.35]); wneed = (2 * spread * 1.0 + 1.1) / 2
        d = max(wneed / math.tan(HAF(lens)), dist_for(h, R['frac'], lens)) * (1 - .12 * amt * ue * (mv['type'] == 'push'))
        if len(pts) >= 2 and '_az' not in shot:   # pick the azimuth where nobody's head hides another's: sample the shot, score head-box overlaps, prefer small departures from the scene side
            base = math.atan2(ny, nx); best = None
            for off in (0, 25, -25, 50, -50, 75, -75, 100, -100, 130, -130, 160, 180):
                az_ = base + math.radians(off); score = abs(off) * .01
                for fi in (shot['f0'] + 2, (shot['f0'] + shot['f1']) // 2, shot['f1'] - 2):
                    fi = min(max(fi, 0), W.n - 1); P_ = [W.pos(c_, fi) for c_ in subj]; cx_ = sum(p_[0] for p_ in P_) / len(P_); cy_ = sum(p_[1] for p_ in P_) / len(P_); cam_ = dict(pos=[cx_ + d * math.cos(az_), cy_ + d * math.sin(az_), h * R['z'] * .9], target=[cx_, cy_, h * .55], lens=lens)
                    qs = [project(cam_, W.head(c_, fi)) for c_ in subj]
                    if any(q is None for q in qs): score += 9; continue
                    for c_ in subj:
                        ov_, cv_ = occlusion(cam_, W.head(c_, fi), W.lo); score += ov_ * 3 + cv_ * 6
                        if crown_hit(cam_['pos'], W.head(c_, fi), W.lo): score += 6
                    ds = [math.dist(cam_['pos'][:2], W.pos(c_, fi)[:2]) for c_ in subj]
                    if min(ds) < 2.3: score += 6
                    if max(ds) / max(.5, min(ds)) > 1.7: score += 3
                    for a_ in range(len(subj)):
                        if qs[a_][0] < .03 or qs[a_][0] > .97: score += 3
                        for b_ in range(len(subj)):
                            if a_ != b_ and ds[a_] < ds[b_] - .2 and abs(qs[a_][0] - qs[b_][0]) < .13 * (6. / max(2., ds[b_])) * 2.0: score += 4   # a nearer body overlaps a farther one
                if best is None or score < best[0]: best = (score, az_)
            shot['_az'] = best[1]
        az = shot.get('_az', math.atan2(ny, nx)) + math.radians(14 * (ue - .5) * (mv['type'] == 'drift') * amt * 3)
        pos = [cx + d * math.cos(az), cy + d * math.sin(az), h * R['z'] * .9 + (.25 if len(pts) > 2 else 0)]; return dict(pos=pos, target=[cx, cy, h * .55], lens=lens)
    if k == 'track':
        c = subj[0]; p = _centroid(W, subj, i, .5)
        if '_dir' not in shot:   # lock the travel direction for the whole shot: stable framing, no swing when the runner stops
            best = max(range(shot['f0'], min(W.n, shot['f1'])), key=lambda j: math.hypot(*W.vel(c, j))); v0 = W.vel(c, best); sp0 = math.hypot(*v0) or 1.
            shot['_dir'] = (v0[0] / sp0, v0[1] / sp0) if sp0 > .3 else (-math.sin(math.radians(W.yaw(c, best))), math.cos(math.radians(W.yaw(c, best))))
        ux, uy = shot['_dir']; sp = 1.
        nx, ny = -uy, ux
        if ny > 0: nx, ny = -nx, -ny
        if '_tside' not in shot:   # keep the planned scene side unless another body or trunk blocks it in the middle of the shot
            sc_ = {}
            for sg in (1, -1):
                v = []
                for fi in (shot['f0'] + 3, (shot['f0'] + shot['f1']) // 2, shot['f1'] - 3):
                    fi = min(max(fi, 0), W.n - 1); pp = _centroid(W, subj, fi, .5); dd = max(dist_for(h, R['frac'], lens, 'full'), 3.0)
                    cam_ = dict(pos=[pp[0] + nx * sg * dd, pp[1] + ny * sg * dd, h * R['z']], target=[pp[0] + ux * .7, pp[1] + uy * .7, h * .55], lens=lens); co, cc = char_occlusion(cam_, c, W, fi); ov, cv = occlusion(cam_, W.head(c, fi), W.lo); v.append(co * 3 + cc * 4 + ov * 2 + cv * 3)
                sc_[sg] = max(v) + (0 if sg == 1 else .05)
            beat_side = W.__dict__.setdefault('_tside_beat', {})   # one camera side per beat of tracking shots: the screen direction of a chase must not flip
            if shot.get('beat') in beat_side and sc_[beat_side[shot['beat']]] < 1.6: shot['_tside'] = beat_side[shot['beat']]
            else: shot['_tside'] = 1 if sc_[1] <= sc_[-1] else -1; beat_side.setdefault(shot.get('beat'), shot['_tside'])
        nx, ny = nx * shot['_tside'], ny * shot['_tside']
        ext = _extent_h(W, subj, i, lens) if len(subj) > 1 else 0.; d = max(dist_for(h, R['frac'], lens, 'full'), (ext + .9) / math.tan(HAF(lens)) if len(subj) > 1 else 0)
        if R['mode'] == 'lead': pos = [p[0] + ux * d * .95 + nx * d * .35, p[1] + uy * d * .95 + ny * d * .35, h * R['z']]
        else: pos = [p[0] + nx * d - ux * .2, p[1] + ny * d - uy * .2, h * R['z'] + .1]
        lead = .7 if R['mode'] == 'side' else 0.; return dict(pos=pos, target=[p[0] + ux * lead, p[1] + uy * lead, h * .55], lens=lens)
    if k == 'rise':
        pr = subj[0]; q = W.pos(pr, i); ex = [W.pos(c, i) for c in R.get('extra', [])]; cx = sum(p[0] for p in ex) / max(1, len(ex)) if ex else q[0]; cy = sum(p[1] for p in ex) / max(1, len(ex)) if ex else q[1]
        pos = [cx - 2.0, cy - 5.2, .55]; return dict(pos=pos, target=[q[0] * .7 + cx * .3, q[1] * .7 + cy * .3, max(1.0, q[2] * .85 + .3)], lens=lens)
    if k == 'follow':
        pr = subj[0]; q = W.pos(pr, i); ex = [W.pos(c, i) for c in R.get('extra', [])]; a = shot.setdefault('_flight', None)
        if a is None:   # flight line thrower -> catcher, locked for the shot; the camera stands behind and beside the thrower so both are stacked in depth (large in a portrait frame)
            t_ = shot['subjects'][1] if len(shot['subjects']) > 1 else None; th = [c for c in W.film['chars'] if c != t_ and c in shot.get('pair', [])]
            thrower = next((c for c in shot.get('pair', []) if c != R.get('extra', [None])[0]), None) or next(iter(W.film['chars'])); catcher = R['extra'][0]
            p0, p1 = W.pos(thrower, shot['f0']), W.pos(catcher, (shot['f0'] + shot['f1']) // 2); dx, dy = p0[0] - p1[0], p0[1] - p1[1]; L_ = math.hypot(dx, dy) or 1.; shot['_flight'] = (dx / L_, dy / L_, p0[0], p0[1], p1[0], p1[1])
        ux, uy, x0, y0, x1, y1 = shot['_flight']; nx, ny = -uy, ux
        if ny > 0: nx, ny = -nx, -ny
        cp = W.pos(R['extra'][0], i); thr = W.pos(shot['pair'][0], i); span = max(math.dist(q[:2], cp[:2]), math.dist(q[:2], thr[:2]), math.dist(thr[:2], cp[:2]))
        mx, my = (q[0] + cp[0] + thr[0]) / 3, (q[1] + cp[1] + thr[1]) / 3; d = max(4.8, (span / 2 + 1.4) / math.tan(HAF(lens))); az = math.atan2(ny, nx) + .5
        pos = [mx + d * .55 * math.cos(az) + ux * 1.0, my + d * .55 * math.sin(az) + uy * 1.0, 1.3]; return dict(pos=pos, target=[mx, my, max(1.0, q[2] * .5 + .55)], lens=lens)
    if k == 'insert' and len(subj) == 1:
        c = subj[0]; p = W.pos(c, i)
        if '_ytrack' not in shot: shot['_ytrack'] = yaw_track(W, c, shot['f0'], shot['f1'])
        d = max(2.1, 1.25 / (2 * math.tan(HAF(lens)))); face = math.radians(shot['_ytrack'].get(min(max(i, min(shot['_ytrack'])), max(shot['_ytrack'])), 0.) + 26); fx, fy = -math.sin(face), math.cos(face)
        return dict(pos=[p[0] + fx * d, p[1] + fy * d, h * .92], target=[p[0], p[1], p[2] + h * .62], lens=lens)
    if k == 'insert':
        pts = [W.pos(c, i) for c in subj]; cx = sum(p[0] for p in pts) / len(pts); cy = sum(p[1] for p in pts) / len(pts); a, b = pts[0], pts[-1]
        if len(pts) >= 2: dx, dy = b[0] - a[0], b[1] - a[1]; L = math.hypot(dx, dy) or 1.; nx, ny = -dy / L, dx / L
        else: nx, ny = 0., -1.
        if ny > 0: nx, ny = -nx, -ny
        spread = max([math.hypot(p[0] - cx, p[1] - cy) for p in pts] + [.2]); d = max(2.4, (spread * 2 + 1.1) / 2 / math.tan(HAF(lens))) * (1 - amt * ue * .5)
        pos = [cx + nx * d + .25, cy + ny * d, h * .78]; return dict(pos=pos, target=[cx, cy, h * .66], lens=lens)
    raise KeyError(k)

class Operator:
    """Camera operator: position and aim follow the ideal camera through critically damped springs (a little lag on tracking, none on static shots)."""
    def __init__(s, c0, omega_p, omega_t): s.p = list(c0['pos']); s.t = list(c0['target']); s.vp = [0.] * 3; s.vt = [0.] * 3; s.wp, s.wt = omega_p, omega_t
    def step(s, c, dt):
        out = dict(pos=[0] * 3, target=[0] * 3, lens=c['lens'])
        for X, V, T, w in ((s.p, s.vp, c['pos'], s.wp), (s.t, s.vt, c['target'], s.wt)):
            for j in range(3):
                n = 4; h = dt / n
                for _ in range(n): a = w * w * (T[j] - X[j]) - 2 * w * V[j]; V[j] += a * h; X[j] += V[j] * h
        out['pos'] = list(s.p); out['target'] = list(s.t); return out

def evaluate_shot(shot, W, events=()):
    """All frames of a shot -> list of camera dicts (with operator lag, handheld shake and impact bumps)."""
    out = []; first = camera_at(shot, W, shot['f0']); subj0 = next((c for c in shot['subjects'] if c in W.film['chars']), None); tracking = shot['rig']['kind'] in ('track', 'follow') or shot['move']['type'] == 'operator'
    op = Operator(first, 14. if tracking else 40., 6.5 if tracking else 30.); dt = 1. / W.fps; sh = shot.get('shake', 0.)
    for i in range(shot['f0'], shot['f1']):
        c = op.step(camera_at(shot, W, i), dt); t = i * dt
        if sh: c['pos'] = [c['pos'][0] + sh * math.sin(t * 9.1 + 1.3), c['pos'][1] + sh * math.sin(t * 7.3), c['pos'][2] + sh * math.sin(t * 11.7 + .4)]; roll = sh * 40 * math.sin(t * 5.3)
        else: roll = 0.
        for e in events:
            if e.get('kind') in ('impact', 'thud') and 0 <= t - e['t'] < .22: k = (1 - (t - e['t']) / .22); c['pos'][2] += .05 * k * math.sin((t - e['t']) * 60)
        roll += shot.get('dutch', 0.); pk = shot.get('punch')
        if pk is not None and 0 <= i - pk < 4: c['lens'] = c['lens'] * (1 + .10 * (1 - (i - pk) / 4.))   # 3-4 frame punch-in on impact
        c['roll'] = roll; c['dof'] = math.dist(c['pos'], W.head(subj0, min(i, W.n - 1))) if subj0 and shot['type'] not in ('establishing', 'payoff_wide', 'follow') else math.dist(c['pos'], c['target']); out.append(c)
    return out

BLOCK = dict(tree=.7, bush=.9, rock=.9, table=1.3, canopy=1.9, banner_arch=1.0, scoreboard=1.0, pond=0., car=2.0, bench=1.5, lamp=1.0, flag_pole=.9, sign=.9, bin=1.4, flower_bed=.5, hose_reel=.5, cooler=1.2, bike_rack=1.0, picnic=0.)
CHAR_BLOCK = dict(tree=.45, bush=.7, rock=.7, table=1.1, canopy=1.4, scoreboard=.9, car=1.8, bench=.75, lamp=.25, flag_pole=.2, sign=.3, bin=.42, flower_bed=.0, hose_reel=.4, cooler=.35, bike_rack=.5)   # what a walking body collides with (cameras need more room: BLOCK)
THIN = {'lamp': .09, 'flag_pole': .06, 'sign': .05, 'tree': .25}   # radii that can occlude a subject on the line of sight
def push_out(pos, lo, zmax=3.2):
    """Camera collision against set dressing (trunks, tables, canopies, arch posts): slide the camera radially out of any blocker it sits inside."""
    p = list(pos)
    for d in lo.get('dressing', []):   # leafy canopies: a camera inside the foliage sees only green
        if d['kind'] == 'tree':
            sc = d.get('scale', 1.); rad = 2.5 * sc; dd = math.hypot(p[0] - d['x'], p[1] - d['y'])
            if dd < rad and .5 < p[2] < 6.2 * sc: k = rad / (dd or .01); p[0] = d['x'] + (p[0] - d['x'] or 1.) * k; p[1] = d['y'] + (p[1] - d['y']) * k
    if p[2] > zmax: return p
    for _ in range(3):
        moved = False
        for d in lo.get('dressing', []):
            r = BLOCK.get(d['kind'], 0.) * (1.0 if d['kind'] not in ('tree', 'bush') else d.get('scale', 1.) ** .5)
            if r <= 0: continue
            dx, dy = p[0] - d['x'], p[1] - d['y']; dd = math.hypot(dx, dy)
            if dd < r + .15: k = (r + .15) / (dd or .01); p[0] = d['x'] + (dx if dd else 1.) * k; p[1] = d['y'] + (dy if dd else 0.) * k; moved = True
        if not moved: break
    return p

def crown_hit(a, b, lo, ignore_end=.0):
    """True if the camera point a is inside a tree crown, or the segment a->b passes through one (crowns modelled as spheres: centre z = 3.4*scale, radius 2.1*scale)."""
    for d in lo.get('dressing', []):
        if d['kind'] != 'tree': continue
        sc_ = d.get('scale', 1.); cx, cy, cz, r = d['x'], d['y'], 3.4 * sc_, 2.1 * sc_
        abx, aby, abz = b[0] - a[0], b[1] - a[1], b[2] - a[2]; L2 = abx * abx + aby * aby + abz * abz or 1.; t = max(0., min(1., ((cx - a[0]) * abx + (cy - a[1]) * aby + (cz - a[2]) * abz) / L2))
        if t > .9: continue
        if math.dist((a[0] + t * abx, a[1] + t * aby, a[2] + t * abz), (cx, cy, cz)) < r: return True
    return False

def occlusion(cam, subj_pts, lo, lens=None):
    """Screen-space occlusion of the subject by set dressing that is CLOSER to the camera than the subject:
    returns (head_overlap, foliage_cover). head_overlap = largest horizontal overlap (0..1 of the head width) of a trunk / pole / sign / crown with the subject's head box;
    foliage_cover = fraction of the frame covered by tree crowns (sampled)."""
    c3 = dict(pos=cam['pos'], target=cam['target'], lens=cam['lens']); pos = cam['pos']; hp = subj_pts; qh = rbx_cam.project(c3, hp)
    if not qh: return 1., 0.
    dsub = math.dist(pos[:2], hp[:2]); tanh = math.tan(HAF(cam['lens'])); head_w = .26 / (max(.5, dsub) * 2 * tanh); worst = 0.; cover = 0.
    for d in lo.get('dressing', []):
        k = d['kind']; sc_ = d.get('scale', 1.)
        if k not in ('tree', 'lamp', 'flag_pole', 'sign', 'bush', 'canopy', 'scoreboard'): continue
        dist = math.dist(pos[:2], (d['x'], d['y']))
        if dist > dsub - .35 or dist < .05: continue
        if k == 'tree':
            q = rbx_cam.project(c3, (d['x'], d['y'], 1.4 * sc_)); 
            if q:
                wfrac = (2 * .32 * sc_) / (dist * 2 * tanh); ov = max(0., min(qh[0] + head_w / 2, q[0] + wfrac / 2) - max(qh[0] - head_w / 2, q[0] - wfrac / 2)) / head_w
                if 0 < q[1] < 1.3 or True: worst = max(worst, ov)
            qc = rbx_cam.project(c3, (d['x'], d['y'], 3.4 * sc_))
            if qc:
                r = 2.1 * sc_; rv = r / (dist * 2 * math.tan(FOVV(cam['lens']) / 2)); rh = rv * 16 / 9; n_in = 0; n = 0
                for gy in range(-4, 5):
                    for gx in range(-4, 5):
                        if gx * gx + gy * gy > 16: continue
                        x_, y_ = qc[0] + gx / 4 * rh, qc[1] + gy / 4 * rv; n += 1; n_in += (0 <= x_ <= 1 and 0 <= y_ <= 1)
                area = math.pi * rh * rv; cover += area * (n_in / max(1, n))
                ov = max(0., min(qh[0] + head_w / 2, qc[0] + rh) - max(qh[0] - head_w / 2, qc[0] - rh)) / head_w
                if ov > 0 and abs(qh[1] - qc[1]) < rv * 1.05: worst = max(worst, ov)
        elif k in ('lamp', 'flag_pole', 'sign'):
            q = rbx_cam.project(c3, (d['x'], d['y'], 1.5))
            if q: wfrac = (2 * (.1 if k == 'lamp' else .06 if k == 'flag_pole' else .5)) / (dist * 2 * tanh); worst = max(worst, max(0., min(qh[0] + head_w / 2, q[0] + wfrac / 2) - max(qh[0] - head_w / 2, q[0] - wfrac / 2)) / head_w)
        elif k in ('canopy', 'scoreboard'):
            q = rbx_cam.project(c3, (d['x'], d['y'], 1.5))
            if q and cam['pos'][2] < 2.2: wfrac = 3.6 / (dist * 2 * tanh); worst = max(worst, max(0., min(qh[0] + head_w / 2, q[0] + wfrac / 2) - max(qh[0] - head_w / 2, q[0] - wfrac / 2)) / head_w if dist < dsub else 0.)
    return worst, cover

def char_occlusion(cam, subj, W, i):
    """Largest share of the subject's head width hidden by another character's body that stands closer to the camera (screen-space column test), and the share of the frame such a body covers."""
    c3 = dict(pos=cam['pos'], target=cam['target'], lens=cam['lens']); hp = W.head(subj, i); qh = project(c3, hp)
    if not qh: return 1., 1.
    dsub = math.dist(cam['pos'][:2], hp[:2]); tanh = math.tan(HAF(cam['lens'])); head_w = .26 / (max(.5, dsub) * 2 * tanh); worst = 0.; cover = 0.
    for c in W.film['chars']:
        if c == subj: continue
        p = W.pos(c, i); dist = math.dist(cam['pos'][:2], p[:2])
        if dist > dsub - .15: continue
        q = project(c3, (p[0], p[1], p[2] + W.H[c] * .55))
        if not q: continue
        wfrac = (2 * .3) / (dist * 2 * tanh); ov = max(0., min(qh[0] + head_w / 2, q[0] + wfrac / 2) - max(qh[0] - head_w / 2, q[0] - wfrac / 2)) / head_w
        top = project(c3, (p[0], p[1], p[2] + W.H[c])); bot = project(c3, (p[0], p[1], p[2]))
        if top and bot and ov > 0 and (top[1] > qh[1] - .15 or abs(top[1] - qh[1]) < .4): worst = max(worst, ov)
        cover = max(cover, min(1., wfrac) * min(1., abs((top[1] if top else 1) - (bot[1] if bot else 0))))
    return worst, cover

def _blocked(cam_pos, p, lo):
    """True when a thin blocker (pole, trunk, sign) stands on the segment camera -> p (within 0.4 m of the subject excluded)."""
    for d in lo.get('dressing', []):
        r = THIN.get(d['kind'])
        if not r: continue
        ax, ay, bx, by = cam_pos[0], cam_pos[1], p[0], p[1]; dx, dy = bx - ax, by - ay; L2 = dx * dx + dy * dy or 1.; t = max(0., min(1., ((d['x'] - ax) * dx + (d['y'] - ay) * dy) / L2))
        if t > .93 or t < .02: continue
        if math.hypot(d['x'] - (ax + t * dx), d['y'] - (ay + t * dy)) < r * (d.get('scale', 1.) if d['kind'] == 'tree' else 1.) + .12 and cam_pos[2] < 4.5: return True
    return False

def clear_shift(shot, W, cams):
    """Pick one lateral camera shift for the whole shot so no pole or trunk stands between the camera and the first subject (constant per shot: no wobble)."""
    subj = next((c for c in shot['subjects'] if c in W.film['chars']), None)
    if subj is None: return 0.
    fr = list(range(shot['f0'], min(W.n, shot['f1']), 3))
    wide = shot['type'] in ('establishing', 'payoff_wide', 'follow')
    def bad(sh):
        for i in fr:
            c = cams[i]; f = (c['target'][0] - c['pos'][0], c['target'][1] - c['pos'][1]); n = math.hypot(*f) or 1.; rx, ry = f[1] / n, -f[0] / n; pos = [c['pos'][0] + rx * sh, c['pos'][1] + ry * sh, c['pos'][2]]
            if crown_hit(pos, W.head(subj, i), W.lo): return True
            cm = dict(c, pos=pos)
            if shot['type'] in ('close', 'medium', 'reaction') and len(shot['subjects']) == 1:   # clearing the view must not turn the camera away from the face
                yy = math.radians(W.yaw(subj, i)); hp_ = W.pos(subj, i); vx, vy = pos[0] - hp_[0], pos[1] - hp_[1]; nn_ = math.hypot(vx, vy) or 1.
                if math.degrees(math.acos(max(-1., min(1., (-math.sin(yy) * vx + math.cos(yy) * vy) / nn_)))) > 75: return True
            for who in [x for x in shot['subjects'] if x in W.film['chars']]:   # a shift must not push anybody the shot is about out of frame
                q = project(cm, W.head(who, i))
                if not q or not (-.0 < q[0] < 1. and .02 < q[1] < 1.): return True
            ov, cov = occlusion(dict(c, pos=pos), W.head(subj, i), W.lo)
            if ov > (.5 if wide else .12) or cov > (.12 if wide else .08): return True
            if not wide and shot['type'] in ('close', 'medium', 'reaction', 'ots', 'insert'):
                co, cc = char_occlusion(dict(c, pos=pos), subj, W, i)
                if co > .15 or cc > .22: return True
        return False
    for sh in (0., .5, -.5, 1., -1., 1.6, -1.6, 2.4, -2.4, 3.5, -3.5, 5., -5., 7., -7.):
        if not bad(sh): return sh
    shot['occluded'] = True; return 0.

def evaluate_all(shots, W, events=()):
    cams = [None] * W.n
    for s in shots:
        for k, c in zip(range(s['f0'], s['f1']), evaluate_shot(s, W, events)):
            if k < W.n: c['pos'] = push_out(c['pos'], W.lo); cams[k] = c
    def smooth(s, half):
        idx = [i for i in range(s['f0'], min(W.n, s['f1']))]
        if len(idx) < 5: return
        for key in ('pos', 'target'):
            arr = [list(cams[i][key]) for i in idx]; out = []
            for k in range(len(idx)):
                lo_, hi_ = max(0, k - half), min(len(idx), k + half + 1); w = [1. - abs(j - k) / (half + 1.) for j in range(lo_, hi_)]; sw = sum(w)
                out.append([sum(arr[j][d] * wj for j, wj in zip(range(lo_, hi_), w)) / sw for d in range(3)])
            for k, i in enumerate(idx): cams[i][key] = out[k]
    for s in shots:   # collision pushes are not continuous: low-pass each shot (edges kept), re-collide, low-pass lightly: the operator never snaps and never ends inside a blocker
        smooth(s, 4)
        for i in range(s['f0'], min(W.n, s['f1'])): cams[i]['pos'] = push_out(cams[i]['pos'], W.lo)
        smooth(s, 2)
        for i in range(s['f0'], min(W.n, s['f1'])): cams[i]['pos'] = push_out(cams[i]['pos'], W.lo)
    for s in shots:
        sh = clear_shift(s, W, cams)
        if sh:
            for i in range(s['f0'], min(W.n, s['f1'])):
                c = cams[i]; f = (c['target'][0] - c['pos'][0], c['target'][1] - c['pos'][1]); n = math.hypot(*f) or 1.; c['pos'] = push_out([c['pos'][0] + f[1] / n * sh, c['pos'][1] - f[0] / n * sh, c['pos'][2]], W.lo)
            s['clear_shift'] = sh
            smooth(s, 3)
            for i in range(s['f0'], min(W.n, s['f1'])): cams[i]['pos'] = push_out(cams[i]['pos'], W.lo)
            smooth(s, 2)
    def body_avoid(s):
        for i in range(s['f0'], min(W.n, s['f1'])):
            c = cams[i]
            for who in W.film['chars']:
                p = W.pos(who, i); dx, dy = c['pos'][0] - p[0], c['pos'][1] - p[1]; d = math.hypot(dx, dy)
                lim = max(2.0, c['lens'] / 36.)   # a long lens turns a passing body into a frame-filling wipe from further away
                if d < lim and c['pos'][2] < p[2] + W.H[who] + .3:
                    k = (lim - d) / max(d, .05); c['pos'] = [c['pos'][0] + dx * k, c['pos'][1] + dy * k, c['pos'][2]]   # a body passing the lens pushes the camera aside
    def collide(s):
        for i in range(s['f0'], min(W.n, s['f1'])): cams[i]['pos'] = push_out(cams[i]['pos'], W.lo)
    for s in shots: body_avoid(s); collide(s); smooth(s, 3); body_avoid(s); collide(s); smooth(s, 4); collide(s); smooth(s, 3)   # last word: wide zero-phase filters remove any remaining one-frame snaps
    return cams

# ------------------------------------------------------------------ validation
def project(cam, p):
    return rbx_cam.project(dict(pos=cam['pos'], target=cam['target'], lens=cam['lens']), p)

def validate(shots, W, cams, layout=None):
    bad = []; fps = W.fps
    for s in shots:
        L = (s['f1'] - s['f0']) / fps
        if L < .4: bad.append(f"{s['id']}: shot shorter than 0.4 s ({L:.2f})")
        if L > 5.2: bad.append(f"{s['id']}: shot longer than 5.2 s ({L:.2f}) without a change")
        if not s.get('purpose'): bad.append(f"{s['id']}: no purpose")
        if not (18 <= s['rig'].get('lens', 35) <= 135): bad.append(f"{s['id']}: lens {s['rig'].get('lens')}")
        if s['f0'] >= W.n: continue
        for i in (s['f0'] + 2, (s['f0'] + s['f1']) // 2, s['f1'] - 2):
            i = min(max(i, 0), W.n - 1); c = cams[i]
            if c is None: bad.append(f"{s['id']}: no camera at frame {i}"); continue
            if c['pos'][2] < .15: bad.append(f"{s['id']}@{i}: camera below ground")
            sj = next((x for x in s['subjects'] if x in W.film['chars']), None)
            if sj:
                wide_ = s['type'] in ('establishing', 'payoff_wide', 'follow')
                if crown_hit(c['pos'], W.head(sj, i), W.lo): bad.append(f"{s['id']}@{i}: foliage between the camera and {sj} (or the camera is inside a crown)")
                ov, cov = occlusion(c, W.head(sj, i), W.lo)
                if ov > (.55 if wide_ else .2): bad.append(f"{s['id']}@{i}: a trunk/pole/sign stands in front of {sj}'s face ({ov:.2f} of the head width)")
                if cov > (.14 if wide_ else .1): bad.append(f"{s['id']}@{i}: tree crowns cover {cov:.0%} of the frame")
                if s['type'] in ('close', 'reaction', 'medium', 'insert') and len(s['subjects']) == 1:
                    co, cc = char_occlusion(c, sj, W, i)
                    s.setdefault('_co', []).append((i, co))
                    if co > .6: bad.append(f"{s['id']}@{i}: another character's body hides {co:.0%} of {sj}'s head")
                if s['type'] in ('close', 'medium', 'reaction') and len(s['subjects']) == 1:
                    yy = math.radians(W.yaw(sj, i)); fx, fy = -math.sin(yy), math.cos(yy); hp_ = W.pos(sj, i); vx, vy = c['pos'][0] - hp_[0], c['pos'][1] - hp_[1]; nn_ = math.hypot(vx, vy) or 1.
                    ang_ = math.degrees(math.acos(max(-1., min(1., (fx * vx + fy * vy) / nn_))))
                    s.setdefault('_face_angles', []).append(ang_)
                    if ang_ > 100: bad.append(f"{s['id']}@{i}: the camera sees the back of {sj}'s head ({ang_:.0f} deg from the face direction)")
            if s['type'] in ('medium', 'close', 'ots', 'reaction', 'insert', 'two', 'action', 'group', 'tracking', 'establishing', 'follow', 'payoff_wide'):
                for who in [x for x in s['subjects'] if x in W.film['chars']][:3]:
                    top = project(c, (W.pos(who, i)[0], W.pos(who, i)[1], W.pos(who, i)[2] + W.H[who] * 1.0)); mid = project(c, W.head(who, i)); foot = project(c, W.pos(who, i))
                    if not top or not mid: bad.append(f"{s['id']}@{i}: {who} behind the camera"); continue
                    if s['type'] in ('medium', 'close', 'ots', 'reaction') and mid[1] > .985 - .0: bad.append(f"{s['id']}@{i}: {who} head cropped (y {mid[1]:.2f})")
                    if s['type'] in ('close', 'reaction', 'medium', 'ots') and not (.06 < mid[0] < .94): bad.append(f"{s['id']}@{i}: {who} off frame side (x {mid[0]:.2f})")
                    if s['type'] in ('close', 'reaction', 'medium', 'insert'):   # head width: both ears (and hair) must be inside the frame with a margin
                        hp = W.head(who, i); f_ = (c['target'][0] - c['pos'][0], c['target'][1] - c['pos'][1]); nn = math.hypot(*f_) or 1.; rx_, ry_ = f_[1] / nn, -f_[0] / nn; hw = .24 * W.H[who] / H0
                        ql = project(c, (hp[0] - rx_ * hw, hp[1] - ry_ * hw, hp[2])); qr = project(c, (hp[0] + rx_ * hw, hp[1] + ry_ * hw, hp[2]))
                        if ql and qr and (min(ql[0], qr[0]) < .02 or max(ql[0], qr[0]) > .98): bad.append(f"{s['id']}@{i}: {who} head wider than the frame ({min(ql[0], qr[0]):.2f}..{max(ql[0], qr[0]):.2f})")
                    if s['type'] in ('tracking', 'two', 'group', 'action', 'payoff_wide', 'follow') and not (-.02 < mid[0] < 1.02 and -.05 < mid[1] < 1.05): bad.append(f"{s['id']}@{i}: {who} out of frame ({mid[0]:.2f},{mid[1]:.2f})")
                    if s['type'] in ('medium', 'close', 'ots', 'reaction') and mid[1] < .42: bad.append(f"{s['id']}@{i}: {who} face low in frame ({mid[1]:.2f}): collides with the caption band")
            if layout and layout.get('dressing'):
                dirv = (c['target'][0] - c['pos'][0], c['target'][1] - c['pos'][1]); ang = math.atan2(dirv[1], dirv[0]); cnt = 0
                for d in layout['dressing']:
                    dx, dy = d['x'] - c['pos'][0], d['y'] - c['pos'][1]; r = math.hypot(dx, dy)
                    if 1 < r < 45 and abs((math.atan2(dy, dx) - ang + math.pi) % (2 * math.pi) - math.pi) < math.radians(28): cnt += 1
                if cnt < 3 and s['type'] not in ('close', 'insert', 'reaction', 'ots', 'medium'): bad.append(f"{s['id']}@{i}: camera faces empty space ({cnt} set items in view)")
                for d in layout['dressing']:
                    if BLOCK.get(d['kind'], 0) and math.hypot(d['x'] - c['pos'][0], d['y'] - c['pos'][1]) < BLOCK[d['kind']] * .95 and c['pos'][2] < 3.2: bad.append(f"{s['id']}@{i}: camera inside {d['kind']}")
    for s_ in shots:   # a body may graze a head for one sample, but not for most of the shot
        co_ = s_.pop('_co', None)
        if co_ and sum(1 for _, v in co_ if v > .25) >= max(2, int(len(co_) * .5) + 1): bad.append(f"{s_['id']}: another character's body hides the speaker's head in {sum(1 for _, v in co_ if v > .25)}/{len(co_)} sampled frames")
    for s_ in shots:   # a shot is only acceptable if, on average, the audience sees the face (<=70 deg mean, <=100 deg at any frame: three-quarter view still shows the face; profile = 90, back of head = 180)
        fa = s_.pop('_face_angles', None)
        if fa and sum(fa) / len(fa) > 70: bad.append(f"{s_['id']}: mean camera angle {sum(fa) / len(fa):.0f} deg from the face direction: the face is mostly hidden")
    for s_ in shots:   # a body must never pass through the lens (all frames, not samples)
        for i in range(s_['f0'], min(W.n, s_['f1'])):
            cm_ = cams[i]; near = [(math.hypot(cm_['pos'][0] - W.pos(c_, i)[0], cm_['pos'][1] - W.pos(c_, i)[1]), c_) for c_ in W.film['chars']]; dmin, who_ = min(near)
            if dmin < max(.95, cm_['lens'] / 60.): bad.append(f"{s_['id']}@{i}: {who_} passes {dmin:.2f} m from the lens"); break
    # repeats / variety
    for a, b in zip(shots, shots[1:]):
        if a['type'] == b['type'] and a['subjects'] == b['subjects'] and a['rig'].get('ang') == b['rig'].get('ang') and a['rig'].get('lens') == b['rig'].get('lens') and a['rig'].get('kind') == b['rig'].get('kind'): bad.append(f"{a['id']}/{b['id']}: repeated static shot")
    types = [s['type'] for s in shots]
    if len(set(types)) < 6: bad.append(f'low shot variety: {sorted(set(types))}')
    from collections import Counter
    cn = Counter(types)
    for t_, n_ in cn.items():
        if n_ / len(shots) > .36: bad.append(f'shot type {t_} is {n_}/{len(shots)} of the film')
    if types.count('reaction') + types.count('close') < 4: bad.append('fewer than four reaction/close-up shots')
    if not any(t_ in ('insert', 'follow') for t_ in types): bad.append('no object insert/follow shot: the central object is never covered')
    # screen direction in chase: sign of runner's screen x velocity inside consecutive tracking shots of one beat
    for a, b in zip(shots, shots[1:]):
        if a['type'] == 'tracking' and b['type'] == 'tracking' and a['beat'] == b['beat'] and a['rig'].get('mode') == 'side' == b['rig'].get('mode') and a['subjects'][0] == b['subjects'][0]:
            ia, ib = (a['f0'] + a['f1']) // 2, (b['f0'] + b['f1']) // 2
            sa, sb = _screen_vx(W, cams, a['subjects'][0], ia), _screen_vx(W, cams, b['subjects'][0], ib)
            if sa is not None and sb is not None and sa * sb < 0: bad.append(f"{a['id']}/{b['id']}: screen direction flips ({sa:+.2f} -> {sb:+.2f})")
    sides = {}
    for s in shots:
        if s['rig'].get('side') is not None: sides.setdefault(s['scene'], set()).add(s['rig']['side'])
    for sc_, v in sides.items():
        if len(v) > 1: bad.append(f'{sc_}: camera crosses the line of action (sides {v})')
    return bad

def _screen_vx(W, cams, c, i):
    """Direction of travel relative to the camera's right vector (+ = moves screen-right). Independent of whether the operator keeps the subject centred."""
    cm = cams[i]
    if cm is None: return None
    f = (cm['target'][0] - cm['pos'][0], cm['target'][1] - cm['pos'][1]); n = math.hypot(*f) or 1.; r = (f[1] / n, -f[0] / n); v = W.vel(c, i)
    return v[0] * r[0] + v[1] * r[1] if math.hypot(*v) > .5 else None
