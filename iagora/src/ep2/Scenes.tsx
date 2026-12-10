import React from 'react';
import {AbsoluteFill} from 'remotion';
import {Stage} from '../three/common';
import {TodLights, TOD, Tod, Box} from '../three/world/kit';
import {StreetSet} from '../three/world/City';
import {Corridor, Lobby, Radio3D, COLD} from '../three/world/Hall';
import {IAgo} from '../iago/IAgo';
import {poseAt, PoseKey, Pose} from '../iago/pose';
import {armsTo} from '../iago/reach';
import {Cam, camKF, project, V3} from '../lib/camera';
import {clamp, easeInOut, lerp} from '../lib/anim';
import {escene, iagoMouth, C, shake} from './audio';
import {Grade, TitleCard} from './ui';
import {walkLegs} from '../p01/util';

const NIGHT: Tod = {...TOD.night, off: true, lamp: 0, ambI: 0.5};
const dip = (t: number, cuts: number[], w = 0.1) => Math.max(0, ...cuts.map((c) => 1 - Math.abs(t - c) / w));
const Dip: React.FC<{a: number}> = ({a}) => (a > 0.01 ? <AbsoluteFill style={{background: '#000', opacity: a}} /> : null);
const Shake: React.FC<{x: number; y?: number; children: React.ReactNode}> = ({x, y = 0, children}) => <AbsoluteFill style={{transform: `translate(${x}px, ${y}px) scale(${1 + Math.abs(x) * 0.0006})`}}>{children}</AbsoluteFill>;
const lights = (a = 0.5, k = 0.6) => <TodLights tod={{...COLD, ambI: a, keyI: k, amb: '#8fa8d8', key: '#9fb8f0'}} />;
const flickA = (t: number, base = 1, depth = 0.6) => clamp(base - depth * (Math.sin(t * 37) * Math.sin(t * 11.3 + 1) > 0.25 ? 1 : 0), 0.12, 1);
const hold = (cam: Cam, at: V3, pose: Pose, p: V3): Pose => { const s = project(cam, p); return armsTo({...pose, rHand: 'grip', lHand: 'open'}, cam, at, null, [s.x, s.y], {elbowR: 1}); };
const tremor = (t: number, a = 0.012) => [Math.sin(t * 47) * a, Math.sin(t * 53 + 1) * a, 0] as V3;

/** CENA 01 — NAO OLHE PARA TRAS (gancho 0-4,3 s) */
export const E1: React.FC<{t: number; replay?: boolean}> = ({t, replay}) => {
  const cam = camKF(t, [[0, {pos: [0.0, 0.95, 2.7], target: [0, 0.82, -0.2], fov: 34}], [2.0, {pos: [0, 0.92, 2.1], target: [0, 0.85, -0.2], fov: 30}], [2.5, {pos: [0, 0.92, 0.95], target: [0, 0.88, -0.2], fov: 19}], [3.0, {pos: [0.03, 0.92, 1.35], target: [0, 0.86, -0.2], fov: 24}], [4.3, {pos: [0.06, 0.92, 1.6], target: [0, 0.85, -0.2], fov: 27}]]);
  const at: V3 = [0, 0, -0.2];
  const keys: PoseKey[] = [[0, {expr: 'worried', yaw: 0.35, hTilt: 3}], [1.0, {expr: 'worried', yaw: 0.1}], [2.2, {expr: 'surprised', yaw: 0}], [2.55, {expr: 'scared', sweat: 0.9, eye: 1.25}], [4.3, {expr: 'scared', sweat: 1, hTilt: -3}]];
  const rp: V3 = [0.3 + (t < 2.4 ? tremor(t)[0] : 0), 0.8, 0.12];
  const pose = hold(cam, at, poseAt(t, keys), rp);
  const sh = shake(t, [C.impact], 10) * Math.sin(t * 90);
  const u = clamp((t - 2.7) / 1.3);
  return (
    <Shake x={sh} y={sh * 0.6}>
      <Stage cam={cam} lights={lights(0.5, 0.7)} back={<Corridor t={t} flick={flickA(t, 0.85, 0.5)} shadowU={t > 2.7 && t < 4.1 ? u : -1} />}
        chars={<IAgo cam={cam} at={at} pose={pose} t={t} mouth={iagoMouth(t)} scaleMul={1} logo />}
        front={<Radio3D p={rp} rot={[0, -0.3, 0.12]} s={1} led={Math.sin(t * 14) > 0 ? 1 : 0} glow={1} />}
        overlay={<><Grade dark={0.7} tint="rgba(60,90,200,0.12)" />{replay && <AbsoluteFill style={{background: 'rgba(255,255,255,0.06)'}} />}
          {t > C.impact && t < C.impact + 0.06 && <AbsoluteFill style={{background: '#fff'}} />}</>} />
    </Shake>
  );
};

