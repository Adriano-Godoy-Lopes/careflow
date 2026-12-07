import React from 'react';
import * as THREE from 'three';
import {AbsoluteFill,Audio,staticFile,useCurrentFrame} from 'remotion';
import {ThreeCanvas} from '@remotion/three';
import {useThree} from '@react-three/fiber';
import {MODE,CAP,render,handWorld,phoneFall,PH,R12,R4,sample,E,clamp,rnd,D2R,TAU} from './legacy/iago2d.js';
import {X,Y,FOV,K,PAL} from './lib/world';
import {Kitchen} from './components/Kitchen';
import {Iago} from './components/Iago';
import {Phone3D,Glass3D,Jar3D,Dryer3D,Cloth3D,Splash,Drop3D} from './components/Props';
import {MacroRice,PhoneInside} from './components/Edu';
import {Box} from './lib/Toon';
import {Overlay} from './components/Overlay';

const scratch=typeof document!=='undefined'?document.createElement('canvas'):null;
if(scratch){scratch.width=8;scratch.height=8;}
type V3=[number,number,number];
// posição 3D de um item na mão: offset local (ox,oy) rotacionado pelo ângulo da mão
function atHand(P:any,k:'L'|'R',ox:number,oy:number,z=.55):{pos:V3;rz:number}{
  const h=k==='L'?P.lh:P.rh,rot=(k==='L'?P.lrot:P.rrot)*D2R,c=Math.cos(rot),s=Math.sin(rot);
  const lx=h[0]+ox*c-oy*s,ly=h[1]+ox*s+oy*c;
  return {pos:[X(P.x+P.face*P.s*lx),Y(P.y+P.s*(P.bob+ly)),z],rz:-rot*P.face};
}
const CameraRig:React.FC<{cam:any;shake:number;t:number}>=({cam,shake,t})=>{
  const camera=useThree(s=>s.camera) as THREE.PerspectiveCamera;
  const gl=useThree(s=>s.gl);
  React.useLayoutEffect(()=>{
    const D=K/cam.z,tx=X(cam.cx),ty=Y(cam.cy);
    const sx=(shake?(rnd(Math.floor(t*60))-.5)*shake/100:0),sy=(shake?(rnd(Math.floor(t*60)+9)-.5)*shake/100:0);
    const swayX=Math.sin(t*.37)*.9,swayY=Math.sin(t*.29+1)*.3; // paralaxe cinematográfica
    camera.fov=FOV;camera.near=.5;camera.far=200;
    camera.position.set(tx+swayX+sx,ty+swayY+sy,D);camera.lookAt(tx+sx,ty+sy,0);camera.updateProjectionMatrix();
  });
  return null;
};
export const Ep001:React.FC=()=>{
  const frame=useCurrentFrame(),t=frame/30,full=t>=57;
  // estado do roteiro 2D (câmera, pose, itens) – o overlay depois redesenha só os efeitos
  MODE.overlay=!full;MODE.full=full;
  const sc=scratch!.getContext('2d')!;sc.setTransform(1,0,0,1,0,0);render(sc,t);
  const P=CAP.P,G=CAP.G||{},cam=CAP.cam;
  const edu=(t>=20.5&&t<24)?{kind:'macro' as const,u:(t-20.5)/3.5}:(t>=54&&t<57)?{kind:'inside' as const,u:(t-54)/3}:null;
  const items:React.ReactNode[]=[];
  if(P&&!full){
    const ph=G.phone||{case:1,screen:'off'};
    const held=(k:'L'|'R')=>{
      const n=k==='L'?P.holdL:P.holdR;if(!n)return;
      if(n==='phone'||n==='phoneBack'){const a=atHand(P,k,0,-48);items.push(<Phone3D key={'h'+k} pos={a.pos} rot={[0,n==='phoneBack'?Math.PI:0,a.rz]} scale={P.s} cs={n==='phoneBack'?0:ph.case} screen={ph.screen} gl={ph.gl||0}/>);}
      if(n==='glass'){const a=atHand(P,k,0,-34);items.push(<Glass3D key={'g'+k} pos={a.pos} rot={[0,0,a.rz]}/>);}
      if(n==='jar'){const a=atHand(P,k,0,-30);items.push(<Jar3D key={'j'+k} pos={a.pos} rot={[0,0,a.rz]} s={P.s*.95}/>);}
      if(n==='cloth'){const a=atHand(P,k,0,-10);items.push(<Cloth3D key={'c'+k} t={t} pos={a.pos} rot={[0,0,a.rz]}/>);}
      if(n==='dryer'&&t<48.8){const a=atHand(P,k,18,-6);items.push(<Dryer3D key={'d'+k} pos={a.pos} rot={[0,k==='R'?Math.PI:0,a.rz+(k==='R'?-.15:.15)]} s={P.s}/>);}
    };
    held('L');held('R');
    // ---- cena 01/02: celular em queda, afundando, respingos, gotas ----
    if(t<12){
      const hp=handWorld(sample(R12,PH.t0),'R'),ph0=[hp[0]+46,hp[1]-33];
      if(t>=PH.t0&&t<6.3){
        const f=phoneFall(t,ph0),u=clamp((t-PH.t0)/(PH.t1-PH.t0),0,1);
        items.push(<Phone3D key="fall" pos={[X(f.x),Y(f.y),.55-1.3*E.io(u)]} rot={[u*2.4,Math.sin(u*3.2)*.7,-f.rot*D2R]} scale={1.05} cs={1} screen={t<PH.t1?'on':'glitch'} gl={Math.floor(t*10)}/>);
      }
      items.push(<Splash key="s1" t={t} t0={PH.t1} o={[X(1716),3.4,-.7]} n={34} seed={10} v={9.2} g={24} life={1.3}/>);
      items.push(<Splash key="s2" t={t} t0={PH.t1+.05} o={[X(1716),3.4,-.7]} n={18} seed={80} v={5.4} g={21} life={1.0} size={.07}/>);
      items.push(<Splash key="s3" t={t} t0={5.4} o={[X(1712),3.3,-.7]} n={14} seed={200} v={4.4} g={19} life={.9} size={.08}/>);
      const tp=Math.floor(t/1.1);items.push(<Drop3D key="tap" t={t} t0={tp*1.1} o={[X(1810),5.45,-1.3]} floorY={3.3}/>);
      if(t>6.6&&t<11)for(let i=0;i<40;i++){const ts=6.7+i*.12;if(t<ts)break;const hh=handWorld(sample(R12,Math.min(ts,9.9)),'R');const dx=(rnd(i)-.5)*34;
        items.push(<Drop3D key={'d'+i} t={t>=9.9&&t<10.5?9.9:t} t0={Math.min(ts,10.5)} o={[X(hh[0]+dx+18),Y(hh[1]-10),.5]} floorY={hh[0]>1590?3.3:2.9}/>);}
      if(t>3.95&&t<6.4)for(let i=0;i<9;i++){const dt=t-(3.95+i*.25);if(dt<0||dt>1.2)continue;items.push(<mesh key={'b'+i} position={[X(1700)+Math.sin(i*5+dt*4)*.3+(i%3)*.14,2.6+dt*.55,-.5]}><sphereGeometry args={[.06+rnd(i)*.06,10,8]}/><meshBasicMaterial color="#fff" transparent opacity={.8}/></mesh>);}
    }
    if(t>=4.15&&t<7){const a=atHand(sample(R12,4.14),'L',0,-34,.5),dt=t-4.15,y=Math.max(a.pos[1]-.5*20*dt*dt,3.15),lie=y<=3.15;
      items.push(<Glass3D key="gf" pos={[a.pos[0]-dt*.8,y,.45]} rot={[0,0,lie?-1.45:a.rz-dt*2]}/>);
      items.push(<Splash key="gs" t={t} t0={4.15+Math.sqrt(2*(a.pos[1]-3.15)/20)} o={[a.pos[0]-.8*1,3.2,.4]} n={10} seed={400} v={3.2} g={16} life={.7} size={.07}/>);}
    // ---- cena 04: capinha voando; 05/06: celular encostado; secador no balcão ----
    if(t>=31.12&&t<35){const p0=sample(R4,31.12),dt=t-31.12,sx=p0.x+p0.s*100-20,sy=p0.y+p0.s*(-205)-40;
      let x=sx-300*E.out(clamp(dt/.7,0,1)),y=sy+(dt<.3?-120*Math.sin(dt/.3*Math.PI/2):-120+(dt-.3)*(dt-.3)*2300*.5);const lie=y>=1190;y=Math.min(y,1190);
      items.push(<Box key="case" size={[.92,1.84,.1]} pos={[X(x),Y(y)+(lie?-.5:0),.5]} rot={[lie?-1.5:dt*3,0,lie?0:-dt*3]} color={PAL.Y} r={.18}/>);}
    if(t>=41.9&&t<57){const u=E.out(clamp((t-41.9)/.3,0,1));items.push(<Phone3D key="prop" pos={[X(1250),3.8-(1-u)*.2,-.55]} rot={[-.14,0,-6*D2R]} cs={0} screen="off"/>);}
    if(t>=46&&t<47.4)items.push(<Dryer3D key="rd" pos={[X(1100),3.2,-.7]} rot={[0,Math.PI,-.12]}/>);
  }
  const cm=cam||{cx:1080,cy:960,z:1};
  return (<AbsoluteFill style={{background:'#0D0D0D'}}>
    <Audio src={staticFile('mix.wav')}/>
    {!full&&<ThreeCanvas width={1080} height={1920} shadows flat camera={{position:[0,5,26],fov:FOV}} gl={{antialias:true,alpha:false,preserveDrawingBuffer:true}} style={{position:'absolute',left:0,top:0}}>
      <color attach="background" args={['#F3EFE4']}/>
      <CameraRig cam={cm} shake={CAP.shake||0} t={t}/>
      <ambientLight intensity={.55}/>
      <hemisphereLight args={['#ffffff','#cdbf9f',.45]}/>
      <directionalLight position={[X(cm.cx)-4,16,12]} intensity={1.7} castShadow shadow-mapSize={[2048,2048]} shadow-bias={-.0004} shadow-camera-left={-16} shadow-camera-right={16} shadow-camera-top={16} shadow-camera-bottom={-6} shadow-camera-near={1} shadow-camera-far={60}>
      </directionalLight>
      <pointLight position={[X(cm.cx)-9,9,-3]} intensity={35} color="#FFC107"/>
      <Kitchen t={t} K={CAP.K} S={CAP.S}/>
      <mesh rotation={[-Math.PI/2,0,0]} position={[X(cm.cx),.01,2.6]} receiveShadow><circleGeometry args={[4.2,48]}/><meshToonMaterial color="#FFC107"/></mesh>
      <mesh rotation={[-Math.PI/2,0,0]} position={[X(cm.cx),.02,2.6]}><ringGeometry args={[3.2,3.5,48]}/><meshBasicMaterial color="#0D0D0D"/></mesh>
      <Iago t={t}/>
      {items}
      {edu&&(()=>{
        const z=cm.z,D=K/z,wx=cm.cx,wy=cm.cy+(640-960)/z,Zm=1.4,sc=(D-Zm)/D*(1/z);
        return <group position={[X(wx),Y(wy),Zm]} scale={sc}>{edu.kind==='macro'?<MacroRice u={edu.u} t={t}/>:<PhoneInside u={edu.u} t={t}/>}</group>;})()}
    </ThreeCanvas>}
    <Overlay t={t} full={full} edu={edu}/>
  </AbsoluteFill>);
};
