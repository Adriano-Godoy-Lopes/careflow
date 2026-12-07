import React from 'react';
import {AbsoluteFill, Audio, Sequence, staticFile, useCurrentFrame} from 'remotion';
import {A, FPS, scene, warp} from './lib/audio';
import {Scene1} from './scenes/Scene1';
import {Scene2} from './scenes/Scene2';
import {Scene3} from './scenes/Scene3';
import {Scene4} from './scenes/Scene4';
import {Scene5} from './scenes/Scene5';
import {Scene6} from './scenes/Scene6';
import {Scene7} from './scenes/Scene7';
import {Scene8} from './scenes/Scene8';
import {Subtitles, SpeakerChip} from './ui/Subtitles';
import {clamp} from './lib/anim';
import {FontGate} from './three/common';

const SC: Record<string, React.FC<{t: number}>> = {s1: Scene1, s2: Scene2, s3: Scene3, s4: Scene4, s5: Scene5, s6: Scene6, s7: Scene7, s8: Scene8};
const Local: React.FC<{id: string}> = ({id}) => { const f = useCurrentFrame(); const C = SC[id]; return <C t={warp(id, f / FPS)} />; };
/** transicao: faixa amarela diagonal cobre o corte */
const Wipe: React.FC<{frame: number; at: number}> = ({frame, at}) => {
  const d = frame - at; if (d < -5 || d > 5) return null;
  const x = d < 0 ? -120 + (d + 5) / 5 * 120 : (d / 5) * 130; // %
  return <div style={{position: 'absolute', top: -200, bottom: -200, width: '140%', left: `${x - 20}%`, background: '#FFC107', transform: 'skewX(-14deg)', boxShadow: '-40px 0 0 #0d0d0d, 40px 0 0 #0d0d0d'}} />;
};
export const Episode: React.FC = () => <FontGate><EpisodeInner /></FontGate>;
const EpisodeInner: React.FC = () => {
  const frame = useCurrentFrame(); const ta = frame / FPS;
  return (
    <AbsoluteFill style={{background: '#0d0d0d'}}>
      {A.scenes.map((s) => <Sequence key={s.id} from={Math.round(s.start * FPS)} durationInFrames={Math.round(s.dur * FPS)}><Local id={s.id} /></Sequence>)}
      {A.scenes.slice(1).map((s) => <Wipe key={s.id} frame={frame} at={Math.round(s.start * FPS)} />)}
      <SpeakerChip ta={ta} />
      <Subtitles ta={ta} />
      <Audio src={staticFile('audio/mix.wav')} />
    </AbsoluteFill>
  );
};
