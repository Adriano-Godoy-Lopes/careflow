import React from 'react';
import * as THREE from 'three';
import {RoundedBox} from '@react-three/drei';
import {gradientMap} from './world';
export const Toon:React.FC<{color:string;transparent?:boolean;opacity?:number;emissive?:string;side?:any}>=({color,...r})=>(
  <meshToonMaterial color={color} gradientMap={gradientMap()} {...r}/>);
// Caixa arredondada estilizada com contorno preto de desenho animado
export const Box:React.FC<{size:[number,number,number];pos?:[number,number,number];color:string;r?:number;outline?:number;cast?:boolean;recv?:boolean;rot?:[number,number,number];opacity?:number}>=
 ({size,pos=[0,0,0],color,r=.06,outline=.035,cast=true,recv=true,rot=[0,0,0],opacity=1})=>(
  <RoundedBox args={size} radius={r} smoothness={3} position={pos} rotation={rot} castShadow={cast&&opacity===1} receiveShadow={recv}>
    <Toon color={color} transparent={opacity<1} opacity={opacity}/>{outline>0&&opacity===1&&<Outlines thickness={outline} color="#0D0D0D"/>}
  </RoundedBox>);
export const Cyl:React.FC<{r:[number,number];h:number;pos?:[number,number,number];rot?:[number,number,number];color:string;outline?:number;opacity?:number;seg?:number}>=
 ({r,h,pos=[0,0,0],rot=[0,0,0],color,outline=.03,opacity=1,seg=28})=>(
  <mesh position={pos} rotation={rot} castShadow={opacity===1} receiveShadow><cylinderGeometry args={[r[0],r[1],h,seg]}/>
   <Toon color={color} transparent={opacity<1} opacity={opacity}/>{outline>0&&opacity===1&&<Outlines thickness={outline} color="#0D0D0D"/>}</mesh>);

// Contorno de desenho animado: casco invertido (inverted hull) preto, filho da malha
const hullMat=new Map<number,THREE.ShaderMaterial>();
const getHull=(th:number,color:string)=>{const k=th*1000+color.length;let m=hullMat.get(k);if(!m){m=new THREE.ShaderMaterial({side:THREE.BackSide,uniforms:{th:{value:th},col:{value:new THREE.Color(color)}},
  vertexShader:'uniform float th;void main(){vec3 p=position+normalize(normal)*th;gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.0);}',
  fragmentShader:'uniform vec3 col;void main(){gl_FragColor=vec4(col,1.0);}'});hullMat.set(k,m);}return m;};
export const Outlines:React.FC<{thickness?:number;color?:string}>=({thickness=.03,color='#0D0D0D'})=>{
  const ref=React.useRef<THREE.Group>(null);
  React.useLayoutEffect(()=>{const p=ref.current?.parent as THREE.Mesh;if(!p||!(p as any).geometry)return;
    const h=new THREE.Mesh((p as any).geometry,getHull(thickness,color));h.castShadow=false;h.receiveShadow=false;p.add(h);return()=>{p.remove(h);};},[thickness,color]);
  return <group ref={ref}/>;
};
