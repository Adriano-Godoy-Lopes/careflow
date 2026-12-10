import React, {useMemo} from 'react';
import {Box, Cyl, Plane, V3, TOD, Tod} from './kit';
import {Sign} from './City';
import {canvasTex, Dust} from '../common';

const rng = (s: number) => () => ((s = (s * 16807) % 2147483647) / 2147483647);
export const COLD: Tod = {...TOD.night, off: true, lamp: 0, ambI: 0.22, keyI: 0.25};
/** radio comunicador: corpo, antena, grade do alto-falante e LED piscante */
export const Radio3D: React.FC<{p: V3; rot?: V3; s?: number; led?: number; glow?: number}> = ({p, rot = [0, 0, 0], s = 1, led = 0, glow = 0}) => (
  <group position={p} rotation={rot} scale={s}>
    <Box p={[0, 0, 0]} s={[0.17, 0.28, 0.07]} c="#2b2d33" rough={0.45} metal={0.3} />
    <Box p={[0, 0.03, 0.037]} s={[0.13, 0.12, 0.01]} c="#15171b" />
    {[-0.04, -0.02, 0, 0.02, 0.04].map((x) => <Box key={x} p={[x, 0.03, 0.043]} s={[0.006, 0.1, 0.004]} c="#4a4d55" />)}
    <Cyl p={[0.055, 0.22, 0]} r={0.008} h={0.2} c="#1c1d21" />
    <Cyl p={[-0.04, 0.15, 0.0]} r={0.022} h={0.03} c="#d6a21a" />
    <Box p={[-0.05, -0.07, 0.038]} s={[0.025, 0.025, 0.01]} c={led > 0.5 ? '#ff3b30' : '#401010'} emissive="#ff3b30" ei={led * 3} />
    <Box p={[0.03, -0.07, 0.038]} s={[0.07, 0.03, 0.01]} c="#9bd1a1" emissive="#7dffa0" ei={glow * 1.6} />
    <Box p={[0.0, -0.11, 0.038]} s={[0.12, 0.02, 0.008]} c="#d6a21a" />
    {glow > 0 && <pointLight position={[0, 0.0, 0.15]} intensity={glow * 0.6} distance={1.4} color="#9fe8b0" />}
  </group>
);
/** corredor escuro e frio: portas, lampadas defeituosas, saida ao fundo */
export const Corridor: React.FC<{t: number; flick?: number; shadowU?: number; door?: number; doorShake?: number; handle?: number; len?: number}> = ({t, flick = 1, shadowU = -1, door = 0, doorShake = 0, handle = 0, len = 14}) => {
  const lamps = [-1.2, -3.6, -6.0, -8.4, -10.8];
  const doors = useMemo(() => [[-1, -2.4], [-1, -6.6], [1, -5.4], [-1, -9.4], [1, -9.0]] as [number, number][], []);
  const fl = (i: number) => Math.max(0, Math.min(1, flick * (i % 2 ? 1 : 0.55 + 0.45 * Math.sin(t * 31 + i * 7) ** 2)));
  return (
    <group>
      <Plane p={[0, 0, -len / 2 + 1]} s={[2.4, len]} c="#2a2d34" r={[-Math.PI / 2, 0, 0]} />
      <Plane p={[0, 0.003, -len / 2 + 1]} s={[0.8, len]} c="#1d2027" r={[-Math.PI / 2, 0, 0]} />
      <Box p={[-1.2, 1.0, -len / 2 + 1]} s={[0.1, 2.0, len]} c="#3a4350" /><Box p={[1.2, 1.0, -len / 2 + 1]} s={[0.1, 2.0, len]} c="#3a4350" />
      <Box p={[0, 2.02, -len / 2 + 1]} s={[2.5, 0.08, len]} c="#20242b" /><Box p={[0, 1.0, 1 - len]} s={[2.5, 2.0, 0.1]} c="#0a0c10" />
      {[-1.2, 1.2].map((x) => <Box key={x} p={[x * 0.985, 0.2, -len / 2 + 1]} s={[0.04, 0.4, len]} c="#252a33" />)}
      {lamps.map((z, i) => <group key={z}><Box p={[0, 1.96, z]} s={[0.5, 0.04, 0.16]} c="#dff1ff" emissive="#cfe8ff" ei={2.0 * fl(i)} />{i < 3 && <pointLight position={[0, 1.7, z]} intensity={2.2 * fl(i)} distance={4.2} color="#bcd8ff" />}</group>)}
      {doors.map(([s, z], i) => {
        const target = i === 2; const rot = target ? doorShake * 0.012 : 0;
        return (
          <group key={i} position={[s * 1.14, 0, z]} rotation={[0, 0, 0]}>
            <Box p={[0, 0.75, 0]} s={[0.06, 1.5, 0.78]} c="#252a31" />
            <group position={[-s * 0.04, 0, 0]} rotation={[0, rot, 0]}>
              <Box p={[0, 0.72, 0]} s={[0.05, 1.42, 0.7]} c={target ? '#4a3f33' : '#39414d'} rough={0.7} />
              <Box p={[-s * 0.03, 0.72, s * 0.28]} s={[0.04, 0.05, 0.12]} c="#c9a227" metal={0.6} r={[handle, 0, 0]} />
              <Sign p={[-s * 0.03, 1.2, 0]} s={[0.18, 0.1]} txt={String(301 + i)} bg="#111" fg="#9aa3b2" r={[0, -s * Math.PI / 2, 0]} />
            </group>
            {target && door > 0 && <Box p={[-s * 0.07, 0.75, 0.0]} s={[0.02, 1.4, 0.06 + door * 0.5]} c="#bcd0ff" emissive="#9fb8ff" ei={0.6} />}
          </group>
        );
      })}
      <Sign p={[0, 1.7, 1 - len + 0.06]} s={[0.5, 0.14]} txt="SAÍDA" bg="#0b3d1c" fg="#4dff88" glow={1} />
      {shadowU >= 0 && <mesh position={[-0.95 + shadowU * 1.9, 0.62, -9.6]}><capsuleGeometry args={[0.2, 0.75, 6, 12]} /><meshBasicMaterial color="#000" transparent opacity={0.88} /></mesh>}
      <Dust t={t} n={36} center={[0, 1.0, -4]} box={[2, 1.8, 9]} color="#bcd0ff" op={0.35} size={0.012} />
    </group>
  );
};
/** saguao abandonado: recepcao com detalhes, escada a esquerda, saida a direita, porta ao fundo */
export const Lobby: React.FC<{t: number; flick?: number; door?: number; doorShake?: number; handle?: number; clock?: boolean}> = ({t, flick = 1, door = 0, doorShake = 0, handle = 0}) => {
  const clockTex = useMemo(() => canvasTex(256, 256, (c, W) => { c.fillStyle = '#e9e4d6'; c.beginPath(); c.arc(W / 2, W / 2, W / 2 - 4, 0, 7); c.fill(); c.strokeStyle = '#111'; c.lineWidth = 8; c.stroke(); c.fillStyle = '#111'; for (let i = 0; i < 12; i++) { const a = i / 12 * Math.PI * 2; c.fillRect(W / 2 + Math.sin(a) * 100 - 4, W / 2 - Math.cos(a) * 100 - 4, 8, 8); } c.lineWidth = 10; c.beginPath(); c.moveTo(W / 2, W / 2); c.lineTo(W / 2 + 60, W / 2 - 10); c.stroke(); c.lineWidth = 7; c.beginPath(); c.moveTo(W / 2, W / 2); c.lineTo(W / 2 + 4, W / 2 - 85); c.stroke(); }), []);
  const papers = useMemo(() => { const r = rng(9); return Array.from({length: 16}, () => ({p: [-1.3 + r() * 2.2, 0.012 + r() * 0.01, -2.2 - r() * 2.0] as V3, rot: r() * 6, w: 0.2 + r() * 0.08})); }, []);
  const lamp = (i: number) => Math.max(0, Math.min(1, flick * (i % 2 ? 1 : 0.6 + 0.4 * Math.sin(t * 29 + i * 5) ** 2)));
  return (
    <group>
      <Plane p={[0, 0, -3]} s={[7, 8]} c="#454a52" r={[-Math.PI / 2, 0, 0]} />
      {Array.from({length: 7}).map((_, i) => <Plane key={i} p={[-2.7 + i, 0.002, -3]} s={[0.5, 8]} c="#3a3f46" r={[-Math.PI / 2, 0, 0]} />)}
      <Box p={[0, 1.2, -6.2]} s={[7, 2.4, 0.12]} c="#586270" /><Box p={[-3.5, 1.2, -3]} s={[0.12, 2.4, 6.4]} c="#4c5561" /><Box p={[3.5, 1.2, -3]} s={[0.12, 2.4, 6.4]} c="#4c5561" /><Box p={[0, 2.4, -3]} s={[7, 0.1, 6.4]} c="#2a2e35" />
      {[-2.2, -0.2, 1.8].map((x, i) => <group key={x}><Box p={[x, 2.34, -3.4]} s={[0.9, 0.04, 0.2]} c="#dff1ff" emissive="#cfe8ff" ei={1.7 * lamp(i)} /><pointLight position={[x, 2.1, -3.4]} intensity={2.4 * lamp(i)} distance={5} color="#bcd8ff" /></group>)}
      {/* fachada de vidro (entrada) com luz fria da rua */}
      <Box p={[0, 1.0, 0.4]} s={[2.4, 2.0, 0.06]} c="#9cc3e6" emissive="#4a6fa8" ei={0.5} opacity={0.55} />
      {/* porta central ao fundo (a mesma do corredor) */}
      <group position={[0.25, 0, -6.08]} rotation={[0, doorShake * 0.012, 0]}>
        <Box p={[0, 0.8, 0]} s={[0.9, 1.6, 0.08]} c="#6b5a46" />
        <Cyl p={[0.3, 0.78, 0.05]} r={0.045} h={0.03} c="#8f7a2a" rot={[Math.PI / 2, 0, 0]} /><group position={[0.3, 0.78, 0.075]} rotation={[0, 0, -handle * 0.9]}><Box p={[-0.08, 0, 0]} s={[0.2, 0.035, 0.035]} c="#e0b93a" metal={0.6} /></group>
        {door > 0 && <Box p={[0, 0.8, 0.06]} s={[0.04, 1.5, 0.02 + door * 0.4]} c="#bcd0ff" emissive="#9fb8ff" ei={0.8} />}
      </group>
      {/* escada (esquerda) */}
      {Array.from({length: 7}).map((_, i) => <Box key={i} p={[-2.35 + i * 0.0, 0.07 + i * 0.14, -5.4 + i * 0.0 - 0.0]} s={[1.2 - i * 0.0, 0.14, 0.3]} c="#5a6270" r={[0, 0, 0]} />)}
      <Box p={[-2.35, 1.0, -5.95]} s={[1.3, 2.0, 0.05]} c="#2d333c" /><Sign p={[-2.35, 1.55, -5.9]} s={[1.0, 0.26]} txt="↑ 3º ANDAR" bg="#0b2a55" fg="#9fd0ff" glow={1} />
      <pointLight position={[-2.35, 1.3, -4.8]} intensity={1.0} distance={3} color="#7fb0ff" />
      {/* saida (direita) */}
      <Box p={[2.55, 0.8, -6.12]} s={[0.9, 1.6, 0.06]} c="#1a1c20" /><Box p={[2.55, 0.8, -6.08]} s={[0.7, 1.4, 0.03]} c="#0a2a14" emissive="#37ff7a" ei={0.55} />
      <Sign p={[2.55, 1.78, -6.08]} s={[0.7, 0.2]} txt="SAÍDA" bg="#0b3d1c" fg="#4dff88" glow={1} />
      <pointLight position={[2.4, 1.2, -5.2]} intensity={0.9} distance={3} color="#4dff88" />
      {/* recepcao com objetos abandonados */}
      <group position={[-1.0, 0, 0.5]}>
      <Box p={[-0.2, 0.45, -4.1]} s={[2.4, 0.9, 0.6]} c="#5b4636" /><Box p={[-0.2, 0.93, -4.1]} s={[2.5, 0.06, 0.7]} c="#2c2e34" />
      <Cyl p={[0.55, 1.0, -4.0]} r={0.045} h={0.08} c="#f2f2f2" /><Cyl p={[0.55, 1.045, -4.0]} r={0.038} h={0.01} c="#3b1f12" /><Box p={[0.6, 1.0, -4.0]} s={[0.04, 0.04, 0.02]} c="#f2f2f2" />
      <Box p={[-0.7, 0.99, -4.05]} s={[0.3, 0.012, 0.22]} c="#eee" r={[0, 0.4, 0]} /><Box p={[-0.6, 1.0, -3.95]} s={[0.3, 0.012, 0.22]} c="#e6e6df" r={[0, -0.3, 0]} />
      <Box p={[0.1, 1.04, -4.0]} s={[0.16, 0.09, 0.02]} c="#111" /><Box p={[0.9, 1.06, -4.1]} s={[0.22, 0.2, 0.12]} c="#8a5a2b" /><Box p={[-1.0, 1.0, -3.95]} s={[0.12, 0.02, 0.05]} c="#111" r={[0, 0.2, 0]} />
      </group>
      <mesh position={[0, 1.8, -6.12]}><circleGeometry args={[0.3, 32]} /><meshBasicMaterial map={clockTex} /></mesh>
      {papers.map((q, i) => <Plane key={i} p={q.p} s={[q.w, q.w * 1.3]} c="#ecece6" r={[-Math.PI / 2, 0, q.rot]} />)}
      {/* cadeira caida */}
      <group position={[-1.5, 0, -2.8]} rotation={[0, 0.7, 0]}>
        <Box p={[0, 0.12, 0]} s={[0.4, 0.05, 0.4]} c="#2d3a55" r={[0, 0, 1.45]} /><Box p={[0.2, 0.2, 0]} s={[0.04, 0.42, 0.4]} c="#2d3a55" r={[0, 0, 1.45]} />
        {[[-0.15, -0.15], [0.15, -0.15], [-0.15, 0.15], [0.15, 0.15]].map(([x, z], i) => <Cyl key={i} p={[0.12 - x * 0.1, 0.1 + x * 0.3, z]} r={0.012} h={0.3} c="#888" rot={[0, 0, 1.45]} />)}
      </group>
      {/* objetos pessoais no chao/mesa */}
      <Box p={[1.4, 0.18, -3.2]} s={[0.3, 0.36, 0.2]} c="#7a2f2f" r={[0, 0.5, 0]} /><Box p={[1.0, 0.03, -3.0]} s={[0.35, 0.05, 0.28]} c="#3a4a6b" r={[0, 0.3, 0]} />
      <Dust t={t} n={40} center={[0, 1.2, -3]} box={[5, 2, 5]} color="#cfe0ff" op={0.35} size={0.012} />
    </group>
  );
};
