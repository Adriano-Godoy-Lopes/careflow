import React from 'react';
import {Stage} from '../three/common';
import {ShopExterior} from '../three/Shop';
import {Phone} from '../three/Phone';
import {IAgo} from '../iago/IAgo';
import {poseAt, PoseKey, REST} from '../iago/pose';
import {armsTo} from '../iago/reach';
import {Cam, camKF, project, V3} from '../lib/camera';
import {lerp, kf, clamp, easeOut, easeInOut, easeBack} from '../lib/anim';
import {HAND_Z} from '../world';
import {Vignette, TitleCard, Flash} from '../ui/overlays';
import {TopHands, lc} from './util';
import {ShopStage, TECH_AT, IA_SHOP_AT, IA_X, TE_X} from './Shop';
import {sp} from './util';

export const walkLegs = (t: number, rate = 1.9) => { const ph = t * Math.PI * 2 * rate; const s = Math.sin(ph); return {lhip: -3 + 7 * s, rhip: 3 + 7 * s, lknee: 52 * Math.max(0, s), rknee: 52 * Math.max(0, -s), y: -Math.abs(Math.cos(ph)) * 5 + 3}; };

export const Scene7: React.FC<{t: number}> = ({t}) => {
  const tDoor = lc('s7.door'), tTitle = lc('s7.title'), tHand = lc('s7.handoff'), tIns = lc('s7.inspect');
  return t < tDoor ? <Outside t={t} tTitle={tTitle} tDoor={tDoor} /> : <Inside t={t - tDoor} tl={t} tTitle={tTitle} tHand={tHand - tDoor} tIns={tIns - tDoor} />;
};

const Outside: React.FC<{t: number; tTitle: number; tDoor: number}> = ({t, tTitle, tDoor}) => {
  const x = lerp(-1.25, 0.55, easeInOut(clamp(t / (tDoor - 0.2))));
  const at: V3 = [x, 0, 0];
  const cam: Cam = {pos: [x * 0.7 + 0.1, 0.95, 3.0 - t * 0.04], target: [x * 0.8, 0.62, 0], fov: 36};
  const wl = walkLegs(t);
  const stopK = clamp((t - (tDoor - 0.6)) / 0.5);
  const keys: PoseKey[] = [[0, {expr: 'worried', lean: 4, pitch: 0.5, hTilt: 2, sweat: 0.5}], [tTitle, {expr: 'thinking', lean: 4, pitch: 0.4, yaw: 0.3}], [tDoor - 0.3, {expr: 'excited', lean: 3, pitch: 0.1, yaw: 0.5}]];
  let pose = poseAt(t, keys);
  pose = {...pose, ...wl, lhip: lerp(wl.lhip, -3, stopK), rhip: lerp(wl.rhip, 3, stopK), lknee: wl.lknee * (1 - stopK), rknee: wl.rknee * (1 - stopK), y: wl.y * (1 - stopK), lHand: 'grip', rHand: 'grip'};
  const phone: V3 = [x + Math.sin(t * Math.PI * 3.8) * 0.006, 0.52 + Math.abs(Math.cos(t * Math.PI * 3.8)) * 0.012, HAND_Z];
  const pp = project(cam, phone);
  pose = armsTo(pose, cam, at, [pp.x - 0.07 * pp.s, pp.y + 0.05 * pp.s], [pp.x + 0.075 * pp.s, pp.y + 0.05 * pp.s], {elbowL: 1, elbowR: 1});
  return (
    <Stage cam={cam}
      back={<ShopExterior t={t} />}
      chars={<IAgo cam={cam} at={at} pose={pose} t={t} />}
      front={<Phone position={phone} rotation={[-0.1, 0.25, 0.03]} scale={0.9} screen="off" wet={0.2} t={t} />}
      tops={<TopHands cam={cam} pose={pose} t={t} at={at} />}
      overlay={<><Vignette a={0.45} /><TitleCard n="4." text="PROCURE ASSISTÊNCIA" t={t} t0={tTitle} y={1090} /></>}
    />
  );
};

const camShop: Cam = {pos: [0.02, 1.0, 3.5], target: [0.02, 0.9, 0.05], fov: 36};
const camShop2: Cam = {pos: [0.02, 0.98, 3.1], target: [0.02, 0.9, 0.1], fov: 36};

