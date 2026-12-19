"""Site builder (Blender): rbx_sitelayout.layout() -> real geometry. One site, built once, seen from every camera.
Every dressing kind has a builder here; unknown kinds raise (no silent skips). Materials use world-space procedural textures (rbx_tex) so neighbouring pieces line up.
Ground is never one flat colour: mown-stripe grass, trodden gravel on the paths, mulch beds, pond water with a bank, distant hills and a town ring beyond the fence."""
import bpy, math, os, random
from mathutils import Vector
import rbx_char as C, rbx_nature, rbx_tex, rbx_props
from rbx_kits import Ctx, car as _car, lamp as _lamp
from rbx_sitelayout import seg_dist

FONT = None
def _font():
    global FONT
    if FONT is None:
        p = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..', 'engine/assets/fonts/LilitaOne-Regular.ttf')
        FONT = bpy.data.fonts.load(os.path.abspath(p)) if os.path.exists(p) else False
    return FONT

def text(x, s, loc, size, rgb, rot=(math.pi / 2, 0, 0), emit=0., align='CENTER'):
    cu = bpy.data.curves.new('t', 'FONT'); cu.body = s; cu.size = size; cu.align_x = align; cu.extrude = size * .04; cu.bevel_depth = size * .01
    f = _font()
    if f: cu.font = f
    o = bpy.data.objects.new('txt', cu); bpy.context.collection.objects.link(o); o.location = loc; o.rotation_euler = rot
    m = C.mat('txt', rgb, .5, 0.); 
    if emit: b = m.node_tree.nodes['Principled BSDF']; b.inputs['Emission Color'].default_value = (*(c ** 2.2 for c in rgb), 1); b.inputs['Emission Strength'].default_value = emit
    cu.materials.append(m); x.objs.append(o); return o

def merged(x, name, boxes, role, rgb, rough=.6):
    """One mesh from many axis-aligned boxes [(cx,cy,cz,sx,sy,sz)]: hundreds of slats cost one object instead of hundreds of bpy.ops calls."""
    import bmesh
    bm = bmesh.new()
    for cx, cy, cz, sx, sy, sz in boxes:
        r = bmesh.ops.create_cube(bm, size=1.); bmesh.ops.scale(bm, vec=(sx, sy, sz), verts=r['verts']); bmesh.ops.translate(bm, vec=(cx, cy, cz), verts=r['verts'])
    me = bpy.data.meshes.new(name); bm.to_mesh(me); bm.free(); o = bpy.data.objects.new(name, me); bpy.context.collection.objects.link(o); o.data.materials.append(x.m(role, rgb, rough)); x.objs.append(o); return o

def _local(x, d, fn):
    """Build at origin then move/rotate the whole group (pivot empty) to the layout position."""
    n0 = len(x.objs); fn(); piv = bpy.data.objects.new(d['kind'], None); bpy.context.collection.objects.link(piv); piv.location = (d['x'], d['y'], 0); piv.rotation_euler.z = math.radians(d['yaw']); s = d.get('scale', 1.); piv.scale = (s, s, s)
    for o in x.objs[n0:]:
        if o.parent is None: o.parent = piv
    x.objs.append(piv); return piv

# ----------------------------------------------------------------- builders (built around origin, facing the layout yaw)
def b_banner_arch(x, d):
    def f():
        for sx in (-2.3, 2.3): x.B('post', (sx, 0, 1.7), (.3, .3, 3.4), 'wood', (.85, .85, .9), .5); x.B('cap', (sx, 0, 3.45), (.4, .4, .1), 'wood', (.85, .15, .15), .5)
        x.B('beam', (0, 0, 3.2), (5.2, .25, .5), 'wood', (.85, .15, .15), .5); x.B('banner', (0, -.15, 2.55), (4.4, .05, .9), 'banner', (.98, .95, .88), .8)
        text(x, d.get('text', 'WELCOME'), (0, -.2, 2.38), .6, (.8, .1, .1), rot=(math.pi / 2, 0, 0))
        for k in range(7): x.cyl('bunting', (-2.2 + k * .73, -.2, 3.0 - .1 * (k % 2)), .09, .02, 'flag', x.pick([(.95, .3, .2), (.2, .55, .9), (.98, .8, .15), (.3, .75, .4)]), rot=(math.pi / 2, 0, 0), cone=True, v=3)
    _local(x, d, f)

