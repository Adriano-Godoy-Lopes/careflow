import React from 'react';
import * as THREE from 'three';

import {Box,Cyl,Toon,Outlines} from '../lib/Toon';
import {PAL} from '../lib/world';
import {rnd,TAU,clamp,E} from '../legacy/iago2d.js';
// Medalhão 3D educativo: disco escuro + aro amarelo, conteúdo 3D dentro (raio local = 3)
const Medal:React.FC<{children:React.ReactNode;title?:string}>=({children})=>(
  <group>
    <mesh position={[0,0,-.4]}><circleGeometry args={[3,64]}/><meshBasicMaterial color="#10161c"/></mesh>
    <mesh position={[0,0,-.38]}><circleGeometry args={[2.96,64]}/><meshBasicMaterial color="#17212b"/></mesh>
    <mesh position={[0,0,-.36]} rotation={[0,0,0]}><ringGeometry args={[1.0,3.0,48,6]}/><meshBasicMaterial color="#1c2a38" transparent opacity={.35}/></mesh>
    {children}
    <mesh position={[0,0,.9]}><torusGeometry args={[3.06,.13,16,72]}/><meshBasicMaterial color={PAL.Y}/></mesh>
    <mesh position={[0,0,.85]}><torusGeometry args={[3.06,.2,16,72]}/><meshBasicMaterial color="#0D0D0D"/></mesh>
  </group>);
// ---- ZOOM NO CONECTOR: grãos de arroz entrando na porta USB-C ----
export const MacroRice:React.FC<{u:number;t:number}>=({u,t})=>{
  const N=34;const fill=clamp(u*1.35,0,1);
  return (<Medal>
    <group rotation={[.55,.25*Math.sin(t*1.2),0]} position={[0,-.2,0]}>
      <Box size={[5.6,1.5,1.6]} pos={[0,-1.45,0]} color="#6f7a86" r={.12}/>
      <Box size={[2.5,.1,.62]} pos={[0,-.69,0]} color="#050505" r={.04} outline={0}/>
      {Array.from({length:8}).map((_,i)=>(<Box key={i} size={[.14,.06,.2]} pos={[-.8+i*.23,-.62,0]} color={PAL.Y} r={.02} outline={0} cast={false}/>))}
      {Array.from({length:N}).map((_,i)=>{
        const ph=((u*2.4+rnd(i))%1),k=E.in(ph),sx=-2.4+rnd(i+3)*4.8,ex=(rnd(i+11)-.5)*2.0;
        const x=sx+(ex-sx)*k,y=2.8+(-.62-2.8)*k+Math.sin(ph*9+i)*.08,z=(rnd(i+21)-.5)*.5;
        const s=ph>.96?0:1;
        return <mesh key={i} position={[x,y,z]} rotation={[ph*5+i,ph*7,ph*3]} scale={[.2*s,.085*s,.085*s]} castShadow><sphereGeometry args={[1,10,8]}/><Toon color="#f6f1e2"/><Outlines thickness={.02} color="#6a604a"/></mesh>;})}
      {Array.from({length:Math.floor(fill*16)}).map((_,i)=>(<mesh key={'f'+i} position={[-1.1+i*.15,-.62,((i%3)-1)*.14]} rotation={[0,0,i]} scale={[.19,.09,.09]}><sphereGeometry args={[1,10,8]}/><Toon color="#efe9d8"/></mesh>))}
    </group>
    {u>.55&&<mesh position={[0,-1.2,1.3]} scale={1+.15*Math.sin(t*14)}><torusGeometry args={[.55,.07,10,36]}/><meshBasicMaterial color={PAL.RED}/></mesh>}
    <pointLight position={[0,1,3]} intensity={18} color="#fff3c4"/>
  </Medal>);};
// ---- INTERIOR: celular explodido, umidade e corrosão na placa ----
export const PhoneInside:React.FC<{u:number;t:number}>=({u,t})=>{
  const ex=E.io(clamp(u*2.2,0,1)),dz=[-1.35,-.55,.3,1.15].map(v=>v*ex);
  return (<Medal>
    <group rotation={[-.25,.7*Math.sin(t*.9)+.35,0]} scale={.52} position={[0,-.1,0]}>
      <Box size={[3.1,5.4,.14]} pos={[0,0,dz[0]]} color="#6f7a86" r={.3}/>
      <Box size={[2.5,2.1,.34]} pos={[0,-.9,dz[1]]} color="#d9dde1" r={.1}/>
      <mesh position={[0,-.9,dz[1]+.19]}><planeGeometry args={[1.6,.5]}/><meshBasicMaterial color={PAL.Y}/></mesh>
      <group position={[0,.55,dz[2]]}>
        <Box size={[2.7,3.9,.12]} pos={[0,0,0]} color="#0f7a45" r={.06}/>
        {[[-.6,.9,1.0,.8],[.7,.3,.7,.7],[-.7,-.5,.6,.5],[.6,-1.2,.9,.5]].map((c,i)=>(<Box key={i} size={[c[2],c[3],.2]} pos={[c[0],c[1],.15]} color="#2b2b2b" r={.05} outline={.025}/>))}
        {Array.from({length:14}).map((_,i)=>{const pu=clamp(u*3.4-rnd(i)*1.4,0,1);const r=.12+rnd(i+9)*.16;
          return <mesh key={i} position={[-1.1+rnd(i)*2.2,-1.5+rnd(i+30)*3,.28]} scale={[r*pu,r*pu*1.1,r*pu*.7]}><sphereGeometry args={[1,12,10]}/><meshToonMaterial color="#8bd6fb" emissive="#2f86bd" transparent opacity={.9}/></mesh>;})}
        {Array.from({length:6}).map((_,i)=>{const pu=clamp((u-.4)*2.5-rnd(i)*.6,0,1);return <mesh key={'c'+i} position={[-.9+rnd(i+40)*1.8,-1.2+rnd(i+50)*2.4,.22]} scale={[.2*pu,.16*pu,.03]}><sphereGeometry args={[1,10,8]}/><meshBasicMaterial color="#c9741d"/></mesh>;})}
      </group>
      <Box size={[2.9,5.2,.12]} pos={[0,0,dz[3]]} color="#101820" r={.3} opacity={.78}/>
    </group>
    <mesh position={[0,-2.0+((t*1.6)%4),.7]}><planeGeometry args={[5,.05]}/><meshBasicMaterial color={PAL.Y} transparent opacity={.55}/></mesh>
    <pointLight position={[1,2,3]} intensity={20} color="#ffffff"/>
  </Medal>);};
