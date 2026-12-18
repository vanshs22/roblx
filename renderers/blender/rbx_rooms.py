"""Interior kits: living_room, bedroom, kitchen, apartment_interior, classroom, corridor, cafeteria, restaurant, cafe, office, shop_interior, mall, library.
Room = textured floor, plaster walls with skirting, ceiling, window(s) with emissive daylight (or night blue), lights, and dressing from the prop catalog.
Room spans x in [-W/2, W/2], y in [-5.5, D-5.5]; cameras sit inside around y -4..-1 looking +Y; characters near y = 3."""
import bpy, math
import rbx_char as C
import rbx_tex, rbx_props, rbx_arch
from rbx_kits import kit
from rbx_dress import Dresser
from rbx_arch import TB, Batch

def _light(x, pos, energy, col=(1, .85, .6), size=1.2):
    l = bpy.data.lights.new('rl', 'AREA'); l.energy = energy; l.color = col; l.size = size; l.shape = 'DISK'
    o = bpy.data.objects.new('rl', l); bpy.context.collection.objects.link(o); o.location = pos; o.rotation_euler = (math.pi, 0, 0); x.objs.append(o)

def shell(x, W=12., D=12., H=3.4, floor=('wood', (.62, .44, .28)), wall=(.92, .86, .76), win=2, night=None):
    night = x.night if night is None else night; y0, y1 = -5.5, D - 5.5
    TB(x, 'floor', (0, (y0 + y1) / 2 - 7, -.05), (W + 6, D + 14, .1), floor[0], floor[1], 'xy', 1., bevel=0, role='ground')  # floor continues past the cut-away side so establishing cameras never see the void
    for nm, c, s in (('back', (0, y1 + .15, H / 2), (W, .3, H)), ('left', (-W / 2 - .15, (y0 + y1) / 2, H / 2), (.3, D, H)), ('right', (W / 2 + .15, (y0 + y1) / 2, H / 2), (.3, D, H))):  # no front wall: cut-away so cameras can sit outside the room
        TB(x, nm, c, s, 'plaster', wall, 'xz', 1., bevel=0)
    x.B('ceiling', (0, (y0 + y1) / 2, H + .1), (W, D, .2), 'ceiling', (.95, .94, .9), .8, bevel=0)
    bt = Batch(x); sk = bt.use('skirt', x.m('skirt', (.95, .95, .92), .6)); fr = bt.use('wf', x.m('wf', (.95, .95, .92), .5)); sky = bt.use('sky', x.m('sky', (.08, .12, .3) if night else (.75, .88, 1.), .5, 'emit'))
    for nm, c, s in (('b', (0, y1 - .03, .1), (W, .06, .2)), ('l', (-W / 2 + .03, (y0 + y1) / 2, .1), (.06, D, .2)), ('r', (W / 2 - .03, (y0 + y1) / 2, .1), (.06, D, .2))): bt.box(sk, c, s)
    ww = min(2.4, W / (win + 1) - .3)
    for k in range(win):
        cx = -W / 2 + (k + 1) * W / (win + 1); bt.box(sky, (cx, y1 - .02, 1.9), (ww, .04, 1.6))
        for dx in (-1, 1): bt.box(fr, (cx + dx * (ww / 2 + .04), y1 - .06, 1.9), (.08, .1, 1.7))
        for dz in (-1, 1): bt.box(fr, (cx, y1 - .06, 1.9 + dz * .84), (ww + .16, .1, .08))
        bt.box(fr, (cx, y1 - .06, 1.9), (.05, .08, 1.6)); bt.box(fr, (cx, y1 - .06, 1.9), (ww, .08, .05)); bt.box(fr, (cx, y1 - .2, 1.05), (ww + .3, .3, .06))
    bt.flush('room')
    cool = (.7, .8, 1.) if night else (1., .93, .8)
    _light(x, (0, (y0 + y1) / 2, H - .1), 900 if not night else 500, (1, .78, .5) if night else (1, .92, .8), 1.5); _light(x, (0, y1 - 1.5, 2.5), 700, cool, 2.5)
    return y0, y1

