import React from 'react';
import {W, H} from '../lib/audio';
import {Cam, V3, project} from '../lib/camera';
import {G, Pose, Pt, solve, Hand} from './pose';

export const K = 1 / 500; // unidades de mundo por unidade de design
export const C = {out: '#0d0d0d', skin: '#FCE4D6', skinSh: '#F1C7B0', hair: '#3B231A', hairHi: '#6B3E2E', y: '#FFC107'};
export type Palette = {hood: string; hoodHi: string; pants: string; pantsHi: string; hair: string; hairHi: string; style: 'messy' | 'short'; coat?: boolean; glasses?: boolean; shoeB: string; shoeW: string; id: string};
export const IAGO_PAL: Palette = {hood: '#151515', hoodHi: '#33343a', pants: '#1d1d20', pantsHi: '#34353b', hair: C.hair, hairHi: C.hairHi, style: 'messy', shoeB: '#111', shoeW: '#efe9e1', id: 'iago'};
export const TECH_PAL: Palette = {hood: '#f4f4f2', hoodHi: '#cfcfcb', pants: '#2a2c33', pantsHi: '#454852', hair: '#6d6d70', hairHi: '#a5a5a8', style: 'short', coat: true, glasses: true, shoeB: '#222', shoeW: '#ddd', id: 'tech'};

/** transformacao hip-space -> tela */
export function placement(cam: Cam, at: V3, pose: Pose, scaleMul = 1) {
  const pr = project(cam, at); const S = pr.s * K * scaleMul; const sv = solve(pose);
  const toScreen = (p: Pt): Pt => {
    // translate(feet) scale rotate translate(x,y-lift) translate(0,-ground)
    let x = p[0] * pose.facing, y = p[1] - sv.ground;
    x += pose.x; y += pose.y - pose.lift;
    const r = (pose.rot * Math.PI) / 180, c = Math.cos(r), s = Math.sin(r);
    const rx = x * c - y * s, ry = x * s + y * c;
    return [pr.x + rx * S * pose.sx, pr.y + ry * S * pose.sy];
  };
  return {S, pr, sv, toScreen, hand: (side: 'L' | 'R') => toScreen((side === 'L' ? sv.L : sv.R).hand), feet: toScreen([0, sv.ground])};
}

const OUT = 5;
const Limb: React.FC<{pts: Pt[]; w: number; fill: string; hi?: string}> = ({pts, w, fill, hi}) => {
  const d = 'M ' + pts.map((p) => p.join(' ')).join(' L ');
  return <g strokeLinecap="round" strokeLinejoin="round" fill="none"><path d={d} stroke={C.out} strokeWidth={w + OUT * 2} /><path d={d} stroke={fill} strokeWidth={w} />{hi && <path d={d} stroke={hi} strokeWidth={w * 0.28} opacity={0.9} transform={`translate(${-w * 0.2} 0)`} />}</g>;
};

