import React from 'react';
import {AbsoluteFill} from 'remotion';
import {Stage, Lights, Dust} from '../three/common';
import {KitchenBack, Counter, Water} from '../three/Kitchen';
import {Phone} from '../three/Phone';
import {Jar, Bowl, Grains, PortTunnel, RisottoGag, Drips, Sparkle} from '../three/Props';
import {IAgo} from '../iago/IAgo';
import {poseAt, PoseKey} from '../iago/pose';
import {armsTo} from '../iago/reach';
import {Cam, camKF, project, V3} from '../lib/camera';
import {cue, scene, mouth, mouthAny, absT} from '../lib/audio';
import {clamp, easeBack, easeOut, kf, lerp, rng} from '../lib/anim';
import {IAGO_AT, HAND_Z} from '../world';
import {Vignette, TitleCard} from '../ui/overlays';
import {sp, TopHands, lc} from './util';

const camA: Cam = {pos: [0, 1.0, 2.7], target: [-0.05, 0.82, 0.1], fov: 36};
const camB: Cam = {pos: [-0.1, 0.95, 2.35], target: [-0.1, 0.84, 0.1], fov: 34};
const BOWL: V3 = [-0.3, 0.5, 0.66];

export const Scene3: React.FC<{t: number}> = ({t}) => {
  const ta = absT('s3', t); const tm = lc('s3.macro');
  if (t >= tm) return <Macro t={t - tm} />;
  const cam = camKF(t, [[0, camA], [3, camB], [tm, camA]]);
  const tg0 = lc('s3.risotto'), tg1 = lc('s3.risotto_end');
  const pouring = t < 0.5;
  const jarTilt = pouring ? 1.15 : kf(t, [[0.5, 1.15], [0.9, 0.2], [4.7, 0.2], [6.2, -0.05]]);
  const shakeJ = t > 0.9 && t < 1.3 ? Math.sin(t * 60) * 0.06 : 0;
  const jarPos: V3 = [-0.2 + shakeJ, 0.66 + (pouring ? 0.03 : 0), HAND_Z + 0.05];
  const keys: PoseKey[] = [
    [0, {expr: 'smug', lean: -2, pitch: 0.5, yaw: -0.2}],
    [0.5, {expr: 'smug', lean: 0, pitch: 0.4}],
    [0.8, {expr: 'surprised', lean: -4, pitch: -0.6, yaw: 0.8, hTilt: 5, sweat: 0.3}],
    [2.0, {expr: 'worried', lean: -3, pitch: -0.6, yaw: 0.8, hTilt: 6, sweat: 1}],
    [tg1, {expr: 'worried', lean: -2, pitch: -0.4, yaw: 0.3, sweat: 1}],
    [5.8, {expr: 'worried', lean: 2, pitch: 0.7, yaw: -0.3, hTilt: -4, sweat: 0.8}],
    [lc('s3.look'), {expr: 'worried', lean: 0, pitch: -0.5, yaw: 0.8, hTilt: 5}],
    [7.4, {expr: 'confused', lean: -2, pitch: -0.2, yaw: 0.5, hTilt: 9, sweat: 0.4}],
    [8.2, {expr: 'confused', hTilt: 10, pitch: 0, yaw: 0.2}],
  ];
  let pose = poseAt(t, keys);
  const jp = project(cam, jarPos); const lidW: V3 = [0.2, 0.68 + (t < 0.5 ? 0.0 : 0.0), HAND_Z + 0.05]; const lidP = project(cam, lidW);
  const L: [number, number] = [jp.x + 0.0 * jp.s, jp.y + 0.1 * jp.s]; const R: [number, number] = [lidP.x, lidP.y + 0.02 * lidP.s];
  pose = armsTo({...pose, lHand: 'grip', rHand: 'grip'}, cam, IAGO_AT, L, R, {elbowL: 1, elbowR: 1});
  const m = mouth('s3_iago', ta);
  const qm = t > 7.35 ? easeBack(clamp((t - 7.35) / 0.35)) * (t < 8.3 ? 1 : 0) : 0;
  const gagK = t >= tg0 && t <= tg1 + 0.25 ? easeBack(clamp((t - tg0) / 0.35)) * (1 - clamp((t - tg1) / 0.25)) : 0;
  const grainsOn = t < 0.7;
  const rr = rng(4);
  const gseeds = Array.from({length: 60}, () => [rr(), rr(), rr()]);
  const jm = jarPos;
  return (
    <Stage cam={cam}
      back={<KitchenBack t={t} />}
      chars={<IAgo cam={cam} at={IAGO_AT} pose={{...pose, qmark: qm}} t={t} mouth={m} />}
      front={<><Counter t={t}><Water t0={-1} t={0} />
        <Bowl position={BOWL} scale={1.05} />
        <Phone position={[BOWL[0] + 0.0, 0.64, BOWL[2] + 0.0]} rotation={[-0.3, 0.2, 0.25]} scale={0.8} screen="off" showCase />
        <Grains n={60} fn={(i) => { const s = gseeds[i]; const u = clamp((t - 0.0 - s[0] * 0.5) / 0.5); const x0 = jm[0] - 0.09, y0 = jm[1] + 0.05; return {p: [lerp(x0, BOWL[0] + (s[1] - 0.5) * 0.1, u), lerp(y0, 0.62, u * u), lerp(jm[2], BOWL[2], u)], r: [s[0] * 6, s[1] * 6, 0], s: 0.006, v: grainsOn && u > 0 && u < 1 ? 1 : 0}; }} />
        <Grains n={60} fn={(i) => { const s = gseeds[i]; return {p: [BOWL[0] + (s[0] - 0.5) * 0.2, 0.585 + s[2] * 0.02, BOWL[2] + (s[1] - 0.5) * 0.18], r: [s[0] * 6, s[1] * 6, 0], s: 0.006}; }} />
      </Counter>
        <Jar position={jarPos} rotation={[0, 0, jarTilt]} scale={0.9} />
        <group position={lidW}><mesh position={[0, 0, 0]}><cylinderGeometry args={[0.07, 0.07, 0.03, 24]} /><meshStandardMaterial color="#0d0d0d" /></mesh><mesh position={[0, 0.018, 0]}><cylinderGeometry args={[0.062, 0.07, 0.012, 24]} /><meshStandardMaterial color="#FFC107" /></mesh></group>
        <RisottoGag t={t} k={gagK} position={[0.32, 0.88, 0.5]} />
        <Drips t={t} origin={[BOWL[0] + 0.1, 0.72, BOWL[2]]} floorY={0.5} rate={0.35} t0={1} t1={4} /></>}
      tops={<TopHands cam={cam} pose={pose} t={t} />}
      overlay={<Vignette a={0.4} />}
    />
  );
};

