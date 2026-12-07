import {Cam, V3, project} from '../lib/camera';
import {G, Pose, Pt, solve} from './pose';
import {K} from './IAgo';

/** pixel de tela -> espaco do quadril (inverso de placement.toScreen) */
export function screenToHip(cam: Cam, at: V3, pose: Pose, px: number, py: number, scaleMul = 1): Pt {
  const pr = project(cam, at); const S = pr.s * K * scaleMul; const g = solve(pose).ground;
  const r = (-pose.rot * Math.PI) / 180, c = Math.cos(r), s = Math.sin(r);
  const dx = (px - pr.x) / (S * pose.sx), dy = (py - pr.y) / (S * pose.sy);
  const rx = dx * c - dy * s, ry = dx * s + dy * c;
  const x = (rx - pose.x) * pose.facing, y = ry - (pose.y - pose.lift) + g;
  return [x, y];
}
/** IK de 2 ossos. alvo = punho em espaco do quadril. elbow: +1 cotovelo para fora/baixo, -1 para dentro/cima */
export function ik(side: 'L' | 'R', target: Pt, lean: number, elbow = 1): {A: number; B: number} {
  const sx = side === 'L' ? -G.SH : G.SH; const r = (lean * Math.PI) / 180;
  const sh: Pt = [sx * Math.cos(r) - G.SHY * Math.sin(r), sx * Math.sin(r) + G.SHY * Math.cos(r)];
  const dx = target[0] - sh[0], dy = target[1] - sh[1]; let d = Math.hypot(dx, dy); d = Math.min(d, G.UA + G.FA - 0.5); d = Math.max(d, Math.abs(G.UA - G.FA) + 1);
  const a = (Math.atan2(dx, dy) * 180) / Math.PI; // 0 = para baixo
  const alpha = (Math.acos((G.UA * G.UA + d * d - G.FA * G.FA) / (2 * G.UA * d)) * 180) / Math.PI;
  const out = (side === 'L' ? -1 : 1) * elbow;
  const a1 = a + out * alpha;
  const el: Pt = [sh[0] + G.UA * Math.sin((a1 * Math.PI) / 180), sh[1] + G.UA * Math.cos((a1 * Math.PI) / 180)];
  const tx = sh[0] + Math.sin((a * Math.PI) / 180) * d, ty = sh[1] + Math.cos((a * Math.PI) / 180) * d;
  const a2 = (Math.atan2(tx - el[0], ty - el[1]) * 180) / Math.PI;
  return {A: a1 - lean, B: a2 - a1};
}
/** posiciona as maos do pose em alvos de tela (px). Retorna pose novo. */
export function armsTo(pose: Pose, cam: Cam, at: V3, L?: Pt | null, R?: Pt | null, o: {elbowL?: number; elbowR?: number; scaleMul?: number} = {}): Pose {
  const p = {...pose};
  if (L) { const t = screenToHip(cam, at, p, L[0], L[1], o.scaleMul ?? 1); const r = ik('L', t, p.lean, o.elbowL ?? 1); p.lA = r.A; p.lB = r.B; }
  if (R) { const t = screenToHip(cam, at, p, R[0], R[1], o.scaleMul ?? 1); const r = ik('R', t, p.lean, o.elbowR ?? 1); p.rA = r.A; p.rB = r.B; }
  return p;
}
