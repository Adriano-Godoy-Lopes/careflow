import React from 'react';
import * as THREE from 'three';
import {RoundedBox} from '@react-three/drei';
import {Box,Cyl,Toon,Outlines} from '../lib/Toon';
import {X,Y,PAL,canvasTex} from '../lib/world';
import {phoneShapeReal,phoneBack,rnd,TAU,D2R} from '../legacy/iago2d.js';
type V3=[number,number,number];
// ---------- celular 3D (textura = o mesmo desenho 2D do celular) ----------
const frontTex=(screen:string,cs:number,gl:number)=>canvasTex(`pf_${screen}_${cs}_${gl}`,184,368,(c)=>{c.translate(92,184);c.scale(1.9,1.9);phoneShapeReal(c,{case:cs,screen,gl});});
const backTex=()=>canvasTex('pb',184,368,(c)=>{c.translate(92,184);c.scale(1.9,1.9);phoneBack(c);});
export const Phone3D:React.FC<{pos:V3;rot?:V3;scale?:number;cs?:number;screen?:string;gl?:number;back?:boolean}>=({pos,rot=[0,0,0],scale=1,cs=1,screen='on',gl=0,back=false})=>(
  <group position={pos} rotation={rot} scale={scale}>
    <RoundedBox args={[.9,1.82,.17]} radius={.08} smoothness={3} castShadow><Toon color={cs?PAL.Y:'#6f7a86'}/><Outlines thickness={.03} color="#0D0D0D"/></RoundedBox>
    <mesh position={[0,0,.0875]}><planeGeometry args={[.96,1.92]}/><meshBasicMaterial map={frontTex(screen,cs,gl%4)} transparent alphaTest={.02}/></mesh>
    <mesh position={[0,0,-.0875]} rotation={[0,Math.PI,0]}><planeGeometry args={[.96,1.92]}/><meshBasicMaterial map={cs?undefined:backTex()} color={cs?PAL.Y:'#fff'} transparent={!cs} alphaTest={cs?0:.02}/></mesh>
  </group>);
export const Glass3D:React.FC<{pos:V3;rot?:V3}>=({pos,rot=[0,0,0]})=>(
  <group position={pos} rotation={rot}><Cyl r={[.3,.23]} h={.95} color="#cfeeff" opacity={.45} outline={.025}/><Cyl r={[.27,.21]} h={.62} pos={[0,-.15,0]} color={PAL.BL} outline={0}/></group>);
const labelTex=()=>canvasTex('arroz',256,128,(c)=>{c.fillStyle='#FFC107';c.fillRect(0,0,256,128);c.fillStyle='#0D0D0D';c.font='italic 900 54px Inter, sans-serif';c.textAlign='center';c.textBaseline='middle';c.fillText('ARROZ',128,68);c.lineWidth=8;c.strokeStyle='#0D0D0D';c.strokeRect(4,4,248,120);});
export const Jar3D:React.FC<{pos:V3;rot?:V3;s?:number}>=({pos,rot=[0,0,0],s=1})=>(
  <group position={pos} rotation={rot} scale={s}><Cyl r={[.68,.68]} h={1.6} color="#f3efe4" opacity={.55}/><Cyl r={[.62,.62]} h={1.2} pos={[0,-.18,0]} color="#fff" outline={0}/>
    <Cyl r={[.72,.72]} h={.28} pos={[0,.9,0]} color={PAL.Y}/><mesh position={[0,-.1,.69]}><planeGeometry args={[.95,.48]}/><meshBasicMaterial map={labelTex()}/></mesh></group>);
export const Dryer3D:React.FC<{pos:V3;rot?:V3;s?:number}>=({pos,rot=[0,0,0],s=1})=>(
  <group position={pos} rotation={rot} scale={s}>
    <Cyl r={[.34,.3]} h={1.3} pos={[0,.1,0]} rot={[0,0,Math.PI/2]} color={PAL.Y}/>
    <Cyl r={[.38,.34]} h={.35} pos={[-.78,.1,0]} rot={[0,0,Math.PI/2]} color={PAL.DG}/>
    <Box size={[.34,.95,.34]} pos={[.1,-.55,0]} color={PAL.DG} r={.1}/></group>);
export const Cloth3D:React.FC<{pos:V3;rot?:V3;t:number}>=({pos,rot=[0,0,0],t})=>{
  const g=React.useMemo(()=>new THREE.PlaneGeometry(1.3,1,10,8),[]);const p=g.attributes.position as THREE.BufferAttribute;
  for(let i=0;i<p.count;i++)p.setZ(i,Math.sin(p.getX(i)*4+t*10)*.08+Math.cos(p.getY(i)*5)*.05);p.needsUpdate=true;g.computeVertexNormals();
  return <mesh geometry={g} position={pos} rotation={rot} castShadow><meshToonMaterial color="#fff" side={THREE.DoubleSide}/></mesh>;};
// ---------- partículas de água 3D ----------
export const Splash:React.FC<{t:number;t0:number;o:V3;n?:number;seed?:number;v?:number;g?:number;life?:number;size?:number}>=
 ({t,t0,o,n=36,seed=10,v=9,g=22,life=1.3,size=.11})=>{
  const dt=t-t0;if(dt<0||dt>life)return null;
  return (<group>{Array.from({length:n}).map((_,i)=>{
    const a=-Math.PI/2+(rnd(seed+i)-.5)*1.9,sp=v*(.4+rnd(seed+i+50)*.7),f=1-dt/life,r=size*(.5+rnd(seed+i+9))*(.4+.6*f);
    const zz=(rnd(seed+i+300)-.5)*3;
    return <mesh key={i} position={[o[0]+Math.cos(a)*sp*dt,o[1]-Math.sin(a)*sp*dt-.5*g*dt*dt,o[2]+zz*dt]} scale={[r,r*1.25,r]}><sphereGeometry args={[1,10,8]}/><meshToonMaterial color="#9bdcfb" emissive="#3a8fc4"/></mesh>;})}
    {dt<.5&&<mesh position={[o[0],o[1]-.05,o[2]]} rotation={[-Math.PI/2,0,0]}><torusGeometry args={[.3+dt*4.5,.07*(1-dt*2),8,40]}/><meshBasicMaterial color="#ffffff" transparent opacity={1-dt*2}/></mesh>}
  </group>);};
export const Drop3D:React.FC<{t:number;t0:number;o:V3;floorY:number}>=({t,t0,o,floorY})=>{
  const dt=t-t0;if(dt<0)return null;const y=o[1]-.5*17*dt*dt;if(y<floorY||dt>2)return null;
  return <mesh position={[o[0],y,o[2]]} scale={[.07,.11,.07]}><sphereGeometry args={[1,10,8]}/><meshToonMaterial color={PAL.BL} emissive="#2f86bd"/></mesh>;};
