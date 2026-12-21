"""Reusable environment kits, built in the 8 stages used by InvincibleXray/blender-3d-asset (MIT):
1 blockout (clay massing) -> 2 model (detail geometry) -> 3 colour -> 4 texture -> 5 materials (glass/metal/emissive)
-> 6 sky -> 7 sun -> 8 air.  Stages 6-8 live in render_scene.build_world; stages 1-5 are gated here by loc['layer'].
Every lot/prop is varied by a seeded rng so no two buildings or trees repeat.  Kits: residential, urban, shops,
house_interior, park, sports, fantasy.  Y is depth: cameras look along +Y from y<0; facades face -Y.
"""
import bpy, math
from mathutils import Vector
import rbx_char as C
import rbx_nature

KITS = {}
def kit(f): KITS[f.__name__] = f; return f

class Ctx:
    def __init__(s, stage, seed, tod='day', loc=None):
        s.stage, s.seed, s.objs, s._m = stage, seed, [], {}; s.tod = tod; s.loc = loc or {}; s.night = tod in ('night', 'dusk', 'evening', 'sunset', 'blue_hour', 'dramatic_night')
    def r(s, a=0., b=1.):
        s.seed = (s.seed * 1103515245 + 12345) % 2 ** 31; return a + (b - a) * s.seed / 2 ** 31
    def pick(s, seq): return seq[int(s.r(0, len(seq)) - 1e-9)]
    def m(s, role, rgb, rough=.7, kind=None):
        """Material for a role: clay until stage 3, flat colour at 3, noise/bump at 4, glass/metal/emissive at 5+."""
        st = s.stage; key = (role, tuple(rgb), st, kind)
        if key in s._m: return s._m[key]
        if st < 3:
            g = {'ground': .30, 'road': .22, 'roof': .42, 'glass': .35}.get(role, .6); mm = C.mat('clay_' + role, (g, g, g * 1.03), .9, 0)
        else:
            mm = C.mat(role, rgb, rough if st >= 3 else .9, 0)
            if st >= 4 and kind != 'emit':
                C.vary(mm, 'Base Color', 8 if role in ('wall', 'ground', 'road', 'grass') else 20, .07)
                nt = mm.node_tree; b = nt.nodes['Principled BSDF']; nz = nt.nodes.new('ShaderNodeTexNoise'); nz.inputs['Scale'].default_value = 90.
                nt.links.new(nt.nodes.new('ShaderNodeTexCoord').outputs['Object'], nz.inputs['Vector'])
                bp = nt.nodes.new('ShaderNodeBump'); bp.inputs['Strength'].default_value = .25; bp.inputs['Distance'].default_value = .01
                nt.links.new(nz.outputs['Fac'], bp.inputs['Height']); nt.links.new(bp.outputs['Normal'], b.inputs['Normal'])
            if st >= 5:
                b = mm.node_tree.nodes['Principled BSDF']
                if kind == 'glass': b.inputs['Roughness'].default_value = .05; b.inputs['Coat Weight'].default_value = 1.; b.inputs['Metallic'].default_value = .2
                elif kind == 'metal': b.inputs['Metallic'].default_value = 1.; b.inputs['Roughness'].default_value = .35
                elif kind == 'emit': b.inputs['Emission Color'].default_value = (*(c ** 2.2 for c in rgb), 1); b.inputs['Emission Strength'].default_value = 4.
        s._m[key] = mm; return mm
    def B(s, name, c, size, role, rgb, rough=.7, kind=None, rot=None, bevel=.02):
        o = C.box(name, c, size, s.m(role, rgb, rough, kind), bevel, rot); s.objs.append(o); return o
    def cyl(s, name, c, r, h, role, rgb, kind=None, rot=None, cone=False, v=16):
        f = bpy.ops.mesh.primitive_cone_add if cone else bpy.ops.mesh.primitive_cylinder_add
        f(vertices=v, radius1=r, radius2=0, depth=h, location=c) if cone else f(vertices=v, radius=r, depth=h, location=c)
        o = bpy.context.object; o.name = name; o.data.materials.append(s.m(role, rgb, .6, kind)); o.data.shade_smooth()
        if rot: o.rotation_euler = rot
        s.objs.append(o); return o
    def detail(s): return s.stage >= 2

