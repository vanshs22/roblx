# python3 tests/pipeline/test_story_screenplay.py   -- story structure, screenplay schema, visual-staging gate, prop custody (with negative controls)
import copy
from common import *
b, lo, sp, voice, perf, film = world()
check('bible passes structure check', not ST.check_bible(b), ST.check_bible(b))
check('nine stages in order', [s['stage'] for s in b['stages']] == ST.STAGES)
check('three main characters with motivation+fear+arc', len(b['characters']) == 3 and all(c['motivation'] and c['fear'] and c['arc'][0] != c['arc'][1] for c in b['characters']))
bad = copy.deepcopy(b); bad['stages'] = bad['stages'][:-1]; check('NEG: missing ending stage rejected', bool(ST.check_bible(bad)))
bad = copy.deepcopy(b); bad['characters'][0]['arc'] = ('happy', 'happy'); check('NEG: character with no arc rejected', any('arc does not change' in x for x in ST.check_bible(bad)))
bad = copy.deepcopy(b); bad['stages'][6]['intensity'] = .3; check('NEG: climax that is not the peak rejected', bool(ST.check_bible(bad)))
check('site layout passes (reasons, marks, sectors, clusters)', not SL.check_layout(lo), SL.check_layout(lo))
check('screenplay passes validation', not SP.validate(sp, lo), SP.validate(sp, lo)[:3])
for s in sp['scenes']:
    miss = [k for k in SP.REQUIRED_SCENE_KEYS if k not in s]; check(f"scene {s['id']} has every required field", not miss, miss)
# negative controls: dialogue without staging
x = copy.deepcopy(sp); beat = next(bt for s in x['scenes'] for bt in s['beats'] if any(l['intent'] == 'demand' for l in bt.get('lines', []))); beat['actions'] = []; beat['reactions'] = []
check('NEG: demand line with no business rejected', any('dialogue without visual staging' in e for e in SP.validate(x, lo)))
x = copy.deepcopy(sp); beat = next(bt for s in x['scenes'] for bt in s['beats'] if any(a['do'] == 'snatch' for a in bt.get('actions', []))); [a.update(**{'from': 'leo'}) for a in beat['actions'] if a['do'] == 'snatch']
check('NEG: snatch from someone who does not hold the prop rejected', any('snatches' in e for e in SP.custody(x)))
x = copy.deepcopy(sp); x['scenes'][1]['beats'][0]['actions'][0]['do'] = 'teleport'; check('NEG: unknown verb rejected', any('unknown verb' in e for e in SP.validate(x, lo)))
x = copy.deepcopy(sp); x['scenes'][0]['beats'][0]['actions'][0]['to'] = 'nowhere'; check('NEG: unknown mark rejected', any('not in site layout' in e for e in SP.validate(x, lo)))
x = copy.deepcopy(sp); l = x['scenes'][3]['beats'][1]['lines'][0]; l['text'] = ' '.join(['word'] * 20); check('NEG: caption-unfriendly line (>14 words) rejected', any('longer than 14 words' in e for e in SP.validate(x, lo)))
check('every dialogue line in the benchmark has an intent with a staging rule', all(l['intent'] in SP.INTENT_RULES for s in sp['scenes'] for bt in s['beats'] for l in bt.get('lines', [])))
done()
