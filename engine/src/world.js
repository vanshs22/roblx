// World kit: CC0 skies/textures + procedural blocky pieces, built from a set JSON. Units: metres, +y up, camera side is +z.
import * as THREE from 'three';
import { RGBELoader } from 'three/addons/loaders/RGBELoader.js';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { installEnvKit } from './envkit.js';

// ---------- assets (only ids listed in assets/manifest.json can load)
export async function loadAssets(ids) {
  const man = await (await fetch('/assets/manifest.json')).json(), lock = await (await fetch('/assets/files/lock.json')).json(), out = {};
  const tl = new THREE.TextureLoader(), hl = new RGBELoader();
  await Promise.all(ids.map(async id => {
    const a = man.assets.find(x => x.id === id); if (!a) throw new Error(`asset "${id}" is not in the CC0 manifest`);
    const url = '/assets/files/' + lock[id].file;
    if (a.kind === 'hdri') { const t = await hl.loadAsync(url); t.mapping = THREE.EquirectangularReflectionMapping; out[id] = t; }
    else { const t = await tl.loadAsync(url); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; out[id] = t; }
  }));
  return out;
}
function hdriSunAzimuth(tex) {   // azimuth (rad) of the brightest pixel; lets us line the HDRI's sun up with our sun
  const { data, width: w, height: h } = tex.image; let best = -1, bi = 0;
  for (let y = 0; y < h >> 1; y++) for (let x = 0; x < w; x++) { const i = (y * w + x) * 4, v = data[i] + data[i + 1] + data[i + 2]; if (v > best) { best = v; bi = x; } }
  return (bi / w - 0.5) * 2 * Math.PI;
}

// ---------- seeded random
import { makeSky } from './sky.js';
export const rng = seed => { let s = seed >>> 0 || 1; return () => ((s = (Math.imul(s, 1664525) + 1013904223) >>> 0) / 4294967296); };

// ---------- moods
export const MOODS = {
  day:      { key: [0xfff0dc, 0.35], sky: 'sky_day',    az: 0.6, el: 52, sun: 0xfff1dc, sunI: 2.8, hemi: [0xbfd8ff, 0x7a8f5a, 0.7], env: 0.9, fog: [0xbcd6f0, 45, 170], exposure: 1.0, glow: 0, lamps: 0, rim: [0xfff0d0, 1.3] },
  golden:   { sky: 'sky_sunset', az: 0.9, el: 14, sun: 0xffb060, sunI: 3.4, hemi: [0xffd9a8, 0x6b6a45, 0.55], env: 0.9, fog: [0xf0c8a0, 35, 150], exposure: 0.95, glow: 0.2, lamps: 0.1, rim: [0xffc890, 1.8] },
  dusk:     { sky: 'sky_sunset', az: 0.9, el: 4, sun: 0xff8a60, sunI: 1.4, hemi: [0x8a8fc8, 0x3d3a4f, 0.6], env: 0.6, fog: [0x7d6a8a, 25, 110], exposure: 1.0, key: [0xffe2c4, 0.8], glow: 0.8, lamps: 0.6, rim: [0xb8a0ff, 1.8] },
  dusk_town: { sky: 'sky_clear', az: 0.9, el: 4, sun: 0xff8a60, sunI: 1.4, hemi: [0x8a8fc8, 0x3d3a4f, 0.6], env: 0.5, bg: 0.45, fog: [0x7d6a8a, 25, 110], exposure: 1.0, key: [0xffe2c4, 0.8], glow: 0.8, lamps: 0.6, rim: [0xb8a0ff, 1.8] },   // dusk light under a pure sky (no city on the horizon), for blocky towns
  night:    { sky: 'sky_night',  az: 0.5, el: 38, sun: 0x9fb4ff, sunI: 1.6, hemi: [0x4a5c9a, 0x1b2133, 1.0], env: 0.7, fog: [0x0b1226, 14, 75], exposure: 1.15, key: [0xffe2c4, 0.9], glow: 1, lamps: 1, rim: [0x8fb0ff, 2.2],
              // a night set built as an interior (set mood 'interior'): no sun through the open front, low cool ambient, cool window light; practicals (lamps, a lit lantern) carry the warm light, the rim keeps skin readable
              inside: { sunI: 0.12, sun: 0x7f98ff, hemi: [0x3a4a78, 0x16120e, 0.12], env: 0.04, exposure: 0.92, key: [0xffc890, 2.6, 'spot'], rim: [0xa8c0ff, 2.6], lamps: 0.5, dim: 0.6, window: 6, hideBackground: true, bgColor: 0x070a12 } },
  nocturne: { sky: 'sky_night',  az: 0.5, el: 34, sun: 0x7f9cff, sunI: 1.1, hemi: [0x3c5a8a, 0x141c30, 0.8], env: 0.5, fog: [0x0c1c2c, 16, 90], exposure: 1.18, key: [0xffe2c4, 1.0], glow: 1.5, lamps: 0.95, bg: 0.28, dim: 0.35, rim: [0x7fa8ff, 1.1] },   // a lit town at night: warm windows and lamps against a teal sky
  horror:   { sky: 'sky_night',  az: 0.5, el: 30, sun: 0x6f88ff, sunI: 0.9, hemi: [0x3c4f8a, 0x141a30, 0.85], env: 0.5, fog: [0x0a1022, 12, 70], exposure: 1.2, key: [0xffe2c4, 1.0], glow: 0.5, lamps: 0.5, bg: 0.28, dim: 0.55, rim: [0x6f9bff, 2.8] },   // cold, dark, lamps are islands of warm light
  interior: { sky: 'sky_studio', az: 1.0, el: 30, sun: 0xffe2b8, sunI: 0.0, hemi: [0xfff0da, 0x8a6a4a, 0.55], env: 0.45, fog: null, exposure: 0.8, glow: 0.6, lamps: 1.0, hideBackground: true, rim: [0xfff0da, 0.6] },
};

// ---------- material helpers
const std = (color, o = {}) => new THREE.MeshStandardMaterial({ color, roughness: 0.75, metalness: 0, ...o });
const mats = new Map(); const M = (color, o) => { const k = color + JSON.stringify(o || {}); if (!mats.has(k)) mats.set(k, std(color, o)); return mats.get(k); };
function mesh(g, m, parent, x = 0, y = 0, z = 0, shadow = true) { const o = new THREE.Mesh(g, m); o.position.set(x, y, z); o.castShadow = shadow; o.receiveShadow = true; parent.add(o); return o; }
const bx = (w, h, d, m, parent, x, y, z, r = 0.02) => mesh(new RoundedBoxGeometry(w, h, d, 2, Math.min(r, w / 3, h / 3, d / 3)), m, parent, x, y, z);   // (x,y,z) = centre
const cyl = (r0, r1, h, m, parent, x, y, z, seg = 16) => mesh(new THREE.CylinderGeometry(r1, r0, h, seg), m, parent, x, y, z);
function textTexture(text, { w = 512, h = 128, bg = '#7b3f1e', fg = '#fff3d6', font = 'bold 80px Arial' } = {}) {
  if (typeof document === 'undefined') return null; const c = document.createElement('canvas'); c.width = w; c.height = h; const x = c.getContext('2d');
  x.fillStyle = bg; x.fillRect(0, 0, w, h); x.fillStyle = fg; x.font = font; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText(text, w / 2, h / 2 + 4);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t;
}

// ---------- pieces. Each takes (p, ctx) and returns a Group positioned at p.at ([x,z]) rotated p.rotY. ctx: {assets, rand, glow[], lamps[], colliders[], landmarks}
export const GLB_SIZES = {};
const DEAD_LAMP = new THREE.Color(0x24262b);
let _streak; const streakTex = () => { if (_streak) return _streak; const cv = document.createElement('canvas'); cv.width = 64; cv.height = 256; const g = cv.getContext('2d'), gr = g.createLinearGradient(0, 256, 0, 0); gr.addColorStop(0, 'rgba(255,200,120,0.9)'); gr.addColorStop(0.25, 'rgba(255,170,90,0.45)'); gr.addColorStop(1, 'rgba(255,150,70,0)'); g.fillStyle = gr; g.fillRect(0, 0, 64, 256);
  g.globalCompositeOperation = 'destination-in'; const gx = g.createLinearGradient(0, 0, 64, 0); gx.addColorStop(0, 'rgba(0,0,0,0)'); gx.addColorStop(0.18, 'rgba(0,0,0,1)'); gx.addColorStop(0.82, 'rgba(0,0,0,1)'); gx.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = gx; g.fillRect(0, 0, 64, 256); return (_streak = new THREE.CanvasTexture(cv)); };
