import React, {useMemo} from 'react';
import {Box, Cyl, Plane, TOD, Tod, Sky, Avenue, Road, Tree, Car, TrafficLight, V3} from './kit';
import {canvasTex} from '../common';
import * as THREE from 'three';

/** Quarto do IAgo (reutilizavel). Parede de fundo em z=-1.1, janela em x=WIN_X. Tudo em unidades de mundo (IAgo ~1.0). */
export const WIN_X = 0.95;
export const WIN: {y: number; w: number; h: number} = {y: 1.02, w: 0.82, h: 0.95};

export const AlarmClock: React.FC<{p: V3; t: number; ring?: number; time?: string; scale?: number}> = ({p, t, ring = 0, time = '07:00', scale = 1}) => {
  const blink = Math.floor(t * 2) % 2 === 0;
  const tex = useMemo(() => canvasTex(256, 128, (c, W, H) => {
    c.fillStyle = '#120505'; c.fillRect(0, 0, W, H); c.font = '900 92px Montserrat, monospace'; c.fillStyle = '#ff3b30'; c.shadowColor = '#ff3b30'; c.shadowBlur = 18; c.textAlign = 'center'; c.textBaseline = 'middle';
    c.fillText(blink || ring > 0 ? time : time.replace(':', ' '), W / 2, H / 2 + 6);
  }), [blink, ring, time]);
  const sh = ring > 0 ? Math.sin(t * 90) * 0.006 : 0;
  return (
    <group position={[p[0] + sh, p[1], p[2]]} rotation={[0, 0, ring > 0 ? Math.sin(t * 70) * 0.05 : 0]} scale={scale}>
      <Box p={[0, 0.055, 0]} s={[0.26, 0.11, 0.1]} c="#1a1a1c" rough={0.4} />
      <mesh position={[0, 0.058, 0.052]}><planeGeometry args={[0.22, 0.07]} /><meshBasicMaterial map={tex} /></mesh>
      {[-1, 1].map((s) => <Cyl key={s} p={[s * 0.09, 0.125, 0]} r={0.035} h={0.025} c="#FFC107" />)}
      {[-1, 1].map((s) => <Cyl key={'f' + s} p={[s * 0.1, -0.005, 0]} r={0.015} h={0.02} c="#333" />)}
    </group>
  );
};

