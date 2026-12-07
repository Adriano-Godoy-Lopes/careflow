import data from '../data/audio.json';
export const FPS = 30;
export const W = 1080;
export const H = 1920;
export type Word = [string, number, number];
export const A = data as unknown as {
  total: number; scenes: {id: string; start: number; dur: number; anchors: [number, number][]}[]; cues: Record<string, number>; cuesLocal: Record<string, number>;
  lines: Record<string, {who: 'iago' | 'narr'; text: string; start: number; dur: number; env: number[]; words: Word[]}>;
  captions: {start: number; end: number; words: Word[]}[];
};
export const TOTAL_FRAMES = Math.round(A.total * FPS);
export const scene = (id: string) => A.scenes.find((s) => s.id === id)!;
/** tempo absoluto (s) de um cue "s1.splash" */
export const cue = (name: string) => A.cues[name];
/** tempo local NOVO -> tempo local ORIGINAL da animacao (linear por partes, ver ANCHORS em build_audio.py) */
export function warp(id: string, tn: number): number {
  const a = scene(id).anchors;
  for (let i = 0; i < a.length - 1; i++) { const [n0, o0] = a[i], [n1, o1] = a[i + 1]; if (tn <= n1 || i === a.length - 2) return o0 + (tn - n0) / (n1 - n0) * (o1 - o0); }
  return tn;
}
/** inverso: tempo original -> novo */
export function unwarp(id: string, to: number): number {
  const a = scene(id).anchors;
  for (let i = 0; i < a.length - 1; i++) { const [n0, o0] = a[i], [n1, o1] = a[i + 1]; if (to <= o1 || i === a.length - 2) return n0 + (to - o0) / (o1 - o0) * (n1 - n0); }
  return to;
}
/** tempo absoluto do video para um instante t (original) da cena */
export const absT = (id: string, to: number) => scene(id).start + unwarp(id, to);
/** abertura de boca (0..1.2) para uma fala em um tempo absoluto (s) */
export function mouth(lineId: string, tAbs: number): number {
  const l = A.lines[lineId]; if (!l) return 0; const f = (tAbs - l.start) * FPS;
  if (f < 0 || f > l.env.length - 1) return 0;
  const i = Math.floor(f), fr = f - i; return l.env[i] * (1 - fr) + (l.env[i + 1] ?? 0) * fr;
}
export const speaking = (lineId: string, tAbs: number) => { const l = A.lines[lineId]; return tAbs >= l.start && tAbs <= l.start + l.dur; };
export const mouthAny = (ids: string[], t: number) => Math.max(0, ...ids.map((i) => mouth(i, t)));