def grid(d, name, x0, x1, y0, y1, nx, ny, yaw=0., **k):
    for i in range(nx):
        for j in range(ny): d.place(name, x0 + (i + .5) * (x1 - x0) / nx, y0 + (j + .5) * (y1 - y0) / ny, yaw, **k)

@kit
def living_room(x, loc):
    y0, y1 = shell(x, 12, 11, 3.2, ('wood', (.6, .42, .27)), (.88, .82, .7), 2); d = Dresser(x, (-5.5, 5.5, y0 + 1.5, y1 - .5))
    d.place('rug', 0, 2.5, 0., w=4.5, d=3., col=(.6, .22, .2)); d.place('sofa', -1, 5.2, math.pi, col=x.pick([(.25, .4, .6), (.5, .3, .25), (.3, .5, .35)])); d.place('table', 0, 3.2, 0., w=1.4, d=.8)
    d.place('bookshelf', -5.5, 4, math.pi / 2, w=2.4, h=2.4); d.place('bookshelf', 5.5, 4, -math.pi / 2); d.place('lamp_floor', 3.3, 5.4, 0.); d.place('chair', 3.5, 2.8, 2.5); d.fill('interior', 3)
    x.B('tv', (0, y1 - .08, 1.2), (2.2, .1, 1.2), 'tv', (.04, .04, .06), .2, bevel=.02) if x.r() < .5 else None
@kit
def bedroom(x, loc):
    y0, y1 = shell(x, 10, 10, 3.2, ('wood', (.6, .45, .3)), x.pick([(.75, .85, .95), (.95, .8, .85), (.85, .92, .8)]), 1); d = Dresser(x, (-4.5, 4.5, y0 + 1.5, y1 - .5))
    d.place('bed', -2.4, 3.2, 0., col=x.pick([(.85, .8, .9), (.7, .85, .95), (.95, .85, .7)])); d.place('rug', 1.5, 1.6, 0., w=3, d=2, col=(.3, .5, .6)); d.place('desk', 3, 4.5, math.pi); d.place('bookshelf', 4.7, 1.5, -math.pi / 2, w=1.8, h=2.0)
    d.place('lamp_floor', -4.2, 4.6, 0.); d.fill('interior', 2); x.B('poster', (-4.97, 2, 1.8), (.04, 1.2, 1.6), 'poster', x.pick([(.9, .3, .4), (.3, .6, .9)]), .6, bevel=0)
@kit
def kitchen(x, loc):
    y0, y1 = shell(x, 11, 10, 3.2, ('tile', (.88, .86, .8)), (.95, .92, .8), 1); d = Dresser(x, (-5, 5, y0 + 1.5, y1 - .5))
    d.place('counter', 0, y1 - .5, math.pi, w=8.); d.place('counter', -4.6, 2.5, math.pi / 2, w=5.); d.place('table', 1.5, 2.2, 0., w=2., d=1.2)
    for sx in (-1.5, 1.5, 4): d.place('chair', sx if sx != 4 else 1.5, 3.4 if sx != 4 else .8, math.pi if sx != 4 else 0., col=x.pick([(.8, .3, .2), (.2, .5, .7)]))
    x.B('fridge', (4.7, y1 - .6, 1.0), (1.0, .9, 2.0), 'fridge', (.85, .87, .9), .35, kind='metal'); x.B('hood', (0, y1 - .5, 2.2), (2.4, .7, .5), 'hood', (.7, .72, .75), kind='metal')
@kit
def apartment_interior(x, loc):
    living_room(x, loc); d = Dresser(x, (-5.5, 5.5, y0 := -4, 6)); d.place('table', 4, -1.2, 0., w=1.2, d=1.2)
