"""Original headless Blender script: blocky set pieces for the three.js engine, exported as GLB.

Run (Blender 4.2, no GUI):
  blender -b --python skills/roblox-story-studio/tools/blender/build_set.py -- --out engine/props/glb [--only bl_lamp_row ...] [--blend-dir /tmp/blends]

Every piece is built from boxes and cylinders with Principled BSDF materials (base colour, roughness, metallic,
emission), vertex colours that fake ambient occlusion (darker near the ground and in the seams, a baked lighting hint),
and a low triangle count. Units are metres, the piece stands on y=0 and faces +Z (glTF Y-up after export).
Draco is off. engine/props/glb/sizes.json is updated so the node-side critics know each piece's size.
This file is original work. No code or assets from blender-mcp or any skill repo were copied.
"""
import bpy, bmesh, sys, os, json, math, random

argv = sys.argv[sys.argv.index('--') + 1:] if '--' in sys.argv else []
def arg(name, default=None):
    return argv[argv.index(name) + 1] if name in argv else default
OUT = os.path.abspath(arg('--out', 'engine/props/glb'))
BLEND_DIR = arg('--blend-dir')
ONLY = [a for a in argv[argv.index('--only') + 1:] if not a.startswith('--')] if '--only' in argv else None

def hexc(h):
    return ((h >> 16 & 255) / 255, (h >> 8 & 255) / 255, (h & 255) / 255)
def srgb_to_lin(c):
    return c / 12.92 if c <= 0.04045 else ((c + 0.055) / 1.055) ** 2.4

_mats = {}
def mat(name, col, rough=0.8, metal=0.0, emit=0.0):
    if name in _mats: return _mats[name]
    m = bpy.data.materials.new(name); m.use_nodes = True
    b = m.node_tree.nodes['Principled BSDF']
    r, g, bl = (srgb_to_lin(v) for v in hexc(col))
    b.inputs['Base Color'].default_value = (r, g, bl, 1)
    b.inputs['Roughness'].default_value = rough; b.inputs['Metallic'].default_value = metal
    if emit > 0:
        b.inputs['Emission Color'].default_value = (r, g, bl, 1); b.inputs['Emission Strength'].default_value = emit
    _mats[name] = m; return m

class Piece:
    """Collects boxes and cylinders grouped by material, then joins them into one mesh per material."""
    def __init__(self, name): self.name = name; self.parts = {}
    def _add(self, m, build):
        bm = self.parts.setdefault(m.name, (m, bmesh.new()))[1]; build(bm)
    def box(self, m, cx, cy, cz, sx, sy, sz, ry=0.0):
        # centre in glTF-like coordinates (x right, y up, z front); Blender uses z up, so y and z swap below
        def build(bm):
            r = bmesh.ops.create_cube(bm, size=1.0)
            vs = r['verts']
            bmesh.ops.scale(bm, verts=vs, vec=(sx, sz, sy))
            bmesh.ops.rotate(bm, verts=vs, cent=(0, 0, 0), matrix=__import__('mathutils').Matrix.Rotation(ry, 3, 'Z'))
            bmesh.ops.translate(bm, verts=vs, vec=(cx, -cz, cy))
        self._add(m, build)
    def cyl(self, m, cx, cy, cz, rad, h, seg=10, rtop=None):
        def build(bm):
            r = bmesh.ops.create_cone(bm, cap_ends=True, segments=seg, radius1=rad, radius2=rad if rtop is None else rtop, depth=h)
            bmesh.ops.translate(bm, verts=r['verts'], vec=(cx, -cz, cy))
        self._add(m, build)
    def finish(self):
        objs = []
        for key, (m, bm) in self.parts.items():
            me = bpy.data.meshes.new(self.name + '_' + key); bm.to_mesh(me); bm.free()
            # Baked lighting hint: vertex colour = 1 at height, darker toward the ground (fake ambient occlusion).
            top = max((v.co.z for v in me.vertices), default=1.0) or 1.0
            ca = me.color_attributes.new('Col', 'BYTE_COLOR', 'POINT')
            for i, v in enumerate(me.vertices):
                k = 0.62 + 0.38 * min(1.0, max(0.0, v.co.z / min(top, 3.0)))
                ca.data[i].color = (k, k, k, 1)
            me.materials.append(m)
            o = bpy.data.objects.new(self.name + '_' + key, me); bpy.context.collection.objects.link(o); objs.append(o)
        bpy.ops.object.select_all(action='DESELECT')
        for o in objs: o.select_set(True)
        bpy.context.view_layer.objects.active = objs[0]
        # flat shading keeps the blocky look; smooth shading would blur box edges
        for o in objs: o.data.polygons.foreach_set('use_smooth', [False] * len(o.data.polygons))
        return objs