PAST = [(.93, .78, .62), (.82, .9, .82), (.95, .86, .6), (.78, .84, .95), (.95, .72, .7), (.88, .8, .92), (.97, .93, .85)]
BRICK = [(.62, .3, .22), (.55, .26, .2), (.7, .4, .3), (.48, .3, .26)]
ROOFS = [(.45, .2, .17), (.25, .28, .35), (.35, .3, .28), (.5, .3, .2)]
CARS = [(.8, .1, .1), (.1, .3, .75), (.9, .9, .9), (.12, .12, .14), (.95, .75, .1), (.2, .55, .3)]

def ground(x, size, rgb, role='ground', z=-.05, c=0.):
    x.B('ground', (c, 0, z), (size, size, .1), role, rgb, .85, bevel=0)

def road(x, y0, y1, w, y=0., xmid=0., dashed=True):
    """Road along X between y-w/2..y+w/2 with sidewalks and a dashed centre line."""
    x.B('road', (xmid, y, .01), (y1 - y0, w, .04), 'road', (.2, .2, .22), .9, bevel=0)
    for s in (-1, 1):
        x.B('curb', (xmid, y + s * (w / 2 + .1), .08), (y1 - y0, .2, .16), 'curb', (.7, .7, .68), .8, bevel=.01)
        x.B('sidewalk', (xmid, y + s * (w / 2 + 1.7), .04), (y1 - y0, 3.2, .08), 'sidewalk', (.68, .67, .64), .85, bevel=0)
    if x.detail() and dashed:
        for k in range(int((y1 - y0) / 3)): x.B('dash', (xmid + y0 + 1.5 + k * 3, y, .04), (1.5, .14, .01), 'line', (.95, .85, .3), .6, bevel=0)

def lamp(x, px, py, h=4.2, flip=1):
    if not x.detail(): return
    x.cyl('pole', (px, py, h / 2), .06, h, 'lamp', (.2, .22, .25), 'metal')
    x.B('arm', (px, py - flip * .5, h), (.08, 1.0, .08), 'lamp', (.2, .22, .25), kind='metal')
    x.B('bulb', (px, py - flip * 1., h - .1), (.35, .2, .08), 'bulb', (1, .95, .7), kind='emit')

def car(x, px, py, yaw=0.):
    col = x.pick(CARS); piv = bpy.data.objects.new('car', None); bpy.context.collection.objects.link(piv); piv.location = (px, py, 0); piv.rotation_euler.z = yaw
    n0 = len(x.objs); x.B('body', (0, 0, .55), (4.2, 1.8, .7), 'car', col, .35, bevel=.12); x.B('cabin', (-.2, 0, 1.15), (2.2, 1.6, .6), 'carglass', (.1, .15, .2), .1, 'glass', bevel=.1)
    if x.detail():
        for sx in (-1.3, 1.3):
            for sy in (-.9, .9): x.cyl('wheel', (sx, sy, .32), .32, .25, 'tyre', (.05, .05, .05), rot=(math.pi / 2, 0, 0))
    for o in x.objs[n0:]: o.parent = piv
    x.objs.append(piv)

def tree_at(x, px, py, kind=None, s=None):
    k = kind or x.pick(['oak', 'blossom', 'poplar', 'pine', 'oak'])
    x.objs += rbx_nature.tree(k, px, py, s or x.r(.7, 1.15), int(x.r(1, 9999)))

