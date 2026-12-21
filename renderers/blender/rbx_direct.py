"""Direction pass (pure python): turns the planned shots into a *directed* shot list and checks it against the reference-derived rules.

direct(shots, perf, film, W, seed) -> shots     intensity per shot, coverage splits, reaction cut-ins, low/high/dutch grammar, impact punch-ins, fx/sfx cues
audit(shots, perf, film)           -> (stats, problems)    cuts/min, median shot, close-up share, roll/pitch share, fx per action beat, visual proof of named objects
Rules come from docs/PLAN_REFERENCE_QUALITY_V2.md section 2 (references cut every 0.6-1.2 s, mostly faces, tilted/low/high, FX on every impact)."""
import math, copy, statistics

STAGE_INT = {'hook': 3, 'introduction': 2, 'motivation': 3, 'conflict': 4, 'rising_tension': 4, 'complication': 4, 'climax': 5, 'resolution': 2, 'ending': 2}
MAXLEN = {1: 2.2, 2: 1.6, 3: 1.2, 4: .95, 5: .7}      # max shot seconds per intensity (section 2.4)
MINLEN = .45
CLOSE_T = ('close', 'ecu', 'dutch_cu', 'reaction', 'low_hero', 'high_weak', 'mcu')
ACTION_EVENTS = ('impact', 'snatch', 'throw', 'launch', 'rocket_launch')

def _beat_of(perf, t):
    for b in perf['beats']:
        if b['t0'] <= t < b['t1']: return b
    return perf['beats'][-1]

def intensity(perf, film, t0, t1):
    b = _beat_of(perf, (t0 + t1) / 2); k = STAGE_INT.get(b['stage'], 3)
    if any(e['kind'] in ACTION_EVENTS and t0 - .3 <= e['t'] <= t1 for e in film['events']): k = 5
    return k, b

def _speaker(film, t):
    for s in film['speech']:
        if s['t0'] - .1 <= t <= s['t1'] + .1: return s['who']
    return None

def _mainchars(film, subjects): return [c for c in subjects if c in film['chars']]

def _single(src, who, t0, t1, frac, lens, ang, typ, purpose, dz=0., dutch=0., why=''):
    s = copy.deepcopy(src); s.update(type=typ, t0=t0, t1=t1, subjects=[who], purpose=purpose or why, move=dict(type='push', amount=.1), shake=0.)
    for k in ('_ytrack', '_ang', '_az', 'varied'): s.pop(k, None)
    s['rig'] = dict(kind='single', subj=[who], frac=frac, lens=lens, z=.95, side=1, ang=ang, dz=dz); s['dutch'] = dutch; s['grammar'] = typ; return s

def _ladder(i, inten, who_seed):
    """variant k of a coverage series: (type, frac, lens, ang, dz, dutch)"""
    low = [('close', 2.0, 85, 34, 0., 0.), ('low_hero', 1.45, 40, -30, -.55, 0.), ('dutch_cu', 2.0, 85, -34, 0., 9.), ('ecu', 2.5, 95, 28, 0., 0.), ('high_weak', 1.45, 40, 30, .6, -7.), ('mcu', 1.45, 60, -36, 0., 0.)]
    return low[(i + who_seed) % len(low)] if inten >= 4 else [low[0], low[5], low[1], low[3]][(i + who_seed) % 4]