def M():
    return dict(
        stone=mat('stone', 0x8d8a84, 0.92), dark_stone=mat('dark_stone', 0x5c5a58, 0.95), brick=mat('brick', 0x9b5a45, 0.9),
        plaster=mat('plaster', 0xe3d3b4, 0.88), wood=mat('wood', 0x6b4a2f, 0.85), dark_wood=mat('dark_wood', 0x3d2a1b, 0.85),
        roof=mat('roof', 0x7a3b2e, 0.8), slate=mat('slate', 0x3b4350, 0.7), iron=mat('iron', 0x3a3f46, 0.5, 0.5),
        brass=mat('brass', 0xb8893a, 0.35, 0.9), glass=mat('glass', 0x9fc7d6, 0.12, 0.0),
        warm=mat('warm_light', 0xffc77a, 0.4, 0.0, 6.0), win_lit=mat('window_lit', 0xffd9a0, 0.4, 0.0, 3.0),
        cloth_a=mat('cloth_red', 0xb23a3a, 0.95), cloth_b=mat('cloth_cream', 0xe9e0c9, 0.95), grass=mat('grass', 0x5f8f48, 0.95))

def lamp_row():
    m = M(); p = Piece('bl_lamp_row')
    for i in range(3):
        x = -4.0 + i * 4.0
        p.box(m['dark_stone'], x, 0.12, 0, 0.5, 0.24, 0.5)
        p.cyl(m['iron'], x, 1.9, 0, 0.07, 3.5, 8, 0.05)
        p.box(m['iron'], x, 3.62, 0, 0.5, 0.06, 0.5)            # cap plate
        p.box(m['warm'], x, 3.4, 0, 0.34, 0.42, 0.34)           # lantern glass
        for dx in (-0.2, 0.2):
            for dz in (-0.2, 0.2): p.box(m['iron'], x + dx, 3.4, dz, 0.04, 0.5, 0.04)
        p.box(m['iron'], x, 3.74, 0, 0.42, 0.12, 0.42)
        p.box(m['iron'], x + 0.28, 3.0, 0, 0.5, 0.05, 0.05)     # arm bracket
    return p

def townhouse():
    m = M(); p = Piece('bl_townhouse')
    W, D, H = 6.0, 5.0, 5.2
    p.box(m['dark_stone'], 0, 0.3, 0, W + 0.2, 0.6, D + 0.2)                 # plinth
    p.box(m['plaster'], 0, 0.6 + (H - 0.6) / 2, 0, W, H - 0.6, D)            # walls
    for y in (3.2,): p.box(m['brick'], 0, y, 0, W + 0.12, 0.2, D + 0.12)    # string course
    for sx in (-1, 1):                                                       # corner quoins
        for k in range(4): p.box(m['stone'], sx * (W / 2 + 0.02), 0.9 + k * 1.05, D / 2, 0.3, 0.5, 0.3)
    # roof: two sloped slabs built from rotated boxes is costly, use stepped gable of boxes
    for k in range(6):
        w = W + 0.8 - k * 1.0
        p.box(m['roof'], 0, H + 0.12 + k * 0.32, 0, max(w, 0.6), 0.34, D + 0.8)
    p.box(m['brick'], 1.7, H + 1.4, -1.0, 0.7, 1.6, 0.7)                     # chimney
    p.box(m['dark_stone'], 1.7, H + 2.25, -1.0, 0.9, 0.12, 0.9)
    # door, centred, with step and lintel
    p.box(m['dark_wood'], 0, 1.3, D / 2 + 0.03, 1.1, 1.4 * 1.0 + 0.0, 0.1)
    p.box(m['stone'], 0, 0.72, D / 2 + 0.25, 1.6, 0.24, 0.5)
    p.box(m['stone'], 0, 2.12, D / 2 + 0.06, 1.5, 0.18, 0.16)
    p.box(m['brass'], 0.38, 1.25, D / 2 + 0.1, 0.08, 0.08, 0.06)
    # windows: two floors, lit on top floor, with frames, sills, shutters
    for fy, lit in ((1.5, 'glass'), (3.9, 'win_lit')):
        for wx in (-2.0, 2.0) if fy < 3 else (-2.0, 0.0, 2.0):
            if fy < 3 and abs(wx) < 0.1: continue
            p.box(m['wood'], wx, fy, D / 2 + 0.03, 1.06, 1.26, 0.1)
            p.box(m[lit], wx, fy, D / 2 + 0.09, 0.84, 1.04, 0.05)
            p.box(m['wood'], wx, fy, D / 2 + 0.12, 0.06, 1.04, 0.05); p.box(m['wood'], wx, fy, D / 2 + 0.12, 0.84, 0.06, 0.05)
            p.box(m['stone'], wx, fy - 0.72, D / 2 + 0.14, 1.3, 0.12, 0.3)
            for s in (-1, 1): p.box(m['dark_wood'], wx + s * 0.78, fy, D / 2 + 0.06, 0.34, 1.2, 0.06)
    return p

