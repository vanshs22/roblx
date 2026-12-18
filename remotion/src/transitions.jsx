import React from 'react';
import { AbsoluteFill, interpolate, useCurrentFrame } from 'remotion';

// transitions: [{kind:'whip'|'dissolve4'|'flash', at (cut frame), dur? (whip 6-10 frames, default 8)}]. Each is centred on its cut.
const clamp = { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' };
const whipDur = t => Math.min(10, Math.max(6, t.dur || 8));
const whipAmount = (t, f) => { const d = whipDur(t), u = (f - (t.at - d / 2)) / d; return u < 0 || u > 1 ? 0 : Math.sin(Math.PI * u); };

// Styles for the picture layer: whip slides it sideways under a horizontal-only blur (SVG filter below).
export const plateStyle = (transitions, f) => {
  const t = transitions.find(x => x.kind === 'whip' && whipAmount(x, f) > 0);
  if (!t) return {};
  const a = whipAmount(t, f), dir = f < t.at ? -1 : 1;
  return { transform: `translateX(${dir * a * 220}px)`, filter: `url(#whip-${Math.round(a * 20)})` };
};

// dissolve4: the last frame before the cut, laid over the new shot and fading out over 4 frames (cut .. cut+3: 0.8, 0.6, 0.4, 0.2)
export const dissolveTop = (transitions, f) => {
  const t = transitions.find(x => x.kind === 'dissolve4' && f >= x.at && f < x.at + 4);
  return t ? { frame: t.at - 1, opacity: interpolate(f, [t.at - 1, t.at + 4], [1, 0]) } : null;
};

// one SVG filter per blur step, so the filter id is a pure function of the frame
export const WhipFilters = () => <svg width="0" height="0" style={{ position: 'absolute' }}><defs>
  {Array.from({ length: 21 }, (_, i) => <filter key={i} id={`whip-${i}`} x="-20%" width="140%"><feGaussianBlur stdDeviation={`${i * 4} 0`} /></filter>)}
</defs></svg>;

const STREAKS = [[0.12, 0.6, 14], [0.27, 0.9, 6], [0.41, 0.5, 22], [0.55, 0.8, 9], [0.68, 0.7, 16], [0.83, 0.95, 7], [0.93, 0.55, 12]];   // [y, length, thickness], fixed so every render is identical

export const TransitionOverlay = ({ transitions }) => {
  const f = useCurrentFrame();
  return <>{transitions.map((t, i) => {
    if (t.kind === 'flash') {
      const o = interpolate(f, [t.at - 1, t.at, t.at + 4], [0, 0.9, 0], clamp);
      return o > 0 ? <AbsoluteFill key={i} style={{ background: '#fff', opacity: o }} /> : null;
    }
    if (t.kind !== 'whip') return null;
    const a = whipAmount(t, f);
    if (!a) return null;
    const shift = interpolate(f, [t.at - whipDur(t) / 2, t.at + whipDur(t) / 2], [-0.6, 0.6]);
    return <AbsoluteFill key={i} style={{ opacity: a, overflow: 'hidden' }}>
      {STREAKS.map(([y, len, h], k) => <div key={k} style={{ position: 'absolute', top: `${y * 100}%`, left: `${(shift + (1 - len) / 2) * 100}%`, width: `${len * 100}%`, height: h * (1 + a), borderRadius: h,
        background: 'linear-gradient(90deg, rgba(255,255,255,0), rgba(255,255,255,0.85), rgba(255,255,255,0))', filter: 'blur(3px)' }} />)}
    </AbsoluteFill>;
  })}</>;
};
