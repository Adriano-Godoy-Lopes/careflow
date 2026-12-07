import * as THREE from 'three';
import {W, H} from './audio';
import {lerp, easeInOut} from './anim';
export type V3 = [number, number, number];
export type Cam = {pos: V3; target: V3; fov: number; roll?: number};
const cam = new THREE.PerspectiveCamera(35, W / H, 0.05, 100);
const v = new THREE.Vector3();
export function setupCam(c: Cam) {
  cam.fov = c.fov; cam.position.set(...c.pos); cam.up.set(0, 1, 0); cam.lookAt(...c.target);
  if (c.roll) cam.rotateZ(c.roll);
  cam.updateProjectionMatrix(); cam.updateMatrixWorld(true); return cam;
}
/** projeta ponto do mundo em pixels e devolve px por unidade de mundo naquele plano */
export function project(c: Cam, p: V3) {
  const k = setupCam(c); v.set(...p); v.project(k);
  const x = (v.x * 0.5 + 0.5) * W, y = (-v.y * 0.5 + 0.5) * H;
  const fwd = new THREE.Vector3(); k.getWorldDirection(fwd);
  const d = new THREE.Vector3(p[0] - c.pos[0], p[1] - c.pos[1], p[2] - c.pos[2]).dot(fwd);
  const f = (H / 2) / Math.tan(THREE.MathUtils.degToRad(c.fov / 2));
  return {x, y, s: f / d, d};
}
/** pixel -> ponto do mundo no plano z = planeZ */
export function unproject(c: Cam, px: number, py: number, planeZ: number): V3 {
  const k = setupCam(c);
  const n = new THREE.Vector3((px / W) * 2 - 1, -((py / H) * 2 - 1), 0.5).unproject(k);
  const dir = n.sub(k.position).normalize(); const t = (planeZ - k.position.z) / dir.z;
  return [k.position.x + dir.x * t, k.position.y + dir.y * t, planeZ];
}
export function mixCam(a: Cam, b: Cam, t: number): Cam {
  const e = easeInOut(t);
  return {pos: a.pos.map((x, i) => lerp(x, b.pos[i], e)) as V3, target: a.target.map((x, i) => lerp(x, b.target[i], e)) as V3, fov: lerp(a.fov, b.fov, e), roll: lerp(a.roll ?? 0, b.roll ?? 0, e)};
}
/** camera por keyframes de tempo local */
export function camKF(t: number, keys: [number, Cam][]): Cam {
  if (t <= keys[0][0]) return keys[0][1];
  for (let i = 0; i < keys.length - 1; i++) { if (t <= keys[i + 1][0]) return mixCam(keys[i][1], keys[i + 1][1], (t - keys[i][0]) / (keys[i + 1][0] - keys[i][0])); }
  return keys[keys.length - 1][1];
}
