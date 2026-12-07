import {easeInOut, Ease, kf} from '../lib/anim';

export type Hand = 'open' | 'fist' | 'point' | 'thumb' | 'flat' | 'grip' | 'wave';
export type Pose = {
  // raiz (unidades de design; pes no chao)
  x: number; y: number; rot: number; sx: number; sy: number; lift: number; facing: number;
  lean: number; hTilt: number; yaw: number; pitch: number;
  // bracos (angulo absoluto a partir de "para baixo", + = para a direita da tela) e dobra do cotovelo
  lA: number; lB: number; rA: number; rB: number;
  lhip: number; lknee: number; rhip: number; rknee: number;
  // rosto
  browY: number; browA: number; browAsym: number; eye: number; eyeW: number; ex: number; ey: number;
  mOpen: number; mW: number; smile: number; mTilt: number; teeth: number;
  blush: number; sweat: number; anger: number; qmark: number; sparks: number; puff: number;
  lHand: Hand; rHand: Hand;
};
const NUM_FACE = ['browY', 'browA', 'browAsym', 'eye', 'eyeW', 'ex', 'ey', 'mOpen', 'mW', 'smile', 'mTilt', 'teeth'] as const;
export const REST: Pose = {
  x: 0, y: 0, rot: 0, sx: 1, sy: 1, lift: 0, facing: 1, lean: 0, hTilt: 0, yaw: 0, pitch: 0,
  lA: -9, lB: 6, rA: 9, rB: -6, lhip: -3, lknee: 0, rhip: 3, rknee: 0,
  browY: 0, browA: 0, browAsym: 0, eye: 1, eyeW: 0, ex: 0, ey: 0, mOpen: 0.05, mW: 22, smile: 0.3, mTilt: 0, teeth: 0,
  blush: 0, sweat: 0, anger: 0, qmark: 0, sparks: 0, puff: 0, lHand: 'open', rHand: 'open',
};
export type Expr = 'neutral' | 'happy' | 'excited' | 'surprised' | 'worried' | 'thinking' | 'confused' | 'scared' | 'angry' | 'relieved' | 'sad' | 'embarrassed' | 'smug';
export const EXPR: Record<Expr, Partial<Pose>> = {
  neutral: {},
  happy: {browY: -4, browA: 0.1, eye: 0.85, mOpen: 0.55, mW: 34, smile: 1, teeth: 1},
  excited: {browY: -10, browA: 0.15, eye: 1.1, mOpen: 0.95, mW: 38, smile: 1, teeth: 1},
  surprised: {browY: -17, browA: 0.2, eye: 1.2, eyeW: 0.2, mOpen: 0.85, mW: 15, smile: 0, teeth: 0},
  worried: {browY: -4, browA: 1, eye: 1, mOpen: 0.18, mW: 24, smile: -0.7, teeth: 0},
  thinking: {browY: -2, browAsym: 1, eye: 0.9, ex: -5, ey: -6, mOpen: 0.05, mW: 14, smile: -0.1, mTilt: 6},
  confused: {browY: -5, browAsym: 1.2, browA: 0.5, eye: 1, ex: 3, mOpen: 0.1, mW: 24, smile: -0.2, mTilt: 8},
  scared: {browY: -14, browA: 1, eye: 1.2, eyeW: 1, mOpen: 0.9, mW: 30, smile: -0.4, teeth: 1},
  angry: {browY: 4, browA: -1, eye: 0.8, mOpen: 0.4, mW: 32, smile: -0.8, teeth: 1},
  relieved: {browY: -3, browA: 0.4, eye: 0.12, mOpen: 0.3, mW: 26, smile: 0.8, teeth: 0},
  sad: {browY: -2, browA: 0.9, eye: 0.8, ex: 0, ey: 4, mOpen: 0.1, mW: 22, smile: -0.9},
  embarrassed: {browY: -3, browA: 0.8, eye: 0.95, ex: -8, mOpen: 0.3, mW: 34, smile: 0.1, teeth: 1, blush: 1},
  smug: {browY: -2, browA: -0.3, eye: 0.7, mOpen: 0.1, mW: 28, smile: 0.7},
};
export type PoseKey = [number, Partial<Pose> & {expr?: Expr}, Ease?];
const NUMS = Object.keys(REST).filter((k) => typeof (REST as any)[k] === 'number') as (keyof Pose)[];

