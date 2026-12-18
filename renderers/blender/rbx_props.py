"""Reusable prop library. Every prop: fn(x, px, py, yaw=0) builds around (px,py) on the ground (z=0) and returns its footprint radius (m).
CATALOG maps name -> (function, footprint) so the dressing system can place props without knowing their shape.
Props are grouped into a pivot so yaw works."""
import bpy, math
import rbx_char as C
import rbx_nature

CATALOG = {}
def prop(footprint, tags=()):
    def d(f):
        def w(x, px, py, yaw=0., **k):
            n0 = len(x.objs); piv = bpy.data.objects.new(f.__name__, None); bpy.context.collection.objects.link(piv); piv.location = (px, py, 0); piv.rotation_euler.z = yaw
            f(x, 0., 0., **k)
            for o in x.objs[n0:]: o.parent = piv  # built at the origin in pivot space
            x.objs.append(piv); return footprint
        w.__name__ = f.__name__; CATALOG[f.__name__] = (w, footprint, tags); return w
    return d
def _g(x, name, c, size, role, rgb, **k): return x.B(name, c, size, role, rgb, k.pop('rough', .6), **k)

@prop(.9, ('street', 'park', 'school'))
def bench(x, px, py):
    _g(x, 'seat', (px, py, .45), (1.7, .5, .08), 'wood', (.55, .35, .2)); _g(x, 'back', (px, py + .25, .8), (1.7, .06, .5), 'wood', (.55, .35, .2))
    for s in (-1, 1): _g(x, 'leg', (px + s * .75, py, .22), (.08, .45, .44), 'iron', (.15, .16, .18), kind='metal')
@prop(.4, ('street', 'school', 'park', 'mall'))
def bin(x, px, py): x.cyl('bin', (px, py, .45), .28, .9, 'bin', (.2, .45, .3)); x.cyl('lid', (px, py, .93), .3, .06, 'binlid', (.15, .15, .17))
@prop(.35, ('street',))
def hydrant(x, px, py): x.cyl('hyd', (px, py, .35), .16, .7, 'hyd', (.85, .12, .1)); x.cyl('cap', (px, py, .75), .2, .12, 'hyd', (.8, .1, .08))
@prop(.4, ('street', 'urban'))
def bollard(x, px, py): x.cyl('bol', (px, py, .45), .09, .9, 'bol', (.9, .8, .2))
@prop(.8, ('street', 'school'))
def bike(x, px, py):
    for s in (-.5, .5): x.cyl('wh', (px + s, py, .32), .32, .05, 'tyre', (.05, .05, .05), rot=(math.pi / 2, 0, 0))
    _g(x, 'frame', (px, py, .55), (1.1, .05, .06), 'bikef', (.2, .4, .8), rot=(0, .3, 0)); _g(x, 'bar', (px + .5, py, .9), (.05, .5, .05), 'bikef', (.2, .4, .8))
@prop(.5, ('street', 'urban'))
def traffic_light(x, px, py, h=4.6):
    x.cyl('pole', (px, py, h / 2), .07, h, 'pole', (.2, .22, .25), kind='metal'); _g(x, 'head', (px, py, h), (.3, .28, .9), 'tl', (.1, .1, .12))
    for k, col in enumerate(((1, .15, .1), (1, .75, .1), (.15, .9, .3))): x.cyl('lamp', (px, py - .15, h + .27 - k * .27), .1, .05, 'tlamp', col, kind='emit', rot=(math.pi / 2, 0, 0))
@prop(.4, ('street', 'urban', 'school'))
def sign_post(x, px, py, col=(.15, .5, .85)):
    x.cyl('pole', (px, py, 1.3), .04, 2.6, 'pole', (.5, .5, .55), kind='metal'); _g(x, 'plate', (px, py - .04, 2.4), (.7, .04, .7), 'sign', col, kind='emit' if False else None)
