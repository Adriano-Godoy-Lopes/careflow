import React, {useMemo} from 'react';
import * as THREE from 'three';
import {RoundedBox} from '@react-three/drei';
import {Blob, Dust, canvasTex} from './common';
import {rng} from '../lib/anim';
import {COUNTER_Y as CY} from '../world';

const steel = <meshStandardMaterial color="#c3c8cf" metalness={0.75} roughness={0.28} />;

export const KitchenBack: React.FC<{t: number}> = ({t}) => {
  const tiles = useMemo(() => { const a: [number, number][] = []; for (let r = 0; r < 9; r++) for (let c = -9; c < 10; c++) a.push([c * 0.235 + (r % 2) * 0.117, 0.51 + r * 0.118]); return a; }, []);
  const wallTex = useMemo(() => canvasTex(64, 256, (c, w, h) => { const g = c.createLinearGradient(0, 0, 0, h); g.addColorStop(0, '#1b1c20'); g.addColorStop(0.5, '#2b2d33'); g.addColorStop(1, '#202227'); c.fillStyle = g; c.fillRect(0, 0, w, h); }), []);
  const glow = useMemo(() => canvasTex(256, 256, (c) => { const g = c.createRadialGradient(128, 128, 5, 128, 128, 128); g.addColorStop(0, 'rgba(255,224,130,.8)'); g.addColorStop(1, 'rgba(255,193,7,0)'); c.fillStyle = g; c.fillRect(0, 0, 256, 256); }), []);
  return (
    <group>
      <mesh position={[0, 1.7, -1.45]}><planeGeometry args={[8, 3.8]} /><meshStandardMaterial map={wallTex} roughness={0.9} /></mesh>
      {/* azulejos */}
      <group position={[0, 0, -1.43]}>{tiles.map((p, i) => <mesh key={i} position={[p[0], p[1], 0]}><boxGeometry args={[0.225, 0.108, 0.02]} /><meshStandardMaterial color="#f1f0ec" roughness={0.3} metalness={0.05} /></mesh>)}</group>
      <mesh position={[0, 1.7, -1.4]}><boxGeometry args={[8, 0.05, 0.06]} /><meshStandardMaterial color="#FFC107" emissive="#FFC107" emissiveIntensity={0.25} /></mesh>
      {/* armarios superiores */}
      {[-1.5, -0.55, 0.4, 1.35].map((x, i) => <group key={i} position={[x, 2.45, -1.18]}><RoundedBox args={[0.88, 0.85, 0.5]} radius={0.02}><meshStandardMaterial color="#16171a" roughness={0.5} metalness={0.2} /></RoundedBox>
        <mesh position={[0.34 * (i % 2 ? -1 : 1), -0.3, 0.26]}><boxGeometry args={[0.03, 0.2, 0.03]} /><meshStandardMaterial color="#FFC107" emissive="#FFC107" emissiveIntensity={0.2} /></mesh></group>)}
      {/* janela */}
      <group position={[0.62, 2.0, -1.38]}><mesh><planeGeometry args={[0.62, 0.72]} /><meshBasicMaterial color="#fff3c9" /></mesh>
        <mesh position={[0, 0, 0.01]}><boxGeometry args={[0.03, 0.72, 0.02]} /><meshStandardMaterial color="#fff" /></mesh><mesh position={[0, 0, 0.01]}><boxGeometry args={[0.62, 0.03, 0.02]} /><meshStandardMaterial color="#fff" /></mesh>
        <mesh position={[0, 0, 0.5]}><planeGeometry args={[3.2, 3.2]} /><meshBasicMaterial map={glow} transparent opacity={0.45} depthWrite={false} /></mesh></group>
      {/* relogio */}
      <group position={[-0.62, 1.95, -1.4]}><mesh><circleGeometry args={[0.14, 40]} /><meshStandardMaterial color="#fff" /></mesh><mesh position={[0, 0, -0.005]}><circleGeometry args={[0.16, 40]} /><meshStandardMaterial color="#111" /></mesh>
        <mesh position={[0, 0.04, 0.005]} rotation={[0, 0, -t * 0.02]}><boxGeometry args={[0.012, 0.09, 0.004]} /><meshBasicMaterial color="#111" /></mesh><mesh position={[0.03, 0, 0.005]} rotation={[0, 0, 1.6 - t * 0.005]}><boxGeometry args={[0.012, 0.07, 0.004]} /><meshBasicMaterial color="#FFC107" /></mesh></group>
      {/* piso */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, 0.5]}><planeGeometry args={[8, 6]} /><meshStandardMaterial color="#1a1b1f" roughness={0.5} metalness={0.15} /></mesh>
      <Blob pos={[0, 0.005, 0]} size={[0.9, 0.4]} o={0.5} />
      <Dust t={t} n={36} />
    </group>
  );
};

