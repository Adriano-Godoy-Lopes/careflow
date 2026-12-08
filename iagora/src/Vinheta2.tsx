import React from 'react';
import {AbsoluteFill, Audio, staticFile, useCurrentFrame} from 'remotion';
import {clamp, easeBack, easeOut, easeInOut} from './lib/anim';
import {Rays, Vignette} from './ui/overlays';
import {FontGate} from './three/common';

export const VINHETA2_FPS = 30;
export const VINHETA2_DUR = 6.0;
const T = {flash: 0.4, q: 0.5, letters: 0.85, slogan1: 2.0, slogan2: 2.87, slogan3: 3.75, out: 5.4};
const rnd = (i: number) => { const x = Math.sin(i * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };

const Letter: React.FC<{ch: string; i: number; t: number; color: string; size: number}> = ({ch, i, t, color, size}) => {
  const k = clamp((t - (T.letters + i * 0.07)) / 0.38);
  const y = (1 - easeBack(k)) * 260, sc = 0.4 + 0.6 * easeBack(k);
  const idle = Math.sin(t * 3 + i * 0.9) * 5 * k;
  return <span style={{display: 'inline-block', color, fontSize: size, opacity: Math.min(1, k * 4), transform: `translateY(${y + idle}px) scale(${sc}) rotate(${(1 - k) * (i % 2 ? 14 : -14)}deg)`}}>{ch}</span>;
};

export const Vinheta2Inner: React.FC<{t: number}> = ({t}) => {
  const size = 188;
  const bg = clamp((t - T.flash) / 0.25);
  const zoom = 1 + 0.05 * easeInOut(clamp(t / VINHETA2_DUR)) + 0.5 * (1 - easeOut(clamp((t - T.flash) / 0.9)));
  const qk = clamp((t - (T.letters + 6 * 0.07 + 0.25)) / 0.5);
  const slam = clamp((t - T.q) / 0.35);
  const out = 1 - clamp((t - T.out) / 0.55);
  const s1 = clamp((t - T.slogan1) / 0.45), s2 = clamp((t - T.slogan2) / 0.45), s3 = clamp((t - T.slogan3) / 0.45);
  const flashA = Math.max(0, 1 - Math.abs(t - T.flash) / 0.12) * 0.85;
  return (
    <AbsoluteFill style={{background: '#0d0d0d', opacity: out}}>
      {/* fundo: raios, grade e partículas amarelas */}
      <AbsoluteFill style={{opacity: bg}}><Rays t={t} a={0.3} /></AbsoluteFill>
      <AbsoluteFill style={{background: 'radial-gradient(circle at 50% 46%, #2e2e2e 0%, #0d0d0d 70%)', opacity: 0.55 * bg, mixBlendMode: 'multiply'}} />
      {Array.from({length: 46}).map((_, i) => {
        const x = rnd(i) * 1080, sp = 40 + rnd(i + 9) * 120, y0 = rnd(i + 3) * 2100, r = 4 + rnd(i + 5) * 11;
        const y = ((y0 - t * sp) % 2100 + 2100) % 2100 - 100;
        return <div key={i} style={{position: 'absolute', left: x, top: y, width: r, height: r, borderRadius: '50%', background: i % 3 ? '#FFC107' : '#fff', opacity: bg * (0.25 + 0.5 * rnd(i + 7)) * (0.6 + 0.4 * Math.sin(t * 4 + i))}} />;
      })}
      {/* título */}
      <AbsoluteFill style={{alignItems: 'center', justifyContent: 'center', display: 'flex', flexDirection: 'column', transform: `scale(${zoom}) translateY(-40px)`}}>
        <div style={{fontFamily: 'Montserrat', fontWeight: 900, fontStyle: 'italic', lineHeight: 1, letterSpacing: -size * 0.03, display: 'inline-flex', alignItems: 'baseline', WebkitTextStroke: `${size * 0.045}px #000`, paintOrder: 'stroke fill', textShadow: `0 ${size * 0.04}px 0 #000, 0 0 ${size * 0.3}px #FFC10799`}}>
          <Letter ch="I" i={0} t={t} color="#FFC107" size={size * 1.12} /><Letter ch="A" i={1} t={t} color="#FFC107" size={size * 1.12} />
          {'gora'.split('').map((c, i) => <Letter key={i} ch={c} i={i + 2} t={t} color="#fff" size={size} />)}
          <span style={{display: 'inline-block', color: '#FFC107', fontSize: size * 1.15, opacity: qk > 0 ? 1 : 0, transform: `translateY(${(1 - easeBack(qk)) * -700}px) rotate(${8 + Math.sin(t * 5) * 3 * qk}deg) scale(${1 + 0.1 * Math.max(0, 1 - Math.abs(qk - 0.9) * 8)})`}}>?</span>
        </div>
        <div style={{marginTop: 80, fontFamily: 'Montserrat', fontWeight: 800, fontStyle: 'italic', fontSize: 58, color: '#fff', textAlign: 'center', lineHeight: 1.3, textShadow: '0 4px 0 #000'}}>
          <div style={{opacity: s1, transform: `translateY(${(1 - easeOut(s1)) * 34}px)`}}>Um problema.</div>
          <div style={{opacity: s2, transform: `translateY(${(1 - easeOut(s2)) * 34}px)`}}>Uma pergunta.</div>
          <div style={{opacity: s3, transform: `translateY(${(1 - easeOut(s3)) * 34}px)`}}>Uma <span style={{color: '#FFC107', fontWeight: 900, fontSize: 68}}>solução.</span></div>
        </div>
      </AbsoluteFill>
      {/* flash de abertura */}
      <AbsoluteFill style={{background: '#FFC107', opacity: flashA}} />
      <Vignette a={0.55} />
    </AbsoluteFill>
  );
};

export const Vinheta2: React.FC = () => {
  const f = useCurrentFrame();
  return <FontGate><Vinheta2Inner t={f / VINHETA2_FPS} /><Audio src={staticFile('audio/vinheta2.wav')} /></FontGate>;
};
