// ===== roteiro animado: cenas 01-06 + encerramento provisório =====
const mix=(a,b,u)=>a+(b-a)*u;
const P0=(o)=>Object.assign({},BASE_POSE,o);
function talkAmp(t,iv){for(const [a,b] of iv){if(t>=a&&t<=b){const k=Math.abs(Math.sin(t*17.3))*(.55+.45*Math.sin(t*5.7+1));return .2+.8*k;}}return 0;}
const IAGO_TALK=[[4.0,5.9],[8.95,9.85]];
function applyTalk(P,t,iv){const a=talkAmp(t,iv);if(a>0){P.mouth=P.mouth==='grit'?'grit':'open';P.mo=a;}}
function applyRun(P,t,t0,t1,speed){
  if(t<t0||t>t1)return;const ph=t*speed;const f=(p)=>Math.max(0,Math.sin(p));
  P.lf=[-56+Math.sin(ph)*26,206-f(ph)*82];P.rf=[56+Math.sin(ph+Math.PI)*26,206-f(ph+Math.PI)*82];
  P.bob=-Math.abs(Math.sin(ph))*18;P.lean=7;P.sq=Math.abs(Math.cos(ph))*.03;
  if(!P.holdL)P.lh=[-118+Math.sin(ph+Math.PI)*8,-40+Math.cos(ph)*30];
  if(!P.holdR)P.rh=[118+Math.sin(ph)*8,-40+Math.cos(ph+Math.PI)*30];
}
// ---------------- CENAS 01 + 02 (0-12 s) ----------------
const R12=compile(P0({x:1450}),[
 {t:0,lh:[-120,-70],holdL:'glass',rh:[135,-215],holdR:'phone',ex:.8,ey:.5,hr:-3},
 {t:.55,lh:[-46,-262],lrot:38,ex:0,ey:-.4,eo:.7,hr:-7},
 {t:1.35,lh:[-46,-262],lrot:38},
 {t:1.9,lh:[-120,-70],lrot:0,ex:.8,ey:.5,eo:1,hr:-3},
 {t:2.07,rh:[160,-272],rrot:24,mouth:'o',mo:.3,ew:.35,bl:.5,br:.5,e:'out'},
 {t:2.2,rh:[186,-322],rrot:56,holdR:'',rhand:'open',ew:.9,bl:1,br:1,mouth:'o',mo:.6,sq:-.05,e:'snap'},
 {t:2.5,rh:[204,-300],lh:[-78,-262],lean:5,ey:.8,ex:.4,ew:1,e:'out'},
 {t:3.0,rh:[216,-258],lean:7,ey:.9,e:'io'},
 {t:3.9,rh:[228,-200],lean:11,ey:1,ew:1.2,mo:.8,e:'in'},
 {t:4.15,holdL:'',lh:[-62,-318],rh:[66,-318],lhand:'open',rhand:'open',lean:0,mouth:'grit',mo:1,ew:1.3,bl:1,br:1,btl:-12,btr:-12,sq:-.05,bob:-16,ey:0,ex:0,e:'snap'},
 {t:4.7,lh:[-90,-210],rh:[236,-132],lean:15,bob:0,sq:0,e:'out'},
 {t:5.4,rh:[230,-52],lean:20,e:'io'},
 {t:5.75,rh:[244,-58],e:'lin'},
 {t:6.05,rh:[220,-46],e:'lin'},
 {t:6.3,rh:[232,-50],rhand:'fist',holdR:'phone',ew:.5,mouth:'o',mo:.3,lean:20},
 {t:6.65,rh:[210,-150],lean:12,lh:[-120,-60],lhand:'fist',ew:.3,mo:.2,e:'out'},
 {t:7.2,rh:[150,-250],lean:2,ex:.4,ey:.7,eo:1,ew:.2,bl:.5,br:.5,btl:-14,btr:-14,mouth:'frown',mo:0,sweat:1,e:'io'},
 {t:7.9,ex:0,ey:0,hr:-8,bl:.7,br:-.2,btl:-12,btr:10,mouth:'wavy',ew:0,e:'io'},
 {t:8.8,lh:[-120,-60],mouth:'open',mo:.2,bl:.9,hr:-6,e:'io'},
 {t:9.1,lh:[-165,-130],lhand:'open',lrot:-15,mouth:'open',mo:.6,hr:-9,e:'out'},
 {t:9.85,lh:[-170,-135],e:'lin'},
 {t:10.7,lh:[-165,-135],e:'lin'}
]);
const CAM12=compile({t:0,cx:1480,cy:960,z:1,rot:0},[
 {t:0},{t:1.9,cx:1485,cy:970,z:1.04},{t:2.2,cx:1690,cy:930,z:1.3,e:'out'},
 {t:3.0,cx:1690,cy:1010,z:1.45,e:'io'},{t:3.95,cx:1650,cy:1100,z:1.75,e:'lin'},{t:4.5,cx:1620,cy:1050,z:1.6,e:'out'},
 {t:5.3,cx:1580,cy:1000,z:1.2,e:'io'},{t:6.4,cx:1620,cy:1050,z:1.4,e:'io'},{t:7.6,cx:1560,cy:960,z:1.3,e:'io'},
 {t:8.8,cx:1540,cy:930,z:1.45,e:'io'},{t:9.85,cx:1540,cy:920,z:1.6,e:'lin'},{t:9.9,cx:1540,cy:920,z:1.78,e:'snap'},{t:10.7,cx:1540,cy:925,z:1.84,e:'lin'}]);
