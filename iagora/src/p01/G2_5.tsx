import React from 'react';
import {Stage} from '../three/common';
import {BedroomBack, BedFront, WIN_X} from '../three/world/Bedroom';
import {BathroomBack, SinkFront, Toothbrush} from '../three/world/Bathroom';
import {TOD, TodLights} from '../three/world/kit';
import {IAgo} from '../iago/IAgo';
import {poseAt, PoseKey} from '../iago/pose';
import {armsTo} from '../iago/reach';
import {Cam, camKF, project, V3} from '../lib/camera';
import {clamp, easeInOut, easeOut, lerp} from '../lib/anim';
import {pscene, iagoMouth} from './audio';
import {Grade} from './ui';
import {LockScreen, CallScreen} from './PhoneUI';
import {walkLegs} from './util';

/** CENA 4a — SEM RESPOSTAS (tela do celular em detalhe, sem mensagens) : 6.3 a 7.7 s */
export const G2: React.FC<{t: number}> = ({t}) => {
  const ta = pscene('p2').start + t;
  const cam: Cam = {pos: [0.0, 1.0, 1.7], target: [-0.1, 0.8, -0.4], fov: 34};
  const at: V3 = [-0.3, -0.15, -0.2];
  const keys: PoseKey[] = [[0, {expr: 'worried', yaw: 0.7, pitch: 0.2, lean: 4}], [1.4, {expr: 'worried', yaw: 0.8, hTilt: 5, sweat: 0.4}]];
  const pose = {...poseAt(t, keys), lHand: 'open' as const, rHand: 'open' as const};
  return (
    <>
      <div style={{position: 'absolute', inset: 0, filter: 'blur(9px) brightness(0.75)'}}><Stage cam={cam} lights={<TodLights tod={{...TOD.morning, ambI: 0.5}} />} back={<BedroomBack t={t} />} front={<BedFront t={t} />} /></div>
      <div style={{position: 'absolute', inset: 0}}><Stage cam={cam} bg="transparent" lights={<></>} chars={<IAgo cam={cam} at={at} pose={pose} t={t} mouth={iagoMouth(ta)} scaleMul={1.45} logo />} /></div>
      <LockScreen t={t} />
      <Grade dark={0.6} />
    </>
  );
};

/** CENA 2 — ALGO ESTA ERRADO (IAgo olha a cidade pela janela; de costas) : 7.7 a 10.0 s */
export const G3: React.FC<{t: number}> = ({t}) => {
  const cam = camKF(t, [[0, {pos: [WIN_X - 0.1, 1.0, 3.2], target: [WIN_X, 0.92, -1.1], fov: 38}], [2.3, {pos: [WIN_X, 0.98, 2.1], target: [WIN_X, 0.98, -1.1], fov: 36}]]);
  const at: V3 = [WIN_X, 0.02, -0.55];
  const keys: PoseKey[] = [[0, {expr: 'worried', lean: 2, yaw: 0, hTilt: 0}], [1.2, {expr: 'worried', lean: 4, hTilt: 3}], [2.3, {expr: 'worried', lean: 6, hTilt: -3}]];
  let pose = poseAt(t, keys);
  // mao espalmada no vidro (ultimo segundo)
  const u = easeInOut(clamp((t - 0.9) / 0.6));
  const glass = project(cam, [WIN_X + 0.14, 1.02, -1.0]); const hip = project(cam, [WIN_X + 0.1, 0.55, -0.5]);
  pose = {...pose, lHand: 'open', rHand: 'flat'};
  pose = armsTo(pose, cam, at, null, [lerp(hip.x, glass.x, u), lerp(hip.y, glass.y, u)], {elbowR: 1});
  return (
    <Stage cam={cam} lights={<TodLights tod={{...TOD.morning, ambI: 0.5}} extra={<pointLight position={[WIN_X, 1.2, -0.9]} intensity={2.2} distance={4} color="#ffd9a0" />} />}
      back={<BedroomBack t={t} light={1} />}
      chars={<IAgo cam={cam} at={at} pose={pose} t={t} back />}
      overlay={<Grade dark={0.5} tint="rgba(255,170,90,0.1)" />}
    />
  );
};

