import React from 'react';
import {Stage} from '../three/common';
import {KitchenBack, Counter, Water, Splash} from '../three/Kitchen';
import {Phone} from '../three/Phone';
import {IAgo} from '../iago/IAgo';
import {poseAt, PoseKey} from '../iago/pose';
import {armsTo} from '../iago/reach';
import {Cam, camKF, project, unproject, V3} from '../lib/camera';
import {cue, scene, mouth} from '../lib/audio';
import {clamp, easeIn, easeOut, kf, lerp, damped} from '../lib/anim';
import {IAGO_AT, HAND_Z} from '../world';
import {Vignette} from '../ui/overlays';

const camA: Cam = {pos: [0, 0.98, 2.75], target: [0, 0.82, 0], fov: 34};
const camA2: Cam = {pos: [0.04, 0.98, 2.45], target: [0, 0.82, 0.05], fov: 34};
const camB: Cam = {pos: [0.2, 1.0, 2.0], target: [0, 0.78, 0.4], fov: 38};
const camB2: Cam = {pos: [0.1, 0.98, 2.15], target: [0, 0.78, 0.4], fov: 38};
const camC: Cam = {pos: [0, 1.05, 2.7], target: [0, 0.82, 0.15], fov: 36};
const SPL: V3 = [0.02, 0.5, 0.62];

export const useS1 = (t: number) => {
  const ta = scene('s1').start + t;
  const tSlip = cue('s1.slip') - scene('s1').start, tFall = cue('s1.fall') - scene('s1').start, tSpl = cue('s1.splash') - scene('s1').start, tDive = cue('s1.dive') - scene('s1').start;
  const shake = t > tSpl ? Math.exp(-(t - tSpl) * 7) * 0.025 : 0;
  let cam = camKF(t, [[0, camA], [1.5, camA2], [1.8, camA2], [2.2, camB], [3.8, camB2], [4.6, camB2], [5.5, camC], [6.5, camC]]);
  cam = {...cam, pos: [cam.pos[0] + Math.sin(t * 70) * shake, cam.pos[1] + Math.cos(t * 83) * shake, cam.pos[2]]};
  // fisica do celular
  const sway = Math.sin(t * 2.2) * 0.012;
  const held: V3 = [0.0 + sway, 0.56, HAND_Z];
  const s = clamp((t - tFall) / (tSpl - tFall));
  const fall = s * s; // queda livre
  let phone: V3 = held, rot: [number, number, number] = [-0.12, 0.25 + Math.sin(t * 1.5) * 0.08, 0.05];
  if (t >= tSlip && t < tFall) { const u = (t - tSlip) / (tFall - tSlip); phone = [held[0] + u * 0.01, held[1] + 0.04 * Math.sin(u * 3), held[2]]; rot = [-0.12 - u * 0.4, 0.25, 0.05 + u * 0.5]; }
  let sink = 0; // profundidade submersa
  if (t >= tFall) {
    phone = [lerp(held[0], SPL[0], s), lerp(held[1] + 0.02, SPL[1], fall), lerp(held[2], SPL[2], s)];
    rot = [-0.5 - s * 5.6, 0.25 + s * 0.8, 0.55 + s * 2.2];
  }
  if (t >= tSpl) { const d = t - tSpl; sink = Math.min(1, d / 1.2); phone = [SPL[0] + Math.sin(d * 3) * 0.02 * (1 - sink), SPL[1] - 0.2 * (1 - Math.exp(-d * 1.8)) + Math.sin(d * 6) * 0.006 * Math.exp(-d), SPL[2]]; rot = [-6.1 + d * 0.2, 1.05 + Math.sin(d * 2) * 0.1, 2.75 + Math.sin(d * 2.5) * 0.12]; }
  const showSplashT = t - tSpl; // tempo fisico do respingo (camera lenta ate 1.2s)
  const tau = showSplashT < 0 ? -1 : showSplashT < 1.0 ? showSplashT * 0.3 : 0.3 + (showSplashT - 1.0) * 0.9;
  const lunge = t > tFall - 0.05 ? 1 : 0;
  // corpo + rosto
  const keys: PoseKey[] = [
    [0, {expr: 'happy', lean: 2, pitch: 0.8, hTilt: 4, yaw: 0.1}],
    [1.0, {expr: 'happy', lean: 0, pitch: 0.9, hTilt: -3, yaw: -0.15}],
    [tSlip - 0.05, {expr: 'happy', lean: 0, pitch: 0.9}],
    [tSlip + 0.12, {expr: 'surprised', lean: -7, pitch: 0.6, hTilt: -6, y: -8}],
    [tFall + 0.15, {expr: 'scared', lean: 12, pitch: 1.0, hTilt: 6, y: 4, sweat: 0.2}],
    [3.5, {expr: 'scared', lean: 10, pitch: 1.0, hTilt: 5, y: 2, sweat: 0.7}],
    [tSpl + 0.1, {expr: 'scared', lean: -3, pitch: 0.2, hTilt: 0, y: -6, sweat: 1, eye: 1.25}],
    [tSpl + 0.45, {expr: 'scared', lean: 8, pitch: 0.9, sweat: 1, y: 0}],
    [tDive + 0.5, {expr: 'worried', lean: 16, pitch: 1.0, hTilt: -6, y: 6, sweat: 0.8}],
    [6.5, {expr: 'worried', lean: 18, pitch: 1.0, hTilt: 4, y: 8, sweat: 1}],
  ];
  let pose = poseAt(t, keys);
  const ph = project(cam, phone); const head = project(cam, [0, 0.9, 0]);
  const pw = project(cam, [phone[0], phone[1], phone[2]]);
  const off = (dx: number, dy: number): [number, number] => [pw.x + dx * pw.s * 0.17 * 1, pw.y + dy * pw.s * 0.17];
  let L: [number, number] | null = null, R: [number, number] | null = null;
  const P = (x: number, y: number, z = HAND_Z): [number, number] => { const q = project(cam, [x, y, z]); return [q.x, q.y]; };
  if (t < tSlip + 0.1) { const hp = project(cam, held); L = [hp.x - 0.08 * hp.s, hp.y + 0.06 * hp.s]; R = [hp.x + 0.08 * hp.s, hp.y + 0.06 * hp.s]; pose = {...pose, lHand: 'grip', rHand: 'grip'}; }
  else if (t < 3.55) { // tentando agarrar o celular
    const k = clamp((t - tSlip - 0.1) / 0.4); const hp = project(cam, phone);
    L = [lerp(project(cam, held).x - 0.08 * hp.s, hp.x - 0.1 * hp.s, k) , lerp(project(cam, held).y + 0.06 * hp.s, hp.y + 0.15 * hp.s, k)];
    R = [lerp(project(cam, held).x + 0.08 * hp.s, hp.x + 0.1 * hp.s, k), lerp(project(cam, held).y + 0.06 * hp.s, hp.y + 0.15 * hp.s, k)];
    pose = {...pose, lHand: 'open', rHand: 'open'};
  } else if (t < tDive) { // maos nas bochechas
    const k = clamp((t - 3.55) / 0.3); const hd = project(cam, [0, 0.93, 0.05]);
    const sink0 = project(cam, [0, 0.56, HAND_Z]);
    L = [lerp(sink0.x - 80, head.x - 150, k), lerp(sink0.y + 120, head.y + 85, k)]; R = [lerp(sink0.x + 80, head.x + 150, k), lerp(sink0.y + 120, head.y + 85, k)]; pose = {...pose, lHand: 'open', rHand: 'open'};
  } else { // mergulha as maos na agua
    const k = clamp((t - tDive) / 0.45); const w = project(cam, [0, 0.5, 0.62]); const hd = project(cam, [0, 0.93, 0.05]);
    const jig = Math.sin(t * 9) * 12 * clamp((t - tDive - 0.5) / 0.3);
    L = [lerp(hd.x - 150, w.x - 70, k) - jig, lerp(hd.y + 85, w.y - 15, k)]; R = [lerp(hd.x + 150, w.x + 70, k) + jig, lerp(hd.y + 85, w.y - 15, k)]; pose = {...pose, lHand: 'open', rHand: 'open'};
  }
  pose = armsTo(pose, cam, IAGO_AT, L, R, {elbowL: 1, elbowR: 1});
  const m = mouth('s1_iago', ta);
  const submerged = t >= tDive + 0.3;
  const wave = t > tSpl;
  return {cam, pose, m, phone, rot, tau, tSpl, ta, tSlip, tFall, sink, submerged, shake};
};

