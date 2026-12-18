"""Procedural architecture: layered facades with recessed windows, frames, mullions, balconies, railings, awnings, signs, doors+steps, roofs, towers.
Repeated small parts are accumulated in a Batch (one mesh per material) so a street of 10 buildings stays a few hundred objects.
Y is depth; facades face -Y (camera side); every function takes the facade front plane py."""
import bpy, bmesh, math
from mathutils import Vector, Matrix
import rbx_char as C
import rbx_tex

class Batch:
    """Collects boxes per material into single meshes."""
    def __init__(s, x): s.x = x; s.bm = {}; s.mat = {}
    def use(s, key, material): s.mat[key] = material; s.bm.setdefault(key, bmesh.new()); return key
    def box(s, key, c, size, rot=None):
        m = Matrix.Translation(c)
        if rot: m = m @ Matrix.Rotation(rot[2], 4, 'Z') @ Matrix.Rotation(rot[1], 4, 'Y') @ Matrix.Rotation(rot[0], 4, 'X')
        bmesh.ops.create_cube(s.bm[key], size=1.0, matrix=m @ Matrix.Diagonal((size[0], size[1], size[2], 1)))
    def flush(s, name='batch'):
        for k, bm in s.bm.items():
            if not bm.verts: continue
            me = bpy.data.meshes.new(name + '_' + k); bm.to_mesh(me); bm.free(); o = bpy.data.objects.new(name + '_' + k, me); bpy.context.collection.objects.link(o)
            me.materials.append(s.mat[k]); s.x.objs.append(o)
        s.bm = {}

def TB(x, name, c, size, tex, rgb, plane='xz', scale=1., rough=None, bevel=.01, role='wall'):
    if x.stage < 4: return x.B(name, c, size, role, rgb, .8, bevel=bevel)
    o = C.box(name, c, size, rbx_tex.mat(tex, rgb, plane, scale, rough), bevel); x.objs.append(o); return o

def tmat(x, tex, rgb, plane='xz', scale=1., role='wall'):
    return rbx_tex.mat(tex, rgb, plane, scale) if x.stage >= 4 else x.m(role, rgb, .8)

BRICKS = [(.62, .3, .22), (.55, .26, .2), (.7, .4, .3), (.48, .3, .26), (.66, .34, .24)]
PLASTERS = [(.93, .86, .7), (.9, .78, .62), (.85, .9, .8), (.95, .82, .76), (.8, .85, .92), (.96, .93, .85)]
TRIMS = [(.92, .9, .84), (.25, .22, .2), (.85, .85, .88)]
AWN = [((.85, .15, .15), (.95, .95, .92)), ((.15, .45, .75), (.95, .95, .92)), ((.9, .65, .1), (.95, .95, .92)), ((.2, .6, .35), (.95, .95, .92))]
SIGNS = [(.9, .2, .25), (.15, .6, .8), (.95, .75, .15), (.3, .75, .4), (.8, .3, .7), (.95, .5, .15)]

def _glass_cell(x, bt, keys, px, py, z, ww, wh, lit, trim_key):
    """One recessed window: dark/lit interior, glass, 4-part frame, mullions, sill."""
    G, I, F = keys
    bt.box(I, (px, py + 1.1, z), (ww * .96, .05, wh * .96))
    bt.box(G, (px, py + .3, z), (ww, .03, wh))
    fw = .09
    for dx in (-1, 1): bt.box(F, (px + dx * (ww / 2 + fw / 2), py + .2, z), (fw, .22, wh + fw * 2))
    for dz in (-1, 1): bt.box(F, (px, py + .2, z + dz * (wh / 2 + fw / 2)), (ww + fw * 2, .22, fw))
    bt.box(F, (px, py + .26, z), (.05, .06, wh)); bt.box(F, (px, py + .26, z + wh * .12), (ww, .06, .05))
    bt.box(F, (px, py - .06, z - wh / 2 - fw - .04), (ww + .35, .38, .08))  # sill projects forward

