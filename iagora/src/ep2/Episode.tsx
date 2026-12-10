import React from 'react';
import {AbsoluteFill, Audio, Sequence, staticFile, useCurrentFrame} from 'remotion';
import {E, FPS, C} from './audio';
import {Subtitles, VoteOverlay, ResultCard, Fade} from './ui';
import {FontGate} from '../three/common';
import {Vinheta2Inner} from '../Vinheta2';
import {E1, E2, E4, E5, E6, E7, E8} from './Scenes';

const SC: Record<string, React.FC<{t: number}>> = {e1: E1, e2: E2, e3: ({t}) => <Vinheta2Inner t={t} />, e4: E4, e5: E5, e6: E6, e7: E7, e8: E8};
const Local: React.FC<{id: string}> = ({id}) => { const f = useCurrentFrame(); const S = SC[id]; return S ? <S t={f / FPS} /> : null; };
export const EP2Episode: React.FC = () => <FontGate><Inner /></FontGate>;
const Inner: React.FC = () => {
  const frame = useCurrentFrame(); const ta = frame / FPS;
  return (
    <AbsoluteFill style={{background: '#000'}}>
      {E.scenes.map((s) => <Sequence key={s.id} from={Math.round(s.start * FPS)} durationInFrames={Math.round(s.dur * FPS)}><Local id={s.id} /></Sequence>)}
      {ta < C.vignette || ta > C.vignette + 6.0 ? <Subtitles ta={ta} /> : null}
      <ResultCard ta={ta} />
      <VoteOverlay ta={ta} />
      <Fade a={ta >= C.black ? 1 : 0} />
      <Audio src={staticFile('audio/ep2/mix.wav')} />
    </AbsoluteFill>
  );
};
