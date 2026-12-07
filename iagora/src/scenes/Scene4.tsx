import React from 'react';
import {Stage} from '../three/common';
import {KitchenBack, Counter, Water} from '../three/Kitchen';
import {Phone, ScreenState} from '../three/Phone';
import {Charger} from '../three/Props';
import {IAgo} from '../iago/IAgo';
import {poseAt, PoseKey} from '../iago/pose';
import {armsTo} from '../iago/reach';
import {Cam, camKF, project, V3} from '../lib/camera';
import {lerp, kf, clamp, easeOut, easeIn, easeBack, damped} from '../lib/anim';
import {IAGO_AT, HAND_Z} from '../world';
import {Vignette, TitleCard} from '../ui/overlays';
import {TopHands, lc, withShake} from './util';

const camA: Cam = {pos: [0, 0.98, 2.55], target: [0.05, 0.84, 0.1], fov: 36};
const camB: Cam = {pos: [0.1, 0.98, 2.3], target: [0.12, 0.84, 0.1], fov: 36};

export const Scene4: React.FC<{t: number}> = ({t}) => {
  const tTitle = lc('s4.title'), tClick = lc('s4.click'), tOff = lc('s4.off'), tReach = lc('s4.reach'), tPlug = lc('s4.plug'), tDrop = lc('s4.drop');
  const cam = withShake(camKF(t, [[0, camA], [4, camA], [6.8, camB], [10.5, camB]]), t, tDrop, 0.03);
  const plugRest: V3 = [0.2, 0.54, 0.78];
  const brick: V3 = [0.46, 0.58, 0.55];
  // celular: segurado na mao esquerda (tela esquerda), levantado quando liga o carregador
  const up = kf(t, [[tReach, 0], [tPlug - 0.8, 1], [tDrop, 1], [tDrop + 0.4, 0]]);
  const phone: V3 = [lerp(-0.02, -0.16, up) + Math.sin(t * 2) * 0.006, lerp(0.64, 0.74, up), HAND_Z + 0.02];
  const phoneRot: [number, number, number] = [-0.1, lerp(0.2, 0.35, up), 0.04];
  // plug
  const grab = clamp((t - tReach - 0.5) / 0.7); const nearPort = project(cam, [phone[0], phone[1] - 0.2, phone[2]]);
  let plug: V3 = plugRest; let plugRot: [number, number, number] = [0, 0, 1.4];
  if (t >= tReach + 0.5 && t < tPlug) { const e = easeOut(grab); plug = [lerp(plugRest[0], 0.18, e), lerp(plugRest[1], 0.6, e), lerp(plugRest[2], HAND_Z + 0.05, e)]; plugRot = [0, 0, lerp(1.4, 0, e)]; }
  if (t >= tPlug && t < tDrop) { const e = easeOut(clamp((t - tPlug) / 0.6)); plug = [lerp(0.18, phone[0] + 0.0, e * 0.9), lerp(0.6, phone[1] - 0.2, e * 0.95), HAND_Z + 0.05]; plugRot = [0, 0, 0]; }
  let plugFall = false;
  if (t >= tDrop) { const u = t - tDrop; const g = Math.min(u, 0.35); const start: V3 = [phone[0] * 0 + -0.1, 0.55, HAND_Z + 0.05]; plug = [start[0] + u * 0.35, Math.max(0.52, start[1] - 0.5 * 9 * g * g) + Math.abs(damped(u, 3, 3)) * 0.04, start[2] + u * 0.3]; plugRot = [0, 0, u * 6 * Math.exp(-u * 3)]; plugFall = true; }
  const screen: ScreenState = t < tClick ? 'glitch' : t < tOff + 0.7 ? 'power' : 'off';
  const keys: PoseKey[] = [
    [0, {expr: 'worried', lean: 3, pitch: 0.6, hTilt: 3, sweat: 0.5}],
    [tClick - 0.3, {expr: 'thinking', lean: 2, pitch: 0.8, hTilt: -3}],
    [tOff + 0.9, {expr: 'happy', lean: 0, pitch: 0.5, hTilt: 2, sweat: 0}],
    [tReach, {expr: 'happy', lean: 4, pitch: 0.5, yaw: 0.3}],
    [tPlug - 0.3, {expr: 'smug', lean: 6, pitch: 0.8, yaw: -0.2, hTilt: -4}],
    [tPlug + 0.5, {expr: 'worried', lean: 6, pitch: 0.7, sweat: 0.6}],
    [tDrop - 0.05, {expr: 'worried', lean: 6, pitch: 0.7}],
    [tDrop + 0.1, {expr: 'surprised', lean: -9, pitch: 0.2, y: -2, lift: 18, hTilt: -6}],
    [tDrop + 0.5, {expr: 'surprised', lean: -6, pitch: 0.2, lift: 0, sweat: 1}],
    [9.4, {expr: 'worried', lean: -2, pitch: 0.3, sweat: 1}],
  ];
  let pose = poseAt(t, keys);
  const pp = project(cam, phone); const pl = project(cam, plug);
  let L: [number, number] = [pp.x - 0.08 * pp.s, pp.y + 0.05 * pp.s];
  let R: [number, number] = [pp.x + 0.085 * pp.s, pp.y - 0.02 * pp.s];
  let rHand: any = 'grip';
  if (t > tClick - 0.5 && t < tClick + 0.2) { R = [pp.x + 0.095 * pp.s, pp.y - 0.04 * pp.s]; rHand = 'point'; }
  if (t >= tReach && t < tDrop) { R = [pl.x, pl.y]; rHand = t < tReach + 0.5 ? 'open' : 'grip'; if (t < tReach + 0.5) { const k = easeOut(clamp((t - tReach) / 0.5)); const pr = project(cam, plugRest); R = [lerp(pp.x + 0.085 * pp.s, pr.x, k), lerp(pp.y, pr.y - 20, k)]; } }
  if (t >= tDrop) { R = [pp.x + 0.2 * pp.s, pp.y - 0.15 * pp.s - 80 * Math.exp(-(t - tDrop) * 2)]; L = [pp.x - 0.2 * pp.s, pp.y - 0.1 * pp.s - 60 * Math.exp(-(t - tDrop) * 2)]; rHand = 'open'; pose = {...pose, lHand: 'open'}; }
  else pose = {...pose, lHand: 'grip'};
  pose = armsTo({...pose, rHand}, cam, IAGO_AT, L, R, {elbowL: 1, elbowR: 1});
  const phoneVis = t < tDrop + 0.1 || true;
  return (
    <Stage cam={cam}
      back={<KitchenBack t={t} />}
      chars={<IAgo cam={cam} at={IAGO_AT} pose={pose} t={t} />}
      front={<><Counter t={t}><Water t0={-1} t={0} />
        <Charger brick={brick} plug={plug} plugRot={plugRot} t={t} sag={plugFall ? 0.05 : 0.15} /></Counter>
        <Phone position={phone} rotation={phoneRot} scale={0.9} screen={screen} t={t} glow={screen === 'power' ? 1.05 : 0.8} wet={t < tOff ? 0.8 : 0.5} /></>}
      tops={<TopHands cam={cam} pose={pose} t={t} />}
      overlay={<><Vignette a={0.4} />
        <TitleCard n="1." text="DESLIGUE O CELULAR" t={t} t0={tTitle} />
        {t >= tDrop && t < tDrop + 1.6 && <div style={{position: 'absolute', left: 200, top: 1180, width: 680, textAlign: 'center', fontFamily: 'Montserrat', fontWeight: 900, fontStyle: 'italic', fontSize: 250, color: '#ff3b30', WebkitTextStroke: '10px #000', paintOrder: 'stroke fill', transform: `scale(${easeBack(clamp((t - tDrop) / 0.3))}) rotate(-8deg)`, opacity: 1 - clamp((t - tDrop - 1.1) / 0.5), lineHeight: 1}}>✕</div>}
      </>}
    />
  );
};
