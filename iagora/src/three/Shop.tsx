import React, {useMemo} from 'react';
import * as THREE from 'three';
import {RoundedBox} from '@react-three/drei';
import {canvasTex, Blob, Dust} from './common';
import {rng} from '../lib/anim';

type V3 = [number, number, number];
const neonTex = (text: string, w = 1024, h = 192) => canvasTex(w, h, (c, W, H) => {
  c.fillStyle = '#0d0d0d'; c.fillRect(0, 0, W, H); c.strokeStyle = '#FFC107'; c.lineWidth = 8; c.strokeRect(10, 10, W - 20, H - 20);
  c.textAlign = 'center'; c.font = '900 italic 92px Montserrat'; c.shadowColor = '#FFC107'; c.shadowBlur = 28; c.fillStyle = '#ffe58a'; c.fillText(text, W / 2, H / 2 + 32);
});
const Boxes: React.FC<{pos: V3; n: number; cols: number}> = ({pos, n, cols}) => {
  const items = useMemo(() => { const r = rng(2); return Array.from({length: n}, (_, i) => ({x: (i % cols) * 0.2, y: Math.floor(i / cols) * 0.27, c: r() < 0.5 ? '#f3f1ea' : '#FFC107', h: 0.18 + r() * 0.04})); }, [n, cols]);
  return <group position={pos}>{items.map((b, i) => <group key={i} position={[b.x, b.y, 0]}><mesh><boxGeometry args={[0.16, b.h, 0.12]} /><meshStandardMaterial color={b.c} roughness={0.6} /></mesh><mesh position={[0, 0, 0.061]}><planeGeometry args={[0.1, 0.03]} /><meshBasicMaterial color="#0d0d0d" /></mesh></group>)}</group>;
};
export const ShopBack: React.FC<{t: number}> = ({t}) => {
  const neon = useMemo(() => neonTex('ASSISTÊNCIA TÉCNICA'), []);
  const peg = useMemo(() => canvasTex(256, 256, (c, w, h) => { c.fillStyle = '#191a1f'; c.fillRect(0, 0, w, h); c.fillStyle = '#2c2d34'; for (let x = 8; x < w; x += 16) for (let y = 8; y < h; y += 16) { c.beginPath(); c.arc(x, y, 2.2, 0, 7); c.fill(); } }), []);
  const check = useMemo(() => canvasTex(128, 128, (c) => { for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) { c.fillStyle = (i + j) % 2 ? '#e8e7e2' : '#18191d'; c.fillRect(i * 32, j * 32, 32, 32); } }), []);
  check.wrapS = check.wrapT = THREE.RepeatWrapping; check.repeat.set(10, 6);
  return (
    <group>
      <mesh position={[0, 1.7, -1.45]}><planeGeometry args={[8, 3.8]} /><meshStandardMaterial color="#202228" roughness={0.9} /></mesh>
      <mesh position={[-0.9, 1.35, -1.43]}><planeGeometry args={[1.8, 1.4]} /><meshStandardMaterial map={peg} /></mesh>
      <mesh position={[0, 1.95, -1.4]}><planeGeometry args={[1.15, 0.215]} /><meshBasicMaterial map={neon} /></mesh>
      <mesh position={[0, 1.95, -1.3]}><planeGeometry args={[4.5, 2.2]} /><meshBasicMaterial color="#FFC107" transparent opacity={0.05} /></mesh>
      <Boxes pos={[0.2, 1.1, -1.3]} n={12} cols={5} />
      {[1.0, 1.35].map((y, i) => <mesh key={i} position={[0.75, y - 0.12, -1.3]}><boxGeometry args={[1.2, 0.03, 0.2]} /><meshStandardMaterial color="#FFC107" /></mesh>)}
      {/* ferramentas */}
      {[0, 1, 2, 3, 4].map((i) => <mesh key={i} position={[-1.4 + i * 0.18, 1.3 + (i % 2) * 0.2, -1.4]} rotation={[0, 0, i * 0.2]}><boxGeometry args={[0.03, 0.22, 0.03]} /><meshStandardMaterial color={i % 2 ? '#FFC107' : '#cfd3d8'} /></mesh>)}
      <mesh position={[-1.0, 1.7, -1.4]}><planeGeometry args={[0.9, 0.2]} /><meshBasicMaterial map={useMemo(() => neonTex('ORÇAMENTO GRÁTIS', 512, 100), [])} /></mesh>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, 0.5]}><planeGeometry args={[10, 6]} /><meshStandardMaterial map={check} roughness={0.35} metalness={0.1} /></mesh>
      <Blob pos={[-0.4, 0.005, 0]} size={[0.9, 0.4]} o={0.5} /><Blob pos={[0.5, 0.005, 0]} size={[0.9, 0.4]} o={0.5} />
      <Dust t={t} n={26} />
    </group>
  );
};
export const ShopCounter: React.FC<{t: number; children?: React.ReactNode; lamp?: number}> = ({t, children, lamp = 1}) => {
  const top = 0.5, z0 = 0.22, z1 = 0.98, zc = (z0 + z1) / 2;
  const arm = useMemo(() => new THREE.TubeGeometry(new THREE.CatmullRomCurve3([new THREE.Vector3(0, 0, 0), new THREE.Vector3(0, 0.3, 0), new THREE.Vector3(-0.08, 0.5, 0.05), new THREE.Vector3(-0.2, 0.5, 0.12)]), 24, 0.01, 8), []);
  return (
    <group>
      <mesh position={[0, top - 0.025, zc]}><boxGeometry args={[4, 0.05, z1 - z0]} /><meshStandardMaterial color="#2b2c33" roughness={0.3} metalness={0.2} /></mesh>
      <mesh position={[0, top - 0.002, z1 - 0.01]}><boxGeometry args={[4, 0.006, 0.02]} /><meshStandardMaterial color="#FFC107" emissive="#FFC107" emissiveIntensity={0.4} /></mesh>
      <mesh position={[0, (top - 0.05) / 2, z1 - 0.01]}><boxGeometry args={[4, top - 0.05, 0.02]} /><meshStandardMaterial color="#0d0d0d" roughness={0.4} /></mesh>
      {[-1.4, -0.7, 0, 0.7, 1.4].map((x, i) => <mesh key={i} position={[x, (top - 0.05) / 2, z1 + 0.003]}><boxGeometry args={[0.012, top - 0.05, 0.01]} /><meshStandardMaterial color="#FFC107" /></mesh>)}
      <mesh position={[0, (top - 0.05) / 2, zc]}><boxGeometry args={[3.9, top - 0.05, z1 - z0 - 0.04]} /><meshStandardMaterial color="#101114" /></mesh>
      {/* abajur com lupa */}
      <group position={[0.78, top, 0.42]}>
        <mesh position={[0, 0.01, 0]}><cylinderGeometry args={[0.07, 0.08, 0.02, 24]} /><meshStandardMaterial color="#0d0d0d" /></mesh>
        <mesh geometry={arm}><meshStandardMaterial color="#FFC107" /></mesh>
        <group position={[-0.2, 0.5, 0.12]}><mesh rotation={[0, 0, 0]}><torusGeometry args={[0.1, 0.012, 10, 36]} /><meshStandardMaterial color="#0d0d0d" /></mesh><mesh><circleGeometry args={[0.095, 30]} /><meshPhysicalMaterial color="#e8f6ff" transparent opacity={0.22} roughness={0.02} /></mesh><pointLight color="#fff4cf" intensity={lamp * 1.6} distance={1.5} /></group>
      </group>
      {/* sino */}
      <group position={[-1.0, top, 0.55]}><mesh position={[0, 0.02, 0]}><cylinderGeometry args={[0.045, 0.05, 0.025, 20]} /><meshStandardMaterial color="#FFC107" metalness={0.5} roughness={0.3} /></mesh><mesh position={[0, 0.045, 0]}><sphereGeometry args={[0.03, 16, 10, 0, 6.28, 0, 1.6]} /><meshStandardMaterial color="#FFC107" metalness={0.6} roughness={0.25} /></mesh></group>
      {/* bandeja de ferramentas */}
      <group position={[0.35, top, 0.7]}><RoundedBox args={[0.3, 0.02, 0.16]} radius={0.01}><meshStandardMaterial color="#16171b" /></RoundedBox>{[0, 1, 2, 3].map((i) => <mesh key={i} position={[-0.1 + i * 0.065, 0.02, 0]} rotation={[0, 0.3 * i, Math.PI / 2]}><cylinderGeometry args={[0.006, 0.006, 0.09, 8]} /><meshStandardMaterial color={i % 2 ? '#FFC107' : '#cfd3d8'} /></mesh>)}</group>
      {children}
    </group>
  );
};
export const ShopExterior: React.FC<{t: number}> = ({t}) => {
  const neon = useMemo(() => neonTex('ASSISTÊNCIA TÉCNICA'), []);
  const sky = useMemo(() => canvasTex(16, 256, (c, w, h) => { const g = c.createLinearGradient(0, 0, 0, h); g.addColorStop(0, '#12131a'); g.addColorStop(0.6, '#2a2433'); g.addColorStop(1, '#5a3a2a'); c.fillStyle = g; c.fillRect(0, 0, w, h); }), []);
  const glow = useMemo(() => canvasTex(128, 128, (c) => { const g = c.createRadialGradient(64, 64, 2, 64, 64, 64); g.addColorStop(0, 'rgba(255,214,102,.9)'); g.addColorStop(1, 'rgba(255,193,7,0)'); c.fillStyle = g; c.fillRect(0, 0, 128, 128); }), []);
  const bokeh = useMemo(() => { const r = rng(8); return Array.from({length: 26}, () => ({x: (r() - 0.5) * 7, y: 0.4 + r() * 2.5, s: 0.1 + r() * 0.3, o: 0.2 + r() * 0.4})); }, []);
  return (
    <group>
      <mesh position={[0, 2, -3.6]}><planeGeometry args={[14, 6]} /><meshBasicMaterial map={sky} /></mesh>
      {bokeh.map((b, i) => <mesh key={i} position={[b.x, b.y, -3.4]}><planeGeometry args={[b.s * 2, b.s * 2]} /><meshBasicMaterial map={glow} transparent opacity={b.o * (0.7 + 0.3 * Math.sin(t * 2 + i))} depthWrite={false} blending={THREE.AdditiveBlending} /></mesh>)}
      {/* fachada */}
      <mesh position={[0, 1.6, -1.2]}><boxGeometry args={[7, 3.4, 0.3]} /><meshStandardMaterial color="#25262d" roughness={0.8} /></mesh>
      <mesh position={[0.1, 1.72, -1.02]}><planeGeometry args={[1.5, 0.28]} /><meshBasicMaterial map={neon} /></mesh>
      <mesh position={[0.1, 1.72, -0.9]}><planeGeometry args={[5, 2]} /><meshBasicMaterial map={glow} transparent opacity={0.28} depthWrite={false} blending={THREE.AdditiveBlending} /></mesh>
      {/* toldo listrado */}
      {Array.from({length: 14}).map((_, i) => <mesh key={i} position={[-3 + i * 0.46, 1.42, -0.75]} rotation={[0.45, 0, 0]}><boxGeometry args={[0.23, 0.04, 0.7]} /><meshStandardMaterial color={i % 2 ? '#FFC107' : '#0d0d0d'} /></mesh>)}
      {/* porta e vitrines */}
      <mesh position={[0.9, 0.7, -1.04]}><boxGeometry args={[0.85, 1.4, 0.05]} /><meshStandardMaterial color="#0d0d0d" /></mesh>
      <mesh position={[0.9, 0.7, -1.0]}><planeGeometry args={[0.7, 1.28]} /><meshBasicMaterial color="#fff1b8" transparent opacity={0.85} /></mesh>
      <mesh position={[1.12, 0.7, -0.96]}><boxGeometry args={[0.02, 0.4, 0.03]} /><meshStandardMaterial color="#FFC107" /></mesh>
      {[-1.4, -0.4, 2.2].map((x, i) => <group key={i} position={[x, 0.85, -1.04]}><mesh><boxGeometry args={[0.85, 1.0, 0.04]} /><meshStandardMaterial color="#0d0d0d" /></mesh><mesh position={[0, 0, 0.03]}><planeGeometry args={[0.77, 0.92]} /><meshBasicMaterial color="#f9e6a5" transparent opacity={0.75} /></mesh>{[-0.2, 0.2].map((px, j) => <mesh key={j} position={[px, -0.1, 0.05]} rotation={[0, 0, 0.1 * (j ? 1 : -1)]}><boxGeometry args={[0.1, 0.2, 0.01]} /><meshStandardMaterial color="#2a2c33" /></mesh>)}</group>)}
      <mesh position={[0.9, 1.5, -0.95]}><planeGeometry args={[0.5, 0.14]} /><meshBasicMaterial map={useMemo(() => canvasTex(256, 70, (c, w, h) => { c.fillStyle = '#FFC107'; c.fillRect(0, 0, w, h); c.fillStyle = '#0d0d0d'; c.font = '900 italic 48px Montserrat'; c.textAlign = 'center'; c.fillText('ABERTO', w / 2, 52); }), [])} /></mesh>
      {/* calcada */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, 0.5]}><planeGeometry args={[14, 5]} /><meshStandardMaterial color="#35363e" roughness={0.9} /></mesh>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.002, 2.9]}><planeGeometry args={[14, 0.12]} /><meshStandardMaterial color="#FFC107" /></mesh>
      {/* poste */}
      <group position={[-1.3, 0, -0.5]}><mesh position={[0, 1.2, 0]}><cylinderGeometry args={[0.03, 0.04, 2.4, 12]} /><meshStandardMaterial color="#0d0d0d" /></mesh><mesh position={[0.2, 2.35, 0]}><sphereGeometry args={[0.1, 14, 10]} /><meshBasicMaterial color="#fff0b0" /></mesh><mesh position={[0.2, 2.35, 0.05]}><planeGeometry args={[1.4, 1.4]} /><meshBasicMaterial map={glow} transparent opacity={0.6} depthWrite={false} blending={THREE.AdditiveBlending} /></mesh></group>
      <Blob pos={[0, 0.005, 0]} size={[1, 0.4]} o={0.5} />
      <Dust t={t} n={20} center={[0, 1.2, 0]} />
    </group>
  );
};
