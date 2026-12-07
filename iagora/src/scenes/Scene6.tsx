import React from 'react';
import {Stage, Dust} from '../three/common';
import {KitchenBack, Counter, Water} from '../three/Kitchen';
import {Phone} from '../three/Phone';
import {Dryer, HotAir, Stand, Fog, Drips} from '../three/Props';
import {IAgo} from '../iago/IAgo';
import {poseAt, PoseKey} from '../iago/pose';
import {armsTo} from '../iago/reach';
import {Cam, camKF, project, V3} from '../lib/camera';
import {lerp, kf, clamp, easeOut, easeBack} from '../lib/anim';
import {IAGO_AT, HAND_Z} from '../world';
import {mouth, mouthAny, scene, absT} from '../lib/audio';
import {Vignette, TitleCard} from '../ui/overlays';
import {TopHands, lc} from './util';

const camA: Cam = {pos: [0, 0.98, 2.5], target: [0.05, 0.84, 0.1], fov: 36};
const camB: Cam = {pos: [0.0, 0.94, 2.15], target: [0.0, 0.88, 0.1], fov: 34};

const NoIcon: React.FC<{children: React.ReactNode; label: string}> = ({children, label}) => (
  <div style={{display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 6}}>
    <div style={{position: 'relative', width: 150, height: 150, borderRadius: 100, border: '12px solid #ff3b30', background: '#0d0d0dcc', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 70}}>
      {children}<div style={{position: 'absolute', width: 168, height: 12, background: '#ff3b30', transform: 'rotate(-45deg)'}} /></div>
    <div style={{fontFamily: 'Montserrat', fontWeight: 900, fontSize: 30, color: '#fff', textShadow: '0 3px 0 #000'}}>{label}</div>
  </div>);

export const Scene6: React.FC<{t: number}> = ({t}) => {
  const ta = absT('s6', t);
  const tStop = lc('s6.stop'), tTitle = lc('s6.title'), tSigh = lc('s6.sigh'), tX = lc('s6.xray');
  if (t >= tX) return <XRay t={t - tX} />;
  const cam = camKF(t, [[0, camA], [tStop, camA], [tStop + 0.5, camB], [tSigh + 1, camB], [tX, camA]]);
  const SX = -0.2;
  const dryerOn = t < tStop;
  const hold: V3 = [lerp(0.36, 0.3, clamp(t / 0.3)), 0.66, HAND_Z + 0.05];
  const shakeD = dryerOn ? Math.sin(t * 50) * 0.004 : 0;
  const dryerP: V3 = [hold[0] + shakeD, hold[1] + (t > tSigh ? -0.06 * clamp((t - tSigh) / 0.6) : 0), hold[2]];
  const keys: PoseKey[] = [
    [0, {expr: 'smug', lean: -4, pitch: 0.5, yaw: -0.4, hTilt: -5, browA: -0.4, eye: 0.7}],
    [tStop - 0.05, {expr: 'smug', lean: -4, pitch: 0.5, yaw: -0.4, eye: 0.6, hTilt: -6}],
    [tStop + 0.2, {expr: 'surprised', lean: 2, pitch: -0.2, yaw: 0.2, y: -4, hTilt: 3}],
    [1.7, {expr: 'worried', lean: 0, pitch: -0.4, yaw: 0.6, hTilt: 5, sweat: 0.8}],
    [tSigh - 0.3, {expr: 'worried', lean: 1, pitch: -0.4, yaw: 0.6, sweat: 1}],
    [tSigh + 0.4, {expr: 'sad', lean: 6, pitch: 0.5, yaw: 0, hTilt: -3, y: 4, sweat: 1}],
    [6.4, {expr: 'sad', lean: 6, pitch: 0.5, hTilt: -3, y: 4}],
    [tX, {expr: 'sad', lean: 3, pitch: 0.2}],
  ];
  let pose = poseAt(t, keys);
  const dp = project(cam, dryerP);
  const R: [number, number] = [dp.x + 0.0 * dp.s, dp.y + 0.05 * dp.s];
  pose = {...pose, rHand: 'grip', lHand: 'open'};
  const pph = project(cam, [-0.2, 0.55, HAND_Z]);
  const L: [number, number] = [pph.x, pph.y];
  pose = armsTo(pose, cam, IAGO_AT, L, R, {elbowL: 1, elbowR: 1});
  const m = mouth('s6_iago', ta);
  const flash = dryerOn ? 1 : 0;
  const warm = dryerOn ? 0.18 : 0;
  return (
    <Stage cam={cam}
      back={<KitchenBack t={t} />}
      chars={<IAgo cam={cam} at={IAGO_AT} pose={pose} t={t} mouth={m} />}
      front={<><Counter t={t}><Water t0={-1} t={0} /><Stand position={[SX, 0.525, 0.62]} /></Counter>
        <Phone position={[SX, 0.69, 0.575]} rotation={[-0.25, 0, 0]} scale={0.7} screen="off" t={t} wet={0.2} />
        <Dryer position={dryerP} rotation={[0, 0, -0.18]} scale={0.8} flip />
        <HotAir t={t} origin={[dryerP[0] - 0.16, dryerP[1] - 0.03, dryerP[2] + 0.02]} dir={[-1, -0.25, 0.25]} on={flash} />
        {dryerOn && <pointLight position={[0.0, 0.7, 0.8]} color="#ff8a3c" intensity={3} distance={2} />}</>}
      tops={<TopHands cam={cam} pose={pose} t={t} />}
      overlay={<><Vignette a={0.4} color={dryerOn ? '60,10,0' : '0,0,0'} />
        {t >= tTitle && <div style={{position: 'absolute', left: 0, right: 0, top: 1100, display: 'flex', justifyContent: 'center', gap: 36, opacity: clamp((t - tTitle - 0.2) / 0.3) * (1 - clamp((t - tSigh + 0.2) / 0.5)), transform: `scale(${easeBack(clamp((t - tTitle - 0.2) / 0.4))})`}}>
          <NoIcon label="SECADOR">💨</NoIcon><NoIcon label="FORNO">🔥</NoIcon><NoIcon label="OBJETOS">📎</NoIcon></div>}
        <TitleCard text="NÃO USE CALOR" t={t} t0={tTitle} danger /></>}
    />
  );
};

