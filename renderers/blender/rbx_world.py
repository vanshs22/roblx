"""Extended kit library (exteriors): streets (city, commercial, alley, intersection, entrance, parking, medieval village), school courtyard/court,
football ground, stadium, arena, stage, castle, fantasy forest, mountain, cave, garden. Registered into rbx_kits.KITS.
Facades face -Y. Every kit is seeded (x.r) and uses the dressing system, so no two builds repeat and props respect story paths/cameras."""
import bpy, math
import rbx_char as C
import rbx_nature, rbx_tex, rbx_arch, rbx_props
from rbx_kits import kit, tree_at, car, lamp, house, fence, Ctx
from rbx_dress import Dresser
from rbx_arch import TB, Batch

def floor(x, name, c, size, tex, rgb, scale=1., role='ground', rough=None):
    return TB(x, name, c, size, tex, rgb, 'xy', scale, rough, bevel=0, role=role)

def sky_ground(x, rgb=(.4, .55, .3), tex='grass'):
    floor(x, 'ground', (0, 0, -.12), (400, 400, .2), tex, rgb, 1.)

def mirror_row(x, y, fn):
    """Build fn() facing -Y around the origin, then flip it to face +Y at depth y (for the reverse side of a street)."""
    n0 = len(x.objs); fn(); piv = bpy.data.objects.new('mirror', None); bpy.context.collection.objects.link(piv); piv.location = (0, y, 0); piv.rotation_euler.z = math.pi
    for o in x.objs[n0:]: o.parent = piv
    x.objs.append(piv)

def road_x(x, y, w, x0=-60, x1=60, lane='yellow', cross=None):
    L = x1 - x0; xm = (x0 + x1) / 2
    floor(x, 'road', (xm, y, .01), (L, w, .06), 'asphalt', (.2, .2, .22), 1.)
    for s in (-1, 1):
        x.B('curb', (xm, y + s * (w / 2 + .1), .09), (L, .22, .18), 'curb', (.72, .72, .7), .8, bevel=.01)
        floor(x, 'sidewalk', (xm, y + s * (w / 2 + 1.9), .05), (L, 3.4, .1), 'pavers', (.7, .68, .64), 1., 'sidewalk')
        if x.detail(): floor(x, 'edgeline', (xm, y + s * (w / 2 - .45), .045), (L, .12, .01), 'concrete', (.95, .95, .92), 1., 'line')
    if x.detail():
        lc = (.95, .8, .2) if lane == 'yellow' else (.95, .95, .95)
        for k in range(int(L / 4)): x.B('dash', (x0 + 2 + k * 4, y, .05), (2.2, .15, .01), 'line', lc, .6, bevel=0)
    for cxp in (cross or []):  # zebra crossing
        for k in range(int(w / .9)): x.B('zebra', (cxp, y - w / 2 + .5 + k * .9, .05), (3.2, .5, .01), 'line', (.95, .95, .95), .7, bevel=0)

def street_props(x, d, y_side, kinds, x0, x1, tag='street'):
    d.line('lamp_post', y_side, x0 + 4, x1 - 4, 14, 0., jitter=1)
    for nm in kinds: d.line(nm, y_side + x.r(-.4, .4), x0 + x.r(0, 6), x1, x.r(11, 17), x.r(-.3, .3), jitter=4)

def build_street(x, styles, floors=(2, 4), width=8., props=('bench', 'bin', 'hydrant', 'bike', 'planter', 'sign_post'), cars=True, crossings=True, south=True, tree_kinds=('oak', 'poplar', 'blossom')):
    sky_ground(x, (.45, .46, .46), 'concrete'); road_x(x, 0, width, cross=[x.r(-20, 20)] if crossings else None)
    ys = width / 2 + 3.8
    rbx_arch.row(x, ys + 1, -45, 45, styles, floors)
    if south: mirror_row(x, -ys - 1, lambda: rbx_arch.row(x, 0, -45, 45, styles, floors))
    d = Dresser(x, (-40, 40, -ys - 1, ys + 1)); d.circles += [(0, 0, 0)] if False else []
    street_props(x, d, ys - 1.5, props, -40, 40)
    street_props(x, d, -ys + 1.5, props, -40, 40)
    for px in (x.r(-30, -12), x.r(-4, 8), x.r(14, 32)):
        if x.r() < .5: tree_at(x, px, ys - 2.5, x.pick(tree_kinds), x.r(.7, 1.0))
    if cars:
        for k in range(int(x.r(3, 6))):
            px = x.r(-38, 38); side = x.pick([-1, 1]); yaw = 0. if side < 0 else math.pi
            if d.free(px, side * (width / 2 - 1.5), 2.4): car(x, px, side * (width / 2 - 1.6), yaw); d.circles.append((px, side * (width / 2 - 1.6), 2.4))
    if x.r() < .6 and d.free(x.r(-30, 30), width / 2 - 1.6, 2.8): d.place('van', x.r(-30, 30), width / 2 - 1.6, math.pi)
    return d

