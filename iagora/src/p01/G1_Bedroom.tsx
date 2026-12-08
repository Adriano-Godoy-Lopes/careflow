import React from 'react';
import {Stage} from '../three/common';
import {BedroomBack, BedFront} from '../three/world/Bedroom';
import {TOD, TodLights} from '../three/world/kit';
import {IAgo} from '../iago/IAgo';
import {poseAt, PoseKey} from '../iago/pose';
import {armsTo} from '../iago/reach';
import {Cam, camKF, project, V3} from '../lib/camera';
import {clamp, easeInOut, easeOut, lerp} from '../lib/anim';
import {pscene, iagoMouth} from './audio';
import {Grade} from './ui';

const camA: Cam = {pos: [-0.05, 1.3, 4.0], target: [-0.05, 0.62, -0.4], fov: 36};
const camB: Cam = {pos: [0.1, 1.0, 2.7], target: [-0.1, 0.78, -0.4], fov: 34};
const camC: Cam = {pos: [0.2, 0.95, 2.2], target: [0.0, 0.82, -0.4], fov: 33};
const CLOCK: V3 = [1.35, 0.42, -0.8];

/** CENA 1 + 2 — O DESPERTAR / ALGO ESTA ERRADO (0 a 6.3 s) */
export const G1: React.FC<{t: number}> = ({t}) => {
  const ta = pscene('p1').start + t;
  const cam = camKF(t, [[0, camA], [1.6, camA], [3.2, camB], [4.4, camB], [6.3, camC]]);
  const ring = t < 1.55 ? 1 : 0;
  // deitado -> senta
  const sit = easeInOut(clamp((t - 1.75) / 0.8));
  const lying = 1 - sit;
  const at: V3 = [lerp(0.5, -0.12, sit), lerp(0.5, 0.2, easeOut(sit)), -0.3];
  const keys: PoseKey[] = [
    [0, {expr: 'relieved', lean: 0, rot: 0, hTilt: -4}],
    [1.2, {expr: 'relieved', hTilt: -4}],
    [1.6, {expr: 'confused', eye: 0.5, hTilt: 0}],
    [2.5, {expr: 'happy', eye: 0.3, mOpen: 0.9, smile: 0.3, lean: -4, pitch: -0.3}],   // bocejo
    [3.0, {expr: 'neutral', eye: 1, lean: 0, yaw: -0.6, hTilt: 3}],
    [3.5, {expr: 'confused', yaw: 0.6, hTilt: -4}],
    [4.0, {expr: 'worried', yaw: 0.0, hTilt: 0, pitch: 0.2}],
    [4.7, {expr: 'thinking', yaw: 0.9, ex: 6, hTilt: -3}],
    [5.6, {expr: 'worried', yaw: 0.9, lean: 3}],
    [6.3, {expr: 'worried', yaw: 0.3, lean: 5}],
  ];
  let pose = poseAt(t, keys);
  pose = {...pose, rot: -84 * lying, lHand: 'open', rHand: 'open'};
  // bracos: soneca -> tapa no despertador -> espreguica -> maos no colo
  let L: [number, number] | null = null, R: [number, number] | null = null;
  const clk = project(cam, CLOCK);
  if (t >= 0.9 && t < 1.85) { const k = easeInOut(clamp((t - 0.9) / 0.4)); const back = easeInOut(clamp((t - 1.5) / 0.35)); const rest = project(cam, [at[0] + 0.1, 0.5, -0.1]); R = [lerp(rest.x, clk.x, k * (1 - back)) + 0, lerp(rest.y, clk.y - 40, k * (1 - back))]; pose = {...pose, rHand: 'flat'}; }
  else if (t >= 2.1 && t < 3.0) { const u = Math.sin(clamp((t - 2.1) / 0.9) * Math.PI); const hd = project(cam, [at[0], 1.15, -0.2]); const sh = project(cam, [at[0], 0.7, -0.2]); L = [lerp(sh.x - 70, hd.x - 120, u), lerp(sh.y + 60, hd.y - 60, u)]; R = [lerp(sh.x + 70, hd.x + 120, u), lerp(sh.y + 60, hd.y - 60, u)]; }
  pose = armsTo(pose, cam, at, L, R, {elbowL: 1, elbowR: 1});
  const light = TOD.morning;
  return (
    <Stage cam={cam} lights={<TodLights tod={{...light, ambI: 0.55}} extra={<pointLight position={[0.9, 1.2, -0.6]} intensity={2.2} distance={4} color="#ffd9a0" />} />}
      back={<BedroomBack t={t} ring={ring} />}
      chars={<IAgo cam={cam} at={at} pose={pose} t={t} mouth={iagoMouth(ta)} logo />}
      front={<BedFront t={t} />}
      overlay={<Grade dark={0.5} tint="rgba(255,170,90,0.12)" />}
    />
  );
};
