import React from 'react';
import {AbsoluteFill} from 'remotion';
import {P} from './audio';
import {clamp, easeBack} from '../lib/anim';

/** legendas: brancas com destaque amarelo na palavra falada; reproduzem exatamente o texto conferido do audio */
export const P01Subtitles: React.FC<{ta: number}> = ({ta}) => {
  const c = P.captions.find((x) => ta >= x.start - 0.04 && ta <= x.end + 0.3);
  if (!c) return null;
  const k = easeBack(clamp((ta - c.start + 0.04) / 0.16));
  return (
    <div style={{position: 'absolute', left: 60, right: 60, top: 1420, display: 'flex', justifyContent: 'center', transform: `scale(${0.9 + 0.1 * k})`, opacity: clamp((ta - c.start + 0.04) / 0.07)}}>
      <div style={{fontFamily: 'Montserrat', fontWeight: 900, fontSize: 70, lineHeight: 1.14, textAlign: 'center', letterSpacing: -1, WebkitTextStroke: '14px #000', paintOrder: 'stroke fill', textShadow: '0 8px 0 #000', maxWidth: 960}}>
        {c.words.map((w, i) => { const active = ta >= w[1] && ta <= w[2] + 0.05; return <span key={i} style={{color: active ? '#FFC107' : '#fff', display: 'inline-block', marginRight: 34, transform: active ? 'scale(1.08)' : 'none'}}>{w[0]}</span>; })}
      </div>
    </div>
  );
};
/** vinheta cinematografica: faixas + grao + vinheta escura */
export const Grade: React.FC<{dark?: number; tint?: string; bars?: boolean}> = ({dark = 0.55, tint, bars = true}) => (
  <AbsoluteFill style={{pointerEvents: 'none'}}>
    <AbsoluteFill style={{background: `radial-gradient(ellipse at 50% 46%, rgba(0,0,0,0) 38%, rgba(0,0,0,${dark}) 100%)`}} />
    {tint && <AbsoluteFill style={{background: tint, mixBlendMode: 'soft-light'}} />}
  </AbsoluteFill>
);
export const Fade: React.FC<{a: number}> = ({a}) => (a <= 0.001 ? null : <AbsoluteFill style={{background: '#000', opacity: a}} />);