let _pool; const poolTex = () => { if (_pool) return _pool; const cv = document.createElement('canvas'); cv.width = cv.height = 128; const g = cv.getContext('2d'), r = g.createRadialGradient(64, 64, 2, 64, 64, 64); r.addColorStop(0, 'rgba(255,214,140,1)'); r.addColorStop(0.35, 'rgba(255,190,100,0.45)'); r.addColorStop(1, 'rgba(255,170,80,0)'); g.fillStyle = r; g.fillRect(0, 0, 128, 128); _pool = new THREE.CanvasTexture(cv); _pool.colorSpace = THREE.SRGBColorSpace; return _pool; };
const P = {};
P.ground = (p, c) => {   // textured rectangle on the ground
  const [x0, z0, x1, z1] = p.rect, t = c.assets[p.tex].clone(); t.needsUpdate = true; t.repeat.set((x1 - x0) / (p.tile || 4), (z1 - z0) / (p.tile || 4));
  // wet:true = rain-wet surface (night sets): low roughness so the sky/HDRI and the lamp pools read as reflections, darker albedo like damp stone
  const wet = p.wet ? { roughness: p.wet.roughness ?? 0.28, metalness: 0.0, envMapIntensity: p.wet.env ?? 1.6 } : { roughness: 0.95 }, tint = p.wet ? new THREE.Color(p.tint || 0xffffff).multiplyScalar(p.wet.darken ?? 0.62) : new THREE.Color(p.tint || 0xffffff);
  t.anisotropy = 16; const m = new THREE.Mesh(new THREE.PlaneGeometry(x1 - x0, z1 - z0), new THREE.MeshStandardMaterial({ map: t, color: tint, ...wet, ...(p.bump ? { bumpMap: t, bumpScale: p.bump } : {}) }));
  m.rotation.x = -Math.PI / 2; m.position.set((x0 + x1) / 2, p.y || 0, (z0 + z1) / 2); m.receiveShadow = true; m.userData.floor = true; const g = new THREE.Group(); g.add(m); g.userData.absolute = true; return g;
};
P.floor = P.ground;
P.curb = (p, c) => { const [x0, z0, x1, z1] = p.rect, g = new THREE.Group(), h = p.h || 0.15; bx(x1 - x0, h, z1 - z0, M(p.color || 0xcfcac0), g, (x0 + x1) / 2, h / 2, (z0 + z1) / 2, 0.02); g.userData.absolute = true; return g; };   // raised kerb: the road and pavement meet in an edge, not a texture seam
P.dashes = (p, c) => { const g = new THREE.Group(), [x0, x1] = p.x, len = p.len || 2, gap = p.gap || 2.5; for (let x = x0; x < x1; x += len + gap) bx(len, 0.02, p.w || 0.16, M(p.color || 0xf2d34a), g, x + len / 2, 0.035, p.z, 0.005); g.userData.absolute = true; return g; };
P.grass = (p, c) => {   // instanced blades, static
  const [x0, z0, x1, z1] = p.rect, r = rng(p.seed || 7), n = p.count || 3000, g = new THREE.Group();
  const im = new THREE.InstancedMesh(new THREE.ConeGeometry(0.012, 0.13, 3), new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.9 }), n), d = new THREE.Object3D(), col = new THREE.Color();
  const av = p.avoid || [];
  for (let i = 0; i < n; i++) { const x = x0 + r() * (x1 - x0), z = z0 + r() * (z1 - z0); if (av.some(a => x > a[0] && x < a[2] && z > a[1] && z < a[3])) { d.position.set(0, -50, 0); d.scale.setScalar(0.001); d.updateMatrix(); im.setMatrixAt(i, d.matrix); im.setColorAt(i, col.setRGB(0, 0, 0)); continue; }
    d.position.set(x, 0.06, z); d.rotation.set((r() - 0.5) * 0.4, r() * 6, (r() - 0.5) * 0.4); d.scale.setScalar(0.6 + r() * 0.9); d.updateMatrix(); im.setMatrixAt(i, d.matrix); im.setColorAt(i, col.setHSL(0.27 + r() * 0.05, 0.6, 0.22 + r() * 0.12)); }
  im.castShadow = false; im.receiveShadow = true; g.add(im); g.userData.absolute = true; return g;
};
P.house = (p, c) => {
  const { w = 8, d = 7, h = 4.2, wall = 0xf2e0c0, roof = 0xb5483a, trim = 0xffffff } = p, g = new THREE.Group(), rh = p.roofH || 2.4;
  bx(w, h, d, M(wall), g, 0, h / 2, 0); bx(w + 0.1, 0.5, d + 0.1, M(0x8a7a66), g, 0, 0.25, 0);
  const sh = new THREE.Shape([new THREE.Vector2(-w / 2 - 0.4, 0), new THREE.Vector2(w / 2 + 0.4, 0), new THREE.Vector2(0, rh)]);
  const rg = new THREE.ExtrudeGeometry(sh, { depth: d + 0.8, bevelEnabled: false }); rg.translate(0, 0, -(d + 0.8) / 2); mesh(rg, M(roof), g, 0, h, 0);
  bx(0.8, 2.4, 0.8, M(0x8f4f3a), g, w * 0.25, h + 1.4, -d * 0.15);   // chimney
  bx(1.2, 2.2, 0.15, M(0x7a4a2a), g, 0, 1.1 + 0.25, d / 2 + 0.02); bx(1.5, 0.12, 0.5, M(0x8a7a66), g, 0, 0.06 + 0.25, d / 2 + 0.25);   // door + step
  for (const sx of [-1, 1]) for (const side of [d / 2 + 0.02, -d / 2 - 0.02]) { if (side < 0 && sx > 0) continue; const wx = sx * w * 0.3, z = side;
    bx(1.5, 1.6, 0.12, M(trim), g, wx, h * 0.6, z); const gl = bx(1.2, 1.3, 0.1, new THREE.MeshStandardMaterial({ color: 0x9fd0f0, roughness: 0.15, metalness: 0.1, emissive: 0xffc870, emissiveIntensity: 0 }), g, wx, h * 0.6, z + Math.sign(z) * 0.04); c.glow.push(gl); }
  c.colliders.push({ id: p.id || 'house', x0: p.at[0] - w / 2, z0: p.at[1] - d / 2, x1: p.at[0] + w / 2, z1: p.at[1] + d / 2, h: h + rh }); return g;
};
P.shop = (p, c) => {   // p.awning: how far the collider reaches in front of the wall (default 1.8); a small value lets people stand at the door   // a flat-front shop with a striped awning and a sign
  const { w = 8, d = 8, h = 4.6, wall = 0xf4d9a6, sign = 'SHOP', stripe = [0xd0453a, 0xffffff] } = p, g = new THREE.Group();
  bx(w, h, d, M(wall), g, 0, h / 2, 0); bx(w + 0.4, 0.4, d + 0.4, M(0x6b4a33), g, 0, h + 0.2, 0);
  const t = textTexture(sign), sm = new THREE.MeshStandardMaterial({ map: t, color: t ? 0xffffff : 0x7b3f1e, roughness: 0.6 }); bx(w * 0.6, 0.9, 0.2, sm, g, 0, h - 0.7, d / 2 + 0.15);
  for (let i = 0; i < 8; i++) { const a = bx(w / 8, 0.12, 1.8, M(stripe[i % 2]), g, -w / 2 + w / 16 + (i * w) / 8, 3.0 - 0.15, d / 2 + 0.9); a.rotation.x = 0.28; }
  const gl = bx(w * 0.5, 1.8, 0.1, new THREE.MeshStandardMaterial({ color: 0xbfe2f5, roughness: 0.12, emissive: 0xffc870, emissiveIntensity: 0 }), g, -w * 0.12, 1.5, d / 2 + 0.03); c.glow.push(gl);
  bx(w * 0.5 + 0.3, 0.9, 0.7, M(0x8a5a3a), g, -w * 0.12, 0.45, d / 2 + 0.35);   // display counter
  for (let i = 0; i < 5; i++) bx(0.5, 0.25, 0.3, M([0xd9a05b, 0xc27a3a, 0xe8c27a][i % 3]), g, -w * 0.12 - 1.2 + i * 0.6, 1.02, d / 2 + 0.35);   // loaves
  bx(1.3, 2.4, 0.15, M(0x4a2f1b), g, w * 0.32, 1.2, d / 2 + 0.03);
  c.colliders.push({ id: p.id || 'shop', x0: p.at[0] - w / 2, z0: p.at[1] - d / 2, x1: p.at[0] + w / 2, z1: p.at[1] + d / 2 + (p.awning ?? 1.8), h: h }); return g;
};
P.tree = (p, c) => {
  const { h = 7, pine = false } = p, g = new THREE.Group(), r = rng(Math.floor(p.at[0] * 31 + p.at[1] * 17));
  cyl(0.28 * h / 7, 0.38 * h / 7, h * 0.45, M(0x6b4a2b), g, 0, h * 0.225, 0, 8);
  const greens = [0x4f9d3a, 0x5fb347, 0x3e8a32];
  if (pine) for (let i = 0; i < 4; i++) { const k = 1 - i * 0.18; mesh(new THREE.ConeGeometry(2.1 * k * h / 7, h * 0.34, 8), M(greens[2], { flatShading: true }), g, 0, h * (0.4 + i * 0.17), 0); }
  else for (let i = 0; i < 4; i++) { const s = (1.6 + r() * 0.8) * h / 7; mesh(new THREE.IcosahedronGeometry(s, 1), M(greens[i % 3], { flatShading: true }), g, (r() - 0.5) * 2 * h / 7, h * 0.62 + (i === 0 ? 0.8 : r() * 1.4) * h / 7, (r() - 0.5) * 2 * h / 7); }
  g.userData.sway = true;
  c.colliders.push({ id: 'tree', x0: p.at[0] - 0.5, z0: p.at[1] - 0.5, x1: p.at[0] + 0.5, z1: p.at[1] + 0.5, h }); return g;
};
P.lamp = (p, c) => {
  const g = new THREE.Group(), h = p.h || 4.2; cyl(0.09, 0.07, h, M(0x2a2f36), g, 0, h / 2, 0, 8); cyl(0.2, 0.2, 0.15, M(0x2a2f36), g, 0, 0.08, 0, 8);
  const head = bx(0.5, 0.5, 0.5, new THREE.MeshStandardMaterial({ color: 0xfff3c8, emissive: 0xffd27a, emissiveIntensity: 0, roughness: 0.4 }), g, 0, h + 0.2, 0); c.glow.push(head); bx(0.62, 0.1, 0.62, M(0x2a2f36), g, 0, h + 0.5, 0);
  if (c.wet && p.lit !== false) { const pool = new THREE.Mesh(new THREE.PlaneGeometry(10, 10), new THREE.MeshBasicMaterial({ map: poolTex(), transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, opacity: 0.95, toneMapped: true })); pool.rotation.x = -Math.PI / 2; pool.position.y = 0.06; pool.renderOrder = 2; pool.userData.pool = c.lamps.length; g.add(pool); c.pools.push(pool); }   // a pool of light on the wet ground under the lamp, dimmed with it (glow level)
  if (p.lit !== false && c.lamps.length < 6) { head.userData.lamp = c.lamps.length; const L = new THREE.PointLight(0xffd08a, 0, 14, 1.6); L.position.set(0, h + 0.2, 0); g.add(L); c.lamps.push(L); }
  c.landmarks['lamp' + (c.lampCount = (c.lampCount ?? -1) + 1)] = { group: g, height_m: h + 0.55, plinth_m: 0, topY: h + 0.55, at: p.at, hw: 1.5 };   // each lamp can be framed as its own subject: lamp0, lamp1, ... in piece order
  c.colliders.push({ id: 'lamp', x0: p.at[0] - 0.2, z0: p.at[1] - 0.2, x1: p.at[0] + 0.2, z1: p.at[1] + 0.2, h }); return g;
};
P.bench = (p, c) => {
  const g = new THREE.Group(), wd = M(0x9a6b3f), mt = M(0x2a2f36); bx(1.8, 0.08, 0.5, wd, g, 0, 0.48, 0); bx(1.8, 0.45, 0.07, wd, g, 0, 0.8, -0.24);
  for (const x of [-0.8, 0.8]) bx(0.08, 0.5, 0.5, mt, g, x, 0.25, 0);
  c.colliders.push({ id: 'bench', x0: p.at[0] - 0.9, z0: p.at[1] - 0.3, x1: p.at[0] + 0.9, z1: p.at[1] + 0.3, h: 1 }); return g;
};
// A GLB prop built with Sculta (props/sculta/*.sculta -> props/glb/*.glb). {kind:'glb', file:'bench', at:[x,z], rotY, height_m|width_m|s, collider:false?, layer?}
// The GLB is preloaded by the page (buildSet is synchronous) and passed as opts.glb[file]. Emissive materials join the mood glow like the procedural lamps.
P.glb = (p, c) => {
  // In the browser the page preloads the real GLB. In node (critics, camera solver) no pixels are drawn, so a stand-in group with the GLB's measured size (props/glb/sizes.json, written by tools/build_props.mjs) is enough.
  const src = c.glb?.[p.file] || (GLB_SIZES[p.file] && Object.assign(new THREE.Group(), { userData: { size: GLB_SIZES[p.file] } })); if (!src) throw new Error(`glb piece "${p.file}" was not preloaded and has no size in props/glb/sizes.json`);
  const g = src.clone(true), [sx, sy, sz] = src.userData.size, k = p.s ?? (p.height_m ? p.height_m / sy : p.width_m ? p.width_m / sx : 1); g.scale.setScalar(k);
  g.traverse(o => { if (o.isMesh) { o.castShadow = true; o.receiveShadow = true; if (o.material.emissive && o.material.emissive.getHex() > 0) { o.material = o.material.clone(); o.userData.glowBase = o.material.emissiveIntensity || 1; c.glow.push(o); } } });
  if (p.light && c.lamps.length < 6) { const L = new THREE.PointLight(p.light_color ?? 0xffd08a, 0, 14, 1.6); L.position.set(...p.light.map(v => v * k)); g.add(L); const head = []; g.traverse(o => { if (o.isMesh && o.material.emissive && o.material.emissive.getHex() > 0) head.push(o); }); head.forEach(o => (o.userData.lamp = c.lamps.length)); c.lamps.push(L);   // p.light = [x,y,z] of a point light in the prop's own metres; its emissive meshes follow the lamp level
    if (c.wet) { const pool = new THREE.Mesh(new THREE.PlaneGeometry(10, 10), new THREE.MeshBasicMaterial({ map: poolTex(), transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, opacity: 0.95 })); pool.rotation.x = -Math.PI / 2; pool.position.set(p.light[0] * k, 0.06, p.light[2] * k); pool.userData.pool = c.lamps.length - 1; g.add(pool); c.pools.push(pool); } }
  if (p.collider !== false) { const a = p.rotY || 0, w = (Math.abs(Math.cos(a)) * sx + Math.abs(Math.sin(a)) * sz) * k / 2, d = (Math.abs(Math.sin(a)) * sx + Math.abs(Math.cos(a)) * sz) * k / 2; c.colliders.push({ id: p.id || p.file, x0: p.at[0] - w, z0: p.at[1] - d, x1: p.at[0] + w, z1: p.at[1] + d, h: p.collider_h ?? sy * k }); }
  const wrap = new THREE.Group(); wrap.add(g); wrap.userData.size = [sx * k, sy * k, sz * k];
  // Landmarks on a GLB: p.mark = true registers the whole prop as p.id; p.marks = [{id, y, h, hw, off:[x,z]}] registers a region of it (the clock face of a tower,
  // a shop sign) so the camera can frame that region alone and C16 can measure it. off is in the prop's own frame (x right, z toward its front) and turns with rotY.
  { const a = p.rotY || 0, ca = Math.cos(a), sa = Math.sin(a);
    if (p.mark && p.id) c.landmarks[p.id] = { group: wrap, height_m: sy * k, plinth_m: 0, topY: sy * k, at: p.at, hw: p.hw ?? Math.max(sx, sz) * k / 2, noblock: true };
    for (const m of p.marks || []) { const [ox, oz] = m.off || [0, 0], hh = m.h ?? 1; c.landmarks[m.id] = { group: wrap, height_m: hh, plinth_m: 0, topY: (m.y ?? 0) + hh / 2, y0: (m.y ?? 0) - hh / 2, at: [p.at[0] + (ox * ca + oz * sa) * k, p.at[1] + (-ox * sa + oz * ca) * k], hw: (m.hw ?? 1) * 1, noblock: true, facing: [sa, ca] }; } }
  // Window spill: a lit ground-floor pane throws a warm streak across the wet ground in front of it (the reference streets reflect their windows).
  // Auto from the emissive panes' own boxes: pane low enough to reach the ground, on the front face. spill:false opts out; spill:{len, strength} tunes it.
  if (c.wet && p.spill !== false && typeof document !== 'undefined') {
    g.updateMatrixWorld(true); const whole = new THREE.Box3().setFromObject(g), front = whole.max.z, len = (p.spill?.len ?? 4.2), strength = p.spill?.strength ?? 1;
    g.traverse(o => { if (!o.isMesh || !o.material.emissive || o.material.emissive.getHex() === 0) return; const bb = new THREE.Box3().setFromObject(o), w = bb.max.x - bb.min.x, hgt = bb.max.y - bb.min.y;
      if (bb.min.y > 2.6 || w < 0.5 || hgt < 0.5 || bb.max.z < front - 1.2) return;   // upper floors, slits and back windows do not reach the street
      const m = new THREE.Mesh(new THREE.PlaneGeometry(w * 1.25, len), new THREE.MeshBasicMaterial({ map: streakTex(), transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, opacity: 0.0, color: 0xffb060 }));
      m.rotation.x = -Math.PI / 2; m.position.set((bb.min.x + bb.max.x) / 2, 0.075, front + len / 2 - 0.2); m.renderOrder = 2; m.userData.spill = strength * Math.min(1, 0.45 + w * 0.2); wrap.add(m); (c.spills ||= []).push(m); });
  }
  return wrap;
};
P.bush = (p, c) => { const g = new THREE.Group(), r = p.r || 0.8; mesh(new THREE.IcosahedronGeometry(r, 1), M(p.color || 0x4a9a3a, { flatShading: true }), g, 0, r * 0.8, 0); return g; };
P.flowers = (p, c) => {
  const g = new THREE.Group(), r = rng(p.seed || 3), [w, d] = p.size || [3, 1]; bx(w, 0.25, d, M(0x6b4a2b), g, 0, 0.125, 0);
  const cols = p.colors || [0xff5e7a, 0xffd23f, 0xffffff, 0xb36bff]; for (let i = 0; i < 28; i++) { const x = (r() - 0.5) * (w - 0.2), z = (r() - 0.5) * (d - 0.2); cyl(0.015, 0.015, 0.3, M(0x3a7d2a), g, x, 0.4, z, 4); mesh(new THREE.IcosahedronGeometry(0.09, 0), M(cols[i % cols.length]), g, x, 0.58, z); }
  c.colliders.push({ id: 'flowers', x0: p.at[0] - w / 2, z0: p.at[1] - d / 2, x1: p.at[0] + w / 2, z1: p.at[1] + d / 2, h: 0.75 });   // a flowerbed in front of the lens hides legs
  return g;
};
P.fence = (p, c) => {   // from p.from to p.to (absolute x,z)
  const [a, b] = [p.from, p.to], g = new THREE.Group(), L = Math.hypot(b[0] - a[0], b[1] - a[1]), n = Math.max(1, Math.round(L / 1.2)), ang = Math.atan2(b[0] - a[0], b[1] - a[1]), m = M(p.color || 0xffffff);
  for (let i = 0; i <= n; i++) { const t = i / n; bx(0.12, 1.0, 0.12, m, g, a[0] + (b[0] - a[0]) * t, 0.5, a[1] + (b[1] - a[1]) * t); }
  for (const y of [0.35, 0.8]) { const r = bx(0.06, 0.08, L, m, g, (a[0] + b[0]) / 2, y, (a[1] + b[1]) / 2); r.rotation.y = ang; }
  c.colliders.push({ id: 'fence', x0: Math.min(a[0], b[0]) - 0.1, z0: Math.min(a[1], b[1]) - 0.1, x1: Math.max(a[0], b[0]) + 0.1, z1: Math.max(a[1], b[1]) + 0.1, h: 1.1 });
  g.userData.absolute = true; return g;
};
P.fountain = (p, c) => {
  const g = new THREE.Group(), st = M(0xcfcfd4, { roughness: 0.8 }); cyl(2.6, 2.6, 0.7, st, g, 0, 0.35, 0, 24); cyl(2.2, 2.2, 0.15, new THREE.MeshStandardMaterial({ color: 0x4aa8e8, roughness: 0.05, metalness: 0.2, transparent: true, opacity: 0.85 }), g, 0, 0.66, 0, 24);
  cyl(0.4, 0.4, 1.8, st, g, 0, 1.2, 0, 12); cyl(1.2, 1.2, 0.3, st, g, 0, 1.9, 0, 18); cyl(0.12, 0.12, 0.7, new THREE.MeshStandardMaterial({ color: 0xbfe6ff, roughness: 0.1, transparent: true, opacity: 0.7 }), g, 0, 2.3, 0, 8);
  c.colliders.push({ id: 'fountain', x0: p.at[0] - 2.6, z0: p.at[1] - 2.6, x1: p.at[0] + 2.6, z1: p.at[1] + 2.6, h: 2.8 }); return g;
};
P.stall = (p, c) => {
  const g = new THREE.Group(), s = p.stripe || [0x3a8ad0, 0xffffff];
  for (const [x, z] of [[-1.3, -0.8], [1.3, -0.8], [-1.3, 0.8], [1.3, 0.8]]) bx(0.1, 2.4, 0.1, M(0x8a6a4a), g, x, 1.2, z);
  for (let i = 0; i < 6; i++) { const a = bx(2.8 / 6, 0.08, 2.0, M(s[i % 2]), g, -1.4 + 2.8 / 12 + (i * 2.8) / 6, 2.5, 0); a.rotation.x = 0.12; }
  bx(2.6, 0.9, 0.9, M(0x9a6b3f), g, 0, 0.45, 0.5); for (let i = 0; i < 6; i++) mesh(new THREE.IcosahedronGeometry(0.14, 1), M([0xe63946, 0xffb703, 0x80b918][i % 3]), g, -0.9 + i * 0.36, 1.05, 0.5);
  c.colliders.push({ id: 'stall', x0: p.at[0] - 1.5, z0: p.at[1] - 1, x1: p.at[0] + 1.5, z1: p.at[1] + 1, h: 2.6 }); return g;
};
// crate: p.glow adds a faint emissive so cover reads in a dark scene; p.id names the collider
P.crate = (p, c) => { const g = new THREE.Group(), s = p.s || 0.8; bx(s, s, s, p.glow ? new THREE.MeshStandardMaterial({ color: p.color ?? 0xd9a05b, emissive: 0x6a4420, emissiveIntensity: p.glow, roughness: 0.8 }) : M(p.color ?? 0xb78a55), g, 0, s / 2, 0); c.colliders.push({ id: p.id || 'crate', x0: p.at[0] - s / 2, z0: p.at[1] - s / 2, x1: p.at[0] + s / 2, z1: p.at[1] + s / 2, h: s }); return g; };
P.mailbox = (p, c) => { const g = new THREE.Group(); bx(0.1, 1.1, 0.1, M(0x6b4a2b), g, 0, 0.55, 0); bx(0.45, 0.35, 0.3, M(0x2b5fb3), g, 0, 1.2, 0); return g; };
P.sign = (p, c) => { const g = new THREE.Group(), t = textTexture(p.text || 'SIGN', { w: 256, h: 256, bg: p.bg || '#c1272d', font: 'bold 60px Arial' }); bx(0.1, 2.4, 0.1, M(0x555a60), g, 0, 1.2, 0); bx(1.0, 1.0, 0.08, new THREE.MeshStandardMaterial({ map: t, color: t ? 0xffffff : 0xc1272d }), g, 0, 2.3, 0.06); return g; };
P.statue = (p, c) => {   // gold blocky hero on a stepped plinth; height_m is the FIGURE's height (feet to top of head)
  const h = p.height_m, u = h / 5.2, plinth = p.plinth_m || 2.2, g = new THREE.Group(), gold = new THREE.MeshStandardMaterial({ color: 0xf2b72a, metalness: 0.95, roughness: 0.26, emissive: 0x2a1c00, emissiveIntensity: 0.12, envMapIntensity: 1.6 });
  const base = M(0xbfbfc6, { roughness: 0.85 });
  bx(8, plinth * 0.3, 8, base, g, 0, plinth * 0.15, 0); bx(6.4, plinth * 0.35, 6.4, base, g, 0, plinth * 0.475, 0); bx(4.6, plinth * 0.35, 4.6, M(0xd6d6dc, { roughness: 0.8 }), g, 0, plinth * 0.825, 0);
  const fig = new THREE.Group(); fig.position.y = plinth; g.add(fig);
  for (const x of [-0.5, 0.5]) bx(0.95 * u, 2 * u, u, gold, fig, x * u, u, 0); bx(2 * u, 2 * u, u, gold, fig, 0, 3 * u, 0);
  bx(0.9 * u, 2 * u, u, gold, fig, -1.45 * u, 2.9 * u, 0); const arm = new THREE.Group(); arm.position.set(1.45 * u, 3.9 * u, 0); arm.rotation.z = 2.75; fig.add(arm); bx(0.9 * u, 2 * u, u, gold, arm, 0, -u, 0);
  bx(1.2 * u, 1.2 * u, 1.2 * u, gold, fig, 0, 4.6 * u, 0); bx(2 * u, 2.2 * u, 0.25 * u, new THREE.MeshStandardMaterial({ color: 0xb02a2a, roughness: 0.6 }), fig, 0, 2.9 * u, -0.65 * u);   // cape
  { const dk = new THREE.MeshStandardMaterial({ color: 0x4a3200, roughness: 0.6 }); for (const x of [-0.25, 0.25]) bx(0.14 * u, 0.2 * u, 0.04 * u, dk, fig, x * u, 4.75 * u, 0.61 * u); bx(0.5 * u, 0.07 * u, 0.04 * u, dk, fig, 0, 4.35 * u, 0.61 * u); }
  { const dark = new THREE.MeshStandardMaterial({ color: 0xb98318, metalness: 0.9, roughness: 0.4 }), light = new THREE.MeshStandardMaterial({ color: 0xffe27a, metalness: 0.95, roughness: 0.18 });
    bx(2.1 * u, 0.3 * u, 1.1 * u, dark, fig, 0, 2.05 * u, 0); bx(0.5 * u, 0.4 * u, 0.12 * u, light, fig, 0, 2.05 * u, 0.56 * u);                  // belt + buckle
    for (const x of [-0.5, 0.5]) { bx(1.0 * u, 0.5 * u, 1.1 * u, dark, fig, x * u, 0.25 * u, 0.05 * u); bx(1.0 * u, 0.2 * u, 1.05 * u, light, fig, x * u, 1.9 * u, 0); }   // boots + knee bands
    bx(2.1 * u, 0.3 * u, 1.1 * u, light, fig, 0, 3.85 * u, 0); bx(1.4 * u, 0.28 * u, 1.3 * u, dark, fig, 0, 5.05 * u, 0);                     // collar + headband
    for (const sd of [-1, 1]) bx(0.95 * u, 0.3 * u, 1.05 * u, light, sd < 0 ? fig : arm, sd * 1.45 * u * (sd < 0 ? 1 : 0), sd < 0 ? 2.1 * u : -1.8 * u, 0);   // wrist cuffs
    bx(0.9 * u, 0.5 * u, 0.12 * u, dark, fig, 0, 3.4 * u, 0.56 * u); }                                                                      // chest emblem
  const crownSocket = new THREE.Group(); crownSocket.position.set(0, 5.2 * u, 0); fig.add(crownSocket);
  const text = textTexture(p.plaque || 'VICTOR', { w: 512, h: 128, bg: '#2a2f36', fg: '#f3d67a', font: 'bold 64px Arial' }); bx(3.0, 0.7, 0.1, new THREE.MeshStandardMaterial({ map: text, color: text ? 0xffffff : 0x2a2f36 }), g, 0, 0.9, 2.35);
  c.colliders.push({ id: p.id || 'statue', x0: p.at[0] - 4, z0: p.at[1] - 4, x1: p.at[0] + 4, z1: p.at[1] + 4, h: plinth + h });
  c.landmarks[p.id || 'statue'] = { group: g, height_m: h, plinth_m: plinth, topY: plinth + h, at: p.at, crownSocket };
  return g;
};
// A crown prop of width `size_m` (default sized for a person). Parent it to a hand/head/crown socket.
export function makeCrown(size_m = 0.5) {
  const g = new THREE.Group(), gold = new THREE.MeshStandardMaterial({ color: 0xffcf33, metalness: 0.9, roughness: 0.25, emissive: 0x553300, emissiveIntensity: 0.25 }), s = size_m;
  mesh(new THREE.CylinderGeometry(s / 2, s / 2.1, s * 0.3, 16), gold, g, 0, s * 0.15, 0);
  for (let i = 0; i < 5; i++) { const a = (i / 5) * Math.PI * 2; mesh(new THREE.ConeGeometry(s * 0.09, s * 0.3, 4), gold, g, Math.cos(a) * s * 0.42, s * 0.45, Math.sin(a) * s * 0.42); }
  g.userData.size_m = s; return g;
}
// A lantern prop of height `size_m`: dark frame, glowing core, a small warm light so it lights the face holding it.
export function makeHat(size_m = 0.5) {   // a top hat that sits on a head socket: wide brim, tall crown, pale band so it reads against a dark sky
  const g = new THREE.Group(), s = size_m, felt = new THREE.MeshStandardMaterial({ color: 0x2b2d38, roughness: 0.8 }), band = new THREE.MeshStandardMaterial({ color: 0xb89a5a, roughness: 0.6 });
  mesh(new THREE.BoxGeometry(s * 1.0, s * 0.06, s * 1.0), felt, g, 0, s * 0.03, 0); mesh(new THREE.BoxGeometry(s * 0.62, s * 0.5, s * 0.62), felt, g, 0, s * 0.31, 0); mesh(new THREE.BoxGeometry(s * 0.64, s * 0.1, s * 0.64), band, g, 0, s * 0.14, 0);
  g.children.forEach(m => { m.position.y -= s * 0.3; });   // the head socket sits above the hair; sink the brim onto it
  g.userData.size_m = s; return g;
}
export function makeLoaf(size_m = 0.4) {   // a warm bread loaf: rounded body, three pale score marks, a steam-pale glow so it reads from across a park
  const g = new THREE.Group(), crust = new THREE.MeshStandardMaterial({ color: 0xc98536, roughness: 0.85, emissive: 0x4a2a08, emissiveIntensity: 0.55 }), score = new THREE.MeshStandardMaterial({ color: 0xf0d9a0, roughness: 0.9, emissive: 0x6a5020, emissiveIntensity: 0.4 });
  const body = new THREE.Mesh(new THREE.CapsuleGeometry(0.28, 0.5, 6, 14), crust); body.rotation.z = Math.PI / 2; body.scale.set(1, 0.9, 1.15); body.castShadow = true; g.add(body);
  for (const x of [-0.22, 0, 0.22]) { const m = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.02, 0.2), score); m.position.set(x, 0.27, 0); m.rotation.y = 0.6; g.add(m); }
  g.scale.setScalar(size_m / 1.1); return g;
}
// Small hand props (fxrender picks by prop id). size_m = the longest side. Unknown ids get a neutral box, never a crown.
const handBox = (name, [w, h, d], parts) => { const g = new THREE.Group(); for (const [pw, ph, pd, col, x, y, z, n] of parts) { const m = mesh(new THREE.BoxGeometry(pw * w, ph * h, pd * d), M(col, { roughness: 0.6 }), g, x * w, y * h, z * d); m.name = n || name; } g.name = name; g.userData.size_m = Math.max(w, h, d); return g; };
// Animal kit (Phase 6): blocky animals as story props (id hamster | dog | cat), facing +z, feet on y=0, size_m = body length. Parts are [w, h, d, colour, x, y, z, name] in metres at size 1.
// They ride timeline props like any other (stages: held by a hand, placed in the world, or a path with spin), so a hamster can sit on a table or run across it.
const ANIMALS = {
  hamster: { len: 0.12, parts: [[0.10, 0.085, 0.12, 0xd9a45b, 0, 0.0475, 0, 'body'], [0.075, 0.05, 0.09, 0xf6e4c4, 0, 0.03, 0.005, 'belly'], [0.082, 0.07, 0.07, 0xd9a45b, 0, 0.065, 0.075, 'head'], [0.032, 0.04, 0.04, 0xe8b872, 0.042, 0.052, 0.085, 'cheekL'], [0.032, 0.04, 0.04, 0xe8b872, -0.042, 0.052, 0.085, 'cheekR'],
    [0.022, 0.026, 0.01, 0xf0a0a0, 0.03, 0.108, 0.07, 'earL'], [0.022, 0.026, 0.01, 0xf0a0a0, -0.03, 0.108, 0.07, 'earR'], [0.012, 0.012, 0.008, 0x151515, 0.022, 0.074, 0.112, 'eyeL'], [0.012, 0.012, 0.008, 0x151515, -0.022, 0.074, 0.112, 'eyeR'], [0.014, 0.01, 0.01, 0xf08a8a, 0, 0.062, 0.114, 'nose'],
    [0.022, 0.012, 0.03, 0xf0b0a0, 0.03, 0.006, 0.07, 'pawL'], [0.022, 0.012, 0.03, 0xf0b0a0, -0.03, 0.006, 0.07, 'pawR'], [0.022, 0.012, 0.03, 0xf0b0a0, 0.03, 0.006, -0.04, 'footL'], [0.022, 0.012, 0.03, 0xf0b0a0, -0.03, 0.006, -0.04, 'footR']] },
  dog: { len: 0.34, parts: [[0.17, 0.16, 0.30, 0x9a6534, 0, 0.21, 0, 'body'], [0.15, 0.15, 0.15, 0x9a6534, 0, 0.33, 0.2, 'head'], [0.08, 0.07, 0.09, 0xd9b48a, 0, 0.3, 0.3, 'snout'], [0.03, 0.03, 0.02, 0x151515, 0, 0.325, 0.35, 'nose'], [0.04, 0.1, 0.07, 0x5a3818, 0.09, 0.33, 0.19, 'earL'], [0.04, 0.1, 0.07, 0x5a3818, -0.09, 0.33, 0.19, 'earR'],
    [0.02, 0.025, 0.012, 0x151515, 0.04, 0.37, 0.275, 'eyeL'], [0.02, 0.025, 0.012, 0x151515, -0.04, 0.37, 0.275, 'eyeR'], [0.04, 0.04, 0.16, 0x9a6534, 0, 0.3, -0.2, 'tail'],
    [0.05, 0.14, 0.05, 0x8a5a2e, 0.06, 0.07, 0.11, 'legFL'], [0.05, 0.14, 0.05, 0x8a5a2e, -0.06, 0.07, 0.11, 'legFR'], [0.05, 0.14, 0.05, 0x8a5a2e, 0.06, 0.07, -0.11, 'legBL'], [0.05, 0.14, 0.05, 0x8a5a2e, -0.06, 0.07, -0.11, 'legBR']] },
  cat: { len: 0.3, parts: [[0.12, 0.13, 0.26, 0x8a8a92, 0, 0.19, 0, 'body'], [0.12, 0.11, 0.11, 0x8a8a92, 0, 0.29, 0.17, 'head'], [0.035, 0.05, 0.02, 0x8a8a92, 0.04, 0.37, 0.17, 'earL'], [0.035, 0.05, 0.02, 0x8a8a92, -0.04, 0.37, 0.17, 'earR'],
    [0.02, 0.025, 0.012, 0x9be26a, 0.03, 0.3, 0.228, 'eyeL'], [0.02, 0.025, 0.012, 0x9be26a, -0.03, 0.3, 0.228, 'eyeR'], [0.016, 0.012, 0.01, 0xf0a0a0, 0, 0.275, 0.232, 'nose'], [0.035, 0.035, 0.26, 0x6e6e76, 0, 0.27, -0.2, 'tail'],
    [0.04, 0.12, 0.04, 0x7a7a82, 0.04, 0.06, 0.09, 'legFL'], [0.04, 0.12, 0.04, 0x7a7a82, -0.04, 0.06, 0.09, 'legFR'], [0.04, 0.12, 0.04, 0x7a7a82, 0.04, 0.06, -0.09, 'legBL'], [0.04, 0.12, 0.04, 0x7a7a82, -0.04, 0.06, -0.09, 'legBR']] },
};
export const ANIMAL_KINDS = Object.keys(ANIMALS);
export function makeAnimal(kind, size_m, p = {}) {
  const A = ANIMALS[kind], k = (size_m || A.len) / A.len, g = new THREE.Group(); g.name = kind;
  for (const [w, h, d, col, x, y, z, n] of A.parts) { const c = n === 'body' || n === 'head' ? (p.color ?? col) : col; const m = bx(w * k, h * k, d * k, M(c, { roughness: 0.85 }), g, x * k, y * k, z * k); m.name = n; }
  const bb = new THREE.Box3().setFromObject(g), long = Math.max(bb.max.x - bb.min.x, bb.max.z - bb.min.z); g.scale.setScalar((size_m || A.len) / long); g.updateMatrixWorld(true);   // size_m is the longest side, as for every hand prop
  g.userData.size_m = size_m || A.len; g.userData.animal = kind; return g;
}
export function makeProp(id, size_m, p = {}) {
  if (ANIMALS[id] || ANIMALS[p.kind]) return makeAnimal(ANIMALS[id] ? id : p.kind, size_m, p);
  const k = size_m ? size_m / ({ lunchbox: 0.28, book: 0.24, cup: 0.12, sandwich: 0.12, wrapper: 0.14 }[id] ?? 0.2) : 1;
  if (id === 'crown') return makeCrown(size_m); if (id === 'lantern') return makeLantern(size_m); if (id === 'hat') return makeHat(size_m); if (id === 'loaf') return makeLoaf(size_m);
  if (id === 'lunchbox') { const g = handBox('lunchbox', [0.28 * k, 0.2 * k, 0.1 * k], [[1, 0.78, 1, p.color ?? 0xc8322a, 0, 0.39, 0], [1.04, 0.22, 1.04, 0xf08070, 0, 0.89, 0, 'lid']]);
    const h = mesh(new THREE.TorusGeometry(0.05 * k, 0.008 * k, 6, 12, Math.PI), M(0x2a2a2a), g, 0, 0.2 * k, 0); h.name = 'handle'; return g; }
  if (id === 'book') return handBox('book', [0.24 * k, 0.03 * k, 0.17 * k], [[1, 1, 1, p.color ?? 0x2f5aa8, 0, 0.5, 0], [0.96, 0.8, 0.96, 0xf2ece0, 0.03, 0.5, 0, 'pages']]);
  if (id === 'cup') { const g = new THREE.Group(); g.name = 'cup'; cyl(0.035 * k, 0.045 * k, 0.12 * k, M(p.color ?? 0xf2ece0, { roughness: 0.35 }), g, 0, 0.06 * k, 0, 16).name = 'cup'; g.userData.size_m = 0.12 * k; return g; }
  if (id === 'sandwich') return handBox('sandwich', [0.12 * k, 0.04 * k, 0.12 * k], [[1, 0.3, 1, 0xe8c27a, 0, 0.15, 0], [1.02, 0.4, 1.02, 0x6aa84f, 0, 0.5, 0, 'filling'], [1, 0.3, 1, 0xe8c27a, 0, 0.85, 0]]);
  if (id === 'wrapper') return handBox('wrapper', [0.14 * k, 0.01 * k, 0.1 * k], [[1, 1, 1, p.color ?? 0xd8dce0, 0, 0.5, 0]]);
  const s = size_m ?? 0.2; return handBox('box', [s, s * 0.7, s * 0.7], [[1, 1, 1, p.color ?? 0x9a8a78, 0, 0.5, 0]]);   // shortcut: one neutral box for any unknown id; add a maker when a story needs the real shape
}
export const LANTERN_MAX_E = 4;   // most light (intensity / d^decay) the practical may put on the nearest face
export function makeLantern(size_m = 0.4) {   // userData.setLit(v): v in 0..1 drives glass, flame and light; undefined keeps the always-on legacy look
  const g = new THREE.Group(), s = size_m, iron = new THREE.MeshStandardMaterial({ color: 0x1d1a18, roughness: 0.6, metalness: 0.5 }), glow = new THREE.MeshStandardMaterial({ color: 0xffe2a0, emissive: 0xffb84a, emissiveIntensity: 2.4 });
  mesh(new THREE.BoxGeometry(s * 0.5, s * 0.1, s * 0.5), iron, g, 0, s * 0.05, 0); mesh(new THREE.BoxGeometry(s * 0.34, s * 0.62, s * 0.34), glow, g, 0, s * 0.41, 0, false); mesh(new THREE.BoxGeometry(s * 0.5, s * 0.08, s * 0.5), iron, g, 0, s * 0.76, 0);
  mesh(new THREE.TorusGeometry(s * 0.18, s * 0.025, 6, 12, Math.PI), iron, g, 0, s * 0.8, 0);
  const fl = mesh(new THREE.ConeGeometry(s * 0.08, s * 0.26, 8), new THREE.MeshBasicMaterial({ color: 0xfff0b0, depthTest: false }), g, 0, s * 0.42, 0, false); fl.renderOrder = 2; fl.scale.setScalar(0.001);   // the flame shows through the glass
  const L = new THREE.PointLight(0xffb84a, 16, 12, 1.4); L.position.set(0, s * 0.45, 0); g.add(L); g.userData.size_m = s;
  const warm = new THREE.Color(0xffd08a), cold = new THREE.Color(0x6d767e);
  // near: metres from the light to the closest face. The face never gets more than LANTERN_MAX_E, so a lantern held by the cheek lights it warm, not blown out
  g.userData.setLit = (v, near = Infinity) => { if (v === undefined) return; v = Math.max(0, Math.min(1, v));
    glow.color.copy(cold).lerp(warm, v); glow.emissive.setHex(0xff9a30); glow.emissiveIntensity = 1.1 * v; fl.scale.setScalar(Math.max(0.001, v));
    L.color.setHex(0xffa850); L.decay = 1.3; L.intensity = v * Math.min(35, LANTERN_MAX_E * near ** L.decay); L.distance = 14; };   // a practical: lit at 1 it lights a room
  g.userData.light = L;
  return g;
}
// --- interior pieces
P.room = (p, c) => {   // floor, back/left/right walls, ceiling-less so a camera can see in. [w,d,h]
  const [w, d, h] = p.size, g = new THREE.Group(), wall = M(p.wall || 0xe2cba3), wain = M(p.wain || 0x8a5a3a);
  bx(w + 0.4, 0.2, d + 0.4, M(0xf1e6d0), g, 0, h + 0.1, 0); for (const x of [-w / 3, 0, w / 3]) bx(0.25, 0.3, d, M(0x6b4a2b), g, x, h - 0.15, 0);   // ceiling + beams
  const floor = bx(w, 0.2, d, new THREE.MeshStandardMaterial({ map: c.assets.tex_wood.clone(), roughness: 0.7 }), g, 0, -0.1, 0);
  const f = floor.material.map; f.needsUpdate = true; f.repeat.set(w / 3, d / 3);
  bx(w, h, 0.2, wall, g, 0, h / 2, -d / 2); bx(0.2, h, d, wall, g, -w / 2, h / 2, 0); bx(0.2, h, d, wall, g, w / 2, h / 2, 0);
  bx(w, 1.1, 0.25, wain, g, 0, 0.55, -d / 2 + 0.05); bx(0.25, 1.1, d, wain, g, -w / 2 + 0.05, 0.55, 0); bx(0.25, 1.1, d, wain, g, w / 2 - 0.05, 0.55, 0);
  c.colliders.push({ id: 'wall_back', x0: p.at[0] - w / 2, z0: p.at[1] - d / 2 - 0.3, x1: p.at[0] + w / 2, z1: p.at[1] - d / 2 + 0.1, h }); return g;
};
P.counter = (p, c) => { const [w, d] = p.size || [4, 1], g = new THREE.Group(); bx(w, 1.05, d, M(0x9a6b3f), g, 0, 0.525, 0); bx(w + 0.1, 0.08, d + 0.1, M(0xe8e0d0), g, 0, 1.09, 0);
  c.colliders.push({ id: p.id || 'counter', x0: p.at[0] - w / 2, z0: p.at[1] - d / 2, x1: p.at[0] + w / 2, z1: p.at[1] + d / 2, h: 1.1 }); return g; };
