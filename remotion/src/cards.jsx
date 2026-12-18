import React from 'react';
import { AbsoluteFill, Easing, interpolate, useCurrentFrame } from 'remotion';

// Card({kind:'title'|'counter'|'calendar'|'document', from, dur (frames), ...}). Enters from depth, exits past the lens with blur.
// title: {title} · counter: {label?, value, start=0} · calendar: {month, day, label?} · document: {title, lines:[...]}
// Lint rules (src/lint.js): 1-3 s, title at most 5 words, at most 3 text lines.
const FONT = '"Lilita One", Inter, "DejaVu Sans", sans-serif', INK = '#16171c', GOLD = '#ffcf33';
const clamp = { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' };

export const Card = ({ from = 0, dur = 60, ...card }) => {
  const f = useCurrentFrame() - from;
  if (f < 0 || f >= dur) return null;
  const enter = interpolate(f, [0, 10], [0, 1], { ...clamp, easing: Easing.out(Easing.back(1.4)) });
  const exit = interpolate(f, [dur - 8, dur], [0, 1], { ...clamp, easing: Easing.in(Easing.quad) });
  const scale = 0.35 + 0.65 * enter + 1.6 * exit;   // from depth to rest, then past the lens
  return <AbsoluteFill style={{ top: 420, height: 640, alignItems: 'center', justifyContent: 'center', opacity: Math.min(1, enter * 1.5) * (1 - exit), transform: `scale(${scale})`, filter: `blur(${exit * 18}px)` }}>
    {BODY[card.kind](card, f)}
  </AbsoluteFill>;
};

const plate = { background: '#fbf7ee', color: INK, borderRadius: 28, padding: '44px 64px', boxShadow: '0 24px 60px rgba(0,0,0,0.45)', fontFamily: FONT, textAlign: 'center', maxWidth: 860 };
const BODY = {
  title: ({ title }) => <div style={{ ...plate, fontSize: 104, fontWeight: 800, lineHeight: 1.05 }}>{title}</div>,
  counter: ({ label, value, start = 0 }, f) => {
    const n = Math.round(interpolate(f, [4, 34], [start, value], { ...clamp, easing: Easing.out(Easing.cubic) }));
    return <div style={{ ...plate, background: INK, color: '#fff', border: `8px solid ${GOLD}` }}>
      {label && <div style={{ fontSize: 44, fontWeight: 700, color: GOLD, letterSpacing: 3 }}>{label.toUpperCase()}</div>}
      <div style={{ fontSize: 200, fontWeight: 800, lineHeight: 1, fontVariantNumeric: 'tabular-nums' }}>{n.toLocaleString('en-US')}</div>
    </div>;
  },
  calendar: ({ month, day, label }) => <div style={{ ...plate, padding: 0, overflow: 'hidden', width: 460 }}>
    <div style={{ background: '#d8342c', color: '#fff', fontSize: 56, fontWeight: 800, padding: '18px 0' }}>{month.toUpperCase()}</div>
    <div style={{ fontSize: 220, fontWeight: 800, lineHeight: 1.1, fontVariantNumeric: 'tabular-nums' }}>{day}</div>
    {label && <div style={{ fontSize: 44, fontWeight: 700, paddingBottom: 26 }}>{label}</div>}
  </div>,
  document: ({ title, lines = [] }) => <div style={{ ...plate, textAlign: 'left', borderRadius: 8, width: 720, fontFamily: 'Inter, "DejaVu Sans", sans-serif' }}>
    <div style={{ fontSize: 64, fontWeight: 800, borderBottom: `4px solid ${INK}`, paddingBottom: 14, marginBottom: 20 }}>{title}</div>
    {lines.map((l, i) => <div key={i} style={{ fontSize: 44, lineHeight: 1.45 }}>{`${i + 1}. ${l}`}</div>)}
  </div>,
};
