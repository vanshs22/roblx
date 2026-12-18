# Builds scenes/kits.json: one establishing shot per reusable environment kit (ace for scale). `python3 scenes/gen_kits.py [layer] [tod] [kit,kit]`
import json, sys
layer = int(sys.argv[1]) if len(sys.argv) > 1 else 8; tod = sys.argv[2] if len(sys.argv) > 2 else 'sunny'
only = sys.argv[3].split(',') if len(sys.argv) > 3 else None
ref = json.load(open('scenes/ref_match.json')); ace = [c for c in ref['characters'] if c['id'] == 'ace']
cam = lambda p, t, l: dict(pos=p, target=t, lens=l, move='static')
K = {  # kit -> (camera, ace position)
 'school': (cam([0, -5.5, 1.7], [0, 9, 3.5], 22), [1.5, 4]),
 'residential': (cam([-5, -6.4, 1.7], [4, 14, 2.6], 24), [-1, -5.4]),
 'urban': (cam([-30, -4, 1.8], [10, 3, 6.5], 24), [-24, -6.7]),
 'shops': (cam([-12, -6.5, 1.7], [2, 8, 2.6], 24), [-7, -4]),
 'house_interior': (cam([0, -4.5, 1.5], [0, 3, 1.35], 22), [1.2, 2.2]),
 'park': (cam([-6, -10, 2.0], [4, 16, 2.4], 26), [-1, -1]),
 'sports': (cam([0, -15, 3], [0, 14, 2], 24), [-3, 4]),
 'fantasy': (cam([-7, -6, 2.4], [0, 22, 6], 26), [2, 6]),
}
locs, shots = [], []
for i, (k, (c, ap)) in enumerate([x for x in K.items() if not only or x[0] in only]):
    lid = k; kid = 'env.rbx_' + k
    locs.append(dict(id=lid, kit=kid, time_of_day=tod, layer=layer, seed=7))
    shots.append(dict(id=f'kit_{k}', location=lid, type='wide', start=i, dur=1, camera=c, actors=[dict(who='ace', pos=[ap[0], ap[1], 0], yaw=180 if k != 'house_interior' else 200, clip='Idle_Loop', emotion='happy')]))
if layer < 8 or tod != locs[0]['time_of_day']: pass
out = dict(version=1, meta=dict(title='environment kits', fps=24, quality='final', res=[540, 960]), characters=ace, locations=locs, shots=shots)
json.dump(out, open('scenes/kits.json', 'w'), indent=1); print(len(shots), 'shots, layer', layer)