/** CENA 02 — A ESCOLHA DE VOCES (retrospectiva, resultado da votacao, entra no predio) : 4,3 a 10,2 s */
export const E2: React.FC<{t: number}> = ({t}) => {
  const wl = walkLegs(t, 1.3); const walk = t > 4.3;
  const az = walk ? lerp(-3.5, -5.35, easeInOut(clamp((t - 4.3) / 1.2))) : -3.5;
  const at: V3 = [0.02, walk ? wl.y * 0.003 : 0, az];
  const cam = camKF(t, [[0, {pos: [0.0, 0.95, -0.4], target: [0.1, 1.0, -6.3], fov: 40}], [4.3, {pos: [0.0, 0.95, -1.1], target: [0.1, 1.0, -6.3], fov: 38}], [5.9, {pos: [0.1, 0.9, -3.0], target: [0.2, 0.85, -6.3], fov: 34}]]);
  const inhale = Math.sin(Math.PI * clamp((t - 3.4) / 1.3));
  let pose = poseAt(t, [[0, {expr: 'worried', lean: 2}], [3.4, {expr: 'worried', lean: 0}], [4.1, {expr: 'neutral', lean: -2, pitch: 0.2}], [5.0, {expr: 'worried', lean: 6}]]);
  pose = {...pose, sy: 1 + 0.035 * inhale, sx: 1 + 0.012 * inhale, lA: -9 + inhale * -10, rA: 9 + inhale * 10};
  if (walk) pose = {...pose, lhip: wl.lhip, rhip: wl.rhip, lknee: wl.lknee, rknee: wl.rknee, y: wl.y};
  if (t > 5.1) { const d = project(cam, [0.12, 0.85, -6.25]); pose = armsTo({...pose, rHand: 'flat'}, cam, at, null, [d.x, d.y], {elbowR: 1}); }
  const light = clamp((t - 5.3) / 0.6);
  return (
    <Stage cam={cam} lights={lights(0.55, 0.6)} back={<StreetSet tod={NIGHT} building lit={1} />}
      chars={<IAgo cam={cam} at={at} pose={pose} t={t} back />}
      overlay={<><Grade dark={0.65} tint="rgba(60,90,200,0.1)" /><TitleCard t={t} text="ALGUNS MINUTOS ANTES..." dur={1.5} />
        {light > 0 && <AbsoluteFill style={{background: `radial-gradient(circle at 50% 56%, rgba(255,214,130,${0.85 * light}) 0%, rgba(255,214,130,0) 45%)`}} />}<Dip a={dip(t, [5.9], 0.08)} /></>} />
  );
};