@prop(.5, ('street', 'urban', 'school'))
def lamp_post(x, px, py, h=4.6):
    x.cyl('pole', (px, py, h / 2), .07, h, 'lamp', (.2, .22, .25), 'metal'); _g(x, 'arm', (px, py - .5, h), (.08, 1., .08), 'lamp', (.2, .22, .25), kind='metal'); _g(x, 'bulb', (px, py - 1., h - .1), (.4, .22, .08), 'bulb', (1, .9, .6), kind='emit')
@prop(.6, ('street', 'park', 'school', 'garden'))
def planter(x, px, py):
    _g(x, 'pot', (px, py, .3), (.9, .9, .6), 'pot', (.6, .4, .3)); x.objs += rbx_nature.tree('bush', px, py, .55, int(px * 7 + py * 3) % 999)
@prop(1.4, ('street', 'urban'))
def stall(x, px, py):
    _g(x, 'table', (px, py, .5), (2.2, 1.1, 1.0), 'wood', (.6, .42, .25))
    for s in (-1, 1): x.cyl('post', (px + s * 1.0, py - .5, 1.3), .05, 2.6, 'wood', (.4, .28, .18))
    for k in range(8): _g(x, 'awn', (px - 1.2 + k * .34, py - .2, 2.55), (.34, 1.5, .05), 'awn', (.85, .2, .2) if k % 2 == 0 else (.95, .95, .92), rot=(.25, 0, 0))
    for k in range(5): _g(x, 'goods', (px - .8 + k * .4, py, 1.1), (.3, .3, .25), 'goods', (.9, .5, .2) if k % 2 else (.3, .7, .3))
@prop(.6, ('street', 'arena', 'fantasy'))
def crate(x, px, py): _g(x, 'crate', (px, py, .35), (.7, .7, .7), 'wood', (.65, .45, .25)); _g(x, 'crate2', (px + .1, py, 1.0), (.55, .55, .55), 'wood', (.6, .42, .22), rot=(0, 0, .5))
@prop(.4, ('fantasy', 'street'))
def barrel(x, px, py): x.cyl('barrel', (px, py, .45), .35, .9, 'wood', (.5, .33, .2)); x.cyl('ring', (px, py, .6), .37, .05, 'iron', (.2, .2, .22)); x.cyl('ring', (px, py, .25), .37, .05, 'iron', (.2, .2, .22))
@prop(.5, ('fantasy', 'arena', 'castle'))
def banner(x, px, py, col=(.7, .1, .12)):
    x.cyl('pole', (px, py, 2.6), .05, 5.2, 'wood', (.35, .25, .15)); _g(x, 'cloth', (px, py - .06, 3.6), (1.0, .05, 2.4), 'banner', col, rough=.8); _g(x, 'emblem', (px, py - .1, 3.9), (.5, .03, .5), 'gold', (.95, .75, .2), rot=(0, 0, .78), kind='metal')
@prop(.4, ('fantasy', 'street', 'cave'))
def torch(x, px, py): x.cyl('stick', (px, py, .9), .05, 1.8, 'wood', (.35, .25, .15)); _g(x, 'fire', (px, py, 1.95), (.25, .25, .4), 'fire', (1, .6, .15), kind='emit')
@prop(.6, ('street', 'park', 'fantasy', 'cave'))
def rock(x, px, py, s=1.):
    bpy.ops.mesh.primitive_ico_sphere_add(subdivisions=2, radius=.5 * s, location=(px, py, .3 * s)); o = bpy.context.object; o.scale = (1.3, 1., .75); o.name = 'rock'
    import random; r = random.Random(int(px * 31 + py * 17 + 5))
    for v in o.data.vertices: v.co += __import__('mathutils').Vector((r.uniform(-.1, .1), r.uniform(-.1, .1), r.uniform(-.08, .08)))
    o.data.materials.append(x.m('rock', (.5, .5, .52), .95)); o.data.shade_flat(); x.objs.append(o)