/** CENA 3 — A ROTINA (escovando os dentes) : 10.0 a 12.2 s */
export const G4: React.FC<{t: number}> = ({t}) => {
  const ta = pscene('p4').start + t;
  const cam = camKF(t, [[0, {pos: [0.05, 1.1, 3.9], target: [0, 0.75, -0.2], fov: 34}], [2.2, {pos: [0.0, 1.05, 3.2], target: [0, 0.8, -0.2], fov: 32}]]);
  const at: V3 = [0, 0.0, -0.4];
  const brushing = t < 0.45;
  const keys: PoseKey[] = [
    [0, {expr: 'neutral', lean: 0, pitch: 0.2}], [0.4, {expr: 'neutral', yaw: 0}], [0.55, {expr: 'surprised', yaw: -0.6, hTilt: 5}], [1.2, {expr: 'worried', yaw: 0.7, hTilt: -4, sweat: 0.4}], [2.2, {expr: 'scared', yaw: -0.4, lean: 3, sweat: 0.7}]];
  let pose = poseAt(t, keys);
  const mth = project(cam, [0.04, 0.88, -0.2]); const hip = project(cam, [-0.15, 0.5, -0.2]);
  const sc = brushing ? Math.sin(t * 30) * 0.03 : 0;
  const bp: V3 = brushing ? [0.05 + sc, 0.87, -0.1] : [0.08 + Math.min(1, (t - 0.45) * 2) * 0.1, 0.87 - Math.min(0.2, (t - 0.45) * 0.3), -0.1];
  const bpS = project(cam, bp);
  pose = {...pose, lHand: 'open', rHand: 'grip'};
  pose = armsTo(pose, cam, at, [hip.x, hip.y], [bpS.x + 0.07 * bpS.s, bpS.y + 0.05 * bpS.s], {elbowR: 1});
  return (
    <Stage cam={cam} lights={<TodLights tod={{...TOD.noon, ambI: 0.7}} />}
      back={<BathroomBack t={t} />}
      chars={<IAgo cam={cam} at={at} pose={pose} t={t} mouth={iagoMouth(ta)} logo />}
      front={<><SinkFront /><Toothbrush p={bp} rot={[0, 0, -0.1]} foam={brushing ? 0.6 : 0.1} /></>}
      overlay={<Grade dark={0.45} />}
    />
  );
};

/** CENA 4b — SEM RESPOSTAS (tentando ligar) : 12.2 a 15.0 s */
export const G5: React.FC<{t: number}> = ({t}) => {
  const ta = pscene('p5').start + t;
  const cam: Cam = {pos: [0.0, 1.0, 1.7], target: [-0.1, 0.8, -0.4], fov: 34};
  const at: V3 = [-0.3, -0.15, -0.2];
  const keys: PoseKey[] = [[0, {expr: 'worried', yaw: 0.7, pitch: 0.2}], [1.0, {expr: 'confused', yaw: 0.8, hTilt: 5}], [2.0, {expr: 'scared', yaw: 0.8, hTilt: 6, sweat: 0.8}], [2.8, {expr: 'scared', yaw: 0.7, sweat: 1}]];
  const pose = {...poseAt(t, keys), lHand: 'open' as const, rHand: 'open' as const};
  return (
    <>
      <div style={{position: 'absolute', inset: 0, filter: 'blur(9px) brightness(0.7)'}}><Stage cam={cam} lights={<TodLights tod={{...TOD.morning, ambI: 0.5}} />} back={<BedroomBack t={t} />} front={<BedFront t={t} />} /></div>
      <div style={{position: 'absolute', inset: 0}}><Stage cam={cam} bg="transparent" lights={<></>} chars={<IAgo cam={cam} at={at} pose={pose} t={t} mouth={iagoMouth(ta)} scaleMul={1.45} logo />} /></div>
      <CallScreen t={t} />
      <Grade dark={0.6} />
    </>
  );
};