@kit
def classroom(x, loc):
    y0, y1 = shell(x, 14, 12, 3.4, ('tile', (.78, .76, .7)), (.9, .9, .84), 3); d = Dresser(x, (-6.5, 6.5, y0 + 1.5, y1 - 1.5))
    x.B('board', (0, y1 - .05, 1.7), (6., .08, 1.4), 'board', (.1, .3, .22), .5, bevel=.02); x.B('trim', (0, y1 - .08, 1.0), (6.2, .12, .06), 'trim', (.9, .9, .88)); d.place('table', 0, y1 - 1.8, 0., w=2.2, d=.9)
    for i in range(4):
        for j in range(3): d.place('desk', -4.2 + i * 2.8, -2 + j * 2.1, math.pi, ) if False else d.place('desk', -4.2 + i * 2.8, -3 + j * 2.1, math.pi)
    d.place('bookshelf', -6.7, 3, math.pi / 2, w=2.4, h=1.8); d.place('bin', 6.4, y0 + 1.8)
@kit
def corridor(x, loc):
    y0, y1 = shell(x, 5.2, 24, 3.4, ('tile', (.82, .8, .74)), (.88, .9, .84), 0); d = Dresser(x, (-2.2, 2.2, y0 + 1, y1 - 1))
    bt = Batch(x); lk = [bt.use('lk%d' % k, x.m('lk%d' % k, c, .45, 'metal')) for k, c in enumerate([(.2, .4, .7), (.7, .25, .2), (.25, .55, .35)])]
    for s in (-1, 1):
        for k in range(14): bt.box(lk[(k + (s > 0)) % 3], (s * 2.4, y0 + 1.2 + k * 1.2, 1.1), (.4, 1.0, 2.2))
    for k in range(5): x.B('door', (-2.58, y0 + 3 + k * 4.4, 1.1), (.08, 1.2, 2.2), 'door', x.pick([(.55, .35, .2), (.3, .4, .55)]), .5) if False else None
    bt.flush('lockers'); d.place('bin', 2.1, 2., 0.); [_light(x, (0, y0 + 4 + k * 5, 3.2), 350, (.95, .97, 1.), 1.2) for k in range(4)]
@kit
def cafeteria(x, loc):
    y0, y1 = shell(x, 18, 14, 3.8, ('tile', (.78, .74, .66)), (.93, .9, .8), 3); d = Dresser(x, (-8.5, 8.5, y0 + 1.5, y1 - 1.5))
    for i in range(4):
        for j in range(2):
            cx, cy = -6 + i * 4, -1 + j * 4.5; d.place('table', cx, cy, 0., w=3.2, d=1.1)
            for s in (-1, 1): d.place('chair', cx - 1, cy + s * .9, 0.) ; d.place('chair', cx + 1, cy + s * .9, 0.)
    d.place('counter', 0, y1 - .8, math.pi, w=12.); x.B('menu', (0, y1 - .1, 2.4), (6, .06, 1.2), 'menu', (.12, .12, .14), .5, bevel=.02)
@kit
def restaurant(x, loc):
    y0, y1 = shell(x, 16, 13, 3.6, ('wood', (.45, .3, .2)), (.62, .22, .2), 2); d = Dresser(x, (-7.5, 7.5, y0 + 1.5, y1 - 1.5))
    for i in range(4):
        for j in range(2): cx, cy = -5.2 + i * 3.5, -1 + j * 4; d.place('table', cx, cy, 0., w=1.2, d=1.2); d.place('chair', cx, cy - .9, math.pi, col=(.6, .15, .15)); d.place('chair', cx, cy + .9, 0., col=(.6, .15, .15)); d.place('candle', cx, cy, 0., z=.78)
    d.place('counter', 0, y1 - .8, math.pi, w=7.); d.fill('interior', 2)
@kit
def cafe(x, loc):
    y0, y1 = shell(x, 11, 10, 3.2, ('wood', (.55, .4, .27)), (.88, .8, .66), 2); d = Dresser(x, (-5, 5, y0 + 1.5, y1 - 1.2))
    d.place('counter', 0, y1 - .8, math.pi, w=6.); [d.place('table', -3.5 + k * 3.5, 0 + (k % 2) * 2, 0., w=.9, d=.9) or d.place('chair', -3.5 + k * 3.5, 1 + (k % 2) * 2, 0., col=(.85, .6, .3)) for k in range(3)]
    d.place('bookshelf', 4.8, 3, -math.pi / 2, w=1.8, h=2.0); [x.B('cup', (-2 + k * 1.1, y1 - .8, 1.03), (.14, .14, .14), 'cup', x.pick([(.95, .95, .9), (.8, .3, .2)])) for k in range(5)]
