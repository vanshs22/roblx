"""Central art direction. AD = parsed art_direction.json. clamp_look() pulls any look into the house style (no bpy needed)."""
import json, os
AD = json.load(open(os.path.join(os.path.dirname(os.path.abspath(__file__)), 'art_direction.json')))
C = AD['character']

def _cl(v, r): return max(r[0], min(r[1], v))

def clamp_look(look):
    """Return a copy of look with every numeric knob inside the art-direction range, vocabulary checked. Raises ValueError on unknown vocabulary."""
    L = dict(look); V = AD['vocab']
    if L.get('top', 'tshirt') not in V['tops'] + ['duck_hoodie']: raise ValueError('top ' + str(L.get('top')))
    if L.get('bottom', 'pants') not in V['bottoms']: raise ValueError('bottom ' + str(L.get('bottom')))
    if L.get('hair', {}).get('style', 'short') not in V['hair_styles']: raise ValueError('hair style')
    for a in L.get('accessories', []):
        if a not in V['accessories']: raise ValueError('accessory ' + a)
    if 'head' in L:
        hs = C['head_scale']; L['head'] = [_cl(L['head'][0], hs['w']), _cl(L['head'][1], hs['h']), _cl(L['head'][2], hs['d'])]
    if 'limb' in L: L['limb'] = [_cl(x, C['limb_scale']) for x in L['limb']]
    if 'height' in L: L['height'] = _cl(L['height'], C['height_scale'])
    for k, r in (('eye_gap', 'eye_gap'), ('eye_s', 'eye_scale'), ('brow_t', 'brow_thickness'), ('mouth_w', 'mouth_width')):
        if k in L: L[k] = _cl(L[k], C[r])
    return L
