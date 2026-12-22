import json, math, sys
OUT = sys.argv[1]
STEEL, STEEL2, GOLD, BLUE, RED, LEATH = '#b8c2d0', '#8e99a9', '#d9a521', '#23459a', '#a82424', '#5b3a22'
def P(name, size, at, colour, look='plain', **k):
    d = {'name': name, 'size': size, 'at': at, 'colour': colour, 'look': look}; d.update(k); return d
def save(n, about, parts):
    json.dump({'about': about, 'ground': False, 'parts': parts}, open(f'{OUT}/builds/{n}.json', 'w'), indent=1)
def rot(y, z, a):  # tilt a degrees: +y axis leans toward +z
    r = math.radians(a); return y*math.cos(r) - 0*0, y*math.sin(r)

# helmet: sallet, hugs the 0.44x0.48x0.41 head. origin = head origin
save('helmet', 'open-face sallet: dome, brow flange, neck tail, cheek plates, nose bar, crest', [
 P('band', [0.50, 0.12, 0.52], [0, 0.40, -0.005], STEEL, 'metal', shape='cylinder'),
 P('dome', [0.49, 0.26, 0.51], [0, 0.46, -0.01], STEEL, 'metal', shape='ball'),
 P('flange', [0.55, 0.03, 0.57], [0, 0.345, 0.0], GOLD, 'metal', round=0.5),
 P('tail', [0.46, 0.16, 0.10], [0, 0.36, -0.27], STEEL2, 'metal', round=0.3),
 P('cheek', [0.035, 0.18, 0.2], [0.235, 0.27, 0.06], STEEL, 'metal', pair=True, round=0.3),
 P('nose', [0.035, 0.15, 0.03], [0, 0.27, 0.235], STEEL2, 'metal'),
 P('crest', [0.05, 0.1, 0.4], [0, 0.6, -0.02], RED, 'cloth', round=0.4)])
# breastplate: torso 0.66x0.66x0.33, origin at hips -> chest centre y 0.36
save('breastplate', 'plate cuirass with gold trim, belt, tassets over blue tabard', [
 P('plate', [0.72, 0.52, 0.40], [0, 0.0, 0.0], STEEL, 'metal', round=0.3),
 P('ridge', [0.03, 0.46, 0.04], [0, 0.0, 0.215], GOLD, 'metal'),
 P('belt', [0.74, 0.08, 0.42], [0, -0.30, 0.0], LEATH, 'wood'),
 P('tabard', [0.46, 0.62, 0.025], [0, -0.58, 0.215], BLUE, 'cloth', kind='loose', round=0.1),
 P('cross_v', [0.07, 0.40, 0.012], [0, -0.52, 0.235], GOLD, 'cloth'),
 P('cross_h', [0.24, 0.07, 0.012], [0, -0.45, 0.235], GOLD, 'cloth')])
save('pauldron', 'rounded shoulder plate with gold rim', [
 P('cap', [0.40, 0.2, 0.44], [0, 0.0, 0.0], STEEL, 'metal', round=0.4)])
save('vambrace', 'forearm guard', [P('tube', [0.40, 0.30, 0.40], [0, 0.0, 0.0], STEEL, 'metal', round=0.3)])
save('gauntlet', 'hand guard', [P('fist', [0.38, 0.17, 0.38], [0, 0.0, 0.0], STEEL2, 'metal', round=0.4)])
save('greave', 'shin guard + boot cuff', [P('shin', [0.38, 0.34, 0.40], [0, 0.0, 0.015], STEEL, 'metal', round=0.3)])
# cape: hangs from shoulders behind
save('cape', 'red cape with gold clasp collar', [
 P('collar', [0.72, 0.1, 0.42], [0, 0.0, -0.01], RED, 'cloth', round=0.4),
 P('drape', [0.64, 1.05, 0.05], [0, -0.58, -0.22], RED, 'cloth', kind='loose', round=0.1),
 P('fall', [0.10, 0.95, 0.34], [0.37, -0.5, -0.1], RED, 'cloth', pair=True, kind='loose', round=0.2),
 P('clasp', [0.09, 0.09, 0.04], [0, 0.0, 0.22], GOLD, 'metal', round=0.4)])
# sword: origin = grip centre. The blade stands across the fist, as a sword does: it points ahead when the arm hangs
# and up when the arm is raised. A = degrees from straight along the forearm.
A = float(sys.argv[2]) if len(sys.argv) > 2 else 102
def sw(name, size, y, colour, look, **k):
    dy, dz = y*math.cos(math.radians(A)), y*math.sin(math.radians(A))
    return P(name, size, [0, dy, dz], colour, look, turn=[A, 0, 0], **k)
save('sword', 'arming sword in a gauntlet, blade across the fist', [
 sw('grip', [0.05, 0.2, 0.05], 0.0, LEATH, 'wood'),
 P('fist', [0.27, 0.2, 0.27], [0, 0, 0.0], STEEL2, 'metal', round=0.4),
 sw('guard', [0.30, 0.045, 0.08], 0.16, GOLD, 'metal'),
 sw('pommel', [0.08, 0.08, 0.08], -0.17, GOLD, 'metal', shape='ball'),
 sw('blade', [0.095, 0.66, 0.026], 0.51, '#9fb0c6', 'metal', round=0.4),
 sw('tip', [0.095, 0.16, 0.026], 0.92, '#9fb0c6', 'metal', shape='cone'),
 sw('fuller', [0.024, 0.5, 0.032], 0.45, '#4f5b6c', 'metal')])
# sword_belt: the same sword at rest in its scabbard, before the left thigh where the arm does not hide it
def sb(name, size, y, colour, look, **k):   # y = metres down the scabbard from its mouth
    a = math.radians(24); return P(name, size, [y*math.sin(a), -y*math.cos(a), 0], colour, look, turn=[0, 0, 24], **k)
save('sword_belt', 'sheathed sword that hangs from the belt', [
 sb('grip', [0.055, 0.17, 0.055], -0.15, LEATH, 'wood'),
 sb('guard', [0.26, 0.045, 0.06], -0.05, GOLD, 'metal'),
 sb('pommel', [0.085, 0.085, 0.085], -0.26, GOLD, 'metal', shape='ball'),
 sb('scabbard', [0.11, 0.56, 0.05], 0.27, LEATH, 'wood', round=0.4),
 sb('mouth', [0.125, 0.07, 0.06], 0.01, GOLD, 'metal'),
 sb('chape', [0.12, 0.1, 0.06], 0.53, GOLD, 'metal', round=0.4)])
# shield: heater, origin = forearm centre, sits on the outside of the left forearm
save('shield', 'heater shield, blue field gold cross, steel rim', [
 P('face', [0.06, 0.58, 0.44], [0, 0.0, 0.0], BLUE, 'cloth', round=0.25),
 P('boss', [0.1, 0.12, 0.12], [0.05, 0.05, 0.0], GOLD, 'metal', shape='ball'),
 P('bar_v', [0.012, 0.5, 0.08], [0.035, 0.0, 0.0], GOLD, 'cloth'),
 P('bar_h', [0.012, 0.08, 0.36], [0.035, 0.08, 0.0], GOLD, 'cloth')])
