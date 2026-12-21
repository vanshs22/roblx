# Lighting presets for the Roblox-cinematic look (Blender 5.x headless). One place defines sky, sun/moon, atmosphere, exposure, grade and
# per-shot key/fill/rim behaviour; render_film.py and the labs both call apply(). Reference: night alleys with cool key + warm practicals + strong
# rim, hard sun with long shadows, haze that shows sun shafts, filmic contrast (docs/FINAL_VISUAL_ENGINE_AUDIT.md F1, F9).
import bpy, math

# sun: (elevation deg, azimuth deg, energy, colour, angle deg)   sky: (horizon, zenith, strength)   fog: (density, anisotropy, colour)
# fill/rim: (scale vs film values, colour)   exposure EV   look: AgX look   glare: (threshold, strength)   sat: compositor saturation
import json, os
_AD = json.load(open(os.path.join(os.path.dirname(os.path.abspath(__file__)), 'art_direction.json')))['lighting']
def _t(v): return tuple(_t(x) for x in v) if isinstance(v, list) else v
PRESETS = {k: {kk: _t(vv) for kk, vv in d.items()} for k, d in _AD['presets'].items()}   # single source of truth: art_direction.json
ALIAS = _AD['alias']

def name_of(tod): return ALIAS.get(tod, tod) if ALIAS.get(tod, tod) in PRESETS else 'bright_day'
def lin(c): return (*(v ** 2.2 for v in c), 1)

def build_world(sc, tod, sun_name='sun'):
    """Sky gradient + sun + atmosphere volume. Returns the sun object (energy = preset key; callers scale it per shot)."""
    P = PRESETS[name_of(tod)]; el, az, en, col, ang = P['sun']; hz, zn, sk = P['sky']
    w = bpy.data.worlds.new('w'); sc.world = w; w.use_nodes = True; n = w.node_tree.nodes; l = w.node_tree.links
    for x in list(n): n.remove(x)
    tx = n.new('ShaderNodeTexSky'); tx.sky_type = 'NISHITA' if bpy.app.version < (5, 0) else 'MULTIPLE_SCATTERING'; tx.sun_elevation = math.radians(max(el, -2)); tx.sun_rotation = math.radians(az); tx.sun_disc = False
    for k, v in (('dust_density', .3), ('aerosol_density', .3), ('ozone_density', 2.)):
        if hasattr(tx, k): setattr(tx, k, v)
    bg = n.new('ShaderNodeBackground'); bg.inputs['Strength'].default_value = sk if name_of(tod) not in ('dramatic_night', 'blue_hour') else 0.02; o = n.new('ShaderNodeOutputWorld'); l.new(tx.outputs[0], bg.inputs[0])
    tc = n.new('ShaderNodeTexCoord'); sp = n.new('ShaderNodeSeparateXYZ'); l.new(tc.outputs['Generated'], sp.inputs[0]); rp = n.new('ShaderNodeValToRGB'); e = rp.color_ramp.elements
    e[0].color = lin(hz); e[1].position = .55; e[1].color = lin(zn); l.new(sp.outputs['Z'], rp.inputs['Fac'])
    bg2 = n.new('ShaderNodeBackground'); bg2.inputs['Strength'].default_value = sk; l.new(rp.outputs[0], bg2.inputs[0])
    # the gradient lights the scene too for dark presets (the Nishita sky is near black below the horizon); camera rays see the gradient
    lp = n.new('ShaderNodeLightPath'); ms = n.new('ShaderNodeMixShader'); l.new(lp.outputs['Is Camera Ray'], ms.inputs[0]); l.new(bg.outputs[0], ms.inputs[1]); l.new(bg2.outputs[0], ms.inputs[2]); l.new(ms.outputs[0], o.inputs[0])
    dens, aniso, fc = P['fog']
    if dens > 0:  # a world volume is infinite (it swallows the sky): use a finite fog box around the set instead
        m = bpy.data.materials.new('fog'); m.use_nodes = True; nt = m.node_tree; nt.nodes.clear(); pv = nt.nodes.new('ShaderNodeVolumeScatter'); mo = nt.nodes.new('ShaderNodeOutputMaterial')
        pv.inputs['Density'].default_value = dens; pv.inputs['Anisotropy'].default_value = aniso; pv.inputs['Color'].default_value = lin(fc); nt.links.new(pv.outputs[0], mo.inputs['Volume'])
        me = bpy.data.meshes.new('fogbox'); import bmesh; bm = bmesh.new(); r = bmesh.ops.create_cube(bm, size=1.); bmesh.ops.scale(bm, vec=(300, 300, 45), verts=r['verts']); bmesh.ops.translate(bm, vec=(0, 0, 18), verts=r['verts']); bm.to_mesh(me); bm.free()
        fb = bpy.data.objects.new('fogbox', me); me.materials.append(m); sc.collection.objects.link(fb); fb.visible_shadow = False; fb.hide_select = True
    sun = bpy.data.objects.new(sun_name, bpy.data.lights.new(sun_name, 'SUN')); sun.data.energy = en; sun.data.color = col; sun.data.angle = math.radians(ang)
    sun.rotation_euler = (math.radians(90 - el), 0, math.radians(az + 180)); sc.collection.objects.link(sun)
    sc.cycles.volume_bounces = 1; sc.cycles.volume_step_rate = 2.; sc.cycles.volume_max_steps = 128
    sc.view_settings.view_transform = 'AgX'
    try: sc.view_settings.look = P['look']
    except TypeError: sc.view_settings.look = 'AgX - Punchy'
    sc.view_settings.exposure = P['exposure']
    return sun

def compositor(sc, tod):
    """Bloom (Fog Glow) + saturation, per preset. Blender 5.x node-group compositor; 4.x uses use_nodes."""
    P = PRESETS[name_of(tod)]; thr, st = P['glare']
    if bpy.app.version >= (5, 0):
        t = bpy.data.node_groups.new('comp', 'CompositorNodeTree'); sc.compositing_node_group = t; t.interface.new_socket('Image', in_out='OUTPUT', socket_type='NodeSocketColor')
        rl = t.nodes.new('CompositorNodeRLayers'); gl = t.nodes.new('CompositorNodeGlare'); co = t.nodes.new('NodeGroupOutput')
        gl.inputs['Type'].default_value = 'Fog Glow'; gl.inputs['Threshold'].default_value = thr; gl.inputs['Strength'].default_value = st; gl.inputs['Size'].default_value = .55
        hs = t.nodes.new('CompositorNodeHueSat'); hs.inputs['Saturation'].default_value = P['sat']; hs.inputs['Value'].default_value = 1.03
        t.links.new(rl.outputs['Image'], gl.inputs['Image']); t.links.new(gl.outputs['Image'], hs.inputs['Image']); t.links.new(hs.outputs['Image'], co.inputs[0])

def practicals(sc, points, tod, rng=None):
    """Warm/cool point lights at lamp positions [(x,y,z,'warm'|'cool')]: street lamps, windows, neon. Energy scales with the preset."""
    k = PRESETS[name_of(tod)]['practical']; out = []
    if k <= 0: return out
    for i, (x, y, z, kind) in enumerate(points):
        col = {'warm': (1, .68, .35), 'cool': (.45, .7, 1), 'neon_pink': (1, .25, .6), 'neon_teal': (.2, 1, .9)}.get(kind, (1, .75, .5))
        l = bpy.data.lights.new('prac%d' % i, 'POINT'); l.energy = 380 * k; l.color = col; l.shadow_soft_size = .25
        o = bpy.data.objects.new('prac%d' % i, l); o.location = (x, y, z); sc.collection.objects.link(o); out.append(o)
    return out
