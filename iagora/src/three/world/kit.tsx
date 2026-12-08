import React, {useMemo} from 'react';
import * as THREE from 'three';
import {canvasTex} from '../common';
import {rng} from '../../lib/anim';

/** Kit de cenarios 3D estilizados do canal (reutilizavel nas proximas partes). Unidades: IAgo ~1.0 de altura (1 un ~ 1,6 m). */
export type V3 = [number, number, number];
export const Box: React.FC<{p: V3; s: V3; c?: string; r?: V3; rough?: number; metal?: number; emissive?: string; ei?: number; map?: THREE.Texture; opacity?: number}> = ({p, s, c = '#888', r, rough = 0.75, metal = 0.05, emissive = '#000', ei = 1, map, opacity}) => (
  <mesh position={p} rotation={r} castShadow receiveShadow><boxGeometry args={s} /><meshStandardMaterial color={c} roughness={rough} metalness={metal} emissive={emissive} emissiveIntensity={ei} map={map} transparent={opacity !== undefined} opacity={opacity ?? 1} /></mesh>
);
export const Cyl: React.FC<{p: V3; r: number; h: number; c?: string; r2?: number; rot?: V3; seg?: number; emissive?: string; ei?: number}> = ({p, r, h, c = '#888', r2, rot, seg = 20, emissive = '#000', ei = 1}) => (
  <mesh position={p} rotation={rot}><cylinderGeometry args={[r2 ?? r, r, h, seg]} /><meshStandardMaterial color={c} roughness={0.7} emissive={emissive} emissiveIntensity={ei} /></mesh>
);
export const Plane: React.FC<{p: V3; s: [number, number]; c?: string; r?: V3; map?: THREE.Texture; basic?: boolean; opacity?: number}> = ({p, s, c = '#fff', r, map, basic, opacity}) => (
  <mesh position={p} rotation={r}><planeGeometry args={s} />{basic ? <meshBasicMaterial color={c} map={map} transparent={opacity !== undefined} opacity={opacity ?? 1} /> : <meshStandardMaterial color={c} map={map} roughness={0.9} />}</mesh>
);

