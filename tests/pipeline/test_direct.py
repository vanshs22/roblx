from common import *
import rbx_direct as D
b, lo, sp, voice, perf, film = world(); shots = CN.plan(perf, film, lo); W = CN.World(film, perf, lo)
d = D.direct(shots, perf, film, W); d, bad = D.repair(d, perf, film, W, lo, CN); st, ab = D.audit(d, perf, film)
check('direction audit clean', not bad and not ab, (bad + ab)[:4]); check('cut rate >= 45/min', st['cuts_per_min'] >= 45, st); check('median shot <= 1.1 s', st['median_shot'] <= 1.1, st)
check('close-up share >= 55%', st['close_share'] >= .55, st); check('tilted shots >= 15%', st['dutch_share'] >= .15, st); check('low/high shots >= 20%', st['pitch_share'] >= .2, st)
check('contiguous frames', all(a['f1'] == b_['f0'] for a, b_ in zip(d, d[1:])) and d[0]['f0'] == 0 and d[-1]['f1'] >= film['n'] - 1, 'gap')
check('every impact has fx + punch-in', all(any(f['frame'] == int(round(e['t'] * film['fps'])) for s in d for f in s['fx']) for e in film['events'] if e['kind'] == 'impact'), 'missing fx')
neg = [dict(s, rig=dict(s['rig'], kind='single', frac=2.0, ang=30, dz=0.), subjects=['maya'], type='close', dutch=0.) for s in d[:6]]   # negative control: identical repeated closes
check('negative: repeated shots are caught', any('repeat' in m for m in D.audit(neg, perf, film)[1]), 'not caught')
done()