/** CENA 04 — TUDO FOI ABANDONADO (saguao, detalhes, "Tem alguem aqui?") : 16,2 a 25,6 s */
export const E4: React.FC<{t: number}> = ({t}) => {
  const ta = escene('e4').start + t;
  const shot = t < 2.0 ? 0 : t < 3.05 ? 1 : t < 4.1 ? 2 : t < 5.2 ? 3 : t < 6.4 ? 4 : 5; const lt = [0, 2.0, 3.05, 4.1, 5.2, 6.4][shot];
  const Lt = <Lights2 t={t} />;
  let cam: Cam; let chars: React.ReactNode = null; let back: React.ReactNode = <Lobby t={t} flick={1} />; let ls = lights(0.55, 0.5);
  if (shot === 0) {
    cam = camKF(t, [[0, {pos: [0.0, 1.05, 1.5], target: [0, 0.9, -4], fov: 40}], [2.0, {pos: [0.0, 1.05, 0.9], target: [0, 0.9, -4], fov: 38}]]);
    const wl = walkLegs(t, 1.3); const at: V3 = [0, wl.y * 0.003, lerp(0.2, -1.8, easeInOut(t / 2.0))];
    const pose = {...poseAt(t, [[0, {expr: 'worried'}], [2, {expr: 'worried'}]]), ...wl, lA: -9 + wl.rhip * 0.6, rA: 9 + wl.lhip * 0.6};
    chars = <IAgo cam={cam} at={at} pose={pose} t={t} back />;
  } else if (shot === 1) cam = camKF(t - lt, [[0, {pos: [0.45, 1.12, -3.0], target: [0.55, 1.0, -4.0], fov: 24}], [1.05, {pos: [0.5, 1.1, -3.3], target: [0.57, 1.0, -4.0], fov: 21}]]);
  else if (shot === 2) cam = camKF(t - lt, [[0, {pos: [-1.0, 0.7, -1.2], target: [-1.4, 0.1, -2.8], fov: 34}], [1.05, {pos: [-1.2, 0.6, -1.5], target: [-1.4, 0.1, -2.8], fov: 30}]]);
  else if (shot === 3) cam = camKF(t - lt, [[0, {pos: [0.4, 1.78, -3.7], target: [0.25, 1.8, -6.1], fov: 22}], [1.1, {pos: [0.3, 1.8, -4.6], target: [0.25, 1.8, -6.1], fov: 18}]]);
  else if (shot === 4) cam = camKF(t - lt, [[0, {pos: [1.0, 0.7, -1.7], target: [1.3, 0.2, -3.1], fov: 30}], [1.2, {pos: [1.1, 0.6, -1.9], target: [1.3, 0.2, -3.1], fov: 26}]]);
  else {
    back = <Corridor t={t} flick={flickA(t, 0.9, 0.2) * (t > 8.9 ? 0.4 + 0.6 * Math.sin(t * 40) ** 2 : 1)} />; ls = lights(0.5, 0.6);
    cam = camKF(t - lt, [[0, {pos: [0.0, 0.98, 2.4], target: [0, 0.85, -2], fov: 34}], [3.0, {pos: [0.0, 0.98, 1.9], target: [0, 0.85, -2], fov: 32}]]);
    const pose = poseAt(t - lt, [[0, {expr: 'worried', yaw: -0.6}], [0.8, {expr: 'worried', yaw: 0.5}], [1.0, {expr: 'worried'}], [2.0, {expr: 'scared', yaw: 0, sweat: 0.5}], [3.0, {expr: 'scared', yaw: 0.4, sweat: 0.8}]]);
    chars = <IAgo cam={cam} at={[0, 0, -0.1]} pose={pose} t={t} mouth={iagoMouth(ta)} logo />;
  }
  void Lt;
  const brokeLights = shot >= 1 && shot <= 4 ? 1 : 1;
  return <Stage cam={cam!} lights={ls} back={back} chars={chars}
    overlay={<><Grade dark={0.7} tint="rgba(60,90,200,0.1)" />{shot === 5 && t > 8.9 && <AbsoluteFill style={{background: `rgba(160,200,255,${0.15 * (Math.sin(t * 60) > 0 ? 1 : 0)})`}} />}<Dip a={dip(t, [2.0, 3.05, 4.1, 5.2, 6.4], 0.07) * brokeLights} /></>} />;
};
const Lights2: React.FC<{t: number}> = () => null;

