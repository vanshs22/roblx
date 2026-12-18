#!/usr/bin/env python3
"""Director tests (plain python): python3 tests/blender/test_director.py"""
import sys, os, json
ROOT = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__)))); sys.path.insert(0, os.path.join(ROOT, 'renderers/blender'))
import rbx_director as D
F = []
def check(n, ok, i=''):
    print(('PASS ' if ok else 'FAIL ') + n + ('' if ok else ' ' + str(i)))
    if not ok: F.append(n)
ST = 'At night Zed ran down the city street. "Wait for me!" Mia shouted. In the school classroom Zed sat down, scared. "I am sorry," Zed said.'
names, beats = D.parse(ST); check('names found', {'Zed', 'Mia'} <= set(names), names); check('dialogue parsed', sum(len(b['lines']) for b in beats) == 2, [b['lines'] for b in beats])
sc = D.plan(ST, 2); check('two locations, two kits', len(sc['locations']) == 2 and sc['locations'][0]['preset'] != sc['locations'][1]['preset'], [l['preset'] for l in sc['locations']])
check('night time of day detected', sc['locations'][0]['time_of_day'] == 'night', sc['locations'][0]['time_of_day'])
check('subtitles match dialogue', [s['text'] for s in sc['subtitles']] == ['Wait for me!', 'I am sorry,'], sc['subtitles']); check('voice lines present', len(sc['audio']['voice']) == 2)
check('sfx include footsteps', any(e['kind'].startswith('footsteps') for e in sc['audio']['sfx']), sc['audio']['sfx']); check('music mood set', sc['audio']['music']['mood'])
check('every new location has an establishing shot', all(any(s['location'] == l['id'] and s['type'] == 'establishing' for s in sc['shots']) for l in sc['locations']))
check('shot start times contiguous', all(a['start'] + a['dur'] == b['start'] for a, b in zip(sc['shots'], sc['shots'][1:])), [(s['start'], s['dur']) for s in sc['shots']])
check('subtitle windows inside the timeline', all(0 <= s['t0'] < s['t1'] <= (sc['shots'][-1]['start'] + sc['shots'][-1]['dur']) / 12 + .01 for s in sc['subtitles']))
check('run uses jog clip + velocity', any(a.get('vel') and a['clip'] == 'Jog_Fwd_Loop' for s in sc['shots'] for a in s['actors']))
check('plan audit clean', D.audit(sc) == [], D.audit(sc)); check('scene is JSON-serialisable', json.loads(json.dumps(sc)) == sc)
print('FAILED' if F else 'ALL PASS'); sys.exit(1 if F else 0)
