import React, {useMemo} from 'react';
import * as THREE from 'three';
import {RoundedBox} from '@react-three/drei';
import {canvasTex, Blob} from './common';
import {rng} from '../lib/anim';
import {Phone} from './Phone';

type V3 = [number, number, number];
const steel = <meshStandardMaterial color="#c3c8cf" metalness={0.75} roughness={0.28} />;

export const Jar: React.FC<{position: V3; rotation?: V3; scale?: number}> = ({position, rotation = [0, 0, 0], scale = 1}) => {
  const lab = useMemo(() => canvasTex(256, 128, (c, w, h) => { c.fillStyle = '#FFC107'; c.fillRect(0, 0, w, h); c.fillStyle = '#0d0d0d'; c.font = '900 italic 64px Montserrat'; c.textAlign = 'center'; c.fillText('ARROZ', w / 2, 84); c.strokeStyle = '#0d0d0d'; c.lineWidth = 6; c.strokeRect(6, 6, w - 12, h - 12); }), []);
  return (
    <group position={position} rotation={rotation} scale={scale}>
      <mesh position={[0, 0.1, 0]}><cylinderGeometry args={[0.075, 0.075, 0.2, 28]} /><meshPhysicalMaterial color="#dff3ff" transparent opacity={0.28} roughness={0.05} /></mesh>
      <mesh position={[0, 0.085, 0]}><cylinderGeometry args={[0.068, 0.068, 0.17, 28]} /><meshStandardMaterial color="#f6f0e0" roughness={0.9} /></mesh>
      <mesh position={[0, 0.215, 0]}><cylinderGeometry args={[0.078, 0.078, 0.03, 28]} /><meshStandardMaterial color="#0d0d0d" roughness={0.4} /></mesh>
      <mesh position={[0, 0.236, 0]}><cylinderGeometry args={[0.07, 0.078, 0.012, 28]} /><meshStandardMaterial color="#FFC107" /></mesh>
      <mesh position={[0, 0.1, 0.0765]}><planeGeometry args={[0.1, 0.05]} /><meshBasicMaterial map={lab} /></mesh>
    </group>
  );
};
export const Bowl: React.FC<{position: V3; rice?: boolean; scale?: number}> = ({position, rice = true, scale = 1}) => {
  const tex = useMemo(() => canvasTex(256, 256, (c, w, h) => { c.fillStyle = '#f7f1e1'; c.fillRect(0, 0, w, h); const r = rng(9); for (let i = 0; i < 700; i++) { c.fillStyle = r() < 0.5 ? '#fff' : '#e8dfc8'; c.save(); c.translate(r() * w, r() * h); c.rotate(r() * 3.14); c.fillRect(-4, -1.5, 8, 3); c.restore(); } }), []);
  return (
    <group position={position} scale={scale}>
      <mesh position={[0, 0.115, 0]}><sphereGeometry args={[0.135, 36, 18, 0, Math.PI * 2, Math.PI / 2, Math.PI / 2]} /><meshStandardMaterial color="#1d1d20" roughness={0.35} side={THREE.DoubleSide} /></mesh>
      <mesh position={[0, 0.115, 0]} rotation={[Math.PI / 2, 0, 0]}><torusGeometry args={[0.135, 0.007, 10, 40]} /><meshStandardMaterial color="#FFC107" /></mesh>
      {rice && <mesh position={[0, 0.088, 0]} rotation={[-Math.PI / 2, 0, 0]}><circleGeometry args={[0.122, 30]} /><meshStandardMaterial map={tex} roughness={0.9} /></mesh>}
    </group>
  );
};
export const Grains: React.FC<{n: number; fn: (i: number) => {p: V3; r: V3; s: number; v?: number}; color?: string}> = ({n, fn, color = '#f6f0dc'}) => {
  const d = useMemo(() => new THREE.Object3D(), []);
  return <instancedMesh args={[undefined, undefined, n]} frustumCulled={false} ref={(m) => { if (!m) return; for (let i = 0; i < n; i++) { const g = fn(i); d.position.set(...g.p); d.rotation.set(...g.r); const s = (g.s) * (g.v ?? 1); d.scale.set(s, s, s * 3.2); d.updateMatrix(); m.setMatrixAt(i, d.matrix); } m.instanceMatrix.needsUpdate = true; }}><sphereGeometry args={[1, 10, 8]} /><meshStandardMaterial color={color} roughness={0.55} /></instancedMesh>;
};