def tower():
    m = M(); p = Piece('bl_watchtower')
    R = 1.9; H = 9.0
    p.cyl(m['dark_stone'], 0, 0.4, 0, R + 0.35, 0.8, 12)
    p.cyl(m['stone'], 0, 0.8 + (H - 0.8) / 2, 0, R, H - 0.8, 12, R - 0.25)
    for k in range(4): p.cyl(m['dark_stone'], 0, 2.2 + k * 1.9, 0, R + 0.06 - k * 0.02, 0.12, 12)   # bands
    p.cyl(m['stone'], 0, H + 0.2, 0, R + 0.55, 0.4, 12)                                              # corbel ring
    p.cyl(m['stone'], 0, H + 0.9, 0, R + 0.45, 1.0, 12)                                              # parapet drum
    for k in range(8):
        a = k * math.pi / 4
        p.box(m['stone'], math.sin(a) * (R + 0.45), H + 1.65, math.cos(a) * (R + 0.45), 0.55, 0.55, 0.55, a)   # merlons
    p.cyl(m['slate'], 0, H + 2.7, 0, R - 0.2, 1.6, 12, 0.0)                                         # cone cap
    p.cyl(m['iron'], 0, H + 3.9, 0, 0.04, 0.9, 6)
    for y, key in ((3.0, 'win_lit'), (5.6, 'glass'), (8.0, 'warm')):
        p.box(m['dark_stone'], 0, y, R - 0.18, 0.56, 1.0, 0.3)
        p.box(m[key], 0, y, R - 0.04, 0.34, 0.74, 0.08)
    p.box(m['dark_wood'], 0, 1.1, R - 0.12, 1.0, 1.9, 0.3)
    p.box(m['iron'], 0, 1.1, R + 0.04, 0.9, 0.08, 0.04)
    return p

def market_stall():
    m = M(); p = Piece('bl_market_stall')
    for sx in (-1, 1):
        for sz in (-1, 1): p.box(m['wood'], sx * 1.1, 1.1, sz * 0.7, 0.12, 2.2, 0.12)
    p.box(m['wood'], 0, 0.95, 0.0, 2.4, 0.1, 1.5)                                    # counter top
    p.box(m['dark_wood'], 0, 0.5, 0.65, 2.3, 0.9, 0.08)
    for k in range(6):                                                                # striped awning
        p.box(m['cloth_a'] if k % 2 == 0 else m['cloth_b'], -1.25 + k * 0.5, 2.38 - k * 0.0, 0.0, 0.5, 0.08, 1.9)
    p.box(m['cloth_a'], 0, 2.12, 0.98, 2.9, 0.3, 0.06)                              # valance
    p.box(m['warm'], 0, 2.0, 0.2, 0.16, 0.16, 0.16)                                  # hanging lamp
    rnd = random.Random(7)
    for i in range(7):                                                                # crates and goods
        p.box(m['wood'], -0.9 + i * 0.3, 1.08, rnd.uniform(-0.3, 0.3), 0.24, 0.16, 0.24)
        p.box(m['grass'] if i % 2 else m['brass'], -0.9 + i * 0.3, 1.2, rnd.uniform(-0.3, 0.3), 0.14, 0.1, 0.14)
    return p

PIECES = {'bl_lamp_row': lamp_row, 'bl_townhouse': townhouse, 'bl_watchtower': tower, 'bl_market_stall': market_stall}

def reset():
    bpy.ops.wm.read_factory_settings(use_empty=True)
    _mats.clear()

def export(name, objs):
    os.makedirs(OUT, exist_ok=True)
    path = os.path.join(OUT, name + '.glb')
    bpy.ops.export_scene.gltf(filepath=path, export_format='GLB', use_selection=True, export_apply=True, export_yup=True,
                              export_draco_mesh_compression_enable=False, export_materials='EXPORT', export_cameras=False, export_lights=False)
    return path

sizes_path = os.path.join(OUT, 'sizes.json')
sizes = json.load(open(sizes_path)) if os.path.exists(sizes_path) else {}
for name, fn in PIECES.items():
    if ONLY and name not in ONLY: continue
    reset()
    objs = fn().finish()
    tris = sum(len(o.data.polygons) * 2 for o in objs)
    path = export(name, objs)
    if BLEND_DIR:
        os.makedirs(BLEND_DIR, exist_ok=True); bpy.ops.wm.save_as_mainfile(filepath=os.path.join(BLEND_DIR, name + '.blend'))
    # size in glTF axes (x, y up, z): Blender (x, y, z) -> (x, z, y)
    xs = [v.co.x for o in objs for v in o.data.vertices]; ys = [v.co.y for o in objs for v in o.data.vertices]; zs = [v.co.z for o in objs for v in o.data.vertices]
    sizes[name] = [round(max(xs) - min(xs), 4), round(max(zs) - min(zs), 4), round(max(ys) - min(ys), 4)]
    print('BUILD_SET ok', name, '%d KB' % (os.path.getsize(path) // 1024), '~%d tris' % tris, sizes[name])
json.dump(dict(sorted(sizes.items())), open(sizes_path, 'w'), indent=1)
