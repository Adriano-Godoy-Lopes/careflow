import React from 'react';
import {Stage, Dust} from '../three/common';
import {TOD, TodLights, Tod} from '../three/world/kit';
import {StreetSet, Supermarket, PoliceFront, PoliceInside, Rooftop, MysteryBuilding} from '../three/world/City';
import {IAgo} from '../iago/IAgo';
import {poseAt, PoseKey} from '../iago/pose';
import {armsTo} from '../iago/reach';
import {Cam, camKF, project, V3} from '../lib/camera';
import {clamp, easeInOut, lerp} from '../lib/anim';
import {pscene, iagoMouth, P} from './audio';
import {Grade} from './ui';
import {walkLegs} from './util';

const mix = (a: Tod, b: Tod, k: number): Tod => ({...(k < 0.5 ? a : b), off: true, lamp: 0, ambI: lerp(a.ambI, b.ambI, k), keyI: lerp(a.keyI, b.keyI, k)});
const dip = (t: number, cuts: number[], w = 0.12) => Math.max(0, ...cuts.map((c) => 1 - Math.abs(t - c) / w));
const Dip: React.FC<{a: number}> = ({a}) => (a > 0.01 ? <div style={{position: 'absolute', inset: 0, background: '#000', opacity: a}} /> : null);

/** CENA 5 — A CIDADE VAZIA (rua, mercado aberto, carros parados) : 15.0 a 17.2 s */
export const G6: React.FC<{t: number}> = ({t}) => {
  const cam = camKF(t, [[0, {pos: [0.5, 1.1, 5.0], target: [0.5, 0.8, -2], fov: 40}], [2.2, {pos: [0.6, 1.0, 4.0], target: [0.6, 0.8, -2], fov: 38}]]);
  const wl = walkLegs(t, 1.5);
  const at: V3 = [lerp(0.3, 0.7, easeInOut(t / 2.2)), wl.y * 0.003, lerp(0.7, -1.2, t / 2.2)];
  const pose = {...poseAt(t, [[0, {expr: 'worried', yaw: 0}], [2.2, {expr: 'worried'}]]), ...wl, lA: -9 + wl.rhip, rA: 9 + wl.lhip};
  return (
    <Stage cam={cam} lights={<TodLights tod={TOD.noon} />} back={<StreetSet tod={TOD.noon} store />}
      chars={<IAgo cam={cam} at={at} pose={pose} t={t} back pack />} overlay={<Grade dark={0.45} />} />
  );
};

/** CENA 6 — SUPERMERCADO (corredor vazio; close "Isso tá muito estranho.") : 17.2 a 21.7 s */
export const G7: React.FC<{t: number}> = ({t}) => {
  const ta = pscene('p7').start + t;
  const close = t >= 2.55;
  const cam = close
    ? camKF(t - 2.55, [[0, {pos: [0.0, 0.85, 1.7], target: [0, 0.78, -3], fov: 30}], [1.95, {pos: [0.0, 0.88, 1.2], target: [0, 0.78, -3], fov: 28}]])
    : camKF(t, [[0, {pos: [0.0, 1.0, 3.4], target: [0, 0.8, -3], fov: 40}], [2.55, {pos: [0.0, 0.95, 2.6], target: [0, 0.8, -3], fov: 38}]]);
  const wl = walkLegs(t, 1.3);
  const at: V3 = close ? [0, 0, -0.6] : [lerp(-0.1, 0.05, t / 2.55), 0, lerp(-3.4, -1.2, easeInOut(t / 2.55))];
  const walking = !close;
  const keys: PoseKey[] = [[0, {expr: 'worried', yaw: -0.5}], [1.0, {expr: 'confused', yaw: 0.6, hTilt: 4}], [2.2, {expr: 'confused', yaw: -0.3}], [2.6, {expr: 'worried', yaw: 0.0}], [3.2, {expr: 'confused', hTilt: -6, yaw: 0.3}], [4.5, {expr: 'scared', hTilt: 4, sweat: 0.6}]];
  let pose = poseAt(t, keys);
  if (walking) pose = {...pose, ...wl, lA: -9 + wl.rhip, rA: 9 + wl.lhip};
  return (
    <Stage cam={cam} lights={<TodLights tod={{...TOD.noon, ambI: 0.55}} />} back={<Supermarket t={t} />}
      chars={<IAgo cam={cam} at={at} pose={pose} t={t} mouth={iagoMouth(ta)} scaleMul={1} logo pack={false} />}
      overlay={<><Grade dark={0.5} tint="rgba(180,220,255,0.08)" /><Dip a={dip(t, [2.55])} /></>} />
  );
};