P.shelf = (p, c) => { const [w] = p.size || [3], g = new THREE.Group(); bx(w, 2.2, 0.5, M(0x7a4f2e), g, 0, 1.1, 0); const r = rng(5);
  for (const y of [0.45, 1.05, 1.65]) { bx(w - 0.1, 0.06, 0.52, M(0xa87a4a), g, 0, y, 0); for (let i = 0; i < Math.floor(w / 0.45); i++) bx(0.32, 0.2 + r() * 0.1, 0.3, M([0xd9a05b, 0xc27a3a, 0xe8c27a][i % 3]), g, -w / 2 + 0.3 + i * 0.45, y + 0.15, 0.04); }
  c.colliders.push({ id: 'shelf', x0: p.at[0] - w / 2, z0: p.at[1] - 0.3, x1: p.at[0] + w / 2, z1: p.at[1] + 0.3, h: 2.2 }); return g; };
P.oven = (p, c) => { const g = new THREE.Group(); bx(2.2, 2.0, 1.2, M(0x555a60, { metalness: 0.4, roughness: 0.5 }), g, 0, 1.0, 0); const f = bx(1.4, 0.8, 0.1, new THREE.MeshStandardMaterial({ color: 0xff7a1a, emissive: 0xff6a00, emissiveIntensity: 1.2 }), g, 0, 1.0, 0.62); c.colliders.push({ id: 'oven', x0: p.at[0] - 1.1, z0: p.at[1] - 0.6, x1: p.at[0] + 1.1, z1: p.at[1] + 0.6, h: 2 }); return g; };
P.hanglamp = (p, c) => { const g = new THREE.Group(), y = p.y || 2.6; cyl(0.02, 0.02, 3.2 - y + 0.2, M(0x222222), g, 0, (y + 3.4) / 2, 0, 4); const s = bx(0.5, 0.3, 0.5, new THREE.MeshStandardMaterial({ color: 0xffe6b0, emissive: 0xffc870, emissiveIntensity: 0 }), g, 0, y, 0); c.glow.push(s); if (c.lamps.length < 6) { s.userData.lamp = c.lamps.length; const L = new THREE.PointLight(0xffcf8a, 0, 12, 1.5); L.position.set(0, y - 0.2, 0); g.add(L); c.lamps.push(L); } return g; };
P.table = (p, c) => { const [w, d] = p.size || [1.2, 1.2], g = new THREE.Group(); bx(w, 0.08, d, M(0xa87a4a), g, 0, 0.75, 0); for (const [x, z] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) bx(0.08, 0.75, 0.08, M(0x7a4f2e), g, x * (w / 2 - 0.1), 0.375, z * (d / 2 - 0.1));
  c.colliders.push({ id: 'table', x0: p.at[0] - w / 2, z0: p.at[1] - d / 2, x1: p.at[0] + w / 2, z1: p.at[1] + d / 2, h: 0.8 }); return g; };
