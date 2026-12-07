import React, {useMemo} from 'react';
import * as THREE from 'three';
import {RoundedBox} from '@react-three/drei';
import {canvasTex} from './common';
import {rng} from '../lib/anim';

export type ScreenState = 'off' | 'lock' | 'power' | 'glitch' | 'logo';
const PW = 0.17, PH = 0.35, PD = 0.022;

const screens = () => ({
  lock: canvasTex(256, 540, (c, w, h) => { const g = c.createLinearGradient(0, 0, w, h); g.addColorStop(0, '#16161a'); g.addColorStop(0.6, '#2b2410'); g.addColorStop(1, '#FFC107'); c.fillStyle = g; c.fillRect(0, 0, w, h);
    c.fillStyle = '#fff'; c.textAlign = 'center'; c.font = '800 70px Montserrat'; c.fillText('10:42', w / 2, 150); c.font = '700 20px Montserrat'; c.fillText('quinta, 7 de dezembro', w / 2, 188);
    c.font = '900 italic 44px Montserrat'; c.fillStyle = '#FFC107'; c.fillText('IAgora?', w / 2, 330); c.fillStyle = 'rgba(255,255,255,.85)'; for (let i = 0; i < 4; i++) { c.beginPath(); c.roundRect(24, 400 + i * 28, w - 48, 20, 8); c.fill(); } }),
  power: canvasTex(256, 540, (c, w, h) => { c.fillStyle = '#0c0c0e'; c.fillRect(0, 0, w, h); c.fillStyle = '#FFC107'; c.font = '800 26px Montserrat'; c.textAlign = 'center'; c.fillText('Desligar', w / 2, 210);
    c.fillStyle = '#2b2b30'; c.beginPath(); c.roundRect(28, 250, w - 56, 64, 32); c.fill(); c.fillStyle = '#FFC107'; c.beginPath(); c.arc(62, 282, 26, 0, 7); c.fill(); c.fillStyle = '#111'; c.font = '900 28px Montserrat'; c.fillText('⏻', 62, 292); c.fillStyle = '#9a9aa2'; c.font = '700 16px Montserrat'; c.fillText('deslize para desligar', w / 2 + 14, 288); }),
  glitch: canvasTex(256, 540, (c, w, h) => { c.fillStyle = '#0b0b10'; c.fillRect(0, 0, w, h); const r = rng(3); for (let i = 0; i < 40; i++) { c.fillStyle = ['#ff2d55', '#00e5ff', '#FFC107', '#fff'][i % 4]; c.globalAlpha = 0.5; c.fillRect(r() * w, r() * h, 20 + r() * 160, 2 + r() * 8); } c.globalAlpha = 1; c.fillStyle = '#fff'; c.font = '800 22px Montserrat'; c.textAlign = 'center'; c.fillText('⚠ umidade', w / 2, h / 2); }),
  logo: canvasTex(256, 540, (c, w, h) => { c.fillStyle = '#0d0d0d'; c.fillRect(0, 0, w, h); const g = c.createRadialGradient(w / 2, h / 2, 10, w / 2, h / 2, 200); g.addColorStop(0, 'rgba(255,193,7,.45)'); g.addColorStop(1, 'rgba(255,193,7,0)'); c.fillStyle = g; c.fillRect(0, 0, w, h);
    c.textAlign = 'center'; c.font = '900 italic 58px Montserrat'; c.lineWidth = 8; c.strokeStyle = '#000'; c.strokeText('IAgora?', w / 2, h / 2 + 16); c.fillStyle = '#FFC107'; c.fillText('IAgora?', w / 2, h / 2 + 16);
    c.fillStyle = '#fff'; c.font = '700 18px Montserrat'; c.fillText('funcionando!', w / 2, h / 2 + 60); c.fillStyle = '#3ddc84'; c.fillRect(30, 60, 140, 14); c.fillRect(176, 60, 50, 14); }),
});
let SC: ReturnType<typeof screens> | null = null;