def _interior_mats(x, bt, lit_prob):
    G = bt.use('glass', x.m('glass', (.12, .22, .3), .08, 'glass')); F = bt.use('frame', x.m('frame', (.9, .9, .88), .5))
    dark = bt.use('int_dark', x.m('intd', (.05, .07, .1), .9)); warm = bt.use('int_warm', x.m('intw', (1., .72, .35), .7, 'emit'))
    return G, dark, warm, F

def _railing(x, bt, key, x0, x1, y, z, h=1.0, post=.55):
    n = max(2, int((x1 - x0) / post)); bt.box(key, ((x0 + x1) / 2, y, z + h), ((x1 - x0), .06, .06)); bt.box(key, ((x0 + x1) / 2, y, z + h * .45), ((x1 - x0), .04, .04))
    for k in range(n + 1): bt.box(key, (x0 + k * (x1 - x0) / n, y, z + h / 2), (.04, .04, h))

def _roof_flat(x, bt, key_par, px, py, d, w, H, props=True):
    bt.box(key_par, (px, py + .15, H + .45), (w + .3, .3, .9)); bt.box(key_par, (px, py + d - .15, H + .45), (w + .3, .3, .9))
    for sx in (-1, 1): bt.box(key_par, (px + sx * (w / 2 + .0), py + d / 2, H + .45), (.3, d, .9))
    bt.box(key_par, (px, py + .05, H + .95), (w + .5, .5, .12))  # cornice cap
    if props:
        for _ in range(int(x.r(1, 4))):
            ax, ay = px + x.r(-w / 2 + 1.5, w / 2 - 1.5), py + x.r(2, d - 2); bt.box('ac', (ax, ay, H + .5), (x.r(.8, 1.6), x.r(.8, 1.4), x.r(.6, 1.0)))
        if x.r() < .5: x.cyl('tank', (px + x.r(-w / 3, w / 3), py + d * .6, H + 1.6), .9, 1.6, 'tank', (.5, .5, .55), 'metal')