P.window = (p, c) => { const [w, h] = p.size || [1.6, 1.6], g = new THREE.Group(); bx(w + 0.2, h + 0.2, 0.12, M(0xffffff), g, 0, p.y || 1.8, 0); const gl = bx(w, h, 0.1, new THREE.MeshStandardMaterial({ color: 0xbfe2f5, emissive: 0xaad4ff, emissiveIntensity: 0.6, roughness: 0.1 }), g, 0, p.y || 1.8, 0.03);
  const L = new THREE.PointLight(0x9fc0ff, 0, 8, 1.5); L.position.set(0, p.y || 1.8, 0.9); g.add(L); (c.winLights ||= []).push(L); return g; };   // cool light spilling in; mood.window sets it (0 by default)

// --- real-world furniture and street kinds (set-realism.md "Engine gaps"). Origin on the floor, front faces +z, p.color = main colour, p.y lifts the whole piece (e.g. onto a counter at 1.05).
const col = (c, id, p, hw, hd, h) => c.colliders.push({ id: p.id || id, x0: p.at[0] - hw, z0: p.at[1] - hd, x1: p.at[0] + hw, z1: p.at[1] + hd, h });
const steel = (o = {}) => M(0x9aa0a8, { metalness: 0.7, roughness: 0.3, ...o }), glassM = () => new THREE.MeshStandardMaterial({ color: 0xcfe8f2, roughness: 0.1, transparent: true, opacity: 0.3, depthWrite: false });
P.chair = (p, c) => {   // cafe chair: seat top at 0.47, back to 0.92; faces +z
  const g = new THREE.Group(), wd = M(p.color ?? 0x9a6b3f, { roughness: 0.55 }), lg = M(0x4a3020, { roughness: 0.6 });
  bx(0.46, 0.05, 0.46, wd, g, 0, 0.445, 0, 0.02).name = 'seat';
  for (const [x, z] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) bx(0.045, 0.42, 0.045, lg, g, x * 0.19, 0.21, z * 0.19, 0.01);
  for (const x of [-0.19, 0.19]) bx(0.045, 0.45, 0.045, lg, g, x, 0.695, -0.2, 0.01);
  bx(0.44, 0.2, 0.04, wd, g, 0, 0.8, -0.2, 0.015); col(c, 'chair', p, 0.23, 0.23, 0.92); return g;
};
P.stool = (p, c) => {   // bar stool: round seat top at 0.75, one post, foot ring, weighted base
  const g = new THREE.Group(), mt = M(0x3a3d42, { metalness: 0.6, roughness: 0.35 });
  cyl(0.2, 0.2, 0.03, mt, g, 0, 0.015, 0, 20); cyl(0.03, 0.03, 0.7, mt, g, 0, 0.36, 0, 10);
  const ring = mesh(new THREE.TorusGeometry(0.15, 0.012, 6, 20), mt, g, 0, 0.3, 0); ring.rotation.x = Math.PI / 2;
  cyl(0.18, 0.18, 0.06, M(p.color ?? 0xc0473a, { roughness: 0.5 }), g, 0, 0.72, 0, 20).name = 'seat'; col(c, 'stool', p, 0.2, 0.2, 0.75); return g;
};
P.round_table = (p, c) => {   // cafe table on a pedestal; p.size = top diameter (0.7 a 2-top, 0.9 a 4-top); top at 0.75
  const g = new THREE.Group(), s = p.size || 0.7, mt = M(0x2f3236, { metalness: 0.5, roughness: 0.4 });
  cyl(s / 2, s / 2, 0.04, M(p.color ?? 0xa87a4a, { roughness: 0.5 }), g, 0, 0.73, 0, 28).name = 'top';
  cyl(0.04, 0.04, 0.68, mt, g, 0, 0.37, 0, 10); cyl(0.24, 0.22, 0.04, mt, g, 0, 0.02, 0, 20); col(c, 'table', p, s / 2, s / 2, 0.75); return g;
};
P.cafe_counter = (p, c) => {   // service counter, back against a wall: body to 1.0, stone top at 1.05 overhanging 0.2 at the front; p.size [w, d]
  const [w, d] = p.size || [4.5, 0.7], g = new THREE.Group(), body = M(p.color ?? 0x2f5a6a, { roughness: 0.85 });
  bx(w, 0.95, d, body, g, 0, 0.525, 0, 0.03); bx(w - 0.04, 0.05, d - 0.06, M(0x1f2a30), g, 0, 0.025, -0.02, 0.01);   // body + dark kick plinth
  for (let x = -w / 2 + 0.3; x < w / 2 - 0.1; x += 0.3) bx(0.04, 0.8, 0.02, M(0x3e6e80, { roughness: 0.7 }), g, x, 0.5, d / 2 + 0.01, 0.008);   // vertical slats on the front
  bx(w + 0.1, 0.05, d + 0.22, M(0xe8e0d0, { roughness: 0.35 }), g, 0, 1.025, 0.1, 0.02).name = 'top';
  col(c, 'counter', p, w / 2, d / 2, 1.05); return g;
};
P.register = (p, c) => {   // till: base with cash drawer, keypad slope, tilted screen on a stem; sits on a counter (p.y)
  const g = new THREE.Group(), m = M(p.color ?? 0x3a3d42, { roughness: 0.5 });
  bx(0.4, 0.12, 0.35, m, g, 0, 0.06, 0, 0.02); bx(0.36, 0.01, 0.2, M(0x23252a), g, 0, 0.065, 0.18, 0.004);
  const kp = bx(0.3, 0.03, 0.14, M(0xd8d4cc, { roughness: 0.6 }), g, 0, 0.13, 0.08, 0.01); kp.rotation.x = 0.25;
  bx(0.04, 0.16, 0.04, m, g, 0, 0.2, -0.1, 0.01); const sc = bx(0.3, 0.2, 0.03, m, g, 0, 0.34, -0.1, 0.01); sc.rotation.x = -0.25;
  const scr = bx(0.26, 0.16, 0.01, new THREE.MeshStandardMaterial({ color: 0x1c3a4a, emissive: 0x3a8ab0, emissiveIntensity: 0.6, roughness: 0.2 }), sc, 0, 0, 0.016, 0.004); scr.castShadow = false; return g;
};
P.espresso_machine = (p, c) => {   // two-group espresso machine: steel body 0.6 x 0.45 x 0.5, coloured side panels, group heads + handles, drip tray, cups on top
  const g = new THREE.Group(), st = steel(), dk = M(0x23252a, { roughness: 0.5 }), acc = M(p.color ?? 0xb8322a, { roughness: 0.4, metalness: 0.2 });
  bx(0.6, 0.06, 0.5, dk, g, 0, 0.03, 0, 0.015); bx(0.5, 0.39, 0.42, st, g, 0, 0.255, -0.04, 0.03);
  for (const x of [-0.275, 0.275]) bx(0.05, 0.4, 0.46, acc, g, x, 0.26, -0.02, 0.02);
  bx(0.6, 0.03, 0.5, st, g, 0, 0.465, 0, 0.01); bx(0.5, 0.02, 0.14, M(0x6a6e74, { metalness: 0.6, roughness: 0.4 }), g, 0, 0.065, 0.16, 0.005);   // cup tray on top, drip grate
  for (const x of [-0.13, 0.13]) { cyl(0.045, 0.05, 0.06, st, g, x, 0.25, 0.2, 12); bx(0.03, 0.025, 0.14, dk, g, x, 0.215, 0.27, 0.01); }   // group heads + portafilter handles
  for (const x of [-0.18, 0, 0.18]) cyl(0.035, 0.04, 0.08, M(0xf2ece0, { roughness: 0.4 }), g, x, 0.52, -0.05, 10);
  const gauge = cyl(0.04, 0.04, 0.02, M(0xf2ece0), g, 0, 0.38, 0.17, 14); gauge.rotation.x = Math.PI / 2; return g;
};
P.pastry_case = (p, c) => {   // glass display case 1.2 x 0.5 x 0.6 on a counter: coloured base, glass box, two trays of pastries
  const g = new THREE.Group(), w = 1.2, d = 0.5, r = rng(p.seed || 4), cols = [0xd9a05b, 0xc27a3a, 0xe8c27a, 0xd45a7a, 0x6b3a22, 0xf2e0b0];
  bx(w, 0.12, d, M(p.color ?? 0x2f5a6a, { roughness: 0.8 }), g, 0, 0.06, 0, 0.02); bx(w, 0.03, d, steel(), g, 0, 0.585, 0, 0.01);
  for (const [x, z] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) bx(0.025, 0.45, 0.025, steel(), g, x * (w / 2 - 0.0125), 0.345, z * (d / 2 - 0.0125), 0.005);
  bx(w - 0.03, 0.45, d - 0.03, glassM(), g, 0, 0.345, 0, 0.01).castShadow = false;
  for (const y of [0.13, 0.35]) { bx(w - 0.08, 0.015, d - 0.08, M(0xe8e0d0, { roughness: 0.4 }), g, 0, y, 0, 0.005);
    for (let i = 0; i < 7; i++) bx(0.11, 0.05 + r() * 0.03, 0.11, M(cols[(i + (y > 0.2 ? 3 : 0)) % cols.length], { roughness: 0.8 }), g, -w / 2 + 0.12 + i * 0.16, y + 0.04, (r() - 0.5) * 0.15, 0.02); }
  return g;
};
P.menu_board = (p, c) => {   // dark board with chalk text; p.size [w, h], p.text lines split by '|'; origin at its bottom edge (set p.y, e.g. 1.9 above a counter)
  const [w, h] = p.size || [1.4, 0.8], g = new THREE.Group(), lines = String(p.text || 'COFFEE|LATTE|TEA|CAKE').split('|');
  let map = null; if (typeof document !== 'undefined') { const cv = document.createElement('canvas'); cv.width = 512; cv.height = Math.round(512 * h / w); const x = cv.getContext('2d');
    x.fillStyle = '#' + (p.color ?? 0x23302a).toString(16).padStart(6, '0'); x.fillRect(0, 0, cv.width, cv.height); x.fillStyle = '#f3ecd8'; x.textBaseline = 'middle'; const fs = Math.min(cv.height / (lines.length + 0.6), 90); x.font = `bold ${fs | 0}px Arial`;
    lines.forEach((l, i) => { x.textAlign = 'left'; x.fillText(l, 28, (i + 0.8) * fs); if (lines.length > 1) { x.textAlign = 'right'; x.fillText('$' + (2 + i), cv.width - 28, (i + 0.8) * fs); } });
    map = new THREE.CanvasTexture(cv); map.colorSpace = THREE.SRGBColorSpace; }
  bx(w + 0.08, h + 0.08, 0.04, M(0x6b4a2b, { roughness: 0.6 }), g, 0, h / 2 + 0.04, 0, 0.015);
  bx(w, h, 0.03, new THREE.MeshStandardMaterial({ map, color: map ? 0xffffff : (p.color ?? 0x23302a), roughness: 0.9 }), g, 0, h / 2 + 0.04, 0.012, 0.008); return g;
};
P.cup = (p, c) => {   // cup on a saucer, cup body r 0.04 h 0.09; p.s scales (vary sizes: one cup size everywhere looks fake)
  const g = new THREE.Group(), s = p.s || 1, m = M(p.color ?? 0xf2ece0, { roughness: 0.35 });
  cyl(0.07 * s, 0.075 * s, 0.01 * s, m, g, 0, 0.005 * s, 0, 18); cyl(0.034 * s, 0.042 * s, 0.09 * s, m, g, 0, 0.055 * s, 0, 16).name = 'cup';
  cyl(0.037 * s, 0.037 * s, 0.004 * s, M(0x4a2a14, { roughness: 0.3 }), g, 0, 0.096 * s, 0, 16);
  mesh(new THREE.TorusGeometry(0.022 * s, 0.006 * s, 6, 12), m, g, 0.048 * s, 0.058 * s, 0); return g;
};
P.plant_pot = (p, c) => {   // tapered pot with soil and a leafy crown; p.s scales (1 = 1.0 m tall floor plant)
  const g = new THREE.Group(), s = p.s || 1, r = rng(p.seed || Math.floor(p.at[0] * 13 + p.at[1] * 7) || 9), greens = [0x3e8a32, 0x4f9d3a, 0x2f6a30];
  cyl(0.14 * s, 0.19 * s, 0.38 * s, M(p.color ?? 0xc0643a, { roughness: 0.9 }), g, 0, 0.19 * s, 0, 18); cyl(0.2 * s, 0.2 * s, 0.04 * s, M(p.color ?? 0xc0643a, { roughness: 0.9 }), g, 0, 0.37 * s, 0, 18);
  cyl(0.17 * s, 0.17 * s, 0.02 * s, M(0x3a2a1c), g, 0, 0.385 * s, 0, 16);
  for (let i = 0; i < 6; i++) { const a = i * 1.05 + r(), k = i ? 0.12 + r() * 0.06 : 0; mesh(new THREE.IcosahedronGeometry((0.16 + r() * 0.06) * s, 0), M(greens[i % 3], { flatShading: true, roughness: 0.8 }), g, Math.cos(a) * k * s, (0.55 + (i ? r() * 0.25 : 0.32)) * s, Math.sin(a) * k * s); }
  col(c, 'plant', p, 0.2 * s, 0.2 * s, s); return g;
};
P.pendant_lamp = (p, c) => {   // ceiling pendant: cord from p.ceil (3.2) to a dome shade whose rim hangs at p.hang (2.2); p.lit === false = a dark lamp with no light
  const g = new THREE.Group(), hy = p.hang ?? 2.2, top = p.ceil ?? 3.2, sh = M(p.color ?? 0x2f5a6a, { roughness: 0.5, metalness: 0.2 });
  cyl(0.006, 0.006, top - hy - 0.24, M(0x222222), g, 0, (top + hy + 0.24) / 2, 0, 4); cyl(0.04, 0.04, 0.05, sh, g, 0, hy + 0.235, 0, 10);
  const shade = mesh(new THREE.CylinderGeometry(0.05, 0.2, 0.22, 20, 1, true), sh, g, 0, hy + 0.11, 0); shade.material.side = THREE.DoubleSide; shade.name = 'shade';
  const bulb = mesh(new THREE.SphereGeometry(0.06, 12, 8), new THREE.MeshStandardMaterial({ color: 0xfff3c8, emissive: 0xffd27a, emissiveIntensity: 0, roughness: 0.4 }), g, 0, hy + 0.06, 0, false);
  if (p.lit !== false) { c.glow.push(bulb); if (c.lamps.length < 6) { bulb.userData.lamp = c.lamps.length; const L = new THREE.PointLight(0xffcf8a, 0, 10, 1.5); L.position.set(0, hy - 0.05, 0); g.add(L); c.lamps.push(L); } }
  return g;
};
P.door = (p, c) => {   // interior door in a wall: frame, 0.9 x 2.0 slab with a glass panel, knob; a door mat 0.9 x 0.6 on the +z (inside) side unless p.mat === false
  const g = new THREE.Group(), fr = M(0xe8e0d0, { roughness: 0.7 }), sl = M(p.color ?? 0x2f5a4a, { roughness: 0.6 });
  bx(0.08, 2.08, 0.16, fr, g, -0.49, 1.04, 0, 0.015); bx(0.08, 2.08, 0.16, fr, g, 0.49, 1.04, 0, 0.015); bx(1.06, 0.08, 0.16, fr, g, 0, 2.04, 0, 0.015);
  bx(0.9, 2.0, 0.05, sl, g, 0, 1.0, 0, 0.02).name = 'slab'; bx(0.5, 0.7, 0.06, new THREE.MeshStandardMaterial({ color: 0x9fc8e0, roughness: 0.1, emissive: 0xaad4ff, emissiveIntensity: 0.3 }), g, 0, 1.45, 0, 0.01);
  for (const z of [-0.05, 0.05]) mesh(new THREE.SphereGeometry(0.035, 10, 8), M(0xd9b44a, { metalness: 0.8, roughness: 0.3 }), g, 0.34, 1.0, z);
  if (p.mat !== false) bx(0.9, 0.02, 0.6, M(0x5a3a2a, { roughness: 1 }), g, 0, 0.01, 0.42, 0.005).name = 'mat';
  return g;
};
P.car = (p, c) => {   // parked car 4.5 x 1.8 x 1.45 along x (front = +x): lower body + set-back cabin, dark glass, 4 wheels in arches, lights, plates, bumpers, mirrors
  const g = new THREE.Group(), body = M(p.color ?? 0xc8322a, { roughness: 0.35, metalness: 0.3 }), dk = M(0x23252a, { roughness: 0.7 }), gl = M(0x1c2a3a, { roughness: 0.1, metalness: 0.3 });
  bx(4.3, 0.55, 1.76, body, g, 0, 0.625, 0, 0.08); bx(4.1, 0.12, 1.7, dk, g, 0, 0.36, 0, 0.03);                                   // lower body + dark sill
  bx(2.4, 0.55, 1.6, body, g, -0.25, 1.175, 0, 0.1);                                                                                  // cabin
  const ws = bx(0.06, 0.46, 1.44, gl, g, 0.97, 1.16, 0, 0.02); ws.rotation.z = 0.5; const rw = bx(0.06, 0.44, 1.4, gl, g, -1.47, 1.16, 0, 0.02); rw.rotation.z = -0.45;   // windshield, rear glass
  // driver door (front-left, -z side): a group hinged at its front edge (x 0.75); the front-left window and handle ride on it. Opens via tl.doors like a building door (applyDoors)
  const hinge = new THREE.Group(); hinge.position.set(0.75, 0, -0.9); g.add(hinge); bx(1.0, 0.5, 0.02, body, hinge, -0.5, 0.65, 0, 0.008).name = 'car_door';
  for (const z of [-0.805, 0.805]) { const dp = z < 0 ? hinge : g, ox = z < 0 ? -0.75 : 0, oz = z < 0 ? 0.9 : 0;   // parts on the door take the hinge-local frame
    bx(0.95, 0.36, 0.02, gl, dp, 0.28 + ox, 1.19, z + oz, 0.01); bx(0.85, 0.36, 0.02, gl, g, -0.78, 1.19, z, 0.01);   // side windows
    for (const x of [-0.25, 0.75]) bx(0.02, 0.5, 0.01, dk, g, x, 0.65, z * 1.1, 0.004); bx(0.14, 0.03, 0.02, M(0xc8ccd0, { metalness: 0.7, roughness: 0.3 }), dp, 0.55 + ox, 0.8, z * 1.1 + oz, 0.008);   // door lines + handles
    bx(0.12, 0.08, 0.08, body, g, 0.75, 0.98, z * 1.04, 0.02); }                                                                     // side mirrors
  for (const x of [-1.35, 1.35]) bx(0.9, 0.42, 1.8, dk, g, x, 0.53, 0, 0.12);                                                         // wheel arches
  for (const x of [-1.35, 1.35]) for (const z of [-0.775, 0.775]) { const w = cyl(0.325, 0.325, 0.22, M(0x1a1b1e, { roughness: 0.9 }), g, x, 0.325, z, 20); w.rotation.x = Math.PI / 2; w.name = 'wheel'; const h = cyl(0.15, 0.15, 0.23, M(0xb8bcc2, { metalness: 0.7, roughness: 0.3 }), g, x, 0.325, z, 12); h.rotation.x = Math.PI / 2; }
  for (const sx of [-1, 1]) { bx(0.14, 0.2, 1.78, dk, g, sx * 2.2, 0.42, 0, 0.05);                                                     // bumpers
    bx(0.02, 0.11, 0.52, M(0xf2f0e8, { roughness: 0.6 }), g, sx * 2.275, 0.47, 0, 0.005).name = 'plate';
    for (const z of [-0.62, 0.62]) bx(0.04, 0.12, 0.3, new THREE.MeshStandardMaterial({ color: sx > 0 ? 0xfff6d8 : 0xc0201a, emissive: sx > 0 ? 0xfff0c0 : 0xff2010, emissiveIntensity: sx > 0 ? 0.8 : 0.6, roughness: 0.3 }), g, sx * 2.16, 0.74, z, 0.015); }
  { const r = p.rotY || 0, k = Math.cos(r), sn = Math.sin(r), W = (lx, lz) => [p.at[0] + lx * k + lz * sn, p.at[1] - lx * sn + lz * k], id = p.id ? `${p.id}_door` : 'car_door', o = W(0.25, -0.92), st = W(0.25, -1.52), hd = W(0.2, -0.95);   // interaction point on the door's outside face (set coords)
    c.points[id] = { kind: 'car_door', door: o, stand: st, face: Math.atan2(o[0] - st[0], o[1] - st[1]), normal: [-sn, -k], w: 1.0, h: 1.4, knock: [o[0], 1.1, o[1]], handle: [hd[0], 0.8, hd[1]] }; c.doors[id] = { group: hinge }; }
  col(c, 'car', p, 2.27, 0.92, 1.45); return g;
};
export const CAR_DOOR = { to: (65 * Math.PI) / 180, dur: 0.4 };   // a car door swings ~65 deg in 0.4 s (a house door: 1.5 rad in 0.9 s)
P.traffic_light = (p, c) => {   // pole 3 m + signal head with red/amber/green discs; p.state picks the lit one (default red)
  const g = new THREE.Group(), pole = M(p.color ?? 0x3a3d42, { roughness: 0.5, metalness: 0.4 }), on = { red: 0, amber: 1, green: 2 }[p.state || 'red'];
  cyl(0.08, 0.07, 3.0, pole, g, 0, 1.5, 0, 10); cyl(0.18, 0.18, 0.08, pole, g, 0, 0.04, 0, 12); bx(0.34, 0.95, 0.3, M(0x23252a, { roughness: 0.6 }), g, 0, 3.4, 0, 0.05);
  const discs = [0xff2a1a, 0xffb020, 0x30d060].map((k, i) => { const d = cyl(0.1, 0.1, 0.04, new THREE.MeshStandardMaterial({ color: i === on ? k : 0x2a2a2a, emissive: k, emissiveIntensity: i === on ? 1.4 : 0, roughness: 0.3 }), g, 0, 3.7 - i * 0.3, 0.16, 14); d.rotation.x = Math.PI / 2; d.name = 'lamp_' + ['red', 'amber', 'green'][i]; return d; });
  if (p.states) (c.signals ||= []).push({ p, discs });   // p.states [{t, state}] (story seconds): applySignals(set, t) relights the head each frame
  col(c, 'traffic_light', p, 0.18, 0.18, 3.9); return g;
};

