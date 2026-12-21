"""Real-world prop kit (verified via --builds sheet). usage: python3 -I props.py <project_dir>"""
import json, sys
OUT = sys.argv[1]
def P(name, size, at, colour, look='plain', **k):
    d = {'name': name, 'size': size, 'at': at, 'colour': colour, 'look': look}; d.update(k); return d
def save(n, about, parts): json.dump({'about': about, 'parts': parts}, open(f'{OUT}/builds/{n}.json', 'w'), indent=1)
WOOD, DARK, IRON, STRAW = '#8a5a2e', '#5a3a1e', '#3a3d44', '#d9b24a'
# market cart: bed, 4 side rails, two big spoked-disc wheels, shafts
save('cart', 'wooden hand cart with round wheels', [
 P('bed', [1.3, 0.12, 1.9], [0, 0.62, 0], WOOD, 'wood'),
 P('rail', [0.06, 0.4, 1.9], [0.62, 0.86, 0], DARK, 'wood', pair=True),
 P('front', [1.3, 0.4, 0.06], [0, 0.86, 0.92], DARK, 'wood'),
 P('back', [1.3, 0.4, 0.06], [0, 0.86, -0.92], DARK, 'wood'),
 P('axle', [1.5, 0.08, 0.08], [0, 0.45, 0.1], IRON, 'metal'),
 P('wheel', [0.1, 0.9, 0.9], [0.72, 0.45, 0.1], '#a8763e', 'wood', shape='wheel', kind='wheel', pair=True),
 P('rim', [0.07, 1.0, 1.0], [0.72, 0.45, 0.1], IRON, 'metal', shape='wheel', kind='wheel', pair=True),
 P('hub', [0.14, 0.16, 0.16], [0.76, 0.45, 0.1], IRON, 'metal', shape='ball', pair=True),
 P('shaft', [0.06, 0.06, 1.5], [0.4, 0.6, 1.6], DARK, 'wood', pair=True),
 P('sacks', [0.7, 0.4, 0.7], [0, 0.88, -0.3], '#c9b68a', 'cloth', shape='ball'),
 P('crate', [0.5, 0.4, 0.5], [0.2, 0.88, 0.45], WOOD, 'wood')])
save('haystack', 'round haystack with a pitchfork', [
 P('base', [2.0, 1.2, 2.0], [0, 0.6, 0], STRAW, 'cloth', shape='cylinder'),
 P('top', [1.9, 1.2, 1.9], [0, 1.45, 0], '#e0bd58', 'cloth', shape='ball'),
 P('fork', [0.05, 1.6, 0.05], [0.9, 0.9, 0.5], DARK, 'wood', turn=[0, 0, -10]),
 P('tines', [0.28, 0.05, 0.05], [1.0, 1.7, 0.5], IRON, 'metal')])
save('chest', 'iron-bound treasure chest', [
 P('box', [0.9, 0.5, 0.55], [0, 0.25, 0], WOOD, 'wood'),
 P('lid', [0.92, 0.3, 0.57], [0, 0.62, 0], '#7a4a22', 'wood', shape='cylinder', turn=[0, 0, 90]),
 P('band', [0.1, 0.52, 0.58], [0.3, 0.26, 0], IRON, 'metal', pair=True),
 P('lock', [0.12, 0.14, 0.04], [0, 0.52, 0.29], '#d9a521', 'metal')])
save('torch', 'wall/standing torch with iron cup', [
 P('pole', [0.08, 1.7, 0.08], [0, 0.85, 0], DARK, 'wood'),
 P('cup', [0.2, 0.16, 0.2], [0, 1.72, 0], IRON, 'metal', shape='cylinder'),
 P('flame', [0.2, 0.3, 0.2], [0, 1.95, 0], '#ff9a2a', 'glow', shape='cone')])
save('milestone', 'stone road marker', [
 P('stone', [0.5, 0.9, 0.22], [0, 0.45, 0], '#9a948a', 'stone', round=0.3),
 P('cap', [0.52, 0.12, 0.24], [0, 0.95, 0], '#8a847a', 'stone', shape='ball')])
