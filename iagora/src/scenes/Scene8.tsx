import React from 'react';
import {AbsoluteFill} from 'remotion';
import {Sparkle} from '../three/Props';
import {IAgo} from '../iago/IAgo';
import {poseAt, PoseKey, REST, EXPR} from '../iago/pose';
import {armsTo} from '../iago/reach';
import {Cam, camKF, project, V3} from '../lib/camera';
import {lerp, clamp, easeOut, easeInOut, easeBack, damped, kf} from '../lib/anim';
import {HAND_Z} from '../world';
import {A, mouth, mouthAny, scene, absT} from '../lib/audio';
import {LogoText, Rays} from '../ui/overlays';
import {lc, sp} from './util';
import {ShopStage, TECH_AT, IA_SHOP_AT, IA_X, TE_X, GLASS_X} from './Shop';

const cam0: Cam = {pos: [0.02, 1.0, 3.1], target: [0.02, 0.9, 0.1], fov: 36};
const cam1: Cam = {pos: [-0.06, 0.98, 2.95], target: [-0.08, 0.9, 0.1], fov: 34};

export const Scene8: React.FC<{t: number}> = ({t}) => {
  const ta = absT('s8', t);
  const tChime = lc('s8.chime'), tBump = lc('s8.bump'), tCatch = lc('s8.catch'), tShy = lc('s8.shy'), tLogo = lc('s8.logo');
  const cam = camKF(t, [[0, cam0], [1.0, cam0], [2.4, cam1], [tShy + 0.8, cam1]]);
  const techHold: V3 = [TE_X - 0.1, 0.64, HAND_Z + 0.08], iaHold: V3 = [IA_X + 0.08, 0.6, HAND_Z + 0.08];
  const k = easeInOut(clamp(t / 0.7));
  const phone: V3 = [lerp(techHold[0], iaHold[0], k) , lerp(techHold[1], iaHold[1], k) + Math.sin(k * Math.PI) * 0.1, lerp(techHold[2], iaHold[2], k)];
  const pr = project(cam, phone);
  const keys: PoseKey[] = [
    [0, {expr: 'worried', yaw: 0.4, lean: 4, pitch: 0.2}],
    [0.6, {expr: 'relieved', yaw: 0.2, lean: 0, pitch: 0.5, hTilt: -3, puff: 0}],
    [tBump, {expr: 'relieved', pitch: 0.4, puff: 0.6}],
    [tBump + 0.35, {expr: 'surprised', pitch: 0.8, lean: 7, y: -3}],
    [tCatch, {expr: 'scared', pitch: 0.9, lean: 9, sweat: 0.4}],
    [tCatch + 0.4, {expr: 'relieved', pitch: 0.5, lean: 2, puff: 0.2, sweat: 0}],
    [2.7, {expr: 'happy', pitch: 0, yaw: 0, lean: 0}],
    [tShy - 0.2, {expr: 'smug', pitch: -0.1, yaw: 0.3, hTilt: -5}],
    [tShy + 0.3, {expr: 'embarrassed', pitch: 0, yaw: 0, hTilt: -6, sweat: 1, blush: 1}],
    [7.0, {expr: 'embarrassed', pitch: 0, hTilt: -6, sweat: 1}],
  ];
  let ia = poseAt(t, keys);
  let L: [number, number] = [pr.x - 0.075 * pr.s, pr.y + 0.04 * pr.s], R: [number, number] = [pr.x + 0.075 * pr.s, pr.y + 0.04 * pr.s];
  let lHand: any = 'grip', rHand: any = 'grip';
  // cotovelo bate no copo e ele agarra
  const gpos: V3 = [GLASS_X, 0.58, 0.5]; const gq = project(cam, gpos);
  if (t >= tBump && t < tCatch + 0.5) { const u = clamp((t - tBump) / (tCatch - tBump)); const hd = project(cam, [IA_X - 0.1, 0.62, HAND_Z]); L = [lerp(hd.x - 40, gq.x + 20, easeInOut(u)), lerp(hd.y, gq.y - 40, easeInOut(u))]; lHand = u > 0.9 ? 'grip' : 'open'; }
  if (t >= tCatch + 0.5 && t < tShy) { L = [pr.x - 0.075 * pr.s, pr.y + 0.04 * pr.s]; }
  if (t >= tShy) { const hh = project(cam, [IA_X - 0.1, 0.84, HAND_Z]); const u = easeOut(clamp((t - tShy) / 0.4)); const base = project(cam, [IA_X - 0.1, 0.62, HAND_Z]); R = [lerp(base.x, hh.x + Math.sin(t * 9) * 12 * u, u), lerp(base.y, hh.y + 120, u)]; rHand = 'open'; }
  ia = armsTo({...ia, lHand, rHand}, cam, IA_SHOP_AT, L, R, {elbowL: 1, elbowR: 1});
  const tech = armsTo({...poseAt(t, [[0, {expr: 'happy', yaw: -0.4, lean: -3}], [2.9, {expr: 'smug', yaw: -0.5, lean: -3}], [tShy, {expr: 'smug', yaw: -0.5, hTilt: 4}]]), lHand: 'open', rHand: 'open'}, cam, TECH_AT,
    t < 0.7 ? [project(cam, phone).x - 0.07 * project(cam, phone).s, project(cam, phone).y + 0.03 * project(cam, phone).s] : [project(cam, [TE_X - 0.14, 0.58, HAND_Z]).x, project(cam, [TE_X - 0.14, 0.58, HAND_Z]).y],
    t < 0.7 ? [project(cam, phone).x + 0.075 * project(cam, phone).s, project(cam, phone).y + 0.03 * project(cam, phone).s] : [project(cam, [TE_X + 0.26, 0.56, HAND_Z]).x, project(cam, [TE_X + 0.26, 0.56, HAND_Z]).y]);
  const u = Math.max(0, t - tBump); const tilt = t < tBump ? 0 : t < tCatch ? -0.9 * Math.sin(Math.min(1, u / 0.5) * Math.PI / 2) * (1 - 0.0 * u) + 0.3 * Math.sin(u * 12) * 0.2 : -0.9 * Math.exp(-(t - tCatch) * 6) * Math.cos((t - tCatch) * 14);
  const wob = Math.sin(t * 14) * 0.35 * Math.exp(-Math.max(0, t - tBump) * 1.4) * (t > tBump ? 1 : 0);
  const m = mouthAny(['ah', 'ufa', 'nunca'], ta);
  const logoK = clamp((t - tLogo) / 0.5), fade = clamp((t - (tLogo - 0.1)) / 0.45);
  return (
    <ShopStage t={t} cam={cam} ia={ia} tech={tech} iaMouth={m}
      phone={{pos: phone, rot: [-0.1, 0.1, 0.02], screen: t < tChime ? 'off' : 'logo', glow: 1.1, scale: 0.9}} glass={{tilt: Math.min(0, tilt), wob}}
      extra={t > tChime && t < tChime + 1.4 ? <>{[0, 1, 2, 3].map((i) => <Sparkle key={i} position={[phone[0] + Math.cos(i * 1.6 + t * 3) * 0.22, phone[1] + Math.sin(i * 1.6 + t * 3) * 0.22, phone[2] + 0.05]} t={t + i} s={0.9} />)}</> : null}
      overlay={<>
        {t >= tLogo - 0.1 && <AbsoluteFill style={{background: '#0d0d0d', opacity: fade}} />}
        {t >= tLogo && <>
          <AbsoluteFill style={{opacity: fade}}><Rays t={t} a={0.22} /></AbsoluteFill>
          <AbsoluteFill style={{alignItems: 'center', justifyContent: 'flex-start', paddingTop: 520, display: 'flex', flexDirection: 'column', opacity: logoK}}>
            <div style={{transform: `scale(${easeBack(logoK)}) rotate(${(1 - logoK) * 6}deg)`}}><LogoText size={215} /></div>
            <div style={{marginTop: 70, fontFamily: 'Montserrat', fontWeight: 800, fontStyle: 'italic', fontSize: 62, color: '#fff', textAlign: 'center', lineHeight: 1.3, textShadow: '0 4px 0 #000'}}>
              {[['Um problema.', 0], ['Uma pergunta.', 2], ['Uma <b>solução.</b>', 4]].map(([txt, wi], i) => { const k = clamp((ta - A.lines.tagline.words[wi as number][1] + 0.05) / 0.3); return <div key={i} style={{opacity: k, transform: `translateY(${(1 - k) * 30}px)`}} dangerouslySetInnerHTML={{__html: (txt as string).replace('<b>', '<b style="color:#FFC107;font-weight:900">')}} />; })}
            </div>
          </AbsoluteFill>
        </>}
      </>} />
  );
};