// Lit signal state at story time t: the last p.states entry with t <= now, else p.state (default red). Pure function of t.
export const signalState = (p, t) => (p.states || []).filter(e => e.t <= t).sort((a, b) => a.t - b.t).at(-1)?.state ?? p.state ?? 'red';
export function applySignals(set, t) { for (const { p, discs } of set.ctx.signals || []) { const on = ['red', 'amber', 'green'].indexOf(signalState(p, t)); discs.forEach((d, i) => { d.material.color.setHex(i === on ? d.material.emissive.getHex() : 0x2a2a2a); d.material.emissiveIntensity = i === on ? 1.4 : 0; }); } }


// ---------- a long row of flame lamps receding into haze (technique from the references: strong perspective lines, many small lights, fog layers)
// {kind:'lamprow', from:[x,z], to:[x,z], n:14, h:3.4, side:[-1,1] (both kerbs; offset metres each side of the line), flame:2.2 (size 0..3: night flames are capped at 3), haze:{color:0xffc89a, layers:6, max:0.5}, id:'row'}
// Posts are procedural (no per-post point light: three.js lights are expensive); the warm pool, the additive flame sprite and the haze planes carry the look. Flames flicker in applySignals(t).
let _flame; const flameTex = () => { if (_flame) return _flame; const cv = document.createElement('canvas'); cv.width = 64; cv.height = 128; const g = cv.getContext('2d'), r = g.createRadialGradient(32, 78, 2, 32, 78, 56); r.addColorStop(0, 'rgba(255,250,210,1)'); r.addColorStop(0.3, 'rgba(255,190,80,0.85)'); r.addColorStop(0.7, 'rgba(255,100,20,0.3)'); r.addColorStop(1, 'rgba(255,80,10,0)'); g.fillStyle = r; g.save(); g.translate(32, 78); g.scale(0.55, 1); g.translate(-32, -78); g.fillRect(0, 0, 64, 128); g.restore(); _flame = new THREE.CanvasTexture(cv); return _flame; };
let _haze; const hazeTex = () => { if (_haze) return _haze; const cv = document.createElement('canvas'); cv.width = 8; cv.height = 128; const g = cv.getContext('2d'), r = g.createLinearGradient(0, 0, 0, 128); r.addColorStop(0, 'rgba(255,255,255,0)'); r.addColorStop(0.55, 'rgba(255,255,255,0.85)'); r.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = r; g.fillRect(0, 0, 8, 128); _haze = new THREE.CanvasTexture(cv); return _haze; };
const nodeSafe = f => (typeof document === 'undefined' ? null : f());   // node-side critics build the set without a canvas
export const FLAME_MAX = 3;   // night flames above size 3 blow out the bloom and hide the post (Drive-skill lesson, measured in the v9 compare)
P.lamprow = (p, c) => {
  const g = new THREE.Group(); g.userData.absolute = true; c.flames ||= []; c.rowPools ||= [];
  const [x0, z0] = p.from, [x1, z1] = p.to, n = p.n || 14, h = p.h || 3.4, sides = p.side || [-1, 1], len = Math.hypot(x1 - x0, z1 - z0), dx = (x1 - x0) / len, dz = (z1 - z0) / len, nx = -dz, nz = dx, off = p.offset ?? 3.4;
  const size = Math.min(FLAME_MAX, p.flame ?? 2.2), id = p.id || 'row', metal = M(0x23262c), brass = M(0x8a6a3a);
  const flameMat = () => new THREE.SpriteMaterial({ map: nodeSafe(flameTex), transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, color: 0xffffff });
  let k = 0;
  for (let i = 0; i < n; i++) for (const sd of sides) {
    const f = n === 1 ? 0 : i / (n - 1), px = x0 + (x1 - x0) * f + nx * off * sd, pz = z0 + (z1 - z0) * f + nz * off * sd;
    cyl(0.07, 0.06, h, metal, g, px, h / 2, pz, 8); cyl(0.17, 0.17, 0.12, metal, g, px, 0.06, pz, 8);
    bx(0.42, 0.06, 0.42, metal, g, px, h + 0.05, pz); const bowl = cyl(0.26, 0.14, 0.22, brass, g, px, h + 0.17, pz, 10);   // a brazier bowl on the post
    const fl = new THREE.Sprite(flameMat()); const base = size * 0.28; fl.scale.set(base * 0.7, base, 1); fl.position.set(px, h + 0.3 + base * 0.42, pz); fl.userData = { base, seed: k * 1.7 + 0.3 }; g.add(fl); c.flames.push(fl);
    const ember = bx(0.3, 0.1, 0.3, new THREE.MeshStandardMaterial({ color: 0xff7a1a, emissive: 0xff6a00, emissiveIntensity: 2.2, roughness: 0.6 }), g, px, h + 0.3, pz); ember.castShadow = false; c.glow.push(ember);
    if (c.wet || p.pools !== false) { const pool = new THREE.Mesh(new THREE.PlaneGeometry(6, 6), new THREE.MeshBasicMaterial({ map: nodeSafe(poolTex), transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, opacity: 0.55 })); pool.rotation.x = -Math.PI / 2; pool.position.set(px - nx * sd * 1.6, 0.07, pz - nz * sd * 1.6); pool.renderOrder = 2; g.add(pool); c.rowPools.push(pool); }
    c.landmarks[id + k] = { group: g, height_m: h + 0.6, plinth_m: 0, topY: h + 0.6, at: [px, pz], hw: 1.2, noblock: true }; k++;
  }
  const hz = p.haze; if (hz) { const layers = hz.layers ?? 6, col = hz.color ?? 0xffc89a, width = p.span ?? 30;
    for (let j = 1; j <= layers; j++) { const f = j / layers, d = len * (0.15 + 0.85 * f) , cx = x0 + dx * d, cz = z0 + dz * d;
      const m = new THREE.Mesh(new THREE.PlaneGeometry(width, h * 2.4), new THREE.MeshBasicMaterial({ map: nodeSafe(hazeTex), color: col, transparent: true, opacity: (hz.max ?? 0.5) * f * f, depthWrite: false, fog: false }));
      m.position.set(cx, h * 0.9, cz); m.rotation.y = Math.atan2(dx, dz); m.renderOrder = 3; g.add(m); } }
  return g;
};
export function applyFlames(set, t) { for (const f of set.ctx.flames || []) { const s = f.userData.seed, k = 1 + 0.12 * Math.sin(t * 11 + s) + 0.07 * Math.sin(t * 17.3 + s * 2.1); f.scale.set(f.userData.base * 0.7 * (2 - k), f.userData.base * k, 1); f.material.opacity = 0.85 + 0.15 * Math.sin(t * 13 + s); } }

