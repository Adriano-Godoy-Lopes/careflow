import React from 'react';
import * as THREE from 'three';
import {Box,Cyl,Toon,Outlines} from '../lib/Toon';
import {X,Y,PAL,canvasTex} from '../lib/world';

const wallTex=()=>canvasTex('wall',1024,512,(c)=>{c.fillStyle='#fff';c.fillRect(0,0,1024,512);c.strokeStyle='#d8d4c8';c.lineWidth=4;
  for(let y=0;y<=512;y+=43){c.beginPath();c.moveTo(0,y);c.lineTo(1024,y);c.stroke();}
  for(let y=0,r=0;y<512;y+=43,r++)for(let x=(r%2)*48;x<1024;x+=96){c.beginPath();c.moveTo(x,y);c.lineTo(x,y+43);c.stroke();}});
const floorTex=()=>canvasTex('floor',1024,512,(c)=>{c.fillStyle='#d6d3cb';c.fillRect(0,0,1024,512);c.strokeStyle='#bdb9ad';c.lineWidth=5;
  for(let x=0;x<=1024;x+=128){c.beginPath();c.moveTo(x,0);c.lineTo(x,512);c.stroke();}});
export const Kitchen:React.FC<{t:number;K:any;S:any}>=({t,K,S})=>{
  const po=K?.pantryOpen||0, jarGone=K?.jarGone;
  const wl=3.28-(S?.wlRise||0)/100, sl=S?.slosh||0;
  const wob=(x:number)=>Math.sin(x*3+t*3)*.02+sl*Math.sin(x*2-t*9)*.05;
  // superfície da água (ondas determinísticas por frame)
  const geo=React.useMemo(()=>new THREE.PlaneGeometry(4.58,1.1,40,4),[]);
  const pos=geo.attributes.position as THREE.BufferAttribute;
  for(let i=0;i<pos.count;i++){pos.setZ(i,wob(pos.getX(i)));}
  pos.needsUpdate=true;geo.computeVertexNormals();
  return (<group>
    {/* parede, piso */}
    <mesh position={[0,10,-1.85]} receiveShadow><planeGeometry args={[40,22]}/><Toon color="#F3EFE4"/></mesh>
    <mesh position={[0,4.65,-1.84]} receiveShadow><planeGeometry args={[40,4.3]}/><meshToonMaterial map={wallTex()} gradientMap={undefined}/></mesh>
    <mesh rotation={[-Math.PI/2,0,0]} position={[0,0,4]} receiveShadow><planeGeometry args={[40,12]}/><meshToonMaterial map={floorTex()}/></mesh>
    <mesh position={[0,-.04,-.25]}><boxGeometry args={[40,.1,.05]}/><meshBasicMaterial color="#0D0D0D"/></mesh>
    {/* balcão */}
    <Box size={[17,2.5,1.5]} pos={[3.3,1.25,-.95]} color={PAL.DG} r={.04}/>
    {Array.from({length:7}).map((_,i)=>(<group key={i}><Box size={[2.2,2.1,.06]} pos={[-4.4+i*2.36+1.18,1.2,-.18]} color="#363636" r={.03} outline={.02} cast={false}/>
      <Box size={[.38,.1,.08]} pos={[-4.4+i*2.36+1.18,2.05,-.12]} color={PAL.Y} r={.04} outline={.015} cast={false}/></group>))}
    <Box size={[17,.36,1.9]} pos={[3.3,2.68,-.85]} color="#f7f7f7" r={.05}/>
    {/* armários altos */}
    <Box size={[8.2,4.7,.9]} pos={[-.3,10.15,-1.4]} color={PAL.Y} r={.06}/>
    {[1,2,3].map(i=>(<Box key={i} size={[.07,4.7,.06]} pos={[-4.4+i*2.05,10.15,-.9]} color="#0D0D0D" r={.02} outline={0}/>))}
    {[0,1,2,3].map(i=>(<Box key={i} size={[.12,.7,.1]} pos={[-4.4+i*2.05+(i%2?.24:1.5),8.9,-.88]} color="#0D0D0D" r={.05} outline={0}/>))}
    {/* relógio */}
    <Cyl r={[.7,.7]} h={.18} pos={[0.2,13.6,-1.75]} rot={[Math.PI/2,0,0]} color="#fff"/>
    <mesh position={[.2,13.6,-1.62]}><boxGeometry args={[.07,.45,.04]}/><meshBasicMaterial color="#0D0D0D"/></mesh>
    <mesh position={[.34,13.55,-1.62]} rotation={[0,0,-1.1]}><boxGeometry args={[.07,.34,.04]}/><meshBasicMaterial color="#0D0D0D"/></mesh>
    {/* janela */}
    <Box size={[4.4,4.4,.2]} pos={[X(1770)+.0,Y(510),-1.75]} color="#0D0D0D" r={.06} outline={0}/>
    <mesh position={[X(1770),Y(510),-1.63]}><planeGeometry args={[4.0,4.0]}/><meshBasicMaterial color="#cdeefc"/></mesh>
    <mesh position={[X(1770),Y(510),-1.62]}><planeGeometry args={[.1,4.0]}/><meshBasicMaterial color="#0D0D0D"/></mesh>
    <mesh position={[X(1770),Y(510),-1.62]}><planeGeometry args={[4.0,.1]}/><meshBasicMaterial color="#0D0D0D"/></mesh>
    {/* despensa */}
    <Box size={[4.7,12,1.6]} pos={[-7.85,6,-1.0]} color="#2b2b2b" r={.06}/>
    {[0,1,2,3].map(i=>(<Box key={i} size={[4.3,.16,1.3]} pos={[-7.85,2.6+i*2.88,-.9]} color={PAL.Y} r={.03} outline={.02}/>))}
    {[[-9.4,6.4],[-8.6,6.5],[-6.6,6.4]].map((p,i)=>(<Cyl key={i} r={[.28,.28]} h={1} pos={[p[0],p[1]-.2,-.7]} color={['#e5303b','#fff','#7FD1F5'][i]}/>))}
    {!jarGone&&<group position={[-7.2,3.6,-.6]}><Cyl r={[.6,.6]} h={1.5} color="#f4f1e8" opacity={.9}/><Cyl r={[.65,.65]} h={.3} pos={[0,.85,0]} color={PAL.Y}/></group>}
    {/* portas: dobram em sanfona (escala em X ancorada na dobradiça) */}
    <group position={[X(60),0,-.12]} scale={[1-po*.85,1,1]}><Box size={[2.35,12,.16]} pos={[1.175,6,0]} color={PAL.Y} r={.05}/><Box size={[.14,1.2,.1]} pos={[2.05,6.2,.12]} color="#0D0D0D" r={.05} outline={0}/></group>
    <group position={[X(530),0,-.12]} scale={[1-po*.85,1,1]}><Box size={[2.35,12,.16]} pos={[-1.175,6,0]} color={PAL.Y} r={.05}/><Box size={[.14,1.2,.1]} pos={[-2.05,6.2,.12]} color="#0D0D0D" r={.05} outline={0}/></group>
    {/* fruteira */}
    <Cyl r={[.8,.55]} h={.22} pos={[X(900),2.98,-.8]} color={PAL.DG}/>
    {[[-.25,'#e5303b'],[.3,PAL.Y],[0,'#7bc043']].map(([dx,c]:any,i)=>(<mesh key={i} position={[X(900)+dx,3.3+(i===2?.25:0),-.8]} castShadow><sphereGeometry args={[.27,20,16]}/><Toon color={c}/><Outlines thickness={.03} color="#0D0D0D"/></mesh>))}
    {/* pia em corte com água */}
    <Box size={[4.7,.12,1.3]} pos={[X(1825),2.6,-1.0]} color="#8f9aa3" r={.03} outline={.02}/>
    <Box size={[.14,1.4,1.3]} pos={[X(1590),3.3,-1.0]} color="#8f9aa3" r={.03}/>
    <Box size={[.14,1.4,1.3]} pos={[X(2060),3.3,-1.0]} color="#8f9aa3" r={.03}/>
    <Box size={[4.7,1.4,.14]} pos={[X(1825),3.3,-1.6]} color="#aab5be" r={.03}/>
    <mesh position={[X(1825),wl-.5,-.95]}><boxGeometry args={[4.5,Math.max(.1,wl-2.7),1.1]}/><meshToonMaterial color="#6fc9f5" transparent opacity={.55}/></mesh>
    <mesh geometry={geo} position={[X(1825),wl,-.95]} rotation={[-Math.PI/2,0,0]}><meshToonMaterial color="#bfe9ff" transparent opacity={.85}/></mesh>
    <Box size={[4.9,.2,1.5]} pos={[X(1825),4.02,-1.0]} color="#d9dee2" r={.06} opacity={0.0001} cast={false} outline={0}/>
    {/* torneira */}
    <mesh position={[8.5,4.6,-1.3]} castShadow><cylinderGeometry args={[.13,.13,2.1,16]}/><Toon color="#cfd6dc"/><Outlines thickness={.03} color="#0D0D0D"/></mesh>
    <mesh position={[7.8,5.7,-1.3]} rotation={[0,0,Math.PI/2]} castShadow><cylinderGeometry args={[.13,.13,1.5,16]}/><Toon color="#cfd6dc"/><Outlines thickness={.03} color="#0D0D0D"/></mesh>
    <mesh position={[7.1,5.45,-1.3]} castShadow><cylinderGeometry args={[.13,.13,.5,16]}/><Toon color="#cfd6dc"/><Outlines thickness={.03} color="#0D0D0D"/></mesh>
  </group>);
};
