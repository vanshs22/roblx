# Builds scenes/char_showcase.json: 12 framings per cast member + a group shot, all in the city set, same light.
import json, sys
base = json.load(open('scenes/style_sheet_auto.json')); cast = json.load(open('asset_registry/cast_v2.json'))
ids = [k for k in cast if not k.startswith('_')]
HC = 1.24  # head centre height of the re-proportioned rig
def cam(p, t, lens=40): return {"pos": p, "target": t, "lens": lens, "move": "static"}
FULL, FACE = [0, 3, .72], [0, 3, HC]
views = [
    ('front', 'wide', cam([0, -.1, 1.0], FULL), dict(clip='Idle_Loop', emotion='neutral')),
    ('side', 'wide', cam([2.6, 3, 1.0], FULL), dict(clip='Idle_Loop', emotion='neutral')),
    ('rear', 'wide', cam([.3, 6.1, 1.0], FULL), dict(clip='Idle_Loop', emotion='neutral')),
    ('medium', 'medium', cam([.35, 1.25, 1.15], [0, 3, 1.0], 45), dict(clip='Idle_Talking_Loop', emotion='smile')),
    ('face', 'close', cam([.25, 1.7, 1.3], FACE, 50), dict(clip='Idle_Loop', emotion='neutral')),
    ('happy', 'close', cam([.25, 1.7, 1.3], FACE, 50), dict(clip='Idle_Loop', emotion='happy')),
    ('angry', 'close', cam([.25, 1.7, 1.3], FACE, 50), dict(clip='Idle_Loop', emotion='angry')),
    ('shocked', 'close', cam([.25, 1.7, 1.3], FACE, 50), dict(clip='Idle_Loop', emotion='shocked')),
    ('talking', 'close', cam([.25, 1.7, 1.3], FACE, 50), dict(clip='Idle_Talking_Loop', emotion='talk', talk=True)),
    ('walk', 'wide', cam([2.4, 1.3, 1.0], FULL, 35), dict(clip='Walk_Loop', emotion='smile', phase='peak', peak_bone='foot_l')),
    ('run', 'wide', cam([2.4, 1.3, 1.0], FULL, 35), dict(clip='Sprint_Loop', emotion='determined', phase='peak', peak_bone='foot_l')),
]
shots, t = [], 0
def add(sid, typ, c, actors):
    global t
    shots.append({"id": sid, "location": "street", "type": typ, "start": t, "dur": 1, "camera": c, "actors": actors}); t += 1
for i, cid in enumerate(ids):
    for v, typ, c, a in views: add(f'{cid}_{v}', typ, c, [dict(who=cid, pos=[0, 3, 0], yaw=180, **a)])
    foe = ids[(i + 1) % len(ids)]  # interaction: punch at full extension into a partner's block
    add(f'{cid}_punch', 'two_shot', cam([.5, -.9, 1.0], [0, 3, .8], 28),  # profile two-shot looking up the street
        [dict(who=cid, pos=[-.5, 3, 0], yaw=-90, clip='Punch_Cross', phase='peak', emotion='angry'),
         dict(who=foe, pos=[.55, 3, 0], yaw=90, clip='Hit_Chest', phase=.3, emotion='shocked')])
add('group', 'group', cam([0, -2.9, 1.1], [0, 3.2, .78], 40),
    [dict(who=c, pos=[[-.95, 2.75, 0], [-.42, 3.6, 0], [.42, 3.6, 0], [.95, 2.75, 0]][k], yaw=180 + [-20, -8, 8, 20][k],
          clip=['Idle_Loop', 'Idle_Talking_Loop', 'Idle_Loop', 'Idle_Loop'][k], emotion=['smile', 'happy', 'smirk', 'determined'][k])
     for k, c in enumerate(ids)])
res = [int(x) for x in sys.argv[1].split('x')] if len(sys.argv) > 1 else [540, 960]
out = dict(version=1, meta=dict(title='character showcase v2', fps=24, quality='final', res=res),
           characters=[dict(id=k, **cast[k]) for k in ids], locations=base['locations'], shots=shots)
json.dump(out, open('scenes/char_showcase.json', 'w'), indent=1); print(len(shots), 'shots')
