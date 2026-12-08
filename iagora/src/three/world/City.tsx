import React, {useMemo} from 'react';
import {Box, Cyl, Plane, Sky, Avenue, Road, Tree, StreetLamp, Car, Building, Tod, V3} from './kit';
import {canvasTex} from '../common';

const rng = (s: number) => () => ((s = (s * 16807) % 2147483647) / 2147483647);
export const signTex = (txt: string, bg: string, fg: string, w = 512, h = 160, sub?: string) => canvasTex(w, h, (c, W, H) => {
  c.fillStyle = bg; c.fillRect(0, 0, W, H); c.strokeStyle = fg; c.lineWidth = 6; c.strokeRect(8, 8, W - 16, H - 16);
  c.fillStyle = fg; c.textAlign = 'center'; c.textBaseline = 'middle'; c.font = `900 ${sub ? H * 0.46 : H * 0.55}px Montserrat, sans-serif`; c.fillText(txt, W / 2, sub ? H * 0.38 : H / 2);
  if (sub) { c.font = `800 ${H * 0.22}px Montserrat, sans-serif`; c.fillText(sub, W / 2, H * 0.76); }
});
export const Sign: React.FC<{p: V3; s: [number, number]; txt: string; bg?: string; fg?: string; sub?: string; glow?: number; r?: V3}> = ({p, s, txt, bg = '#111', fg = '#FFC107', sub, glow = 0, r}) => {
  const tex = useMemo(() => signTex(txt, bg, fg, 512, Math.round(512 * s[1] / s[0]), sub), [txt, bg, fg, sub, s[0], s[1]]);
  return <mesh position={p} rotation={r}><planeGeometry args={s} /><meshBasicMaterial map={tex} toneMapped={false} color={glow ? '#ffffff' : '#cfcfcf'} /></mesh>;
};

/** rua deserta completa: ceu, avenida, arvores, postes, carros parados */
export const StreetSet: React.FC<{tod: Tod; store?: boolean; building?: boolean; lit?: number}> = ({tod, store, building, lit = 1}) => (
  <group>
    <Sky tod={tod} z={-34} y={7} />
    <Avenue tod={tod} len={34} />
    <Road tod={tod} len={40} />
    {[-1, 1].map((s) => [0.5, -2.5, -5.5, -8.5].map((z, i) => <Tree key={s + '_' + i} p={[s * 1.72, 0.05, z]} s={1.1} tod={tod} seed={i} />))}
    {[-1, 1].map((s) => [-1, -4.5, -8].map((z, i) => <StreetLamp key={'l' + s + i} p={[s * 1.62, 0.05, z]} tod={tod} side={s} />))}
    <Car p={[-0.8, 0.02, -2.6]} c="#c9382f" tod={tod} />
    <Car p={[0.85, 0.02, -4.4]} c="#2f6fc9" r={0.02} tod={tod} />
    <Car p={[-0.75, 0.02, -6.8]} c="#e8e2d4" r={-0.03} tod={tod} />
    <Car p={[0.8, 0.02, -9.2]} c="#2a2f38" tod={tod} />
    {store && <Storefront p={[2.02, 0, -1.7]} tod={tod} />}
    {building && <MysteryBuilding p={[0, 0, -7.2]} tod={tod} lit={lit} />}
  </group>
);

/** mercado de esquina: vitrine iluminada, placa MERCADO e letreiro ABERTO */
export const Storefront: React.FC<{p: V3; tod: Tod}> = ({p, tod}) => (
  <group position={p}>
    <Box p={[0, 0.7, 0]} s={[0.8, 1.4, 1.7]} c="#b8553a" />
    <Box p={[-0.41, 0.5, 0]} s={[0.02, 0.62, 1.3]} c="#ffe6a8" emissive="#ffd480" ei={0.8} />
    <Box p={[-0.42, 0.18, 0]} s={[0.02, 0.1, 1.3]} c="#7b8a3a" />
    <Box p={[-0.45, 1.06, 0]} s={[0.12, 0.34, 1.6]} c="#FFC107" />
    <Sign p={[-0.52, 1.06, 0]} s={[1.5, 0.3]} txt="MERCADO" bg="#FFC107" fg="#0D0D0D" r={[0, -Math.PI / 2, 0]} glow={1} />
    <Sign p={[-0.425, 0.72, 0.55]} s={[0.45, 0.14]} txt="ABERTO" bg="#0D0D0D" fg="#46ff7a" r={[0, -Math.PI / 2, 0]} glow={1} />
    <Box p={[-0.52, 1.2, 0]} s={[0.35, 0.05, 1.7]} c="#2a8a4a" r={[0, 0, 0.5]} />
    {[-0.5, 0, 0.5].map((z) => <Box key={z} p={[-0.45, 0.2, z]} s={[0.1, 0.34, 0.2]} c={['#d33', '#e8a317', '#4a9a3a'][Math.floor((z + 0.5) * 2)]} />)}
    <pointLight position={[-0.9, 0.7, 0]} intensity={tod.win > 0.3 ? 1.6 : 0.6} distance={3} color="#ffe2a0" />
  </group>
);