const PH={t0:2.2,t1:3.95};
function phoneFall(t,start){
  const u=clamp((t-PH.t0)/(PH.t1-PH.t0),0,1);const p=Math.pow(u,1.7);
  let x=mix(start[0],1716,u),y=mix(start[1],1130,p),rot=56+170*u;
  if(t>PH.t1){const w=E.out(clamp((t-PH.t1)/.7,0,1));y=1130+82*w;rot=226+30*w;x=1716+10*w;}
  return {x,y,rot};
}
function scene12(ctx,t,Gp){
  const tc=(t>=9.9&&t<10.5)?9.9:t;
  const P=Object.assign({},sample(R12,tc));
  applyTalk(P,tc,IAGO_TALK);
  const G={phone:{case:1,screen:(t<3.95?'on':(t<8.3?'glitch':'off')),gl:Math.floor(t*10)},glassFill:.65};
  G.phoneRot=0;
  // câmera
  let cam=sample(CAM12,t);cam=Object.assign({},cam);
  const hp=handWorld(sample(R12,PH.t0),'R'),ph0=[hp[0]+46,hp[1]-33];
  const ph=phoneFall(t,ph0);
  if(t>2.3&&t<4.05){const w=E.io(clamp((t-2.3)/.5,0,1))*(t>3.95?1:1);cam.cx=mix(cam.cx,ph.x-90,w*.6);cam.cy=mix(cam.cy,ph.y+60,w*.6);}
  const slow=t>2.2&&t<4.5;
  // splash shake
  let shake=0;if(t>3.95&&t<4.6)shake=(1-(t-3.95)/.65)*14;if(t>=9.9&&t<10.05)shake=8;
  setCam(ctx,cam,shake,t);
  drawKitchen(ctx,{});
  // gotas/fall slow-mo
  G.slosh=clamp(1-(t-3.95)/1.3,0,1)*(t>3.95?1:0)+(t>5.4&&t<6.6?.7:0);G.wlRise=t>3.95?clamp((t-3.95)/.5,0,1)*6:0;
  // torneira pinga
  const tp=Math.floor(t/1.1);dropAt(ctx,t,tp*1.1,1810,955,{floor:1170});
  // celular em queda / na água
  const falling=t>=PH.t0&&t<6.3;
  if(falling){ctx.save();ctx.translate(ph.x,ph.y);ctx.rotate(ph.rot*D2R);
    if(t>=PH.t1){G.phone.screen='glitch';}
    phoneShape(ctx,G.phone);ctx.restore();
    if(t<PH.t1){ // rastros em câmera lenta
      for(let k=1;k<=4;k++){const pp=phoneFall(t-k*.06,ph0);if(t-k*.06<PH.t0)break;ctx.save();ctx.globalAlpha=.16/k;ctx.translate(pp.x,pp.y);ctx.rotate(pp.rot*D2R);ctx.beginPath();ctx.roundRect(-46,-92,92,184,18);ctx.fillStyle=C.Y;ctx.fill();ctx.restore();}
    }
  }
  drawIAgo(ctx,P,t,G);
  sinkFront(ctx,G,t);
  // bolhas
  if(t>3.95&&t<6.4){for(let i=0;i<9;i++){const bt=3.95+i*.25,dt=t-bt;if(dt<0||dt>1.2)continue;ctx.beginPath();ctx.arc(1700+Math.sin(i*5+dt*4)*30+ (i%3)*14,1235-dt*55,6+rnd(i)*6,0,TAU);ctx.strokeStyle='rgba(255,255,255,.9)';ctx.lineWidth=3;ctx.stroke();}}
  // respingo
  particles(ctx,t,PH.t1,1716,1160,34,10,{v:880,sp:1.9,g:2300,life:1.3,size:11,drop:true,col:'rgba(150,215,250,.95)',ol:true});
  particles(ctx,t,PH.t1+.05,1716,1160,18,80,{v:520,sp:2.6,g:2000,life:1.0,size:7,col:'rgba(255,255,255,.95)'});
  if(t>5.4&&t<6.4)particles(ctx,t,5.4,1712,1190,14,200,{v:420,sp:1.8,g:1800,life:.9,size:8,drop:true,col:'rgba(150,215,250,.95)'});
  // gotas do celular (cena 02)
  if(t>6.6&&t<11){for(let i=0;i<40;i++){const ts=6.7+i*.12;if(t<ts)break;const hh=handWorld(sample(R12,Math.min(ts,9.9)),'R');const dx=(rnd(i)-.5)*34;dropAt(ctx,t>=9.9&&t<10.5?9.9+(ts>9.9?0:0):t,ts>10.5?10.5:ts,hh[0]+dx+18,hh[1]-10,{floor:hh[0]>1590?1166:1240});}}
  // sinais
  if(t>2.2&&t<2.7)sparks(ctx,P.x+60,820,(t-2.2)/.5,120,8);
  if(t>=3.95&&t<4.5)sparks(ctx,1450,880,(t-3.95)/.55,170,10,C.RED);
  [[4.3,'NÃO!',-8,.9,540,700],[4.85,'NÃO!',6,1.05,380,860],[5.4,'NÃO!',-3,1.25,640,1010]].forEach(([ts,s,rot,sc,x,y])=>{const u=(t-ts)/.18;if(u>0&&t<ts+1.3){ctx.save();ctx.translate((rnd(Math.floor(t*30))-.5)*6,(rnd(Math.floor(t*30)+4)-.5)*6);popText(ctx,s,x,y,u,{px:150*sc,rot,col:C.Y});ctx.restore();}});
  const mw=headWorld(P);
  if(t>=7.9&&t<9.85)questionMark(ctx,mw[0]+130,mw[1]-170,(t-8)/.25,70,12);
  if(t>=9.9&&t<10.6){questionMark(ctx,mw[0],mw[1]-215,(t-9.92)/.18,200,-6);sparks(ctx,mw[0],mw[1]-190,(t-9.92)/.5,150,10);}
  ctx.setTransform(1,0,0,1,0,0);
  // vinheta de câmera lenta
  if(slow&&t<4.5){const g=ctx.createRadialGradient(540,960,420,540,960,1150);g.addColorStop(0,'rgba(0,0,0,0)');g.addColorStop(1,'rgba(0,0,0,.55)');ctx.fillStyle=g;ctx.fillRect(0,0,W,H);
    ctx.font=FONT(900,56);ctx.fillStyle='rgba(255,255,255,.85)';ctx.textAlign='center';ctx.fillText('· · ·  EM CÂMERA LENTA  · · ·',540,1760);}
  if(t>=9.9&&t<10.0){ctx.fillStyle='rgba(255,255,255,'+(1-(t-9.9)/.1)*.9+')';ctx.fillRect(0,0,W,H);}
  if(t>=9.95&&t<10.55){ctx.fillStyle='rgba(255,193,7,.0)';}
  // texto "E agora?"
  popText(ctx,'E AGORA?',540,300,(t-9.0)/.2*(t<10.6?1:0),{px:170,rot:-4});
  // legenda de IAgo (ele fala)
  if(t>=9.0&&t<10.6)caption(ctx,'IAgo: “E agora?”',1,1560);
  if(t>=4.0&&t<7.0)caption(ctx,'IAgo: “NÃO, NÃO, NÃO!”',clamp((t-4)/.2,0,1),1560);
  vinheta(ctx,(t-10.6)/1.4);
}
// ---------------- CENA 03 (12-24 s) — arroz ----------------
const R3=compile(P0({x:1020,y:1270,face:-1}),[
 {t:12.0,x:1020,face:-1,lh:[-118,-40],rh:[118,-40],holdR:'phone',rhand:'fist',mouth:'smile',ex:-.6,e:'lin'},
 {t:13.05,x:520,face:-1,e:'lin'},
 {t:13.12,face:1,lean:0,bob:0,lf:[-56,206],rf:[56,206]},
 {t:13.3,lh:[-139,-170],lhand:'open',ex:-.6,ey:.3,mouth:'smile',e:'out'},
 {t:13.9,lh:[-125,-166],holdL:'jar',lhand:'fist',e:'io'},
 {t:14.3,lh:[-92,-112],rh:[-60,-300],rrot:-20,lean:0,ex:-.3,ey:-.4,mouth:'smile',btl:8,btr:8,e:'io'},
 {t:14.7,rh:[-78,-262],rrot:-8,e:'out'},
 {t:14.95,rh:[-82,-258],mouth:'o',mo:.4,ew:.7,bl:1,br:1,btl:-10,btr:-10,ex:.7,ey:-.2,sq:-.05,e:'snap'},
 {t:16.2,lh:[-92,-112],rh:[-80,-262],mouth:'flat',ew:0,bl:.2,br:.2,ex:.6,ey:-.2,sq:0,hr:-6,sweat:.8,e:'io'},
 {t:18.8,rh:[-78,-264],e:'lin'},
 {t:19.3,rh:[-30,-180],lh:[-112,-100],mouth:'frown',eo:.7,bl:.5,br:.5,btl:-18,btr:-18,hr:-10,ex:0,ey:.3,sweat:1,e:'io'},
 {t:21,lh:[-112,-80],rh:[110,-30],holdR:'phone',mouth:'frown',hr:-9,e:'io'},
 {t:23.9,lh:[-112,-80],e:'lin'}
]);
function scene3(ctx,t){
  const P=Object.assign({},sample(R3,t));applyRun(P,t,12.0,13.05,16);
  const cam={cx:t<13.05?mix(900,560,E.io(clamp((t-12)/1.05,0,1))):560+(t>14?Math.sin((t-14)*.5)*0:0),cy:1070,z:t<14.9?1:mix(1,1.12,E.io(clamp((t-14.9)/1.5,0,1))),rot:0};
  if(t>19.2)cam.z=mix(1.12,1.0,E.io(clamp((t-19.2)/1,0,1)));
  setCam(ctx,cam,0,t);
  const po=E.io(clamp((t-13.0)/.5,0,1));
  drawKitchen(ctx,{pantryOpen:po,jarGone:t>=13.9});
  const G={phone:{case:1,screen:'off'},glassFill:.65};
  // poeira de corrida
  if(t<13.05)for(let i=0;i<5;i++){const ts=12.05+i*.2;particles(ctx,t,ts,P.x+60+(ts-12)*0,1485,6,300+i*10,{v:140,sp:1.6,ang:-1,g:-60,life:.6,size:16,col:'rgba(200,196,185,.7)'});}
  drawIAgo(ctx,P,t,G);
  // frases
  if(t>14.95&&t<15.6)sparks(ctx,P.x-50,880,(t-14.95)/.5,150,10);
  const jarPos=[P.x+P.face*P.s*(P.lh[0]),P.y+P.s*(P.lh[1])-30];
  // proibido sobre o pote
  const pu=(t-19.0)/.4;if(t>=19&&t<24)prohibit(ctx,jarPos[0],jarPos[1]+10,115,pu);
  ctx.setTransform(1,0,0,1,0,0);
  // narrador chip
  narr(ctx,t,[[13.5,14.6,'Calma, IAgo!'],[14.6,17.7,'Antes que você transforme seu celular em um risoto,'],[17.7,21.0,'saiba que colocar o aparelho no arroz não é uma boa ideia.'],[21.0,24,'Pequenas partículas podem entrar no conector e causar ainda mais danos.']]);
  // inset macro conector
  if(t>=20.5&&t<24)macro(ctx,t,(t-20.5)/3.5);
  if(t>=19.2&&t<24)banner(ctx,'NÃO USE ARROZ',(t-19.2)/.35);
}
function narr(ctx,t,list){
  for(const [a,b,s] of list){if(t>=a&&t<b){const u=Math.min((t-a)/.15,(b-t)/.15,1);caption(ctx,s,u,1560);
    ctx.save();ctx.globalAlpha=clamp(u,0,1);ctx.font=FONT(900,30);ctx.textAlign='left';ctx.fillStyle=C.BK;ctx.beginPath();ctx.roundRect(70,1500,228,48,24);ctx.fill();ctx.fillStyle=C.Y;ctx.fillText('🎙 NARRADOR'.replace('🎙','●'),92,1534);ctx.restore();}}
}
function macro(ctx,t,u){
  const cx=540,cy=640,r=300,s=E.back(clamp(u*6,0,1));
  ctx.save();ctx.translate(cx,cy);ctx.scale(s,s);
  ctx.beginPath();ctx.arc(0,0,r,0,TAU);ctx.fillStyle='#10161c';ctx.fill();ctx.save();ctx.clip();
  // grade de fundo
  ctx.strokeStyle='rgba(255,193,7,.12)';ctx.lineWidth=2;for(let i=-8;i<=8;i++){ctx.beginPath();ctx.moveTo(i*40,-r);ctx.lineTo(i*40,r);ctx.moveTo(-r,i*40);ctx.lineTo(r,i*40);ctx.stroke();}
  // borda do celular + conector USB-C ampliado
  ctx.beginPath();ctx.roundRect(-r,70,2*r,r,[0,0,0,0]);ctx.fillStyle='#6f7a86';ctx.fill();ctx.fillRect(-r,60,2*r,14);
  ctx.beginPath();ctx.roundRect(-120,110,240,70,35);fillStroke(ctx,'#050505',8);
  ctx.beginPath();ctx.roundRect(-84,134,168,22,11);ctx.fillStyle='#3a3a3a';ctx.fill();
  for(let i=0;i<8;i++){ctx.fillStyle=C.Y;ctx.fillRect(-70+i*18,140,8,10);}
  // grãos/partículas entrando
  const n=36;for(let i=0;i<n;i++){const ph=(u*2.2+rnd(i))%1,sx=-250+rnd(i+3)*500,sy=-230-rnd(i+7)*60,ex=(rnd(i+11)-.5)*120,ey=140;
    const k=E.in(ph);const x=mix(sx,ex,k),y=mix(sy,ey,k)+Math.sin(ph*9+i)*10;ctx.save();ctx.translate(x,y);ctx.rotate(ph*7+i);ctx.beginPath();ctx.ellipse(0,0,13,5,0,0,TAU);ctx.fillStyle='#f6f1e2';ctx.fill();ctx.lineWidth=2.5;ctx.strokeStyle='#8a826d';ctx.stroke();ctx.restore();}
  // acúmulo no conector
  const fill=clamp(u*1.3,0,1);ctx.fillStyle='#efe9d8';for(let i=0;i<Math.floor(fill*14);i++){ctx.beginPath();ctx.ellipse(-80+i*12,150+Math.sin(i)*5,9,4.5,0,0,TAU);ctx.fill();}
  if(u>.55){ctx.font=FONT(900,46);ctx.textAlign='center';ctx.fillStyle=C.RED;ctx.fillText('ENTUPIU!',0,-190);}
  ctx.restore();
  ctx.beginPath();ctx.arc(0,0,r,0,TAU);ctx.lineWidth=14;ctx.strokeStyle=C.Y;ctx.stroke();ctx.lineWidth=5;ctx.strokeStyle=C.BK;ctx.beginPath();ctx.arc(0,0,r+10,0,TAU);ctx.stroke();
  ctx.font=FONT(900,34);ctx.textAlign='center';ctx.fillStyle=C.BK;ctx.beginPath();ctx.roundRect(-150,r-10,300,52,26);ctx.fillStyle=C.Y;ctx.fill();ctx.fillStyle=C.BK;ctx.fillText('ZOOM NO CONECTOR',0,r+28);
  ctx.restore();
}
// ---------------- CENA 04 (24-35) ----------------
const R4=compile(P0({x:760,y:1270}),[
 {t:24,lh:[-118,-50],rh:[118,-50],holdR:'phone',rhand:'fist',mouth:'frown',eo:.8,btl:-10,btr:-10,hr:-6,sweat:.5,ex:.4,ey:.7},
 {t:24.7,rh:[85,-215],lh:[-78,-200],lhand:'open',ex:.4,ey:.8,mouth:'flat',hr:-3,sweat:0,e:'io'},
 {t:25.8,lh:[-48,-206],e:'io'},
 {t:26.4,lh:[-48,-206],e:'lin'},
 {t:26.6,lh:[-52,-204],bob:-4,e:'out'},
 {t:27.3,lh:[-110,-120],lhand:'fist',mouth:'smile',ex:.2,ey:.3,bl:.2,br:.2,btl:0,btr:0,hr:0,e:'io'},
 {t:29.0,rh:[100,-200],lh:[-110,-110],ex:0,ey:.5,mouth:'smile',hr:0,e:'io'},
 {t:30.1,lh:[-30,-220],lhand:'open',ey:.7,mouth:'flat',e:'io'},
 {t:30.6,lh:[-20,-215],rh:[110,-210],btl:8,btr:8,e:'lin'},
 {t:30.95,lh:[-34,-218],rh:[112,-212],e:'lin'},
 {t:31.12,lh:[-120,-150],lhand:'fist',rh:[100,-205],ew:.6,mouth:'o',mo:.5,bl:.7,br:.7,btl:0,btr:0,sq:-.04,e:'snap'},
 {t:32.2,lh:[-130,-110],rh:[100,-205],holdR:'phoneBack',ew:0,mouth:'smile',bl:.2,br:.2,hr:-3,ex:.3,ey:.5,sq:0,e:'io'},
 {t:34.9,lh:[-130,-90],rh:[104,-200],e:'lin'}
]);
function scene4(ctx,t){
  const P=Object.assign({},sample(R4,t));
  const caseOff=t>=31.12;
  const G={phone:{case:caseOff?0:1,screen:t<25.8?'glitch':(t<27?'pow':'off'),gl:Math.floor(t*10)}};
  setCam(ctx,{cx:t<30?740:mix(740,800,E.io(clamp((t-30)/1.5,0,1))),cy:1070,z:t<24.8?1:mix(1,1.12,E.io(clamp((t-24.8)/1.2,0,1))),rot:0},0,t);
  drawKitchen(ctx,{});
  if(t>=31.12&&t<31.12+2){const dt=t-31.12;const sx=P.x+P.s*100-20,sy=P.y+P.s*(-205)-40;let x=sx-300*E.out(clamp(dt/.7,0,1)),y=sy+ (dt<.3?-120*Math.sin(dt/.3*Math.PI/2):-120+ (dt-.3)*(dt-.3)*2300*0.5*1.0);y=Math.min(y,1190);const rot=-90*dt*2;
    ctx.save();ctx.translate(x,y);ctx.rotate(rot*D2R*(y>=1190?0:1));ctx.beginPath();ctx.roundRect(-46,-92,92,184,18);ctx.lineWidth=16;ctx.strokeStyle=C.BK;ctx.stroke();ctx.lineWidth=8;ctx.strokeStyle=C.Y;ctx.stroke();ctx.restore();}
  drawIAgo(ctx,P,t,G);
  const dt=t;
  if(t>31.1&&t<31.6)sparks(ctx,P.x+120,P.y-250,(t-31.1)/.5,100,8);
  ctx.setTransform(1,0,0,1,0,0);
  narr(ctx,t,[[24.5,29.4,'Primeiro, retire o celular da água e desligue-o, caso ainda esteja ligado.'],[29.6,35,'Não tente ligá-lo novamente e, principalmente, não conecte o carregador.']]);
  if(t>=26.6&&t<29.2)powerIcon(ctx,540,470,95,(t-26.6)/.3);
  if(t>=29.4&&t<35){const u=(t-29.4)/.35;ctx.save();ctx.translate(300,470);ctx.scale(.62,.62);charger(ctx,0,0,u,t);bigX(ctx,10,30,92,(t-29.9)/.25);ctx.restore();ctx.save();ctx.font=FONT(900,48);ctx.fillStyle=C.WH;ctx.textAlign='center';ctx.lineWidth=10;ctx.strokeStyle=C.BK;ctx.strokeText('NÃO CARREGUE',730,480);ctx.fillText('NÃO CARREGUE',730,480);ctx.restore();}
  banner(ctx,'1. DESLIGUE O CELULAR',(t-24.4)/.35);
}
// ---------------- CENA 05 (35-46) ----------------
const R5=compile(P0({x:1000,y:1270}),[
 {t:35,lh:[-130,-90],rh:[104,-200],holdR:'phoneBack',holdL:'cloth',lhand:'fist',ex:.3,ey:.5,mouth:'smile'},
 {t:35.8,lh:[-60,-215],rh:[80,-200],holdR:'phoneBack',e:'io'},
 {t:36.2,lh:[-35,-215],mouth:'smile',e:'lin'},
 {t:36.5,lh:[-65,-198],e:'lin'},{t:36.8,lh:[-30,-218],e:'lin'},{t:37.1,lh:[-65,-198],e:'lin'},{t:37.4,lh:[-30,-218],e:'lin'},
 {t:37.7,lh:[-65,-198],e:'lin'},{t:38.0,lh:[-30,-218],e:'lin'},{t:38.3,lh:[-65,-198],e:'lin'},{t:38.6,lh:[-30,-218],e:'lin'},{t:38.9,lh:[-60,-208],e:'lin'},
 {t:39.6,holdR:'phone',lh:[-70,-170],rh:[90,-190],e:'io'},
 {t:40.4,lh:[-70,-170],rh:[92,-190],mouth:'smile',ex:.3,e:'lin'},
 {t:41.2,rh:[190,-40],lean:14,holdR:'phone',ex:.8,ey:.6,e:'io'},
 {t:41.9,rh:[196,-30],holdR:'',lean:12,e:'lin'},
 {t:42.4,rh:[130,-90],lean:2,lhand:'fist',e:'out'},
 {t:43.2,rh:[120,-40],lh:[-120,-40],holdL:'',lean:0,ex:.2,ey:.1,bl:.3,br:.3,mouth:'smile',e:'io'},
 {t:44.2,lh:[-150,-190],lhand:'fist',rh:[120,-40],mouth:'open',mo:.4,bl:.5,br:.5,e:'out'},
 {t:45.9,lh:[-150,-195],e:'lin'}
]);
function airflow(ctx,t,x,y,alpha){
  ctx.save();ctx.globalAlpha=alpha;ctx.lineCap='round';
  for(let i=0;i<5;i++){const ph=((t*.7+i*.2)%1),yy=y+i*34-70,xx=x-160+ph*320;ctx.beginPath();ctx.moveTo(xx-70,yy+Math.sin(ph*6+i)*10);ctx.bezierCurveTo(xx-30,yy-24,xx+20,yy+24,xx+70,yy+Math.sin(ph*6+i+1)*12);ctx.strokeStyle=i%2?'#ffffff':C.BL;ctx.lineWidth=10;ctx.globalAlpha=alpha*Math.sin(ph*Math.PI);ctx.stroke();}
  ctx.restore();
}
function scene5(ctx,t){
  const P=Object.assign({},sample(R5,t));
  const G={phone:{case:0,screen:'off'},phoneRot:0};
  setCam(ctx,{cx:t<41?950:mix(950,1080,E.io(clamp((t-41)/1.4,0,1))),cy:1070,z:t<36?1.0:mix(1.0,1.12,E.io(clamp((t-35.5)/1,0,1))),rot:0},0,t);
  drawKitchen(ctx,{});
  // celular encostado no backsplash (após 41.9)
  const stand=[1250,1250-92-4];
  if(t>=41.9){const u=E.out(clamp((t-41.9)/.3,0,1));ctx.save();ctx.translate(stand[0],stand[1]-(1-u)*18);ctx.rotate(-6*D2R);phoneShape(ctx,{case:0,screen:'off'});ctx.restore();
    airflow(ctx,t,stand[0]-20,stand[1]-20,clamp((t-42.3)/.5,0,1)*.9);}
  drawIAgo(ctx,P,t,G);
  // gotas do celular durante secagem
  if(t>35.6&&t<41.4)for(let i=0;i<24;i++){const ts=35.7+i*.22;if(t<ts)break;const hh=handWorld(sample(R5,Math.min(ts,41.2)),'R');dropAt(ctx,t,ts,hh[0]+(rnd(i)-.5)*40+10,hh[1]-60,{floor:1240});}
  if(t>=36.2&&t<39)particles(ctx,t,36.2+Math.floor((t-36.2)/.3)*.3,P.x-60,P.y-290,5,Math.floor((t-36.2)/.3)*7,{v:160,sp:2.2,g:900,life:.5,size:6,drop:true,ol:true});
  if(t>=42.2&&t<43.1)sparks(ctx,P.x+170,P.y-150,(t-42.2)/.8,120,8);
  if(t>=44.3&&t<45.2)sparks(ctx,P.x,P.y-390,(t-44.3)/.9,160,10);
  ctx.setTransform(1,0,0,1,0,0);
  narr(ctx,t,[[35.4,41.1,'Retire a capinha, seque a parte externa com um pano macio'],[41.3,46,'e deixe o aparelho em um ambiente seco e ventilado.']]);
  banner(ctx,'2. SEQUE POR FORA',(t-35.2)/.35);
}
// ---------------- CENA 06 (46-57) ----------------
const R6=compile(P0({x:900,y:1270}),[
 {t:46,lh:[-120,-40],rh:[120,-40],mouth:'smile',ex:.4,ey:.4},
 {t:46.8,rh:[168,-26],rhand:'open',ex:.8,ey:.4,lean:6,e:'io'},
 {t:47.4,rh:[170,-24],holdR:'dryer',rhand:'fist',lean:6,e:'lin'},
 {t:48.1,rh:[185,-112],rrot:8,lean:0,ex:.9,ey:.1,mouth:'smile',btl:14,btr:14,bl:.2,br:.2,e:'io'},
 {t:49.0,rh:[196,-114],rrot:14,mouth:'open',mo:.2,e:'out'},
 {t:49.35,e:'lin'},
 {t:49.5,rh:[150,-110],holdR:'',rhand:'open',rrot:0,lh:[-130,-170],lhand:'open',ew:.9,mouth:'o',mo:.7,bl:1,br:1,btl:-12,btr:-12,sq:-.04,hr:-6,ex:.9,ey:-.2,e:'snap'},
 {t:50.3,rh:[120,-100],lh:[-120,-100],sq:0,ex:0,ey:.2,mouth:'frown',e:'io'},
 {t:51.5,lh:[-120,-40],rh:[120,-40],mouth:'smile',ew:0,bl:.4,br:.4,btl:0,btr:0,hr:0,e:'io'},
 {t:54,lh:[-150,-190],lhand:'point',rh:[130,-60],mouth:'open',mo:.2,bl:.5,br:.5,hr:-4,e:'io'},
 {t:56.9,lh:[-150,-195],e:'lin'}
]);
function iconDryer(ctx){ctx.save();ctx.scale(.85,.85);ctx.rotate(.1);dryer(ctx);ctx.restore();}
function iconOven(ctx){ctx.beginPath();ctx.roundRect(-70,-62,140,124,16);fillStroke(ctx,C.DG,7);ctx.beginPath();ctx.roundRect(-52,-26,104,70,10);fillStroke(ctx,'#ff9f1a',5);ctx.fillStyle='#fff';[-40,-14,12,38].forEach(x=>{ctx.beginPath();ctx.arc(x,-44,7,0,TAU);ctx.fill();});}
function iconPin(ctx){ctx.save();ctx.rotate(-.7);ctx.beginPath();ctx.moveTo(0,-76);ctx.lineTo(10,48);ctx.lineTo(-10,48);ctx.closePath();fillStroke(ctx,C.GR,6);ctx.beginPath();ctx.roundRect(-16,48,32,24,8);fillStroke(ctx,C.RED,5);ctx.restore();}
function phoneInside(ctx,t,u){
  const s=E.back(clamp(u*5,0,1));ctx.save();ctx.translate(540,640);ctx.scale(s*.72,s*.72);
  ctx.beginPath();ctx.roundRect(-190,-300,380,600,50);fillStroke(ctx,'#1d2a1f',10,C.Y);
  ctx.beginPath();ctx.roundRect(-160,-270,320,540,30);ctx.fillStyle='#0f6b3c';ctx.fill();
  ctx.strokeStyle='#d4af37';ctx.lineWidth=3;for(let i=0;i<8;i++){ctx.beginPath();ctx.moveTo(-150+i*40,-260);ctx.lineTo(-150+i*40,-120+i*10);ctx.lineTo(-100+i*30,-60);ctx.stroke();}
  [[-70,-190,110,80],[40,-130,80,70],[-110,-50,70,60]].forEach((c,i)=>{ctx.beginPath();ctx.roundRect(c[0],c[1],c[2],c[3],8);fillStroke(ctx,'#2b2b2b',4);ctx.fillStyle='#777';ctx.fillRect(c[0]+8,c[1]+8,10,10);});
  ctx.beginPath();ctx.roundRect(-120,60,240,170,14);fillStroke(ctx,'#bfc7cf',5);ctx.font=FONT(900,26);ctx.fillStyle=C.BK;ctx.textAlign='center';ctx.fillText('BATERIA',0,150);
  // gotículas de umidade
  for(let i=0;i<14;i++){const px=-140+rnd(i)*280,py=-250+rnd(i+30)*480,r=8+rnd(i+9)*12,pu=clamp(u*3-rnd(i)*1.2,0,1);if(pu<=0)continue;ctx.save();ctx.translate(px,py+Math.sin(t*2+i)*2);ctx.scale(pu,pu);ctx.beginPath();ctx.moveTo(0,-r*1.6);ctx.quadraticCurveTo(r*1.2,r*.2,0,r*1.1);ctx.quadraticCurveTo(-r*1.2,r*.2,0,-r*1.6);fillStroke(ctx,'rgba(110,200,250,.95)',2.5);ctx.restore();}
  ctx.font=FONT(900,38);ctx.fillStyle=C.BK;ctx.beginPath();ctx.roundRect(-210,310,420,70,22);ctx.fillStyle=C.Y;ctx.fill();ctx.lineWidth=6;ctx.strokeStyle=C.BK;ctx.stroke();ctx.fillStyle=C.BK;ctx.fillText('UMIDADE POR DENTRO',0,355);
  ctx.restore();
}
function giantHand(ctx,x,y,rot){ctx.save();ctx.translate(x,y);ctx.rotate(rot*D2R);
  ctx.beginPath();ctx.roundRect(60,-60,260,120,30);fillStroke(ctx,C.Y,8); // manga
  ctx.beginPath();ctx.roundRect(30,-52,48,104,14);fillStroke(ctx,C.WH,7);
  ctx.beginPath();ctx.ellipse(-20,0,52,46,0,0,TAU);fillStroke(ctx,C.SK,7);
  for(let i=-1;i<=1;i++){ctx.beginPath();ctx.ellipse(-62,i*26,32,15,0,0,TAU);fillStroke(ctx,C.SK,6);}
  ctx.restore();}