installEnvKit(P, { THREE, bx, cyl, mesh, M, textTexture });   // story-specific architecture: homes, bakery, alley, park path, doors

// ---------- the builder
export function buildSet(def, assets, { landmarks = {}, mood, glb = {} } = {}) {
  const root = new THREE.Group(), ctx = { assets, rand: rng(def.seed || 1), glow: [], lamps: [], pools: [], colliders: [], landmarks: {}, points: {}, doors: {}, glb, wet: !!def.wet };
  for (const piece of def.pieces) {
    const p = { ...piece }, ov = landmarks[p.id]; if (ov) Object.assign(p, ov);                 // landmark sizes come from the bible, never random
    if (!P[p.kind]) throw new Error(`unknown piece kind "${p.kind}"`);
    p.at = p.at || [0, 0]; const g = P[p.kind](p, ctx);
    if (!g.userData.absolute) { g.position.set(p.at[0], p.y || 0, p.at[1]); g.rotation.y = p.rotY || 0; }
    root.add(g);
  }
  const marks = { ...(def.marks || {}) }; for (const [pid, pt] of Object.entries(ctx.points)) marks[pid] = [pt.stand[0], pt.stand[1], pt.face];   // every door is a place a character can walk to
  const set = { def, root, ctx, colliders: ctx.colliders, points: ctx.points, doors: ctx.doors, marks, lanes: def.lanes || [], landmarks: ctx.landmarks, lights: {} };
  const moodName = mood || def.mood || 'day';
  return set;
}