/** CENA 7 — BUSCANDO AJUDA / SEM SINAL (delegacia + TV com estatica) : 21.7 a 27.9 s */
export const G8: React.FC<{t: number}> = ({t}) => {
  const shot = t < 1.8 ? 0 : t < 3.6 ? 1 : 2;
  const lt = shot === 0 ? t : shot === 1 ? t - 1.8 : t - 3.6;
  const tod = TOD.noon;
  let cam: Cam; let at: V3; let pose; let back: React.ReactNode; let lights: React.ReactNode = <TodLights tod={{...tod, ambI: 0.7}} />; let flip = false;
  if (shot === 0) {
    cam = camKF(lt, [[0, {pos: [0.1, 0.9, 1.9], target: [0, 0.75, -3], fov: 38}], [1.8, {pos: [0.1, 0.9, 1.4], target: [0, 0.75, -3], fov: 36}]]);
    at = [0, 0, -1.7];
    const kn = (x: number) => Math.max(0, 1 - Math.abs(lt - x) / 0.1); // batidas 22.4/22.75/23.1 => 0.7/1.05/1.4
    const k = Math.max(kn(0.7), kn(1.05), kn(1.4));
    pose = poseAt(lt, [[0, {expr: 'worried', lean: 2}], [1.8, {expr: 'confused', lean: 3}]]);
    const door = project(cam, [0.05, 0.85, -2.36]); const hip = project(cam, [-0.12, 0.5, -1.7]);
    pose = {...pose, rHand: 'grip' as const, lHand: 'open' as const};
    pose = armsTo(pose, cam, at, [hip.x, hip.y], [door.x + (k > 0 ? -0.02 : 0.03) * door.s, door.y], {elbowR: 1});
    back = <PoliceFront tod={tod} />;
  } else if (shot === 1) {
    cam = camKF(lt, [[0, {pos: [-0.9, 1.0, 1.8], target: [-0.4, 0.8, -4], fov: 40}], [1.8, {pos: [-0.5, 1.0, 1.3], target: [-0.2, 0.8, -4], fov: 38}]]);
    at = [-0.3, 0, -1.6];
    pose = poseAt(lt, [[0, {expr: 'confused', yaw: 0.7}], [0.9, {expr: 'worried', yaw: -0.6, hTilt: 4}], [1.8, {expr: 'scared', yaw: 0.2, sweat: 0.5}]]);
    back = <PoliceInside t={t} />;
    lights = <TodLights tod={{...tod, ambI: 0.3, keyI: 0.35}} />;
  } else {
    cam = camKF(lt, [[0, {pos: [1.0, 1.1, 1.8], target: [1.6, 0.88, -2.6], fov: 40}], [2.6, {pos: [1.4, 1.0, 0.8], target: [1.9, 0.88, -2.6], fov: 24}]]);
    at = [1.15, 0, -0.6];
    pose = poseAt(lt, [[0, {expr: 'worried', lean: 3}], [1.4, {expr: 'scared', lean: 5, sweat: 0.4}], [2.6, {expr: 'scared', sweat: 0.9}]]);
    back = <PoliceInside t={t} tv />;
    lights = <TodLights tod={{...tod, ambI: 0.25, keyI: 0.25}} extra={<pointLight position={[1.6, 1.1, -1.8]} intensity={3.2} distance={4} color="#cfe3ff" />} />;
  }
  const flick = shot === 2 ? 0.85 + 0.15 * Math.sin(t * 90) : 1;
  return (
    <Stage cam={cam} lights={lights} back={back} chars={<IAgo cam={cam} at={at} pose={pose} t={t} back={shot !== 1 && shot !== 2 ? true : shot === 2 ? true : false} logo scaleMul={1} />}
      overlay={<><Grade dark={shot === 0 ? 0.45 : 0.7} tint={shot === 2 ? `rgba(160,200,255,${0.14 * flick})` : undefined} /><Dip a={dip(t, [1.8, 3.6], 0.14)} /></>} />
  );
};