@kit
def city_street(x, loc): build_street(x, ['apartment', 'brick_school', 'shop', 'apartment'], (3, 6))
@kit
def commercial_street(x, loc): build_street(x, ['shop', 'shop', 'apartment', 'brick_school'], (2, 4), props=('bench', 'bin', 'planter', 'sign_post', 'stall'))
@kit
def alley(x, loc):
    sky_ground(x, (.3, .3, .32), 'concrete'); floor(x, 'alley', (0, 4, .02), (120, 5.5, .06), 'asphalt', (.17, .17, .19), 1.)
    mirror_row(x, 11., lambda: rbx_arch.row(x, 0, -45, 45, ['brick_school', 'shop', 'apartment'], (3, 5), d=8.)); rbx_arch.row(x, -1.2, -45, 45, ['brick_school', 'shop', 'apartment'], (3, 5), d=8.)
    d = Dresser(x, (-30, 30, -1, 10))
    for k in range(int(x.r(5, 9))):
        px = x.r(-25, 25); d.place('bin', px, x.r(.8, 1.5), 0.); d.place('crate', px + 1.4, x.r(.8, 1.6), x.r()); d.place('bike', x.r(-25, 25), x.r(.9, 1.4), 1.57)
    d.line('lamp_post', 1.2, -24, 24, 12, 0.); d.place('sign_post', x.r(-10, 10), 1.0)
    # neon strips
    for k in range(int(x.r(4, 8))): x.B('neon', (x.r(-25, 25), -.6, x.r(3.5, 6.5)), (x.r(1.5, 3.), .08, .14), 'neon', x.pick([(.2, 1, .9), (1, .2, .7), (1, .6, .1)]), kind='emit')
@kit
def intersection(x, loc):
    sky_ground(x, (.45, .46, .46), 'concrete'); road_x(x, 0, 8, cross=[-8, 8]); floor(x, 'road2', (0, 0, .015), (8, 90, .06), 'asphalt', (.2, .2, .22), 1.)
    for sx in (-1, 1):
        rbx_arch.row(x, 9., 5 + (0 if sx > 0 else -60), 55 if sx > 0 else -5, ['apartment', 'shop', 'brick_school'], (3, 5))
        for k in range(int(x.r(2, 4))): x.place if False else None
    d = Dresser(x, (-30, 30, -10, 10))
    for sx in (-1, 1):
        for sy in (-1, 1): rbx_props.CATALOG['traffic_light'][0](x, sx * 5.3, sy * 5.3, 0.)
    mirror_row(x, -9., lambda: rbx_arch.row(x, 0, 5, 55, ['apartment', 'shop'], (3, 5))); mirror_row(x, -9., lambda: rbx_arch.row(x, 0, -55, -5, ['shop', 'brick_school'], (3, 5)))
@kit
def building_entrance(x, loc):
    sky_ground(x, (.4, .55, .3)); floor(x, 'plaza', (0, 3, .02), (46, 12, .06), 'pavers', (.72, .7, .66), 1.5, 'sidewalk')
    rbx_arch.facade(x, 0, 9, 24, 4, 'brick_school', 10., True, sign=True)
    for sx in (-1, 1):
        rbx_arch.facade(x, sx * 22, 9, 16, x.pick([3, 4]), x.pick(['brick_school', 'apartment']), 10.)
        for k in range(3): rbx_props.CATALOG['planter'][0](x, sx * (4 + k * 3), 7.3)
    d = Dresser(x, (-20, 20, -6, 8)); d.line('lamp_post', 2.5, -16, 16, 8); d.place('bench', -6, 4, 0.); d.place('bench', 6, 4, 0.); d.place('bin', 9.5, 3.5, 0.)
    for px in (-14, 14): tree_at(x, px, 5, 'oak', 1.0)
    x.B('steps_runway', (0, 6.8, .03), (6, 3, .06), 'sidewalk', (.8, .78, .72), .8, bevel=.01)