export const Scene1: React.FC<{t: number}> = ({t}) => {
  const s = useS1(t); const {cam, pose} = s;
  const slow = t > s.tFall && t < 4.6;
  const wetSub = s.sink > 0.15;
  return (
    <Stage cam={cam}
      back={<KitchenBack t={t} />}
      chars={<IAgo cam={cam} at={IAGO_AT} pose={pose} t={t} mouth={s.m} />}
      front={<><Counter t={t}><Water t0={s.tSpl} t={s.tau < 0 ? 0 : s.tau} amp={1.6} ix={0.02 - 0} iz={0} /><Splash tau={s.tau} origin={[0.02, 0.5, 0.62]} /></Counter>
        <Phone position={s.phone} rotation={s.rot} scale={0.9} screen={wetSub ? 'glitch' : 'lock'} t={t} wet={t > s.tSpl ? 1 : 0} glow={wetSub ? 0.7 : 1} /></>}
      tops={(s.pose.lHand === 'grip' || t >= 1.9) ? <div style={{position: 'absolute', inset: 0, opacity: s.submerged ? 0.62 : 1, filter: s.submerged ? 'hue-rotate(-15deg) saturate(.8) blur(0.6px)' : undefined}}><IAgo cam={cam} at={IAGO_AT} pose={pose} t={t} only="hands" shadow={false} /></div> : null}
      overlay={<Vignette a={slow ? 0.75 : 0.35} color={slow ? '0,10,30' : '0,0,0'} />}
    />
  );
};