def b_pad(x, d):
    def f():
        x.cyl('pad', (0, 0, .03), 2.6, .06, 'padc', (.62, .62, .6), v=48); x.cyl('ring', (0, 0, .07), 2.2, .02, 'ring', (.95, .8, .1), v=48); x.cyl('ring2', (0, 0, .075), 1.9, .02, 'padc', (.62, .62, .6), v=48)
        x.cyl('plate', (0, 0, .09), .55, .05, 'plate', (.3, .3, .34), 'metal', v=24)
        for sx in (-.28, .28): x.cyl('rail', (sx, 0, .5), .025, 1.0, 'rail', (.8, .8, .85), 'metal', v=8)
        x.B('stand', (0, .3, .08), (.9, .5, .1), 'plate', (.3, .3, .34), kind='metal')
        for k in range(8):
            a = k * math.pi / 4; x.B('hazard', (math.cos(a) * 2.45, math.sin(a) * 2.45, .08), (.35, .22, .03), 'haz', (.95, .8, .1) if k % 2 else (.15, .15, .15), rot=(0, 0, a), bevel=0)
    _local(x, d, f)

def b_table(x, d):
    def f():
        x.B('top', (0, 0, .78), (2.4, 1.0, .06), 'wood', (.72, .55, .35), .6)
        for sx in (-1.1, 1.1):
            for sy in (-.4, .4): x.B('leg', (sx, sy, .38), (.07, .07, .76), 'wood', (.4, .3, .2), .6)
        x.B('cloth', (0, -.52, .6), (2.45, .03, .4), 'cloth', d.get('cloth', (.95, .95, .9)) if d.get('owner') != 'antagonist' else (.95, .75, .1), .9, bevel=0)
        if d.get('owner') == 'antagonist': x.B('stand', (0, .1, .87), (.5, .5, .12), 'plate', (.2, .2, .24), .5)
        else:
            for k, c in enumerate(((.9, .3, .3), (.3, .6, .9), (.95, .8, .2))):
                x.cyl('mini', (-.7 + k * .7, .0, .98), .05, .36, 'minirocket', c); x.cyl('mininose', (-.7 + k * .7, .0, 1.2), .05, .1, 'minirocket', (.95, .95, .95), cone=True)
        x.B('sign', (0, -.56, .97), (1.1, .03, .28), 'sign', (.98, .96, .9), .8)
    _local(x, d, f)

def b_canopy(x, d):
    def f():
        col = d.get('color', (.85, .2, .2))
        for sx in (-1.75, 1.75):
            for sy in (-1.2, 1.2): x.cyl('pole', (sx, sy, 1.3), .04, 2.6, 'pole', (.8, .8, .85), 'metal', v=8)
        x.B('roof', (0, 0, 2.55), (3.9, 2.8, .08), 'fabric', col, .9, bevel=0)
        for sgn in (-1, 1): x.B('valance', (0, sgn * 1.4, 2.4), (3.9, .04, .28), 'fabric2', (.97, .97, .95), .9, bevel=0)
        for k in range(5): x.B('stripe', (-1.6 + k * .8, 0, 2.6), (.4, 2.8, .01), 'fabric2', (.97, .97, .95), .9, bevel=0)
    _local(x, d, f)

