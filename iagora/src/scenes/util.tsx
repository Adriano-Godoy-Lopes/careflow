import React from 'react';
import {Cam, V3, project} from '../lib/camera';
import {IAgo, Palette} from '../iago/IAgo';
import {Pose} from '../iago/pose';
import {IAGO_AT} from '../world';
import {cue, scene} from '../lib/audio';

export const sp = (cam: Cam, p: V3): [number, number] => { const q = project(cam, p); return [q.x, q.y]; };
export const off = (p: [number, number], dx: number, dy: number): [number, number] => [p[0] + dx, p[1] + dy];
/** tempo local (s) de um cue "s3.macro" */
export const lc = (name: string) => cue(name) - scene(name.split('.')[0]).start;
export const TopHands: React.FC<{cam: Cam; pose: Pose; t: number; at?: V3; pal?: Palette; style?: React.CSSProperties; on?: boolean}> = ({cam, pose, t, at = IAGO_AT, pal, style, on = true}) =>
  on ? <div style={{position: 'absolute', inset: 0, ...style}}><IAgo cam={cam} at={at} pose={pose} t={t} only="hands" shadow={false} pal={pal} /></div> : null;
export const shake = (t: number, t0: number, amp = 0.03, decay = 7) => (t > t0 ? Math.exp(-(t - t0) * decay) * amp : 0);
export const withShake = (cam: Cam, t: number, t0: number, amp = 0.03): Cam => { const s = shake(t, t0, amp); return s ? {...cam, pos: [cam.pos[0] + Math.sin(t * 71) * s, cam.pos[1] + Math.cos(t * 83) * s, cam.pos[2]]} : cam; };
