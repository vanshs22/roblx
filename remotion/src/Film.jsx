import React from 'react';
import { AbsoluteFill, Img, staticFile, useCurrentFrame } from 'remotion';
import { Captions } from './captions.jsx';
import { Card } from './cards.jsx';
import { plateStyle, dissolveTop, WhipFilters, TransitionOverlay } from './transitions.jsx';

// frames: folder (under --public-dir) holding the engine's render_film output f00000.png, f00001.png, ... or null for a flat background
const Plate = ({ frames, at }) => frames
  ? <Img src={staticFile(`${frames}/f${String(at).padStart(5, '0')}.png`)} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
  : <AbsoluteFill style={{ background: '#151a22' }} />;

export const Film = ({ frames = null, cards = [], transitions = [], captions = null }) => {
  const f = useCurrentFrame(), top = dissolveTop(transitions, f);
  return <AbsoluteFill style={{ background: '#000' }}>
    <WhipFilters />
    <AbsoluteFill style={plateStyle(transitions, f)}><Plate frames={frames} at={f} /></AbsoluteFill>
    {top && <AbsoluteFill style={{ opacity: top.opacity }}><Plate frames={frames} at={top.frame} /></AbsoluteFill>}
    {cards.map((c, i) => <Card key={i} {...c} />)}
    {captions && <Captions {...captions} />}
    <TransitionOverlay transitions={transitions} />
  </AbsoluteFill>;
};