def direct(shots, perf, film, W, seed=1):
    fps = film['fps']; out = []; n = 0
    for s in shots:
        inten, bt = intensity(perf, film, s['t0'], s['t1']); s['intensity'] = inten; s['beat'] = bt['id']; dur = s['t1'] - s['t0']; mx = MAXLEN[inten]
        if dur <= mx * 1.25 or s['type'] in ('establishing', 'payoff_wide') and dur < 2.4: out.append(s); continue
        mains = _mainchars(film, s['subjects']) or _mainchars(film, [c for c in film['chars']][:1])
        pieces = max(2, int(round(dur / mx))); step = dur / pieces
        if s['rig']['kind'] == 'single':   # coverage series of the same character: scale/angle/pitch/tilt change at every cut
            who = s['subjects'][0]
            for k in range(pieces):
                t0, t1 = s['t0'] + k * step, s['t0'] + (k + 1) * step; typ, fr, ln, an, dz, du = _ladder(k, inten, sum(map(ord, who)) % 5)
                c = _single(s, who, t0, t1, fr, ln, an, typ, s['purpose']); c['rig']['dz'] = dz; c['dutch'] = du if inten >= 3 else 0.; c['intensity'] = inten; c['beat'] = s['beat']; c['scene'] = s.get('scene'); out.append(c)
            continue
        # non-single shot (group/track/insert/ots/follow): keep it for the head, cut to a reaction/face between, resume the same rig
        sp = _speaker(film, (s['t0'] + s['t1']) / 2); cand = [c for c in mains if c != sp] or mains
        head = min(dur - MINLEN * 2, max(MINLEN, mx * .8)); rest = dur - head
        a = copy.deepcopy(s); a['t1'] = s['t0'] + head; out.append(a); t = a['t1']; k = 0
        while t < s['t1'] - .05:
            seg = min(mx * .75, s['t1'] - t); who = cand[k % len(cand)] if cand else None
            if who and seg >= MINLEN:
                typ, fr, ln, an, dz, du = _ladder(k + 1, inten, sum(map(ord, who)) % 5); c = _single(s, who, t, t + seg, fr, ln, an, typ, 'reaction: cut to %s face' % who); c['rig']['dz'] = dz; c['dutch'] = du if inten >= 3 else 0.; c['intensity'] = inten; c['beat'] = s['beat']; c['scene'] = s.get('scene'); out.append(c); t += seg; k += 1
            else: break
            if t < s['t1'] - MINLEN * 1.5:   # return to the master for the next beat of action
                seg2 = min(mx, s['t1'] - t); b = copy.deepcopy(s); b['t0'] = t; b['t1'] = t + seg2; b['intensity'] = inten; out.append(b); t += seg2
        if out[-1]['t1'] < s['t1']: out[-1]['t1'] = s['t1']
    out.sort(key=lambda x: x['t0'])
    tpl = next((x for x in shots if x['rig']['kind'] == 'insert'), None); props = list(film['props']) if isinstance(film['props'], dict) else []
    for sp in film['speech']:   # visual proof: a line that names an object gets an insert of it (in its holder's hands) within 1 s
        for p in props:
            if not tpl or p.split('_')[0] not in sp['text'].lower(): continue
            if any(x['t1'] > sp['t0'] - 1 and x['t0'] < sp['t1'] + 1 and (p in x['subjects'] or x['rig']['kind'] in ('insert', 'follow', 'rise', 'group', 'wide')) for x in out): continue
            fi = min(int(sp['t0'] * fps), film['n'] - 1); pr = film['props'][p]; holder = pr['who'][min(fi, len(pr['who']) - 1)] if pr.get('who') else None
            host = next((x for x in out if x['t0'] <= sp['t0'] < x['t1']), None)
            if not host or not holder: continue
            ins = copy.deepcopy(tpl); ins.update(t0=sp['t0'], t1=min(host['t1'], sp['t0'] + .8), subjects=[holder], purpose='proof: show the %s named in the line' % p, intensity=host.get('intensity', 3), beat=host.get('beat'), scene=host.get('scene')); ins['rig'] = dict(tpl['rig'], subj=[holder])
            for k_ in ('_ytrack', '_ang', '_az'): ins.pop(k_, None)
            tail = copy.deepcopy(host); tail['t0'] = ins['t1']
            host['t1'] = sp['t0']; out.append(ins)
            if tail['t1'] - tail['t0'] >= MINLEN: out.append(tail)
    out = [x for x in out if x['t1'] - x['t0'] >= .12]; out.sort(key=lambda x: x['t0'])
    k_ = 0
    for x in out:   # lens/scale + pitch grammar on single shots of intense beats
        if x['rig']['kind'] == 'single' and x['type'] not in ('establishing',):
            k_ += 1
            if x['rig'].get('frac', 2) < 1.4: x['rig']['frac'] = 1.45; x['rig']['lens'] = max(x['rig'].get('lens', 50), 60); x['type'] = 'mcu'
            if k_ % 3 == 1 and not x['rig'].get('dz'): x['rig']['dz'] = -.5 if (k_ // 3) % 2 else .5
    merged = []
    for x in out:   # absorb slivers into the previous shot
        if merged and x['t1'] - x['t0'] < .4: merged[-1]['t1'] = x['t1']
        else: merged.append(x)
    out = merged
    for k, s in enumerate(out):   # contiguous, frame-snapped, numbered
        if k + 1 < len(out): s['t1'] = out[k + 1]['t0']
    out[-1]['t1'] = perf['duration']; N = int(math.ceil(perf['duration'] * fps))
    for k, s in enumerate(out):
        s['f0'] = int(round(s['t0'] * fps)); s['f1'] = int(round(s['t1'] * fps)) if k + 1 < len(out) else N; s['id'] = f"sh{k:02d}_{s['type']}"; s.setdefault('transition', 'cut'); s.pop('_ytrack', None)
        s['fx'] = []; s['sfx'] = []
        for e in film['events']:
            if e['kind'] in ('impact', 'snatch', 'throw') and s['f0'] <= int(round(e['t'] * fps)) < s['f1']: fr = int(round(e['t'] * fps)); s['fx'].append(dict(kind='impact', frame=fr, who=e.get('target') or e.get('who'))); s['sfx'].append(dict(kind='hit', frame=fr)); s['punch'] = fr
            if e['kind'] in ('launch', 'rocket_launch') and s['f0'] <= int(round(e['t'] * fps)) < s['f1']: s['fx'].append(dict(kind='exhaust', frame=int(round(e['t'] * fps))))
        if k and s['type'] in ('tracking', 'follow') and s['intensity'] >= 4: s['sfx'].append(dict(kind='whoosh', frame=s['f0']))
    k_ = 0
    for s_ in out:   # tilt every third intense close shot (+/-9 deg alternating), low/high angles already come from the ladder
        if s_['rig']['kind'] == 'single' and s_['intensity'] >= 3 and s_['type'] != 'establishing':
            k_ += 1
            if k_ % 3 == 0: s_['dutch'] = 9. if (k_ // 3) % 2 else -9.
    out[0]['transition_in'] = 'fade_in'; out[-1]['transition'] = 'fade_out'; return out

def audit(shots, perf, film):
    dur = perf['duration']; L = [s['t1'] - s['t0'] for s in shots]; fps = film['fps']
    close = sum(1 for s in shots if s['type'] in CLOSE_T or (s['rig'].get('frac') or 0) >= 1.4) / len(shots)
    roll = sum(1 for s in shots if abs(s.get('dutch', 0)) >= 8) / len(shots); pitch = sum(1 for s in shots if abs(s['rig'].get('dz', 0)) >= .5) / len(shots)
    st = dict(shots=len(shots), cuts_per_min=len(shots) / dur * 60, median_shot=statistics.median(L), max_shot=max(L), close_share=close, dutch_share=roll, pitch_share=pitch)
    bad = []
    if st['cuts_per_min'] < 45: bad.append('cut rate %.1f/min < 45' % st['cuts_per_min'])
    if st['median_shot'] > 1.1: bad.append('median shot %.2fs > 1.1s' % st['median_shot'])
    if close < .55: bad.append('close-up share %.0f%% < 55%%' % (close * 100))
    if roll < .15: bad.append('tilted shots %.0f%% < 15%%' % (roll * 100))
    if pitch < .2: bad.append('low/high-angle shots %.0f%% < 20%%' % (pitch * 100))
    for e in film['events']:   # every action beat has an fx cue
        if e['kind'] in ('impact',) and not any(f['frame'] == int(round(e['t'] * fps)) for s in shots for f in s['fx']): bad.append('impact @%.1fs has no fx cue' % e['t'])
    for a, b in zip(shots, shots[1:]):   # same character, same scale, same angle twice in a row
        if a['rig']['kind'] == 'single' and b['rig']['kind'] == 'single' and a['subjects'] == b['subjects'] and a['rig'].get('frac') == b['rig'].get('frac') and a['rig'].get('ang') == b['rig'].get('ang') and a['rig'].get('dz') == b['rig'].get('dz'): bad.append('repeat shot %s -> %s' % (a['id'], b['id']))
    props = list(film['props']) if isinstance(film['props'], dict) else []
    for sp in film['speech']:   # visual proof: a named object is on screen within 1 s of the line
        for p in props:
            if p.split('_')[0] in sp['text'].lower():
                ok = any(s['t1'] > sp['t0'] - 1 and s['t0'] < sp['t1'] + 1 and (p in s['subjects'] or s['type'] in ('insert', 'follow', 'group', 'establishing', 'payoff_wide') or s['rig'].get('kind') in ('insert', 'follow', 'rise')) for s in shots)
                if not ok: bad.append('line "%s" names the %s but no shot shows it within 1 s' % (sp['text'][:30], p))
    return st, bad

def repair(shots, perf, film, W, lo, CN, rounds=7):
    """Re-run the camera validators on the directed list and nudge the offending single shots (wider framing, new azimuth) until clean."""
    for r in range(rounds):
        cams = CN.evaluate_all(shots, W, film['events']); bad = CN.validate(shots, W, cams, lo); _, ab = audit(shots, perf, film); bad = list(bad) + ab
        if not bad: return shots, []
        ids = {s['id']: s for s in shots}; touched = 0
        for m in bad:
            sid = m.split(' -> ')[-1] if m.startswith('repeat') else m.split(':')[0].split('@')[0].split('/')[-1].split(' ')[-1]
            s = ids.get(sid)
            if not s or s['rig']['kind'] != 'single': continue
            R = s['rig']; touched += 1
            for k_ in ('_ytrack', '_ang', '_az'): s.pop(k_, None)
            if 'wider than the frame' in m or 'inside' in m or 'from the lens' in m: R['frac'] = max(1.45 if R['frac'] >= 1.45 else 1.1, R['frac'] * .85); R['lens'] = max(40, R['lens'] - 15); R['ang'] = -R['ang']
            elif 'hides' in m or 'occlud' in m: R['ang'] = max(-55, min(55, (-1 if r % 2 else 1) * (18 + 14 * r) * (1 if R.get('ang', 0) > 0 else -1))); R['dz'] = (R.get('dz') or 0) + (.15 if r % 2 else -.15)
            elif 'face is mostly hidden' in m:
                if r >= 1:   # cannot be framed from the scene side: drop the shot, the previous one covers it
                    i_ = shots.index(s)
                    if i_ > 0: shots[i_ - 1]['t1'] = s['t1']; shots[i_ - 1]['f1'] = s['f1']; shots.remove(s)
                else: R['ang'] = 14 if R.get('ang', 0) > 0 else -14
            elif 'repeat' in m or 'repeated' in m: R['ang'] = -R.get('ang', 30); R['dz'] = (R.get('dz') or 0) * -1 or .5; R['frac'] = 1.45 if R['frac'] > 1.8 else 2.0; R['lens'] = 60 if R['frac'] < 1.8 else 85; s['type'] = 'mcu' if R['frac'] < 1.8 else 'close'
        if not touched: return shots, bad
    cams = CN.evaluate_all(shots, W, film['events']); return shots, list(CN.validate(shots, W, cams, lo)) + audit(shots, perf, film)[1]