const HandSvg: React.FC<{shape: Hand; side: 'L' | 'R'; ang: number; at: Pt}> = ({shape, side, ang, at}) => {
  const s = {fill: C.skin, stroke: C.out, strokeWidth: 4.5, strokeLinejoin: 'round' as const, strokeLinecap: 'round' as const};
  const thumb = (x1: number, y1: number, x2: number, y2: number, w = 12) => <path d={`M ${x1} ${y1} L ${x2} ${y2}`} stroke={C.out} strokeWidth={w + 9} strokeLinecap="round" />;
  const fingers = (n: number, spread: number, len: number, y0: number, w = 9) => Array.from({length: n}).map((_, i) => { const x = (i - (n - 1) / 2) * spread; return <g key={i}><path d={`M ${x} ${y0} L ${x} ${y0 + len}`} stroke={C.out} strokeWidth={w + 8} strokeLinecap="round" /></g>; });
  const fingersFill = (n: number, spread: number, len: number, y0: number, w = 9) => Array.from({length: n}).map((_, i) => { const x = (i - (n - 1) / 2) * spread; return <path key={i} d={`M ${x} ${y0} L ${x} ${y0 + len}`} stroke={C.skin} strokeWidth={w} strokeLinecap="round" />; });
  let body: React.ReactNode;
  if (shape === 'open' || shape === 'wave') body = (<g>{fingers(4, 11, 28, 14)}{thumb(-14, 8, -26, 24)}<ellipse cx={0} cy={12} rx={17} ry={15} {...s} />{fingersFill(4, 11, 28, 14)}<path d="M -14 8 L -26 24" stroke={C.skin} strokeWidth={12} strokeLinecap="round" /></g>);
  else if (shape === 'flat') body = (<g>{thumb(-13, 8, -22, 24, 11)}<ellipse cx={0} cy={26} rx={14} ry={32} {...s} /><path d="M -13 8 L -22 24" stroke={C.skin} strokeWidth={11} strokeLinecap="round" /><path d="M -4 40 L -4 54 M 5 40 L 5 52" stroke={C.out} strokeWidth={2.5} /></g>);
  else if (shape === 'point') body = (<g><path d="M 7 16 L 9 52" stroke={C.out} strokeWidth={21} strokeLinecap="round" /><ellipse cx={0} cy={14} rx={18} ry={16} {...s} /><path d="M 7 16 L 9 52" stroke={C.skin} strokeWidth={12} strokeLinecap="round" /><path d="M -13 16 q 6 8 14 6" stroke={C.out} strokeWidth={3} fill="none" /></g>);
  else if (shape === 'thumb') body = (<g>{thumb(-3, 8, -3, 46, 13)}<ellipse cx={0} cy={14} rx={18} ry={16} {...s} /><path d="M -3 8 L -3 46" stroke={C.skin} strokeWidth={13} strokeLinecap="round" /><path d="M -12 16 h 22 M -12 24 h 22" stroke={C.out} strokeWidth={3} /></g>);
  else if (shape === 'grip') body = (<g><ellipse cx={0} cy={16} rx={20} ry={19} {...s} /><path d="M -14 24 h 28 M -14 12 h 28" stroke={C.out} strokeWidth={3} /><ellipse cx={-14} cy={4} rx={8} ry={11} {...s} /></g>);
  else body = (<g><ellipse cx={0} cy={15} rx={19} ry={17} {...s} /><path d="M -13 22 h 26 M -13 12 h 26" stroke={C.out} strokeWidth={3} /><ellipse cx={-13} cy={6} rx={8} ry={11} {...s} /></g>);
  return <g transform={`translate(${at[0]} ${at[1]}) rotate(${-ang}) ${side === 'R' ? 'scale(-1 1)' : ''}`}>{body}</g>;
};