/** tunel macro do conector (corte lateral) para a demo das particulas */
export const PortTunnel: React.FC<{t: number}> = ({t}) => {
  const n = 120; const seeds = useMemo(() => { const r = rng(33); return Array.from({length: n}, () => ({d: r() * 3.2, y: (r() - 0.5) * 0.18, z: (r() - 0.5) * 0.2, rx: r() * 6, ry: r() * 6, rz: r() * 6, lane: r()})); }, []);
  const pins = Array.from({length: 12}, (_, i) => i);
  const jam = Math.min(1, Math.max(0, (t - 1.2) / 2.2));
  return (
    <group>
      {/* corpo do conector (vidro) */}
      <mesh position={[0.2, 0, 0]}><boxGeometry args={[2.6, 0.5, 0.56]} /><meshPhysicalMaterial color="#9fb4c8" transparent opacity={0.16} roughness={0.05} metalness={0.2} side={THREE.DoubleSide} depthWrite={false} /></mesh>
      <mesh position={[0.2, 0.26, 0]}><boxGeometry args={[2.62, 0.035, 0.58]} /><meshStandardMaterial color="#d6d9de" metalness={0.8} roughness={0.25} /></mesh>
      <mesh position={[0.2, -0.26, 0]}><boxGeometry args={[2.62, 0.035, 0.58]} /><meshStandardMaterial color="#d6d9de" metalness={0.8} roughness={0.25} /></mesh>
      {/* lingueta + pinos */}
      <mesh position={[0.6, 0, 0]}><boxGeometry args={[1.7, 0.05, 0.34]} /><meshStandardMaterial color="#2a2c33" metalness={0.5} roughness={0.4} /></mesh>
      {pins.map((i) => <React.Fragment key={i}><mesh position={[-0.1 + i * 0.1, 0.045, (i % 2 ? 1 : -1) * 0.1 - 0.0 + 0.0]}><boxGeometry args={[0.065, 0.025, 0.05]} /><meshStandardMaterial color="#FFC107" metalness={0.9} roughness={0.2} emissive="#FFC107" emissiveIntensity={0.35 + 0.5 * jam * Math.max(0, Math.sin(t * 9 + i))} /></mesh><mesh position={[-0.1 + i * 0.1, -0.045, (i % 2 ? -1 : 1) * 0.1]}><boxGeometry args={[0.065, 0.025, 0.05]} /><meshStandardMaterial color="#FFC107" metalness={0.9} roughness={0.2} /></mesh></React.Fragment>)}
      {/* graos de arroz entrando */}
      <Grains n={n} fn={(i) => { const s = seeds[i]; const u = Math.max(0, t * 0.62 - s.d * 0.38); const settle = Math.min(1, u); const x0 = -3.2 + u * 2.6 * (s.lane < 0.5 ? 1 : 1); const x = Math.min(x0, -0.2 + s.lane * 1.35 - jam * 0.02); const y = s.y * (1 - 0.6 * settle) + (x0 < x ? 0.18 * Math.sin(u * 9 + s.rx) : 0) * 0.0; const vis = u > 0 ? 1 : 0; return {p: [x, y * 0.9 - 0.02 + (x >= -0.2 ? 0.0 : 0), s.z], r: [s.rx + t * 1.5 * (x0 < x ? 1 : 0), s.ry, s.rz], s: 0.05, v: vis}; }} />
      {/* poeira fina */}
      <Grains n={60} color="#cdb98a" fn={(i) => { const s = seeds[i]; const u = Math.max(0, t * 0.5 - s.d * 0.3); return {p: [-2 + u * 1.9 - s.lane * 0.3, s.y * 1.3 + Math.sin(u * 5 + i) * 0.03, s.z * 1.3], r: [0, 0, 0], s: 0.012, v: u > 0 ? 1 : 0}; }} />
      {/* brilho de curto */}
      {jam > 0.5 && <pointLight position={[0.3, 0, 0]} intensity={Math.max(0, Math.sin(t * 14)) * 6 * jam} color="#ff5a3c" distance={2} />}
    </group>
  );
};

