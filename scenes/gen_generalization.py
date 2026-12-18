# Unseen-character generalization scene: characters come ONLY from rbx_design (seeds never used by the cast), cameras ONLY from rbx_cam, different kits / lighting.
# python3 scenes/gen_generalization.py  ->  scenes/generalization.json
import json, sys
sys.path.insert(0, 'renderers/blender')
import rbx_design, rbx_cam
N = 6; looks = rbx_design.distinct_roster(N, seed0=900)
chars = [dict(id=f'u{i}', asset='char.roblox_r15', design=dict(seed=l['seed'], archetype=l['archetype'])) for i, l in enumerate(looks)]
# (kit preset, time of day, shot, side angle, clip, emotion)
PLAN = [('env.rbx_school', 'sunny', 'medium', 0, 'Idle_Loop', 'happy'), ('env.rbx_residential', 'sunset', 'medium', 35, 'Idle_Talking_Loop', 'smirk'),
        ('env.rbx_park', 'golden_hour', 'wide', 20, 'Walk_Loop', 'neutral'), ('env.rbx_urban', 'night', 'medium', 0, 'Idle_Loop', 'determined'),
        ('env.rbx_sports', 'cloudy', 'close', 0, 'Idle_Talking_Loop', 'shocked'), ('env.rbx_shops', 'day', 'medium', 90, 'Idle_Loop', 'worried')]
locs, shots = {}, []
for i, (kit, tod, shot, side, clip, emo) in enumerate(PLAN):
    lid = f'loc{i}'; locs[lid] = dict(id=lid, kit=kit, time_of_day=tod, layout=[])
    h = looks[i].get('height', 1); pos = [0, 3, 0]
    cam = rbx_cam.frame(pos, 180, shot, h, side)
    probs = rbx_cam.check(cam, pos, shot, h); assert not probs, probs
    shots.append(dict(id=f'u{i}_{shot}', location=lid, type=shot, start=i, dur=1, camera=cam, actors=[dict(who=f'u{i}', pos=pos, yaw=180, clip=clip, emotion=emo)]))
json.dump(dict(version=1, meta=dict(title='generalization', fps=24, quality='final', res=[540, 960]), characters=chars, locations=list(locs.values()), shots=shots), open('scenes/generalization.json', 'w'), indent=1)
print('ok', [(l['archetype'], l['hair']['style'], l['top'], l.get('accessories')) for l in looks])
