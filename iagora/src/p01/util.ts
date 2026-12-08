import {V3} from '../lib/camera';
export const walkLegs = (t: number, rate = 1.7) => { const ph = t * Math.PI * 2 * rate; const s = Math.sin(ph); return {lhip: -3 + 8 * s, rhip: 3 + 8 * s, lknee: 50 * Math.max(0, s), rknee: 50 * Math.max(0, -s), y: -Math.abs(Math.cos(ph)) * 5 + 3}; };
export const SCENE_TIME = (start: number, t: number) => start + t;
export type {V3};
