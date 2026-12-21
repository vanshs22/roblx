import sys, os, numpy as np; sys.path.insert(0, os.path.join(os.path.dirname(__file__), '../../renderers/blender')); import rbx_look as K
flat = np.full((96, 54, 3), 170, np.uint8); flat[..., 2] = 200
m0 = K.metrics(flat); g = K.grade(flat, K.mood_for(None, 'sunny', 'angry')); m1 = K.metrics(g)
assert g.shape == flat.shape and g.dtype == np.uint8
assert m1['mean'] < m0['mean'], 'grade must darken flat daylight'
assert K.mood_for({'type': 'close'}, 'sunny', None)['fmul'] < K.mood_for({'type': 'wide'}, 'sunny', None)['fmul']
assert K.fstop(2.0, 85) < K.fstop(10, 35)
ref = dict(contrast=.56, std=.185, dark=.21); assert K.look_gate(dict(contrast=.1, std=.02, dark=0, bright=0), ref), 'flat frame must fail the look gate'
print('RESULT PASS')