def house(x, px, py, w, d, floors, wall, roof_rgb, style, facing=-1):
    """One residential lot; facade at y=py facing -Y. style: gable | hip | flat."""
    H = 2.9; h = H * floors; yc = py + d / 2
    x.B('wall', (px, yc, h / 2), (w, d, h), 'wall', wall, .8, bevel=.03)
    if style == 'gable':
        rw = w + .8; rise = 1.7 + w * .12
        for sgn in (-1, 1):
            x.B('roof', (px + sgn * rw / 4, yc, h + rise / 2 - .1), (rw / 2 + .1, d + .8, .22), 'roof', roof_rgb, .7, rot=(0, sgn * math.atan2(rise, rw / 2), 0), bevel=.01)
        x.B('gable', (px, py - .02, h + rise / 3), (w * .72, .1, rise * .66), 'wall', wall, .8, bevel=0)  # fills the triangular gable end
    elif style == 'hip':
        x.cyl('roof', (px, yc, h + 1.0), max(w, d) * .75, 2., 'roof', roof_rgb, cone=True, v=4, rot=(0, 0, math.pi / 4))
    else:
        x.B('roof', (px, yc, h + .15), (w + .4, d + .4, .3), 'roof', roof_rgb, .8)
    if not x.detail(): return
    nwin = max(1, int(w // 2.6))
    for f in range(floors):
        for k in range(nwin):
            wx = px - w / 2 + (k + .5) * w / nwin
            if f == 0 and k == nwin // 2:
                x.B('door', (wx, py - .06, 1.1), (1., .1, 2.2), 'door', x.pick([(.55, .2, .15), (.2, .35, .6), (.25, .45, .3), (.85, .7, .2)]), .5)
                x.B('porch', (wx, py - .9, .12), (2.0, 1.6, .24), 'sidewalk', (.75, .74, .7), .8)
                x.B('porchroof', (wx, py - .9, 2.7), (2.2, 1.8, .14), 'roof', roof_rgb, .7)
            else:
                z = f * H + 1.7
                x.B('glass', (wx, py - .04, z), (1.1, .08, 1.2), 'glass', (.2, .35, .5), .1, 'glass')
                x.B('frame', (wx, py - .07, z), (1.3, .06, 1.4), 'trim', (.95, .95, .92), .5, bevel=.01)
                x.B('sill', (wx, py - .15, z - .7), (1.5, .26, .08), 'trim', (.9, .9, .88), .5, bevel=.01)
                if x.r() < .4: x.B('shutter', (wx + .85, py - .07, z), (.35, .06, 1.2), 'shutter', x.pick([(.2, .4, .3), (.25, .3, .5)]), .6, bevel=.01)
    if x.r() < .6: x.B('chimney', (px + w * .3, yc + d * .2, h + 2.4), (.7, .7, 2.2), 'brick', x.pick(BRICK), .85)

def fence(x, x0, x1, py, h=.9, rgb=(.95, .95, .92)):
    if not x.detail(): return
    x.B('rail', ((x0 + x1) / 2, py, h * .8), (x1 - x0, .05, .06), 'fence', rgb, .6, bevel=0); x.B('rail', ((x0 + x1) / 2, py, h * .4), (x1 - x0, .05, .06), 'fence', rgb, .6, bevel=0)
    for k in range(int((x1 - x0) / .45)): x.B('picket', (x0 + .2 + k * .45, py, h / 2), (.1, .05, h), 'fence', rgb, .6, bevel=0)

@kit
def residential_street(x, loc):
    ground(x, 140, (.34, .52, .26), 'grass'); road(x, -35, 35, 7, y=0)
    for side, py0 in ((1, 8.5), (-1, -8.5)):  # north row faces -Y toward the camera; south row is for reverse shots
        px = -32.
        while px < 30:
            w = x.r(6., 10.); d = x.r(7., 10.); fl = 1 + int(x.r() < .5)
            wall = x.pick(PAST) if x.r() < .7 else x.pick(BRICK)
            if side > 0:
                house(x, px + w / 2, py0 + 5, w, d, fl, wall, x.pick(ROOFS), x.pick(['gable', 'gable', 'hip', 'flat']))
                fence(x, px + .3, px + w - .3, py0 + 2.4)
                if x.r() < .6: tree_at(x, px + x.r(1, w - 1), py0 + 3.4 + x.r(0, .6), x.pick(['oak', 'blossom', 'bush']))
                x.B('lawn', (px + w / 2, py0 + 3.2, .01), (w, 5.6, .03), 'grass', (.36, .58, .28), .9, bevel=0)
            else:
                x.B('wall', (px + w / 2, py0 - 5, fl * 1.45), (w, d, fl * 2.9), 'wall', wall, .8)
            px += w + x.r(1.2, 3.)
    for k in range(-3, 4): lamp(x, k * 11, 5.8)
    for px, yaw in ((-14, 0), (4, 0), (20, math.pi)): car(x, px, -2.1 if yaw == 0 else 2.1, yaw)

@kit
def urban_street(x, loc):
    ground(x, 160, (.55, .55, .55)); road(x, -45, 45, 11, y=0)
    x.B('crosswalk', (0, 0, .04), (3.2, 11, .02), 'line', (.4, .4, .42), .9, bevel=0)
    for k in range(-5, 6): x.B('stripe', (0, k * .9, .055), (3, .45, .01), 'line', (.95, .95, .95), .6, bevel=0)
    for side in (1, -1):
        px = -44.
        while px < 44:
            w = x.r(8., 15.); d = x.r(9., 13.); fl = int(x.r(4, 10)); H = 3.4; yf = side * 10.4
            kind = x.pick(['brick', 'glass', 'stone', 'mixed']); wall = x.pick(BRICK) if kind == 'brick' else x.pick([(.7, .7, .72), (.8, .78, .7), (.55, .6, .68)])
            x.B('wall', (px + w / 2, yf + side * d / 2, fl * H / 2), (w, d, fl * H), 'wall', wall, .75, 'glass' if kind == 'glass' else None, bevel=.03)
            if x.detail():
                nb = max(2, int(w // 2.6))
                for f in range(1, fl):
                    for b in range(nb):
                        x.B('glass', (px + (b + .5) * w / nb, yf - side * .03, f * H + 1.6), (w / nb * .6, .08, 1.7), 'glass', (.15, .25, .35), .1, 'glass', bevel=.01)
                x.B('cornice', (px + w / 2, yf - side * .25, fl * H + .2), (w + .3, .7, .45), 'trim', (.85, .84, .8), .6)
                if x.r() < .5: x.B('tank', (px + w * .3, yf + side * d * .4, fl * H + 1.2), (2.2, 2.2, 2.2), 'metal', (.4, .35, .3), .6, 'metal')  # roof water tank
                for k in range(2):  # ground-floor awning / door
                    ax = px + (k + .5) * w / 2; x.B('awning', (ax, yf - side * 1.0, 3.1), (w / 2 - 1., 2., .15), 'awning', x.pick([(.8, .1, .1), (.1, .3, .5), (.9, .7, .1)]), .6, bevel=.01)
                    x.B('shopglass', (ax, yf - side * .04, 1.5), (w / 2 - 1.4, .08, 2.2), 'glass', (.2, .3, .4), .1, 'glass')
            px += w + x.r(.2, 1.)
    for k in range(-3, 4):
        lamp(x, k * 12, 6.8, flip=1); lamp(x, k * 12 + 6, -6.8, flip=-1)
    for px, py, yaw in ((-18, -2.6, 0), (-8, -2.6, 0), (14, 2.6, math.pi), (26, 2.6, math.pi)): car(x, px, py, yaw)
    if x.detail():  # traffic light + hydrant
        x.cyl('tpole', (-4, -7.2, 2.5), .07, 5, 'lamp', (.2, .2, .22), 'metal'); x.B('tlight', (-4, -7.2, 5.3), (.4, .3, 1.1), 'lamp', (.1, .1, .12))
        for z, c in ((5.6, (1, .2, .2)), (5.3, (1, .8, .1)), (5.0, (.2, .9, .3))): x.B('lamp', (-4, -7.4, z), (.22, .05, .22), 'bulb', c, kind='emit')
        x.cyl('hydrant', (6, -7.4, .35), .18, .7, 'hydrant', (.85, .15, .1))

@kit
def shops(x, loc):
    ground(x, 120, (.55, .52, .48)); road(x, -30, 30, 6, y=-1, dashed=False)
    px = -24.; sign_cols = [(.9, .2, .2), (.15, .5, .8), (.95, .75, .1), (.2, .6, .4), (.7, .3, .7)]
    while px < 22:
        w = x.r(5., 7.5); fl = 2 + int(x.r() < .4); H = 3.2; wall = x.pick(PAST + BRICK); yf = 6.
        x.B('wall', (px + w / 2, yf + 5, fl * H / 2), (w, 10, fl * H), 'wall', wall, .8, bevel=.03)
        x.B('roofcap', (px + w / 2, yf + 4.8, fl * H + .2), (w + .2, 10.4, .4), 'trim', (.8, .78, .74), .7)
        if x.detail():
            x.B('shopwin', (px + w / 2, yf - .05, 1.5), (w - 1.6, .1, 2.2), 'glass', (.3, .4, .45), .1, 'glass')
            x.B('door', (px + w - .7, yf - .08, 1.1), (.9, .1, 2.1), 'door', x.pick(sign_cols), .5)
            x.B('sign', (px + w / 2, yf - .55, 3.0), (w - .6, .25, .8), 'sign', x.pick(sign_cols), .5, kind='emit' if x.r() < .3 else None)
            x.B('awning', (px + w / 2, yf - 1.2, 2.65), (w - 1., 1.6, .12), 'awning', x.pick(sign_cols), .6, rot=(.25, 0, 0), bevel=.01)
            for f in range(1, fl):
                for k in range(2): x.B('glass', (px + (k + .5) * w / 2, yf - .04, f * H + 1.5), (1.1, .08, 1.3), 'glass', (.2, .3, .45), .1, 'glass')
                x.B('planter', (px + w / 2, yf - .3, f * H + .55), (w * .6, .4, .3), 'planter', (.45, .3, .2));
            if x.r() < .5: x.cyl('crate', (px + .8, yf - 1.8, .35), .3, .7, 'crate', (.7, .5, .3))
        px += w + .15
    for px in (-18, -2, 12):
        if x.detail():  # market stall in the street
            for sx in (-1.1, 1.1): x.cyl('post', (px + sx, 1.8, 1.0), .05, 2., 'lamp', (.5, .5, .5))
            x.B('stallroof', (px, 1.8, 2.1), (2.8, 1.8, .1), 'awning', x.pick(sign_cols), .6, rot=(.2, 0, 0)); x.B('table', (px, 1.8, .55), (2.2, 1.0, .08), 'wood', (.6, .42, .25))
    for k in range(-3, 3): lamp(x, k * 10, 3.6)

@kit
def house_interior(x, loc):
    """Open-front room (camera at y<0 looks +Y). Floor, 3 walls, window, door, furniture, rug."""
    W, D, H = 7., 6., 3.
    x.B('floor', (0, D / 2, -.05), (W, D, .1), 'floor', (.62, .45, .3), .5, bevel=0)
    x.B('backwall', (0, D, H / 2), (W, .2, H), 'wall', (.9, .86, .78), .85, bevel=0)
    for sx in (-1, 1): x.B('sidewall', (sx * W / 2, D / 2, H / 2), (.2, D, H), 'wall', (.86, .82, .74), .85, bevel=0)
    x.B('ceiling', (0, D / 2, H + .1), (W, D, .2), 'wall', (.95, .95, .93), .9, bevel=0)
    x.B('skirting', (0, D - .12, .1), (W, .06, .2), 'trim', (.95, .95, .92), .6, bevel=0)
    if x.detail():
        x.B('window', (-1.6, D - .12, 1.7), (1.8, .06, 1.4), 'glass', (.7, .85, 1.), .1, 'emit'); x.B('wframe', (-1.6, D - .14, 1.7), (2., .06, 1.6), 'trim', (.95, .95, .92), .5)
        x.B('curtain', (-2.8, D - .3, 1.6), (.4, .12, 2.4), 'fabric', (.7, .3, .35), .9); x.B('curtain', (-.4, D - .3, 1.6), (.4, .12, 2.4), 'fabric', (.7, .3, .35), .9)
        x.B('door', (2.4, D - .12, 1.05), (1., .08, 2.1), 'door', (.5, .32, .2), .5)
        x.B('rug', (0, 3.2, .01), (3.4, 2.4, .03), 'fabric', (.35, .45, .65), .95, bevel=0)
        x.B('sofa', (0, 4.9, .45), (2.6, 1., .9), 'sofa', (.3, .42, .55), .85, bevel=.12); x.B('sofaback', (0, 5.35, .9), (2.6, .25, .8), 'sofa', (.28, .4, .52), .85, bevel=.1)
        x.B('table', (0, 3.2, .35), (1.4, .8, .06), 'wood', (.55, .38, .22));
        for sx in (-.6, .6):
            for sy in (-.3, .3): x.B('leg', (sx, 3.2 + sy, .17), (.06, .06, .34), 'wood', (.45, .3, .18), bevel=0)
        x.B('shelf', (3.2, 5.6, 1.1), (.5, 1.6, 2.2), 'wood', (.5, .35, .2))
        for k in range(5): x.B('book', (3.2, 5.2 + k * .2, 1.0 + (k % 3) * .5), (.3, .12, .4), 'book', x.pick(CARS), .6, bevel=0)
        x.B('tv', (-3.35, 3.2, 1.0), (.1, 1.5, .85), 'tv', (.05, .05, .07), .2, 'emit' if x.stage >= 5 else None); x.B('tvstand', (-3.2, 3.2, .3), (.5, 1.7, .6), 'wood', (.4, .28, .18))
        x.cyl('lampbase', (2.5, 3.4, .5), .06, 1., 'lamp', (.3, .3, .3)); x.cyl('shade', (2.5, 3.4, 1.15), .3, .35, 'lampshade', (1., .9, .6), 'emit')
        x.B('painting', (1.2, D - .12, 1.9), (1.2, .05, .8), 'art', (.9, .6, .3), .7, bevel=0)
    pl = bpy.data.objects.new('roomlight', bpy.data.lights.new('roomlight', 'POINT')); pl.data.energy = 600; pl.data.color = (1., .88, .7)
    pl.location = (0, 3, 2.6); bpy.context.collection.objects.link(pl); x.objs.append(pl)

@kit
def park(x, loc):
    ground(x, 140, (.3, .55, .24), 'grass')
    pts = [(-30 + k * 5, 3 + 4 * math.sin(k * .6)) for k in range(13)]  # winding path
    for (ax, ay), (bx, by) in zip(pts, pts[1:]):
        x.B('path', ((ax + bx) / 2, (ay + by) / 2, .02), (5.4, 2.2, .04), 'path', (.78, .7, .55), .9, rot=(0, 0, math.atan2(by - ay, bx - ax)), bevel=0)
    x.cyl('pond', (-8, 14, .01), 6, .06, 'water', (.25, .55, .75), 'glass', v=40).scale = (1.3, 1, 1)
    for k in range(16):  # trees: seeded varied kinds/sizes, kept off the path
        tx, ty = x.r(-34, 34), x.r(8, 40)
        if abs(ty - 14) < 7 and abs(tx + 8) < 9 or (tx < -8 and ty < 22): continue  # keep the pond and the camera side clear
        tree_at(x, tx, ty)
    for k in range(10): tree_at(x, x.r(-30, 30), x.r(-12, -4), x.pick(['bush', 'blossom']), x.r(.6, 1.0))
    if x.detail():
        for bx in (-12, 6, 18):
            x.B('seat', (bx, 5.2, .5), (1.8, .5, .1), 'wood', (.55, .38, .22)); x.B('bback', (bx, 5.45, .85), (1.8, .08, .5), 'wood', (.55, .38, .22))
            for sx in (-.8, .8): x.B('bleg', (bx + sx, 5.2, .25), (.08, .4, .5), 'metal', (.2, .2, .22), kind='metal', bevel=0)
        for bx in (-18, 0, 12):
            x.B('bed', (bx, 8, .1), (2.6, 1.4, .2), 'soil', (.35, .22, .14), bevel=.04)
            for k in range(8): x.cyl('flower', (bx - 1.1 + k * .31, 8 + (k % 2) * .3 - .15, .35), .12, .12, 'flower', x.pick([(.95, .3, .4), (.95, .8, .2), (.8, .4, .9), (1, 1, 1)]))
        for px in (-3, 9, 24): lamp(x, px, 1.6)
        for sx in (-1, 1): x.cyl('swingpost', (24 + sx * 1.2, 12, 1.3), .07, 2.6, 'metal', (.8, .2, .2), 'metal', rot=(0, sx * .25, 0))
        x.B('swingbar', (24, 12, 2.55), (2.8, .1, .1), 'metal', (.8, .2, .2), kind='metal'); x.B('swingseat', (23.6, 12, .8), (.5, .3, .05), 'wood', (.3, .3, .8)); x.B('swingseat', (24.4, 12, .8), (.5, .3, .05), 'wood', (.3, .3, .8))

@kit
def sports(x, loc):
    ground(x, 160, (.5, .5, .48))
    x.B('track', (0, 14, .01), (62, 40, .04), 'track', (.7, .3, .22), .9, bevel=0)
    for k in range(12): x.B('mow', (-22 + k * 4, 14, .03), (4, 26, .03), 'grass', (.26, .56 if k % 2 else .5, .22), .9, bevel=0)
    if x.detail():
        for ln in ((0, 14, 48, .15), (0, 1.0, 48, .15), (0, 27, 48, .15)): x.B('line', (ln[0], ln[1], .06), (ln[2], ln[3], .01), 'line', (1, 1, 1), .6, bevel=0)
        for sx in (-24, 24): x.B('line', (sx, 14, .06), (.15, 26, .01), 'line', (1, 1, 1), .6, bevel=0)
        x.cyl('circle', (0, 14, .06), 3.2, .01, 'line', (1, 1, 1), v=48).scale = (1, 1, 1)
        for sx in (-24, 24):  # goals
            for sy in (-3.6, 3.6): x.cyl('gpost', (sx, 14 + sy, 1.2), .06, 2.4, 'goal', (1, 1, 1))
            x.B('gbar', (sx, 14, 2.4), (.1, 7.3, .1), 'goal', (1, 1, 1), bevel=0)
        for k in range(6):  # bleachers
            x.B('stand', (0, 40 + k * 1.2, .5 + k * .55), (50, 1.1, .2), 'bleacher', x.pick([(.4, .45, .55), (.55, .35, .3)]), .8)
        for k in range(-4, 5):
            for row in range(5): x.B('fan', (k * 4.5 + x.r(-.5, .5), 40.4 + row * 1.2, 1.25 + row * .55), (.6, .4, .9), 'fan', x.pick(CARS + PAST), .8, bevel=.1)
        for px in (-26, 26):
            x.cyl('floodpole', (px, 0, 6), .15, 12, 'metal', (.35, .35, .38), 'metal'); x.B('floodlamp', (px, -.5, 12.2), (2.2, .3, 1.2), 'bulb', (1, 1, .9), kind='emit')
        for fx in range(-30, 31, 6): x.B('fence', (fx, -2, .7), (.06, .06, 1.4), 'fence', (.2, .2, .22), kind='metal', bevel=0)
        x.B('fencerail', (0, -2, 1.3), (62, .05, .05), 'fence', (.2, .2, .22), kind='metal', bevel=0)

@kit
def fantasy(x, loc):
    ground(x, 160, (.28, .5, .3), 'grass')
    x.B('path', (0, 6, .02), (3.2, 40, .05), 'stone', (.6, .58, .55), .9, bevel=0)
    def tower(px, py, r, h):
        x.cyl('tower', (px, py, h / 2), r, h, 'stone', x.pick([(.65, .64, .66), (.7, .66, .6)]))
        x.cyl('tcap', (px, py, h + r * .9), r * 1.25, r * 1.8, 'tcap', x.pick([(.55, .15, .25), (.2, .3, .6), (.4, .2, .55)]), cone=True)
        if x.detail():
            for a in range(3): x.B('twin', (px + r * math.cos(a * 2.1 - 1.2) * .98, py + r * math.sin(a * 2.1 - 1.2) * .98 - r * .3, h * .7), (.5, .1, .9), 'glass', (1., .85, .4), kind='emit')
    tower(-9, 24, 2.6, 13); tower(9, 24, 2.6, 13); tower(0, 30, 3.2, 18); tower(-17, 22, 2., 9); tower(17, 22, 2., 9)
    x.B('keep', (0, 24, 5), (14, 6, 10), 'stone', (.68, .65, .62), .9, bevel=.05)
    x.B('gate', (0, 20.9, 2.2), (3.2, .3, 4.4), 'door', (.3, .2, .12), .7)
    for sx in (-1, 1):
        x.B('wall', (sx * 22 + 0, 20, 3), (16, 2, 6), 'stone', (.66, .63, .6), .9)
        for k in range(8): x.B('merlon', (sx * 22 - 7 + k * 2, 20, 6.5), (1., 2., 1.), 'stone', (.66, .63, .6), .9)
    if x.detail():
        for k in range(14):  # glowing crystals + mushrooms for a magical feel
            a = x.r(0, 6.3); d = x.r(8, 26); px, py = math.cos(a) * d, 4 + abs(math.sin(a)) * d * .6
            x.cyl('crystal', (px, py, .7), .3, 1.4 + x.r(0, 1), 'crystal', x.pick([(.4, .8, 1.), (.8, .5, 1.), (.5, 1., .7)]), 'emit', cone=True, v=5)
        for k in range(10):
            px, py = x.r(-26, 26), x.r(0, 14)
            if abs(px) < 3: continue
            x.cyl('stem', (px, py, .3), .12, .6, 'stem', (.95, .92, .85)); x.cyl('cap', (px, py, .7), .45, .4, 'cap', x.pick([(.9, .15, .2), (.9, .6, .2), (.6, .3, .8)]), cone=True)
        for sx in (-6, 6): x.B('banner', (sx, 20.7, 7), (1.2, .06, 4), 'banner', (.6, .1, .2), .8, bevel=0)
    for k in range(14):
        tx = x.r(-40, 40)
        if abs(tx) < 14: tx += 28 * (1 if tx >= 0 else -1)  # keep the approach to the gate open
        tree_at(x, tx, x.r(-2, 14), x.pick(['pine', 'pine', 'poplar', 'oak']), x.r(.9, 1.5))

def build(preset, stage=8, seed=1, tod='day', loc=None):
    x = Ctx(stage, seed, tod, loc); KITS[preset](x, loc); return x.objs

import rbx_world, rbx_rooms  # noqa: E402,F401  (register the extended kit library)
