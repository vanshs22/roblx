#!/usr/bin/env python3
"""Photographed surfaces and real light for the engine, from polyhaven.com (CC0: free, also for videos that earn money).
usage: polyhaven.py <engine>     downloads once (about 60 MB), writes render/src/photo-data.ts; the engine paints by hand whatever is missing
Each photo is divided by its own mean colour, so a story still chooses the colour and the photo gives grain, wear and depth."""
import base64, io, json, pathlib, sys, urllib.request
from concurrent.futures import ThreadPoolExecutor
import numpy as np
from PIL import Image
# engine name: (asset, metres one tile covers, depth of the relief, how much of its own colour the photo keeps)
SURFACES = {
    'asphalt': ('asphalt_02', 4.2, 1.0, .5), 'paving': ('concrete_pavement', 2.4, 1.2, .7), 'grass': ('leafy_grass', 2.2, 1.4, .8), 'brick': ('red_brick_03', 1.7, 1.6, .45), 'boards': ('wood_floor', 2, .9, .9),
    'tiles': ('floor_tiles_08', 2.6, .9, .45), 'roof': ('clay_roof_tiles_02', 2.4, 1.5, .8), 'rock': ('rock_face_03', 3, 1.5, .8), 'sand': ('sand_01', 2.4, 1.0, .7), 'plaster': ('painted_plaster_wall', 2.6, 1.2, .6),
    'siding': ('weathered_plank_siding', 2.4, 1.1, .6), 'carpet': ('dirty_carpet', 1.6, 1.0, .6), 'wood': ('wood_floor', 1.6, 1.1, .8), 'stone': ('white_plaster_02', 2.6, 1.2, .4), 'cloth': ('hessian_230', .5, .7, .4), 'fur': ('curly_teddy_natural', .7, 1.6, .5)}
LIGHT = {'day': 'kloofendal_48d_partly_cloudy_puresky', 'low': 'venice_sunset', 'night': 'dikhololo_night', 'room': 'brown_photostudio_02'}
# thing name: (asset, the parts of it that begin with this, how tall in metres)
MODELS = {
    'hydrant': ('fire_hydrant', ('fire_hydrant', 'fire_hydrant_cap_01', 'fire_hydrant_cap_02', 'fire_hydrant_cap_03'), .85), 'trash_can': ('metal_trash_can', ('metal_trash_can', 'metal_trash_can_lid', 'metal_trash_can_handle_left', 'metal_trash_can_handle_right'), .95),
    'utility_box': ('utility_box_02', None, 1.25), 'drum': ('Barrel_01', None, .95), 'wood_box': ('wooden_crate_01', None, .5), 'carton': ('cardboard_box_01', None, .4), 'tyre': ('old_tyre', None, .62), 'boulder': ('rock_moss_set_01', ('rock_moss_set_01_rock03',), .9),
    'pot_plant': ('potted_plant_04', None, .6), 'fern': ('fern_02', ('fern_02_b',), .55), 'floor_sign': ('WetFloorSign_01', None, .65)}
get = lambda url: urllib.request.urlopen(urllib.request.Request(url, headers={'User-Agent': 'asset-fetch/1.0'}), timeout=60).read()
b64 = lambda b: base64.b64encode(b).decode()

def jpg(a, q=82):
    f = io.BytesIO(); Image.fromarray(np.clip(a, 0, 255).astype(np.uint8)).save(f, 'JPEG', quality=q); return b64(f.getvalue())

def even(diff, ao, keep):
    """The photo without its own colour and without large light and dark patches (they would repeat), mean 0.72."""
    a = (diff.astype(float) / 255) ** 2.2; a = a / np.maximum(a.mean((0, 1)), 1e-3); grey = a.mean(2, keepdims=True); a = grey + (a - grey) * keep
    small = np.asarray(Image.fromarray(grey[..., 0].astype(np.float32)).resize((4, 4), Image.BOX).resize(grey.shape[1::-1], Image.BICUBIC))[..., None]
    a = a / np.maximum(0.5 + 0.5 * small, 0.3) * (0.35 + 0.65 * ao[..., None] / 255); a = a / a.mean() * 0.5
    return 255 * np.clip(a, 0, 1) ** (1 / 2.2)

def hdr(raw):
    """Radiance RGBE -> float picture."""
    head, _, body = raw.partition(b'\n\n'); size, _, body = body.partition(b'\n'); h, w = int(size.split()[1]), int(size.split()[3]); b = np.frombuffer(body, np.uint8); out = np.zeros((h, 4, w), np.uint8); i = 0
    for y in range(h):
        assert b[i] == 2 and b[i + 1] == 2, 'not a run-length HDR'; i += 4
        for c in range(4):
            x = 0
            while x < w:
                n = int(b[i]); i += 1
                if n > 128: out[y, c, x:x + n - 128] = b[i]; i += 1; x += n - 128
                else: out[y, c, x:x + n] = b[i:i + n]; i += n; x += n
    p = out.transpose(0, 2, 1).astype(float); return p[..., :3] * (2.0 ** (p[..., 3:] - 136))

def surface(kind):
    name, metres, depth, keep = SURFACES[kind]; f = json.loads(get(f'https://api.polyhaven.com/files/{name}')); at = lambda k: np.asarray(Image.open(io.BytesIO(get(f[k]['1k']['jpg']['url']))).convert('RGB')); d, n, m = at('Diffuse'), at('nor_gl'), at('arm')
    return kind, {'asset': name, 'metres': metres, 'depth': depth, 'map': jpg(even(d, m[..., 0], keep)), 'normal': jpg(n, 88), 'rough': jpg(np.asarray(Image.fromarray(m[..., 1]).resize((512, 512), Image.LANCZOS)), 80)}

