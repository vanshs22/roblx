"""Accessories for the v2 character (look['accessories'] names). Every part is bone-parented by the caller's P().
Coordinates: head centre hc, head size hw (x) / hd (y, depth) / hh (z); the face looks toward -Y; neck top at z = tz1.
"""
import bpy, math
from mathutils import Vector


def _sph(C, name, c, s, m, seg=16):
    bpy.ops.mesh.primitive_uv_sphere_add(radius=1, segments=seg, ring_count=max(6, seg // 2)); o = bpy.context.object; o.name = name
    o.scale = s; o.location = c; o.data.materials.append(m); o.data.shade_smooth(); return o


def duck_hood(C, P, look, hc, hw, hh, hd, U):
    """Yellow duck hood worn up: crown cap, side + back panels (open face), orange beak on the brow, two eyes on top."""
    y = look.get('duck', (.98, .82, .1)); hm = C.mat('duckhood', y, .75, 0, .2); C.vary(hm, 'Base Color', 14, .05)
    bm = C.mat('duckbeak', (.98, .5, .08), .45, .25); wm = C.mat('duckeye', (1, 1, 1), .3, .3); km = C.mat('duckpupil', (.02, .02, .03), .3, .3)
    top = hc.z + hh / 2
    P(C.box('hood_top', (hc.x, hc.y + .005, top + .095), (hw + .13, hd + .12, .07), hm, .03), 'Head')
    for sd in (-1, 1): P(C.box('hood_side', (hc.x + sd * (hw / 2 + .055), hc.y + .02, hc.z + hh * .08), (.07, hd + .08, hh * .95), hm, .03), 'Head')
    P(C.box('hood_back', (hc.x, hc.y + hd / 2 + .06, hc.z + hh * .08), (hw + .13, .07, hh * .95), hm, .03), 'Head')
    P(C.box('hood_brim', (hc.x, hc.y - hd / 2 - .045, top + .06), (hw + .13, .07, .09), hm, .03), 'Head')  # front brim, above the fringe and brows
    beak = C.box('beak', (hc.x, hc.y - hd / 2 - .17, top + .06), (hw * .62, .2, .045), bm, .02); beak.rotation_euler = (math.radians(14), 0, 0); P(beak, 'Head')
    P(C.box('beak_low', (hc.x, hc.y - hd / 2 - .14, top + .02), (hw * .5, .14, .028), bm, .012), 'Head')
    for sd in (-1, 1):  # eyes on the crown, looking forward
        P(_sph(C, 'duck_eye', (hc.x + sd * hw * .24, hc.y - hd / 2 + .02, top + .17), (.05, .028, .05), wm), 'Head')
        P(_sph(C, 'duck_pupil', (hc.x + sd * hw * .24, hc.y - hd / 2 - .005, top + .17), (.022, .012, .026), km, 10), 'Head')


def duck_pendant(C, P, look, U, tz1):
    """Little rubber duck hanging on the chest."""
    ym = C.mat('rduck', (1, .85, .15), .35, .4); bm = C.mat('rduckbeak', (1, .5, .1), .4, .2); y = -U / 2 - .035; z = tz1 - .2
    P(C.box('cord', (0, y + .02, z + .1), (.01, .01, .2), C.mat('cord2', (.2, .2, .2), .6), 0), 'spine_01')
    P(_sph(C, 'rduck_body', (0, y, z), (.045, .035, .035), ym), 'spine_01'); P(_sph(C, 'rduck_head', (0, y - .018, z + .04), (.026, .024, .026), ym), 'spine_01')
    P(C.box('rduck_beak', (0, y - .045, z + .038), (.03, .026, .01), bm, .003), 'spine_01')


def scarf(C, P, look, U, tz1):
    m = C.mat('scarf', look.get('scarf_color', (.8, .15, .2)), .9, 0, .3); C.vary(m, 'Base Color', 50, .08)
    P(C.box('scarf', (0, .005, tz1 + .005), (U * 1.1, U * .95, .1), m, .03), 'spine_01')
    P(C.box('scarf_tail', (U * .3, -U / 2 - .03, tz1 - .12), (.1, .045, .3), m, .015), 'spine_01')
    P(C.box('scarf_tail', (U * .38, -U / 2 - .035, tz1 - .33), (.12, .045, .1), m, .012), 'spine_01')


def headband(C, P, look, hc, hw, hh, hd):
    m = C.mat('headband', look.get('band_color', (.95, .95, .95)), .7)
    z = hc.z + hh * .27; pts = [Vector((hc.x + math.cos(a) * (hw / 2 + .022), hc.y + math.sin(a) * (hd / 2 + .022), z)) for a in [i / 24 * 2 * math.pi for i in range(25)]]
    P(C.to_mesh(C.curve_tube('headband', pts, [.014] * 25, m)), 'Head')


def bow(C, P, look, hc, hw, hh, hd):
    m = C.mat('bow', look.get('bow_color', (.9, .2, .45)), .5, .2); x = hw * .34; y = hc.y + hd * .05; z = hc.z + hh / 2 + .07
    for sd in (-1, 1):
        w = C.box('bow_wing', (hc.x + x + sd * .045, y, z), (.075, .035, .06), m, .015); w.rotation_euler = (0, sd * .45, 0); P(w, 'Head')
    P(_sph(C, 'bow_knot', (hc.x + x, y, z), (.026, .022, .026), m, 10), 'Head')


def tie(C, P, look, U, tz1, bowtie=False):
    m = C.mat('tie', look.get('tie_color', (.75, .1, .12)), .5, .1); y = -U / 2 - .012
    if bowtie:
        for sd in (-1, 1): P(C.box('bow_w', (sd * .04, y, tz1 - .03), (.06, .02, .05), m, .008), 'spine_01')
        P(C.box('bow_k', (0, y - .004, tz1 - .03), (.025, .024, .03), m, .006), 'spine_01')
    else:
        P(C.box('tie_knot', (0, y, tz1 - .03), (.045, .02, .04), m, .008), 'spine_01'); P(C.box('tie', (0, y - .002, tz1 - .15), (.06, .016, .2), m, .008), 'spine_01')


def beanie(C, P, look, hc, hw, hh, hd):
    m = C.mat('beanie', look.get('cap_color', (.2, .2, .25)), .9, 0, .3); C.vary(m, 'Base Color', 70, .06)
    top = hc.z + hh / 2
    P(_sph(C, 'beanie', (hc.x, hc.y + .01, top - .02), (hw / 2 + .035, hd / 2 + .04, hh * .34), m, 24), 'Head')
    P(C.box('beanie_roll', (hc.x, hc.y + .01, top - .08), (hw + .06, hd + .07, .06), m, .02), 'Head')
    P(_sph(C, 'pompom', (hc.x, hc.y + .01, top + hh * .34 - .01), (.055, .055, .055), C.mat('pompom', look.get('pom_color', (.95, .95, .95)), .95, 0, .5), 12), 'Head')


def earrings(C, P, look, hc, hw, hh, hd):
    m = C.mat('earring', look.get('ear_color', (.9, .75, .3)), .25, .5); m.node_tree.nodes['Principled BSDF'].inputs['Metallic'].default_value = 1.
    for sd in (-1, 1): P(_sph(C, 'earring', (hc.x + sd * (hw / 2 + .012), hc.y, hc.z - hh * .12), (.01, .01, .018), m, 10), 'Head')


def apply(C, P, look, hc, hw, hh, hd, U, tz1, acc):
    if acc == 'duck_hood': duck_hood(C, P, look, hc, hw, hh, hd, U)
    elif acc == 'duck_pendant': duck_pendant(C, P, look, U, tz1)
    elif acc == 'scarf': scarf(C, P, look, U, tz1)
    elif acc == 'headband': headband(C, P, look, hc, hw, hh, hd)
    elif acc == 'bow': bow(C, P, look, hc, hw, hh, hd)
    elif acc == 'tie': tie(C, P, look, U, tz1)
    elif acc == 'bowtie': tie(C, P, look, U, tz1, True)
    elif acc == 'beanie': beanie(C, P, look, hc, hw, hh, hd)
    elif acc == 'earrings': earrings(C, P, look, hc, hw, hh, hd)
    else: return False
    return True
