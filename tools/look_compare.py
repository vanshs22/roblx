#!/usr/bin/env python3
"""Reference-vs-ours look metrics. python3 tools/look_compare.py docs/showcase/reference_vs_ours.jpg [--grade]  (rows 1-4 refs, row 5 ours; 4 panels each)"""
import sys, os; sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'renderers/blender'))
import numpy as np; from PIL import Image; import rbx_look as K
im = np.asarray(Image.open(sys.argv[1]).convert('RGB')); Y = [22, 406, 790, 1174, 1558]; pw = im.shape[1] // 4; ph = 360
panels = lambda r: [im[Y[r]:Y[r] + ph, i * pw:(i + 1) * pw] for i in range(4)]
ref = K.summarize([K.metrics(p) for r in range(4) for p in panels(r)]); ours = [K.metrics(p) for p in panels(4)]; o = K.summarize(ours)
print('%-12s %8s %8s' % ('metric', 'REF', 'OURS'));
for k in ref: print('%-12s %8.3f %8.3f' % (k, ref[k], o[k]))
print('gate(ours raw):', K.look_gate(o, ref))
if '--grade' in sys.argv:
    for mood in ('neutral', 'joy', 'dusk'):
        g = K.summarize([K.metrics(K.grade(p, K.MOODS[mood])) for p in panels(4)]); print('graded', mood, {k: round(g[k], 3) for k in ('contrast', 'sat', 'std', 'dark', 'bright')}, K.look_gate(g, ref))
    Image.fromarray(np.concatenate([np.concatenate(panels(4), 1), np.concatenate([K.grade(p, K.MOODS['joy']) for p in panels(4)], 1)], 0)).save(os.path.join(os.path.dirname(sys.argv[1]) or '.', 'grade_test.jpg'))