def b_scoreboard(x, d):
    def f():
        x.B('board', (0, 0, 3.1), (3.2, .25, 1.3), 'sb', (.07, .07, .09), .5)
        text(x, 'LAUNCH', (0, -.15, 3.3), .42, (1, .75, .15), emit=3.)
        text(x, '10:00', (0, -.15, 2.8), .52, (.3, 1, .45), emit=3.)
        for sx in (-1.3, 1.3): x.cyl('post', (sx, 0, 1.2), .08, 2.4, 'post', (.35, .35, .38), 'metal', v=10)
    _local(x, d, f)

def b_pond(x, d):
    rx, ry = d.get('rx', 6.5), d.get('ry', 6.5)
    def f():
        o = x.cyl('water', (0, 0, .015), 1., .02, 'water', (.2, .5, .62), 'glass', v=48); o.scale = (rx, ry, 1)
        mw = o.material_slots[0].material.node_tree.nodes['Principled BSDF']; mw.inputs['Roughness'].default_value = .05; mw.inputs['Base Color'].default_value = (.04, .2, .26, 1)
        o2 = x.cyl('bank', (0, 0, .0), 1., .018, 'bank', (.32, .27, .18), v=48); o2.scale = (rx * 1.12, ry * 1.12, 1); r = random.Random(int(d['x'] * 7))
        for k in range(26):
            a = k / 26 * 6.283 + r.uniform(-.1, .1); x.B('rock', (math.cos(a) * rx * 1.07, math.sin(a) * ry * 1.07, .12), (r.uniform(.2, .38), r.uniform(.2, .32), r.uniform(.12, .2)), 'rock', (.45, .44, .4), .95, rot=(0, 0, a), bevel=.04)
        for k in range(7): x.cyl('pad', (r.uniform(-rx * .6, rx * .6), r.uniform(-ry * .6, ry * .6), .03), r.uniform(.25, .45), .015, 'lily', (.2, .55, .22), v=14)
    _local(x, d, f)

def b_reeds(x, d):
    def f():
        r = random.Random(int(d['x'] * 13 + d['y'])); 
        for k in range(9): x.B('reed', (r.uniform(-.4, .4), r.uniform(-.3, .3), .5), (.03, .03, r.uniform(.8, 1.3)), 'reed', (.45, .6, .25), .8, rot=(r.uniform(-.1, .1), r.uniform(-.15, .15), 0), bevel=0)
    _local(x, d, f)

def b_balloons(x, d):
    def f():
        r = random.Random(11)
        for k, c in enumerate([(.95, .2, .25), (.2, .5, .95), (.98, .8, .15), (.3, .8, .4), (.9, .4, .8)]):
            bpy.ops.mesh.primitive_uv_sphere_add(radius=.2, location=(-1.8 + k * .5 + r.uniform(-.1, .1), -.3, 2.9 + r.uniform(.1, .6)), segments=16, ring_count=10); o = bpy.context.object; o.scale = (1, 1, 1.18); o.data.materials.append(x.m('balloon', c, .2, 'glass')); o.data.shade_smooth(); x.objs.append(o)
            x.B('string', (o.location.x, -.3, 2.4), (.008, .008, .9), 'string', (.9, .9, .9), .5, bevel=0)
    _local(x, d, f)

def b_flag_pole(x, d):
    def f():
        x.cyl('pole', (0, 0, 2.2), .04, 4.4, 'pole', (.85, .85, .9), 'metal', v=8); x.B('flag', (.45, 0, 4.0), (.9, .03, .55), 'flag', d.get('color', (.9, .2, .2)), .8, bevel=0)
        x.B('flag2', (.45, 0, 4.0), (.9, .04, .12), 'flagstripe', (.97, .97, .95), .8, bevel=0)
    _local(x, d, f)

def b_picnic(x, d):
    def f():
        x.B('blanket', (0, 0, .015), (2.3, 1.8, .03), 'blanket', (.9, .25, .25), .95, bevel=0)
        for k in range(5): x.B('chk', (-.9 + k * .45, 0, .03), (.2, 1.8, .006), 'blanket2', (.97, .97, .95), .95, bevel=0)
        x.B('basket', (.4, .2, .18), (.5, .35, .26), 'wicker', (.7, .5, .25), .9, bevel=.04); x.B('cup', (-.4, -.3, .1), (.1, .1, .15), 'cup', (.95, .3, .3), .5)
    _local(x, d, f)