def facade(x, px, py, w, floors, style='brick_school', d=9., door=True, sign=None):
    """Build one building. Returns its height."""
    S = dict(brick_school=dict(tex='brick', cols=BRICKS, fh=3.5, pitch=3.0, ww=1.9, wh=2.0), shop=dict(tex='plaster', cols=PLASTERS + BRICKS, fh=3.3, pitch=2.7, ww=1.6, wh=1.8),
             timber=dict(tex='plaster', cols=PLASTERS[:3] + [(.95, .9, .78)], fh=3.0, pitch=2.4, ww=1.2, wh=1.4), sandstone=dict(tex='stone_block', cols=[(.85, .72, .5), (.8, .68, .48), (.9, .78, .55)], fh=4.0, pitch=3.4, ww=1.1, wh=2.2),
             apartment=dict(tex='concrete', cols=[(.78, .78, .76), (.7, .72, .76), (.85, .8, .7)], fh=3.1, pitch=2.8, ww=2.0, wh=1.9))[style]
    wall = x.pick(S['cols']); fh = S['fh']; H = fh * floors; pitch = S['pitch']; ww, wh = S['ww'], S['wh']; ncol = max(1, int(w // pitch)); pitch = w / ncol
    bt = Batch(x); detail = x.detail(); night = getattr(x, 'night', False)
    trim_rgb = x.pick(TRIMS) if style != 'sandstone' else (.7, .6, .45)
    if style == 'timber': return _timber(x, px, py, w, floors, S, wall, d)
    if style == 'sandstone': return _sandstone(x, px, py, w, floors, S, wall, d)
    # core set back .3 so the front layer forms real recesses
    TB(x, 'core', (px, py + .3 + (d - .3) / 2, H / 2), (w, d - .3, H), S['tex'], wall, 'xz', 1., bevel=.02)
    if not detail: return H
    pierm = bt.use('pier', tmat(x, S['tex'], wall)); trim = bt.use('trim', x.m('trim', trim_rgb, .6)); G, dark, warm, F = _interior_mats(x, bt, .4); rail = bt.use('rail', x.m('rail', (.16, .18, .22), .4, 'metal'))
    slab = bt.use('slab', x.m('slab', (.7, .7, .68), .8)); bt.use('ac', x.m('ac', (.82, .84, .86), .5, 'metal'))
    doorcol = ncol // 2
    for f in range(floors):
        z0 = f * fh; zc = z0 + fh * .55
        for k in range(ncol):
            cx = px - w / 2 + (k + .5) * pitch
            if f == 0 and door and k == doorcol:
                _door(x, bt, cx, py, style, trim, F, G); continue
            if style == 'shop' and f == 0:  # storefront: wide glass + lit interior + awning
                sw = pitch - .5; lit = x.r() < .8 or night
                bt.box(dark if not lit else warm, (cx, py + 1.2, 1.5), (sw, .05, 2.2)); bt.box(G, (cx, py + .3, 1.5), (sw, .04, 2.2))
                for dx in (-1, 1): bt.box(F, (cx + dx * (sw / 2), py + .2, 1.5), (.1, .2, 2.4))
                bt.box(F, (cx, py + .2, 2.7), (sw + .1, .2, .14)); bt.box(F, (cx, py + .2, .4), (sw + .1, .2, .8))
                continue
            lit = (x.r() < (.55 if night else .12))
            _glass_cell(x, bt, (G, warm if lit else dark, F), cx, py, zc, ww, wh, lit, trim)
            if x.r() < .08: bt.box('ac', (cx + ww * .1, py - .35, zc - wh * .42), (.8, .5, .55))  # window AC unit
            # lintel + pier cap
            bt.box(pierm, (cx + pitch / 2, py + .15, z0 + fh / 2), (pitch - ww - .0, .3, fh))
        bt.box(slab, (px, py + .05, z0 + .08), (w + .2, .4, .16))  # floor band projects slightly
        if style in ('brick_school', 'apartment') and f >= 1:
            bt.box(slab, (px, py - .6, z0 + .1), (w, 1.2, .14)); _railing(x, bt, rail, px - w / 2 + .2, px + w / 2 - .2, py - 1.15, z0 + .1)
    bt.box(trim, (px, py + .05, H + .02), (w + .3, .5, .18))
    _roof_flat(x, bt, trim, px, py, d, w, H)
    # sign band
    if style in ('brick_school', 'shop') or sign:
        sy = fh * (1 if style == 'shop' else floors) - (.7 if style == 'shop' else 0) + (.55 if style == 'shop' else -1.1)
        sc = x.pick(SIGNS); bt.use('signb', x.m('signb', (.12, .12, .14), .5)); bt.use('signt', x.m('signt', sc, .5, 'emit'))
        bw = min(w * .6, 6.); bt.box('signb', (px, py - .12, sy), (bw, .12, .9))
        t = -bw / 2 + .3
        while t < bw / 2 - .4:
            lw = x.r(.18, .5); bt.box('signt', (px + t + lw / 2, py - .2, sy), (lw, .04, .5)); t += lw + .1
    if style == 'shop':
        c1, c2 = x.pick(AWN); a1 = bt.use('awn1', x.m('awn1', c1, .7)); a2 = bt.use('awn2', x.m('awn2', c2, .7)); n = int(w / .5)
        for k in range(n): bt.box(a1 if k % 2 == 0 else a2, (px - w / 2 + (k + .5) * w / n, py - .55, 2.9), (w / n, 1.3, .06), rot=(.35, 0, 0))
    bt.flush('bld'); return H

def _door(x, bt, cx, py, style, trim, F, G):
    dc = x.pick([(.55, .2, .15), (.2, .35, .6), (.25, .45, .3), (.85, .7, .2), (.3, .3, .35)]); dk = bt.use('door' + str(dc), x.m('door', dc, .5))
    bt.box(F, (cx, py + .15, 1.2), (1.9, .25, .12 + 2.4)); bt.box(dk, (cx, py + .35, 1.1), (1.5, .08, 2.2)); bt.box(G, (cx, py + .3, 1.6), (1.2, .05, .8))
    for k in range(3): bt.box(trim, (cx, py - .3 - k * .3, .08 + k * .0 + .1 * (2 - k) * 0 + .12 * k), (2.2 - 0.2 * k * 0, .6 + .02, .16)) if False else bt.box(trim, (cx, py - .3 - k * .32, .09 + k * 0), (2.4, .32, .18 * (3 - k)))
    bt.box(trim, (cx, py - .75, 2.75), (2.6, 1.6, .14))  # entrance canopy

def _timber(x, px, py, w, floors, S, wall, d):
    fh = S['fh']; H = fh * floors + 1.2; bt = Batch(x)
    TB(x, 'core', (px, py + d / 2, fh * floors / 2), (w, d, fh * floors), 'plaster', wall, 'xz', 1., bevel=.02)
    bm = bt.use('beam', x.m('beam', (.2, .12, .08), .8)); win = bt.use('twin', x.m('tw', (.1, .16, .24), .1, 'glass')); F = bt.use('tf', x.m('tf', (.28, .17, .1), .7)); warm = bt.use('twarm', x.m('tw2', (1., .7, .35), .7, 'emit'))
    sh = bt.use('shutter', x.m('shut', x.pick([(.2, .45, .3), (.15, .3, .5), (.55, .15, .15)]), .7)); fl = bt.use('flower', x.m('fl', x.pick([(.9, .2, .3), (.95, .75, .15), (.7, .3, .8)]), .8)); gr = bt.use('leaves', x.m('lv', (.2, .5, .2), .8))
    for f in range(floors):
        z0 = f * fh; jet = .5 if f >= 1 else 0.
        bt.box(bm, (px, py - jet, z0 + .12), (w + .1, .22 + jet, .24))
        n = max(2, int(w / 1.5)); posts = [px - w / 2 + k * w / n for k in range(n + 1)]
        for xp in posts: bt.box(bm, (xp, py - jet - .03, z0 + fh / 2), (.2, .2, fh))
        for k in range(n):
            cx = posts[k] + w / n / 2
            if x.r() < .45: bt.box(bm, (cx, py - jet - .04, z0 + fh / 2), (.14, .12, math.hypot(w / n, fh) * .95), rot=(0, (1 if x.r() < .5 else -1) * math.atan2(w / n, fh), 0))
            if f == 0 and k == n // 2: bt.box(F, (cx, py - .06, 1.2), (1.3, .1, 2.4)); continue
            lit = x.r() < .5; bt.box(warm if lit else win, (cx, py - jet - .08, z0 + fh * .55), (.8, .06, 1.0)); bt.box(F, (cx, py - jet - .1, z0 + fh * .55), (.95, .08, 1.15)) if False else None
            for dx in (-1, 1): bt.box(sh, (cx + dx * .6, py - jet - .1, z0 + fh * .55), (.3, .06, 1.1))
            bt.box(F, (cx, py - jet - .22, z0 + fh * .55 - .6), (1.0, .3, .12)); bt.box(fl, (cx, py - jet - .24, z0 + fh * .55 - .5), (.9, .24, .14)); bt.box(gr, (cx, py - jet - .26, z0 + fh * .55 - .42), (.8, .2, .1))
    # steep gable roof (tiles) running along X
    rise = 2.6 + w * .1; zr = fh * floors
    for s in (-1, 1): TB(x, 'roof', (px, py - .4 + d / 2 + s * d * .25, zr + rise / 2), (w + 1.2, d * .55, .3), 'roof_tiles', x.pick([(.62, .28, .2), (.55, .3, .22), (.4, .3, .3)]), 'xy', .8, bevel=.02, role='roof').rotation_euler = (s * math.atan2(rise, d / 2), 0, 0)
    bt.box(bm, (px - w / 2 - .1, py + d / 2, zr + rise / 2), (.2, d, rise)) if False else None
    bt.flush('tmb'); return zr + rise

def _sandstone(x, px, py, w, floors, S, wall, d):
    fh = S['fh']; H = fh * floors; bt = Batch(x)
    TB(x, 'core', (px, py + d / 2, H / 2), (w, d, H), 'stone_block', wall, 'xz', 1., bevel=.03)
    cr = bt.use('cren', tmat(x, 'stone_block', wall)); dk = bt.use('gate_dark', x.m('gd', (.04, .04, .05), .9)); bn = bt.use('banner', x.m('bn', (.7, .1, .12), .8)); gd = bt.use('gold', x.m('gold', (.95, .75, .2), .4, 'metal')); sl = bt.use('slit', x.m('slit', (.03, .03, .05), .9))
    n = int(w / 1.2)
    for k in range(n):
        if k % 2 == 0: bt.box(cr, (px - w / 2 + (k + .5) * w / n, py + .3, H + .5), (w / n, .6, 1.0))
    for k in range(int(w // 4)):
        cx = px - w / 2 + (k + .5) * w / int(w // 4); bt.box(sl, (cx, py - .02, H * .62), (.25, .1, 1.4))
        if x.r() < .6: bt.box(bn, (cx + 1.0, py - .08, H * .5), (1.0, .06, 3.0)); bt.box(gd, (cx + 1.0, py - .12, H * .55), (.5, .04, .5), rot=(0, 0, math.pi / 4))
    bt.flush('snd'); return H

def tower(x, px, py, r, h, wall=(.85, .72, .5), roof=(.2, .3, .6)):
    x.cyl('tower', (px, py, h / 2), r, h, 'stone', wall, v=20); x.cyl('troof', (px, py, h + r * .9), r * 1.25, r * 1.8, 'troof', roof, cone=True, v=20)
    for k in range(10):
        a = k / 10 * 2 * math.pi; x.B('cren', (px + math.cos(a) * r, py + math.sin(a) * r, h + .02), (.5, .5, .5), 'stone', wall, .9, rot=(0, 0, a)) if False else None

def gate_arch(x, px, py, w, h, wall=(.85, .72, .5), thick=2.5):
    """Castle/arena gate: stone frame with a dark arched opening (segments around a half circle)."""
    r = w / 2; segs = 14
    x.B('gate_l', (px - r - 1.5, py + thick / 2, (h + r) / 2), (3, thick, h + r), 'stone', wall, .9)
    x.B('gate_r', (px + r + 1.5, py + thick / 2, (h + r) / 2), (3, thick, h + r), 'stone', wall, .9)
    x.B('gate_dark', (px, py + thick, (h) / 2), (w, .1, h), 'gdark', (.03, .03, .04), .9)
    for k in range(segs + 1):
        a = math.pi * k / segs; x.B('arch', (px + math.cos(a) * (r + .4), py + thick / 2, h + math.sin(a) * (r + .4)), (.9, thick, .9), 'stone', wall, .9, rot=(0, -(a - math.pi / 2), 0))
    x.B('gate_top', (px, py + thick / 2, h + r + 2.4), (w + 6, thick, 3.4), 'stone', wall, .9)
    for k in range(int((w + 6) / 1.4)): x.B('cren', (px - (w + 6) / 2 + .7 + k * 1.4, py + thick / 2, h + r + 4.5), (.8, thick, 1.0), 'stone', wall, .9, bevel=.01) if k % 2 == 0 else None

def row(x, py, x0, x1, styles, floors=(2, 4), gap=(0, .8), d=9.):
    """A varied row of buildings along X: consecutive buildings never share style+colour+floors; widths and heights vary."""
    px = x0; last = None
    while px < x1:
        for _ in range(6):
            st = x.pick(styles); fl = int(x.r(floors[0], floors[1] + .99)); w = x.r(6, 11) if st != 'timber' else x.r(5, 8)
            if (st, fl) != last: break
        last = (st, fl); facade(x, px + w / 2, py, w, fl, st, d); px += w + x.r(*gap)