// ---------- lighting + mood applied to a scene (call again to switch)
export function applyMood(scene, renderer, set, moodName, assets, sunBox = 14) {
  let m = MOODS[moodName]; if (!m) throw new Error(`unknown mood "${moodName}"`);
  if (m.inside && set.def.mood === 'interior') m = { ...m, ...m.inside };   // the same story mood, lit as a room
  const old = scene.userData.lights || {}; ['sun', 'hemi'].forEach(k => old[k] && scene.remove(old[k]));
  const sky = assets[m.sky]; if (!sky) throw new Error(`mood ${moodName} needs asset ${m.sky}`);
  const rot = (m.az) - hdriSunAzimuth(sky);
  scene.environment = sky; scene.environmentIntensity = m.env; scene.environmentRotation.y = -rot;
  if (m.hideBackground) { scene.background = new THREE.Color(m.bgColor ?? 0x2a1d14); } else { scene.background = sky; scene.backgroundRotation.y = -rot; scene.backgroundIntensity = m.bg ?? Math.min(1, m.env + 0.2); }
  if (scene.userData.dome) { scene.remove(scene.userData.dome); scene.userData.dome = null; }
  if (!m.hideBackground && !m.noDome) { const dome = makeSky(moodName, m); if (dome) { scene.background = null; scene.add(dome); scene.userData.dome = dome; } }   // procedural sky (sky.js): gradient, clouds, stars, sun or moon; the HDRI keeps lighting and reflecting
  scene.fog = m.fog ? new THREE.Fog(m.fog[0], m.fog[1], m.fog[2]) : null;
  renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.toneMappingExposure = m.exposure;
  const hemi = new THREE.HemisphereLight(m.hemi[0], m.hemi[1], m.hemi[2]); scene.add(hemi);
  const sun = new THREE.DirectionalLight(m.sun, m.sunI), az = m.az, el = (m.el * Math.PI) / 180;
  sun.userData.dir = new THREE.Vector3(Math.sin(az) * Math.cos(el), Math.sin(el), Math.cos(az) * Math.cos(el));
  sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048); sun.shadow.bias = -0.0004; sun.shadow.normalBias = 0.03; sun.shadow.camera.near = 1; sun.shadow.camera.far = 300; scene.add(sun); scene.add(sun.target);
  set.lights = scene.userData.lights = { sun, hemi, mood: m, set }; fitSun(scene, [set.root.position.x, 0, set.root.position.z], sunBox);
  for (const g of set.ctx.glow) g.material.emissiveIntensity = (g.material.emissive.getHex() === 0xaad4ff ? 0.6 : g.material.name === 'clock_glow' ? 0.55 : 1.6) * m.glow;   // a clock face is a lit dial, not a lamp: at 1.6 it clips to a white disc and the numerals vanish
  for (const L of set.ctx.lamps) L.intensity = 40 * m.lamps;
  for (const sp of set.ctx.spills || []) sp.material.opacity = 0.95 * sp.userData.spill * Math.min(1, 0.35 + m.glow);   // window light on the ground follows the window glow of the mood
  for (const L of set.ctx.winLights || []) L.intensity = m.window ?? 0;
  set.root.traverse(o => { if (o.isMesh && o.material.emissive && o.material.emissive.getHex() === 0xff6a00) o.material.emissiveIntensity = 1.2; });
  return m;
}
// Per-frame lamp state: lampLevel(i, t) in 0..1 comes from the timeline ("the streetlights go out one by one"). Emissive heads follow their light.
export function applyLamps(set, level) {
  const m = set.lights?.mood; if (!m) return;
  set.ctx.lamps.forEach((L, i) => { L.intensity = 40 * m.lamps * level(i); });
  for (const g of set.ctx.glow) if (g.userData.lamp !== undefined) { const lv = level(g.userData.lamp); g.material.emissiveIntensity = 1.6 * m.glow * lv;
    g.userData.baseColor ??= g.material.color.clone(); g.material.color.copy(DEAD_LAMP).lerp(g.userData.baseColor, Math.min(1, lv * 1.2)); }   // a dead lamp head is dark glass, not a pale box
  for (const pl of set.ctx.pools || []) pl.material.opacity = 0.55 * Math.min(1, m.lamps) * level(pl.userData.pool);   // light pools on wet ground follow their lamp
  const n = set.ctx.lamps.length, mean = n ? set.ctx.lamps.reduce((s, _, i) => s + level(i), 0) / n : 1, k = m.dim ?? 0;   // the world gets darker as its lamps die (moods that set `dim`)
  if (k && set.lights.hemi) { set.lights.hemi.intensity = m.hemi[2] * (1 - k * (1 - mean)); set.lights.sun.intensity = m.sunI * (1 - k * (1 - mean)); }
}
// Point the sun's shadow box at a world position with a radius (metres). Call per frame with the focus of the shot.
export function fitSun(scene, centre, radius) {
  const { sun } = scene.userData.lights, d = sun.userData.dir, c = new THREE.Vector3(...centre);
  sun.position.copy(c).addScaledVector(d, 120); sun.target.position.copy(c); sun.target.updateMatrixWorld();
  Object.assign(sun.shadow.camera, { left: -radius, right: radius, top: radius, bottom: -radius }); sun.shadow.camera.updateProjectionMatrix();
}