export const Cable: React.FC<{a: V3; b: V3; sag?: number; r?: number; color?: string}> = ({a, b, sag = 0.18, r = 0.008, color = '#f4f4f1'}) => {
  const mid: V3 = [(a[0] + b[0]) / 2, Math.min(a[1], b[1]) - sag, (a[2] + b[2]) / 2 + 0.03];
  const geo = new THREE.TubeGeometry(new THREE.CatmullRomCurve3([new THREE.Vector3(...a), new THREE.Vector3(...mid), new THREE.Vector3(...b)]), 32, r, 8);
  return <mesh geometry={geo}><meshStandardMaterial color={color} roughness={0.5} /></mesh>;
};
export const Charger: React.FC<{brick: V3; plug: V3; plugRot?: V3; t: number; sag?: number}> = ({brick, plug, plugRot = [0, 0, 0], sag = 0.2}) => (
  <group>
    <RoundedBox args={[0.15, 0.15, 0.09]} radius={0.02} position={brick}><meshStandardMaterial color="#f5f5f2" roughness={0.4} /></RoundedBox>
    <mesh position={[brick[0], brick[1], brick[2] + 0.046]}><circleGeometry args={[0.045, 24]} /><meshStandardMaterial color="#FFC107" emissive="#FFC107" emissiveIntensity={0.3} /></mesh>
    <mesh position={[brick[0] - 0.052, brick[1], brick[2]]}><boxGeometry args={[0.012, 0.02, 0.012]} /><meshStandardMaterial color="#222" /></mesh>
    <Cable a={[brick[0] + 0.075, brick[1], brick[2]]} b={plug} sag={sag} r={0.013} />
    <group position={plug} rotation={plugRot} scale={1.6}>
      <RoundedBox args={[0.034, 0.07, 0.022]} radius={0.007}><meshStandardMaterial color="#17181c" roughness={0.45} /></RoundedBox>
      <mesh position={[0, 0.05, 0]}><boxGeometry args={[0.024, 0.03, 0.009]} /><meshStandardMaterial color="#d0d3d8" metalness={0.85} roughness={0.25} /></mesh>
    </group>
  </group>
);

export const Towel: React.FC<{position: V3; rotation?: V3; t: number; amp?: number; scale?: number}> = ({position, rotation = [0, 0, 0], t, amp = 1, scale = 1}) => {
  const tex = useMemo(() => canvasTex(128, 128, (c, w, h) => { c.fillStyle = '#fbfbf8'; c.fillRect(0, 0, w, h); c.fillStyle = '#FFC107'; c.fillRect(0, 20, w, 18); c.fillRect(0, 90, w, 18); }), []);
  const geo = useMemo(() => new THREE.PlaneGeometry(0.34, 0.26, 18, 14), []);
  const pos = geo.attributes.position as THREE.BufferAttribute;
  for (let i = 0; i < pos.count; i++) { const x = pos.getX(i), y = pos.getY(i); pos.setZ(i, amp * (Math.sin(x * 22 + t * 12) * 0.012 + Math.sin(y * 18 - t * 9) * 0.008 + 0.012 * Math.sin(x * 9 + y * 7 + t * 5))); }
  pos.needsUpdate = true; geo.computeVertexNormals();
  return <mesh geometry={geo} position={position} rotation={rotation} scale={scale}><meshStandardMaterial map={tex} side={THREE.DoubleSide} roughness={0.95} /></mesh>;
};