/** CENA 8a — A SOLIDAO (terraco ao por do sol; choque) : 27.9 a 31.7 s */
export const G9: React.FC<{t: number}> = ({t}) => {
  const ta = pscene('p9').start + t;
  const tod = mix(TOD.noon, TOD.dusk, 1);
  const close = t < 1.75;
  const cam = close
    ? camKF(t, [[0, {pos: [0.0, 1.05, 1.5], target: [0, 0.9, -1], fov: 28}], [1.75, {pos: [0.0, 1.02, 1.1], target: [0, 0.9, -1], fov: 24}]])
    : camKF(t - 1.75, [[0, {pos: [0.2, 1.0, 3.3], target: [0, 0.75, -3], fov: 40}], [2.05, {pos: [0.0, 1.2, 4.3], target: [0, 0.8, -3], fov: 42}]]);
  const at: V3 = close ? [0, 0, -0.5] : [0, 0, 0.3];
  const pose = poseAt(t, [[0, {expr: 'surprised', yaw: 0}], [0.6, {expr: 'scared', hTilt: 5, sweat: 0.6}], [1.4, {expr: 'scared', hTilt: -4, sweat: 1, lean: 3}], [1.75, {expr: 'sad', lean: 0}], [2.6, {expr: 'sad', lean: 4}], [3.8, {expr: 'sad', lean: 6, hTilt: 4}]]);
  const p2 = close ? pose : {...pose, lA: lerp(-9, -40, clamp((t - 2) / 0.8)), rA: lerp(9, 40, clamp((t - 2) / 0.8)), rHand: 'open' as const};
  return (
    <Stage cam={cam} lights={<TodLights tod={{...tod, ambI: 0.6}} />} back={<Rooftop tod={tod} />}
      chars={<IAgo cam={cam} at={at} pose={p2} t={t} mouth={iagoMouth(ta)} back={!close} logo />} tops={<Dust t={t} n={26} center={[0, 1.3, 0]} box={[4, 2.5, 2]} color="#ffb060" />}
      overlay={<><Grade dark={0.55} tint="rgba(255,120,40,0.12)" /><Dip a={dip(t, [1.75], 0.12)} /></>} />
  );
};

const NIGHT: Tod = {...TOD.night, off: true, lamp: 0, ambI: 0.5}; // cidade sem energia: so o predio misterioso tem luz
/** CENA 9 — SEM SINAL / BARULHO (noite, barulho no predio, a decisao) : 31.7 a 43.0 s */
export const G10: React.FC<{t: number}> = ({t}) => {
  const ta = pscene('p10').start + t;
  const thump = P.cues.thump - pscene('p10').start; // ~5.07
  const flick = t > thump && t < thump + 1.2 ? (Math.sin((t - thump) * 70) > -0.2 ? 1 : 0.1) : (t >= thump + 1.2 ? 1 : 0);
  const lit = t > thump ? 1 : 0.0;
  const tod = mix(TOD.dusk, NIGHT, clamp(t / 3));
  let cam: Cam; let at: V3; let pose; let back = true;
  const wl = walkLegs(t, 1.2);
  const blow = t >= thump && t < thump + 0.7; // enquadra a janela
  if (t < 2.6) { // caminhando sozinho, de costas
    cam = camKF(t, [[0, {pos: [0.1, 0.9, 3.0], target: [0, 0.8, -3], fov: 38}], [2.6, {pos: [0.0, 0.9, 1.8], target: [0, 0.9, -3], fov: 36}]]);
    at = [0, wl.y * 0.003, lerp(0.8, -1.0, t / 2.6)]; pose = {...poseAt(t, [[0, {expr: 'sad', lean: 5}], [2.6, {expr: 'sad', lean: 6}]]), ...wl, lA: -9 + wl.rhip * 0.6, rA: 9 + wl.lhip * 0.6};
  } else if (!blow && t < 5.6) { // para, olha em volta (frente)
    back = false;
    cam = camKF(t - 2.6, [[0, {pos: [0.0, 1.05, 2.6], target: [0, 0.8, -3], fov: 34}], [3, {pos: [0.0, 1.0, 2.2], target: [0, 0.8, -3], fov: 32}]]);
    at = [0, 0, 0.4]; pose = poseAt(t - 2.6, [[0, {expr: 'sad', yaw: -0.5}], [1.2, {expr: 'worried', yaw: 0.5, sweat: 0.2}], [2.4, {expr: 'confused', yaw: 0, hTilt: 5}], [3, {expr: 'surprised', yaw: 0.4}]]);
  } else if (blow) { // plano da janela que pisca
    cam = {pos: [0.9, 1.5, 0.2], target: [0.75, 1.95, -6.3], fov: 22}; at = [0, 0, 5]; pose = poseAt(0, [[0, {}]]);
  } else if (t < 7.6) { // reacao: "Peraí! Tem alguem la dentro?"
    back = false;
    cam = camKF(t - thump, [[0.7, {pos: [0.0, 1.0, 2.0], target: [0, 0.9, -3], fov: 30}], [2.6, {pos: [0.0, 1.0, 1.55], target: [0, 0.9, -3], fov: 28}]]);
    at = [0, 0, 0.5]; pose = poseAt(t, [[thump, {expr: 'surprised', yaw: 0.9, lean: -2}], [6.0, {expr: 'surprised', yaw: 0.9}], [7.0, {expr: 'confused', yaw: 0.6, hTilt: 5}]]);
  } else if (t < 10.3) { // decisao: olha para o predio e para o outro lado
    cam = camKF(t - 7.6, [[0, {pos: [0.0, 0.95, 3.2], target: [0, 0.85, -3], fov: 38}], [2.7, {pos: [0.0, 0.95, 2.5], target: [0, 0.85, -3], fov: 36}]]);
    at = [0, 0, 0.3]; pose = poseAt(t - 7.6, [[0, {expr: 'confused', yaw: 0, hTilt: 4}], [0.9, {expr: 'thinking', hTilt: -6}], [1.8, {expr: 'worried', hTilt: 5}], [2.7, {expr: 'worried', hTilt: 0, sweat: 0.4}]]);
  } else { // "E agora?" close
    back = false;
    cam = camKF(t - 10.3, [[0, {pos: [0.0, 1.0, 1.5], target: [0, 0.9, -3], fov: 26}], [1.0, {pos: [0.0, 1.0, 1.15], target: [0, 0.9, -3], fov: 24}]]);
    at = [0, 0, 0.3]; pose = poseAt(t - 10.3, [[0, {expr: 'scared', sweat: 0.7}], [1.0, {expr: 'worried', sweat: 1, hTilt: 3}]]);
  }
  const showChar = !blow;
  return (
    <Stage cam={cam} lights={<TodLights tod={{...tod, ambI: 0.4, keyI: tod.keyI * 0.55}} extra={t >= thump ? <pointLight position={[0.9, 1.9, -5.5]} intensity={2 * flick} distance={6} color="#ffe08a" /> : undefined} />}
      back={<StreetSet tod={tod} building lit={lit} />}
      chars={showChar ? <IAgo cam={cam} at={at} pose={pose} t={t} mouth={iagoMouth(ta)} back={back && t < 2.6} logo pack={t < 2.6} /> : null}
      tops={<Dust t={t} n={22} center={[0, 1.1, -1]} box={[3.5, 2, 5]} color="#9fb4ff" op={0.3} />}
      overlay={<><Grade dark={0.7} tint="rgba(70,90,200,0.12)" />{blow && <div style={{position: 'absolute', inset: 0, background: '#fff', opacity: 0.35 * (1 - (t - thump) / 0.7)}} />}<Dip a={dip(t, [2.6, thump, thump + 0.7, 7.6, 10.3], 0.08)} /></>} />
  );
};

