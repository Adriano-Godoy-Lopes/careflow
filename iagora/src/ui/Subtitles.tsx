import React from 'react';
import {A} from '../lib/audio';
import {clamp, easeBack} from '../lib/anim';

const KEY = new Set(['arroz', 'desligue', 'carregador', 'calor', 'secador', 'forno', 'assistência', 'técnica', 'partículas', 'capinha', 'risoto', 'celular!', 'conector', 'ventilado', 'duvido.', 'nunca', 'mais!', 'submerso', 'dentro', 'por', 'fora', 'macio']);
const norm = (w: string) => w.toLowerCase().replace(/[,]/g, '');
export const Subtitles: React.FC<{ta: number}> = ({ta}) => {
  const c = A.captions.find((x) => ta >= x.start - 0.05 && ta <= x.end + 0.28);
  if (!c || c.start >= A.lines.tagline.start - 0.1) return null;
  const k = easeBack(clamp((ta - c.start + 0.05) / 0.18));
  return (
    <div style={{position: 'absolute', left: 60, right: 60, top: 1330, display: 'flex', justifyContent: 'center', transform: `scale(${0.88 + 0.12 * k})`, opacity: clamp((ta - c.start + 0.05) / 0.08)}}>
      <div style={{fontFamily: 'Montserrat', fontWeight: 900, fontSize: 74, lineHeight: 1.12, textAlign: 'center', letterSpacing: -1, WebkitTextStroke: '14px #000', paintOrder: 'stroke fill', textShadow: '0 8px 0 #000', maxWidth: 960}}>
        {c.words.map((w, i) => { const active = ta >= w[1] && ta <= w[2] + 0.06; const key = KEY.has(norm(w[0])); return <span key={i} style={{color: active || key ? '#FFC107' : '#fff', display: 'inline-block', marginRight: 36, transform: active ? 'scale(1.1)' : 'none'}}>{w[0]}</span>; })}
      </div>
    </div>
  );
};
export const SpeakerChip: React.FC<{ta: number}> = ({ta}) => {
  const id = Object.keys(A.lines).find((k) => ta >= A.lines[k].start && ta <= A.lines[k].start + A.lines[k].dur);
  if (!id) return null; const l = A.lines[id]; const f = Math.floor((ta - l.start) * 30); const e = l.env[Math.min(l.env.length - 1, Math.max(0, f))] ?? 0;
  const narr = l.who === 'narr';
  return (
    <div style={{position: 'absolute', left: 54, top: 96, display: 'flex', alignItems: 'center', gap: 14, background: '#0d0d0dd9', border: `5px solid ${narr ? '#fff' : '#FFC107'}`, borderRadius: 40, padding: '12px 26px 12px 20px'}}>
      <div style={{display: 'flex', alignItems: 'flex-end', gap: 5, height: 40}}>{[0.6, 1, 0.75, 0.9, 0.5].map((m, i) => <div key={i} style={{width: 7, borderRadius: 4, background: narr ? '#fff' : '#FFC107', height: 8 + 32 * clamp(e * m * (0.7 + 0.5 * Math.abs(Math.sin(f * 0.7 + i * 1.7))))}} />)}</div>
      <div style={{fontFamily: 'Montserrat', fontWeight: 900, fontStyle: 'italic', fontSize: 34, color: narr ? '#fff' : '#FFC107', letterSpacing: 1}}>{narr ? 'NARRADOR' : 'IAgo'}</div>
    </div>
  );
};
