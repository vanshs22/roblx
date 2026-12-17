// Camera director: fills shot.camera from shot type + actor placement. Renderer-independent (Blender coords: Z up, yaw 0 faces +Y).
// Camera sensor is 36 mm along the LONG image side (portrait => vertical), as in Blender's default AUTO fit.
import fs from 'node:fs';
import { fileURLToPath } from 'node:url';
const HEAD = 1.62, CHEST = 1.3, ASPECT = 9 / 16;
const R = (v, n = 3) => +v.toFixed(n);
export const facing = (yaw) => [-Math.sin(yaw * Math.PI / 180), Math.cos(yaw * Math.PI / 180)];
const norm = (v) => { const l = Math.hypot(v[0], v[1]) || 1; return [v[0] / l, v[1] / l]; };
const perp = (v) => [-v[1], v[0]];
// framing height (m of world visible vertically) and lens per shot type
const TYPES = {
  extreme_close: { H: .28, lens: 85, z: HEAD }, close: { H: .5, lens: 70, z: HEAD }, medium_close: { H: .95, lens: 55, z: 1.5 },
  reaction: { H: .8, lens: 60, z: 1.52 }, medium: { H: 1.7, lens: 40, z: 1.2 }, two_shot: { H: 2.6, lens: 40, z: 1.25 },
  ots: { H: 1.0, lens: 50, z: HEAD }, wide: { H: 4.5, lens: 28, z: 1.3 }, group: { H: 3.2, lens: 32, z: 1.3 },
  establishing: { H: 14, lens: 24, z: 3 }, extreme_wide: { H: 24, lens: 20, z: 4 }, low_angle: { H: 2.4, lens: 24, z: 1.4 },
};
const dist = (H, lens) => H * lens / 36;

export function project(cam, p) { // -> {x,y} in NDC (-1..1) or null if behind camera
  const f = sub3(cam.target, cam.pos), fl = Math.hypot(...f), fz = f.map(v => v / fl);
  const right = norm3(cross(fz, [0, 0, 1])), up = cross(right, fz), d = sub3(p, cam.pos);
  const z = dot(d, fz); if (z <= .05) return null;
  const t = 18 / cam.lens; return { x: dot(d, right) / z / (t * ASPECT), y: dot(d, up) / z / t };
}
const sub3 = (a, b) => a.map((v, i) => v - b[i]); const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
const norm3 = (v) => { const l = Math.hypot(...v) || 1; return v.map(x => x / l); };

const posAt = (a, t) => [a.pos[0] + (a.vel?.[0] ?? 0) * t, a.pos[1] + (a.vel?.[1] ?? 0) * t];