@kit
def parking_area(x, loc):
    sky_ground(x, (.4, .5, .3)); floor(x, 'lot', (0, 6, .02), (60, 30, .06), 'asphalt', (.22, .22, .24), 1.)
    for k in range(12): x.B('bay', (-24 + k * 4.4, 4, .06), (.12, 5, .01), 'line', (.95, .95, .95), .6, bevel=0); x.B('bay', (-24 + k * 4.4, 12, .06), (.12, 5, .01), 'line', (.95, .95, .95), .6, bevel=0)
    d = Dresser(x, (-28, 28, 0, 16))
    for k in range(11):
        for y0 in (4, 12):
            if x.r() < .6: car(x, -22 + k * 4.4, y0, math.pi / 2)
    d.line('lamp_post', 8, -24, 24, 14, 0.); rbx_arch.row(x, 22, -30, 30, ['apartment', 'shop'], (2, 4))
    for px in (-27, 27): tree_at(x, px, 8, 'poplar', 1.0)
@kit
def medieval_village(x, loc):
    sky_ground(x, (.4, .5, .3)); floor(x, 'cobbles', (0, 4, .02), (120, 16, .08), 'cobble', (.62, .58, .5), 1., 'road')
    rbx_arch.row(x, 10, -48, 48, ['timber', 'timber', 'timber'], (2, 3), gap=(0, 1.5)); mirror_row(x, -4, lambda: rbx_arch.row(x, 0, -48, 48, ['timber', 'timber'], (2, 3), gap=(0, 1.5)))
    d = Dresser(x, (-30, 30, -2, 9))
    for px in (-14, 1, 15): d.place('stall', px + x.r(-2, 2), x.r(5, 7), x.r(-.3, .3))
    d.cluster(['crate', 'barrel'], x.r(-20, 20), 8.4, 5, 3.); d.line('banner', 8.8, -22, 22, 11, 0.); d.line('torch', 8.4, -24, 24, 9, 0.)
    x.cyl('well', (x.r(-6, 6), 3.5, .5), 1.0, 1., 'stone', (.6, .58, .55), v=18)
    n = 22; bt = Batch(x); cols = [bt.use('flag%d' % k, x.m('flag%d' % k, c, .8)) for k, c in enumerate([(.9, .2, .2), (.95, .8, .2), (.2, .5, .85), (.3, .7, .35), (.95, .95, .9)])]
    for k in range(n):  # bunting strung across the street
        px = -30 + k * 2.8; zz = 5.8 - .6 * math.sin(k / n * math.pi * 6) * 0 - 1.1 * math.sin((k % 7) / 7 * math.pi)
        bt.box(cols[k % 5], (px, 4.2, zz), (.4, .04, .5), rot=(0, 0, 0.0))
    bt.flush('bunting')
    for px in (-30, 26): tree_at(x, px, 12, 'oak', 1.2)
@kit
def school_courtyard(x, loc):
    sky_ground(x, (.4, .52, .3)); floor(x, 'yard', (0, 5, .02), (44, 28, .06), 'pavers', (.72, .7, .66), 1.4, 'sidewalk')
    rbx_arch.facade(x, 0, 18, 30, 4, 'brick_school', 12., True, sign=True); rbx_arch.facade(x, -26, 18, 18, 3, 'brick_school', 12.); rbx_arch.facade(x, 26, 18, 18, 3, 'brick_school', 12.)
    floor(x, 'lawn', (-12, 8, .04), (8, 6, .05), 'grass', (.35, .55, .25), 1.); floor(x, 'lawn', (12, 8, .04), (8, 6, .05), 'grass', (.35, .55, .25), 1.)
    d = Dresser(x, (-18, 18, -4, 15)); d.place('bench', -12, 5, 0.); d.place('bench', 12, 5, 0.); d.line('bin', 1.5, -16, 16, 12); d.line('lamp_post', 3, -15, 15, 10); d.cluster(['bike'], -16, 12, 3, 1.5)
    for px in (-16, -6, 7, 16): tree_at(x, px, x.r(11, 14), x.pick(['oak', 'blossom', 'poplar']), x.r(.8, 1.1))
    for k in range(4): rbx_props.CATALOG['planter'][0](x, -4.5 + k * 3, 16.6)