export type Tod = {sky: [string, string, string]; sun: string; sunY: number; amb: string; ambI: number; key: string; keyI: number; rim: string; fog: string; win: number; lamp: number; off?: boolean};
export const TOD: Record<'morning' | 'noon' | 'dusk' | 'night', Tod> = {
  morning: {sky: ['#ffb36b', '#ffd9a0', '#7fb2d9'], sun: '#fff1c2', sunY: 0.28, amb: '#ffe8cc', ambI: 0.75, key: '#ffd9a0', keyI: 2.2, rim: '#FFC107', fog: '#f2c9a0', win: 0.1, lamp: 0},
  noon: {sky: ['#8ec5f0', '#cfe8fa', '#eaf4fb'], sun: '#ffffff', sunY: 0.8, amb: '#fff', ambI: 0.9, key: '#fff7ea', keyI: 2.2, rim: '#FFC107', fog: '#d8e6f0', win: 0.05, lamp: 0},
  dusk: {sky: ['#3b2f5a', '#e0703a', '#ffb060'], sun: '#ff9a3c', sunY: 0.1, amb: '#c9a0b0', ambI: 0.5, key: '#ff9a50', keyI: 2.0, rim: '#FFC107', fog: '#6b4a5a', win: 0.35, lamp: 0.6},
  night: {sky: ['#05070f', '#0d1426', '#1b2340'], sun: '#8fa6ff', sunY: 0.9, amb: '#6070a0', ambI: 0.28, key: '#7f93d0', keyI: 0.9, rim: '#FFC107', fog: '#0a0f1e', win: 0.55, lamp: 1},
};
/** luzes para um periodo do dia */
export const TodLights: React.FC<{tod: Tod; extra?: React.ReactNode}> = ({tod, extra}) => (
  <>
    <ambientLight intensity={tod.ambI} color={tod.amb} />
    <hemisphereLight args={[tod.sky[2], '#2a2a30', 0.45]} />
    <directionalLight position={[-3, 3.4, 3.2]} intensity={tod.keyI} color={tod.key} />
    <directionalLight position={[2.4, 2, -2.5]} intensity={1.2} color={tod.rim} />
    {extra}
  </>
);
/** ceu em gradiente com sol (plano grande ao fundo) */
export const Sky: React.FC<{tod: Tod; z?: number; w?: number; h?: number; y?: number; sunX?: number}> = ({tod, z = -30, w = 90, h = 50, y = 8, sunX = 0}) => {
  const tex = useMemo(() => canvasTex(512, 512, (c, W, H) => {
    const g = c.createLinearGradient(0, 0, 0, H); g.addColorStop(0, tod.sky[0]); g.addColorStop(0.55, tod.sky[1]); g.addColorStop(1, tod.sky[2]); c.fillStyle = g; c.fillRect(0, 0, W, H);
    const sx = W * (0.5 + sunX), sy = H * (1 - tod.sunY); const rg = c.createRadialGradient(sx, sy, 0, sx, sy, H * 0.35); rg.addColorStop(0, tod.sun); rg.addColorStop(0.15, tod.sun + 'cc'); rg.addColorStop(1, tod.sun + '00'); c.fillStyle = rg; c.fillRect(0, 0, W, H);
    if (tod.win > 0.3) { const r = rng(3); c.fillStyle = '#ffffff'; for (let i = 0; i < 90; i++) { c.globalAlpha = 0.3 + r() * 0.7; c.fillRect(r() * W, r() * H * 0.55, 1.5, 1.5); } c.globalAlpha = 1; }
    if (tod.sky[0] !== '#05070f' && tod.sunY < 0.5) { const r = rng(9); for (let i = 0; i < 7; i++) { const cx = r() * W, cy = H * (0.25 + r() * 0.35); c.fillStyle = 'rgba(20,10,30,0.28)'; c.beginPath(); c.ellipse(cx, cy, 60 + r() * 60, 8 + r() * 8, 0, 0, 7); c.fill(); } }
  }), [tod]);
  return <mesh position={[0, y, z]}><planeGeometry args={[w, h]} /><meshBasicMaterial map={tex} fog={false} /></mesh>;
};
/** textura de fachada de predio com janelas acesas deterministicas */
export const facadeTex = (seed: number, cols: number, rows: number, wall: string, tod: Tod, litBias = 0) => canvasTex(256, 512, (c, W, H) => {
  c.fillStyle = wall; c.fillRect(0, 0, W, H); const r = rng(seed); const cw = W / cols, rh = H / rows;
  for (let i = 0; i < cols; i++) for (let j = 0; j < rows; j++) {
    const lit = !tod.off && r() < tod.win + litBias; c.fillStyle = lit ? (r() > 0.3 ? '#ffd27a' : '#ffe9b0') : (tod.win > 0.3 ? '#141a2a' : '#6f8ea8'); c.fillRect(i * cw + cw * 0.18, j * rh + rh * 0.2, cw * 0.64, rh * 0.6);
    c.fillStyle = 'rgba(0,0,0,0.25)'; c.fillRect(i * cw + cw * 0.18, j * rh + rh * 0.2, cw * 0.64, 3);
  }
  c.strokeStyle = 'rgba(0,0,0,0.18)'; for (let j = 0; j < rows; j++) { c.beginPath(); c.moveTo(0, j * rh); c.lineTo(W, j * rh); c.stroke(); }
});
export const Building: React.FC<{p: V3; s: V3; seed?: number; wall?: string; tod: Tod; cols?: number; rows?: number; litBias?: number; rooftop?: boolean}> = ({p, s, seed = 1, wall = '#8a8f98', tod, cols = 6, rows, litBias = 0, rooftop = true}) => {
  const tex = useMemo(() => facadeTex(seed, cols, rows ?? Math.max(4, Math.round(s[1] * 5)), wall, tod, litBias), [seed, tod, wall, cols, rows, s[1], litBias]);
  return (
    <group position={p}>
      <mesh position={[0, s[1] / 2, 0]}><boxGeometry args={s} /><meshStandardMaterial color="#fff" map={tex} roughness={0.85} emissiveMap={tex} emissive={tod.win > 0.3 && !tod.off ? '#ffffff' : '#000'} emissiveIntensity={tod.win > 0.3 && !tod.off ? 0.55 : 0} /></mesh>
      {rooftop && <mesh position={[0, s[1] + 0.03, 0]}><boxGeometry args={[s[0] * 1.02, 0.06, s[2] * 1.02]} /><meshStandardMaterial color="#3a3d45" /></mesh>}
    </group>
  );
};
/** fileira de predios de ambos os lados de uma avenida (profundidade em -z) */
export const Avenue: React.FC<{tod: Tod; len?: number; half?: number}> = ({tod, len = 40, half = 1.5}) => {
  const items = useMemo(() => { const r = rng(21); const out: {p: V3; s: V3; seed: number; wall: string}[] = []; const walls = ['#8d939c', '#9c8f86', '#7f8794', '#a39d94', '#6e7682'];
    for (let side = -1; side <= 1; side += 2) { let z = 4; while (z > -len) { const d = 1.4 + r() * 1.2; const h = 2.4 + r() * 4.5; out.push({p: [side * (half + 0.9 + d / 2), 0, z - d / 2], s: [d, h, d], seed: Math.floor(r() * 999), wall: walls[Math.floor(r() * walls.length)]}); z -= d + 0.05; } }
    return out; }, [len, half]);
  return <group>{items.map((b, i) => <Building key={i} p={b.p} s={b.s} seed={b.seed} wall={b.wall} tod={tod} />)}</group>;
};
export const Road: React.FC<{tod: Tod; len?: number; w?: number; z0?: number}> = ({tod, len = 60, w = 3.0, z0 = 6}) => {
  const tex = useMemo(() => canvasTex(512, 1024, (c, W, H) => {
    c.fillStyle = tod.win > 0.3 ? '#15171d' : '#3b3d44'; c.fillRect(0, 0, W, H);
    const r = rng(5); for (let i = 0; i < 1400; i++) { c.fillStyle = `rgba(255,255,255,${r() * 0.05})`; c.fillRect(r() * W, r() * H, 2 + r() * 3, 2 + r() * 3); }
    c.fillStyle = '#e9c24a'; for (let y = 0; y < H; y += 120) c.fillRect(W / 2 - 5, y, 10, 64);
    c.fillStyle = 'rgba(255,255,255,0.8)'; c.fillRect(24, 0, 6, H); c.fillRect(W - 30, 0, 6, H);
    for (let i = 0; i < 5; i++) { c.fillStyle = tod.win > 0.3 ? 'rgba(70,90,140,0.25)' : 'rgba(255,200,140,0.2)'; c.beginPath(); c.ellipse(r() * W, r() * H, 40 + r() * 60, 12 + r() * 16, 0, 0, 7); c.fill(); }
  }), [tod]);
  tex.wrapT = THREE.RepeatWrapping; tex.repeat.set(1, len / 6);
  return (
    <group>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.001, z0 - len / 2]}><planeGeometry args={[w, len]} /><meshStandardMaterial map={tex} roughness={0.55} metalness={tod.win > 0.3 ? 0.35 : 0.1} /></mesh>
      {[-1, 1].map((s) => <Box key={s} p={[s * (w / 2 + 0.6), 0.03, z0 - len / 2]} s={[1.2, 0.06, len]} c="#8e8b86" />)}
      {[-1, 1].map((s) => <Box key={'c' + s} p={[s * (w / 2 + 0.005), 0.035, z0 - len / 2]} s={[0.05, 0.07, len]} c="#b9b5ad" />)}
    </group>
  );
};
export const Tree: React.FC<{p: V3; s?: number; tod: Tod; seed?: number}> = ({p, s = 1, tod, seed = 1}) => {
  const night = tod.win > 0.3; const col = night ? '#142a1f' : tod.sunY < 0.4 ? '#4d6a2f' : '#3f8a3a';
  return (
    <group position={p} scale={s}>
      <Cyl p={[0, 0.3, 0]} r={0.045} h={0.6} c="#4a3426" />
      {[[0, 0.78, 0, 0.3], [0.14, 0.64, 0.05, 0.22], [-0.14, 0.68, -0.04, 0.24], [0.02, 0.98, 0, 0.2]].map(([x, y, z, r], i) => <mesh key={i} position={[x, y, z]}><icosahedronGeometry args={[r, 1]} /><meshStandardMaterial color={col} roughness={0.9} flatShading /></mesh>)}
    </group>
  );
};
export const StreetLamp: React.FC<{p: V3; tod: Tod; h?: number; side?: number}> = ({p, tod, h = 1.7, side = 1}) => (
  <group position={p}>
    <Cyl p={[0, h / 2, 0]} r={0.018} h={h} c="#2c2f36" />
    <Box p={[-side * 0.13, h, 0]} s={[0.3, 0.025, 0.025]} c="#2c2f36" />
    <Box p={[-side * 0.26, h - 0.02, 0]} s={[0.12, 0.04, 0.07]} c="#2c2f36" emissive="#ffd27a" ei={tod.lamp * 2.2} />
    {tod.lamp > 0.1 && <pointLight position={[-side * 0.26, h - 0.1, 0]} intensity={tod.lamp * 1.1} distance={3.2} color="#ffcf80" />}
  </group>
);
export const Car: React.FC<{p: V3; c?: string; r?: number; s?: number; tod: Tod; lights?: boolean}> = ({p, c = '#c9382f', r = 0, s = 1, tod, lights}) => (
  <group position={p} rotation={[0, r, 0]} scale={s}>
    <Box p={[0, 0.13, 0]} s={[0.46, 0.16, 1.0]} c={c} rough={0.35} metal={0.35} />
    <Box p={[0, 0.27, -0.04]} s={[0.4, 0.14, 0.52]} c={c} rough={0.35} metal={0.35} />
    <Box p={[0, 0.275, -0.04]} s={[0.405, 0.095, 0.47]} c="#9fc4de" rough={0.1} metal={0.5} />
    {[[-0.24, 0.07, 0.3], [0.24, 0.07, 0.3], [-0.24, 0.07, -0.3], [0.24, 0.07, -0.3]].map(([x, y, z], i) => <Cyl key={i} p={[x, y, z]} r={0.07} h={0.06} c="#111" rot={[0, 0, Math.PI / 2]} />)}
    {[-0.15, 0.15].map((x) => <Box key={x} p={[x, 0.14, 0.505]} s={[0.1, 0.05, 0.01]} c="#fff6d0" emissive="#fff6d0" ei={lights ? 2 : 0.2} />)}
    {[-0.15, 0.15].map((x) => <Box key={'t' + x} p={[x, 0.14, -0.505]} s={[0.1, 0.05, 0.01]} c="#a01010" emissive="#ff2a2a" ei={lights ? 1.2 : 0.15} />)}
  </group>
);
export const TrafficLight: React.FC<{p: V3; state?: 'r' | 'y' | 'g' | 'off'}> = ({p, state = 'r'}) => (
  <group position={p}>
    <Cyl p={[0, 0.8, 0]} r={0.02} h={1.6} c="#2c2f36" />
    <Box p={[0, 1.55, 0]} s={[0.1, 0.3, 0.08]} c="#1a1c20" />
    {([['r', 1.63, '#ff3b30'], ['y', 1.55, '#ffcc00'], ['g', 1.47, '#2ecc71']] as const).map(([k, y, col]) => <mesh key={k} position={[0, y, 0.045]}><circleGeometry args={[0.03, 16]} /><meshBasicMaterial color={state === k ? col : '#2a2a2a'} /></mesh>)}
  </group>
);
