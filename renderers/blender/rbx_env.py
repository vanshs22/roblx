# Roblox-style procedural environments (flat-colour plastic blocks, like the reference videos' built sets).
# Preset 'school_court': 3-storey school block with balconies + railings behind a blue sports court, side wing, trees.
import bpy, math
from mathutils import Vector
from rbx_char import box, mat

def _tree(x, y, s, objs, trunk, leaf, rng):
    objs.append(box('trunk', (x, y, 1.1 * s), (.35 * s, .35 * s, 2.2 * s), trunk, .03))
    for i in range(5):
        a = i / 5 * 2 * math.pi + rng() * .5; r = .8 * s
        bpy.ops.mesh.primitive_ico_sphere_add(subdivisions=2, radius=(1.0 + rng() * .4) * s,
                                              location=(x + math.cos(a) * r * .6, y + math.sin(a) * r * .6, (2.8 + rng() * .9) * s))
        o = bpy.context.object; o.data.materials.append(leaf); o.data.shade_flat(); objs.append(o)

def _block(x0, x1, y_face, depth, floors, facing, objs, M):
    """Building whose facade plane is y=y_face; facing = +1/-1 is the Y direction the facade looks; the body extends the other way."""
    H, bay = 3.3, 3.6; W = x1 - x0; yc = y_face - facing * depth / 2
    objs.append(box('wall', ((x0 + x1) / 2, yc, H * floors / 2), (W, depth, H * floors), M['wall'], .02))
    objs.append(box('parapet', ((x0 + x1) / 2, y_face + facing * .1, H * floors + .25), (W + .2, .5, .5), M['trim'], .02))
    n = int(W // bay)
    for f in range(floors):
        z = f * H
        for b in range(n):
            cx = x0 + (b + .5) * W / n
            objs.append(box('glass', (cx, y_face + facing * .03, z + 1.65), (W / n * .55, .06, 1.6), M['glass'], .01))
            objs.append(box('frame', (cx, y_face + facing * .05, z + 1.65), (.08, .06, 1.6), M['frame'], .005))
            objs.append(box('door' if f == 0 and b % 3 == 1 else 'panel', (cx + W / n * .33, y_face + facing * .03, z + 1.2), (.7, .06, 2.2 if f == 0 and b % 3 == 1 else .5), M['door'] if f == 0 and b % 3 == 1 else M['trim'], .01))
            objs.append(box('pillar', (x0 + b * W / n, y_face + facing * .25, z + H / 2), (.45, .5, H), M['wall'], .02))
        if f > 0:  # balcony slab + railing
            objs.append(box('slab', ((x0 + x1) / 2, y_face + facing * .75, z), (W, 1.5, .22), M['trim'], .02))
            objs.append(box('rail', ((x0 + x1) / 2, y_face + facing * 1.45, z + 1.0), (W, .06, .06), M['rail'], .01))
            for k in range(int(W / .35)):
                objs.append(box('bar', (x0 + .17 + k * .35, y_face + facing * 1.45, z + .55), (.035, .035, .9), M['rail'], 0))

def build(loc):
    objs = []; seed = [5]
    def rng():
        seed[0] = (seed[0] * 1103515245 + 12345) % 2 ** 31; return seed[0] / 2 ** 31
    M = dict(wall=mat('wall', (.86, .62, .45), .7), trim=mat('trim', (.85, .84, .8), .6), glass=mat('glass', (.08, .2, .3), .1, .6),
             frame=mat('frame', (.9, .9, .9), .4), door=mat('doorred', (.75, .1, .08), .5), rail=mat('rail', (.18, .2, .24), .4),
             court=mat('court', (.27, .55, .82), .55), line=mat('line', (.95, .95, .95), .5), path=mat('pave', (.62, .62, .6), .8),
             grass=mat('grass', (.25, .55, .2), .9), trunk=mat('trunk', (.35, .22, .12), .8), leaf=mat('leaf', (.2, .55, .18), .7))
    objs.append(box('ground', (0, 0, -.05), (80, 80, .1), M['path'], 0))
    objs.append(box('court', (0, 3, .005), (16, 12, .02), M['court'], 0))
    for x in (-8, 8): objs.append(box('line', (x, 3, .02), (.12, 12, .01), M['line'], 0))
    for y in (-3, 9): objs.append(box('line', (0, y, .02), (16, .12, .01), M['line'], 0))
    objs.append(box('line', (0, 3, .02), (16, .1, .01), M['line'], 0))
    _block(-16, 16, 11, 9, 3, -1, objs, M)         # main block behind the court, facade looks toward -Y (the camera side)
    _block(-12, 12, -9, 9, 3, 1, objs, M)          # block behind the cameras (seen in reverse shots)
    side = []; _block(-9, 9, 0, 9, 3, -1, side, M)  # side wing along +X: build facing -Y then rotate to face -X
    piv = bpy.data.objects.new('wing', None); bpy.context.collection.objects.link(piv)
    for o in side: o.parent = piv
    piv.location = (11, 3, 0); piv.rotation_euler = (0, 0, math.radians(-90)); objs += side + [piv]
    for x, y, s in ((-7, 9.4, 1.0), (-9.5, 5, .9), (6.5, 9.6, .8), (-9.2, -1, 1.1)):
        _tree(x, y, s, objs, M['trunk'], M['leaf'], rng)
    return objs