/** Interpola keyframes de pose (tempo local em s). Parametros nao definidos num key herdam dos vizinhos. */
export function poseAt(t: number, keys: PoseKey[]): Pose {
  const ex = keys.map(([tt, p, e]) => ({t: tt, p: {...(p.expr ? EXPR[p.expr] : {}), ...p} as Partial<Pose>, e: e ?? easeInOut}));
  const out: any = {...REST};
  for (const n of NUMS) {
    let pts = ex.filter((k) => (k.p as any)[n] !== undefined);
    if (!pts.length) continue;
    if (pts[0].t > ex[0].t) pts = [{t: ex[0].t, p: {[n]: (REST as any)[n]} as Partial<Pose>, e: easeInOut}, ...pts];
    // easing do segmento que TERMINA no key
    if (t <= pts[0].t) { out[n] = (pts[0].p as any)[n]; continue; }
    let v = (pts[pts.length - 1].p as any)[n];
    for (let i = 0; i < pts.length - 1; i++) {
      if (t >= pts[i].t && t <= pts[i + 1].t) {
        const u = (t - pts[i].t) / (pts[i + 1].t - pts[i].t || 1);
        const a = (pts[i].p as any)[n], b = (pts[i + 1].p as any)[n];
        v = a + (b - a) * pts[i + 1].e(Math.min(1, Math.max(0, u))); break;
      }
    }
    out[n] = v;
  }
  for (const h of ['lHand', 'rHand'] as const) {
    const pts = ex.filter((k) => (k.p as any)[h] !== undefined && k.t <= t);
    if (pts.length) out[h] = (pts[pts.length - 1].p as any)[h];
  }
  return out as Pose;
}

// ------------ geometria do rig ------------
export const G = {SH: 70, SHY: -128, UA: 78, FA: 68, HIPX: 32, HIPY: 14, TH: 78, SHN: 76, SOLE: 24, NECKY: -150, HEADY: -98};
const dir = (a: number): [number, number] => [Math.sin((a * Math.PI) / 180), Math.cos((a * Math.PI) / 180)];
const rot = (p: [number, number], a: number): [number, number] => { const r = (a * Math.PI) / 180, c = Math.cos(r), s = Math.sin(r); return [p[0] * c - p[1] * s, p[0] * s + p[1] * c]; };
const add = (a: [number, number], b: [number, number], k = 1): [number, number] => [a[0] + b[0] * k, a[1] + b[1] * k];
export type Pt = [number, number];
export function solve(p: Pose) {
  const shL = rot([-G.SH, G.SHY], p.lean), shR = rot([G.SH, G.SHY], p.lean);
  const neck = rot([0, G.NECKY], p.lean);
  const arm = (sh: Pt, a: number, b: number) => {
    const a1 = a + p.lean, a2 = a1 + b; const el = add(sh, dir(a1), G.UA); const wr = add(el, dir(a2), G.FA); return {sh, el, wr, ang: a2, hand: add(wr, dir(a2), 17)};
  };
  const leg = (hx: number, a: number, k: number) => {
    const hip: Pt = [hx, G.HIPY]; const kn = add(hip, dir(a), G.TH); const a2 = a + k; const an = add(kn, dir(a2), G.SHN); return {hip, kn, an, ang: a2, bottom: an[1] + G.SOLE};
  };
  const L = arm(shL, p.lA, p.lB), R = arm(shR, p.rA, p.rB);
  const LL = leg(-G.HIPX, p.lhip, p.lknee), RL = leg(G.HIPX, p.rhip, p.rknee);
  const ground = Math.max(LL.bottom, RL.bottom);
  return {L, R, LL, RL, neck, ground};
}
export type Solved = ReturnType<typeof solve>;
export {kf};
