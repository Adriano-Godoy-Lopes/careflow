import React, {useMemo} from 'react';
import * as THREE from 'three';
import {Box, Cyl, Plane, V3} from './kit';
import {canvasTex} from '../common';

/** Banheiro (fundo): azulejos, espelho, torneira. A pia fica na camada da frente. */
export const BathroomBack: React.FC<{t: number}> = ({t}) => {
  const tiles = useMemo(() => canvasTex(512, 512, (c, W, H) => { c.fillStyle = '#dfe9ee'; c.fillRect(0, 0, W, H); c.strokeStyle = '#a9bcc6'; c.lineWidth = 3; for (let i = 0; i <= 8; i++) { c.beginPath(); c.moveTo(i * W / 8, 0); c.lineTo(i * W / 8, H); c.stroke(); c.beginPath(); c.moveTo(0, i * H / 8); c.lineTo(W, i * H / 8); c.stroke(); } for (let i = 0; i < 8; i++) { c.fillStyle = 'rgba(255,193,7,0.9)'; if (i % 4 === 1) c.fillRect(0, 3 * H / 8 + 4, W, H / 8 - 8); } }), []);
  const mirror = useMemo(() => canvasTex(256, 256, (c, W, H) => { const g = c.createLinearGradient(0, 0, W, H); g.addColorStop(0, '#cfe6f2'); g.addColorStop(1, '#8fb3c6'); c.fillStyle = g; c.fillRect(0, 0, W, H); c.fillStyle = 'rgba(255,255,255,0.35)'; c.beginPath(); c.moveTo(30, H); c.lineTo(90, 0); c.lineTo(130, 0); c.lineTo(70, H); c.fill(); }), []);
  tiles.wrapS = tiles.wrapT = THREE.RepeatWrapping; tiles.repeat.set(3, 2);
  return (
    <group>
      <mesh position={[0, 1.2, -0.8]}><planeGeometry args={[6, 2.6]} /><meshStandardMaterial map={tiles} roughness={0.35} /></mesh>
      <mesh position={[-2.6, 1.2, 0.2]} rotation={[0, Math.PI / 2, 0]}><planeGeometry args={[4, 2.6]} /><meshStandardMaterial map={tiles} roughness={0.35} /></mesh>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, 0.5]}><planeGeometry args={[6, 4]} /><meshStandardMaterial color="#8a9aa3" roughness={0.3} metalness={0.1} /></mesh>
      <Box p={[0, 1.35, -0.77]} s={[0.95, 0.75, 0.04]} c="#2b2b2e" /><mesh position={[0, 1.35, -0.745]}><planeGeometry args={[0.87, 0.67]} /><meshBasicMaterial map={mirror} /></mesh>
      <Box p={[-0.6, 1.05, -0.77]} s={[0.1, 0.18, 0.05]} c="#FFC107" />
      {/* armario e toalha */}
      <Box p={[1.35, 1.2, -0.7]} s={[0.5, 0.6, 0.16]} c="#f2f2f2" /><Box p={[1.35, 1.2, -0.61]} s={[0.46, 0.56, 0.01]} c="#cdd9e0" />
      <Box p={[-1.3, 1.1, -0.74]} s={[0.04, 0.5, 0.04]} c="#999" /><Box p={[-1.3, 0.95, -0.7]} s={[0.35, 0.5, 0.03]} c="#FFC107" />
      {/* luz do teto (feixe) */}
      <pointLight position={[0, 2.0, 0.6]} intensity={1.6} distance={5} color="#f2f7ff" />
    </group>
  );
};
export const SinkFront: React.FC = () => (
  <group>
    <Box p={[0, 0.3, 0.0]} s={[1.5, 0.6, 0.62]} c="#e8edf0" rough={0.4} />
    <Box p={[0, 0.62, 0.0]} s={[1.56, 0.04, 0.68]} c="#f7f9fa" rough={0.25} />
    <mesh position={[0, 0.645, 0.02]}><boxGeometry args={[0.55, 0.01, 0.38]} /><meshStandardMaterial color="#b9cdd6" roughness={0.2} /></mesh>
    <Cyl p={[0, 0.74, -0.2]} r={0.02} h={0.22} c="#c9d2d8" /><Box p={[0, 0.84, -0.12]} s={[0.04, 0.03, 0.2]} c="#c9d2d8" />
    <Cyl p={[0.5, 0.7, 0.05]} r={0.04} h={0.12} c="#3b6ea5" /><Cyl p={[0.5, 0.78, 0.05]} r={0.03} h={0.04} c="#fff" />
    <Cyl p={[-0.5, 0.69, 0.05]} r={0.035} h={0.1} c="#e0e0e0" r2={0.04} />
  </group>
);
/** escova de dentes (cabo amarelo) */
export const Toothbrush: React.FC<{p: V3; rot?: V3; foam?: number}> = ({p, rot = [0, 0, 0], foam = 0}) => (
  <group position={p} rotation={rot}>
    <Box p={[0, 0, 0]} s={[0.22, 0.026, 0.026]} c="#FFC107" />
    <Box p={[0.12, 0.01, 0]} s={[0.06, 0.03, 0.026]} c="#fff" />
    {foam > 0 && <mesh position={[0.14, 0.012, 0]} scale={[1 + foam, 1, 1]}><sphereGeometry args={[0.025, 10, 10]} /><meshStandardMaterial color="#fff" /></mesh>}
  </group>
);