const XRay: React.FC<{t: number}> = ({t}) => {
  const k = clamp(t / 0.6);
  const cam: Cam = {pos: [0.0, 0.0, 1.05 - t * 0.012], target: [0, 0.07, 0], fov: 36};
  const rot: [number, number, number] = [0.0, Math.sin(t * 0.5) * 0.35, Math.sin(t * 0.4) * 0.05];
  const hum = Math.min(87, 20 + t * 22);
  return (
    <Stage cam={cam} bg="#0d0d0d"
      lights={<><ambientLight intensity={1.1} /><directionalLight position={[-1, 2, 3]} intensity={1.4} /><directionalLight position={[1.5, 0.5, -1]} intensity={2} color="#FFC107" /></>}
      back={<group>
        <mesh position={[0, 0, -0.5]}><planeGeometry args={[4, 5]} /><meshBasicMaterial color="#101015" /></mesh>
        <group rotation={rot} scale={1.55}>
          <Phone screen="off" showCase={false} xray={0.78 * easeOut(k)} t={t} wet={0} />
          <Fog t={t} position={[0, -0.06, 0.02]} w={0.32} h={0.3} n={9} op={0.5 * k} />
          <Fog t={t + 3} position={[0, 0.11, 0.025]} w={0.26} h={0.2} n={6} op={0.45 * k} />
          {Array.from({length: 16}).map((_, i) => { const u = clamp((t - 0.4 - i * 0.16) / 1.2); return u > 0 ? <mesh key={i} position={[(((i * 37) % 11) - 5) * 0.012, ((i * 53) % 13 - 6) * 0.018 - 0.01, 0.014 + (i % 3) * 0.004]} scale={[1, 1.3, 1]}><sphereGeometry args={[0.005 + 0.003 * ((i * 7) % 3) * u, 12, 12]} /><meshPhysicalMaterial color="#9fdcff" transparent opacity={0.8 * u} roughness={0.05} emissive="#1e9bd8" emissiveIntensity={0.5} /></mesh> : null; })}
        </group>
        <Dust t={t} n={30} center={[0, 0, 0.2]} box={[0.8, 1.2, 0.5]} size={0.004} />
      </group>}
      overlay={<>
        <Vignette a={0.75} />
        <div style={{position: 'absolute', top: 410, left: 0, right: 0, textAlign: 'center', fontFamily: 'Montserrat', fontWeight: 900, fontStyle: 'italic', fontSize: 54, color: '#FFC107', letterSpacing: 2, opacity: clamp(t / 0.5)}}>POR DENTRO DO CELULAR</div>
        <div style={{position: 'absolute', left: 90, right: 90, bottom: 640, display: 'flex', flexDirection: 'column', gap: 10, opacity: clamp((t - 0.6) / 0.4)}}>
          <div style={{display: 'flex', justifyContent: 'space-between', fontFamily: 'Montserrat', fontWeight: 800, fontSize: 36, color: '#fff'}}><span>UMIDADE INTERNA</span><span style={{color: hum > 60 ? '#ff6b3c' : '#FFC107'}}>{Math.round(hum)}%</span></div>
          <div style={{height: 28, background: '#2e2e2e', borderRadius: 14, overflow: 'hidden', border: '4px solid #0d0d0d'}}><div style={{width: `${hum}%`, height: '100%', background: 'linear-gradient(90deg,#FFC107,#ff6b3c)'}} /></div>
        </div>
      </>}
    />
  );
};