def court_markings(x, cx, cy, w, d, line=(.95, .95, .95), key=(.93, .42, .2)):
    L = lambda c, s: x.B('line', (c[0], c[1], .045), (s[0], s[1], .01), 'line', line, .5, bevel=0)
    for dx in (-1, 1): L((cx + dx * w / 2, cy), (.14, d))
    for dy in (-1, 1): L((cx, cy + dy * d / 2), (w, .14))
    L((cx, cy), (w, .14)); x.cyl('circ', (cx, cy, .04), 2.2, .012, 'line', line); x.cyl('circ2', (cx, cy, .05), 2.05, .012, 'courtc', (.2, .55, .62))
    for dy in (-1, 1): x.B('key', (cx, cy + dy * (d / 2 - 2.9), .042), (4.8, 5.8, .01), 'key', key, .5, bevel=0); x.cyl('arc', (cx, cy + dy * (d / 2 - 5.8), .045), 3.2, .01, 'line', line)

@kit
def basketball_court(x, loc):
    sky_ground(x, (.4, .5, .3)); floor(x, 'apron', (0, 3, .015), (40, 30, .05), 'concrete', (.62, .62, .6), 1.5)
    floor(x, 'court', (0, 3, .04), (28, 15, .05), 'court', (.15, .5, .6), 1., 'court'); court_markings(x, 0, 3, 28, 15)
    for s in (-1, 1): rbx_props.CATALOG['hoop'][0](x, s * 13, 3, s * math.pi / 2 + math.pi / 2 if False else (math.pi / 2 if s > 0 else -math.pi / 2))
    rbx_arch.facade(x, 0, 19, 40, 4, 'brick_school', 12., True); rbx_arch.facade(x, -33, 19, 22, 3, 'brick_school', 12.); rbx_arch.facade(x, 33, 19, 22, 3, 'brick_school', 12.)
    d = Dresser(x, (-18, 18, -6, 16)); rbx_props.CATALOG['bleachers'][0](x, -8, 14.6, 0.) ; rbx_props.CATALOG['scoreboard'][0](x, 0, 17.5, 0.); d.line('bench', -4.2, -8, 8, 5.5, 0.); d.line('bin', -5.5, -10, 10, 10)
    for px in (-17, 17): tree_at(x, px, -1.5, 'oak', 1.1)
    fence(x, -20, 20, -6.5, 2.2, (.3, .32, .35))
@kit
def sports_ground(x, loc): basketball_court(x, loc)
@kit
def football_ground(x, loc):
    sky_ground(x, (.38, .52, .3)); floor(x, 'pitch', (0, 4, .02), (60, 36, .05), 'grass', (.28, .55, .22), .8, 'grass')
    for k in range(10): x.B('mow', (-27 + k * 6, 4, .05), (3, 36, .01), 'mow', (.31, .6, .25), .9, bevel=0)
    court_markings(x, 0, 4, 60, 36, key=(.28, .55, .22)) if False else None
    for dx in (-1, 1): x.B('line', (dx * 30, 4, .06), (.15, 36, .01), 'line', (.95, .95, .95), .5, bevel=0)
    for dy in (-1, 1): x.B('line', (0, 4 + dy * 18, .06), (60, .15, .01), 'line', (.95, .95, .95), .5, bevel=0)
    x.B('line', (0, 4, .06), (.15, 36, .01), 'line', (.95, .95, .95), .5, bevel=0); x.cyl('circ', (0, 4, .055), 5, .012, 'line', (.95, .95, .95))
    for s in (-1, 1): rbx_props.CATALOG['goal'][0](x, s * 29.5, 4, math.pi / 2)
    bowl(x, 0, 4, 40, 26, 7, crowd=.7, gate=False)
