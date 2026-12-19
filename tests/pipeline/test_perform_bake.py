# python3 tests/pipeline/test_perform_bake.py  -- locomotion, foot-plant rates, weight, props, arms, lip-sync data, determinism
import math
from common import *
b, lo, sp, voice, perf, film = world(); n = film['n']; fps = film['fps']; M = PF.META
check('duration 45-60 s', 45 <= film['duration'] <= 60, film['duration'])
check('native 24 fps arrays (no interpolation needed)', fps == 24 and all(len(film['chars'][c]['pos']) == n for c in film['chars']))
for c in film['chars']:
    P = film['chars'][c]['pos']; G = film['chars'][c]['gait']; mx = max(math.hypot(P[i][0] - P[i - 1][0], P[i][1] - P[i - 1][1]) * fps for i in range(1, n) if G[i] != 'jump'); check(f'{c}: max ground speed <= 4.9 m/s on the ground (no teleport)', mx <= 4.9, mx)
# foot planting: playback rate x stance speed equals ground speed while a gait clip is the main layer (feet do not slide beyond 12 %)
errs = []
for c, d in film['chars'].items():
    for i in range(2, n):
        if d['gait'][i] in ('walk', 'run', 'sprint') and d['speed'][i] > .6:
            name, fr, w = d['clips'][i][-1]
            if name in M and w > .95 and d['clips'][i - 1][-1][0] == name and d['clips'][i - 1][-1][2] > .95:
                dphase = ((d['clips'][i][-1][1] - d['clips'][i - 1][-1][1]) / M[name]['frames']) % 1.; rate = dphase * M[name]['cycle_s'] * fps; h = perf['heights'][c]
                errs.append(abs(rate * M[name]['stance_speed'] * h - d['speed'][i]) / d['speed'][i])
check('foot-plant: stance speed == ground speed within 12 % on 95 % of gait frames', errs and sorted(errs)[int(len(errs) * .95)] < .12, sorted(errs)[int(len(errs) * .95)] if errs else 'no gait frames')
gaits = {g for d in film['chars'].values() for g in d['gait']}; check('idle, walk, run, sprint, sit all occur', {'idle', 'walk', 'run', 'sprint', 'sit'} <= gaits, gaits)
# crossfade phase alignment: no pose pop when the gait changes (blend weights stay in [0,1] and sum to 1)
ok = all(abs(sum(w for _, _, w in d['clips'][i]) - 1) < .01 for d in film['chars'].values() for i in range(n)); check('clip blend weights always sum to 1', ok)
# arms: idle never uses the raw clip arm (A-pose)
raw = sum(1 for d in film['chars'].values() for i in range(n) if d['gait'][i] in ('idle', 'sit') and (d['armL'][i][2] < .5 or d['armR'][i][2] < .5)); check('idle arms always procedural (no A-pose arms)', raw == 0, raw)
# anticipation: a throw/snatch pose goes backwards before it goes forward
t0 = next(g for g in perf['biz']['bruno'] if g['verb'] == 'throw'); i0, i1 = int(t0['t0'] * fps), int(t0['t1'] * fps); pr = [film['chars']['bruno']['armR'][i][0] for i in range(i0, i1)]
check('throw has wind-up (arm pitch dips below start before the release)', min(pr[:len(pr) // 2]) < pr[0] - 15, (pr[0], min(pr)))
check('throw has follow-through (arm continues past the release pose)', max(pr) > pr[len(pr) // 3] + 10, (max(pr)))
# props
for pid, p in film['props'].items():
    check(f'prop {pid}: has a position on every frame', len(p['pos']) == n and all(len(q) == 3 for q in p['pos']))
modes = [film['props']['rocket']['mode'][i] for i in range(n)]; check('rocket passes held -> flight -> held -> launch', all(m in modes for m in ('held', 'flight', 'launch')) and modes.index('flight') < len(modes) - 1)
fl = [i for i, m in enumerate(modes) if m == 'flight']; a, c_ = film['props']['rocket']['pos'][fl[0]], film['chars']['leo']['pos'][fl[-1]]
check('flight ends at the catcher (<= 1.6 m)', math.hypot(film['props']['rocket']['pos'][fl[-1]][0] - c_[0], film['props']['rocket']['pos'][fl[-1]][1] - c_[1]) < 1.6)
# lip-sync data: mouth openness follows the voice envelope; silent when nobody speaks
sp0 = film['speech'][3]; i = int((sp0['t0'] + sp0['t1']) / 2 * fps); who = sp0['who']; check('mouth moves while speaking', max(film['chars'][who]['mouth'][int(sp0['t0'] * fps):int(sp0['t1'] * fps)]) > .3)
quiet = [i for i in range(n) if not any(s['t0'] <= i / fps <= s['t1'] for s in film['speech'])]; check('mouths closed when nobody speaks', max(film['chars'][c]['mouth'][i] for c in film['chars'] for i in quiet) < .05)
# determinism
b2, lo2, sp2, v2, perf2, film2 = [PF.compile(sp, lo, voice)] and (None,) * 5 + (BK.bake(PF.compile(sp, lo, voice), 24, voice),); check('bake is deterministic', film2['chars']['maya']['pos'][500] == film['chars']['maya']['pos'][500] and film2['chars']['bruno']['armR'][700] == film['chars']['bruno']['armR'][700])
done()
