import React from 'react';
import {AbsoluteFill} from 'remotion';
import {Stage} from './three/common';
import {KitchenBack, Counter, Water, Splash} from './three/Kitchen';
import {Phone} from './three/Phone';
import {IAgo} from './iago/IAgo';
import {poseAt} from './iago/pose';
import {armsTo} from './iago/reach';
import {Cam, project, V3} from './lib/camera';
import {IAGO_AT} from './world';
import {LogoText, Vignette} from './ui/overlays';
import {TopHands} from './scenes/util';

export const Thumbnail: React.FC = () => {
  const cam: Cam = {pos: [0, 0.98, 2.35], target: [0, 0.78, 0.1], fov: 36}; const t = 1.2;
  let pose = poseAt(0, [[0, {expr: 'scared', lean: 6, pitch: -0.1, sweat: 1, hTilt: 5, eye: 1.2}]]);
  const ph: V3 = [0.0, 0.62, 0.3]; const pp = project(cam, ph);
  pose = armsTo({...pose, lHand: 'grip', rHand: 'grip', mOpen: 1}, cam, IAGO_AT, [pp.x - 0.08 * pp.s, pp.y + 0.05 * pp.s], [pp.x + 0.08 * pp.s, pp.y + 0.05 * pp.s]);
  return (
    <Stage cam={cam}
      back={<KitchenBack t={t} />}
      chars={<IAgo cam={cam} at={IAGO_AT} pose={{...pose, qmark: 1, sparks: 1}} t={t} />}
      front={<><Counter t={t}><Water t0={-1} t={0} /><Splash tau={0.22} origin={[0.02, 0.5, 0.62]} power={1.4} /></Counter><Phone position={ph} rotation={[-0.1, 0.2, 0.04]} scale={0.9} screen="glitch" wet={1} t={t} glow={0.7} /></>}
      tops={<TopHands cam={cam} pose={pose} t={t} />}
      overlay={<><Vignette a={0.55} />
        <div style={{position: 'absolute', top: 120, left: 0, right: 0, textAlign: 'center'}}><LogoText size={190} /></div>
        <div style={{position: 'absolute', top: 1340, left: 40, right: 40, textAlign: 'center', fontFamily: 'Montserrat', fontWeight: 900, fontStyle: 'italic', fontSize: 104, lineHeight: 1.02, color: '#fff', WebkitTextStroke: '16px #000', paintOrder: 'stroke fill', textShadow: '0 10px 0 #000', textTransform: 'uppercase'}}>
          MEU CELULAR <span style={{color: '#FFC107'}}>CAIU NA ÁGUA!</span></div>
        <div style={{position: 'absolute', top: 1660, left: 0, right: 0, textAlign: 'center', fontFamily: 'Montserrat', fontWeight: 900, fontStyle: 'italic', fontSize: 76, color: '#0d0d0d', background: '#FFC107', margin: '0 120px', padding: '10px 0', borderRadius: 24, transform: 'rotate(-2deg)'}}>E AGORA?</div>
      </>} />
  );
};
