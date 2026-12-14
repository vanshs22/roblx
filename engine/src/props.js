// Props (the crown) with a list of stages; each stage says what the prop is attached to over a time range.
// props: { crown: { kind:'crown', size_m, stages:[ {t0, parent:{char, socket:'head'|'handL'|'handR'}} | {t0, parent:{landmark, socket:'crown'}} | {t0, world:[x,y,z]} | {t0, t1, path:[{t,p}], spin} ] } }
// resolve(parent) is supplied by the caller (browser: from live rigs; node: from the same rigs after apply) and returns a world position.
import { pathSampler } from './effects.js';
export const PROP_KINDS = ['crown', 'lantern', 'hat', 'loaf', 'lunchbox', 'bag', 'box', 'cookie', 'letter', 'key', 'phone', 'balloon', 'book', 'cup', 'flashlight', 'papers', 'gift', 'bus', 'umbrella', 'umbrella_open', 'bell'];
const cache = new WeakMap();
export function propState(tl, id, t, resolve) {
  const pr = tl.props[id], S = pr.stages; let st = S[0]; for (const s of S) if (s.t0 <= t) st = s;
  const unborn = t < S[0].t0 - 1e-9;   // a prop with no `start` is not in the world until its first stage
  if (st.path) { let f = cache.get(st); if (!f) cache.set(st, f = pathSampler(st.path)); const p = f(Math.min(t, st.path.at(-1).t)); return { pos: p, spin: (st.spin ?? 0) * (t - st.t0) * 2 * Math.PI, size_m: pr.size_m, stage: st, unborn }; }
  if (st.world) return { pos: st.world, spin: 0, size_m: pr.size_m, stage: st, unborn };
  const p = resolve(st.parent); return { pos: p, spin: 0, size_m: pr.size_m, stage: st, unborn };
}