@kit
def stadium(x, loc):
    sky_ground(x, (.4, .45, .4), 'concrete'); floor(x, 'pitch', (0, 6, .02), (70, 40, .05), 'grass', (.25, .52, .2), .8, 'grass'); x.B('line', (0, 6, .06), (.15, 40, .01), 'line', (.95, .95, .95), .5, bevel=0)
    bowl(x, 0, 6, 50, 32, 12, crowd=.9, gate=False); [rbx_props.CATALOG['goal'][0](x, s * 34, 6, math.pi / 2) for s in (-1, 1)]
    for s in (-1, 1):
        for t in (-1, 1): x.cyl('flood', (s * 46, 6 + t * 30, 14), .25, 28, 'pole', (.6, .6, .65)); x.B('lamps', (s * 46, 6 + t * 30, 28.5), (4, .6, 2), 'flood', (1, .98, .85), kind='emit')
@kit
def arena(x, loc):
    sky_ground(x, (.7, .62, .45), 'sand'); floor(x, 'sand', (0, 6, .02), (60, 40, .06), 'sand', (.82, .7, .5), 1., 'ground')
    for k in range(3): x.cyl('ring', (0, 6, .07 + k * .001), 5 + k * 5, .01, 'ring', (.92, .82, .6) if k % 2 == 0 else (.2, .35, .65))
    bowl(x, 0, 6, 34, 26, 11, crowd=1., gate=True, wall=(.85, .72, .5))
    for dx in (-14, -7, 7, 14): rbx_props.CATALOG['banner'][0](x, dx, -11, 0.)
@kit
def stage(x, loc):
    sky_ground(x, (.2, .2, .22), 'concrete'); x.B('stage', (0, 8, .5), (16, 7, 1.0), 'wood', (.45, .3, .2), .5); floor(x, 'deck', (0, 8, 1.02), (15.6, 6.6, .05), 'wood', (.55, .38, .24), 1., 'wood')
    x.B('curtain', (0, 11.6, 5), (16, .3, 9), 'curtain', (.55, .08, .12), .9); [x.B('drape', (dx, 11.3, 5), (1.2, .5, 9), 'curtain2', (.4, .05, .1), .9) for dx in (-7.5, 7.5)]
    x.B('truss', (0, 9, 8.5), (16, .4, .4), 'metal', (.6, .6, .65), kind='metal')
    for k in range(7): x.B('spot', (-6 + k * 2, 9, 8.1), (.5, .5, .5), 'spotc', x.pick([(1, .3, .5), (.3, .6, 1), (1, .8, .2)]), kind='emit')
    for s in (-1, 1): x.B('speaker', (s * 9, 6.5, 1.8), (1.2, 1., 1.6), 'spk', (.08, .08, .1)); x.B('speaker', (s * 9, 6.5, 3.2), (1.0, .8, 1.2), 'spk', (.08, .08, .1))
    bt = Batch(x); cm = [bt.use('aud%d' % k, x.m('aud%d' % k, c, .8)) for k, c in enumerate([(.9, .3, .3), (.3, .5, .9), (.95, .8, .2), (.3, .7, .4), (.8, .5, .8)])]
    for r in range(6):
        for c in range(-12, 13):
            if x.r() < .9: h = x.r(1.1, 1.5); bt.box(cm[int(x.r(0, 5)) % 5], (c * .8 + x.r(-.1, .1), -4 - r * 1.1, h / 2), (.5, .4, h))
    bt.flush('audience')

def bowl(x, cx, cy, rx, ry, h, crowd=.8, gate=False, wall=(.7, .7, .72)):
    """Stands as ring of tiered rows around an oval; crowd = proportion of seats filled with coloured spectators."""
    bt = Batch(x); st = bt.use('stand', x.m('stand', wall, .85)); cm = [bt.use('sp%d' % k, x.m('sp%d' % k, c, .8)) for k, c in enumerate([(.9, .3, .3), (.3, .5, .9), (.95, .8, .2), (.3, .7, .4), (.8, .5, .8), (.95, .95, .95), (.9, .5, .2)])]
    tiers = int(h / .9)
    for t in range(tiers):
        a_n = int((2 * math.pi * (rx + t)) / 1.0 * .5)
        for k in range(a_n):
            a = 2 * math.pi * k / a_n
            if gate and abs(math.sin(a)) < .12 and math.cos(a) < 0 and False: continue
            px, py = cx + math.cos(a) * (rx + t * 1.0 + 2), cy + math.sin(a) * (ry + t * 1.0 + 2)
            if gate and math.sin(a) < -.93: continue  # opening for the gate
            bt.box(st, (px, py, t * .9 + .25), (1.2, 1.2, .5 + t * .0 + .45 * 0), rot=(0, 0, a + math.pi / 2))
            if x.r() < crowd: bt.box(cm[int(x.r(0, 7)) % 7], (px + x.r(-.15, .15), py, t * .9 + .85), (.45, .35, .7), rot=(0, 0, a + math.pi / 2))
    bt.flush('bowl')
    if gate: rbx_arch.gate_arch(x, cx, cy - ry - 3, 7, 5.5, wall); x.B('wallring', (cx, cy - ry - 2, 1.4), (rx * 2 + 6, .8, 2.8), 'stone', wall, .9, bevel=.02) if False else None
    x.B('rail', (cx, cy + 0, .5), (.01, .01, .01), 'stone', wall, bevel=0)

