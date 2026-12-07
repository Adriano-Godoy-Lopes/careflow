import * as THREE from 'three';
// 1 unidade 3D = 100 px do mundo 2D original (x 0..2160, chão em y=1500).
export const X=(px:number)=>(px-1080)/100;
export const Y=(py:number)=>(1500-py)/100;
export const PAL={Y:'#FFC107',BK:'#0D0D0D',DG:'#2E2E2E',GR:'#BDBDBD',WH:'#FFFFFF',SK:'#FCE4D6',H1:'#3B231A',BL:'#7FD1F5',RED:'#E5303B'};
export const FOV=40, K=19.2/(2*Math.tan(FOV*Math.PI/360)); // distância = K / zoom2D
let gm:THREE.DataTexture|null=null;
export function gradientMap(){
  if(gm)return gm;
  gm=new THREE.DataTexture(new Uint8Array([70,140,210,255]),4,1,THREE.RedFormat);
  gm.minFilter=gm.magFilter=THREE.NearestFilter;gm.needsUpdate=true;return gm;
}
const cache=new Map<string,THREE.CanvasTexture>();
export function canvasTex(key:string,w:number,h:number,draw:(c:CanvasRenderingContext2D)=>void){
  let t=cache.get(key);
  if(!t){const cv=document.createElement('canvas');cv.width=w;cv.height=h;draw(cv.getContext('2d')!);t=new THREE.CanvasTexture(cv);t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=8;cache.set(key,t);}
  return t;
}