// ------- rosto -------
const Face: React.FC<{p: Pose; t: number; pal: Palette; mouth: number}> = ({p, t, pal, mouth}) => {
  const blinkT = (t + 0.7) % 3.3; const blink = blinkT < 0.14 ? Math.abs(blinkT - 0.07) / 0.07 : 1; // 0..1
  const open = p.eye * (p.eye < 0.3 ? 1 : 0.15 + 0.85 * blink);
  const yawS = p.yaw * 16, pitchS = p.pitch * 12; const fx = (x: number) => x + yawS; const fy = (y: number) => y + pitchS;
  const eyeP = (sx: number) => {
    const cx = fx(sx * 38) + p.ex, cy = fy(14) + p.ey;
    if (p.eyeW > 0.5) return (<g key={sx}><ellipse cx={cx} cy={cy} rx={19} ry={23 * Math.min(1, open + 0.1)} fill="#fff" stroke={C.out} strokeWidth={4.5} /><ellipse cx={cx + p.ex * 0.3} cy={cy + p.ey * 0.3} rx={6} ry={8} fill={C.out} /></g>);
    if (p.eye < 0.22) return <path key={sx} d={p.smile > 0.2 ? `M ${cx - 15} ${cy + 5} Q ${cx} ${cy - 12} ${cx + 15} ${cy + 5}` : `M ${cx - 15} ${cy} Q ${cx} ${cy + 8} ${cx + 15} ${cy}`} stroke={C.out} strokeWidth={6.5} fill="none" strokeLinecap="round" />;
    const ry = Math.max(2.5, 18 * open * (p.eye > 1 ? 1.05 : 1));
    return (<g key={sx}><ellipse cx={cx} cy={cy} rx={12.5 + (p.eye > 1 ? 1.5 : 0)} ry={ry} fill={C.out} /><circle cx={cx + 3.5} cy={cy - ry * 0.38} r={Math.min(4.6, ry * 0.3)} fill="#fff" /></g>);
  };
  const brow = (sx: number) => {
    const bx = fx(sx * 40), by = fy(-33 + p.browY) - (sx < 0 ? p.browAsym * 9 : 0) + (sx > 0 ? p.browAsym * 3 : 0);
    const inner = -13 * p.browA, outer = 5 * p.browA; const ix = bx - sx * 17, ox = bx + sx * 17;
    return <path key={sx} d={`M ${ix} ${by + inner} Q ${bx} ${by - 6 + (inner + outer) / 2} ${ox} ${by + outer}`} stroke={pal.hair} strokeWidth={9.5} fill="none" strokeLinecap="round" />;
  };
  // boca
  const w = p.mW * (1 + 0.1 * mouth); const o = Math.min(1.2, p.mOpen * 0.9 + mouth * 0.85);
  const mx = fx(0) + 0, cy0 = fy(58); const cornerY = cy0 - p.smile * 11;
  const topMid = cy0 + 3 + Math.max(0, -p.smile) * -3 - (p.smile < 0 ? 4 : 0); const depth = o * 34 + Math.max(0, p.smile) * 7 + 2;
  const ctrl = (mid: number, c: number) => 2 * mid - c;
  const cl = cornerY, cr = cornerY + p.mTilt;
  const topC = ctrl(topMid, (cl + cr) / 2);
  const botC = ctrl(topMid + depth, (cl + cr) / 2);
  const mouthPath = o < 0.12 ? `M ${mx - w} ${cl} Q ${mx} ${ctrl(cy0 + 4 + p.smile * 4 - (p.smile < 0 ? 7 : 0) * -1 + (p.smile < 0 ? 0 : 0), (cl + cr) / 2)} ${mx + w} ${cr}` : `M ${mx - w} ${cl} Q ${mx} ${topC} ${mx + w} ${cr} Q ${mx} ${botC} ${mx - w} ${cl} Z`;
  const showTongue = o > 0.3;
  return (
    <g>
      {[-1, 1].map(eyeP)}
      {[-1, 1].map(brow)}
      {p.blush > 0 && <g stroke="#e8554a" strokeWidth={4} strokeLinecap="round" opacity={p.blush}>{[-1, 1].map((s) => [0, 1, 2].map((i) => <path key={`${s}${i}`} d={`M ${fx(s * 66) - 7 + i * 8} ${fy(40) + 7} l 5 -9`} />))}</g>}
      {o < 0.12 ? <path d={mouthPath} stroke={C.out} strokeWidth={5.5} fill="none" strokeLinecap="round" /> : (
        <g><clipPath id={`mc-${pal.id}`}><path d={mouthPath} /></clipPath>
          <path d={mouthPath} fill="#6e1f27" />
          {showTongue && <ellipse cx={mx} cy={topMid + depth * 0.95} rx={w * 0.55} ry={depth * 0.38} fill="#ef7b86" clipPath={`url(#mc-${pal.id})`} />}
          {p.teeth > 0 && <rect x={mx - w} y={Math.min(cl, cr) - 4} width={w * 2} height={Math.max(8, depth * 0.3)} fill="#fff" clipPath={`url(#mc-${pal.id})`} opacity={p.teeth} />}
          <path d={mouthPath} stroke={C.out} strokeWidth={5.5} fill="none" strokeLinejoin="round" /></g>)}
    </g>
  );
};

const HAIR_BACK = 'M -106 -6 Q -122 -70 -86 -100 Q -86 -150 -44 -138 Q -30 -176 6 -146 Q 34 -178 62 -138 Q 108 -134 100 -92 Q 124 -60 108 -8 Z';
const HAIR_FRONT = 'M -103 -14 Q -114 -92 -72 -108 Q -58 -150 -22 -128 Q 6 -170 36 -126 Q 76 -148 88 -102 Q 120 -82 102 -14 Q 98 -40 84 -48 L 78 -34 L 62 -64 L 46 -56 L 30 -84 L 14 -60 L 0 -76 L -16 -58 L -30 -74 L -44 -56 L -58 -70 L -70 -52 L -82 -52 Q -94 -44 -103 -14 Z';
const HAIR_SHORT = 'M -100 -22 Q -108 -112 -50 -130 Q 0 -150 52 -128 Q 108 -108 100 -22 Q 90 -56 64 -66 Q 0 -86 -64 -66 Q -90 -56 -100 -22 Z';

