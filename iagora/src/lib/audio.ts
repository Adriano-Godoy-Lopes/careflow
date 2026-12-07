import data from '../data/audio.json';
export const FPS = 30;
export const W = 1080;
export const H = 1920;
export type Word = [string, number, number];
export const A = data as unknown as {
  total: number; scenes: {id: string; start: number; dur: number}[]; cues: Record<string, number>;
  lines: Record<string, {who: 'iago' | 'narr'; text: string; start: number; dur: number; env: number[]; words: Word[]}>;
  captions: {start: number; end: number; words: Word[]}[];
};
export const TOTAL_FRAMES = Math.round(A.total * FPS);
export const scene = (id: string) => A.scenes.find((s) => s.id === id)!;
/** tempo absoluto (s) de um cue "s1.splash" */
export const cue = (name: string) => A.cues[name];
/** abertura de boca (0..1.2) para uma fala em um tempo absoluto (s) */
export function mouth(lineId: string, tAbs: number): number {
  const l = A.lines[lineId]; const f = (tAbs - l.start) * FPS;
  if (f < 0 || f > l.env.length - 1) return 0;
  const i = Math.floor(f), fr = f - i; return l.env[i] * (1 - fr) + (l.env[i + 1] ?? 0) * fr;
}
export const speaking = (lineId: string, tAbs: number) => { const l = A.lines[lineId]; return tAbs >= l.start && tAbs <= l.start + l.dur; };
export const mouthAny = (ids: string[], t: number) => Math.max(0, ...ids.map((i) => mouth(i, t)));
