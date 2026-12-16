// Per-frame facts the critics read: each character's screen box, visible fraction (object-ID pass), head height in metres.
import * as THREE from 'three';
export class Telemetry {
  constructor(renderer, scene, W, H, scale = 0.5) { this.r = renderer; this.scene = scene; this.rt = new THREE.WebGLRenderTarget(Math.round(W * scale), Math.round(H * scale), { samples: 0 }); this.buf = new Uint8Array(this.rt.width * this.rt.height * 4); }
  ids(chars) { // each character gets a distinct flat colour; everything else is black-occluding grey
    return Object.fromEntries(chars.map((c, i) => [c.id, [((i + 1) * 40) % 256, ((i + 1) * 90) % 256, ((i + 1) * 150 + 30) % 256]]));
  }
  pass(cam, chars) { // flat ID colours into a small target; non-characters render as dark grey occluders
    const sc = this.scene, col = this.ids(chars), saved = [], bg = sc.background, fog = sc.fog, owner = new Map();
    chars.forEach(c => c.root.traverse(o => owner.set(o, c.id)));
    sc.background = new THREE.Color(0); sc.fog = null;
    sc.traverse(o => {
      if (!o.isMesh || !o.visible) return;
      saved.push([o, o.material, o.visible]);
      if (o.material.transparent && o.material.depthWrite === false) { o.visible = false; return; }   // decals, particles, sky dome
      const c = col[owner.get(o)] || (o.userData.floor ? [250, 250, 4] : [8, 8, 8]);   // floors get their own colour so the share of the frame they cover can be counted
      o.material = new THREE.MeshBasicMaterial({ color: new THREE.Color(c[0] / 255, c[1] / 255, c[2] / 255) });
    });
    this.r.setRenderTarget(this.rt); this.r.render(sc, cam); this.r.setRenderTarget(null);
    this.r.readRenderTargetPixels(this.rt, 0, 0, this.rt.width, this.rt.height, this.buf);
    saved.forEach(([o, m, v]) => { if (o.material !== m) o.material.dispose(); o.material = m; o.visible = v; });
    sc.background = bg; sc.fog = fog;
    let fl = 0; for (let i = 0; i < this.buf.length; i += 4) if (this.buf[i] === 250 && this.buf[i + 1] === 250 && this.buf[i + 2] === 4) fl++; this.floor = +(fl / (this.buf.length / 4)).toFixed(3);
    const counts = {}, key = {}; for (const c of chars) { counts[c.id] = 0; key[col[c.id].join(',')] = c.id; }
    for (let i = 0; i < this.buf.length; i += 4) { const id = key[`${this.buf[i]},${this.buf[i + 1]},${this.buf[i + 2]}`]; if (id) counts[id]++; }
    return counts;
  }
  measure(cam, chars) {
    cam.updateMatrixWorld(); const all = this.pass(cam, chars), floorShare = this.floor, out = {};   // the per-character passes below overwrite this.floor (floors are hidden there) this.idbuf = this.buf.slice(); this.idcol = this.ids(chars);   // kept for idMap(): passAlone overwrites buf
    for (const c of chars) {
      const alone = this.passAlone(cam, chars, c.id), b = c.bodyBox(), pts = [];
      for (const x of [b.min.x, b.max.x]) for (const y of [b.min.y, b.max.y]) for (const z of [b.min.z, b.max.z]) pts.push(new THREE.Vector3(x, y, z).project(cam));
      const bb = { x0: Math.min(...pts.map(p => p.x)), x1: Math.max(...pts.map(p => p.x)), y0: Math.min(...pts.map(p => p.y)), y1: Math.max(...pts.map(p => p.y)) };
      const hb = new THREE.Box3().setFromObject(c.head), hp = [hb.min, hb.max].flatMap(a => [hb.min, hb.max].flatMap(o => [hb.min, hb.max].map(z => new THREE.Vector3(a.x, o.y, z.z).project(cam)))), headY1 = Math.max(...[hb.min, hb.max].flatMap(a => [hb.min.x, hb.max.x].flatMap(x => [hb.min.z, hb.max.z].map(z => new THREE.Vector3(x, a === hb.max ? hb.max.y : hb.min.y, z).project(cam).y))));
      const behind = pts.some(p => p.z > 1);
      out[c.id] = { bboxNDC: bb, inFrame: !behind && bb.x0 >= -1 && bb.x1 <= 1 && bb.y0 >= -1 && bb.y1 <= 1, offFrameFraction: offFrac(bb),
        visibleFraction: alone ? all[c.id] / alone : 0, alonePx: alone, headY1, headNDC: { x0: Math.min(...hp.map(p => p.x)), x1: Math.max(...hp.map(p => p.x)), y0: Math.min(...hp.map(p => p.y)), y1: Math.max(...hp.map(p => p.y)) }, headTopM: c.topOfHead(), heightM: c.topOfHead() - c.root.position.y };
    }
    this.floor = floorShare; return out;
  }
  idMap() { // the last measure()'s occluded ID pass as a top-down label map (byte k = ids[k-1], 0 = no character), base64, for review.mjs
    if (!this.idcol) return { w: this.rt.width, h: this.rt.height, ids: [], b64: btoa(String.fromCharCode(0).repeat(this.rt.width * this.rt.height)) };   // no character was measured in this frame (e.g. every character hidden by the shot)
    const { width: w, height: h } = this.rt, ids = Object.keys(this.idcol), key = Object.fromEntries(ids.map((id, k) => [this.idcol[id].join(','), k + 1])), lab = new Uint8Array(w * h);
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const i = ((h - 1 - y) * w + x) * 4; lab[y * w + x] = key[`${this.idbuf[i]},${this.idbuf[i + 1]},${this.idbuf[i + 2]}`] || 0; }   // GL rows are bottom-up
    let s = ''; for (let i = 0; i < lab.length; i += 8192) s += String.fromCharCode.apply(null, lab.subarray(i, i + 8192));
    return { w, h, ids, b64: btoa(s) };
  }
  passAlone(cam, chars, id) { // this character alone (all other meshes hidden), same camera
    const mine = chars.find(c => c.id === id).root, hidden = [];
    this.scene.traverse(o => { if (o.isMesh && o.visible) { let p = o, ok = false; while (p) { if (p === mine) ok = true; p = p.parent; } if (!ok) { o.visible = false; hidden.push(o); } } });
    const n = this.pass(cam, chars)[id]; hidden.forEach(o => (o.visible = true)); return n;
  }
}
const offFrac = b => { const w = b.x1 - b.x0, h = b.y1 - b.y0, iw = Math.max(0, Math.min(b.x1, 1) - Math.max(b.x0, -1)), ih = Math.max(0, Math.min(b.y1, 1) - Math.max(b.y0, -1)); return w * h > 0 ? 1 - (iw * ih) / (w * h) : 1; };
