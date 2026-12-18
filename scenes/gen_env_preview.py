# One camera set per environment kit: python3 scenes/gen_env_preview.py [kit ...] -> scenes/env_preview.json
import json, sys
sys.path.insert(0, 'renderers/blender')
import rbx_cam, rbx_design
reg = {a['preset']: a['id'] for a in json.load(open('asset_registry/registry.json'))['assets'] if a.get('preset')}
kits = sys.argv[1:] or ['city_street', 'school_courtyard', 'living_room', 'basketball_court', 'medieval_village', 'classroom']
looks = rbx_design.distinct_roster(len(kits), seed0=910)
chars = [dict(id=f'p{i}', asset='char.roblox_r15', design=dict(seed=l['seed'], archetype=l['archetype'])) for i, l in enumerate(looks)]
locs, shots = [], []
for i, k in enumerate(kits):
    lid = f'l{i}'; locs.append(dict(id=lid, kit=reg[k], time_of_day='day', layout=[]))
    for j, (shot, side) in enumerate((('wide', 0), ('medium', 25))):
        pos = [0, 3, 0]; cam = rbx_cam.frame(pos, 180, shot, looks[i].get('height', 1), side)
        shots.append(dict(id=f'{k}_{shot}', location=lid, type=shot, start=i * 2 + j, dur=1, camera=cam, actors=[dict(who=f'p{i}', pos=pos, yaw=180, clip='Idle_Loop', emotion='happy')]))
json.dump(dict(version=1, meta=dict(title='env_preview', fps=24, quality='final', res=[540, 960]), characters=chars, locations=locs, shots=shots), open('scenes/env_preview.json', 'w'), indent=1)
print('ok', kits)