@kit
def castle(x, loc):
    sky_ground(x, (.4, .52, .3)); floor(x, 'courtyard', (0, 2, .02), (50, 30, .06), 'stone_block', (.72, .68, .6), 1.4, 'sidewalk')
    wall = (.86, .74, .52); x.B('curtain', (0, 18, 4), (46, 2.5, 8), 'stone', wall, .9)
    for dx in (-22, 22): rbx_arch.tower(x, dx, 18, 3.6, 16, wall, (.2, .32, .65))
    rbx_arch.gate_arch(x, 0, 16.9, 6, 6.5, wall); rbx_arch.tower(x, 0, 24, 5, 24, wall, (.65, .15, .15))
    d = Dresser(x, (-20, 20, -4, 14)); d.line('torch', 14.5, -16, 16, 6.5, 0.); d.line('banner', 15.3, -18, 18, 9, 0.); d.place('statue', -8, 8, 0.); d.place('statue', 8, 8, 0.); d.cluster(['barrel', 'crate'], 14, 10, 4, 2.)
    for k in range(int(x.r(2, 4))): tree_at(x, x.r(-34, 34), x.r(-6, 2), x.pick(['pine', 'oak']), x.r(1., 1.5))
@kit
def fantasy_forest(x, loc):
    sky_ground(x, (.2, .36, .22)); d = Dresser(x, (-30, 30, 2, 40), )
    n = 0
    for _ in range(90):
        px, py = x.r(-36, 36), x.r(2, 44)
        if abs(px) < 3.5 and py < 30: continue  # keep the trail clear
        tree_at(x, px, py, x.pick(['oak', 'pine', 'poplar', 'oak', 'blossom']), x.r(.9, 1.8)); n += 1
    floor(x, 'trail', (0, 20, .02), (4.5, 44, .05), 'dirt', (.45, .34, .22), 1., 'ground')
    for _ in range(int(x.r(10, 18))): rbx_props.CATALOG['mushroom'][0](x, x.r(-14, 14), x.r(3, 30), 0., s=x.r(.8, 2.)) if d.free(0, 0, 0) else None
    for _ in range(int(x.r(6, 12))): rbx_props.CATALOG['rock'][0](x, x.r(-12, 12) + 5 * (1 if x.r() < .5 else -1), x.r(3, 30), x.r(0, 6), s=x.r(.8, 2.2))
    for _ in range(30): x.B('mote', (x.r(-10, 10), x.r(3, 25), x.r(1, 5)), (.06, .06, .06), 'mote', (.7, 1, .8), kind='emit', bevel=0)
@kit
def mountain(x, loc):
    sky_ground(x, (.38, .46, .3)); floor(x, 'valley', (0, 14, .0), (120, 50, .1), 'grass', (.34, .5, .26), 1.2, 'grass'); floor(x, 'path', (0, 10, .06), (3.5, 60, .04), 'dirt', (.5, .4, .28), 1., 'ground')
    for k in range(7):
        px = -70 + k * 24 + x.r(-6, 6); hh = x.r(30, 55); r = hh * .6
        x.cyl('peak', (px, 70 + x.r(-8, 8), hh / 2), r, hh, 'rockm', (.45, .42, .42), cone=True, v=7); x.cyl('snow', (px, 70, hh * .8), r * .28, hh * .4, 'snow', (.96, .97, 1.), cone=True, v=7)
    d = Dresser(x, (-30, 30, 2, 40))
    for _ in range(int(x.r(14, 22))): rbx_props.CATALOG['rock'][0](x, x.r(-25, 25), x.r(4, 40), x.r(0, 6), s=x.r(.8, 3)) if abs(x.r(-25, 25)) > 3 else None
    for _ in range(30): tree_at(x, x.r(-40, 40), x.r(12, 50), 'pine', x.r(1, 2)) if x.r() < .8 else None