function scene6(ctx,t){
  const P=Object.assign({},sample(R6,t));
  const G={};
  setCam(ctx,{cx:t<49?960:mix(960,1080,E.io(clamp((t-49)/1.5,0,1))),cy:1070,z:t<46.6?1:mix(1,1.1,E.io(clamp((t-46.5)/1,0,1))),rot:0},0,t);
  drawKitchen(ctx,{});
  // secador sobre o balcão
  if(t<47.3){ctx.save();ctx.translate(1100,1196);ctx.scale(-1,1);ctx.rotate(-.12);dryer(ctx);ctx.restore();}
  // celular encostado
  ctx.save();ctx.translate(1250,1154);ctx.rotate(-6*D2R);phoneShape(ctx,{case:0,screen:'off'});ctx.restore();
  drawIAgo(ctx,P,t,G);
  // mão que surge de cima e leva o secador
  if(t>=48.8&&t<50.4){const hp=handWorld(sample(R6,49.35),'R');const dx=hp[0]+60,dy=hp[1]-52;const u=E.out(clamp((t-48.8)/.5,0,1)),v=E.in(clamp((t-49.5)/.6,0,1));
    const hy=mix(-300,dy,u)-v*900;
    ctx.save();ctx.translate(dx,hy);ctx.scale(-1,1);ctx.rotate(-.15);dryer(ctx);ctx.restore();
    giantHand(ctx,dx+20,hy-30,-90);}
  if(t>=49.5&&t<50.1)sparks(ctx,P.x,P.y-400,(t-49.5)/.6,150,10);
  ctx.setTransform(1,0,0,1,0,0);
  narr(ctx,t,[[46.4,51.7,'Nada de secador, forno ou objetos dentro do conector.'],[51.9,57,'E lembre-se: parecer seco por fora não significa estar seco por dentro.']]);
  // ícones proibidos
  const items=[[210,iconDryer,51.0],[540,iconOven,51.5],[870,iconPin,52.0]];
  if(t>=51&&t<53.9)items.forEach(([x,fn,t0])=>{const u=(t-t0)/.3;if(u<=0)return;ctx.save();ctx.translate(x,470);const s=E.back(clamp(u,0,1));ctx.scale(s*.9,s*.9);fn(ctx);ctx.restore();prohibit(ctx,x,470,100,u);});
  if(t>=51&&t<53.9){ctx.font=FONT(900,44);ctx.textAlign='center';ctx.lineWidth=9;ctx.strokeStyle=C.BK;[['SECADOR',210],['FORNO',540],['OBJETOS',870]].forEach(([s,x])=>{ctx.strokeText(s,x,610);ctx.fillStyle=C.WH;ctx.fillText(s,x,610);});}
  if(t>=54)phoneInside(ctx,t,(t-54)/3);
  banner(ctx,'NADA DE SECADOR',(t-46.4)/.35*(t<51?1:0));
  if(t>=51)banner(ctx,'NÃO FAÇA ISSO',(t-51)/.35*(t<54?1:0));
}
// ---------------- ENCERRAMENTO PROVISÓRIO (57-60) ----------------
function sceneEnd(ctx,t){
  const u=(t-57)/3;
  ctx.fillStyle=C.BK;ctx.fillRect(0,0,W,H);
  ctx.save();ctx.translate(540,900);ctx.rotate(t*.25);for(let i=0;i<20;i++){ctx.rotate(TAU/20);ctx.beginPath();ctx.moveTo(0,0);ctx.lineTo(1500,-70);ctx.lineTo(1500,70);ctx.fillStyle=i%2?'#161616':'#202020';ctx.fill();}ctx.restore();
  ctx.beginPath();ctx.arc(540,900,420,0,TAU);ctx.fillStyle=C.Y;ctx.fill();ctx.lineWidth=14;ctx.strokeStyle=C.BK;ctx.stroke();
  const P=Object.assign({},BASE_POSE,{x:540,y:1180,s:1.55,mouth:'open',mo:.3+.3*Math.sin(t*9),rh:[150,-250],rhand:'fist',lh:[-125,-30],bl:.4,br:.4,hr:-3,bob:Math.sin(t*5)*-4});
  P.rhand='fist';drawIAgo(ctx,P,t,{});
  ctx.font=FONT(900,150);ctx.textAlign='center';ctx.textBaseline='middle';ctx.lineJoin='round';
  const txt=[['IA',C.Y],['gora',C.WH],['?',C.Y]];ctx.save();ctx.translate(540,1520);ctx.rotate(-3*D2R);const ws=txt.map(a=>ctx.measureText(a[0]).width),tot=ws.reduce((a,b)=>a+b,0);let x=-tot/2;ctx.textAlign='left';
  txt.forEach((a,i)=>{ctx.lineWidth=36;ctx.strokeStyle=C.BK;ctx.strokeText(a[0],x,0);ctx.fillStyle=a[1];ctx.fillText(a[0],x,0);x+=ws[i];});ctx.restore();
  ctx.font=FONT(800,46);ctx.textAlign='center';ctx.fillStyle=C.WH;ctx.fillText('Um problema. Uma pergunta. Uma ',540,1680);
  ctx.fillStyle=C.Y;ctx.fillText('solução.',540,1740);
  ctx.font=FONT(700,28,'normal');ctx.fillStyle='rgba(255,255,255,.45)';ctx.fillText('[ENCERRAMENTO PROVISÓRIO — aguardando roteiro final]',540,1860);
  if(t<57.3)ctx.fillStyle='rgba(255,193,7,'+(1-(t-57)/.3)+')',ctx.fillRect(0,0,W,H);
}
// ---------------- câmera / transições / render principal ----------------
function setCam(ctx,cam,shake,t){
  ctx.setTransform(1,0,0,1,0,0);
  const sx=shake?(rnd(Math.floor(t*60))-.5)*shake:0,sy=shake?(rnd(Math.floor(t*60)+9)-.5)*shake:0;
  ctx.translate(W/2+sx,H/2+sy);ctx.scale(cam.z,cam.z);ctx.rotate((cam.rot||0)*D2R);ctx.translate(-cam.cx,-cam.cy);
}
function wipe(ctx,t,tb){
  const d=.55,u=(t-(tb-d/2))/d;if(u<=0||u>=1)return;
  const x=mix(-1500,W+1500,u);ctx.save();
  ctx.beginPath();ctx.moveTo(x-1500+260,-100);ctx.lineTo(x+260,-100);ctx.lineTo(x-260,H+100);ctx.lineTo(x-1500-260,H+100);ctx.closePath();ctx.fillStyle=C.Y;ctx.fill();
  ctx.beginPath();ctx.moveTo(x-1500+260-110,-100);ctx.lineTo(x-1500+260,-100);ctx.lineTo(x-1500-260,H+100);ctx.lineTo(x-1500-260-110,H+100);ctx.closePath();ctx.fillStyle=C.BK;ctx.fill();
  ctx.restore();
}
function render(ctx,t){
  ctx.setTransform(1,0,0,1,0,0);ctx.fillStyle=C.BK;ctx.fillRect(0,0,W,H);
  if(t<12)scene12(ctx,t);
  else if(t<24)scene3(ctx,t);
  else if(t<35)scene4(ctx,t);
  else if(t<46)scene5(ctx,t);
  else if(t<57)scene6(ctx,t);
  else sceneEnd(ctx,t);
  ctx.setTransform(1,0,0,1,0,0);
  [24,35,46,57].forEach(b=>wipe(ctx,t,b));
}
