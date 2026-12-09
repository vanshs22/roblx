// Hand-held and lying-around props: lunchbox, bag, box, cookie, letter, key, phone, balloon, book, cup, flashlight, bus, umbrella, umbrella_open, bell.
// Every maker is (THREE, size_m) => Group, centred on its own middle, longest side = size_m, bright enough to read at phone size.
// `color` ('#f2c230') in the story's props recolours umbrella, umbrella_open and balloon.
// umbrella, umbrella_open: use size_m 0.9 to 1.0 (a real umbrella); the origin is the handle.
// To lay one on the floor give it y = about size_m * 0.35 (lunchbox 0.4 -> y 0.14). A bus of size_m 6 rests at y 1.0.
const std = (T, color, o = {}) => new T.MeshStandardMaterial({ color, roughness: 0.6, ...o });
const part = (T, g, geo, mat, x = 0, y = 0, z = 0) => { const m = new T.Mesh(geo, mat); m.position.set(x, y, z); m.castShadow = true; g.add(m); return m; };
const box = (T, g, w, h, d, c, x, y, z, o) => part(T, g, new T.BoxGeometry(w, h, d), std(T, c, o), x, y, z);
const cyl = (T, g, r0, r1, h, c, x, y, z, o, seg = 16) => part(T, g, new T.CylinderGeometry(r0, r1, h, seg), std(T, c, o), x, y, z);
const glow = (c, k = 0.5) => ({ emissive: c, emissiveIntensity: k });