export const Stand: React.FC<{position: V3}> = ({position}) => (
  <group position={position}>
    <RoundedBox args={[0.2, 0.025, 0.14]} radius={0.01}><meshStandardMaterial color="#0d0d0d" roughness={0.4} /></RoundedBox>
    <mesh position={[0, 0.012, 0.05]}><boxGeometry args={[0.2, 0.012, 0.012]} /><meshStandardMaterial color="#FFC107" /></mesh>
    <RoundedBox args={[0.19, 0.2, 0.014]} radius={0.007} position={[0, 0.11, -0.05]} rotation={[-0.25, 0, 0]}><meshStandardMaterial color="#202024" roughness={0.4} /></RoundedBox>
    <Blob pos={[0, -0.0, 0]} size={[0.3, 0.2]} o={0.4} />
  </group>
);
/** correntes de vento */
export const Wind: React.FC<{t: number; t0: number; center: V3; strength?: number}> = ({t, t0, center, strength = 1}) => {
  const n = 46; const seeds = useMemo(() => { const r = rng(44); return Array.from({length: n}, () => ({y: (r() - 0.5) * 0.5, z: (r() - 0.2) * 0.4, ph: r() * 6.28, sp: 0.7 + r() * 0.8, len: 0.06 + r() * 0.1})); }, []);
  const k = Math.min(1, Math.max(0, (t - t0) / 0.6));
  return <group>{seeds.map((s, i) => { const u = ((t - t0) * 0.45 * s.sp + i * 0.137) % 1; const x = center[0] - 0.7 + u * 1.5; const y = center[1] + s.y + Math.sin(u * 9 + s.ph) * 0.05 * (1 + (Math.abs(x - center[0]) < 0.25 ? 0.6 : 0)); return <mesh key={i} position={[x, y, center[2] + s.z]} rotation={[0, 0, Math.cos(u * 9 + s.ph) * 0.4]} scale={[s.len * 2.4, 1, 1]} visible={k > 0}><capsuleGeometry args={[0.004, 0.06, 4, 8]} /><meshBasicMaterial color={i % 5 === 0 ? '#FFC107' : '#ffffff'} transparent opacity={0.7 * k * Math.sin(u * Math.PI) * strength} /></mesh>; })}</group>;
};
export const Dryer: React.FC<{position: V3; rotation?: V3; scale?: number; flip?: boolean}> = ({position, rotation = [0, 0, 0], scale = 1, flip}) => (
  <group position={position} rotation={rotation} scale={[flip ? -scale : scale, scale, scale]}>
    <mesh rotation={[0, 0, Math.PI / 2]}><cylinderGeometry args={[0.062, 0.062, 0.2, 28]} /><meshStandardMaterial color="#17181c" roughness={0.35} metalness={0.2} /></mesh>
    <mesh position={[0.13, 0, 0]} rotation={[0, 0, Math.PI / 2]}><cylinderGeometry args={[0.07, 0.056, 0.07, 28]} /><meshStandardMaterial color="#FFC107" roughness={0.4} /></mesh>
    <mesh position={[-0.105, 0, 0]} rotation={[0, 0, Math.PI / 2]}><cylinderGeometry args={[0.058, 0.058, 0.02, 28]} /><meshStandardMaterial color="#2e2e2e" /></mesh>
    <RoundedBox args={[0.045, 0.14, 0.05]} radius={0.015} position={[-0.03, -0.12, 0]} rotation={[0, 0, 0.15]}><meshStandardMaterial color="#FFC107" roughness={0.45} /></RoundedBox>
    <mesh position={[0.0, 0.065, 0]}><boxGeometry args={[0.05, 0.012, 0.02]} /><meshStandardMaterial color="#e43" /></mesh>
  </group>
);
export const HotAir: React.FC<{t: number; origin: V3; dir?: V3; on?: number}> = ({t, origin, dir = [1, 0, 0], on = 1}) => {
  const n = 34; const seeds = useMemo(() => { const r = rng(55); return Array.from({length: n}, () => ({a: r() * 6.28, rr: r(), sp: 0.8 + r() * 0.8})); }, []);
  return <group>{seeds.map((s, i) => { const u = (t * 0.9 * s.sp + i * 0.31) % 1; const sp = 0.05 + u * 0.18 * s.rr; return <mesh key={i} position={[origin[0] + dir[0] * u * 0.55, origin[1] + Math.sin(s.a) * sp, origin[2] + Math.cos(s.a) * sp * 0.6]} scale={0.02 + u * 0.03} visible={on > 0.01}><sphereGeometry args={[1, 8, 8]} /><meshBasicMaterial color={u < 0.4 ? '#ffb347' : '#ff7a3c'} transparent opacity={0.55 * (1 - u) * on} /></mesh>; })}</group>;
};
export const Glass: React.FC<{position: V3; tilt?: number; wob?: number; level?: number}> = ({position, tilt = 0, wob = 0, level = 0.75}) => (
  <group position={position} rotation={[0, 0, tilt]}>
    <mesh position={[0, 0.065, 0]}><cylinderGeometry args={[0.048, 0.038, 0.13, 28, 1, true]} /><meshPhysicalMaterial color="#e8f6ff" transparent opacity={0.3} roughness={0.04} side={THREE.DoubleSide} /></mesh>
    <mesh position={[0, 0.004, 0]}><cylinderGeometry args={[0.038, 0.038, 0.008, 28]} /><meshPhysicalMaterial color="#e8f6ff" transparent opacity={0.5} /></mesh>
    <group position={[0, 0.0, 0]} rotation={[0, 0, -tilt * 0.8 + wob]}><mesh position={[0, 0.0 + 0.055 * level + 0.006, 0]}><cylinderGeometry args={[0.044 - 0.004 * (1 - level), 0.038, 0.11 * level, 28]} /><meshPhysicalMaterial color="#5ec8ff" transparent opacity={0.65} emissive="#0b5c86" emissiveIntensity={0.4} /></mesh></group>
  </group>
);
export const Drips: React.FC<{t: number; origin: V3; floorY: number; rate?: number; t0?: number; t1?: number}> = ({t, origin, floorY, rate = 0.19, t0 = 0, t1 = 99}) => {
  const n = 14;
  return <group>{Array.from({length: n}).map((_, i) => { const ts = t0 + i * rate + (i % 3) * 0.04; const u = t - ts; const h = origin[1] - floorY; const fall = Math.sqrt((2 * h) / 6.5); if (u < 0 || u > fall || ts > t1) return null; return <mesh key={i} position={[origin[0] + ((i * 37) % 7 - 3) * 0.008, origin[1] - 0.5 * 6.5 * u * u, origin[2]]} scale={[1, 1.5, 1]}><sphereGeometry args={[0.011, 10, 10]} /><meshPhysicalMaterial color="#9fdcff" transparent opacity={0.85} /></mesh>; })}</group>;
};
export const Sparkle: React.FC<{position: V3; t: number; s?: number; color?: string}> = ({position, t, s = 1, color = '#FFC107'}) => <mesh position={position} rotation={[t * 2, t * 3, 0]} scale={s}><octahedronGeometry args={[0.02, 0]} /><meshBasicMaterial color={color} /></mesh>;
export const Fog: React.FC<{t: number; position?: V3; w?: number; h?: number; n?: number; op?: number}> = ({t, position = [0, 0, 0.05], w = 0.3, h = 0.4, n = 7, op = 0.35}) => {
  const tex = useMemo(() => canvasTex(128, 128, (c) => { const g = c.createRadialGradient(64, 64, 2, 64, 64, 64); g.addColorStop(0, 'rgba(200,235,255,.9)'); g.addColorStop(1, 'rgba(200,235,255,0)'); c.fillStyle = g; c.fillRect(0, 0, 128, 128); }), []);
  return <group position={position}>{Array.from({length: n}).map((_, i) => <mesh key={i} position={[((i * 53) % 9 - 4) * w * 0.12 + Math.sin(t * 0.6 + i) * 0.02, ((i * 29) % 9 - 4) * h * 0.1 + Math.cos(t * 0.5 + i * 2) * 0.02, i * 0.004]}><planeGeometry args={[w * 0.6, w * 0.6]} /><meshBasicMaterial map={tex} transparent opacity={op * (0.6 + 0.4 * Math.sin(t * 1.4 + i))} depthWrite={false} blending={THREE.AdditiveBlending} /></mesh>)}</group>;
};
/** gag: celular de chef dentro da panela de "risoto" */
export const RisottoGag: React.FC<{t: number; k: number; position: V3}> = ({t, k, position}) => (
  <group position={position} scale={Math.max(0.001, k)} rotation={[0, Math.sin(t * 3) * 0.2, Math.sin(t * 5) * 0.06]}>
    <mesh position={[0, 0.06, 0]}><cylinderGeometry args={[0.14, 0.12, 0.12, 30]} />{steel}</mesh>
    <mesh position={[0, 0.121, 0]} rotation={[-Math.PI / 2, 0, 0]}><circleGeometry args={[0.135, 30]} /><meshStandardMaterial color="#f7ecc6" roughness={0.9} /></mesh>
    {[-1, 1].map((s) => <mesh key={s} position={[s * 0.15, 0.09, 0]} rotation={[0, 0, Math.PI / 2]}><torusGeometry args={[0.025, 0.007, 8, 16]} /><meshStandardMaterial color="#0d0d0d" /></mesh>)}
    <Phone position={[0, 0.2, 0]} rotation={[0.1, 0, Math.sin(t * 4) * 0.15]} scale={0.7} screen="glitch" showCase={false} />
    <group position={[0, 0.39, 0.0]} rotation={[0, 0, Math.sin(t * 4) * 0.15]}><mesh><cylinderGeometry args={[0.045, 0.04, 0.05, 20]} /><meshStandardMaterial color="#fff" /></mesh><mesh position={[0, 0.05, 0]}><sphereGeometry args={[0.058, 18, 14]} /><meshStandardMaterial color="#fff" /></mesh></group>
    {[0, 1, 2, 3].map((i) => { const u = ((t * 0.8 + i * 0.25) % 1); return <mesh key={i} position={[(i - 1.5) * 0.05 + Math.sin(u * 7 + i) * 0.03, 0.15 + u * 0.35, 0.05]} scale={0.03 + u * 0.03}><sphereGeometry args={[1, 8, 8]} /><meshBasicMaterial color="#fff" transparent opacity={0.6 * (1 - u)} /></mesh>; })}
    <Sparkle position={[0.2, 0.35, 0.05]} t={t} s={1.2} /><Sparkle position={[-0.22, 0.28, 0.05]} t={t + 1} s={0.9} color="#fff" />
  </group>
);
