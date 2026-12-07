import React from 'react';
import * as THREE from 'three';
import {drawIAgoReal,CAP} from '../legacy/iago2d.js';
import {X,Y} from '../lib/world';
// IAgo continua 100% 2D (mesmo rig vetorial); aqui ele vira um sprite no espaço 3D.
const SW=700,SH=1000,SS=2,HX=350,HY=700;
export const Iago:React.FC<{t:number;z?:number}>=({t,z=.25})=>{
  const {cv,tex,depthMat}=React.useMemo(()=>{
    const cv=document.createElement('canvas');cv.width=SW*SS;cv.height=SH*SS;
    const tex=new THREE.CanvasTexture(cv);tex.colorSpace=THREE.SRGBColorSpace;tex.anisotropy=8;tex.generateMipmaps=true;tex.minFilter=THREE.LinearMipmapLinearFilter;
    const depthMat=new THREE.MeshDepthMaterial({depthPacking:THREE.RGBADepthPacking,map:tex,alphaTest:.5});
    return {cv,tex,depthMat};},[]);
  const P=CAP.P;if(!P)return null;
  const c=cv.getContext('2d')!;c.clearRect(0,0,cv.width,cv.height);c.save();c.scale(SS,SS);
  // objetos segurados viram 3D: o sprite desenha só o personagem
  drawIAgoReal(c,{...P,x:HX,y:HY,holdL:'',holdR:''},t,CAP.G);c.restore();tex.needsUpdate=true;
  return (<mesh position={[X(P.x),Y(P.y)+2.0,z]} castShadow customDepthMaterial={depthMat} renderOrder={5}>
    <planeGeometry args={[SW/100,SH/100]}/><meshBasicMaterial map={tex} transparent alphaTest={.02}/></mesh>);
};