/** interior de supermercado: corredor de prateleiras cheias, carrinho, luzes frias */
export const Supermarket: React.FC<{t: number}> = ({t}) => {
  const prods = useMemo(() => { const r = rng(7); const cols = ['#e33', '#f0b020', '#2c8fd6', '#3fae4a', '#fff', '#d4672a', '#9b4fc0']; const out: {p: V3; s: V3; c: string}[] = [];
    for (const side of [-1, 1]) for (let row = 0; row < 4; row++) for (let i = 0; i < 26; i++) { const z = 1.2 - i * 0.28 - r() * 0.04; out.push({p: [side * 0.82, 0.2 + row * 0.33, z], s: [0.26, 0.22 + r() * 0.06, 0.2], c: cols[Math.floor(r() * cols.length)]}); }
    return out; }, []);
  return (
    <group>
      <Plane p={[0, 0, -3]} s={[4, 14]} c="#cdd1cf" r={[-Math.PI / 2, 0, 0]} />
      <Box p={[0, 1.9, -3]} s={[4, 0.1, 14]} c="#eaeaea" />
      {[1, -1, -3, -5, -7, -9].map((z) => <Box key={z} p={[0, 1.84, z]} s={[2.4, 0.04, 0.2]} c="#fff" emissive="#f4fbff" ei={1.6} />)}
      <Box p={[0, 1, -9.8]} s={[4, 2, 0.1]} c="#e8e2d0" />
      <Sign p={[0, 1.55, -9.7]} s={[1.6, 0.4]} txt="OFERTAS" bg="#d92b2b" fg="#fff" glow={1} />
      {[-1, 1].map((s) => <Box key={s} p={[s * 0.97, 0.7, -2.9]} s={[0.08, 1.4, 12]} c="#c8c8cc" />)}
      {[-1, 1].map((s) => [0, 0.33, 0.66, 0.99, 1.32].map((y) => <Box key={s + '_' + y} p={[s * 0.88, y, -2.9]} s={[0.4, 0.03, 12]} c="#a9adb4" />))}
      {prods.map((q, i) => <Box key={i} p={q.p} s={q.s} c={q.c} rough={0.5} />)}
      {[-1, 1].map((s) => <Sign key={'a' + s} p={[s * 0.62, 1.7, -2.5]} s={[0.5, 0.18]} txt={s < 0 ? 'FRUTAS' : 'BEBIDAS'} bg="#FFC107" fg="#0D0D0D" r={[0, s * -Math.PI / 2, 0]} glow={1} />)}
      <Cart p={[0.25, 0, -1.6]} />
      <pointLight position={[0, 1.7, -1]} intensity={2.2} distance={7} color="#f4fbff" />
      <pointLight position={[0, 1.7, -5]} intensity={1.6} distance={7} color="#f4fbff" />
    </group>
  );
};
export const Cart: React.FC<{p: V3}> = ({p}) => (
  <group position={p} rotation={[0, 0.5, 0]}>
    <Box p={[0, 0.38, 0]} s={[0.4, 0.02, 0.62]} c="#9aa0a8" metal={0.7} rough={0.3} />
    {[-1, 1].map((s) => <Box key={s} p={[s * 0.2, 0.55, 0]} s={[0.015, 0.34, 0.62]} c="#9aa0a8" metal={0.7} />)}
    <Box p={[0, 0.55, 0.31]} s={[0.4, 0.34, 0.015]} c="#9aa0a8" metal={0.7} /><Box p={[0, 0.55, -0.31]} s={[0.4, 0.34, 0.015]} c="#9aa0a8" metal={0.7} />
    <Box p={[0, 0.78, -0.33]} s={[0.42, 0.03, 0.03]} c="#d92b2b" />
    {[[-0.17, 0.25], [0.17, 0.25], [-0.17, -0.25], [0.17, -0.25]].map(([x, z], i) => <Cyl key={i} p={[x, 0.05, z]} r={0.05} h={0.03} c="#222" rot={[0, 0, Math.PI / 2]} />)}
    <Box p={[0, 0.5, 0.05]} s={[0.22, 0.18, 0.2]} c="#e8a317" /><Cyl p={[0.08, 0.64, 0.05]} r={0.04} h={0.2} c="#3fae4a" />
  </group>
);

