import data from '../data/ep2_audio.json';
export const FPS = 30;
export type Word = [string, number, number];
export const E = data as unknown as {
  total: number; scenes: {id: string; start: number; dur: number}[]; cues: Record<string, number>;
  lines: Record<string, {who: 'iago' | 'narrador' | 'misterio'; text: string; start: number; dur: number; speech: [number, number]; env: number[]; words: Word[]; hl: string[]}>;
  captions: {start: number; end: number; words: Word[]}[];
};
export const E_FRAMES = Math.round(E.total * FPS);
export const escene = (id: string) => E.scenes.find((s) => s.id === id)!;
export function emouth(lineId: string, tAbs: number): number {
  const l = E.lines[lineId]; if (!l) return 0; const f = (tAbs - l.start) * FPS;
  if (f < 0 || f > l.env.length - 1) return 0;
  const i = Math.floor(f), fr = f - i; return l.env[i] * (1 - fr) + (l.env[i + 1] ?? 0) * fr;
}
export const iagoMouth = (tAbs: number) => Math.max(0, ...Object.keys(E.lines).filter((k) => E.lines[k].who === 'iago').map((k) => emouth(k, tAbs)));
export const C = E.cues;
/** pulso (0..1) em torno de um instante: usado para tremores/impactos */
export const pulse = (tAbs: number, at: number, w = 0.12) => Math.max(0, 1 - Math.abs(tAbs - at) / w);
export const shake = (tAbs: number, ats: number[], amp = 14) => ats.reduce((s, a) => s + pulse(tAbs, a + 0.05, 0.16), 0) * amp;
