import React from 'react';
import {AbsoluteFill} from 'remotion';
import {Stage} from '../three/common';
import {KitchenBack, Counter, Water} from '../three/Kitchen';
import {Phone} from '../three/Phone';
import {Drips} from '../three/Props';
import {IAgo} from '../iago/IAgo';
import {poseAt, PoseKey} from '../iago/pose';
import {armsTo} from '../iago/reach';
import {Cam, camKF, project, V3} from '../lib/camera';
import {cue, scene, mouth, mouthAny, absT} from '../lib/audio';
import {clamp, easeBack, easeOut, kf, lerp} from '../lib/anim';
import {IAGO_AT, HAND_Z} from '../world';
import {Vignette, Flash, LogoText, Rays} from '../ui/overlays';
import {sp, off, TopHands, lc} from './util';

const cam0: Cam = {pos: [0, 1.05, 2.7], target: [0, 0.82, 0.15], fov: 36};
const cam1: Cam = {pos: [0.0, 0.92, 2.2], target: [0, 0.86, 0.1], fov: 34};
const cam2: Cam = {pos: [0.0, 0.98, 2.15], target: [0, 0.9, 0.08], fov: 34};

export const Scene2: React.FC<{t: number}> = ({t: tr}) => {
  const tf = lc('s2.freeze'), tl = lc('s2.logo');
  const t = Math.min(tr, tf); // congelamento
  const ta = absT('s2', t);
  const cam = camKF(t, [[0, cam0], [0.9, cam1], [tf, cam2]]);
  const k = clamp(t / 0.9); const e = easeOut(k);
  const sway = Math.sin(t * 2.4) * 0.008;
  const held: V3 = [0.3 + sway, 0.66, HAND_Z];
  const phone: V3 = [lerp(0.02, held[0], e), lerp(0.28, held[1], e) + 0.03 * Math.sin(k * 3.14), lerp(0.62, held[2], e)];
  const keys: PoseKey[] = [
    [0, {expr: 'worried', lean: 16, pitch: 1, sweat: 1, hTilt: 4, y: 8}],
    [0.8, {expr: 'worried', lean: 5, pitch: 0.7, sweat: 1, hTilt: 0, y: 0}],
    [lc('s2.lookcam'), {expr: 'scared', lean: 0, pitch: 0, yaw: 0, sweat: 1, hTilt: -3, eye: 1.15}],
    [1.5, {expr: 'scared', lean: -3, pitch: -0.1, hTilt: 3}],
    [tf, {expr: 'scared', lean: -4, pitch: -0.1, hTilt: 4, sweat: 1}],
  ];
  let pose = poseAt(t, keys);
  const w = sp(cam, [0, 0.5, 0.62]); const hp = project(cam, held); const pp = project(cam, phone);
  const hipL = sp(cam, [-0.2, 0.52, HAND_Z]);
  const L: [number, number] = t < 0.8 ? [pp.x - 0.075 * pp.s, pp.y + 0.05 * pp.s] : [lerp(pp.x - 0.075 * pp.s, hipL[0], easeOut(clamp((t - 0.8) / 0.4))), lerp(pp.y + 0.05 * pp.s, hipL[1], easeOut(clamp((t - 0.8) / 0.4)))];
  const R: [number, number] = [pp.x + 0.0 * pp.s, pp.y + 0.07 * pp.s];
  pose = armsTo({...pose, lHand: t < 0.8 ? 'grip' : 'open', rHand: 'grip'}, cam, IAGO_AT, L, R, {elbowL: 1, elbowR: 1});
  const m = mouth('eagora1', ta);
  const qm = tr >= tf ? easeBack(clamp((tr - tf) / 0.35)) : 0;
  const p2 = {...pose, qmark: qm, sparks: qm};
  const flash = tr >= tf ? Math.max(0, 0.55 - (tr - tf) * 3) : 0;
  const logoK = clamp((tr - tl) / 0.45);
  const iris = clamp((tr - tl) / 0.5);
  return (
    <Stage cam={cam}
      back={<KitchenBack t={t} />}
      chars={<IAgo cam={cam} at={IAGO_AT} pose={p2} t={t} mouth={m} />}
      front={<><Counter t={t}><Water t0={-1} t={0} /></Counter>
        <Phone position={phone} rotation={[-0.1, -0.25, -0.08]} scale={0.9} screen="glitch" wet={1} t={t} glow={0.6} />
        <Drips t={t} origin={[phone[0], phone[1] - 0.14, phone[2]]} floorY={0.5} t0={0.9} rate={0.2} /></>}
      tops={<TopHands cam={cam} pose={pose} t={t} />}
      overlay={<>
        <Vignette a={0.4} />
        <Flash a={flash} />
        {tr >= tl && <>
          <AbsoluteFill style={{background: '#0d0d0d', clipPath: `circle(${iris * 160}% at 50% 46%)`}} />
          <AbsoluteFill style={{opacity: iris}}><Rays t={tr} a={0.3} /></AbsoluteFill>
          <AbsoluteFill style={{alignItems: 'center', justifyContent: 'center', transform: `translateY(-70px) scale(${easeBack(logoK) * (1 + 0.02 * Math.sin(tr * 6))}) rotate(${(1 - logoK) * -8}deg)`, opacity: logoK, display: 'flex'}}><LogoText size={215} /></AbsoluteFill>
        </>}
      </>}
    />
  );
};