/** fachada da delegacia */
export const PoliceFront: React.FC<{tod: Tod}> = ({tod}) => (
  <group>
    <Sky tod={tod} z={-12} y={3} w={40} h={20} />
    <Plane p={[0, 0, 0]} s={[12, 14]} c="#6b6f76" r={[-Math.PI / 2, 0, 0]} />
    <Box p={[0, 1.2, -3]} s={[5, 2.4, 1.2]} c="#c9c3b6" />
    <Box p={[0, 2.5, -3]} s={[5.2, 0.14, 1.3]} c="#26457a" />
    <Sign p={[0, 2.1, -2.38]} s={[2.4, 0.5]} txt="POLÍCIA" bg="#26457a" fg="#fff" glow={1} />
    <Box p={[0, 0.75, -2.42]} s={[1.1, 1.5, 0.08]} c="#4a5e86" />
    <Box p={[0, 0.78, -2.37]} s={[0.9, 1.3, 0.04]} c="#9fc4de" rough={0.1} metal={0.4} />
    <Box p={[0, 0.78, -2.35]} s={[0.04, 1.3, 0.05]} c="#26457a" />
    {[-1.6, 1.6].map((x) => <Box key={x} p={[x, 1.2, -2.4]} s={[0.9, 0.9, 0.06]} c="#1c2230" emissive="#0d1020" />)}
    {[-0.9, 0.9].map((x) => <Cyl key={x} p={[x, 0.15, -2.1]} r={0.05} h={0.3} c="#26457a" />)}
    {[-1.9, 1.9].map((x) => <Cyl key={'p' + x} p={[x, 0.08, -2.2]} r={0.15} h={0.16} c="#3a3d45" />)}
    <Car p={[-1.7, 0.02, -1.1]} c="#f2f2f2" r={Math.PI / 2 + 0.1} tod={tod} />
    <Box p={[-1.7, 0.4, -1.1]} s={[0.1, 0.04, 0.3]} c="#d92b2b" emissive="#ff2a2a" ei={0.7} />
    {[-4, 4].map((x) => <Building key={x} p={[x, 0, -3.4]} s={[2.6, 4, 2]} tod={tod} seed={x + 9} />)}
  </group>
);

/** delegacia por dentro: balcao, monitores apagados, escudo, TV de tubo */
export const PoliceInside: React.FC<{t: number; tv?: boolean; flash?: number}> = ({t, tv = false}) => {
  const stat = useMemo(() => [0, 1, 2, 3].map((k) => canvasTex(128, 128, (c, W, H) => { const r = rng(40 + k * 13); const im = c.createImageData(W, H); for (let i = 0; i < W * H; i++) { const v = 60 + r() * 195; im.data[i * 4] = v; im.data[i * 4 + 1] = v; im.data[i * 4 + 2] = v; im.data[i * 4 + 3] = 255; } c.putImageData(im, 0, 0); c.fillStyle = 'rgba(255,255,255,0.18)'; c.fillRect(0, (k * 33) % H, W, 14); }, 1)), []);
  const si = Math.floor(t * 18) % 4;
  return (
    <group>
      <Plane p={[0, 0, -2]} s={[6, 9]} c="#767a80" r={[-Math.PI / 2, 0, 0]} />
      <Box p={[0, 1.1, -5.4]} s={[6, 2.2, 0.1]} c="#a8aeb8" />
      <Box p={[-3, 1.1, -2.4]} s={[0.1, 2.2, 6]} c="#9aa0aa" /><Box p={[3, 1.1, -2.4]} s={[0.1, 2.2, 6]} c="#9aa0aa" />
      <Box p={[0, 2.2, -2.4]} s={[6, 0.1, 6]} c="#d7d7d7" />
      <Sign p={[-1.3, 1.6, -5.34]} s={[0.7, 0.8]} txt="★" bg="#26457a" fg="#FFC107" glow={0} />
      {[-1.9, -0.6, 0.7].map((x, i) => (
        <group key={i} position={[x, 0, -3.5]}>
          <Box p={[0, 0.35, 0]} s={[1.0, 0.7, 0.55]} c="#5b3a28" />
          <Box p={[0, 0.78, -0.05]} s={[0.5, 0.34, 0.04]} c="#0b0b0e" rough={0.2} metal={0.4} />
          <Box p={[0, 0.78, -0.03]} s={[0.46, 0.3, 0.01]} c="#10131a" emissive="#0a0e18" ei={0.5} />
          <Box p={[0, 0.6, -0.04]} s={[0.1, 0.1, 0.05]} c="#222" />
        </group>
      ))}
      <Box p={[0, 0.9, -4.9]} s={[1.4, 1.8, 0.4]} c="#6a6f78" />
      {/* TV de tubo sobre uma mesa baixa, a direita */}
      <group position={[1.9, 0, -2.6]} rotation={[0, -0.45, 0]}>
        <Box p={[0, 0.3, 0]} s={[0.9, 0.6, 0.7]} c="#4a4d54" />
        <Box p={[0, 0.88, 0]} s={[0.92, 0.7, 0.7]} c="#2a2a2e" />
        <mesh position={[0, 0.88, 0.355]}><planeGeometry args={[0.76, 0.54]} />{tv ? <meshBasicMaterial map={stat[si]} toneMapped={false} /> : <meshStandardMaterial color="#050507" roughness={0.1} metalness={0.6} />}</mesh>
        {tv && <pointLight position={[0, 0.9, 1]} intensity={2.6} distance={3.5} color="#cfe3ff" />}
      </group>
      <pointLight position={[0, 1.9, -2]} intensity={tv ? 0.25 : 0.9} distance={6} color="#bcd0ff" />
    </group>
  );
};