export const HAND_PROPS = {
  lunchbox(T, s) { const g = new T.Group(); box(T, g, s, s * 0.7, s * 0.42, 0xd8392f, 0, 0, 0, glow(0x5a0f0a, 0.5)); box(T, g, s * 1.01, s * 0.06, s * 0.43, 0xf2f2ee, 0, s * 0.05, 0); box(T, g, s * 0.16, s * 0.12, s * 0.05, 0xf2c230, 0, s * 0.18, s * 0.22);
    const h = part(T, g, new T.TorusGeometry(s * 0.2, s * 0.03, 6, 16, Math.PI), std(T, 0x2a2f36), 0, s * 0.35, 0); return g; },
  bag(T, s) { const g = new T.Group(); box(T, g, s * 0.6, s, s * 0.4, 0xc99a5b, 0, 0, 0, glow(0x3a2410, 0.5)); box(T, g, s * 0.62, s * 0.16, s * 0.42, 0xa97b42, 0, s * 0.46, 0); box(T, g, s * 0.2, s * 0.2, s * 0.02, 0xd8392f, 0, -0.05 * s, s * 0.21); return g; },
  box(T, s) { const g = new T.Group(); box(T, g, s, s * 0.8, s * 0.8, 0xc08a4c, 0, 0, 0, glow(0x3a2410, 0.45)); box(T, g, s * 0.16, s * 0.81, s * 0.82, 0xe8d9b0, 0, 0, 0); box(T, g, s * 1.02, s * 0.05, s * 0.82, 0xa97b42, 0, s * 0.4, 0); return g; },
  cookie(T, s) { const g = new T.Group(); const c = cyl(T, g, s / 2, s / 2, s * 0.18, 0xd9a35a, 0, 0, 0, glow(0x4a2a08, 0.5), 20); c.rotation.x = Math.PI / 2;
    for (const [x, y] of [[-0.2, 0.1], [0.12, 0.18], [0.18, -0.12], [-0.08, -0.2], [0.0, 0.0]]) box(T, g, s * 0.09, s * 0.09, s * 0.2, 0x4a2a14, x * s, y * s, 0); return g; },
  letter(T, s) { const g = new T.Group(); box(T, g, s * 1.04, s * 0.69, s * 0.025, 0x2f5fb3, 0, 0, 0, glow(0x0a1a3a, 0.4)); box(T, g, s, s * 0.65, s * 0.04, 0xfff3c4, 0, 0, 0, glow(0x6a5a30, 0.5)); const f = box(T, g, s * 0.7, s * 0.02, s * 0.034, 0xd9cfae, 0, 0.1 * s, 0); f.rotation.z = 0.5; const f2 = f.clone(); f2.rotation.z = -0.5; g.add(f2); box(T, g, s * 0.14, s * 0.14, s * 0.04, 0xd8392f, 0, 0.02 * s, 0); return g; },
  key(T, s) { const g = new T.Group(), gold = std(T, 0xf2c230, { metalness: 0.7, roughness: 0.3, emissive: 0x553300, emissiveIntensity: 0.4 }); part(T, g, new T.TorusGeometry(s * 0.2, s * 0.06, 8, 16), gold, -s * 0.3, 0, 0); box(T, g, s * 0.6, s * 0.09, s * 0.07, 0xf2c230, s * 0.1, 0, 0, glow(0x553300, 0.4)); box(T, g, s * 0.09, s * 0.2, s * 0.07, 0xf2c230, s * 0.3, -s * 0.1, 0, glow(0x553300, 0.4)); box(T, g, s * 0.09, s * 0.14, s * 0.07, 0xf2c230, s * 0.18, -s * 0.07, 0, glow(0x553300, 0.4)); return g; },
  phone(T, s) { const g = new T.Group(); box(T, g, s * 0.5, s, s * 0.06, 0x16181d, 0, 0, 0); box(T, g, s * 0.44, s * 0.9, s * 0.07, 0x6ec6ff, 0, 0, 0, glow(0x6ec6ff, 1.6)); return g; },
  balloon(T, s, col) { const g = new T.Group(); const b = part(T, g, new T.SphereGeometry(s * 0.38, 18, 14), std(T, col ?? 0xe8413c, { roughness: 0.25, emissive: 0x2a0a08, emissiveIntensity: 0.4 }), 0, s * 0.2, 0); b.scale.y = 1.2; box(T, g, s * 0.02, s * 0.5, s * 0.02, 0xf2f2ee, 0, -s * 0.38, 0); part(T, g, new T.ConeGeometry(s * 0.05, s * 0.07, 6), std(T, 0xe8413c), 0, -s * 0.1, 0).rotation.x = Math.PI; return g; },
  book(T, s) { const g = new T.Group(); box(T, g, s * 0.75, s, s * 0.14, 0x2f5fb3, 0, 0, 0, glow(0x0a1a3a, 0.4)); box(T, g, s * 0.7, s * 0.95, s * 0.1, 0xf6efd9, s * 0.02, 0, 0.0); box(T, g, s * 0.3, s * 0.1, s * 0.145, 0xf2c230, 0, s * 0.25, 0); return g; },
  cup(T, s) { const g = new T.Group(); cyl(T, g, s * 0.34, s * 0.25, s, 0xf4f4f0, 0, 0, 0, glow(0x555555, 0.3)); cyl(T, g, s * 0.3, s * 0.28, s * 0.3, 0xc2552d, 0, -s * 0.02, 0, null); cyl(T, g, s * 0.36, s * 0.36, s * 0.06, 0x3a2a22, 0, s * 0.5, 0); return g; },
  flashlight(T, s) { const g = new T.Group(); const b = cyl(T, g, s * 0.11, s * 0.11, s * 0.7, 0xf2c230, 0, 0, 0, glow(0x553300, 0.3), 12); b.rotation.z = Math.PI / 2; const hd = cyl(T, g, s * 0.18, s * 0.11, s * 0.25, 0x2a2f36, s * 0.43, 0, 0, null, 12); hd.rotation.z = Math.PI / 2; const l = cyl(T, g, s * 0.16, s * 0.16, s * 0.02, 0xfff6c0, s * 0.56, 0, 0, glow(0xfff1a0, 2.5), 12); l.rotation.z = Math.PI / 2; return g; },
  umbrella(T, s, col) {   // closed, held upright: handle at the bottom, size_m = length
    const g = new T.Group(); cyl(T, g, s * 0.012, s * 0.012, s * 0.8, 0x2a2f36, 0, 0, 0, null, 8); const h = part(T, g, new T.TorusGeometry(s * 0.06, s * 0.014, 6, 12, Math.PI), std(T, 0x6b3f22), s * 0.06, -s * 0.4, 0); h.rotation.z = Math.PI;
    cyl(T, g, s * 0.07, s * 0.012, s * 0.55, col ?? 0xe8413c, 0, s * 0.22, 0, glow(0x5a0f0a, 0.5), 12); cyl(T, g, s * 0.075, s * 0.075, s * 0.03, 0x2a2f36, 0, s * 0.0, 0, null, 12); part(T, g, new T.SphereGeometry(s * 0.02, 8, 6), std(T, 0xf2c230), 0, s * 0.5, 0); g.position.y = s * 0.4; const w = new T.Group(); w.add(g); return w; },   // origin = the handle, so a hand grips it
  umbrella_open(T, s, col) {   // open and held above a head, size_m = canopy width; pole below it
    const g = new T.Group(), c = part(T, g, new T.SphereGeometry(s * 0.5, 24, 10, 0, Math.PI * 2, 0, Math.PI / 2), std(T, col ?? 0xe8413c, { side: T.DoubleSide, emissive: 0x2a0a08, emissiveIntensity: 0.35 }), 0, s * 0.1, 0); c.scale.y = 0.5;
    for (let i = 0; i < 8; i++) { const a = (i / 8) * Math.PI * 2, r = box(T, g, s * 0.5, s * 0.008, s * 0.012, 0x2a2f36, Math.cos(a) * s * 0.25, s * 0.1 + s * 0.12, Math.sin(a) * s * 0.25); r.rotation.y = -a; r.rotation.z = a >= 0 ? 0 : 0; }
    cyl(T, g, s * 0.012, s * 0.012, s * 0.9, 0x2a2f36, 0, -s * 0.3, 0, null, 8); const h = part(T, g, new T.TorusGeometry(s * 0.05, s * 0.012, 6, 12, Math.PI), std(T, 0x6b3f22), s * 0.05, -s * 0.75, 0); h.rotation.z = Math.PI; g.position.y = s * 0.75; const w = new T.Group(); w.add(g); return w; },   // origin = the handle
  bell(T, s) {   // a brass hand bell, mouth down, wooden handle on top
    const g = new T.Group(), brass = std(T, 0xe0b030, { metalness: 0.7, roughness: 0.3, emissive: 0x553300, emissiveIntensity: 0.35 });
    part(T, g, new T.CylinderGeometry(s * 0.12, s * 0.42, s * 0.62, 20, 1, true), Object.assign(brass.clone(), { side: T.DoubleSide }), 0, -s * 0.05, 0); part(T, g, new T.TorusGeometry(s * 0.42, s * 0.03, 6, 20), brass, 0, -s * 0.36, 0).rotation.x = Math.PI / 2;
    part(T, g, new T.SphereGeometry(s * 0.1, 10, 8), std(T, 0x3a2a22), 0, -s * 0.34, 0); cyl(T, g, s * 0.05, s * 0.06, s * 0.3, 0x6b3f22, 0, s * 0.42, 0, null, 8); return g; },
  bus(T, s) {   // size_m = length. Front faces +z (so a path heading +z drives it forward). Origin at the middle of the body; wheels bottom at -0.35 * s * 0.38
    const g = new T.Group(), w = s * 0.38, h = s * 0.36; box(T, g, w, h, s, 0xf2b01e, 0, 0, 0, glow(0x4a3000, 0.5)); box(T, g, w * 1.01, h * 0.1, s * 1.01, 0x2a2f36, 0, -h * 0.28, 0);
    box(T, g, w * 1.01, h * 0.28, s * 0.86, 0x35506e, 0, h * 0.18, -s * 0.02, glow(0x9ad4ff, 0.8)); box(T, g, w * 0.98, h * 0.08, s * 0.98, 0xf4f4f0, 0, h * 0.5, 0);
    box(T, g, w * 0.8, h * 0.3, s * 0.02, 0x35506e, 0, h * 0.14, s * 0.505, glow(0x9ad4ff, 0.8)); box(T, g, w * 0.14, h * 0.1, s * 0.02, 0xfff6c0, -w * 0.32, -h * 0.3, s * 0.505, glow(0xfff1a0, 2)); box(T, g, w * 0.14, h * 0.1, s * 0.02, 0xfff6c0, w * 0.32, -h * 0.3, s * 0.505, glow(0xfff1a0, 2));
    for (const x of [-1, 1]) for (const z of [-0.3, 0.3]) { const wl = cyl(T, g, h * 0.22, h * 0.22, w * 0.14, 0x1a1a1e, x * w * 0.5, -h * 0.4, z * s, null, 14); wl.rotation.z = Math.PI / 2; }
    return g; },
};
export const makeHandProp = (T, kind, s) => HAND_PROPS[kind](T, s);
