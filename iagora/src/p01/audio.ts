import data from '../data/p01_audio.json';
export const FPS = 30;
export type Word = [string, number, number];
export const P = data as unknown as {
  total: number; L: number; scenes: {id: string; start: number; dur: number}[]; cues: Record<string, number>;
  lines: Record<string, {who: 'iago' | 'narr'; text: string; start: number; dur: number; env: number[]; words: Word[]}>;
  captions: {start: number; end: number; words: Word[]}[];
};
export const P_FRAMES = Math.round(P.total * FPS);
export const pscene = (id: string) => P.scenes.find((s) => s.id === id)!;
/** abertura de boca (0..1.2) para uma fala em tempo absoluto (s) */
export function pmouth(lineId: string, tAbs: number): number {
  const l = P.lines[lineId]; if (!l) return 0; const f = (tAbs - l.start) * FPS;
  if (f < 0 || f > l.env.length - 1) return 0;
  const i = Math.floor(f), fr = f - i; return l.env[i] * (1 - fr) + (l.env[i + 1] ?? 0) * fr;
}
/** IAgo fala em algum instante? (maximo entre todas as falas do IAgo) */
export const iagoMouth = (tAbs: number) => Math.max(0, ...Object.keys(P.lines).filter((k) => P.lines[k].who === 'iago').map((k) => pmouth(k, tAbs)));
export const iagoSpeaking = (tAbs: number) => Object.values(P.lines).some((l) => l.who === 'iago' && tAbs >= l.start && tAbs <= l.start + l.dur);
