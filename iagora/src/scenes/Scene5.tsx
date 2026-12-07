import React from 'react';
import {Stage} from '../three/common';
import {KitchenBack, Counter, Water} from '../three/Kitchen';
import {Phone, PhoneCase} from '../three/Phone';
import {Towel, Stand, Wind, Drips, Sparkle} from '../three/Props';
import {IAgo} from '../iago/IAgo';
import {poseAt, PoseKey} from '../iago/pose';
import {armsTo} from '../iago/reach';
import {Cam, camKF, project, V3} from '../lib/camera';
import {lerp, kf, clamp, easeOut, easeBack, damped} from '../lib/anim';
import {IAGO_AT, HAND_Z} from '../world';
import {Vignette, TitleCard} from '../ui/overlays';
import {TopHands, lc} from './util';

const camA: Cam = {pos: [0, 0.98, 2.5], target: [0, 0.84, 0.1], fov: 36};
const camB: Cam = {pos: [0.0, 0.92, 2.1], target: [0, 0.82, 0.2], fov: 36};

export const Scene5: React.FC<{t: number}> = ({t}) => {
  const tCase = lc('s5.case'), tTitle = lc('s5.title'), tWipe = lc('s5.wipe'), tWipeEnd = lc('s5.wipe_end'), tStand = lc('s5.stand');
  const cam = camKF(t, [[0, camA], [3, camB], [tStand, camB], [tStand + 1, camA], [10, camA]]);
  const standP: V3 = [0.3, 0.525, 0.62];
  const onStand = t > tStand + 0.45;
  const place = clamp((t - tStand) / 0.45);
  const held: V3 = [-0.02 + Math.sin(t * 2) * 0.006, 0.62, HAND_Z + 0.02];
  const phone: V3 = onStand ? [standP[0], standP[1] + 0.17, standP[2] - 0.045] : [lerp(held[0], standP[0], easeOut(place)), lerp(held[1], standP[1] + 0.17, easeOut(place)), lerp(held[2], standP[2] - 0.045, easeOut(place))];
  const phoneRot: [number, number, number] = onStand ? [-0.25, 0, 0] : [-0.1, 0.2, 0.03];
  // capinha: sai voando e cai no balcao
  const cu = t - tCase; let caseOff: [number, number, number] = [0, 0, 0], caseRot: [number, number, number] = [0, 0, 0], showCase = t < tCase + 1.8;
  const caseWorld: V3 = [0, 0, 0];
  let caseGone = false;
  if (cu > 0) { const g = clamp(cu / 0.5); caseOff = [-0.35 * g, 0.18 * Math.sin(g * Math.PI) - 0.5 * 9 * Math.max(0, cu - 0.4) ** 2 * 0.0 - Math.max(0, cu - 0.3) * 0.4, 0.2 * g]; caseRot = [cu * 3, cu * 5, cu * 4]; if (cu > 0.9) caseGone = true; }
  const wiping = t >= tWipe && t < tWipeEnd + 0.4;
  const wk = clamp((t - tWipe) / 0.3) * (1 - clamp((t - tWipeEnd) / 0.4));
  const towelP: V3 = [held[0] + Math.sin((t - tWipe) * 9) * 0.06 * wk + lerp(0.35, 0, clamp((t - tCase - 0.6) / 0.5)) * (t < tWipe ? 1 : 0), held[1] - 0.02 + Math.sin((t - tWipe) * 4.5) * 0.03 * wk, held[2] + 0.04];
  const towelVisible = t > tCase + 0.4 && t < tStand + 0.3;
  const towelRest: V3 = [0.6, 0.508, 0.6];
  const keys: PoseKey[] = [
    [0, {expr: 'worried', lean: 2, pitch: 0.7, sweat: 0.6}],
    [tCase - 0.2, {expr: 'thinking', lean: 3, pitch: 0.8, yaw: 0.2}],
    [tCase + 0.4, {expr: 'surprised', lean: -4, pitch: 0.2}],
    [tCase + 1.1, {expr: 'happy', lean: 4, pitch: 0.7, yaw: 0.3}],
    [tWipe + 0.5, {expr: 'happy', lean: 4, pitch: 0.8, hTilt: -3}],
    [tWipeEnd, {expr: 'excited', lean: 3, pitch: 0.7, hTilt: 3}],
    [tStand + 0.4, {expr: 'relieved', lean: 8, pitch: 0.8, sweat: 0}],
    [tStand + 1.3, {expr: 'happy', lean: 0, pitch: -0.1, yaw: 0, hTilt: 0}],
    [9.0, {expr: 'happy', lean: -1, pitch: -0.1, hTilt: 2}],
  ];
  let pose = poseAt(t, keys);
  const pp = project(cam, phone); const tw = project(cam, towelP);
  let L: [number, number] = [pp.x - 0.08 * pp.s, pp.y + 0.05 * pp.s]; let R: [number, number] = [pp.x + 0.085 * pp.s, pp.y + 0.04 * pp.s];
  let rHand: any = 'grip';
  if (t >= tCase - 0.2 && t < tCase + 0.5) { R = [pp.x + 0.2 * pp.s + 40 * Math.sin((t - tCase) * 14), pp.y - 0.08 * pp.s]; }
  if (t >= tCase + 0.5 && t < tStand) { const tr = project(cam, t < tWipe ? [lerp(towelRest[0], towelP[0], clamp((t - tCase - 0.5) / 0.6)), lerp(towelRest[1] + 0.05, towelP[1], clamp((t - tCase - 0.5) / 0.6)), towelP[2]] : towelP); R = [tr.x + 0.14 * tr.s * 0.6, tr.y + 0.08 * tr.s]; }
  if (t >= tStand) { const e = easeOut(clamp((t - tStand) / 0.45)); L = [pp.x - 0.08 * pp.s, pp.y + 0.05 * pp.s]; if (onStand) { const hh = project(cam, [-0.24, 0.78, HAND_Z]); const u2 = easeOut(clamp((t - tStand - 0.45) / 0.4)); const b0 = project(cam, [-0.1, 0.55, HAND_Z]); L = [lerp(b0.x, hh.x, u2), lerp(b0.y, hh.y, u2)]; } R = [pp.x + 0.1 * pp.s, pp.y + 0.05 * pp.s]; }
  pose = {...pose, lHand: onStand ? 'thumb' : 'grip', rHand: onStand ? 'point' : rHand};
  if (onStand) { const hh2 = project(cam, [standP[0] - 0.02, 0.84, HAND_Z + 0.1]); const u3 = easeOut(clamp((t - tStand - 0.6) / 0.4)); const b1 = project(cam, [0.12, 0.55, HAND_Z]); R = [lerp(b1.x, hh2.x, u3), lerp(b1.y, hh2.y, u3)]; }
  pose = armsTo(pose, cam, IAGO_AT, L, R, {elbowL: 1, elbowR: 1});
  const droplets = wiping;
  return (
    <Stage cam={cam}
      back={<KitchenBack t={t} />}
      chars={<IAgo cam={cam} at={IAGO_AT} pose={pose} t={t} />}
      front={<><Counter t={t}><Water t0={-1} t={0} />{t > tStand - 0.2 && <Stand position={standP} />}
        {!towelVisible && !caseGone && t > tCase + 0.9 && <></>}
        {(t < tCase + 0.4 || t > tStand + 0.3) && <Towel position={towelRest} rotation={[-Math.PI / 2, 0, 0.3]} t={0} amp={0.2} />}
        {caseGone && <PhoneCase position={[-0.36, 0.508, 0.66]} rotation={[-Math.PI / 2, 0, 0.5]} scale={0.9} />}
      </Counter>
        <Phone position={phone} rotation={phoneRot} scale={0.9} screen="off" showCase={!caseGone} caseOff={caseOff} caseRot={caseRot} t={t} wet={onStand ? 0.15 : t > tWipe ? 0.3 : 0.6} />
        {towelVisible && <Towel position={towelP} rotation={[0.1, 0, Math.sin((t - tWipe) * 9) * 0.25 * wk]} t={t} amp={wiping ? 1.3 : 0.5} />}
        {wiping && <Drips t={t} origin={[phone[0] + Math.sin((t - tWipe) * 9) * 0.1, phone[1] - 0.1, phone[2] + 0.02]} floorY={0.5} t0={tWipe} t1={tWipeEnd} rate={0.15} />}
        <Wind t={t} t0={tStand} center={[standP[0], standP[1] + 0.17, standP[2]]} />
        {onStand && [0, 1, 2].map((i) => <Sparkle key={i} position={[standP[0] + (i - 1) * 0.07, standP[1] + 0.2 + 0.1 * ((t * 0.7 + i * 0.3) % 1), standP[2] + 0.04]} t={t + i} s={0.6} color="#fff" />)}</>}
      tops={<TopHands cam={cam} pose={pose} t={t} />}
      overlay={<><Vignette a={0.4} /><TitleCard n="2." text="SEQUE POR FORA" t={t} t0={tTitle} out={tStand + 0.3} /><TitleCard n="3." text="DEIXE SECAR" t={t} t0={tStand + 0.5} /></>}
    />
  );
};
