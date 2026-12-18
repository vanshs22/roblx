import React from 'react';
import { AbsoluteFill, interpolate, useCurrentFrame, useVideoConfig } from 'remotion';
import { chunkWords, PRESETS } from './chunk.js';

export const BAND = [1090, 1330];   // caption band, px from the top of a 1920-high frame
const FONT = '"Lilita One", Inter, "DejaVu Sans", sans-serif', YELLOW = '#ffd21f';
const LOOK = {
  punch: { fontSize: 118, fontWeight: 800, color: '#fff', WebkitTextStroke: '14px #111', paintOrder: 'stroke fill', letterSpacing: 1 },
  soft: { fontSize: 96, fontWeight: 600, color: '#fff', textShadow: '0 4px 24px rgba(0,0,0,0.65), 0 0 6px rgba(0,0,0,0.4)' },
  sketch: { fontSize: 104, fontWeight: 800, color: '#fff', WebkitTextStroke: '8px #111', paintOrder: 'stroke fill' },
};

// words: timing.json, [{word,start,end}] or [{w,t0,t1}] (seconds). Pure function of the frame.
export const Captions = ({ words, preset = 'punch' }) => {
  const frame = useCurrentFrame(), { fps, height } = useVideoConfig();
  const c = chunkWords(words, preset).find(x => frame >= Math.round(x.t0 * fps) && frame < Math.round(x.t1 * fps));
  if (!c) return null;
  const f = frame - Math.round(c.t0 * fps), k = height / 1920;
  const scale = interpolate(f, [0, 2, 3], [0.7, 1.08, 1], { extrapolateRight: 'clamp' });   // pop in over 3 frames, small overshoot
  const opacity = interpolate(f, [0, 1], [0, 1], { extrapolateRight: 'clamp' });
  const text = w => (PRESETS[preset].upper ? w.toUpperCase() : w.toLowerCase());
  return <AbsoluteFill style={{ top: BAND[0] * k, height: (BAND[1] - BAND[0]) * k, alignItems: 'center', justifyContent: 'center' }}>
    <div style={{ ...LOOK[preset], fontSize: LOOK[preset].fontSize * k, fontFamily: FONT, textAlign: 'center', lineHeight: 1.05, maxWidth: '88%', opacity, transform: `scale(${scale})` }}>
      {c.words.map((w, i) => <span key={i} style={i === c.key ? { color: YELLOW } : null}>{text(w)}{i < c.words.length - 1 ? ' ' : ''}</span>)}
    </div>
  </AbsoluteFill>;
};