// Per-frame door state: angle(id) in radians (0 closed, positive swings the door into the building). Doors are hinged groups registered by the kit.
// doors swing OUTWARD (toward +z, the street side): rotation is negative about y
export function applyDoors(set, angle) { for (const [id, d] of Object.entries(set.doors || {})) d.group.rotation.y = -angle(id); }

// Per-frame material tint: every material called `mat` in the set (GLB materials keep their Sculta name) lerps its colour and emissive to the tint colour; the base is remembered once.
export function applyTints(set, tints) {
  if (!set._tintMats) { set._tintMats = {}; set.root.traverse(o => { if (o.isMesh && o.material?.name) (set._tintMats[o.material.name] ??= new Set()).add(o.material); }); }
  for (const [name, set_] of Object.entries(set._tintMats)) for (const m of set_) {
    m.userData.base ??= { c: m.color.clone(), e: m.emissive ? m.emissive.clone() : null, i: m.emissiveIntensity ?? 1 };
    const tn = tints[name], b = m.userData.base;
    if (!tn) { m.color.copy(b.c); if (m.emissive) { m.emissive.copy(b.e); m.emissiveIntensity = b.i; } continue; }
    const tc = new THREE.Color(...tn.color); m.color.copy(b.c).lerp(tc, tn.k); if (m.emissive) { m.emissive.copy(b.e).lerp(tc, tn.k); m.emissiveIntensity = b.i + (tn.i - b.i) * tn.k; }
  }
}