/** CENA 05 — A TRANSMISSAO : 25,6 a 35,6 s */
export const E5: React.FC<{t: number}> = ({t}) => {
  const ta = escene('e5').start + t;
  if (t >= 1.8 && t < 2.5) return <AbsoluteFill style={{filter: 'grayscale(1) contrast(1.4) brightness(1.15)'}}><E1 t={2.9 + (t - 1.8) * 0.2} replay /><AbsoluteFill style={{background: `rgba(255,255,255,${0.1 * (Math.sin(t * 80) > 0 ? 1 : 0)})`}} /></AbsoluteFill>;
  let cam: Cam; let chars: React.ReactNode; let front: React.ReactNode; let back: React.ReactNode = <Corridor t={t} flick={0.9} />; let ov: React.ReactNode = null;
  const tableP: V3 = [0.0, 0.74, 0.0];
  if (t < 1.8) {
    cam = camKF(t, [[0, {pos: [0.0, 1.05, 1.05], target: [0, 0.8, -0.1], fov: 30}], [1.8, {pos: [0.0, 1.0, 0.8], target: [0, 0.82, -0.1], fov: 26}]]);
    const rise = easeInOut(clamp((t - 0.9) / 0.9)); const rp: V3 = [0, lerp(0.78, 0.82, rise), lerp(0.1, 0.25, rise)]; const at: V3 = [0, 0, -1.0];
    const pose = poseAt(t, [[0, {expr: 'worried', pitch: 0.2}], [1.0, {expr: 'confused'}], [1.8, {expr: 'worried'}]]);
    chars = <IAgo cam={cam} at={at} pose={hold(cam, at, pose, rp)} t={t} logo scaleMul={1} />;
    front = <><Box p={[0, 0.35, 0.0]} s={[0.9, 0.7, 0.5]} c="#3c3f46" /><Radio3D p={rp} rot={[-0.2, 0, 0]} led={Math.sin(t * 10) > 0 ? 1 : 0.1} glow={0.4} /></>;
  } else if (t < 8.4) {
    const lt = t - 2.5; cam = camKF(lt, [[0, {pos: [0.0, 0.95, 1.9], target: [0, 0.85, -0.3], fov: 32}], [5.9, {pos: [0.0, 0.95, 1.5], target: [0, 0.86, -0.3], fov: 27}]]);
    const at: V3 = [0, 0, -0.3]; const tr = tremor(t, 0.01);
    const rp: V3 = [0.3 + tr[0], 0.8 + tr[1], 0.2];
    const keys: PoseKey[] = [[0, {expr: 'scared', yaw: 0.2}], [1.6, {expr: 'scared'}], [2.8, {expr: 'worried', yaw: 0.1}], [3.7, {expr: 'worried'}], [5.4, {expr: 'worried', yaw: 0}], [5.7, {expr: 'surprised', yaw: -1.0, hTilt: 6}]];
    chars = <IAgo cam={cam} at={at} pose={hold(cam, at, poseAt(lt, keys), rp)} t={t} mouth={iagoMouth(ta)} logo scaleMul={1} />;
    front = <Radio3D p={rp} rot={[0, -0.25, 0.1]} led={Math.sin(t * 12) > 0 ? 1 : 0.1} glow={0.9 + 0.4 * Math.sin(t * 30)} />;
    ov = <AbsoluteFill style={{opacity: (ta > 25.4 && ta < 26.6) || (ta > 30.4 && ta < 30.95) ? 0.1 : 0, background: '#cfe3ff'}} />;
  } else {
    back = <Corridor t={t} flick={flickA(t, 0.8, 0.5)} />;
    cam = camKF(t - 8.4, [[0, {pos: [0.0, 0.95, 0.5], target: [0, 0.9, -8], fov: 40}], [1.6, {pos: [0.0, 0.93, -0.7], target: [0, 0.9, -8], fov: 38}]]);
    chars = null; ov = <AbsoluteFill style={{background: `radial-gradient(circle at 50% 50%, transparent 40%, rgba(0,0,0,0.5) 100%)`}} />;
  }
  return <Stage cam={cam!} lights={lights(0.5, 0.6)} back={back} chars={chars} front={front} overlay={<><Grade dark={0.7} tint="rgba(60,90,200,0.1)" />{ov}<Dip a={dip(t, [1.8, 2.5, 8.4], 0.06)} /></>} />;
};