export const SINK_W = 0.52, SINK_D = 0.3;
const SX = 0, SZ = 0.62;
/** superficie com ondas a partir de um impacto */
export const Water: React.FC<{t0: number; t: number; level?: number; amp?: number; ix?: number; iz?: number}> = ({t0, t, level = CY - 0.025, amp = 1, ix = 0, iz = 0}) => {
  const geo = useMemo(() => new THREE.PlaneGeometry(SINK_W, SINK_D, 36, 22), []);
  const pos = geo.attributes.position as THREE.BufferAttribute;
  const dt = Math.max(0, t - t0);
  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i), y = pos.getY(i); const r = Math.hypot(x - ix, y + iz * 0 - iz);
    const w = t >= t0 ? Math.exp(-dt * 0.9) * Math.sin(r * 38 - dt * 11) * Math.exp(-r * 2.2) * 0.022 * amp : 0;
    pos.setZ(i, w + Math.sin(x * 14 + t * 1.6) * 0.0012 + Math.sin(y * 17 - t * 1.3) * 0.001);
  }
  pos.needsUpdate = true; geo.computeVertexNormals();
  return (
    <group position={[SX, level, SZ]}>
      <mesh geometry={geo} rotation={[-Math.PI / 2, 0, 0]}><meshPhysicalMaterial color="#5ec8ff" transparent opacity={0.66} roughness={0.08} metalness={0.1} emissive="#0b5c86" emissiveIntensity={0.55} clearcoat={1} depthWrite={false} /></mesh>
      <mesh position={[0, -(level - 0.24) / 2, 0]}><boxGeometry args={[SINK_W - 0.005, level - 0.24, SINK_D - 0.005]} /><meshStandardMaterial color="#1e9bd8" transparent opacity={0.38} depthWrite={false} /></mesh>
    </group>
  );
};

export const Counter: React.FC<{t: number; children?: React.ReactNode}> = ({t, children}) => {
  const top = CY, th = 0.05, z0 = 0.22, z1 = 0.98, zc = (z0 + z1) / 2;
  const slab = (x: number, z: number, w: number, d: number, k: string) => <mesh key={k} position={[x, top - th / 2, z]}><boxGeometry args={[w, th, d]} /><meshStandardMaterial color="#eeede8" roughness={0.3} metalness={0.05} /></mesh>;
  const bw = SINK_W / 2, bd = SINK_D / 2;
  const doors = [-1.2, -0.4, 0.4, 1.2];
  return (
    <group>
      {slab(-(1.9 + bw) / 2 - 0.0, zc, 1.9 - bw, z1 - z0, 'l')}{slab((1.9 + bw) / 2, zc, 1.9 - bw, z1 - z0, 'r')}
      {slab(0, (z0 + SZ - bd) / 2, SINK_W, SZ - bd - z0, 'b')}{slab(0, (z1 + SZ + bd) / 2, SINK_W, z1 - SZ - bd, 'f')}
      {/* frente amarela */}
      <mesh position={[0, (top - th) / 2, z1 - 0.01]}><boxGeometry args={[3.8, top - th, 0.02]} /><meshStandardMaterial color="#FFC107" roughness={0.45} /></mesh>
      {doors.map((x, i) => <group key={i}><mesh position={[x - 0.4, (top - th) / 2, z1 + 0.002]}><boxGeometry args={[0.012, top - th, 0.01]} /><meshStandardMaterial color="#0d0d0d" /></mesh><mesh position={[x + 0.36 * (i % 2 ? -1 : 1), top - 0.17, z1 + 0.02]}><boxGeometry args={[0.025, 0.14, 0.025]} /><meshStandardMaterial color="#0d0d0d" metalness={0.5} roughness={0.3} /></mesh></group>)}
      <mesh position={[0, (top - th) / 2, zc]}><boxGeometry args={[3.7, top - th, z1 - z0 - 0.04]} /><meshStandardMaterial color="#d9a400" /></mesh>
      {/* cuba */}
      <mesh position={[0, 0.215, SZ]}><boxGeometry args={[SINK_W, 0.02, SINK_D]} />{steel}</mesh>
      {[[-1, 0], [1, 0]].map(([s], i) => <mesh key={`w${i}`} position={[s * (bw - 0.005), (0.22 + top - th) / 2, SZ]}><boxGeometry args={[0.012, top - th - 0.22, SINK_D]} />{steel}</mesh>)}
      {[[-1], [1]].map(([s], i) => <mesh key={`v${i}`} position={[0, (0.22 + top - th) / 2, SZ + s * (bd - 0.005)]}><boxGeometry args={[SINK_W, top - th - 0.22, 0.012]} />{steel}</mesh>)}
      {/* torneira */}
      <Faucet t={t} />
      {/* sabao e esponja */}
      <group position={[1.15, top, 0.5]}><mesh position={[0, 0.07, 0]}><cylinderGeometry args={[0.04, 0.045, 0.14, 20]} /><meshStandardMaterial color="#FFC107" roughness={0.4} /></mesh><mesh position={[0, 0.16, 0]}><cylinderGeometry args={[0.012, 0.016, 0.05, 12]} /><meshStandardMaterial color="#111" /></mesh><mesh position={[0.07, 0.015, 0.08]}><boxGeometry args={[0.1, 0.03, 0.06]} /><meshStandardMaterial color="#1b1b1b" /></mesh></group>
      <Blob pos={[1.15, top + 0.002, 0.5]} size={[0.2, 0.16]} o={0.4} />
      {children}
    </group>
  );
};