const Inside: React.FC<{t: number; tl: number; tTitle: number; tHand: number; tIns: number}> = ({t, tl, tTitle, tHand, tIns}) => {
  const cam = camKF(t, [[0, camShop], [tHand + 0.4, camShop2], [6.2, camShop2]]);
  const k = easeInOut(clamp((t - tHand) / 0.7));
  const iaHold: V3 = [IA_X + 0.08, 0.6, HAND_Z + 0.08]; const techHold: V3 = [TE_X - 0.1, 0.64, HAND_Z + 0.08]; const inspect: V3 = [TE_X - 0.02, 0.74 + Math.sin(t * 2) * 0.01, HAND_Z + 0.12];
  const kIns = easeInOut(clamp((t - (tIns - 4.7 + 0.3)) / 0.8));
  let phone: V3 = iaHold;
  if (t >= tHand) phone = [lerp(iaHold[0], techHold[0], k), lerp(iaHold[1], techHold[1], k) + Math.sin(k * Math.PI) * 0.1, lerp(iaHold[2], techHold[2], k)];
  if (t >= tHand + 0.9) { const u = easeInOut(clamp((t - tHand - 0.9) / 0.6)); phone = [lerp(techHold[0], inspect[0], u), lerp(techHold[1], inspect[1], u), lerp(techHold[2], inspect[2], u)]; }
  const pr = project(cam, phone);
  const iaKeys: PoseKey[] = [[0, {expr: 'worried', lean: 3, pitch: 0.4, yaw: 0.4, sweat: 0.4}], [tHand, {expr: 'worried', lean: 6, yaw: 0.5, pitch: 0.3, sweat: 0.4}], [tHand + 0.7, {expr: 'worried', lean: 0, yaw: 0.6, pitch: 0, hTilt: 4}], [7.0, {expr: 'happy', lean: 0, yaw: 0.6, hTilt: 4, sweat: 0}]];
  let ia = poseAt(t, iaKeys);
  const techKeys: PoseKey[] = [[0, {expr: 'neutral', yaw: -0.5, pitch: 0.1}], [tHand + 0.4, {expr: 'happy', yaw: -0.5, lean: -4}], [tHand + 1.6, {expr: 'thinking', yaw: -0.2, pitch: 0.9, hTilt: -5, lean: 3}], [5.6, {expr: 'happy', yaw: -0.4, pitch: 0.2, hTilt: 3, lean: 0}]];
  let tech = poseAt(t, techKeys);
  // IAgo entrega / depois cruza os bracos esperando
  const iaL: [number, number] = t < tHand + 0.3 ? [pr.x - 0.075 * pr.s, pr.y + 0.04 * pr.s] : [project(cam, [IA_X + 0.1, 0.58, HAND_Z]).x, project(cam, [IA_X + 0.1, 0.58, HAND_Z]).y];
  const iaR: [number, number] = t < tHand + 0.3 ? [pr.x + 0.075 * pr.s, pr.y + 0.04 * pr.s] : [project(cam, [IA_X - 0.15, 0.56, HAND_Z]).x, project(cam, [IA_X - 0.15, 0.56, HAND_Z]).y];
  ia = armsTo({...ia, lHand: t < tHand + 0.3 ? 'grip' : 'fist', rHand: t < tHand + 0.3 ? 'grip' : 'fist'}, cam, IA_SHOP_AT, iaL, iaR);
  const tr = project(cam, phone);
  const tl2: [number, number] = [tr.x - 0.07 * tr.s * 1.0, tr.y + 0.03 * tr.s], tr2: [number, number] = [tr.x + 0.075 * tr.s, tr.y + 0.03 * tr.s];
  const rest = project(cam, [0.3, 0.6, HAND_Z]);
  const tH = t > tHand - 0.4 ? 1 : 0; const kk = clamp((t - (tHand - 0.4)) / 0.5);
  const tL: [number, number] = [lerp(project(cam, [TE_X - 0.16, 0.58, HAND_Z]).x, tl2[0], kk), lerp(project(cam, [TE_X - 0.16, 0.58, HAND_Z]).y, tl2[1], kk)];
  const tR: [number, number] = [lerp(project(cam, [TE_X + 0.28, 0.58, HAND_Z]).x, tr2[0], kk), lerp(project(cam, [TE_X + 0.28, 0.58, HAND_Z]).y, tr2[1], kk)];
  tech = armsTo({...tech, lHand: kk > 0.8 ? 'grip' : 'open', rHand: kk > 0.8 ? 'grip' : 'open'}, cam, TECH_AT, tL, tR);
  if (t > 6.0) { const th = project(cam, [TE_X + 0.3, 0.84, HAND_Z]); tech = armsTo({...tech, rHand: 'thumb'}, cam, TECH_AT, null, [th.x, th.y], {elbowR: -1}); }
  const title = t < 1.2 ? <TitleCard n="4." text="PROCURE ASSISTÊNCIA" t={t + 1.4} t0={0} out={1.1} y={1060} /> : null;
  return <ShopStage t={t} cam={cam} ia={ia} tech={tech} phone={{pos: phone, rot: [-0.1, 0.1, 0.02], screen: 'off', wet: 0.15}} overlay={title} />;
};
