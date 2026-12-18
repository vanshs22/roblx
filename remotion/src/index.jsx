import React from 'react';
import { registerRoot, Composition, AbsoluteFill } from 'remotion';
import { Card } from './cards.jsx';
import { Film } from './Film.jsx';
import demo from '../examples/demo-props.json';

// Every frame is a pure function of the frame number (plan rule): no Date, no random, no timers.
const Spike = () => <AbsoluteFill style={{ background: '#20324a' }}><Card kind="title" title="DAY 1" dur={90} /></AbsoluteFill>;
// fps, size and length come from the props, so --props can change them
const meta = ({ props }) => ({ fps: props.fps, width: props.width, height: props.height, durationInFrames: props.durationInFrames });

const Root = () => <>
  <Composition id="Spike" component={Spike} durationInFrames={90} fps={30} width={1080} height={1920} />
  <Composition id="Film" component={Film} defaultProps={demo} calculateMetadata={meta} durationInFrames={360} fps={30} width={1080} height={1920} />
</>;
registerRoot(Root);