const Faucet: React.FC<{t: number}> = ({t}) => {
  const geo = useMemo(() => new THREE.TubeGeometry(new THREE.CatmullRomCurve3([new THREE.Vector3(0, 0, 0), new THREE.Vector3(0, 0.17, 0), new THREE.Vector3(0, 0.23, -0.02), new THREE.Vector3(-0.08, 0.25, -0.06), new THREE.Vector3(-0.2, 0.23, -0.1), new THREE.Vector3(-0.25, 0.17, -0.13)]), 40, 0.017, 12), []);
  const drip = (t * 0.7) % 1;
  return (
    <group position={[0.55, CY, 0.4]}>
      <mesh position={[0, 0.02, 0]}><cylinderGeometry args={[0.045, 0.05, 0.04, 24]} />{steel}</mesh>
      <mesh geometry={geo} position={[0, 0.03, 0]}>{steel}</mesh>
      <mesh position={[0.05, 0.1, 0]} rotation={[0, 0, -0.5]}><boxGeometry args={[0.1, 0.018, 0.018]} />{steel}</mesh>
      <mesh position={[-0.25, 0.17 + 0.03 - drip * drip * 0.17, -0.13]} scale={[1, 1.4, 1]} visible={drip > 0.15}><sphereGeometry args={[0.012, 10, 10]} /><meshPhysicalMaterial color="#9fdcff" transparent opacity={0.8} /></mesh>
    </group>
  );
};

/** respingos: instanciados, deterministicos. tau = tempo fisico desde o impacto */
export const Splash: React.FC<{tau: number; origin: [number, number, number]; n?: number; power?: number; level?: number}> = ({tau, origin, n = 90, power = 1, level = CY - 0.025}) => {
  const seeds = useMemo(() => { const r = rng(21); return Array.from({length: n}, (_, i) => ({a: r() * 6.283, vh: (0.05 + r() * 0.4) * (i < 18 ? 1.3 : 1), vv: 0.8 + r() * 1.7, s: 0.004 + r() * 0.009, foam: r() < 0.35})); }, [n]);
  const dummy = useMemo(() => new THREE.Object3D(), []);
  if (tau < 0) return null;
  return (
    <group>
      <instancedMesh args={[undefined, undefined, n]} frustumCulled={false} ref={(m) => { if (!m) return; seeds.forEach((s, i) => { const x = origin[0] + Math.cos(s.a) * s.vh * tau * power, z = origin[2] + Math.sin(s.a) * s.vh * tau * power * 0.7, y = origin[1] + s.vv * power * tau - 0.5 * 5.2 * tau * tau; const vis = y > level ? 1 : 0; dummy.position.set(x, y, z); const k = s.s * vis * (1 + 0.5 * Math.min(1, tau * 3)); dummy.scale.set(k, k * (1 + Math.max(0, s.vv - 5.2 * tau) * 0.25), k); dummy.updateMatrix(); m.setMatrixAt(i, dummy.matrix); }); m.instanceMatrix.needsUpdate = true; }}>
        <sphereGeometry args={[1, 10, 10]} /><meshPhysicalMaterial color="#9ee0ff" emissive="#2aa8e8" emissiveIntensity={0.55} roughness={0.1} transparent opacity={0.88} />
      </instancedMesh>
      {/* coluna de agua */}
      {tau < 0.45 && <mesh position={[origin[0], level + Math.sin(Math.min(1, tau / 0.45) * Math.PI) * 0.1 * power, origin[2]]} scale={[1, 1 + tau * 3, 1]}><sphereGeometry args={[0.04 * (1 - tau / 0.5) * power, 14, 14]} /><meshPhysicalMaterial color="#bfeaff" emissive="#4ec3ff" emissiveIntensity={0.5} transparent opacity={0.8} /></mesh>}
    </group>
  );
};