const caseShape = () => {
  const o = new THREE.Shape(); const r = 0.034, w = (PW + 0.022) / 2, h = (PH + 0.022) / 2;
  const rr = (s: THREE.Shape | THREE.Path, w: number, h: number, r: number) => { s.moveTo(-w + r, -h); s.lineTo(w - r, -h); s.quadraticCurveTo(w, -h, w, -h + r); s.lineTo(w, h - r); s.quadraticCurveTo(w, h, w - r, h); s.lineTo(-w + r, h); s.quadraticCurveTo(-w, h, -w, h - r); s.lineTo(-w, -h + r); s.quadraticCurveTo(-w, -h, -w + r, -h); };
  rr(o, w, h, r); const hole = new THREE.Path(); rr(hole, PW / 2 - 0.004, PH / 2 - 0.004, 0.024); o.holes.push(hole); return o;
};

export type PhoneProps = {position?: [number, number, number]; rotation?: [number, number, number]; scale?: number; screen?: ScreenState; glow?: number; showCase?: boolean; caseOff?: [number, number, number]; caseRot?: [number, number, number]; xray?: number; wet?: number; t?: number; back?: boolean};
export const Phone: React.FC<PhoneProps> = ({position = [0, 0, 0], rotation = [0, 0, 0], scale = 1, screen = 'lock', glow = 1, showCase = true, caseOff = [0, 0, 0], caseRot = [0, 0, 0], xray = 0, wet = 0, t = 0}) => {
  if (!SC) SC = screens();
  const cs = useMemo(() => new THREE.ExtrudeGeometry(caseShape(), {depth: 0.03, bevelEnabled: true, bevelSize: 0.004, bevelThickness: 0.004, bevelSegments: 2, curveSegments: 10}), []);
  const drops = useMemo(() => { const r = rng(11); return Array.from({length: 26}, () => [(r() - 0.5) * PW * 0.9, (r() - 0.5) * PH * 0.9, 0.004 + r() * 0.006, 0.004 + r() * 0.007] as number[]); }, []);
  const body = xray < 0.99;
  const shellOp = 1 - xray;
  const wetMats = wet > 0;
  return (
    <group position={position} rotation={rotation} scale={scale}>
      {/* corpo */}
      <RoundedBox args={[PW, PH, PD]} radius={0.02} smoothness={4}>
        <meshStandardMaterial color="#2a2c33" metalness={0.55} roughness={0.35} transparent={xray > 0.01} opacity={Math.max(0.0, shellOp * 0.9 + 0.0)} depthWrite={xray < 0.5} />
      </RoundedBox>
      {/* vidro/tela */}
      <mesh position={[0, 0, PD / 2 + 0.0008]}>
        <planeGeometry args={[PW - 0.014, PH - 0.016]} />
        <meshBasicMaterial map={screen === 'off' ? undefined : SC[screen]} color={screen === 'off' ? '#08080a' : new THREE.Color(glow, glow, glow)} transparent={xray > 0.01} opacity={shellOp} />
      </mesh>
      {/* brilho do vidro */}
      {screen === 'off' && <mesh position={[0, 0, PD / 2 + 0.0012]}><planeGeometry args={[PW - 0.014, PH - 0.016]} /><meshStandardMaterial color="#111" metalness={0.9} roughness={0.12} transparent opacity={0.35 * shellOp} /></mesh>}
      {/* camera (costas) */}
      <group position={[-0.03, PH / 2 - 0.055, -PD / 2 - 0.001]} rotation={[0, Math.PI, 0]}>
        <RoundedBox args={[0.07, 0.075, 0.006]} radius={0.012}><meshStandardMaterial color="#15161a" metalness={0.5} roughness={0.3} transparent={xray > 0.01} opacity={shellOp} /></RoundedBox>
        {[[-0.012, 0.016], [-0.012, -0.016], [0.014, 0]].map((p, i) => <mesh key={i} position={[p[0], p[1], 0.005]} rotation={[Math.PI / 2, 0, 0]}><cylinderGeometry args={[0.0105, 0.0105, 0.006, 20]} /><meshStandardMaterial color="#050507" metalness={0.8} roughness={0.2} transparent={xray > 0.01} opacity={shellOp} /></mesh>)}
      </group>
      {/* porta USB-C */}
      <mesh position={[0, -PH / 2 - 0.0005, 0]}><boxGeometry args={[0.032, 0.004, 0.0075]} /><meshStandardMaterial color="#000" /></mesh>
      {/* capinha amarela */}
      {showCase && <group position={caseOff} rotation={caseRot}><mesh geometry={cs} position={[0, 0, -PD / 2 - 0.004]}><meshStandardMaterial color="#FFC107" roughness={0.55} metalness={0.05} transparent={xray > 0.01} opacity={shellOp} /></mesh>
        <mesh position={[0, 0, -PD / 2 - 0.006]}><planeGeometry args={[PW + 0.01, PH + 0.01]} /><meshStandardMaterial color="#e6ac00" side={THREE.BackSide} /></mesh></group>}
      {/* gotas na tela */}
      {wetMats && drops.map((d, i) => i < 26 * wet && <mesh key={i} position={[d[0], d[1] - ((t * 0.02 * (i % 5)) % 0.02), PD / 2 + 0.0015 + d[2] * 0.2]} scale={[1, 1.35, 0.5]}><sphereGeometry args={[d[3], 10, 10]} /><meshPhysicalMaterial color="#bfe8ff" transparent opacity={0.55} roughness={0.05} metalness={0} /></mesh>)}
      {/* interior (raio-X) */}
      {xray > 0.02 && <group position={[0, 0, 0]}>{/* bateria */}
        <RoundedBox args={[PW * 0.78, PH * 0.38, 0.008]} radius={0.006} position={[0, -0.06, 0.0]}><meshStandardMaterial color="#9aa7b4" metalness={0.5} roughness={0.35} transparent opacity={xray} /></RoundedBox>
        <mesh position={[0, -0.06, 0.0045]}><planeGeometry args={[PW * 0.6, 0.03]} /><meshBasicMaterial color="#FFC107" transparent opacity={xray} /></mesh>
        {/* placa */}
        <RoundedBox args={[PW * 0.78, PH * 0.32, 0.005]} radius={0.004} position={[0, 0.105, 0.002]}><meshStandardMaterial color="#0e5a3a" metalness={0.3} roughness={0.5} transparent opacity={xray} /></RoundedBox>
        {[[-0.04, 0.12, 0.04, 0.04], [0.03, 0.13, 0.05, 0.035], [-0.01, 0.075, 0.03, 0.02], [0.045, 0.08, 0.025, 0.025]].map((c, i) => <mesh key={i} position={[c[0], c[1], 0.0075]}><boxGeometry args={[c[2], c[3], 0.006]} /><meshStandardMaterial color="#1c1c20" metalness={0.6} roughness={0.3} transparent opacity={xray} /></mesh>)}
        {[[-0.04, 0.12], [0.03, 0.13]].map((c, i) => <mesh key={i} position={[c[0], c[1], 0.0112]}><planeGeometry args={[0.02, 0.006]} /><meshBasicMaterial color="#FFC107" transparent opacity={xray} /></mesh>)}
        {/* conector */}
        <mesh position={[0, -PH / 2 + 0.018, 0.002]}><boxGeometry args={[0.05, 0.02, 0.008]} /><meshStandardMaterial color="#bdbdbd" metalness={0.8} roughness={0.25} transparent opacity={xray} /></mesh>
      </group>}
    </group>
  );
};

export const PhoneCase: React.FC<{position?: [number, number, number]; rotation?: [number, number, number]; scale?: number}> = ({position = [0, 0, 0], rotation = [0, 0, 0], scale = 1}) => {
  const cs = useMemo(() => new THREE.ExtrudeGeometry(caseShape(), {depth: 0.03, bevelEnabled: true, bevelSize: 0.004, bevelThickness: 0.004, bevelSegments: 2, curveSegments: 10}), []);
  return <group position={position} rotation={rotation} scale={scale}><mesh geometry={cs}><meshStandardMaterial color="#FFC107" roughness={0.55} /></mesh>
    <mesh position={[0, 0, 0.0]}><planeGeometry args={[PW + 0.01, PH + 0.01]} /><meshStandardMaterial color="#e6ac00" side={THREE.DoubleSide} /></mesh></group>;
};
