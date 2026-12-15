// Environment construction kit: story-specific architecture with real, hinged doors and registered interaction points.
// installEnvKit(P, h) adds pieces to the world kit. A piece's local frame: +z faces the street, the door is on the +z wall.
//   c.points[id]  interaction point: {kind:'door', door:[x,z], stand:[x,z], face, normal, w, h, knock:[x,y,z], handle:[x,y,z]} in SET coordinates
//   c.doors[id]   {group}: a positive angle swings the door OUTWARD onto the porch (the wall is solid, so it cannot swing in) (set by the timeline: tl.doors)
//   c.landmarks   `${id}` (whole building) and `${id}_door` are framable subjects for the camera solver
export function installEnvKit(P, h) {
  const { THREE, bx, cyl, mesh, M, textTexture } = h, E = (c, e) => (e.isMesh && e.material.emissive ? c.glow.push(e) : 0);
  const emissive = (col, e = 1.6) => new THREE.MeshStandardMaterial({ color: col, emissive: col, emissiveIntensity: e, roughness: 0.4 });
  const warmGlass = () => new THREE.MeshStandardMaterial({ color: 0xffe2a8, roughness: 0.15, emissive: 0xffc870, emissiveIntensity: 0 });   // intensity comes from the mood (glow)

  // world-space helper for a piece at p.at rotated by p.rotY
  const frame = p => { const r = p.rotY || 0, s = Math.sin(r), k = Math.cos(r); return { W: (lx, lz) => [p.at[0] + lx * k + lz * s, p.at[1] - lx * s + lz * k], dir: (lx, lz) => [lx * k + lz * s, -lx * s + lz * k], r }; };

  // a hinged door in a frame on the +z wall at local x = cx. Opens inward. Registers the point, the hinge and a landmark.
  function door(g, c, p, { id, cx = 0, wallZ, dw = 1.3, dh = 2.3, color = 0x7a4a2a, glass = false, knobCol = 0xd9b44a, number }) {
    const f = frame(p), fc = 0xf4efe6, t = 0.2;
    bx(dw + 2 * t, t, 0.34, M(fc), g, cx, dh + t / 2, wallZ + 0.04); bx(t, dh, 0.34, M(fc), g, cx - dw / 2 - t / 2, dh / 2, wallZ + 0.04); bx(t, dh, 0.34, M(fc), g, cx + dw / 2 + t / 2, dh / 2, wallZ + 0.04);   // frame
    bx(dw + 0.3, 0.05, 0.26, M(0x6e665c), g, cx, 0.03, wallZ + 0.1);                                                      // threshold
    bx(dw, dh - 0.04, 0.02, emissive(p.hall ?? 0xffd9a0, p.hallI ?? 1.1), g, cx, dh / 2, wallZ + 0.012);                                     // the lit hall behind the door: a bright doorway that shows when the door swings open
    const hinge = new THREE.Group(); hinge.position.set(cx - dw / 2, 0, wallZ + 0.02); g.add(hinge);
    const slab = bx(dw, dh - 0.04, 0.1, M(color), hinge, dw / 2, dh / 2, 0); slab.castShadow = true;
    for (const [py, ph] of [[dh * 0.28, dh * 0.3], [dh * 0.72, dh * 0.3]]) bx(dw * 0.62, ph, 0.04, M(new THREE.Color(color).multiplyScalar(0.8).getHex()), hinge, dw / 2, py, 0.06);   // raised panels
    if (glass) { const gl = bx(dw * 0.6, dh * 0.38, 0.05, warmGlass(), hinge, dw / 2, dh * 0.72, 0.075); E(c, gl); }
    const knob = cyl(0.07, 0.07, 0.14, M(knobCol), hinge, dw - 0.2, dh * 0.46, 0.12, 12); knob.rotation.x = Math.PI / 2; bx(0.06, 0.2, 0.03, M(knobCol), hinge, dw - 0.2, dh * 0.46, 0.06);
    if (number) { const tx = textTexture(String(number), { w: 128, h: 128, bg: '#1d2a3a', fg: '#f3e6b0', font: 'bold 80px Arial' }); bx(0.3, 0.3, 0.04, new THREE.MeshStandardMaterial({ map: tx, color: 0xffffff }), g, cx + dw / 2 + t + 0.45, dh * 0.78, wallZ + 0.22); }
    const o = f.W(cx, wallZ + 0.07), n = f.dir(0, 1), st = f.W(cx, wallZ + 0.07 + 0.6), kn = f.W(cx + dw * 0.12, wallZ + 0.1), hd = f.W(cx + dw / 2 - 0.2, wallZ + 0.16);
    c.points[id] = { kind: 'door', door: o, stand: st, face: Math.atan2(o[0] - st[0], o[1] - st[1]), normal: n, w: dw, h: dh, knock: [kn[0], 1.45, kn[1]], handle: [hd[0], dh * 0.46, hd[1]] };
    c.doors[id] = { group: hinge }; c.landmarks[id] = { group: g, height_m: dh + 0.3, plinth_m: 0, topY: dh + 0.3, at: o, hw: 1.6, facing: n, noblock: true };
    return hinge;
  }

  // ---------------- residential house: porch, windows, door, chimney, front walk, picket fence, mailbox
  P.home = (p, c) => {
    const { w = 8, d = 7, h = 4.2, wall = 0xf2e0c0, roof = 0xb5483a, doorCol = 0x2f6a8f, id = 'home' } = p, g = new THREE.Group(), rh = p.roofH || 2.4;
    c.points ||= {}; c.doors ||= {};
    bx(w, h, d, M(wall), g, 0, h / 2 + 0.2, 0); bx(w + 0.12, 0.5, d + 0.12, M(0x8a7a66), g, 0, 0.25, 0);                      // walls + stone base
    for (const sx of [-1, 1]) bx(0.25, h, 0.25, M(0xfaf6ee), g, sx * (w / 2), h / 2 + 0.2, d / 2);                               // corner trim
    const sh = new THREE.Shape([new THREE.Vector2(-w / 2 - 0.5, 0), new THREE.Vector2(w / 2 + 0.5, 0), new THREE.Vector2(0, rh)]);
    const rg = new THREE.ExtrudeGeometry(sh, { depth: d + 1.0, bevelEnabled: false }); rg.translate(0, 0, -(d + 1.0) / 2); mesh(rg, M(roof), g, 0, h + 0.2, 0);
    bx(w + 1.1, 0.16, 0.2, M(0xf6f1e6), g, 0, h + 0.28, d / 2 + 0.5);                                                          // fascia
    bx(0.9, 2.6, 0.9, M(0x8f4f3a), g, w * 0.27, h + 1.5, -d * 0.15);                                                              // chimney
    // porch: thin deck (characters stand at ground level), roof on two posts, welcome mat
    const px = p.doorX ?? 0, pw = 3.4, pd = 1.7;
    bx(pw, 0.06, pd, M(0xb9a88a), g, px, 0.03, d / 2 + pd / 2); bx(1.0, 0.02, 0.6, M(0x8c3b3b), g, px, 0.07, d / 2 + 0.75);
    for (const sx of [-1, 1]) bx(0.16, 2.9, 0.16, M(0xfaf6ee), g, px + sx * (pw / 2 - 0.1), 1.5, d / 2 + pd - 0.12);
    bx(pw + 0.4, 0.14, pd + 0.2, M(roof), g, px, 3.05, d / 2 + pd / 2);
    door(g, c, p, { id: id + '_door', cx: px, wallZ: d / 2, color: doorCol, number: p.number ?? (10 + Math.round(p.at[0]) % 90) });
    const lampH = bx(0.28, 0.4, 0.28, emissive(0xffe6a8, 1.4), g, px + 1.05, 2.5, d / 2 + 0.2); E(c, lampH);                      // porch lamp
    for (const sx of [-1, 1]) {                                                                                                   // two front windows with frames, mullions, sills, curtains
      const wx = px + sx * (pw / 2 + 1.9); if (Math.abs(wx) > w / 2 - 0.9) continue;
      bx(1.6, 1.7, 0.14, M(0xfaf6ee), g, wx, h * 0.6, d / 2 + 0.02); const gl = bx(1.3, 1.4, 0.1, warmGlass(), g, wx, h * 0.6, d / 2 + 0.06); E(c, gl);
      bx(0.06, 1.4, 0.05, M(0xfaf6ee), g, wx, h * 0.6, d / 2 + 0.12); bx(1.3, 0.06, 0.05, M(0xfaf6ee), g, wx, h * 0.6, d / 2 + 0.12); bx(1.9, 0.12, 0.3, M(0x8a7a66), g, wx, h * 0.6 - 0.9, d / 2 + 0.15);
      bx(0.34, 1.1, 0.05, M(0xb5483a), g, wx - 0.45, h * 0.6, d / 2 + 0.14); bx(0.34, 1.1, 0.05, M(0xb5483a), g, wx + 0.45, h * 0.6, d / 2 + 0.14);
    }
    for (const wx of [-w * 0.25, w * 0.25]) { bx(1.3, 1.1, 0.14, M(0xfaf6ee), g, wx, h + 0.2 + rh * 0.28, d / 2 + 0.3).visible = false; }   // (reserved: attic windows)
    const walk = p.walk ?? 4.0; bx(1.5, 0.04, walk, M(0xc9c4b8), g, px, 0.02, d / 2 + pd + walk / 2 - 0.05);                      // front walk to the sidewalk
    for (const sx of [-1, 1]) for (let i = 0; i < 9; i++) { const fx = px + sx * (1.1 + i * 0.5); if (Math.abs(fx) > w / 2 + 1.5) break; bx(0.14, 0.7, 0.05, M(0xffffff), g, fx, 0.4, d / 2 + pd + walk * 0.7); }   // picket fence (low)
    bx(0.08, 1.0, 0.08, M(0x5a4a3a), g, px + 1.3, 0.5, d / 2 + pd + walk - 0.6); bx(0.4, 0.28, 0.25, M(0x3a5a8a), g, px + 1.3, 1.15, d / 2 + pd + walk - 0.6);   // mailbox
    c.landmarks[id] = { group: g, height_m: h + rh, plinth_m: 0, topY: h + rh, at: p.at, hw: w / 2 + 1, facing: frame(p).dir(0, 1), noblock: true };
    c.colliders.push({ id, x0: p.at[0] - w / 2, z0: p.at[1] - d / 2, x1: p.at[0] + w / 2, z1: p.at[1] + d / 2, h: h + rh }); return g;
  };

  // ---------------- bakery: brick base, display window with bread, awning, hinged glass door, sign. Side alley is its own piece.
  // A free-standing hinged door for a GLB building (the chapel): {kind:'gate', id:'chapel', at:[x,z], rotY, dw, dh, color, lit}. Registers `${id}_door` (a door the timeline can open and a framable landmark).
  // Put it flush with the GLB's door opening; a bright hall sits behind it, so a character or glow shows in the doorway when it opens.
  P.gate = (p, c) => {
    const { id = 'gate', dw = 1.7, dh = 2.3 } = p, g = new THREE.Group(); c.points ||= {}; c.doors ||= {};
    bx(dw + 0.2, dh, 0.1, new THREE.MeshStandardMaterial({ color: 0x0a0806, roughness: 1 }), g, 0, dh / 2, -0.04);   // the dark hall behind the door
    if (p.lit) bx(dw - 0.1, dh - 0.1, 0.02, emissive(p.lit, p.litI ?? 1.4), g, 0, dh / 2, -0.02);
    door(g, c, { ...p, hall: p.hall ?? 0xff9a3c, hallI: p.hallI ?? 0.55 }, { id: id + '_door', cx: 0, wallZ: 0, dw, dh, color: p.color ?? 0x4a1c16 });
    return g;
  };
  P.bakery = (p, c) => {
    const { w = 9, d = 8, h = 4.6, id = 'bakery' } = p, g = new THREE.Group(); c.points ||= {}; c.doors ||= {};
    bx(w, h, d, M(p.wall ?? 0xf6d9a8), g, 0, h / 2, 0); bx(w + 0.1, 1.0, d + 0.1, M(0xa5533a), g, 0, 0.5, 0); bx(w + 0.6, 0.5, d + 0.6, M(0x7a4a2a), g, 0, h + 0.25, 0);
    bx(w + 0.5, 0.7, 0.5, M(0x7a4a2a), g, 0, h + 0.75, d / 2 + 0.1);                                                              // parapet
    const dx = w * 0.3, wx = -w * 0.2;
    const sg = textTexture('BAKERY', { w: 512, h: 128, bg: '#5a2f1c', fg: '#ffe9b0', font: 'bold 78px Arial' }); bx(w * 0.6, 0.95, 0.2, new THREE.MeshStandardMaterial({ map: sg, color: 0xffffff }), g, 0, h - 0.7, d / 2 + 0.2);
    bx(w * 0.46 + 0.3, 2.1, 0.16, M(0xfaf6ee), g, wx, 1.95, d / 2 + 0.03); const gl = bx(w * 0.46, 1.8, 0.1, warmGlass(), g, wx, 1.95, d / 2 + 0.07); E(c, gl);          // display window
    bx(w * 0.46, 0.08, 0.7, M(0x8a5a3a), g, wx, 1.2, d / 2 - 0.3);
    for (let i = 0; i < 6; i++) { const b = bx(0.55, 0.3, 0.3, M([0xd9a05b, 0xc27a3a, 0xe8c27a][i % 3]), g, wx - 1.35 + i * 0.55, 1.4, d / 2 - 0.3); b.rotation.y = 0.2 * (i % 2 ? 1 : -1); }   // loaves in the window
    for (let i = 0; i < 4; i++) { const f = cyl(0.07, 0.07, 1.0, M(0xcf9a55), g, wx - 0.9 + i * 0.6, 2.0, d / 2 - 0.35, 8); f.rotation.z = 0.25; }                                 // baguettes
    for (let i = 0; i < 9; i++) { const a = bx(w * 0.62 / 9, 0.1, 1.9, M(i % 2 ? 0xffffff : 0xc23a3a), g, -w * 0.31 + w * 0.62 / 18 + (i * w * 0.62) / 9 - 0.2, 3.1, d / 2 + 1.0); a.rotation.x = 0.3; }   // striped awning
    door(g, c, p, { id: id + '_door', cx: dx, wallZ: d / 2, color: 0x6b3a22, glass: true, number: p.number });
    bx(0.7, 1.0, 0.08, M(0x24292e), g, dx + 1.6, 0.6, d / 2 + 0.5).rotation.y = 0.35;                                           // chalkboard sandwich sign
    for (const sx of [-1, 1]) bx(0.8, 0.5, 0.35, M(0x6b3a22), g, wx + sx * 1.2, 0.95, d / 2 + 0.3);                                // flower boxes
    c.landmarks[id] = { group: g, height_m: h + 1, plinth_m: 0, topY: h + 1, at: p.at, hw: w / 2 + 1, facing: frame(p).dir(0, 1), noblock: true };
    c.colliders.push({ id, x0: p.at[0] - w / 2, z0: p.at[1] - d / 2, x1: p.at[0] + w / 2, z1: p.at[1] + d / 2 + (p.awning ?? 0.4), h }); return g;
  };

  // ---------------- alley between two buildings: far wall, back door, crates, bins, barrels, sacks. Cover colliders: `${id}_crates`, `${id}_bins`.
  P.alley = (p, c) => {
    const { w = 3.2, d = 7, id = 'alley' } = p, g = new THREE.Group();
    bx(w + 0.4, 0.04, d, M(0x3a3a3f), g, 0, 0.02, 0); bx(w, 5, 0.4, M(0x8b4a36), g, 0, 2.5, -d / 2);                                  // dark paving + brick end wall
    bx(1.1, 2.1, 0.1, M(0x3a3a44), g, -w * 0.2, 1.05, -d / 2 + 0.25);                                                              // back door (closed)
    const lamp = bx(0.25, 0.3, 0.25, emissive(0xffd890, 1.2), g, -w * 0.2, 2.5, -d / 2 + 0.3); E(c, lamp);
    const cz = -d / 2 + (p.crateDepth ?? 1.5), cs = 0.74;
    // one low row: the drawn crates and the cover collider are the same height, so the camera's sight-line test matches what is on screen
    for (const x of [-0.76, 0, 0.76]) bx(cs, cs, cs, new THREE.MeshStandardMaterial({ color: 0xe2b57a, emissive: 0x6a4420, emissiveIntensity: 0.9, roughness: 0.8 }), g, x, cs / 2, cz);
    c.colliders.push({ id: id + '_crates', x0: p.at[0] - 1.13, z0: p.at[1] + cz - 0.37, x1: p.at[0] + 1.13, z1: p.at[1] + cz + 0.37, h: cs });
    for (const bxp of [0.95]) { const bn = cyl(0.38, 0.34, 0.95, M(0x4a5a52), g, bxp, 0.48, -d / 2 + 0.7, 14); cyl(0.4, 0.4, 0.08, M(0x3a463f), g, bxp, 1.0, -d / 2 + 0.7, 14); }
    for (const [x, z] of [[-1.2, -d / 2 + 0.6], [-1.2, -d / 2 + 1.3]]) cyl(0.34, 0.34, 0.9, M(0x7a4a2a), g, x, 0.45, z, 14);
    bx(0.7, 0.35, 0.5, M(0xcdb68a), g, 0.4, 0.18, -d / 2 + 0.5);                                                                  // flour sack
    c.colliders.push({ id: id + '_bins', x0: p.at[0] - 1.6, z0: p.at[1] - d / 2 + 0.2, x1: p.at[0] + 1.4, z1: p.at[1] - d / 2 + 1.7, h: 1 });
    c.landmarks[id] = { group: g, height_m: 3, plinth_m: 0, topY: 3, at: [p.at[0], p.at[1] + 1], hw: w / 2 + 0.5, noblock: true };
    return g;
  };

  // ---------------- a plain side wall (the neighbour's blank wall along an alley, a garden wall)
  P.wall = (p, c) => { const { len = 7, hgt = 4.6, th = 0.4 } = p, g = new THREE.Group(); bx(th, hgt, len, M(p.color ?? 0xcfc3ad), g, 0, hgt / 2, 0); c.colliders.push({ id: p.id || 'wall', x0: p.at[0] - th / 2, z0: p.at[1] - len / 2, x1: p.at[0] + th / 2, z1: p.at[1] + len / 2, h: hgt }); return g; };

  // ---------------- park path: a polyline ribbon with an edge, p.pts = [[x,z],...]
  P.parkpath = (p, c) => {
    const { pts, width = 2.4 } = p, g = new THREE.Group(); g.userData.absolute = true;
    for (let i = 0; i + 1 < pts.length; i++) {
      const [x0, z0] = pts[i], [x1, z1] = pts[i + 1], len = Math.hypot(x1 - x0, z1 - z0), ang = Math.atan2(x1 - x0, z1 - z0), cx = (x0 + x1) / 2, cz = (z0 + z1) / 2;
      const seg = bx(width, 0.05, len + 0.5, M(0xd9cfb5), g, cx, 0.045, cz); seg.rotation.y = ang; const ed = bx(width + 0.5, 0.04, len + 0.5, M(0x8f8a78), g, cx, 0.035, cz); ed.rotation.y = ang;
    }
    return g;
  };
  P.pond = (p, c) => { const { r = 5 } = p, g = new THREE.Group(); cyl(r + 0.4, r + 0.5, 0.18, M(0x8a8a82), g, 0, 0.09, 0, 28); const wtr = cyl(r, r, 0.2, new THREE.MeshStandardMaterial({ color: 0x4a8fc0, roughness: 0.1, metalness: 0.2, emissive: 0x143a5a, emissiveIntensity: 0.4 }), g, 0, 0.1, 0, 28); for (let i = 0; i < 9; i++) { const a = i * 0.7, rk = bx(0.5, 0.35, 0.45, M(0x77777a), g, Math.cos(a) * (r + 0.7), 0.2, Math.sin(a) * (r + 0.7)); rk.rotation.y = a; }
    c.colliders.push({ id: p.id || 'pond', x0: p.at[0] - r, z0: p.at[1] - r, x1: p.at[0] + r, z1: p.at[1] + r, h: 0.3 }); return g; };
  P.picnic = (p, c) => { const g = new THREE.Group(); bx(2.0, 0.1, 0.9, M(0x8a5a3a), g, 0, 0.78, 0); for (const z of [-0.8, 0.8]) bx(2.0, 0.08, 0.3, M(0x8a5a3a), g, 0, 0.45, z); for (const x of [-0.8, 0.8]) bx(0.1, 0.78, 1.8, M(0x6b4a30), g, x, 0.4, 0); c.colliders.push({ id: p.id || 'picnic', x0: p.at[0] - 1, z0: p.at[1] - 0.95, x1: p.at[0] + 1, z1: p.at[1] + 0.95, h: 0.9 }); return g; };
  P.bin = (p, c) => { const g = new THREE.Group(); cyl(0.32, 0.28, 0.85, M(0x3a6a4a), g, 0, 0.43, 0, 12); cyl(0.34, 0.34, 0.06, M(0x2a4a3a), g, 0, 0.88, 0, 12); return g; };
  P.parksign = (p, c) => { const g = new THREE.Group(), t = textTexture(p.text || 'PARK', { w: 256, h: 128, bg: '#2f5a3a', fg: '#ffffff', font: 'bold 70px Arial' }); bx(0.1, 2.2, 0.1, M(0x5a4a3a), g, 0, 1.1, 0); bx(1.8, 0.9, 0.1, new THREE.MeshStandardMaterial({ map: t, color: 0xffffff }), g, 0, 2.1, 0.08); return g; };
  P.hedge = (p, c) => { const { len = 4 } = p, g = new THREE.Group(); bx(len, 0.9, 0.7, M(0x2f6a30), g, 0, 0.45, 0); c.colliders.push({ id: p.id || 'hedge', x0: p.at[0] - len / 2, z0: p.at[1] - 0.35, x1: p.at[0] + len / 2, z1: p.at[1] + 0.35, h: 0.9 }); return g; };
}
