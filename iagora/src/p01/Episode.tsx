import React from 'react';
import {AbsoluteFill, Audio, Sequence, staticFile, useCurrentFrame} from 'remotion';
import {P, FPS, pscene} from './audio';
import {P01Subtitles, Fade} from './ui';
import {FontGate} from '../three/common';
import {G1} from './G1_Bedroom';
import {G2, G3, G4, G5} from './G2_5';
import {ChoiceOverlay} from './Choice';
import {G6, G7, G8, G9, G10, G11} from './G6_11';

const SC: Record<string, React.FC<{t: number}>> = {p1: G1, p2: G2, p3: G3, p4: G4, p5: G5, p6: G6, p7: G7, p8: G8, p9: G9, p10: G10, p11: G11};
const Local: React.FC<{id: string}> = ({id}) => { const f = useCurrentFrame(); const C = SC[id]; return C ? <C t={f / FPS} /> : null; };
export const P01Episode: React.FC = () => <FontGate><Inner /></FontGate>;
const Inner: React.FC = () => {
  const frame = useCurrentFrame(); const ta = frame / FPS;
  return (
    <AbsoluteFill style={{background: '#000'}}>
      {P.scenes.map((s) => <Sequence key={s.id} from={Math.round(s.start * FPS)} durationInFrames={Math.round(s.dur * FPS)}><Local id={s.id} /></Sequence>)}
      <P01Subtitles ta={ta} />
      <ChoiceOverlay ta={ta} total={P.total} />
      <Fade a={Math.max(0, 1 - ta / 0.4) * 0 + Math.max(0, (ta - (P.total - 1.4)) / 1.4)} />
      <Audio src={staticFile('audio/p01/mix.wav')} />
    </AbsoluteFill>
  );
};