@kit
def office(x, loc):
    y0, y1 = shell(x, 16, 14, 3.2, ('tile', (.55, .56, .58)), (.9, .9, .92), 4); d = Dresser(x, (-7.5, 7.5, y0 + 1.5, y1 - 1.2))
    for i in range(3):
        for j in range(2): d.place('desk', -4.5 + i * 4.5, -2 + j * 4.2, 0. if j == 0 else math.pi)
    for i in range(3): x.B('monitor', (-4.5 + i * 4.5, -2.2, 1.0), (.6, .05, .4), 'mon', (.05, .08, .12), .2, kind='emit' if x.r() < .5 else None)
    d.place('bookshelf', 7.4, 3, -math.pi / 2, w=2.6, h=2.2); d.place('bin', -7, 5.5)
@kit
def shop_interior(x, loc):
    y0, y1 = shell(x, 14, 12, 3.4, ('tile', (.82, .8, .78)), (.95, .9, .82), 2); d = Dresser(x, (-6.5, 6.5, y0 + 1.5, y1 - 1.2))
    for sx in (-5, 5): d.place('bookshelf', sx, 3.5, -math.pi / 2 if sx > 0 else math.pi / 2, w=4., h=2.3)
    d.place('counter', 0, y1 - 1.2, math.pi, w=5.); d.place('table', -2, 1.8, 0., w=1.8, d=1.); d.place('table', 2, 1.8, 0., w=1.8, d=1.); d.fill('interior', 3)
    for k in range(6): x.B('goods', (-1.7 + k * .6, 1.8 + x.r(-.2, .2), .88), (.3, .3, .24), 'goods', x.pick([(.9, .4, .3), (.3, .7, .4), (.3, .5, .9)]))
@kit
def mall(x, loc):
    y0, y1 = shell(x, 20, 28, 6., ('tile', (.88, .86, .82)), (.92, .92, .94), 0); d = Dresser(x, (-9, 9, y0 + 1.5, y1 - 1.5))
    for s in (-1, 1):
        for k in range(5): x.B('storefront', (s * 9.6, y0 + 3 + k * 5, 1.8), (.3, 4., 3.4), 'storefront', x.pick([(.95, .45, .2), (.2, .55, .85), (.9, .8, .25), (.35, .75, .5)]), .5, kind='emit' if False else None); x.B('sign', (s * 9.35, y0 + 3 + k * 5, 3.7), (.2, 3., .5), 'signm', (.95, .95, .9), kind='emit')
    d.line('bench', 0, -3, 3, 6, 0.) if False else [d.place('bench', 0, y0 + 4 + k * 6, math.pi / 2) for k in range(4)]; [d.place('planter', 0, y0 + 7 + k * 6, 0.) for k in range(3)]
@kit
def library(x, loc):
    y0, y1 = shell(x, 16, 16, 5.0, ('wood', (.5, .33, .2)), (.62, .5, .38), 1); d = Dresser(x, (-7.5, 7.5, y0 + 1.5, y1 - 1.5))
    for s in (-1, 1): [d.place('bookshelf', s * 7.4, y0 + 2 + k * 2.2, -s * math.pi / 2, w=2., h=3.6) for k in range(5)]
    d.place('bookshelf', -3, y1 - .5, math.pi, w=2., h=3.6); d.place('bookshelf', 3, y1 - .5, math.pi, w=2., h=3.6)
    d.place('table', 0, 3, 0., w=4.2, d=1.5); [d.place('chair', -1.6 + k * 1.6, 4.1 if k % 2 else 1.9, math.pi if k % 2 else 0., col=(.4, .25, .15)) for k in range(3)]; d.place('candle', -.5, 3, 0., z=.78); d.place('candle', .8, 3, 0., z=.78)