export function directShot(sh, loc, opts = {}) {
  const c = sh.camera ?? {}; if (!c.auto) return null;
  const spec = TYPES[sh.type]; if (!spec) throw new Error(`director: no framing for type ${sh.type}`);
  const acts = sh.actors ?? []; if (!acts.length) throw new Error(`director: shot ${sh.id} has no actors to frame`);
  const focus = acts.find(a => a.who === c.focus) ?? acts[0], other = acts.find(a => a !== focus);
  const side = c.side ?? opts.side ?? 1, tSec = (sh.dur / 24) / 2;
  const fp = posAt(focus, tSec), ff = facing(focus.yaw ?? 0);
  let pos, tgt, lens = c.lens ?? spec.lens, dof = null;
  if (sh.type === 'ots' && other) {
    const op = posAt(other, tSec), dir = norm([op[0] - fp[0], op[1] - fp[1]]), s = perp(dir);
    pos = [fp[0] - dir[0] * .9 + s[0] * .35 * side, fp[1] - dir[1] * .9 + s[1] * .35 * side, HEAD + .05]; tgt = [op[0], op[1], HEAD - .05];
    dof = R(Math.hypot(op[0] - pos[0], op[1] - pos[1]));
  } else if (sh.type === 'two_shot' && other) {
    const op = posAt(other, tSec), m = [(fp[0] + op[0]) / 2, (fp[1] + op[1]) / 2], line = norm([op[0] - fp[0], op[1] - fp[1]]), n = perp(line), d = dist(spec.H, lens) + Math.hypot(op[0] - fp[0], op[1] - fp[1]) * .6;
    pos = [m[0] + n[0] * d * side, m[1] + n[1] * d * side, 1.5]; tgt = [m[0], m[1], 1.3]; dof = R(d);
  } else if (sh.type === 'wide' || sh.type === 'establishing' || sh.type === 'extreme_wide' || sh.type === 'group') {
    const cs = acts.map(a => posAt(a, tSec)), m = [cs.reduce((s, p) => s + p[0], 0) / cs.length, cs.reduce((s, p) => s + p[1], 0) / cs.length];
    const back = norm(c.from ?? [0, -1]), sd = perp(back), proj = cs.map(p => (p[0] - m[0]) * sd[0] + (p[1] - m[1]) * sd[1]), dep = cs.map(p => (p[0] - m[0]) * back[0] + (p[1] - m[1]) * back[1]);
    const half = Math.max(...proj.map(Math.abs)) + .7, d = Math.max(dist(spec.H, lens), half * lens / (18 * ASPECT) + Math.max(...dep));  // fit the widest actor horizontally
    pos = [m[0] + back[0] * d, m[1] + back[1] * d, spec.z + (sh.type === 'wide' ? .2 : 3)]; tgt = [m[0], m[1], 1.2 + (sh.type === 'establishing' ? 1.5 : 0)];
  } else if (sh.type === 'low_angle') {
    const d = dist(spec.H, lens); pos = [fp[0] + ff[0] * d * .6 + perp(ff)[0] * d * .5 * side, fp[1] + ff[1] * d * .6 + perp(ff)[1] * d * .5 * side, .3]; tgt = [fp[0], fp[1], spec.z];
  } else { // close / medium_close / medium / reaction / extreme_close: in front of the face, 25 deg off-axis
    const d = dist(spec.H, lens), a = side * 25 * Math.PI / 180, fw = [ff[0] * Math.cos(a) - ff[1] * Math.sin(a), ff[0] * Math.sin(a) + ff[1] * Math.cos(a)];
    pos = [fp[0] + fw[0] * d, fp[1] + fw[1] * d, spec.z + .05]; tgt = [fp[0], fp[1], spec.z]; dof = R(d);
  }
  const out = { move: c.move ?? 'static', lens, pos: pos.map(v => R(v)), target: tgt.map(v => R(v)) };
  if (dof && sh.type !== 'wide') out.dof = dof;
  if (out.move === 'track' || out.move === 'dolly') { // follow the focus actor's motion over the shot
    const dt = sh.dur / 24, e = posAt(focus, dt), s = posAt(focus, 0), dlt = [e[0] - s[0], e[1] - s[1]];
    out.pos_end = [R(out.pos[0] + dlt[0]), R(out.pos[1] + dlt[1]), out.pos[2]]; out.target_end = [R(out.target[0] + dlt[0]), R(out.target[1] + dlt[1]), out.target[2]];
  }
  // collision: keep the camera inside the location bounds (walls), pulling it toward the target
  const b = loc?.bounds; if (b) for (const k of ['pos', 'pos_end']) if (out[k]) {
    out[k][0] = Math.min(b.xmax, Math.max(b.xmin, out[k][0])); out[k][1] = Math.min(b.ymax, Math.max(b.ymin, out[k][1]));
  }
  return out;
}

export function directScene(scene) {
  const locs = new Map(scene.locations.map(l => [l.id, l])), report = { warnings: [], shots: [] }; let prev = null, side = 1;
  for (const sh of scene.shots) {
    const cam = directShot(sh, locs.get(sh.location), { side });
    if (cam) sh.camera = cam;
    if (prev && prev.type === sh.type && prev.location === sh.location) report.warnings.push(`${prev.id}->${sh.id}: same shot type twice in a row (${sh.type})`);
    if (cam) for (const a of sh.actors ?? []) { // subject visibility: head of every framed actor must project inside the frame, unless the shot is a close/ots on someone else
      if (!['wide', 'medium', 'two_shot', 'group', 'establishing', 'extreme_wide'].includes(sh.type)) continue;
      const p = posAt(a, sh.dur / 48), q = project(cam, [p[0], p[1], HEAD]);
      if (!q || Math.abs(q.x) > .95 || Math.abs(q.y) > .95) report.warnings.push(`${sh.id}: ${a.who} head outside frame`);
    }
    report.shots.push({ id: sh.id, type: sh.type, lens: sh.camera.lens }); prev = sh;
  }
  return report;
}

if (process.argv[1] === fileURLToPath(import.meta.url) && process.argv[2]) {
  const s = JSON.parse(fs.readFileSync(process.argv[2], 'utf8')), r = directScene(s);
  fs.writeFileSync(process.argv[3], JSON.stringify(s, null, 1)); console.log(r.warnings.length ? r.warnings.join('\n') : 'director OK', `-> ${process.argv[3]}`);
}
