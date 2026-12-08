import React from 'react';
import {AbsoluteFill} from 'remotion';
import {clamp, easeBack} from '../lib/anim';

/** FINAL INTERATIVO: baloes de escolha sincronizados com a narracao (so texto na tela, nenhuma fala nova) */
const T = {a: 39.41, b: 40.61, q: 42.17, aOn: 43.45, aOff: 44.6, bOn: 44.72, bOff: 46.0, cta: 46.25};
const Bubble: React.FC<{ta: number; t0: number; letter: string; text: string; sub: string; main: string; x: number; y: number; tail: 'l' | 'r'; on: number}> = ({ta, t0, letter, text, sub, main, x, y, tail, on}) => {
  const k = clamp((ta - t0) / 0.32); if (k <= 0) return null;
  const s = easeBack(k) * (1 + 0.07 * on);
  const float = Math.sin(ta * 2 + x) * 6;
  const yel = main === 'y';
  return (
    <div style={{position: 'absolute', left: x, top: y + float, width: 700, transform: `scale(${s})`, transformOrigin: tail === 'l' ? '10% 100%' : '90% 100%', opacity: k}}>
      <div style={{display: 'flex', alignItems: 'center', gap: 26, background: yel ? '#FFC107' : '#fff', border: '10px solid #0D0D0D', borderRadius: 64, padding: '26px 38px', boxShadow: `0 12px 0 #000, 0 0 ${on * 60}px ${on * 14}px rgba(255,193,7,${0.85 * on})`}}>
        <div style={{flex: 'none', width: 104, height: 104, borderRadius: 52, background: '#0D0D0D', color: yel ? '#FFC107' : '#fff', fontFamily: 'Montserrat', fontWeight: 900, fontSize: 74, display: 'flex', alignItems: 'center', justifyContent: 'center'}}>{letter}</div>
        <div style={{fontFamily: 'Montserrat', fontWeight: 900, color: '#0D0D0D', lineHeight: 1.05}}>
          <div style={{fontSize: 56}}>{text}</div><div style={{fontSize: 32, opacity: 0.75, marginTop: 6}}>{sub}</div>
        </div>
      </div>
      <div style={{position: 'absolute', bottom: -52, [tail === 'l' ? 'left' : 'right']: 90, width: 0, height: 0, borderLeft: '34px solid transparent', borderRight: '34px solid transparent', borderTop: `56px solid #0D0D0D`}} />
      <div style={{position: 'absolute', bottom: -34, [tail === 'l' ? 'left' : 'right']: 100, width: 0, height: 0, borderLeft: '24px solid transparent', borderRight: '24px solid transparent', borderTop: `40px solid ${yel ? '#FFC107' : '#fff'}`}} />
    </div>
  );
};
export const ChoiceOverlay: React.FC<{ta: number; total: number}> = ({ta, total}) => {
  if (ta < T.a - 0.1) return null;
  const pulse = (a: number, b: number) => clamp((ta - a) / 0.2) * clamp((b - ta) / 0.3);
  const q = clamp((ta - T.q) / 0.3);
  const cta = clamp((ta - T.cta) / 0.35);
  return (
    <AbsoluteFill style={{pointerEvents: 'none'}}>
      <Bubble ta={ta} t0={T.a} letter="A" text="ENTRAR NO PRÉDIO" sub="investigar o barulho" main="y" x={70} y={330} tail="r" on={pulse(T.aOn, T.aOff)} />
      <Bubble ta={ta} t0={T.b} letter="B" text="PROCURAR ABRIGO" sub="um lugar seguro" main="w" x={310} y={640} tail="l" on={pulse(T.bOn, T.bOff)} />
      {q > 0 && <div style={{position: 'absolute', left: 0, right: 0, top: 120, textAlign: 'center', fontFamily: 'Montserrat', fontWeight: 900, fontStyle: 'italic', fontSize: 92, color: '#fff', WebkitTextStroke: '16px #000', paintOrder: 'stroke fill', textShadow: '0 8px 0 #000', transform: `scale(${easeBack(q)})`, opacity: q}}>O QUE VOCÊ <span style={{color: '#FFC107'}}>FARIA?</span></div>}
      {cta > 0 && <div style={{position: 'absolute', left: 0, right: 0, top: 1590, display: 'flex', justifyContent: 'center', opacity: cta, transform: `translateY(${(1 - easeBack(cta)) * 60}px) scale(${1 + 0.03 * Math.sin(ta * 6)})`}}>
        <div style={{background: '#FFC107', border: '8px solid #0D0D0D', borderRadius: 48, padding: '14px 54px', boxShadow: '0 10px 0 #000', fontFamily: 'Montserrat', fontWeight: 900, fontSize: 56, color: '#0D0D0D', textAlign: 'center', lineHeight: 1.1}}>COMENTE <span style={{background: '#0D0D0D', color: '#FFC107', borderRadius: 14, padding: '0 16px'}}>A</span> OU <span style={{background: '#0D0D0D', color: '#fff', borderRadius: 14, padding: '0 16px'}}>B</span> ⬇<div style={{fontSize: 34, marginTop: 4}}>PARTE 02 DEPENDE DE VOCÊ</div></div>
      </div>}
    </AbsoluteFill>
  );
};