const Head: React.FC<{p: Pose; t: number; pal: Palette; mouth: number; neck: Pt; back?: boolean}> = ({p, t, pal, mouth, neck, back}) => {
  const yaw = p.yaw * 7;
  if (back) return (
    <g transform={`translate(${neck[0]} ${neck[1]}) rotate(${p.hTilt}) translate(0 ${G.HEADY})`}>
      {[-1, 1].map((s) => <ellipse key={s} cx={s * 97} cy={10} rx={12} ry={19} fill={C.skin} stroke={C.out} strokeWidth={4.5} />)}
      <path d={HAIR_BACK} fill={pal.hair} stroke={C.out} strokeWidth={OUT} strokeLinejoin="round" />
      <path d="M -97 -8 Q -99 -50 -60 -72 Q 0 -90 60 -72 Q 99 -50 97 -8 Q 98 40 70 70 Q 40 92 0 92 Q -40 92 -70 70 Q -98 40 -97 -8 Z" fill={pal.hair} stroke={C.out} strokeWidth={OUT + 0.5} strokeLinejoin="round" />
      <path d="M -70 -60 Q -40 -92 -6 -66 Q 30 -96 62 -60 Q 80 -30 70 10 Q 40 40 0 44 Q -44 40 -72 8 Q -82 -30 -70 -60 Z" fill={pal.hair} stroke={C.out} strokeWidth={4} strokeLinejoin="round" />
      <path d="M -60 -96 Q -30 -122 -6 -98 M 28 -106 Q 52 -120 70 -92 M -80 -40 Q -60 -70 -40 -58" stroke={pal.hairHi} strokeWidth={7} fill="none" strokeLinecap="round" />
    </g>
  );
  return (
    <g transform={`translate(${neck[0]} ${neck[1]}) rotate(${p.hTilt + p.lean * -0.0}) translate(0 ${G.HEADY})`}>
      {/* cabelo atras */}
      {pal.style === 'messy' && <path d={HAIR_BACK} fill={pal.hair} stroke={C.out} strokeWidth={OUT} strokeLinejoin="round" transform={`translate(${yaw * 0.5} 0)`} />}
      {/* orelhas */}
      {[-1, 1].map((s) => <ellipse key={s} cx={s * 97 + p.yaw * (s > 0 ? 6 : 14)} cy={10} rx={14 - Math.abs(p.yaw) * 3} ry={20} fill={C.skin} stroke={C.out} strokeWidth={4.5} />)}
      {/* rosto */}
      <path d="M -97 -8 Q -99 -50 -60 -72 Q 0 -90 60 -72 Q 99 -50 97 -8 Q 98 40 70 70 Q 40 92 0 92 Q -40 92 -70 70 Q -98 40 -97 -8 Z" fill={C.skin} stroke={C.out} strokeWidth={OUT + 0.5} strokeLinejoin="round" />
      <path d="M -66 70 Q -30 88 0 88 Q 40 88 70 68 Q 50 92 0 94 Q -45 94 -66 70 Z" fill={C.skinSh} opacity={0.55} />
      <Face p={p} t={t} pal={pal} mouth={mouth} />
      {pal.glasses && <g fill="none" stroke="#222" strokeWidth={5}><rect x={-64 + p.yaw * 14} y={-6} width={52} height={40} rx={12} /><rect x={12 + p.yaw * 14} y={-6} width={52} height={40} rx={12} /><path d={`M ${-12 + p.yaw * 14} 10 h 24`} /></g>}
      {/* cabelo frente */}
      {pal.style === 'messy' ? (<g transform={`translate(${yaw} 0)`}><path d={HAIR_FRONT} fill={pal.hair} stroke={C.out} strokeWidth={OUT} strokeLinejoin="round" />
        <path d="M -60 -106 Q -30 -128 -8 -104 M 28 -112 Q 52 -126 68 -100 M -78 -60 Q -62 -84 -44 -72" stroke={pal.hairHi} strokeWidth={7} fill="none" strokeLinecap="round" /></g>) : (
        <g transform={`translate(${yaw} 0)`}><path d={HAIR_SHORT} fill={pal.hair} stroke={C.out} strokeWidth={OUT} strokeLinejoin="round" /><path d="M -50 -104 Q 0 -122 50 -102" stroke={pal.hairHi} strokeWidth={7} fill="none" strokeLinecap="round" /></g>)}
      {p.sweat > 0 && <g transform={`translate(${96} ${-40 + p.sweat * 24})`} opacity={Math.min(1, p.sweat * 3)}><path d="M 0 -22 Q 16 4 0 14 Q -16 4 0 -22 Z" fill="#9fdcff" stroke={C.out} strokeWidth={4} /><path d="M -3 -4 Q -8 4 -2 8" stroke="#fff" strokeWidth={3} fill="none" strokeLinecap="round" /></g>}
      {p.anger > 0 && <g transform={`translate(78 -108) scale(${p.anger})`} stroke="#ff3b30" strokeWidth={7} fill="none" strokeLinecap="round"><path d="M -14 -4 q 8 -2 6 -12 M 14 -4 q -8 -2 -6 -12 M -14 6 q 8 2 6 12 M 14 6 q -8 2 -6 12" /></g>}
      {p.puff > 0 && <g transform={`translate(${118 + p.puff * 20} ${66 - p.puff * 8})`} opacity={1 - Math.max(0, p.puff - 0.7) * 3}><circle r={14 * p.puff + 4} fill="#fff" stroke={C.out} strokeWidth={4} /><circle cx={20 * p.puff} cy={-6} r={9 * p.puff + 2} fill="#fff" stroke={C.out} strokeWidth={4} /></g>}
    </g>
  );
};

