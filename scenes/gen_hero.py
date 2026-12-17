# Builds scenes/hero_showcase.json: the hero character (ace) in the school courtyard, every framing the
# visual-quality review asks for: turnaround, medium, face/hair/clothing/shoe close-ups, expressions, walk, run, punch.
# Close and medium shots focus on their subject (shallow DOF): faces sharp, background soft.
import json, math, sys
ref = json.load(open('scenes/ref_match.json'))
chars = {c['id']: c for c in ref['characters']}
HC = 1.24
FULL, FACE = [0, 3, .72], [0, 3, HC]

def cam(p, t, lens=40, fstop=None, focus=None):
    c = {"pos": p, "target": t, "lens": lens, "move": "static"}
    if fstop: c.update(dof=round(math.dist(p, focus or t), 3), fstop=fstop)  # focus on the surface, not the head/body centre
    return c

A = lambda **k: [dict(dict(who='ace', pos=[0, 3, 0], yaw=180, clip='Idle_Loop', emotion='neutral'), **k)]
views = [
    ('front', 'wide', cam([0, -.1, 1.0], FULL), A()),
    ('side', 'wide', cam([2.6, 3, 1.0], FULL), A()),
    ('rear', 'wide', cam([.3, 6.1, 1.0], FULL), A()),
    ('three_q', 'wide', cam([1.6, .6, 1.1], FULL, 38), A(emotion='smile')),
    ('medium', 'medium', cam([.35, 1.3, 1.15], [0, 3, 1.0], 45, 4., [0, 2.86, 1.26]), A(clip='Idle_Talking_Loop', emotion='smile', talk=True)),
    ('face', 'close', cam([.25, 1.75, 1.3], FACE, 55, 2.8, [0, 2.86, 1.26]), A()),
    ('hair', 'close', cam([.55, 2.15, 1.65], [0, 3, 1.36], 60, 2.8, [.05, 2.92, 1.4]), A()),
    ('clothing', 'close', cam([.3, 2.1, .95], [0, 3, .75], 60, 2.8, [0, 2.86, .8]), A()),
    ('shoes', 'close', cam([.6, 1.9, .32], [0, 3, .12], 42, 2.8, [.06, 2.82, .06]), A()),
] + [(e, 'close', cam([.25, 1.75, 1.3], FACE, 55, 2.8, [0, 2.86, 1.26]), A(emotion=e)) for e in ('happy', 'angry', 'shocked', 'sad')] + [
    ('walk', 'wide', cam([2.4, 1.3, 1.0], FULL, 35), A(clip='Walk_Loop', emotion='smile', phase='peak', peak_bone='foot_l')),
    ('run', 'wide', cam([2.4, 1.3, 1.0], FULL, 35), A(clip='Sprint_Loop', emotion='determined', phase='peak', peak_bone='foot_l')),
    ('punch', 'two_shot', cam([.35, .3, 1.0], [0, 3, .8], 30),
     [dict(who='ace', pos=[-.5, 3, 0], yaw=-90, clip='Punch_Cross', phase='peak', emotion='angry'),
      dict(who='blu', pos=[.55, 3, 0], yaw=90, clip='Hit_Chest', phase=.3, emotion='shocked')]),
]
loc = dict(ref['locations'][0], time_of_day='sunny')
shots = [{"id": f'hero_{v}', "location": loc['id'], "type": typ, "start": i, "dur": 1, "camera": c, "actors": a}
         for i, (v, typ, c, a) in enumerate(views)]
res = [int(x) for x in sys.argv[1].split('x')] if len(sys.argv) > 1 else [540, 960]
out = dict(version=1, meta=dict(title='hero showcase', fps=24, quality='final', res=res),
           characters=[chars['ace'], chars['blu']], locations=[loc], shots=shots)
json.dump(out, open('scenes/hero_showcase.json', 'w'), indent=1); print(len(shots), 'shots')