def light(kind):
    f = json.loads(get(f'https://api.polyhaven.com/files/{LIGHT[kind]}')); a = hdr(get(f['hdri']['1k']['hdr']['url'])); h, w = a.shape[:2]; k = w // 128; a = a[:h // k * k].reshape(h // k, k, 128, k, 3).mean((1, 3)); a = np.minimum(a / a.mean((0, 1)), 12); a = a / a.mean((0, 1))   # the sun itself comes from the engine
    return kind, {'asset': LIGHT[kind], 'size': [128, h // k], 'half': b64(np.concatenate([a, np.ones((*a.shape[:2], 1))], 2).astype(np.float16).tobytes())}

def turned(q, v):
    u, w = np.array(q[:3]), q[3]; return v + 2 * np.cross(u, np.cross(u, v) + w * v)

def model(kind):
    """One glTF -> plain numbers: places, directions, picture places, triangles; stands on the ground in the middle."""
    name, parts, tall = MODELS[kind]; f = json.loads(get(f'https://api.polyhaven.com/files/{name}')); g = f['gltf']['1k']['gltf']; d = json.loads(get(g['url'])); inc = g['include']; raw = get(next(v['url'] for k, v in inc.items() if k.endswith('.bin')))
    def read(i):
        a = d['accessors'][i]; v = d['bufferViews'][a['bufferView']]; n = {'SCALAR': 1, 'VEC2': 2, 'VEC3': 3, 'VEC4': 4}[a['type']]; t = {5121: np.uint8, 5123: np.uint16, 5125: np.uint32, 5126: np.float32}[a['componentType']]
        assert v.get('byteStride') in (None, n * np.dtype(t).itemsize), 'mixed data'; return np.frombuffer(raw, t, a['count'] * n, v.get('byteOffset', 0) + a.get('byteOffset', 0)).reshape(-1, n)
    P, N, U, I, at, mat = [], [], [], [], 0, None
    for n in d['nodes']:
        if 'mesh' not in n or (parts and n['name'] not in parts): continue
        q = n.get('rotation', [0, 0, 0, 1])
        for p in d['meshes'][n['mesh']]['primitives']:
            if mat is None: mat = p['material']
            v = read(p['attributes']['POSITION']); P.append(turned(q, v * n.get('scale', [1, 1, 1])) + n.get('translation', [0, 0, 0])); N.append(turned(q, read(p['attributes']['NORMAL']))); U.append(read(p['attributes']['TEXCOORD_0'])); I.append(read(p['indices'])[:, 0].astype(np.uint32) + at); at += len(v)
    P, N, U, I = map(np.concatenate, (P, N, U, I)); lo, hi = P.min(0), P.max(0); P = (P - [(lo[0] + hi[0]) / 2, lo[1], (lo[2] + hi[2]) / 2]) * tall / (hi[1] - lo[1]); m = d['materials'][mat]; b = m['pbrMetallicRoughness']
    def tex(t, mask=None):
        image = Image.open(io.BytesIO(get(inc[d['images'][d['textures'][t['index']]['source']]['uri']]['url']))).convert('RGB').resize((512, 512), Image.LANCZOS); return jpg(np.asarray(image), 84)
    out = {'asset': name, 'at': b64(P.astype(np.float32).tobytes()), 'normal': b64(np.clip(N * 127, -127, 127).astype(np.int8).tobytes()), 'uv': b64(U.astype(np.float32).tobytes()), 'faces': b64(I.tobytes()), 'map': tex(b['baseColorTexture']), 'bump': tex(m['normalTexture'])}
    if m.get('alphaMode') == 'MASK': a = next(v for k, v in f.items() if k.lower() in ('alpha', 'mask', 'opacity')); out['holes'] = jpg(np.asarray(Image.open(io.BytesIO(get(a['1k']['jpg' if 'jpg' in a['1k'] else 'png']['url']))).convert('RGB').resize((512, 512), Image.LANCZOS)), 88)
    return kind, out

if __name__ == '__main__':
    if sys.argv[1] == '--selftest':
        a = even(np.full((8, 8, 3), (200, 40, 30), np.uint8), np.full((8, 8), 255), 1); assert abs(a - a.mean()).max() < 1, 'one flat colour becomes one flat grey'; assert np.allclose(turned([0, 2 ** -.5, 0, 2 ** -.5], np.array([[1., 0, 0]])), [[0, 0, -1]]), 'a quarter turn about the upright'; print('selftest ok'); sys.exit()
    out = pathlib.Path(sys.argv[1]) / 'render/src/photo-data.ts'
    with ThreadPoolExecutor(6) as pool: S = dict(pool.map(surface, SURFACES)); L = dict(pool.map(light, LIGHT)); M = dict(pool.map(model, MODELS))
    out.write_text('// made by tools/polyhaven.py from polyhaven.com, CC0\nexport const PHOTOS: Record<string, {asset: string; metres: number; depth: number; map: string; normal: string; rough: string}> = ' + json.dumps(S) + ';\nexport const LIGHTS: Record<string, {asset: string; size: number[]; half: string}> = ' + json.dumps(L) + ';\nexport const MODELS: Record<string, {asset: string; at: string; normal: string; uv: string; faces: string; map: string; bump: string; holes?: string}> = ' + json.dumps(M) + ';\n')
    print(f'{len(S)} surfaces, {len(L)} skies, {len(M)} models, {out.stat().st_size / 1e6:.0f} MB in {out}')