@kit
def cave(x, loc):
    floor(x, 'floor', (0, 12, -.02), (60, 60, .1), 'dirt', (.3, .27, .26), 1.2, 'ground'); x.B('wall_back', (0, 40, 6), (60, 2, 14), 'rockwall', (.28, .25, .26), .95, bevel=.2)
    for s in (-1, 1): x.B('wall_s', (s * 20, 12, 6), (2, 60, 14), 'rockwall', (.26, .23, .25), .95, bevel=.2)
    x.B('ceil', (0, 12, 14), (60, 60, 2), 'rockwall', (.2, .18, .2), .95, bevel=.2)
    for _ in range(40): px, py = x.r(-18, 18), x.r(0, 38); hh = x.r(1, 3.5); x.cyl('stalag', (px, py, hh / 2), x.r(.2, .6), hh, 'rockm', (.4, .37, .36), cone=True, v=7); x.cyl('stalac', (px + 1, py, 14 - hh / 2 - 1), x.r(.2, .6), hh, 'rockm', (.35, .32, .33), cone=True, v=7, rot=(math.pi, 0, 0))
    for _ in range(int(x.r(10, 16))): px, py = x.r(-16, 16), x.r(4, 36); x.cyl('crystal', (px, py, .7), .25, 1.6, 'crystal', x.pick([(.3, .8, 1.), (.8, .4, 1.), (.4, 1., .7)]), kind='emit', cone=True, v=6)
    d = Dresser(x, (-16, 16, 2, 36)); d.line('torch', 3, -10, 10, 7, 0.); d.fill('cave', 8)
@kit
def creature_den(x, loc):
    cave(x, loc); x.cyl('nest', (0, 22, .3), 7, .6, 'nest', (.35, .25, .15), v=24)
    for k in range(int(x.r(8, 14))): a = x.r(0, 6.28); r = x.r(2, 8); x.B('bone', (math.cos(a) * r, 22 + math.sin(a) * r, .5), (x.r(.8, 2), .15, .15), 'bone', (.9, .88, .8), rot=(0, x.r(-.5, .5), x.r(0, 3)))
    for k in range(6): x.cyl('egg', (x.r(-2, 2), 22 + x.r(-2, 2), .9), .45, .9, 'egg', x.pick([(.9, .9, .8), (.6, .85, .7)]), v=14)
@kit
def garden(x, loc):
    sky_ground(x, (.35, .55, .28)); floor(x, 'lawn', (0, 8, .02), (60, 40, .05), 'grass', (.33, .55, .25), 1., 'grass'); floor(x, 'patio', (0, 3, .05), (14, 6, .06), 'pavers', (.72, .68, .62), 1., 'sidewalk')
    house(x, 0, 14, 12, 8, 2, x.pick(rbx_arch.PLASTERS), (.5, .25, .2), 'gable'); fence(x, -20, 20, 22, 1.4, (.95, .95, .92)); fence(x, -20, 20, -2, 1.2)
    d = Dresser(x, (-18, 18, -1, 12)); d.place('table', 0, 4, 0.); d.place('chair', -1.4, 4, 0., col=(.8, .3, .2)); d.place('chair', 1.4, 4, 3.14, col=(.2, .5, .8)); d.fill('garden', 8)
    for _ in range(14):
        px, py = x.r(-17, 17), x.r(.5, 11)
        if d.free(px, py, .6): x.B('flower', (px, py, .22), (.5, .5, .3), 'flowerb', x.pick([(.95, .3, .5), (.95, .8, .2), (.7, .4, .95)]), .8, bevel=.04); d.circles.append((px, py, .6))
    for px in (-14, 15): tree_at(x, px, 9, x.pick(['oak', 'blossom']), 1.2)