def b_cooler(x, d):
    def f(): x.B('cooler', (0, 0, .25), (.6, .4, .5), 'cooler', (.2, .5, .85), .5); x.B('lid', (0, 0, .52), (.62, .42, .05), 'cooler2', (.95, .95, .95), .5)
    _local(x, d, f)

def b_bike_rack(x, d):
    def f():
        for k in range(5): x.cyl('hoop', (-.9 + k * .45, 0, .3), .3, .04, 'metal', (.6, .6, .65), 'metal', rot=(math.pi / 2, 0, 0), v=14)
        r = random.Random(3)
        for k in (0, 2):
            for w in (-.4, .4): x.cyl('wheel', (-.9 + k * .45 + .1, w, .3), .3, .03, 'tyre', (.05, .05, .05), rot=(0, math.pi / 2, 0), v=16)
            x.B('frame', (-.9 + k * .45 + .1, 0, .45), (.04, 1.0, .05), 'bikeframe', x.pick([(.9, .2, .2), (.2, .5, .9), (.95, .75, .1)]), .4)
    _local(x, d, f)

def b_hose_reel(x, d):
    def f(): x.cyl('reel', (0, 0, .6), .35, .15, 'reel', (.85, .15, .15), rot=(math.pi / 2, 0, 0), v=18); x.B('stand', (0, 0, .2), (.12, .5, .4), 'plate', (.3, .3, .34), kind='metal')
    _local(x, d, f)

def b_fence_run(x, d):
    L = d.get('length', 20.)
    def f():
        n = int(L / 2.0)
        merged(x, 'posts', [(-L / 2 + k * L / n, 0, .65, .12, .12, 1.3) for k in range(n + 1)], 'fencepost', (.85, .85, .8))
        merged(x, 'rails', [(0, 0, z, L, .06, .1) for z in (.45, .9)], 'fencerail', (.88, .88, .84))
        merged(x, 'slats', [(-L / 2 + .25 + k * .5, -.02, .6, .1, .03, 1.0) for k in range(int(L / .5))], 'fenceslat', (.9, .9, .86))
    _local(x, d, f)

_TREE_BASE = {}
def _tree_base(kind, variant):
    """Build each species/variant once at the origin (hidden); every tree in the scene is a linked copy (shared mesh + materials), moved/rotated/scaled by a pivot."""
    key = (kind, variant)
    if key not in _TREE_BASE:
        objs = rbx_nature.tree(kind, 0., 0., 1., 100 + variant * 37 + len(kind)); 
        for o in objs: o.hide_render = True; o.hide_viewport = True
        _TREE_BASE[key] = objs
    return _TREE_BASE[key]

def _instance(x, kind, d, s, nvar=3):
    base = _tree_base(kind, int(abs(d['x'] * 7 + d['y'] * 13)) % nvar); piv = bpy.data.objects.new(kind, None); bpy.context.collection.objects.link(piv); piv.location = (d['x'], d['y'], 0); piv.rotation_euler.z = math.radians(d.get('yaw', 0)) if abs(d.get('yaw', 0)) > 7 else d.get('yaw', 0); piv.scale = (s, s, s)
    for o in base:
        c = o.copy(); bpy.context.collection.objects.link(c); c.parent = piv; c.hide_render = False; c.hide_viewport = False; x.objs.append(c)
    x.objs.append(piv)

def b_tree(x, d): _instance(x, d.get('species', 'oak'), d, d.get('scale', 1.))

def b_bush(x, d): _instance(x, 'bush', d, d.get('scale', 1.), nvar=4)

