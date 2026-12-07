import React from 'react';
import {render,MODE,FONT,C,TAU} from '../legacy/iago2d.js';
// Camada 2D de efeitos/UI (legendas, ícones, "NÃO!", ?, transições, vinheta). Mesma lógica do episódio 2D.
export const Overlay:React.FC<{t:number;full:boolean;edu:null|{kind:'macro'|'inside';u:number}}>=({t,full,edu})=>{
  const ref=React.useRef<HTMLCanvasElement>(null);
  React.useLayoutEffect(()=>{
    const c=ref.current!.getContext('2d')!;c.setTransform(1,0,0,1,0,0);c.clearRect(0,0,1080,1920);
    MODE.overlay=!full;MODE.full=full;render(c,t);
    c.setTransform(1,0,0,1,0,0);
    if(edu){c.font=FONT(900,36);c.textAlign='center';c.textBaseline='middle';const txt=edu.kind==='macro'?(edu.u>.55?'ENTUPIU!  ·  ZOOM NO CONECTOR':'ZOOM NO CONECTOR'):'UMIDADE POR DENTRO';
      const w=c.measureText(txt).width+60;c.beginPath();c.roundRect(540-w/2,968,w,60,30);c.fillStyle=edu.kind==='macro'&&edu.u>.55?C.RED:C.Y;c.fill();c.lineWidth=6;c.strokeStyle=C.BK;c.stroke();c.fillStyle=edu.kind==='macro'&&edu.u>.55?'#fff':C.BK;c.fillText(txt,540,999);}
  });
  return <canvas ref={ref} width={1080} height={1920} style={{position:'absolute',left:0,top:0}}/>;
};