@prop(.3, ('school', 'sports'))
def hoop(x, px, py, h=3.05):
    x.cyl('pole', (px, py + .9, h / 2), .09, h, 'pole', (.7, .7, .75), kind='metal'); _g(x, 'board', (px, py + .4, h + .3), (1.8, .06, 1.1), 'board', (.95, .95, .95)); _g(x, 'rim', (px, py, h), (.5, .5, .04), 'rim', (.95, .4, .1), kind='metal')
    x.cyl('net', (px, py, h - .22), .22, .4, 'net', (.95, .95, .95))
@prop(.7, ('school', 'sports'))
def scoreboard(x, px, py): _g(x, 'sb', (px, py, 3.2), (3., .2, 1.4), 'sbd', (.08, .08, .1)); _g(x, 'dig', (px, py - .12, 3.2), (2.4, .04, .7), 'dig', (1, .3, .2), kind='emit')
@prop(.8, ('sports', 'arena'))
def goal(x, px, py):
    for s in (-1, 1): x.cyl('post', (px + s * 3.6, py, 1.2), .06, 2.4, 'post', (.95, .95, .95))
    x.cyl('bar', (px, py, 2.4), .06, 7.2, 'post', (.95, .95, .95), rot=(0, math.pi / 2, 0)); _g(x, 'net', (px, py + .9, 1.2), (7.2, .04, 2.4), 'net', (.9, .9, .9), rough=.9)
@prop(1.2, ('school', 'sports', 'arena'))
def bleachers(x, px, py, w=6.):
    for k in range(4): _g(x, 'step', (px, py + k * .6, .3 + k * .4), (w, .6, .6 + k * .8 if False else .3), 'bleach', (.7, .72, .75)); _g(x, 'riser', (px, py + k * .6, .15 + k * .2), (w, .6, .3 + k * .4), 'bleach2', (.5, .52, .55))
@prop(.7, ('interior', 'school'))
def desk(x, px, py):
    _g(x, 'top', (px, py, .72), (1.1, .6, .05), 'wood', (.7, .55, .35)); _g(x, 'chair', (px, py + .6, .45), (.45, .45, .05), 'chair', (.2, .4, .75))
    _g(x, 'back', (px, py + .83, .7), (.45, .05, .5), 'chair', (.2, .4, .75))
    for sx in (-.5, .5):
        for sy in (-.25, .25): _g(x, 'dl', (px + sx, py + sy, .36), (.05, .05, .72), 'iron', (.2, .2, .22), kind='metal')
@prop(.8, ('interior',))
def table(x, px, py, w=1.8, d=1.0):
    _g(x, 'top', (px, py, .75), (w, d, .06), 'wood', (.6, .4, .25))
    for sx in (-1, 1):
        for sy in (-1, 1): _g(x, 'leg', (px + sx * (w / 2 - .08), py + sy * (d / 2 - .08), .37), (.07, .07, .74), 'wood', (.45, .3, .18))
@prop(.5, ('interior', 'school', 'cafe'))
def chair(x, px, py, col=(.7, .3, .2)): _g(x, 'seat', (px, py, .45), (.45, .45, .06), 'chair', col); _g(x, 'back', (px, py + .22, .75), (.45, .05, .55), 'chair', col); [_g(x, 'cl', (px + sx * .18, py + sy * .18, .22), (.05, .05, .44), 'iron', (.2, .2, .22), kind='metal') for sx in (-1, 1) for sy in (-1, 1)]
@prop(.9, ('interior',))
def sofa(x, px, py, col=(.25, .4, .6)):
    _g(x, 'base', (px, py, .3), (2.2, .9, .5), 'sofa', col, rough=.9); _g(x, 'back', (px, py + .4, .65), (2.2, .2, .6), 'sofa', col, rough=.9)
    for s in (-1, 1): _g(x, 'arm', (px + s * 1.05, py, .45), (.2, .9, .6), 'sofa', col, rough=.9)
