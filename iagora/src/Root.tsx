import React from 'react';
import {Composition, useCurrentFrame} from 'remotion';
import {Episode} from './Episode';
import {Scene1} from './scenes/Scene1';
import {Scene2} from './scenes/Scene2';
import {Scene3} from './scenes/Scene3';
import {Scene4} from './scenes/Scene4';
import {Scene5} from './scenes/Scene5';
import {Scene6} from './scenes/Scene6';
import {Scene7} from './scenes/Scene7';
import {Scene8} from './scenes/Scene8';
import {Thumbnail} from './Thumbnail';
import {ThumbP01} from './p01/Thumb';
import {FPS, scene, TOTAL_FRAMES} from './lib/audio';
import {FontGate} from './three/common';
import {P01Episode} from './p01/Episode';
import {P_FRAMES} from './p01/audio';
import {Vinheta, VINHETA_FPS, VINHETA_DUR} from './Vinheta';
import {Vinheta2, VINHETA2_DUR} from './Vinheta2';
import {EP2Episode} from './ep2/Episode';
import {E_FRAMES} from './ep2/audio';

const mk = (C: React.FC<{t: number}>) => () => { const f = useCurrentFrame(); return <FontGate><C t={f / FPS} /></FontGate>; };
const S = [['S1', Scene1, 's1'], ['S2', Scene2, 's2'], ['S3', Scene3, 's3'], ['S4', Scene4, 's4'], ['S5', Scene5, 's5'], ['S6', Scene6, 's6'], ['S7', Scene7, 's7'], ['S8', Scene8, 's8']] as const;
export const Root = () => <>
  <Composition id="Episode" component={Episode} width={1080} height={1920} fps={FPS} durationInFrames={TOTAL_FRAMES} />
  {S.map(([id, C, sid]) => <Composition key={id} id={id} component={mk(C)} width={1080} height={1920} fps={FPS} durationInFrames={Math.round(scene(sid).dur * FPS)} />)}
  <Composition id="OUH-EP002" component={EP2Episode} width={1080} height={1920} fps={30} durationInFrames={E_FRAMES} />
  <Composition id="Vinheta2" component={Vinheta2} width={1080} height={1920} fps={VINHETA_FPS} durationInFrames={Math.round(VINHETA2_DUR * VINHETA_FPS)} />
  <Composition id="Vinheta" component={Vinheta} width={1080} height={1920} fps={VINHETA_FPS} durationInFrames={Math.round(VINHETA_DUR * VINHETA_FPS)} />
  <Composition id="SozinhoP01" component={P01Episode} width={1080} height={1920} fps={30} durationInFrames={P_FRAMES} />
  <Composition id="ThumbP01" component={() => <FontGate><ThumbP01 /></FontGate>} width={1080} height={1920} fps={FPS} durationInFrames={1} />
  <Composition id="Thumbnail" component={() => <FontGate><Thumbnail /></FontGate>} width={1080} height={1920} fps={FPS} durationInFrames={1} />
</>;
