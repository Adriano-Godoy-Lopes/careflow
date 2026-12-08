import React from 'react';
import {Stage} from '../three/common';
import {TOD, TodLights} from '../three/world/kit';
import {StreetSet} from '../three/world/City';
import {IAgo} from '../iago/IAgo';
import {poseAt} from '../iago/pose';
import {Cam} from '../lib/camera';
import {Grade} from './ui';

export const ThumbP01: React.FC = () => {
  const N = {...TOD.night, off: true, lamp: 0}; const cam: Cam = {pos: [0.0, 0.95, 3.4], target: [0.1, 0.95, -6], fov: 36};
  const pose = poseAt(0, [[0, {expr: 'scared', sweat: 0.8, hTilt: 4}]]);
  return (
    <Stage cam={cam} lights={<TodLights tod={{...N, ambI: 0.4, keyI: 0.5}} extra={<pointLight position={[0.35, 0.9, -5.6]} intensity={2.6} distance={5} color="#ffc660" />} />}
      back={<StreetSet tod={N} building lit={1} />}
      chars={<IAgo cam={cam} at={[-0.25, 0, 0.3]} pose={pose} t={0} back logo pack />}
      overlay={<><Grade dark={0.75} tint="rgba(60,80,190,0.1)" />
        <div style={{position: 'absolute', top: 110, left: 0, right: 0, textAlign: 'center', fontFamily: 'Montserrat', fontWeight: 900, fontSize: 58, color: '#FFC107', WebkitTextStroke: '12px #000', paintOrder: 'stroke fill', letterSpacing: 2}}>IAGO: SOZINHO NO MUNDO</div>
        <div style={{position: 'absolute', top: 1180, left: 40, right: 40, textAlign: 'center', fontFamily: 'Montserrat', fontWeight: 900, fontStyle: 'italic', fontSize: 92, lineHeight: 1.02, color: '#fff', WebkitTextStroke: '18px #000', paintOrder: 'stroke fill', textShadow: '0 10px 0 #000', textTransform: 'uppercase'}}>O DIA EM QUE <span style={{color: '#FFC107'}}>TODOS DESAPARECERAM</span></div>
        <div style={{position: 'absolute', top: 1640, left: 0, right: 0, textAlign: 'center', fontFamily: 'Montserrat', fontWeight: 900, fontSize: 72, color: '#0d0d0d', background: '#FFC107', margin: '0 200px', padding: '10px 0', borderRadius: 24}}>PARTE 01</div></>} />
  );
};
