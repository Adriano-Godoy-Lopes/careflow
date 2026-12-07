// Utilitarios de animacao deterministicos (sempre funcao do frame).
export const clamp = (x: number, a = 0, b = 1) => Math.min(b, Math.max(a, x));
export const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
export const easeInOut = (t: number) => (t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2);
export const easeOut = (t: number) => 1 - Math.pow(1 - t, 3);
export const easeIn = (t: number) => t * t * t;
export const easeBack = (t: number) => { const c1 = 1.70158, c3 = c1 + 1; return 1 + c3 * Math.pow(t - 1, 3) + c1 * Math.pow(t - 1, 2); };
export const easeElastic = (t: number) => (t === 0 || t === 1 ? t : Math.pow(2, -9 * t) * Math.sin((t * 10 - 0.75) * ((2 * Math.PI) / 3)) + 1);
export const linear = (t: number) => t;
export type Ease = (t: number) => number;

/** Interpolacao por keyframes [t, valor] com easing por segmento. */
export function kf(t: number, keys: [number, number][], ease: Ease = easeInOut): number {
  if (t <= keys[0][0]) return keys[0][1];
  const last = keys[keys.length - 1];
  if (t >= last[0]) return last[1];
  for (let i = 0; i < keys.length - 1; i++) {
    const [t0, v0] = keys[i], [t1, v1] = keys[i + 1];
    if (t >= t0 && t <= t1) return lerp(v0, v1, ease((t - t0) / (t1 - t0 || 1)));
  }
  return last[1];
}
/** progresso 0..1 entre a e b (segundos) */
export const prog = (t: number, a: number, b: number, ease: Ease = linear) => ease(clamp((t - a) / (b - a)));
export function rng(seed: number) {
  let s = seed >>> 0;
  return () => { s = (s + 0x6d2b79f5) >>> 0; let t = s; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
}
/** oscilacao amortecida */
export const damped = (t: number, freq: number, decay: number) => Math.exp(-decay * t) * Math.cos(freq * t * Math.PI * 2);
export const deg = (d: number) => (d * Math.PI) / 180;