const Shoe: React.FC<{x: number; y: number; ang: number; side: number; pal: Palette}> = ({x, y, ang, side, pal}) => (
  <g transform={`translate(${x} ${y}) rotate(${-ang * 0.5 + side * 8}) scale(${side} 1)`}>
    <path d="M -25 -14 L 22 -14 Q 40 -10 44 8 Q 46 22 32 24 L -26 24 Q -34 22 -32 8 Z" fill={pal.shoeW} stroke={C.out} strokeWidth={OUT} strokeLinejoin="round" />
    <path d="M 4 -12 Q 34 -8 42 10 L 34 22 L -4 22 Z" fill={pal.shoeB} />
    <path d="M -32 14 L 44 14 L 38 26 L -28 26 Z" fill="#d6cfc4" stroke={C.out} strokeWidth={4} strokeLinejoin="round" />
    <path d="M -2 -4 q 10 -2 20 4" stroke={pal.shoeW} strokeWidth={4} fill="none" strokeLinecap="round" />
  </g>
);

export const IAgo: React.FC<{cam: Cam; at: V3; pose: Pose; t: number; mouth?: number; back?: boolean; pack?: boolean; logo?: boolean; pal?: Palette; only?: 'hands'; shadow?: boolean; scaleMul?: number; rim?: boolean; opacity?: number; clipY?: number}> = ({cam, at, pose, t, mouth = 0, back = false, pack = false, logo = false, pal = IAGO_PAL, only, shadow = true, scaleMul = 1, rim = true, opacity = 1, clipY}) => {
  const pl = placement(cam, at, pose, scaleMul); const sv = pl.sv; const {pr, S} = pl;
  const f = pose.facing;
  const armW = 40;
  const legPts = (l: typeof sv.LL): Pt[] => [l.hip, l.kn, l.an];
  const hands = (<g>
    <HandSvg shape={pose.lHand} side="L" ang={sv.L.ang} at={sv.L.wr} />
    <HandSvg shape={pose.rHand} side="R" ang={sv.R.ang} at={sv.R.wr} />
  </g>);
  const filterId = `rim-${pal.id}`;
  return (
    <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`} style={{position: 'absolute', left: 0, top: 0, opacity, pointerEvents: 'none'}}>
      <defs>
        <filter id={filterId} filterUnits="userSpaceOnUse" x={-420} y={-760} width={840} height={1000} colorInterpolationFilters="sRGB">
          <feMorphology in="SourceAlpha" operator="dilate" radius={rim ? 6 : 0} result="d" />
          <feFlood floodColor="#FFC107" /><feComposite in2="d" operator="in" result="ring" />
          <feGaussianBlur in="d" stdDeviation={16} result="gb" /><feFlood floodColor="#FFC107" floodOpacity={0.5} /><feComposite in2="gb" operator="in" result="glow" />
          <feMerge><feMergeNode in="glow" /><feMergeNode in="ring" /><feMergeNode in="SourceGraphic" /></feMerge>
        </filter>
        {clipY !== undefined && <clipPath id="clipy"><rect x={0} y={0} width={W} height={clipY} /></clipPath>}
      </defs>
      <g clipPath={clipY !== undefined ? 'url(#clipy)' : undefined}>
      {shadow && !only && (() => { const fl = pl.feet; const lifted = Math.max(0, pose.lift) * S; return <ellipse cx={fl[0]} cy={fl[1] + lifted + 6 * S} rx={115 * S * (1 - Math.min(0.4, lifted / 400))} ry={26 * S} fill="#000" opacity={0.45 - Math.min(0.25, lifted / 900)} style={{filter: 'blur(5px)'}} />; })()}
      <g transform={`translate(${pr.x} ${pr.y}) scale(${S * pose.sx} ${S * pose.sy}) rotate(${pose.rot}) translate(${pose.x} ${pose.y - pose.lift}) translate(0 ${-sv.ground}) scale(${f} 1)`}>
        <g filter={`url(#${filterId})`}>
          {only === 'hands' ? hands : (<>
            {/* pernas */}
            <Limb pts={legPts(sv.LL)} w={50} fill={pal.pants} hi={pal.pantsHi} />
            <Limb pts={legPts(sv.RL)} w={50} fill={pal.pants} hi={pal.pantsHi} />
            {[sv.LL, sv.RL].map((l, i) => { const a = Math.atan2(l.kn[0] - l.hip[0], l.kn[1] - l.hip[1]); const m: Pt = [(l.hip[0] + l.kn[0]) / 2 + (i ? 22 : -22) * Math.cos(a), (l.hip[1] + l.kn[1]) / 2 - (i ? 22 : -22) * Math.sin(a) * -1]; return <g key={i} transform={`translate(${m[0]} ${m[1]}) rotate(${(-a * 180) / Math.PI})`}><rect x={-12} y={-14} width={24} height={30} rx={5} fill={pal.pantsHi} stroke={C.out} strokeWidth={4} /><path d="M -12 -4 h 24" stroke={C.out} strokeWidth={3} /></g>; })}
            {[sv.LL, sv.RL].map((l, i) => <g key={i}><Limb pts={[l.an, l.an]} w={58} fill={pal.pants} /></g>)}
            <Shoe x={sv.LL.an[0] - 2} y={sv.LL.an[1] + 6} ang={sv.LL.ang} side={-1} pal={pal} />
            <Shoe x={sv.RL.an[0] + 2} y={sv.RL.an[1] + 6} ang={sv.RL.ang} side={1} pal={pal} />
            {/* quadril */}
            <path d="M -62 -10 Q 0 10 62 -10 L 64 36 Q 0 54 -64 36 Z" fill={pal.pants} stroke={C.out} strokeWidth={OUT} strokeLinejoin="round" />
            {/* tronco */}
            <g transform={`rotate(${pose.lean})`}>
              {pack && !back && <g><rect x={-84} y={-132} width={168} height={118} rx={26} fill="#8a5a2e" stroke={C.out} strokeWidth={OUT} /><rect x={-84} y={-60} width={168} height={46} rx={16} fill="#a56d37" stroke={C.out} strokeWidth={4} /></g>}
              <path d="M -60 -148 Q 0 -168 60 -148 Q 82 -136 78 -104 L 70 4 Q 0 24 -70 4 L -78 -104 Q -82 -136 -60 -148 Z" fill={pal.hood} stroke={C.out} strokeWidth={OUT} strokeLinejoin="round" />
              {pal.coat ? (<g><path d="M 0 -150 L 0 6" stroke="#aaa" strokeWidth={3} /><path d="M -30 -150 L 0 -108 L 30 -150" fill="#e8e8e4" stroke={C.out} strokeWidth={4} /><rect x={28} y={-90} width={34} height={22} rx={4} fill={C.y} stroke={C.out} strokeWidth={3} /><rect x={-60} y={-40} width={44} height={36} rx={4} fill="none" stroke="#bbb" strokeWidth={3} /></g>) : back ? (<g><path d="M -50 -150 Q 0 -178 50 -150 Q 56 -128 40 -116 Q 0 -104 -40 -116 Q -56 -128 -50 -150 Z" fill={pal.hood} stroke={C.out} strokeWidth={OUT} strokeLinejoin="round" /><path d="M -64 -110 Q -66 -60 -66 -20 M 64 -110 Q 66 -60 66 -20" stroke={pal.hoodHi} strokeWidth={4} fill="none" strokeLinecap="round" />{pack && <g><rect x={-66} y={-124} width={132} height={124} rx={24} fill="#8a5a2e" stroke={C.out} strokeWidth={OUT} /><rect x={-50} y={-60} width={100} height={48} rx={12} fill="#a56d37" stroke={C.out} strokeWidth={4} /><path d="M -50 -36 h 100" stroke={C.out} strokeWidth={4} /><rect x={-18} y={-120} width={36} height={14} rx={6} fill="#5d3c1d" stroke={C.out} strokeWidth={3} /></g>}</g>) : (<g>
                <ellipse cx={0} cy={-150} rx={58} ry={19} fill="#0c0c0c" stroke={C.out} strokeWidth={OUT} />
                <ellipse cx={0} cy={-142} rx={30} ry={13} fill={C.skin} stroke={C.out} strokeWidth={4} />
                <path d="M -16 -138 Q -22 -108 -18 -92 M 16 -138 Q 22 -108 18 -92" stroke="#9a9a9e" strokeWidth={5} fill="none" strokeLinecap="round" /><circle cx={-18} cy={-90} r={4.5} fill="#cfcfd2" /><circle cx={18} cy={-90} r={4.5} fill="#cfcfd2" />
                {logo && <path d="M 18 -104 L 18 -76 L 42 -90 Z" fill={C.y} stroke={C.out} strokeWidth={3} strokeLinejoin="round" />}
                <path d="M -52 -50 Q 0 -66 52 -50 L 62 -2 Q 0 14 -62 -2 Z" fill="#101012" stroke={pal.hoodHi} strokeWidth={4} strokeLinejoin="round" />
                <path d="M -52 -50 L -62 -2 M 52 -50 L 62 -2 M -64 -110 Q -66 -60 -66 -20 M 64 -110 Q 66 -60 66 -20" stroke={pal.hoodHi} strokeWidth={4} fill="none" strokeLinecap="round" />
              </g>)}
            </g>
            {/* bracos */}
            {([['L', sv.L], ['R', sv.R]] as const).map(([k, a]) => (<g key={k}>
              <Limb pts={[a.sh, a.el, a.wr]} w={armW} fill={pal.hood} hi={pal.hoodHi} />
              <Limb pts={[[a.wr[0] - (a.wr[0] - a.el[0]) * 0.16, a.wr[1] - (a.wr[1] - a.el[1]) * 0.16], a.wr]} w={armW - 3} fill={pal.coat ? '#dcdcd8' : pal.hoodHi} />
            </g>))}
            {hands}
            <Head p={pose} t={t} pal={pal} mouth={mouth} neck={sv.neck} back={back} />
          </>)}
        </g>
        {!only && <g>
          {pose.qmark > 0 && <g transform={`translate(${sv.neck[0] + 20} ${sv.neck[1] - 270 - pose.qmark * 10}) scale(${pose.qmark})`}><text textAnchor="middle" fontFamily="Montserrat" fontWeight={900} fontStyle="italic" fontSize={150} fill={C.y} stroke={C.out} strokeWidth={14} paintOrder="stroke" strokeLinejoin="round">?</text></g>}
          {pose.sparks > 0 && <g transform={`translate(${sv.neck[0] + 100} ${sv.neck[1] - 190})`} stroke={C.y} strokeWidth={9} strokeLinecap="round" opacity={pose.sparks}><path d="M 0 0 l 22 -26 M 22 14 l 34 -12 M -22 -22 l 6 -32" /></g>}
        </g>}
      </g>
      </g>
    </svg>
  );
};
