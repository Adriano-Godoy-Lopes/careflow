import React from 'react';
import {AbsoluteFill} from 'remotion';
import {E, C} from './audio';
import {clamp, easeBack, easeOut} from '../lib/anim';

export {Grade, Fade} from '../p01/ui';
/** legendas: brancas, palavras-chave em amarelo, palavra ativa com pulso; max. 2 linhas; acima da area do TikTok/Shorts (rodape ~340px, lateral ~140px) */
export const Subtitles: React.FC<{ta: number}> = ({ta}) => {
  const c = E.captions.find((x) => ta >= x.start - 0.04 && ta <= x.end + 0.3);
  if (!c) return null;
  const line = Object.values(E.lines).find((l) => l.words.some((w) => w[1] === c.words[0][1]));
  const hl = new Set((line?.hl ?? []).map((s) => s.toLowerCase()));
  const k = easeBack(clamp((ta - c.start + 0.04) / 0.16));
  return (
    <div style={{position: 'absolute', left: 90, right: 150, top: 1400, display: 'flex', justifyContent: 'center', transform: `scale(${0.9 + 0.1 * k})`, opacity: clamp((ta - c.start + 0.04) / 0.07)}}>
      <div style={{fontFamily: 'Montserrat', fontWeight: 900, fontSize: 66, lineHeight: 1.14, textAlign: 'center', letterSpacing: -1, WebkitTextStroke: '14px #000', paintOrder: 'stroke fill', textShadow: '0 8px 0 #000', maxWidth: 820}}>
        {c.words.map((w, i) => { const active = ta >= w[1] && ta <= w[2] + 0.05; const key = hl.has(w[0].toLowerCase().replace(/[.,]/g, '')) || hl.has(w[0].toLowerCase());
          return <span key={i} style={{color: key || active ? '#FFC107' : '#fff', display: 'inline-block', marginRight: 32, transform: active ? 'scale(1.08)' : 'none'}}>{w[0]}</span>; })}
      </div>
    </div>
  );
};
const card = (bg: string, fg: string): React.CSSProperties => ({display: 'flex', alignItems: 'center', gap: 28, background: bg, border: '10px solid #0D0D0D', borderRadius: 60, padding: '24px 40px', boxShadow: '0 12px 0 #000', color: fg, fontFamily: 'Montserrat', fontWeight: 900});
const Letter: React.FC<{l: string; y: boolean}> = ({l, y}) => <div style={{flex: 'none', width: 110, height: 110, borderRadius: 55, background: '#0D0D0D', color: y ? '#FFC107' : '#fff', fontSize: 78, display: 'flex', alignItems: 'center', justifyContent: 'center'}}>{l}</div>;
/** VOCE DECIDE! + opcoes A/B (visiveis do inicio da votacao ate o corte para o preto) */
export const VoteOverlay: React.FC<{ta: number}> = ({ta}) => {
  const t0 = C.vote; if (ta < t0) return null;
  const k = (d: number) => easeBack(clamp((ta - t0 - d) / 0.35)); const wob = (s: number) => Math.sin(ta * 3 + s) * 5; const emph = (a: number, b: number) => clamp((ta - a) / 0.2) * clamp((b - ta) / 0.3);
  const aOn = emph(65.0 + 0.6, 66.6), bOn = emph(67.0, 68.1);
  return (
    <AbsoluteFill style={{pointerEvents: 'none'}}>
      <div style={{position: 'absolute', left: 0, right: 0, top: 110, textAlign: 'center', fontFamily: 'Montserrat', fontWeight: 900, fontStyle: 'italic', fontSize: 120, color: '#FFC107', WebkitTextStroke: '18px #000', paintOrder: 'stroke fill', textShadow: '0 10px 0 #000', transform: `scale(${k(0) * (1 + 0.03 * Math.sin(ta * 6))})`, opacity: clamp((ta - t0) / 0.15)}}>VOCÊ DECIDE!</div>
      <div style={{position: 'absolute', left: 70, top: 330 + wob(0), width: 860, transform: `scale(${k(0.45) * (1 + 0.05 * aOn)})`, transformOrigin: '20% 50%', opacity: clamp((ta - t0 - 0.45) / 0.15)}}>
        <div style={{...card('#FFC107', '#0D0D0D'), boxShadow: `0 12px 0 #000, 0 0 ${aOn * 50}px ${aOn * 12}px rgba(255,193,7,.9)`}}><Letter l="A" y /><div style={{fontSize: 60, lineHeight: 1.05}}>SUBIR AO<br />TERCEIRO ANDAR</div></div>
      </div>
      <div style={{position: 'absolute', left: 130, top: 640 + wob(2), width: 860, transform: `scale(${k(0.75) * (1 + 0.05 * bOn)})`, transformOrigin: '80% 50%', opacity: clamp((ta - t0 - 0.75) / 0.15)}}>
        <div style={{...card('#fff', '#0D0D0D'), boxShadow: `0 12px 0 #000, 0 0 ${bOn * 50}px ${bOn * 12}px rgba(255,255,255,.9)`}}><Letter l="B" y={false} /><div style={{fontSize: 60, lineHeight: 1.05}}>LEVAR O RÁDIO<br />E FUGIR</div></div>
      </div>
    </AbsoluteFill>
  );
};
/** retrospectiva: resultado oficial da votacao do EP.01 */
export const ResultCard: React.FC<{ta: number}> = ({ta}) => {
  const a = 7.2, b = 9.8; if (ta < a || ta > b) return null; const k = easeBack(clamp((ta - a) / 0.35)) * clamp((b - ta) / 0.25);
  const f = easeOut(clamp((ta - a - 0.3) / 0.9));
  const bar = (l: string, txt: string, pct: number, y: boolean) => (
    <div style={{display: 'flex', alignItems: 'center', gap: 22, marginTop: 20}}>
      <div style={{flex: 'none', width: 84, height: 84, borderRadius: 42, background: '#0D0D0D', color: y ? '#FFC107' : '#fff', fontFamily: 'Montserrat', fontWeight: 900, fontSize: 58, display: 'flex', alignItems: 'center', justifyContent: 'center'}}>{l}</div>
      <div style={{flex: 1}}><div style={{fontFamily: 'Montserrat', fontWeight: 900, fontSize: 36, color: '#fff', marginBottom: 6, textShadow: '0 4px 0 #000'}}>{txt}</div>
        <div style={{height: 46, background: 'rgba(255,255,255,.18)', borderRadius: 24, overflow: 'hidden', border: '4px solid #000'}}><div style={{width: `${pct * f}%`, height: '100%', background: y ? '#FFC107' : '#fff'}} /></div></div>
      <div style={{width: 150, fontFamily: 'Montserrat', fontWeight: 900, fontSize: 52, color: y ? '#FFC107' : '#fff', WebkitTextStroke: '8px #000', paintOrder: 'stroke fill'}}>{(pct * f).toFixed(1).replace('.', ',')}%</div>
    </div>);
  return (
    <div style={{position: 'absolute', left: 80, right: 150, top: 300, transform: `scale(${k})`, opacity: k, background: 'rgba(13,13,13,.82)', border: '8px solid #FFC107', borderRadius: 44, padding: '26px 34px 34px', boxShadow: '0 12px 0 #000'}}>
      <div style={{fontFamily: 'Montserrat', fontWeight: 900, fontSize: 40, color: '#FFC107', letterSpacing: 2, textAlign: 'center'}}>RESULTADO DA VOTAÇÃO</div>
      {bar('A', 'ENTRAR', 66.7, true)}{bar('B', 'PROCURAR ABRIGO', 33.3, false)}
    </div>
  );
};
export const TitleCard: React.FC<{t: number; text: string; dur: number}> = ({t, text, dur}) => {
  if (t > dur) return null; const k = easeBack(clamp(t / 0.3)) * clamp((dur - t) / 0.25);
  return <div style={{position: 'absolute', left: 0, right: 0, top: 760, textAlign: 'center', fontFamily: 'Montserrat', fontWeight: 900, fontStyle: 'italic', fontSize: 82, color: '#fff', WebkitTextStroke: '14px #000', paintOrder: 'stroke fill', textShadow: '0 8px 0 #000', transform: `scale(${k})`, opacity: k, letterSpacing: 2}}>{text}</div>;
};
