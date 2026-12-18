# Part 9: 5 UNSEEN stories -> director -> one stills scene (urban, school, residential, sports, fantasy). No per-render fixes.
# python3 scenes/gen_env_generalization.py  ->  scenes/env_generalization.json
import json, sys, copy
sys.path.insert(0, 'renderers/blender')
import rbx_director as D, rbx_scene_qa as Q
STORIES = [
 'At night Rex sprinted down the neon city street. "Over here!" Lia shouted. Lia waved, happy.',
 'Tom walked into the school classroom. "Good morning!" Tom said. "Good morning, Tom," Nia said, smiling.',
 'Sam cooked breakfast in the kitchen. "Smells great!" Eva said. Sam smiled, happy.',
 'Max and Zoe played basketball on the court. Max cheered, excited. "Great shot!" Zoe said.',
 'The knight Orin walked through the castle gate. "My king!" Orin said. Dara was scared, afraid.']
out = dict(version=1, meta=dict(title='env_generalization', fps=12, quality='final', res=[540, 960]), characters=[], locations=[], shots=[]); t = 0; prob = []
for k, st in enumerate(STORIES):
    sc = D.plan(st, 40 + k); prob += D.audit(sc) + Q.shot_variety(sc) + Q.continuity(sc); m = {}
    for c in sc['characters']: m[c['id']] = f'{c["id"]}{k}'; c['id'] = m[c['id']]; out['characters'].append(c)
    lm = {}
    for l in sc['locations']: lm[l['id']] = f'S{k}{l["id"]}'; l['id'] = lm[l['id']]; out['locations'].append(l)
    for s in sc['shots']:
        s['location'] = lm[s['location']]; s['id'] = f'g{k}_{s["id"]}'; s['start'] = t; t += 1; s['dur'] = 1
        for a in s['actors']: a['who'] = m[a['who']]; a.pop('vel', None) if False else None
        out['shots'].append(s)
json.dump(out, open('scenes/env_generalization.json', 'w'), indent=1); print('shots', len(out['shots']), 'locs', [l['preset'] for l in out['locations']], 'plan problems', prob)