/** CENA 06 — O TERCEIRO ANDAR : 35,6 a 47,2 s */
export const E6: React.FC<{t: number}> = ({t}) => {
  const ta = escene('e6').start + t; const flick = t < 3.4 ? flickA(t, 0.6, 0.55) : t < 9.3 ? 0.55 + 0.4 * Math.sin(t * 50) ** 2 * (Math.sin(t * 7) > 0.6 ? 0 : 1) : 0.22;
  const k1 = t < 5.7 ? 0 : t < 9.3 ? 1 : 2;
  const cam = k1 === 0 ? camKF(t, [[0, {pos: [0.0, 0.95, 1.9], target: [0, 0.85, -0.3], fov: 32}], [5.7, {pos: [0.0, 0.95, 1.55], target: [0, 0.86, -0.3], fov: 28}]])
    : k1 === 1 ? camKF(t - 5.7, [[0, {pos: [0.0, 0.93, 1.5], target: [0, 0.88, -0.3], fov: 26}], [3.6, {pos: [0.0, 0.92, 1.1], target: [0, 0.88, -0.3], fov: 21}]])
      : camKF(t - 9.3, [[0, {pos: [0.0, 0.9, 1.0], target: [0, 0.88, -0.3], fov: 20}], [2.3, {pos: [0.0, 0.9, 0.85], target: [0, 0.88, -0.3], fov: 16}]]);
  const at: V3 = [0, 0, -0.3]; const tr = tremor(t, k1 === 2 ? 0.004 : 0.008); const rp: V3 = [0.3 + tr[0], 0.8 + tr[1], 0.2];
  const keys: PoseKey[] = [[0, {expr: 'worried', yaw: 0.3}], [1.5, {expr: 'scared', yaw: 0}], [3.4, {expr: 'surprised', yaw: 0.1}], [4.1, {expr: 'confused', hTilt: 6}], [5.6, {expr: 'confused', hTilt: 3}], [6.3, {expr: 'worried'}], [8.5, {expr: 'scared', sweat: 0.6}], [9.3, {expr: 'scared', sweat: 0.9, eye: 1.2}], [11.6, {expr: 'scared', sweat: 1, eye: 1.25}]];
  const pose = hold(cam, at, poseAt(t, keys), rp);
  const staticOn = t > 9.2;
  return <Stage cam={cam} lights={lights(0.45, 0.55)} back={<Corridor t={t} flick={flick} />}
    chars={<IAgo cam={cam} at={at} pose={pose} t={t} mouth={iagoMouth(ta)} logo />}
    front={<Radio3D p={rp} rot={[0, -0.25, 0.1]} led={staticOn ? 1 : Math.sin(t * 12) > 0 ? 1 : 0.2} glow={staticOn ? 0.5 + 0.5 * Math.sin(t * 90) ** 2 : 0.8} />}
    overlay={<><Grade dark={0.75} tint="rgba(60,90,200,0.1)" />{flick < 0.3 && <AbsoluteFill style={{background: 'rgba(0,0,0,0.55)'}} />}
      {staticOn && <AbsoluteFill style={{opacity: 0.06 * (Math.sin(t * 130) > 0 ? 1 : 0.2), background: '#fff'}} />}</>} />;
};

