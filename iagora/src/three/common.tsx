import React, {useMemo} from 'react';
import {AbsoluteFill, delayRender, continueRender, staticFile} from 'remotion';
import {ThreeCanvas} from '@remotion/three';
import {useThree} from '@react-three/fiber';
import * as THREE from 'three';
import {W, H} from '../lib/audio';
import {Cam, setupCam} from '../lib/camera';
import {rng} from '../lib/anim';

export const BRAND = {y: '#FFC107', black: '#0D0D0D', white: '#FFFFFF', g: '#2E2E2E'};

/** carrega a fonte Montserrat antes de qualquer frame */
let fontsStarted = false;
export const FontGate: React.FC<{children: React.ReactNode}> = ({children}) => {
  const [ok, setOk] = React.useState(false);
  React.useEffect(() => {
    const h = delayRender('fonts');
    Promise.all([['800', 'normal'], ['900', 'normal'], ['800', 'italic'], ['900', 'italic']].map(([w, st]) => new FontFace('Montserrat', `url(${staticFile(`fonts/montserrat-latin-${w}-${st}.woff2`)})`, {weight: w, style: st}).load().then((f) => document.fonts.add(f)))).then(() => { setOk(true); continueRender(h); }).catch(() => { setOk(true); continueRender(h); });
  }, []);
  return ok ? <>{children}</> : null;
};
export const useFonts = () => {
  React.useMemo(() => {
    if (fontsStarted || typeof document === 'undefined') return; fontsStarted = true;
    const h = delayRender('fonts');
    Promise.all([['800', 'normal'], ['900', 'normal'], ['800', 'italic'], ['900', 'italic']].map(([w, s]) => new FontFace('Montserrat', `url(${staticFile(`fonts/montserrat-latin-${w}-${s}.woff2`)})`, {weight: w, style: s}).load().then((f) => document.fonts.add(f))))
      .then(() => continueRender(h)).catch(() => continueRender(h));
  }, []);
};

const CamSync: React.FC<{cam: Cam}> = ({cam}) => {
  const camera = useThree((s) => s.camera) as THREE.PerspectiveCamera;
  const k = setupCam(cam);
  camera.position.copy(k.position); camera.quaternion.copy(k.quaternion); camera.fov = cam.fov; camera.aspect = W / H; camera.near = 0.05; camera.far = 60;
  camera.updateProjectionMatrix(); camera.updateMatrixWorld(true);
  return null;
};

export const Lights: React.FC<{key1?: number; rim?: string; amb?: number; warm?: boolean}> = ({key1 = 2.1, rim = '#FFC107', amb = 0.9, warm = true}) => (
  <>
    <ambientLight intensity={amb} color={warm ? '#fff4e6' : '#ffffff'} />
    <hemisphereLight args={['#ffffff', '#3a3a44', 0.55]} />
    <directionalLight position={[-2, 3.2, 3.5]} intensity={key1} color="#fff7ea" />
    <directionalLight position={[2.2, 2, -2]} intensity={1.4} color={rim} />
    <pointLight position={[0.8, 1.6, 1.4]} intensity={1.2} distance={5} color="#ffe9b0" />
  </>
);

type StageProps = {cam: Cam; back?: React.ReactNode; front?: React.ReactNode; chars?: React.ReactNode; tops?: React.ReactNode; overlay?: React.ReactNode; bg?: string; lights?: React.ReactNode};
const canvasProps = {width: W, height: H, style: {position: 'absolute' as const, left: 0, top: 0}, gl: {antialias: true, toneMapping: THREE.NoToneMapping, preserveDrawingBuffer: true}};
export const Stage: React.FC<StageProps> = ({cam, back, front, chars, tops, overlay, bg = '#0d0d0d', lights}) => {
  useFonts();
  return (
    <AbsoluteFill style={{background: bg, overflow: 'hidden'}}>
      <ThreeCanvas {...canvasProps} camera={{fov: cam.fov, position: cam.pos, near: 0.05, far: 60}}>
        <CamSync cam={cam} />{lights ?? <Lights />}{back}
      </ThreeCanvas>
      {chars}
      {front && (
        <ThreeCanvas {...canvasProps} camera={{fov: cam.fov, position: cam.pos, near: 0.05, far: 60}}>
          <CamSync cam={cam} />{lights ?? <Lights />}{front}
        </ThreeCanvas>
      )}
      {tops}
      {overlay}
    </AbsoluteFill>
  );
};

export function canvasTex(w: number, h: number, draw: (c: CanvasRenderingContext2D, w: number, h: number) => void, aniso = 4) {
  const cv = document.createElement('canvas'); cv.width = w; cv.height = h; draw(cv.getContext('2d')!, w, h);
  const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = aniso; t.needsUpdate = true; return t;
}
/** sombra suave falsa (contato) */
export const Blob: React.FC<{pos: [number, number, number]; size: [number, number]; o?: number; rotY?: number}> = ({pos, size, o = 0.5}) => {
  const tex = useMemo(() => canvasTex(128, 128, (c) => { const g = c.createRadialGradient(64, 64, 4, 64, 64, 62); g.addColorStop(0, 'rgba(0,0,0,1)'); g.addColorStop(1, 'rgba(0,0,0,0)'); c.fillStyle = g; c.fillRect(0, 0, 128, 128); }), []);
  return <mesh position={pos} rotation={[-Math.PI / 2, 0, 0]}><planeGeometry args={size} /><meshBasicMaterial map={tex} transparent opacity={o} depthWrite={false} /></mesh>;
};
/** particulas flutuantes (poeira/bokeh) deterministicas */
export const Dust: React.FC<{t: number; n?: number; box?: [number, number, number]; center?: [number, number, number]; color?: string; size?: number; op?: number}> = ({t, n = 40, box = [2.4, 2.4, 2], center = [0, 1.2, -0.4], color = '#ffd54a', size = 0.014, op = 0.55}) => {
  const seeds = useMemo(() => { const r = rng(5); return Array.from({length: n}, () => [r(), r(), r(), r() * 6.28, 0.2 + r() * 0.5, 0.5 + r() * 1.2] as number[]); }, [n]);
  return <group>{seeds.map((s, i) => <mesh key={i} position={[center[0] + (s[0] - 0.5) * box[0] + Math.sin(t * 0.4 * s[5] + s[3]) * 0.08, center[1] + (s[1] - 0.5) * box[1] + ((t * 0.04 * s[4]) % 0.4), center[2] + (s[2] - 0.5) * box[2]]}><sphereGeometry args={[size * s[5], 8, 8]} /><meshBasicMaterial color={color} transparent opacity={op * (0.4 + 0.6 * Math.abs(Math.sin(t * s[4] + s[3])))} /></mesh>)}</group>;
};
export const mat = (color: string, o: Partial<{metalness: number; roughness: number; emissive: string; ei: number; opacity: number}> = {}) =>
  <meshStandardMaterial color={color} metalness={o.metalness ?? 0.05} roughness={o.roughness ?? 0.6} emissive={o.emissive ?? '#000'} emissiveIntensity={o.ei ?? 1} transparent={o.opacity !== undefined && o.opacity < 1} opacity={o.opacity ?? 1} />;