def b_flower_bed(x, d):
    def f():
        x.B('mulch', (0, 0, .06), (2.6, 1.3, .12), 'mulch', (.28, .17, .1), .95, bevel=.04); r = random.Random(int(d['x'] * 3 + d['y']))
        for k in range(14): x.cyl('stem', (r.uniform(-1.1, 1.1), r.uniform(-.5, .5), .22), .015, .3, 'stem', (.25, .55, .2), v=6); 
        for k in range(14): x.cyl('flower', (r.uniform(-1.1, 1.1), r.uniform(-.5, .5), .4), .07, .06, 'flower', x.pick([(.95, .3, .4), (.98, .8, .2), (.85, .4, .9), (.98, .98, .98), (.95, .5, .15)]), v=8)
    _local(x, d, f)

def b_rock(x, d):
    def f():
        r = random.Random(int(d['x'] * 3 + d['y']))
        for k in range(3): x.B('rock', (r.uniform(-.5, .5), r.uniform(-.4, .4), .25 + k * .05), (r.uniform(.7, 1.2), r.uniform(.6, 1.0), r.uniform(.5, .9)), 'rock', (.5, .5, .48), .9, rot=(r.uniform(-.2, .2), r.uniform(-.2, .2), r.uniform(0, 3)), bevel=.12)
    _local(x, d, f)

def b_car(x, d): _car(x, d['x'], d['y'], math.radians(d['yaw']))
def b_lamp(x, d):
    def f(): _lamp(x, 0, 0, 4.0, 1)
    _local(x, d, f)
def b_bench(x, d):
    def f(): x.B('seat', (0, 0, .5), (1.8, .45, .08), 'wood', (.6, .4, .24), .6); x.B('back', (0, .22, .85), (1.8, .08, .5), 'wood', (.6, .4, .24), .6); [x.B('leg', (sx, 0, .25), (.08, .4, .5), 'metal', (.22, .22, .25), .4, 'metal', bevel=0) for sx in (-.8, .8)]
    _local(x, d, f)
def b_bin(x, d):
    def f(): x.cyl('bin', (0, 0, .45), .28, .9, 'bin', (.2, .5, .32)); x.cyl('lid', (0, 0, .93), .3, .06, 'binlid', (.15, .15, .17))
    _local(x, d, f)
def b_sign(x, d):
    def f():
        x.B('post', (0, 0, .8), (.08, .08, 1.6), 'wood', (.4, .3, .2), .6); x.B('board', (0, -.06, 1.45), (1.3, .05, .42), 'sign', (.15, .55, .85), .6)
        text(x, d.get('text', ''), (0, -.1, 1.38), .2, (1, 1, 1))
    _local(x, d, f)

BUILD = dict(banner_arch=b_banner_arch, pad=b_pad, table=b_table, canopy=b_canopy, scoreboard=b_scoreboard, pond=b_pond, reeds=b_reeds, balloons=b_balloons, flag_pole=b_flag_pole,
             picnic=b_picnic, cooler=b_cooler, bike_rack=b_bike_rack, hose_reel=b_hose_reel, fence_run=b_fence_run, tree=b_tree, bush=b_bush, flower_bed=b_flower_bed, rock=b_rock,
             car=b_car, lamp=b_lamp, bench=b_bench, bin=b_bin, sign=b_sign)

