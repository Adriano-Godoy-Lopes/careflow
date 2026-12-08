import React from 'react';
import {clamp, easeBack, easeOut} from '../lib/anim';

/** Celular em detalhe (HTML/CSS 3D): tela de bloqueio sem mensagens e discador/chamadas sem resposta */
const Shell: React.FC<{children: React.ReactNode; tilt?: number; scale?: number; x?: number; y?: number; rotY?: number}> = ({children, tilt = 4, scale = 1, x = 0, y = 0, rotY = -10}) => (
  <div style={{position: 'absolute', left: 0, right: 0, top: 0, bottom: 0, perspective: 1800, pointerEvents: 'none'}}>
    <div style={{position: 'absolute', left: 540 - 330 + x + 150, top: 200 + y, width: 660, height: 1330, transform: `scale(${scale}) rotateY(${rotY}deg) rotateX(${tilt}deg) rotateZ(2deg)`, transformOrigin: '50% 50%', borderRadius: 96, background: '#0d0d0d', border: '12px solid #2a2a2e', boxShadow: '0 40px 90px rgba(0,0,0,.65), inset 0 0 0 4px #4a4a50, 0 0 70px rgba(255,193,7,.18)', overflow: 'hidden'}}>
      <div style={{position: 'absolute', left: '50%', top: 22, width: 150, height: 40, marginLeft: -75, borderRadius: 24, background: '#000', zIndex: 5}} />
      {children}
      <div style={{position: 'absolute', inset: 0, background: 'linear-gradient(115deg, rgba(255,255,255,.12) 0%, rgba(255,255,255,0) 32%)', pointerEvents: 'none'}} />
    </div>
  </div>
);
const Status: React.FC = () => (
  <div style={{position: 'absolute', top: 20, left: 40, right: 40, display: 'flex', justifyContent: 'space-between', fontFamily: 'Montserrat', fontWeight: 800, fontSize: 28, color: '#fff'}}>
    <span>07:00</span><span>▮▮▮▮ 100%</span>
  </div>
);
export const LockScreen: React.FC<{t: number; scale?: number}> = ({t, scale = 1}) => {
  const k = easeOut(clamp(t / 0.35));
  return (
    <Shell scale={scale * (0.94 + 0.06 * k)}>
      <div style={{position: 'absolute', inset: 0, background: 'radial-gradient(circle at 50% 30%, #3a3128 0%, #14110e 70%)'}} />
      <Status />
      <div style={{position: 'absolute', top: 150, left: 0, right: 0, textAlign: 'center', fontFamily: 'Montserrat', color: '#fff'}}>
        <div style={{fontSize: 34, fontWeight: 700, opacity: 0.8}}>segunda-feira</div>
        <div style={{fontSize: 190, fontWeight: 900, lineHeight: 1, textShadow: '0 0 40px rgba(255,193,7,.35)'}}>07:00</div>
      </div>
      <div style={{position: 'absolute', top: 640, left: 36, right: 36, borderRadius: 32, border: '3px dashed rgba(255,255,255,.28)', padding: '40px 28px', textAlign: 'center', fontFamily: 'Montserrat', color: 'rgba(255,255,255,.7)', fontWeight: 800, fontSize: 40, opacity: clamp((t - 0.25) / 0.3)}}>
        Nenhuma notificação
        <div style={{fontSize: 28, fontWeight: 600, marginTop: 14, color: 'rgba(255,255,255,.45)'}}>0 mensagens · 0 chamadas perdidas</div>
      </div>
      <div style={{position: 'absolute', bottom: 70, left: 0, right: 0, display: 'flex', justifyContent: 'center', gap: 40}}>
        {['#FFC107', '#fff'].map((c, i) => <div key={i} style={{width: 90, height: 90, borderRadius: 45, background: 'rgba(255,255,255,.12)', border: `3px solid ${c}55`}} />)}
      </div>
    </Shell>
  );
};
const CONTACTS: [string, string][] = [['Mãe', '#FFC107'], ['Pai', '#fff'], ['Lucas', '#FFC107'], ['Ana', '#fff']];
/** chamadas em sequencia: cada contato toca e nao atende (t em s locais; cada chamada dura `dur`) */
export const CallScreen: React.FC<{t: number; scale?: number}> = ({t, scale = 1}) => {
  const dur = 0.95; const i = Math.min(CONTACTS.length - 1, Math.floor(t / dur)); const u = t - i * dur; const failed = u > 0.62;
  const [name, col] = CONTACTS[i];
  return (
    <Shell scale={scale} rotY={-6} tilt={2}>
      <div style={{position: 'absolute', inset: 0, background: 'linear-gradient(180deg,#1c1d22,#0b0b0e)'}} />
      <Status />
      <div style={{position: 'absolute', top: 170, left: 0, right: 0, textAlign: 'center', fontFamily: 'Montserrat', color: '#fff'}}>
        <div style={{width: 210, height: 210, margin: '0 auto 30px', borderRadius: 105, background: col, color: '#0d0d0d', fontSize: 110, fontWeight: 900, lineHeight: '210px', boxShadow: failed ? 'none' : `0 0 0 ${10 + (u * 40) % 40}px ${col}33`}}>{name[0]}</div>
        <div style={{fontSize: 74, fontWeight: 900}}>{name}</div>
        <div style={{fontSize: 38, fontWeight: 700, marginTop: 18, color: failed ? '#ff6b5e' : 'rgba(255,255,255,.65)'}}>{failed ? 'Sem resposta' : 'Chamando' + '.'.repeat(1 + Math.floor(u * 4) % 3)}</div>
      </div>
      <div style={{position: 'absolute', top: 760, left: 50, right: 50}}>
        {CONTACTS.map(([n, c], j) => <div key={n} style={{display: 'flex', alignItems: 'center', gap: 22, padding: '18px 24px', marginBottom: 14, borderRadius: 26, background: j === i ? 'rgba(255,193,7,.18)' : 'rgba(255,255,255,.06)', border: j === i ? '3px solid #FFC10788' : '3px solid transparent', fontFamily: 'Montserrat', color: '#fff', fontWeight: 800, fontSize: 36, opacity: j > i ? 0.45 : 1}}>
          <div style={{width: 64, height: 64, borderRadius: 32, background: c, color: '#0d0d0d', textAlign: 'center', lineHeight: '64px', fontWeight: 900}}>{n[0]}</div>{n}<span style={{marginLeft: 'auto', fontSize: 28, color: j < i || (j === i && failed) ? '#ff6b5e' : 'rgba(255,255,255,.4)'}}>{j < i || (j === i && failed) ? 'não atendeu' : j === i ? '…' : ''}</span></div>)}
      </div>
      <div style={{position: 'absolute', bottom: 70, left: 0, right: 0, display: 'flex', justifyContent: 'center'}}><div style={{width: 120, height: 120, borderRadius: 60, background: '#ff3b30', textAlign: 'center', lineHeight: '120px', fontSize: 56, color: '#fff'}}>✕</div></div>
    </Shell>
  );
};
