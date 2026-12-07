import React from 'react';
import {AbsoluteFill} from 'remotion';
import {clamp, easeBack, easeOut} from '../lib/anim';

export const Vignette: React.FC<{a?: number; color?: string}> = ({a = 0.6, color = '0,0,0'}) => (
  <AbsoluteFill style={{background: `radial-gradient(ellipse at 50% 52%, rgba(${color},0) 42%, rgba(${color},${a}) 100%)`, pointerEvents: 'none'}} />
);
export const Flash: React.FC<{a: number; color?: string}> = ({a, color = '255,255,255'}) => a <= 0.001 ? null : <AbsoluteFill style={{background: `rgba(${color},${a})`}} />;
/** banner de passo/aviso: "1. DESLIGUE O CELULAR" */
export const TitleCard: React.FC<{text: string; n?: string; t: number; t0: number; out?: number; danger?: boolean; y?: number}> = ({text, n, t, t0, out = 99, danger, y = 250}) => {
  const k = clamp((t - t0) / 0.5), o = clamp((out - t) / 0.3);
  if (k <= 0 || o <= 0) return null;
  const sc = easeBack(k) * (0.9 + 0.1 * o);
  const col = danger ? '#ff3b30' : '#FFC107';
  return (
    <div style={{position: 'absolute', left: 0, right: 0, top: y, display: 'flex', justifyContent: 'center', transform: `scale(${sc}) rotate(${(1 - k) * -4}deg)`, opacity: Math.min(1, k * 3) * o}}>
      <div style={{display: 'flex', alignItems: 'center', gap: 22, background: '#0d0d0d', border: `7px solid ${col}`, borderRadius: 36, padding: '22px 44px', boxShadow: `0 0 0 6px #0d0d0d, 0 10px 40px rgba(0,0,0,.6), 0 0 60px ${col}66`, maxWidth: 980}}>
        {n && <div style={{fontFamily: 'Montserrat', fontWeight: 900, fontStyle: 'italic', fontSize: 92, color: col, lineHeight: 1}}>{n}</div>}
        <div style={{fontFamily: 'Montserrat', fontWeight: 900, fontStyle: 'italic', fontSize: text.length > 20 ? 58 : 70, color: '#fff', lineHeight: 1.05, textTransform: 'uppercase', textAlign: 'center'}}>{text}</div>
      </div>
    </div>
  );
};
export const LogoText: React.FC<{size?: number; style?: React.CSSProperties}> = ({size = 220, style}) => (
  <div style={{fontFamily: 'Montserrat', fontWeight: 900, fontStyle: 'italic', fontSize: size, lineHeight: 1, letterSpacing: -size * 0.03, display: 'inline-flex', alignItems: 'baseline', WebkitTextStroke: `${size * 0.045}px #000`, paintOrder: 'stroke fill', textShadow: `0 ${size * 0.04}px 0 #000, 0 0 ${size * 0.25}px #FFC10788`, ...style}}>
    <span style={{color: '#FFC107', fontSize: size * 1.12}}>IA</span><span style={{color: '#fff'}}>gora</span><span style={{color: '#FFC107', display: 'inline-block', transform: 'rotate(8deg)'}}>?</span>
  </div>
);
export const Rays: React.FC<{t: number; a?: number}> = ({t, a = 0.35}) => (
  <AbsoluteFill style={{background: `repeating-conic-gradient(from ${t * 25}deg at 50% 46%, rgba(255,193,7,${a}) 0deg 10deg, rgba(255,193,7,0) 10deg 24deg)`, maskImage: 'radial-gradient(circle at 50% 46%, #000 0%, transparent 70%)', WebkitMaskImage: 'radial-gradient(circle at 50% 46%, #000 0%, transparent 70%)'}} />
);