def ground(x, lo, tod):
    gr = (.36, .56, .24) if tod in ('golden_hour', 'sunny', 'day') else (.3, .5, .22)
    o = C.box('ground', (0, 14, -.06), (240, 240, .12), rbx_tex.mat('grass', gr, 'xy', 1.6), 0); x.objs.append(o)
    # mown stripes: alternating slightly lighter bands across the field
    for k in range(-8, 9):
        if k % 2: x.B('mow', (k * 3.0, 14, -.002), (3.0, 60, .006), 'mow', (gr[0] * 1.07, gr[1] * 1.07, gr[2] * 1.05), .95, bevel=0)
    for p in lo['paths']:   # trodden gravel on the paths the cast actually walks
        if p['name'] in ('entry_path', 'chase_lane', 'pad_lane'):
            col = (.66, .6, .48) if p['name'] == 'entry_path' else (.46, .4, .28)
            for si, (a, b) in enumerate(zip(p['pts'], p['pts'][1:])):
                L = math.hypot(b[0] - a[0], b[1] - a[1]); w = p['width'] * (1.0 if p['name'] == 'entry_path' else .75); ang = math.atan2(b[1] - a[1], b[0] - a[0]); zc = .006 + si * .0016 + (.0 if p['name'] == 'entry_path' else .0008)
                x.B('path', ((a[0] + b[0]) / 2, (a[1] + b[1]) / 2, zc), (L + .3, w, .004), 'gravel', col, .95, rot=(0, 0, ang), bevel=0)   # strictly increasing heights: coplanar overlaps render black in Cycles
                if p['name'] == 'entry_path':
                    for sd in (-1, 1): x.B('edge', ((a[0] + b[0]) / 2 - math.sin(ang) * sd * w / 2, (a[1] + b[1]) / 2 + math.cos(ang) * sd * w / 2, .02), (L + .3, .12, .05), 'curb', (.78, .76, .72), .85, rot=(0, 0, ang), bevel=.01)
    # exhibition lawn plaza (pavers) in front of the tables and around the pad
    x.B('plaza', (3, 8.5, .02), (13, 6.5, .02), 'plaza', (.74, .7, .64), .85, bevel=0); x.B('plaza2', (10.8, 12.4, .03), (7, 6, .02), 'plaza', (.7, .66, .6), .85, bevel=0)

def backdrop(x, lo):
    """Hills and a town ring beyond the tree ring: the horizon is never a flat line or empty sky."""
    r = random.Random(5)
    for k in range(18):
        a = k / 18 * 6.283; rad = 120 + r.uniform(0, 30); w = r.uniform(40, 70); h = r.uniform(7, 16)
        o = C.box('hill', (math.cos(a) * rad, 12 + math.sin(a) * rad, h * .3 - 2), (w, w * .9, h), rbx_tex.mat('grass', (.34 + r.uniform(-.05, .04), .5 + r.uniform(-.06, .04), .3), 'xy', 3.), 0); o.rotation_euler.z = a + r.uniform(-.3, .3)
        mod = o.modifiers.new('sub', 'SUBSURF'); mod.levels = 2; x.objs.append(o)
    for k in range(34):   # town ring: low blocks with windows, visible through gaps in the trees
        a = r.uniform(0, 6.283); rad = r.uniform(70, 105); w, dd, h = r.uniform(6, 14), r.uniform(6, 10), r.uniform(7, 24)
        px, py = math.cos(a) * rad, 12 + math.sin(a) * rad; col = r.choice([(.88, .8, .7), (.78, .5, .4), (.7, .75, .8), (.9, .88, .8), (.6, .4, .35)])
        o = C.box('town', (px, py, h / 2), (w, dd, h), rbx_tex.mat('plaster', col, 'xz', 1.), .1); o.rotation_euler.z = a + 1.57; x.objs.append(o)
        for fl in range(int(h // 3.2)):
            wn = C.box('tw', (px, py, 2 + fl * 3.2), (w * .8, dd * 1.01, .9), x.m('twin', (.25, .38, .5), .1, 'glass'), 0); wn.rotation_euler.z = a + 1.57; x.objs.append(wn)

def build(lo, tod='golden_hour', seed=1):
    x = Ctx(8, seed, tod, dict(paths=[], cams=[]))
    ground(x, lo, tod); backdrop(x, lo)
    for d in lo['dressing']:
        if d['kind'] not in BUILD: raise KeyError(f"no builder for dressing kind {d['kind']!r}")
        BUILD[d['kind']](x, d)
    return x.objs