/** terraco / mirante ao por do sol com skyline */
export const Rooftop: React.FC<{tod: Tod}> = ({tod}) => {
  const bs = useMemo(() => { const r = rng(33); return Array.from({length: 22}, (_, i) => ({x: -9 + i * 0.85 + r() * 0.3, z: -6 - r() * 5, h: 1.2 + r() * 3.4, w: 0.7 + r() * 0.5, s: i + 3})); }, []);
  return (
    <group>
      <Sky tod={tod} z={-24} y={5} sunX={0.1} w={80} h={36} />
      <Box p={[0, -0.1, -0.5]} s={[6, 0.2, 5]} c="#55565c" />
      <Box p={[0, 0.2, 1.9]} s={[6, 0.4, 0.2]} c="#6d6f76" /><Box p={[-2.9, 0.2, 0]} s={[0.2, 0.4, 4]} c="#6d6f76" /><Box p={[2.9, 0.2, 0]} s={[0.2, 0.4, 4]} c="#6d6f76" />
      <Box p={[1.8, 0.35, -1.5]} s={[0.9, 0.7, 0.9]} c="#8a8c92" />
      {bs.map((b, i) => <Building key={i} p={[b.x, -0.2 - (i % 3) * 0.6, b.z]} s={[b.w, b.h + 0.6, b.w]} seed={b.s} tod={tod} wall={['#6e7682', '#8a8f98', '#9c8f86'][i % 3]} cols={4} />)}
      {bs.slice(0, 12).map((b, i) => <Building key={'f' + i} p={[b.x * 1.5 - 1, -0.9, b.z - 6]} s={[b.w * 1.4, b.h * 1.5 + 1, b.w * 1.4]} seed={b.s + 40} tod={tod} cols={5} />)}
    </group>
  );
};

/** predio misterioso: porta entreaberta com luz, janela que pisca */
export const MysteryBuilding: React.FC<{p: V3; tod: Tod; lit?: number; flicker?: number}> = ({p, tod, lit = 1, flicker = 1}) => (
  <group position={p}>
    <Building p={[0, 0, 0]} s={[2.6, 4.2, 1.8]} tod={tod} seed={77} wall="#6a6f7c" cols={5} />
    <Box p={[0, 0.6, 0.91]} s={[0.7, 1.2, 0.06]} c="#1a1c22" />
    <Box p={[0.2, 0.6, 0.95]} s={[0.35, 1.18, 0.04]} c="#ffd27a" emissive="#ffc660" ei={2.2 * lit} />
    <Box p={[-0.3, 0.6, 0.97]} s={[0.04, 1.2, 0.02]} c="#2a2c33" />
    <mesh position={[0.4, 0.02, 1.35]} rotation={[-Math.PI / 2, 0, 0]}><planeGeometry args={[0.8, 0.9]} /><meshBasicMaterial color="#ffc660" transparent opacity={0.28 * lit} /></mesh>
    <Box p={[0.75, 1.9, 0.92]} s={[0.34, 0.4, 0.02]} c="#ffe9b0" emissive="#ffe08a" ei={3 * lit * flicker} />
    <pointLight position={[0.3, 0.8, 1.6]} intensity={2.5 * lit} distance={4} color="#ffc660" />
    <Sign p={[0, 1.55, 0.92]} s={[0.9, 0.22]} txt="ENTRADA" bg="#111" fg="#FFC107" glow={1} />
  </group>
);