@prop(1.2, ('interior',))
def bed(x, px, py, col=(.85, .8, .9)):
    _g(x, 'frame', (px, py, .25), (1.6, 2.1, .4), 'wood', (.5, .35, .22)); _g(x, 'mattress', (px, py, .5), (1.5, 2.0, .2), 'bedding', col, rough=.9); _g(x, 'pillow', (px, py + .8, .65), (.7, .35, .15), 'bedding', (.95, .95, .95), rough=.9); _g(x, 'head', (px, py + 1.05, .8), (1.6, .1, .9), 'wood', (.5, .35, .22))
@prop(.7, ('interior', 'school', 'library'))
def bookshelf(x, px, py, w=2., h=2.2):
    _g(x, 'frame', (px, py + .25, h / 2), (w, .5, h), 'wood', (.45, .3, .2))
    import random; r = random.Random(int(px * 13 + py * 7))
    for row in range(int(h / .4)):
        z = .25 + row * .4; xx = -w / 2 + .1
        while xx < w / 2 - .15:
            bw = r.uniform(.06, .14); _g(x, 'book', (px + xx + bw / 2, py + .06, z + .15), (bw, .22, r.uniform(.22, .33)), 'book', (r.choice([.7, .2, .15, .85]), r.choice([.2, .4, .25, .6]), r.choice([.2, .5, .25, .15])), bevel=0); xx += bw + .01
@prop(.5, ('interior', 'fantasy'))
def lamp_floor(x, px, py): x.cyl('stand', (px, py, .7), .03, 1.4, 'iron', (.2, .2, .22)); x.cyl('shade', (px, py, 1.5), .22, .3, 'shade', (1, .85, .55), kind='emit')
@prop(.6, ('interior',))
def rug(x, px, py, w=3., d=2., col=(.6, .2, .2)): _g(x, 'rug', (px, py, .015), (w, d, .03), 'rug', col, rough=.95, bevel=0); _g(x, 'rug2', (px, py, .03), (w * .8, d * .75, .02), 'rug2', (.9, .8, .5), rough=.95, bevel=0)
@prop(.4, ('interior', 'fantasy'))
def candle(x, px, py, z=0.): x.cyl('can', (px, py, z + .1), .04, .2, 'wax', (.95, .92, .8)); _g(x, 'flame', (px, py, z + .25), (.05, .05, .1), 'fire', (1, .7, .2), kind='emit')
@prop(.7, ('interior', 'kitchen'))
def counter(x, px, py, w=3.): _g(x, 'base', (px, py, .45), (w, .7, .9), 'cab', (.9, .9, .88)); _g(x, 'top', (px, py, .93), (w + .05, .75, .06), 'top', (.25, .25, .28), rough=.4)
@prop(1.4, ('fantasy', 'arena', 'castle'))
def statue(x, px, py): _g(x, 'plinth', (px, py, .5), (1.2, 1.2, 1.0), 'stone', (.7, .7, .68)); x.cyl('body', (px, py, 1.9), .35, 1.8, 'stone', (.75, .75, .72)); x.cyl('head', (px, py, 3.0), .28, .4, 'stone', (.75, .75, .72), v=12)
@prop(.5, ('fantasy', 'cave', 'forest'))
def mushroom(x, px, py, s=1.): x.cyl('stem', (px, py, .25 * s), .08 * s, .5 * s, 'stem', (.95, .92, .85)); x.cyl('cap', (px, py, .55 * s), .3 * s, .3 * s, 'cap', (.9, .2, .25), cone=True)
@prop(.6, ('street', 'urban'))
def van(x, px, py):
    _g(x, 'body', (px, py, 1.1), (4.8, 2.0, 1.7), 'van', (.9, .9, .92), bevel=.12, rough=.35); _g(x, 'glass', (px - 1.9, py, 1.4), (1.0, 1.9, .8), 'carglass', (.1, .15, .2), kind='glass')
    for sx in (-1.5, 1.5):
        for sy in (-.95, .95): x.cyl('wh', (px + sx, py + sy, .35), .35, .28, 'tyre', (.05, .05, .05), rot=(math.pi / 2, 0, 0))