/** Fundo do quarto: paredes, piso, janela com a cidade ao fundo, criado-mudo com despertador, cama (cabeceira/colchao traseiro) */
export const BedroomBack: React.FC<{t: number; tod?: Tod; ring?: number; city?: boolean; time?: string; light?: number}> = ({t, tod = TOD.morning, ring = 0, time = '07:00', light = 1}) => {
  const wall = '#6e5f55', wallDark = '#4e433c';
  const winL = WIN_X - WIN.w / 2, winR = WIN_X + WIN.w / 2, winB = WIN.y - WIN.h / 2, winT = WIN.y + WIN.h / 2;
  const shaft = useMemo(() => canvasTex(128, 256, (c, W, H) => { const g = c.createLinearGradient(0, 0, W, H); g.addColorStop(0, 'rgba(255,225,160,0.55)'); g.addColorStop(1, 'rgba(255,225,160,0)'); c.fillStyle = g; c.fillRect(0, 0, W, H); for (let i = 1; i < 6; i++) { c.fillStyle = 'rgba(0,0,0,0.35)'; c.fillRect(0, i * H / 6 - 4, W, 8); } }), []);
  const floorTex = useMemo(() => canvasTex(512, 512, (c, W, H) => { c.fillStyle = '#6b4a35'; c.fillRect(0, 0, W, H); for (let i = 0; i < 12; i++) { c.fillStyle = i % 2 ? '#734f39' : '#5f4130'; c.fillRect(0, i * H / 12, W, H / 12 - 2); } }), []);
  return (
    <group>
      {/* parede de fundo com recorte da janela */}
      <Box p={[(-4 + winL) / 2, 1.1, -1.1]} s={[winL + 4, 2.4, 0.1]} c={wall} />
      <Box p={[(winR + 4) / 2, 1.1, -1.1]} s={[4 - winR, 2.4, 0.1]} c={wall} />
      <Box p={[WIN_X, (winB - 0.1) / 2, -1.1]} s={[WIN.w, winB + 0.1, 0.1]} c={wall} />
      <Box p={[WIN_X, (winT + 2.3) / 2, -1.1]} s={[WIN.w, 2.3 - winT + 0.1, 0.1]} c={wall} />
      <Box p={[0, 0.06, -1.04]} s={[8, 0.12, 0.04]} c={wallDark} />
      {/* piso e paredes laterais */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, 0.5]}><planeGeometry args={[8, 5]} /><meshStandardMaterial map={floorTex} roughness={0.6} /></mesh>
      <Box p={[-2.2, 1.1, 0.4]} s={[0.1, 2.4, 3.4]} c={wallDark} />
      {/* moldura da janela */}
      <Box p={[WIN_X, winT + 0.03, -1.04]} s={[WIN.w + 0.12, 0.06, 0.08]} c="#2b2522" /><Box p={[WIN_X, winB - 0.03, -1.04]} s={[WIN.w + 0.16, 0.07, 0.12]} c="#2b2522" />
      <Box p={[winL - 0.03, WIN.y, -1.04]} s={[0.06, WIN.h, 0.08]} c="#2b2522" /><Box p={[winR + 0.03, WIN.y, -1.04]} s={[0.06, WIN.h, 0.08]} c="#2b2522" />
      <Box p={[WIN_X, WIN.y, -1.04]} s={[0.025, WIN.h, 0.05]} c="#2b2522" />
      {/* persiana parcialmente aberta */}
      {Array.from({length: 7}).map((_, i) => <Box key={i} p={[WIN_X, winT - 0.04 - i * 0.032, -1.0]} s={[WIN.w - 0.02, 0.016, 0.03]} c="#cfc6b8" rough={0.5} />)}
      {/* o que se ve pela janela: ceu + avenida deserta 4 m abaixo */}
      <group position={[0, 0, -1.3]}>
        <Sky tod={tod} z={-30} y={6} />
        <group position={[0, -2.0, 0]} scale={1}><Avenue tod={tod} len={26} /><Road tod={tod} len={30} />
          <Car p={[-0.95, 0, -4]} c="#c9382f" r={0} tod={tod} /><Car p={[0.95, 0, -7.5]} c="#2f6bc9" r={Math.PI} tod={tod} /><Car p={[-0.95, 0, -11]} c="#e0e0e0" r={0} tod={tod} />
          {[-1, 1].map((s) => [-3, -8, -14].map((z, i) => <Tree key={`${s}${i}`} p={[s * 1.75, 0.06, z]} s={1.25} tod={tod} seed={i} />))}
          <TrafficLight p={[1.7, 0, -5]} state="r" />
        </group>
      </group>
      {/* feixe de luz da janela */}
      <mesh position={[WIN_X - 0.35, 0.65, -0.35]} rotation={[0, 0.0, -0.0]}><planeGeometry args={[WIN.w * 1.0, 1.7]} /><meshBasicMaterial map={shaft} transparent opacity={0.5 * light} depthWrite={false} blending={THREE.AdditiveBlending} /></mesh>
      {/* criado-mudo + despertador */}
      <Box p={[1.35, 0.17, -0.82]} s={[0.5, 0.34, 0.4]} c="#3b2a20" /><Box p={[1.35, 0.345, -0.82]} s={[0.54, 0.02, 0.44]} c="#4a362a" />
      <AlarmClock p={[1.35, 0.355, -0.8]} t={t} ring={ring} time={time} />
      <Cyl p={[1.52, 0.42, -0.9]} r={0.05} h={0.11} c="#FFC107" r2={0.03} /><Cyl p={[1.52, 0.52, -0.9]} r={0.05} h={0.05} c="#f2e8d5" r2={0.08} />
      {/* prateleira com objetos (referencia: quarto com placa/ecra e livros) */}
      <Box p={[-0.9, 1.5, -1.0]} s={[0.9, 0.03, 0.2]} c="#2b2522" />
      {[[-1.2, '#3b6ea5'], [-1.12, '#c9382f'], [-1.04, '#e0b63a'], [-0.7, '#2e2e2e']].map(([x, c], i) => <Box key={i} p={[x as number, 1.6, -1.0]} s={[0.07, 0.17, 0.13]} c={c as string} />)}
      <Box p={[-0.86, 1.8, -1.05]} s={[0.36, 0.26, 0.03]} c="#1a1a1c" /><Plane p={[-0.86, 1.8, -1.03]} s={[0.3, 0.2]} c="#2a2f3a" basic />
      {/* cabeceira da cama */}
      <Box p={[-0.35, 0.65, -1.0]} s={[1.75, 1.0, 0.08]} c="#4a362a" /><Box p={[-0.55, 0.62, -0.88]} s={[0.55, 0.16, 0.22]} c="#eef0f5" rough={0.9} /><Box p={[0.05, 0.62, -0.88]} s={[0.5, 0.16, 0.22]} c="#d9dde6" rough={0.9} />
    </group>
  );
};
/** parte da frente da cama (colchao + cobertor) que cobre as pernas do IAgo */
export const BedFront: React.FC<{lift?: number; t: number}> = ({lift = 0, t}) => (
  <group>
    <Box p={[-0.35, 0.16, -0.25]} s={[1.75, 0.32, 1.45]} c="#2f3541" rough={0.9} />
    <Box p={[-0.35, 0.36 + lift, -0.05 + 0.1]} s={[1.7, 0.1 + lift, 1.05]} c="#e0b63a" rough={0.95} />
    <Box p={[-0.35, 0.405 + lift, 0.46]} s={[1.72, 0.07, 0.14]} c="#fff4d6" rough={0.95} />
    <Box p={[-0.35, 0.02, 0.5]} s={[1.78, 0.06, 0.1]} c="#2a2f3a" />
  </group>
);
