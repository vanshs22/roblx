// Props kit: school, court, clock tower, playground, bus stop, living room and classroom furniture. Same conventions as world.js pieces:
// each piece is (p, ctx) => Group at p.at ([x,z]) rotated p.rotY, +z faces the street / the camera side. Solid things push a collider (id, box, h).
// Sizes are metres for a world where a child is 1.1 to 1.5 m tall. Emissive parts go to ctx.glow so the mood decides how lit they are.
export function installPropsKit(P, h) {
  const { THREE, bx, cyl, mesh, M, textTexture } = h;
  const col = (c, p, id, w, d, hh) => c.colliders.push({ id, x0: p.at[0] - w / 2, z0: p.at[1] - d / 2, x1: p.at[0] + w / 2, z1: p.at[1] + d / 2, h: hh });
  const glowMat = (c, color, e = 1.4) => new THREE.MeshStandardMaterial({ color, emissive: color, emissiveIntensity: 0, roughness: 0.5 });
  const lit = (c, g, color, w, hh, d, x, y, z) => { const m = bx(w, hh, d, glowMat(c, color), g, x, y, z); c.glow.push(m); return m; };
  const rotRect = (p, w, d) => { const r = p.rotY || 0, k = Math.abs(Math.cos(r)), s = Math.abs(Math.sin(r)); return [w * k + d * s, w * s + d * k]; };

  // ---------------- outdoors
  P.court = (p, c) => {   // painted ground rectangle with lines, centre circle and (optionally) two hoops. rect: [x0,z0,x1,z1], hoops along x
    const [x0, z0, x1, z1] = p.rect, W = x1 - x0, D = z1 - z0, g = new THREE.Group(); g.userData.absolute = true;
    bx(W, 0.05, D, M(p.color || 0x2f6f9f), g, (x0 + x1) / 2, 0.025, (z0 + z1) / 2, 0.01); bx(W * 0.34, 0.052, D * 0.5, M(p.key || 0xd1493f), g, x0 + W * 0.17, 0.027, (z0 + z1) / 2, 0.005); bx(W * 0.34, 0.052, D * 0.5, M(p.key || 0xd1493f), g, x1 - W * 0.17, 0.027, (z0 + z1) / 2, 0.005);
    const line = (w, d, x, z) => bx(w, 0.056, d, M(0xffffff), g, x, 0.03, z, 0.002), t = 0.1;
    line(W, t, (x0 + x1) / 2, z0 + 0.15); line(W, t, (x0 + x1) / 2, z1 - 0.15); line(t, D, x0 + 0.15, (z0 + z1) / 2); line(t, D, x1 - 0.15, (z0 + z1) / 2); line(t, D, (x0 + x1) / 2, (z0 + z1) / 2);
    const ring = new THREE.Mesh(new THREE.RingGeometry(1.7, 1.8, 40), new THREE.MeshBasicMaterial({ color: 0xffffff })); ring.rotation.x = -Math.PI / 2; ring.position.set((x0 + x1) / 2, 0.034, (z0 + z1) / 2); g.add(ring);
    if (p.hoops !== false) for (const s of [-1, 1]) { const cx = s < 0 ? x0 + 0.6 : x1 - 0.6, cz = (z0 + z1) / 2, hp = { at: [cx, cz], rotY: s < 0 ? 1.5708 : -1.5708, id: p.id ? p.id + (s < 0 ? '_w' : '_e') : 'hoop' }; const hg = P.hoop(hp, c); hg.position.set(cx, 0, cz); hg.rotation.y = hp.rotY; g.add(hg); hg.userData.absolute = false; }
    return g;
  };
  P.hoop = (p, c) => {   // a basketball hoop: pole, backboard, rim, net. Faces +z in its own frame.
    const g = new THREE.Group(); cyl(0.09, 0.11, 3.4, M(0x2a2f36), g, 0, 1.7, -0.9, 10); bx(0.12, 0.12, 1.0, M(0x2a2f36), g, 0, 3.3, -0.45);
    bx(1.8, 1.05, 0.06, M(0xf4f6f8), g, 0, 3.35, 0.05); bx(0.6, 0.45, 0.065, M(0xd1493f), g, 0, 3.15, 0.052);
    const rim = new THREE.Mesh(new THREE.TorusGeometry(0.23, 0.022, 8, 24), M(0xe0662a)); rim.rotation.x = Math.PI / 2; rim.position.set(0, 3.05, 0.32); g.add(rim);
    const net = new THREE.Mesh(new THREE.CylinderGeometry(0.23, 0.14, 0.35, 12, 1, true), new THREE.MeshBasicMaterial({ color: 0xffffff, wireframe: true, transparent: true, opacity: 0.8 })); net.position.set(0, 2.87, 0.32); g.add(net);
    const [w, d] = rotRect(p, 0.4, 0.4); col(c, p, p.id || 'hoop', w, d, 3.4); return g;
  };
  P.clocktower = (p, c) => {   // brick tower with four lit clock faces; p.time [h,m] sets the hands; a landmark ('clocktower') the camera can frame
    const { h: H = 15, w = 3.4, time = [8, 0] } = p, g = new THREE.Group(), brick = M(p.wall || 0xb4693f), trim = M(0xefe6d2);
    bx(w + 0.8, 1.2, w + 0.8, M(0x8a7a66), g, 0, 0.6, 0); bx(w, H, w, brick, g, 0, H / 2 + 0.6, 0); bx(w + 0.5, 0.4, w + 0.5, trim, g, 0, H + 0.8, 0);
    for (let i = 0; i < 4; i++) bx(0.35, H * 0.9, 0.35, trim, g, (i % 2 ? 1 : -1) * (w / 2), H / 2 + 0.6, (i < 2 ? 1 : -1) * (w / 2));   // corner pilasters
    const cv = typeof document === 'undefined' ? null : document.createElement('canvas'); const x = cv ? (cv.width = cv.height = 256, cv.getContext('2d')) : new Proxy({}, { get: () => () => {}, set: () => true }); x.fillStyle = '#fff8e6'; x.beginPath(); x.arc(128, 128, 120, 0, 7); x.fill(); x.strokeStyle = '#2b2b2b'; x.lineWidth = 8; x.stroke();
    for (let i = 0; i < 12; i++) { const a = i * Math.PI / 6; x.lineWidth = i % 3 ? 4 : 9; x.beginPath(); x.moveTo(128 + Math.sin(a) * 96, 128 - Math.cos(a) * 96); x.lineTo(128 + Math.sin(a) * 112, 128 - Math.cos(a) * 112); x.stroke(); }
    const hr = ((time[0] % 12) + time[1] / 60) * Math.PI / 6, mn = time[1] * Math.PI / 30; x.lineCap = 'round'; x.lineWidth = 12; x.beginPath(); x.moveTo(128, 128); x.lineTo(128 + Math.sin(hr) * 58, 128 - Math.cos(hr) * 58); x.stroke(); x.lineWidth = 7; x.beginPath(); x.moveTo(128, 128); x.lineTo(128 + Math.sin(mn) * 88, 128 - Math.cos(mn) * 88); x.stroke();
    const tex = cv ? new THREE.CanvasTexture(cv) : null; if (tex) tex.colorSpace = THREE.SRGBColorSpace; const face = new THREE.MeshStandardMaterial({ map: tex, emissiveMap: tex, emissive: 0xffffff, emissiveIntensity: 0, roughness: 0.4 }); c.glow.push({ material: face, userData: {} });
    const y = H - 2.2; [[0, 1, 0], [0, -1, Math.PI], [1, 0, Math.PI / 2], [-1, 0, -Math.PI / 2]].forEach(([dx, dz, ry]) => { const f = new THREE.Mesh(new THREE.CircleGeometry(1.25, 32), face); f.position.set(dx * (w / 2 + 0.03), y, dz * (w / 2 + 0.03)); f.rotation.y = ry; g.add(f); });
    const roof = mesh(new THREE.ConeGeometry(w * 0.85, 4, 4), M(p.roof || 0x3f5f7a), g, 0, H + 3, 0); roof.rotation.y = Math.PI / 4; cyl(0.05, 0.05, 1.6, M(0x2a2f36), g, 0, H + 5.6, 0, 6);
    bx(1.2, 2.2, 0.12, M(0x4a2f1b), g, 0, 1.7, w / 2 + 0.02);
    c.landmarks[p.id || 'clocktower'] = { group: g, height_m: H + 5, plinth_m: 1.2, topY: H + 5, at: p.at, hw: w, noblock: false };
    col(c, p, p.id || 'clocktower', w + 0.8, w + 0.8, H); return g;
  };
  P.school = (p, c) => {   // long two-storey school front: window rows, double doors, sign, flat roof. p.w, p.sign
    const { w = 24, d = 9, h: H = 7, wall = 0xd9b98a, sign = 'SCHOOL' } = p, g = new THREE.Group();
    bx(w, H, d, M(wall), g, 0, H / 2, 0); bx(w + 0.6, 0.5, d + 0.6, M(0x8a5a3a), g, 0, H + 0.25, 0); bx(w + 0.2, 0.9, d + 0.2, M(0x8a7a66), g, 0, 0.45, 0);
    for (const row of [2.6, 5.4]) for (let i = 0; i < Math.floor(w / 3.2); i++) { const gx = -w / 2 + 2 + i * 3.2; if (row < 3 && Math.abs(gx) < 2.2) continue; bx(1.9, 1.6, 0.12, M(0xffffff), g, gx, row, d / 2 + 0.02); lit(c, g, 0xcfe6f5, 1.6, 1.3, 0.1, gx, row, d / 2 + 0.06); }
    bx(3.4, 2.7, 0.2, M(0x2f4f7a), g, 0, 1.5, d / 2 + 0.05); bx(1.5, 2.4, 0.1, M(0xcfd6dc), g, -0.8, 1.4, d / 2 + 0.16); bx(1.5, 2.4, 0.1, M(0xcfd6dc), g, 0.8, 1.4, d / 2 + 0.16); bx(4.2, 0.12, 1.4, M(0x8a7a66), g, 0, 0.06, d / 2 + 0.8);
    const t = textTexture(sign, { w: 512, h: 128, bg: '#1f3f66', fg: '#fff3d6', font: 'bold 84px Arial' }); bx(5, 0.9, 0.2, new THREE.MeshStandardMaterial({ map: t, roughness: 0.6 }), g, 0, 3.4, d / 2 + 0.15);
    c.landmarks[p.id || 'school'] = { group: g, height_m: H + 0.5, plinth_m: 0, topY: H + 0.5, at: p.at, hw: w / 2, facing: [0, 1], noblock: false };
    c.points ||= {}; col(c, p, p.id || 'school', w, d, H); return g;
  };
  P.swing = (p, c) => {   // A-frame swing set with two seats
    const g = new THREE.Group(), m = M(0xc0392b), w = p.w || 3.6; for (const sx of [-1, 1]) for (const sz of [-0.9, 0.9]) { const l = bx(0.12, 3.0, 0.12, m, g, sx * w / 2 + sx * 0.0, 1.45, sz); l.rotation.x = -sz * 0.28; }
    bx(w + 0.4, 0.14, 0.14, m, g, 0, 2.85, 0); for (const sx of [-0.8, 0.8]) { bx(0.03, 2.3, 0.03, M(0x555b63), g, sx - 0.25, 1.65, 0); bx(0.03, 2.3, 0.03, M(0x555b63), g, sx + 0.25, 1.65, 0); bx(0.6, 0.06, 0.28, M(0xf2c14e), g, sx, 0.5, 0); }
    const [W, D] = rotRect(p, w + 0.4, 2.2); col(c, p, p.id || 'swing', W, D, 3); return g;
  };
  P.slide = (p, c) => {   // ladder, platform and a sloped slide toward +z
    const g = new THREE.Group(); bx(1.2, 0.1, 1.2, M(0x3b7dd8), g, 0, 1.7, -0.9); for (const sx of [-0.55, 0.55]) for (const sz of [-1.4, -0.4]) bx(0.1, 1.7, 0.1, M(0x2a2f36), g, sx, 0.85, sz);
    for (let i = 0; i < 5; i++) bx(0.9, 0.06, 0.1, M(0xdddddd), g, 0, 0.3 + i * 0.32, -1.5 - i * 0.04); const s = bx(0.9, 0.08, 3.1, M(0xf2c14e), g, 0, 0.95, 1.0); s.rotation.x = 0.43;
    bx(0.08, 0.35, 3.1, M(0xe0a62e), g, 0.5, 1.1, 1.0).rotation.x = 0.43; bx(0.08, 0.35, 3.1, M(0xe0a62e), g, -0.5, 1.1, 1.0).rotation.x = 0.43;
    const [W, D] = rotRect(p, 1.6, 5); col(c, p, p.id || 'slide', W, D, 2); return g;
  };
  P.sandbox = (p, c) => { const g = new THREE.Group(), s = p.s || 3; bx(s, 0.3, s, M(0x8a5a3a), g, 0, 0.15, 0); bx(s - 0.3, 0.32, s - 0.3, M(0xe8d39a), g, 0, 0.16, 0); return g; };
  P.busstop = (p, c) => {   // shelter with a roof, a bench, a pole sign and a timetable; faces +z (the road side)
    const g = new THREE.Group(), m = M(0x2a2f36); for (const sx of [-1.5, 1.5]) bx(0.1, 2.5, 0.1, m, g, sx, 1.25, -0.6); bx(3.4, 0.12, 1.6, M(0x3b7dd8), g, 0, 2.55, -0.1);
    bx(3, 1.6, 0.05, new THREE.MeshStandardMaterial({ color: 0xbfe2f5, transparent: true, opacity: 0.35, roughness: 0.1 }), g, 0, 1.4, -0.65); bx(1.8, 0.08, 0.5, M(0x9a6b3f), g, 0, 0.5, -0.35); bx(1.8, 0.4, 0.06, M(0x9a6b3f), g, 0, 0.8, -0.58);
    cyl(0.04, 0.04, 2.8, m, g, 2.1, 1.4, 0.3, 8); const t = textTexture(p.sign || 'BUS', { w: 256, h: 256, bg: '#f2c14e', fg: '#1d2a3a', font: 'bold 110px Arial' }); bx(0.6, 0.6, 0.06, new THREE.MeshStandardMaterial({ map: t }), g, 2.1, 2.7, 0.3);
    lit(c, g, 0xfff3c8, 2.6, 0.12, 0.3, 0, 2.45, -0.1);
    const [W, D] = rotRect(p, 3.6, 1.8); col(c, p, p.id || 'busstop', W, D, 2.6);
    c.landmarks[p.id || 'busstop'] = { group: g, height_m: 2.7, plinth_m: 0, topY: 2.7, at: p.at, hw: 2.2, facing: [0, 1], noblock: true };   // framable as subject 'busstop'
    return g;
  };
  P.chainfence = (p, c) => {   // from p.from to p.to (absolute x,z): posts and see-through wire, 2.4 m high
    const [a, b] = [p.from, p.to], g = new THREE.Group(), L = Math.hypot(b[0] - a[0], b[1] - a[1]), n = Math.max(1, Math.round(L / 3)), ang = Math.atan2(b[0] - a[0], b[1] - a[1]), H = p.h || 2.4;
    for (let i = 0; i <= n; i++) { const t = i / n; cyl(0.05, 0.05, H, M(0x6c747c), g, a[0] + (b[0] - a[0]) * t, H / 2, a[1] + (b[1] - a[1]) * t, 6); }
    const w = new THREE.Mesh(new THREE.PlaneGeometry(L, H), new THREE.MeshBasicMaterial({ color: 0x9aa4ad, transparent: true, opacity: 0.22, side: THREE.DoubleSide, depthWrite: false })); w.position.set((a[0] + b[0]) / 2, H / 2, (a[1] + b[1]) / 2); w.rotation.y = ang + Math.PI / 2; g.add(w);
    bx(0.05, 0.05, L, M(0x6c747c), g, (a[0] + b[0]) / 2, H, (a[1] + b[1]) / 2).rotation.y = ang; g.userData.absolute = true; return g;   // no collider: the camera may see through it
  };

  P.schoolgate = (p, c) => {   // two brick pillars, a crossbeam and two iron leaves swung open: people walk through the middle. p.w = opening width
    const g = new THREE.Group(), w = p.w || 4.2, brick = M(0xb5654a), iron = M(0x2a2f36);
    for (const sx of [-1, 1]) { bx(0.7, 2.6, 0.7, brick, g, sx * (w / 2 + 0.35), 1.3, 0); bx(0.95, 0.18, 0.95, M(0xd9cdb8), g, sx * (w / 2 + 0.35), 2.69, 0);
      const leaf = bx(w / 2 - 0.1, 1.5, 0.06, iron, g, sx * (w / 2 + 0.35 + 0.2), 0.95, w / 4 - 0.1); leaf.rotation.y = sx * 1.45; for (const y of [0.4, 1.0, 1.6]) { const r = bx(w / 2 - 0.1, 0.06, 0.08, iron, g, sx * (w / 2 + 0.35 + 0.2), y, w / 4 - 0.1); r.rotation.y = sx * 1.45; }
      c.colliders.push({ id: (p.id || 'gate') + '_pillar', x0: p.at[0] + sx * (w / 2 + 0.35) - 0.35, z0: p.at[1] - 0.35, x1: p.at[0] + sx * (w / 2 + 0.35) + 0.35, z1: p.at[1] + 0.35, h: 2.6 }); }
    bx(w + 1.4, 0.3, 0.45, brick, g, 0, 2.45, 0); const sign = bx(w * 0.7, 0.5, 0.08, M(0xf1e6d0), g, 0, 2.45, 0.26); return g;
  };
  // ---------------- indoors (placed inside a `room`)
  P.sofa = (p, c) => { const g = new THREE.Group(), m = M(p.color || 0x7a4f9a), w = p.w || 2.4; bx(w, 0.45, 0.95, m, g, 0, 0.3, 0); bx(w, 0.7, 0.28, m, g, 0, 0.75, -0.33); for (const sx of [-1, 1]) bx(0.28, 0.65, 0.95, m, g, sx * (w / 2 - 0.14), 0.52, 0); const cw = (w - 0.56) / 2, base = new THREE.Color(p.color || 0x7a4f9a);   // two cushions, the right one a shade lighter, a dark gap between, so "the left cushion" is a picture
    for (const [sx, k] of [[-1, 1.12], [1, 1.28]]) bx(cw - 0.06, 0.18, 0.7, M(base.clone().multiplyScalar(k).getHex()), g, sx * cw / 2, 0.62, 0.08);
    const ry = p.rotY || 0, id = p.id || 'sofa', sm = (c.seatMarks ||= {});   // seats: <id>_L, <id>_R (left/right as the camera at +z sees them: L is lower x) and <id>_M; place a character there and use stance 'sit'
    for (const [k, sx] of [['L', -1], ['R', 1], ['M', 0]]) { const dx = sx * cw / 2 * Math.cos(ry), dz = -sx * cw / 2 * Math.sin(ry); sm[`${id}_${k}`] = [p.at[0] + dx, p.at[1] + 0.12 + dz, ry]; }
    const [W, D] = rotRect(p, w, 1); col(c, p, p.id || 'sofa', W, D, 1.1); return g; };
  P.tv = (p, c) => { const g = new THREE.Group(); bx(1.6, 0.5, 0.45, M(0x5a3d28), g, 0, 0.25, 0); bx(1.5, 0.9, 0.08, M(0x14161a), g, 0, 1.0, 0); lit(c, g, p.screen || 0x9fd0ff, 1.38, 0.78, 0.04, 0, 1.0, 0.05); const [W, D] = rotRect(p, 1.6, 0.5); col(c, p, p.id || 'tv', W, D, 1.5); return g; };
  P.rug = (p, c) => { const [w, d] = p.size || [3, 2], g = new THREE.Group(); bx(w, 0.03, d, M(p.color || 0xb5483a), g, 0, 0.02, 0, 0.005); bx(w - 0.4, 0.035, d - 0.4, M(p.inner || 0xe8c27a), g, 0, 0.025, 0, 0.005); return g; };
  P.bookshelf = (p, c) => { const [w] = p.size || [1.8], g = new THREE.Group(), H = p.h || 2.2; bx(w, H, 0.4, M(0x6b4a2b), g, 0, H / 2, 0); const cols = [0xc0392b, 0x2f6a8f, 0xe0a62e, 0x3a8a4a, 0x7a4f9a, 0xd9d2c0];
    for (let r = 0; r < 4; r++) { bx(w - 0.1, 0.04, 0.42, M(0x8a5a3a), g, 0, 0.35 + r * 0.5, 0.01); for (let i = 0; i < Math.floor(w / 0.16); i++) bx(0.11, 0.3 + ((i * 7 + r * 3) % 4) * 0.04, 0.26, M(cols[(i * 3 + r) % cols.length]), g, -w / 2 + 0.15 + i * 0.16, 0.54 + r * 0.5, 0.06); }
    const [W, D] = rotRect(p, w, 0.4); col(c, p, p.id || 'bookshelf', W, D, H); return g; };
  P.floorlamp = (p, c) => { const g = new THREE.Group(); cyl(0.2, 0.2, 0.05, M(0x2a2f36), g, 0, 0.03, 0, 12); cyl(0.025, 0.025, 1.6, M(0x2a2f36), g, 0, 0.85, 0, 6); const sh = new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.32, 0.4, 14, 1, true), new THREE.MeshStandardMaterial({ color: 0xffe2a8, emissive: 0xffc870, emissiveIntensity: 0, side: THREE.DoubleSide })); sh.position.y = 1.75; g.add(sh); c.glow.push(sh);
    const L = new THREE.PointLight(0xffd08a, 0, 9, 1.6); L.position.set(0, 1.7, 0); g.add(L); if (c.lamps.length < 6) c.lamps.push(L); return g; };
  P.plant = (p, c) => { const g = new THREE.Group(); cyl(0.26, 0.2, 0.45, M(0xb5651d), g, 0, 0.23, 0, 10); for (let i = 0; i < 6; i++) { const l = bx(0.14, 0.7, 0.04, M(0x3a8a4a), g, Math.sin(i) * 0.12, 0.8, Math.cos(i) * 0.12); l.rotation.set(Math.cos(i) * 0.5, i, Math.sin(i) * 0.5); } return g; };
  P.picture = (p, c) => { const [w, hh] = p.size || [1, 0.7], g = new THREE.Group(); bx(w + 0.12, hh + 0.12, 0.05, M(0x6b4a2b), g, 0, p.y || 1.7, 0); bx(w, hh, 0.06, M(p.color || 0x7fb0d8), g, 0, p.y || 1.7, 0.01); bx(w * 0.5, hh * 0.35, 0.065, M(0x5f9a58), g, -w * 0.15, (p.y || 1.7) - hh * 0.25, 0.012); return g; };
  P.bed = (p, c) => { const g = new THREE.Group(); bx(1.6, 0.35, 2.2, M(0x8a5a3a), g, 0, 0.3, 0); bx(1.5, 0.28, 2.0, M(p.color || 0x4a7fc0), g, 0, 0.58, 0.05); bx(1.5, 0.18, 0.5, M(0xf6f1e6), g, 0, 0.78, -0.75); bx(1.6, 1.0, 0.1, M(0x8a5a3a), g, 0, 0.8, -1.1); const [W, D] = rotRect(p, 1.6, 2.2); col(c, p, p.id || 'bed', W, D, 1); return g; };
  P.desk = (p, c) => { const g = new THREE.Group(), m = M(0xb98a52); bx(0.9, 0.06, 0.6, m, g, 0, 0.72, 0); for (const sx of [-0.4, 0.4]) for (const sz of [-0.25, 0.25]) bx(0.05, 0.7, 0.05, M(0x6c747c), g, sx, 0.35, sz); bx(0.4, 0.05, 0.4, M(0x3b7dd8), g, 0, 0.4, 0.55); bx(0.4, 0.45, 0.05, M(0x3b7dd8), g, 0, 0.62, 0.74); const [W, D] = rotRect(p, 0.9, 1.2); col(c, p, p.id || 'desk', W, D, 0.8); return g; };
  P.blackboard = (p, c) => { const [w, hh] = p.size || [4.5, 1.4], g = new THREE.Group(); bx(w + 0.2, hh + 0.2, 0.08, M(0x8a5a3a), g, 0, p.y || 1.8, 0); const t = textTexture(p.text || '', { w: 1024, h: 320, bg: '#24402f', fg: '#f4f1e6', font: 'bold 120px Arial' }); bx(w, hh, 0.09, new THREE.MeshStandardMaterial({ map: t, roughness: 0.9 }), g, 0, p.y || 1.8, 0.01); bx(w, 0.06, 0.2, M(0x8a5a3a), g, 0, (p.y || 1.8) - hh / 2 - 0.1, 0.1); return g; };
  P.wallclock = (p, c) => { const g = new THREE.Group(), cv = typeof document === 'undefined' ? null : document.createElement('canvas'); const x = cv ? (cv.width = cv.height = 128, cv.getContext('2d')) : new Proxy({}, { get: () => () => {}, set: () => true }); x.fillStyle = '#fff8e6'; x.beginPath(); x.arc(64, 64, 60, 0, 7); x.fill(); x.strokeStyle = '#2b2b2b'; x.lineWidth = 5; x.stroke(); const [hh, mm] = p.time || [8, 0], hr = ((hh % 12) + mm / 60) * Math.PI / 6, mn = mm * Math.PI / 30; x.lineCap = 'round'; x.lineWidth = 6; x.beginPath(); x.moveTo(64, 64); x.lineTo(64 + Math.sin(hr) * 30, 64 - Math.cos(hr) * 30); x.stroke(); x.lineWidth = 4; x.beginPath(); x.moveTo(64, 64); x.lineTo(64 + Math.sin(mn) * 46, 64 - Math.cos(mn) * 46); x.stroke();
    const t = cv ? new THREE.CanvasTexture(cv) : null; if (t) t.colorSpace = THREE.SRGBColorSpace; const f = new THREE.Mesh(new THREE.CircleGeometry(0.4, 24), new THREE.MeshStandardMaterial({ map: t })); f.position.set(0, p.y || 2.6, 0.03); g.add(f); cyl(0.43, 0.43, 0.04, M(0x2a2f36), g, 0, p.y || 2.6, 0, 24).rotation.x = Math.PI / 2; return g; };
}