/** CENA 10 — ENCERRAMENTO (rua escura, predio com porta entreaberta; gancho) : 43.0 a 51.69 s */
export const G11: React.FC<{t: number}> = ({t}) => {
  const d = pscene('p11').dur;
  const pulse = 0.85 + 0.15 * Math.sin(t * 2.3) * Math.sin(t * 0.7);
  const cam = camKF(t, [[0, {pos: [0.0, 1.0, 4.4], target: [0.1, 0.95, -6], fov: 36}], [d, {pos: [0.1, 0.95, 2.9], target: [0.2, 1.0, -6], fov: 34}]]);
  const at: V3 = [-0.35, 0, lerp(0.8, -0.2, easeInOut(clamp(t / d)))];
  const wl = walkLegs(t, 0.9);
  const pose = {...poseAt(t, [[0, {expr: 'worried', lean: 3}], [3, {expr: 'confused', hTilt: 4}], [6, {expr: 'thinking', hTilt: -3}], [d, {expr: 'worried', lean: 5, sweat: 0.4}]]), ...wl, lA: -9 + wl.rhip * 0.5, rA: 9 + wl.lhip * 0.5};
  return (
    <Stage cam={cam} lights={<TodLights tod={{...NIGHT, ambI: 0.35, keyI: 0.5}} extra={<pointLight position={[0.35, 0.9, -5.6]} intensity={2.4 * pulse} distance={5} color="#ffc660" />} />}
      back={<StreetSet tod={NIGHT} building lit={pulse} />}
      chars={<IAgo cam={cam} at={at} pose={pose} t={t} back logo pack />}
      tops={<Dust t={t} n={30} center={[0, 1.1, -1.5]} box={[3.5, 2, 6]} color="#9fb4ff" op={0.3} />}
      overlay={<Grade dark={0.75} tint="rgba(60,80,190,0.1)" />} />
  );
};
