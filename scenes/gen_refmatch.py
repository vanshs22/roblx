# Builds scenes/ref_match.json: our characters re-staged to match 4 reference frames (same framing, look, light).
import json
base = json.load(open('scenes/style_sheet_auto.json'))
loc = dict(id='street', kit='env.rbx_school', time_of_day='sunny', layout=[])
PALE = [0.93, 0.86, 0.78]
def look(shirt, sleeve, pants, hair, top='jacket', **k):
    return dict(v=2, seed=4, skin=PALE, eyes='classic', top=top, shirt=shirt, sleeve=sleeve, accent=k.pop('accent', [.96, .94, .86]),
                pants=pants, shoes=k.pop('shoes', [.1, .1, .12]), hair=hair, **k)
chars = [
    dict(id='ace', asset='char.roblox_r15', look=look([.05, .33, .36], [.93, .93, .9], [.06, .1, .22], dict(style='side_part', color=[.16, .1, .07]),
         accent=[.05, .33, .36], sleeve_stripes=True, pant_stripes=True, inner=[.95, .95, .95])),
    dict(id='blu', asset='char.roblox_r15', look=look([.12, .45, .7], [.94, .94, .92], [.12, .25, .55], dict(style='swept', color=[.12, .08, .06]),
         accent=[.1, .3, .55], sleeve_stripes=True, inner=[.95, .95, .95])),
    dict(id='ora', asset='char.roblox_r15', look=look([.95, .45, .15], [.95, .45, .15], [.05, .05, .06], dict(style='swept', color=[.08, .06, .05]),
         top='hoodie', accent=[.2, .08, .04])),
    dict(id='duk', asset='char.roblox_r15', look=look([.98, .82, .1], [.98, .82, .1], [.98, .82, .1], dict(style='bangs', color=[.05, .05, .07]),
         top='hoodie', accent=[.96, .96, .96], sleeve_stripes=True)),
]
def cam(p, t, lens): return dict(pos=p, target=t, lens=lens, move='static')
A = lambda who, emo, clip='Idle_Loop', yaw=180: dict(who=who, pos=[0, 3, 0], yaw=yaw, clip=clip, emotion=emo)
shots = [  # (reference frame, our shot)
    ('r1', 'medium', cam([0, 1.35, .78], [0, 3, 1.0], 26), [A('ace', 'neutral')]),
    ('r2', 'close', cam([.55, 2.15, 1.0], [0, 3, 1.17], 32), [A('blu', 'shocked')]),
    ('r3', 'ots', cam([-.4, 4.0, 1.4], [.1, 2.2, 1.1], 30), [A('ora', 'sad', yaw=265)]),
    ('r4', 'medium', cam([0, 1.75, 1.12], [0, 3, 1.0], 38), [A('duk', 'determined', clip='Idle_Talking_Loop')]),
]
S = [dict(id=i, location='street', type=t, start=k, dur=1, camera=c, actors=a) for k, (i, t, c, a) in enumerate(shots)]
json.dump(dict(version=1, meta=dict(title='reference match', fps=24, quality='final', res=[540, 960]), characters=chars, locations=[loc], shots=S),
          open('scenes/ref_match.json', 'w'), indent=1)