/** CENA 07 — EXISTE ALGO ALI : 47,2 a 59,0 s */
export const E7: React.FC<{t: number}> = ({t}) => {
  const ta = escene('e7').start + t; const kn = [C.knock1, C.knock2, C.knock3].map((x) => x - escene('e7').start);
  const sh = shake(ta, [C.knock1, C.knock2, C.knock3], 16) * Math.sin(t * 100);
  const hn = (a: number) => Math.sin(Math.PI * clamp((ta - a) / 0.9));
  const handle = hn(C.handle1) * 0.7 + hn(53.6) * 0.7 + hn(56.4) * 0.8; const dShake = Math.sin(t * 60) * (ta > C.handle1 ? 1 : 0.3) * 1.5;
  if (t >= 4.0 && t < 8.1) { // insercao: porta de maçaneta girando
    const cam = camKF(t - 4.0, [[0, {pos: [-0.2, 0.95, -3.2], target: [1.1, 0.75, -5.4], fov: 30}], [4.1, {pos: [0.1, 0.9, -3.7], target: [1.1, 0.75, -5.4], fov: 22}]]);
    return <Shake x={sh}><Stage cam={cam} lights={lights(0.35, 0.4)} back={<Corridor t={t} flick={0.55 + 0.25 * Math.sin(t * 9)} handle={handle} doorShake={dShake} />} overlay={<><Grade dark={0.8} tint="rgba(60,90,200,0.1)" /><Dip a={dip(t, [4.0, 8.1], 0.06)} /></>} /></Shake>;
  }
  if (t >= 10.1) { // revelacao: escada x saida, porta ao fundo
    const lt = t - 10.1; const cam = camKF(lt, [[0, {pos: [0.1, 1.25, 0.7], target: [0.1, 0.95, -5], fov: 46}], [1.7, {pos: [0.1, 1.2, 0.3], target: [0.1, 0.95, -5], fov: 44}]]);
    const wl = walkLegs(t, 1.0); const at: V3 = [0.0, 0, lerp(-1.4, -1.9, clamp(lt / 1.5))];
    const pose = {...poseAt(lt, [[0, {expr: 'scared'}], [1.7, {expr: 'scared'}]]), lhip: wl.lhip * 0.5, rhip: wl.rhip * 0.5};
    return <Shake x={shake(ta, [57.9, 58.35], 12) * Math.sin(t * 100)}><Stage cam={cam} lights={lights(0.5, 0.5)} back={<Lobby t={t} flick={0.8 + 0.2 * Math.sin(t * 12)} doorShake={dShake * 2} handle={0.4 + 0.3 * Math.sin(t * 9)} />} chars={<IAgo cam={cam} at={at} pose={pose} t={t} back />}
      overlay={<><Grade dark={0.7} tint="rgba(60,90,200,0.1)" /><Dip a={dip(t, [10.1], 0.08)} /></>} /></Shake>;
  }
  // IAgo na frente: "Alo?!" / silencio / batidas / recuo / sussurro
  const near = t >= 8.1; const lt = near ? t - 8.1 : t;
  const pun = kn.reduce((s, k) => s + Math.max(0, 1 - Math.abs(t - k - 0.05) / 0.14), 0);
  const cam = near ? camKF(lt, [[0, {pos: [0.0, 0.93, 1.25], target: [0, 0.88, -0.3], fov: 24}], [2.0, {pos: [0.0, 0.93, 1.0], target: [0, 0.88, -0.3], fov: 21}]])
    : camKF(t, [[0, {pos: [0.0, 0.95, 1.9], target: [0, 0.85, -0.3], fov: 32}], [3.0, {pos: [0.0, 0.95, 1.6], target: [0, 0.86, -0.3], fov: 29}], [4.0, {pos: [0.0, 0.95, 1.55], target: [0, 0.86, -0.3], fov: 27 - pun * 4}]]);
  const at: V3 = [0, 0, -0.3]; const rp: V3 = [0.3, 0.78, 0.2];
  const keys: PoseKey[] = near ? [[0, {expr: 'scared', yaw: -0.9, lean: -3}], [1.0, {expr: 'scared', yaw: -0.5}], [2.0, {expr: 'scared', yaw: -0.8, sweat: 1}]] : [[0, {expr: 'worried', yaw: 0.2}], [1.9, {expr: 'worried'}], [3.1, {expr: 'surprised', yaw: 0.2}], [3.6, {expr: 'scared', yaw: -0.4}], [4.0, {expr: 'scared', yaw: -0.95}]];
  const pose = hold(cam, at, poseAt(lt, keys), rp);
  return <Shake x={sh}><Stage cam={cam} lights={lights(0.3 + 0.0, 0.35)} back={<Corridor t={t} flick={t < 3.0 ? 0.35 : 0.3} />}
    chars={<IAgo cam={cam} at={at} pose={pose} t={t} mouth={iagoMouth(ta)} logo />} front={<Radio3D p={rp} rot={[0, -0.25, 0.1]} led={0.2} glow={0.15} />}
    overlay={<><Grade dark={0.85} tint="rgba(60,90,200,0.08)" /><Dip a={dip(t, [8.1], 0.06)} /></>} /></Shake>;
};

