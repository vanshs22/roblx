# Builds scenes/char_showcase_film.json: a 5 s animated character test (walk, talk + blink, punch/react, sprint, group).
import json, sys
base = json.load(open('scenes/style_sheet_auto.json')); cast = json.load(open('asset_registry/cast_v2.json'))
ids = ['kai', 'mia', 'dex', 'rook']
def cam(p, t, lens=40, **k): return dict(pos=p, target=t, lens=lens, move=k.pop('move', 'static'), **k)
S = []
def add(sid, typ, dur, c, actors): S.append(dict(id=sid, location='street', type=typ, start=sum(s['dur'] for s in S), dur=dur, camera=c, actors=actors))
add('group', 'group', 24, cam([0, -3.0, 1.1], [0, 3.2, .78], 40, move='dolly', pos_end=[0, -2.3, 1.1]),
    [dict(who=c, pos=p, yaw=180 + y, clip=cl, emotion=e, talk=tk) for c, p, y, cl, e, tk in zip(ids,
     [[-.95, 2.75, 0], [-.42, 3.6, 0], [.42, 3.6, 0], [.95, 2.75, 0]], [-20, -8, 8, 20],
     ['Idle_Talking_Loop', 'Idle_Loop', 'Idle_Loop', 'Idle_Loop'], ['happy', 'smile', 'laugh', 'smirk'], [True, False, False, False])])
add('walk_talk', 'medium', 28, cam([.4, -.6, 1.15], [0, 2.4, 1.0], 45, move='track', pos_end=[.4, -1.6, 1.15], target_end=[0, 1.4, 1.0]),
    [dict(who='kai', pos=[0, 3, 0], yaw=180, clip='Walk_Loop', emotion='talk', talk=True, vel=[0, -.85, 0])])
add('face', 'close', 24, cam([.22, 1.72, 1.3], [0, 3, 1.24], 50),
    [dict(who='mia', pos=[0, 3, 0], yaw=180, clip='Idle_Talking_Loop', emotion='worried', talk=True, gaze=[.6, 0])])
add('punch', 'two_shot', 30, cam([.5, -.9, 1.0], [0, 3, .8], 28),
    [dict(who='mia', pos=[-.5, 3, 0], yaw=-90, clip='Punch_Cross', loop=False, emotion='angry'),
     dict(who='dex', pos=[.55, 3, 0], yaw=90, clip='Hit_Chest', loop=False, emotion='shocked')])
add('sprint', 'wide', 22, cam([1.6, 1.0, 1.0], [0, 3, .8], 30, move='track', pos_end=[1.6, -2.0, 1.0], target_end=[0, 0, .8]),
    [dict(who='rook', pos=[-.3, 5, 0], yaw=180, clip='Sprint_Loop', emotion='determined', vel=[0, -5.2, 0])])
res = [int(x) for x in sys.argv[1].split('x')] if len(sys.argv) > 1 else [540, 960]
json.dump(dict(version=1, meta=dict(title='character showcase film', fps=24, quality='final', res=res),
               characters=[dict(id=k, **cast[k]) for k in ids], locations=base['locations'], shots=S), open('scenes/char_showcase_film.json', 'w'), indent=1)
print(sum(s['dur'] for s in S), 'frames')