const Macro: React.FC<{t: number}> = ({t}) => {
  const tt = t; const cam: Cam = {pos: [Math.sin(tt * 0.5) * 0.25, 0.1 + Math.sin(tt * 0.4) * 0.05, 2.3 - tt * 0.05], target: [0, 0.03, 0], fov: 38};
  const tTitle = lc('s3.rice_title') - lc('s3.macro');
  return (
    <Stage cam={cam} bg="#0d0d0d"
      lights={<><ambientLight intensity={0.8} /><directionalLight position={[-2, 3, 3]} intensity={2} /><directionalLight position={[2, -1, 2]} intensity={1.2} color="#FFC107" /></>}
      back={<group>
        <group rotation={[0, 0, -Math.PI / 2]} scale={0.62} position={[0, 0, 0]}><PortTunnel t={tt} /></group>
        <mesh position={[0, 0, -1.2]}><planeGeometry args={[6, 8]} /><meshBasicMaterial color="#14141a" /></mesh>
        <Dust t={t} n={40} center={[0, 0, 0.3]} box={[1.6, 2.4, 1.2]} size={0.01} />
      </group>}
      overlay={<>
        <Vignette a={0.7} />
        <div style={{position: 'absolute', top: 330, left: 0, right: 0, textAlign: 'center', fontFamily: 'Montserrat', fontWeight: 800, fontSize: 40, color: '#FFC107', letterSpacing: 4, opacity: clamp((tt - 0.5) / 0.4)}}>CONECTOR — VISTA EM CORTE</div>
        <TitleCard text="NÃO USE ARROZ" t={t} t0={tTitle} danger y={1180} />
      </>}
    />
  );
};