/** CENA 08 — O DESTINO ESTA NAS SUAS MAOS : 59,0 a 74,0 s */
export const E8: React.FC<{t: number}> = ({t}) => {
  const ta = escene('e8').start + t; const hn = clamp((ta - 69.5) / 2.7); const handleA = hn * 1.0; const opening = clamp((ta - C.creak) / 0.8) * 0.45;
  const knockT = [60.4, 61.1, 62.5, 63.0, 65.2, 65.9, 66.4, 67.1, 69.5, 70.2, 70.8, 71.5];
  const dShake = (shake(ta, knockT, 1.0) * Math.sin(t * 90) + Math.sin(t * 40) * 0.5) * (ta > 59.5 ? 1 : 0);
  const close = t >= 4.2 && t < 5.7; // fim do IAGO_07: "E agora?!" em close
  const cam = close ? camKF(t - 4.2, [[0, {pos: [0.0, 0.93, 1.5], target: [0, 0.88, -2.0], fov: 26}], [1.5, {pos: [0.0, 0.93, 1.1], target: [0, 0.88, -2.0], fov: 22}]])
    : camKF(t, [[0, {pos: [-0.3, 1.1, 0.3], target: [0.2, 0.9, -6], fov: 44}], [4.2, {pos: [-0.2, 1.05, 0.0], target: [0.2, 0.9, -6], fov: 40}], [5.7, {pos: [-0.25, 1.1, 0.4], target: [0.2, 0.9, -6], fov: 44}], [10.5, {pos: [-0.2, 1.05, 0.2], target: [0.2, 0.92, -6], fov: 40}], [12.3, {pos: [0.45, 0.9, -3.4], target: [0.5, 0.8, -6.05], fov: 24}], [14.0, {pos: [0.45, 0.9, -3.7], target: [0.5, 0.8, -6.05], fov: 23}]]);
  const at: V3 = [close ? 0 : -0.15, 0, close ? -0.4 : -1.8];
  const keys: PoseKey[] = [[0, {expr: 'scared', yaw: -0.8}], [1.5, {expr: 'scared', yaw: -1.0, sweat: 0.6}], [2.4, {expr: 'worried', yaw: 0.9}], [3.4, {expr: 'scared', yaw: 0.9}], [4.2, {expr: 'scared', yaw: 0, sweat: 1}], [5.7, {expr: 'worried', yaw: 0.5}], [8.0, {expr: 'worried', yaw: 0.8, sweat: 0.7}], [12.0, {expr: 'scared', yaw: 0.9, sweat: 0.9}]];
  const pose = {...poseAt(t, keys), lHand: 'open' as const, rHand: 'open' as const};
  return <Shake x={ta > 70 ? dShake * 3 : 0} y={0}><Stage cam={cam} lights={lights(0.5, 0.5)} back={<Lobby t={t} flick={0.7 + 0.3 * Math.sin(t * 7) ** 2} doorShake={dShake} handle={handleA} door={opening} />}
    chars={<IAgo cam={cam} at={at} pose={pose} t={t} mouth={iagoMouth(ta)} logo scaleMul={1} />}
    overlay={<><Grade dark={0.75} tint="rgba(60,90,200,0.1)" /><Dip a={dip(t, [4.2, 5.7], 0.06)} />
      {ta > C.creak && ta < C.black && <AbsoluteFill style={{background: `radial-gradient(circle at 56% 64%, rgba(190,210,255,${0.35 * clamp((ta - C.creak) / 0.6)}) 0%, rgba(0,0,0,0) 35%)`}} />}</>} /></Shake>;
};
