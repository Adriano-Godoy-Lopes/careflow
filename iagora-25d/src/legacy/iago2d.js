const MODE={overlay:false,full:false};const CAP={};
// ===== IAgora? EP001 — engine: helpers, keyframes, personagem IAgo (partes vetoriais articuladas) =====
const W=1080,H=1920,TAU=Math.PI*2,D2R=Math.PI/180;
const C={Y:'#FFC107',BK:'#0D0D0D',DG:'#2E2E2E',GR:'#BDBDBD',WH:'#FFFFFF',SK:'#FCE4D6',H1:'#3B231A',H2:'#6B3E2E',RED:'#E5303B',BL:'#7FD1F5'};
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
const E={lin:u=>u,io:u=>u<.5?4*u*u*u:1-Math.pow(-2*u+2,3)/2,out:u=>1-Math.pow(1-u,3),in:u=>u*u*u,
  back:u=>1+2.7*Math.pow(u-1,3)+1.7*Math.pow(u-1,2),hold:u=>u<1?0:1,
  snap:u=>1-Math.pow(1-u,5)};
const rnd=(i)=>{const s=Math.sin(i*127.1+311.7)*43758.5453;return s-Math.floor(s)};
function lerpV(a,b,u){
  if(Array.isArray(a))return a.map((v,i)=>v+(b[i]-v)*u);
  if(typeof a==='number')return a+(b-a)*u;
  return u<1?a:b;
}
function compile(base,frames){
  const out=[];let prev=base;
  for(const f of frames){const m=Object.assign({},prev,f);out.push(m);prev=m;}
  return out;
}
function sample(R,t){
  if(t<=R[0].t)return R[0];
  if(t>=R[R.length-1].t)return R[R.length-1];
  let i=0;while(R[i+1].t<=t)i++;
  const a=R[i],b=R[i+1],u=(t-a.t)/(b.t-a.t),eu=(E[b.e||'io'])(u),o={};
  for(const k in b)o[k]=(k==='t'||k==='e')?b[k]:lerpV(a[k],b[k],eu);
  return o;
}
// ---------- desenho utilitário ----------
function stroke2(ctx,path,w,col,ol=7){
  ctx.lineCap='round';ctx.lineJoin='round';
  ctx.strokeStyle=C.BK;ctx.lineWidth=w+ol*2;path();ctx.stroke();
  ctx.strokeStyle=col;ctx.lineWidth=w;path();ctx.stroke();
}
function rr(ctx,x,y,w,h,r){ctx.beginPath();ctx.roundRect(x,y,w,h,r);}
function fillStroke(ctx,fill,lw=7,stk=C.BK){ctx.fillStyle=fill;ctx.fill();if(lw){ctx.lineWidth=lw;ctx.strokeStyle=stk;ctx.lineJoin='round';ctx.stroke();}}
function ik(root,tg,l1,l2,side){
  let dx=tg[0]-root[0],dy=tg[1]-root[1],d=Math.hypot(dx,dy);
  const maxd=l1+l2-0.5;
  if(d>maxd){dx*=maxd/d;dy*=maxd/d;d=maxd;}
  d=Math.max(d,Math.abs(l1-l2)+1);
  const base=Math.atan2(dy,dx),A=Math.acos(clamp((l1*l1+d*d-l2*l2)/(2*l1*d),-1,1));
  const c=[1,-1].map(s=>[root[0]+l1*Math.cos(base+s*A),root[1]+l1*Math.sin(base+s*A)]);
  const sc=p=>side*(p[0]-root[0])+0.6*(p[1]-root[1]);
  const el=sc(c[0])>sc(c[1])?c[0]:c[1];
  return {elbow:el,end:[root[0]+dx,root[1]+dy]};
}
// ---------- personagem ----------
const BASE_POSE={t:0,x:540,y:1270,s:1.15,face:1,lean:0,sq:0,hdx:0,hdy:0,hr:0,
  ex:0,ey:0,eo:1,ew:0,bl:0,br:0,btl:0,btr:0,mouth:'smile',mo:0,sweat:0,
  lh:[-108,6],rh:[108,6],lrot:0,rrot:0,lf:[-56,206],rf:[56,206],hold:'',holdL:'',holdR:'',lhand:'fist',rhand:'fist',bob:0,flip:0};
function drawEye(ctx,side,P,blink){
  const x=side*44,y=-2;
  const o=clamp(P.eo*blink,0,1.2);
  if(P.ew>0.05){
    const w=26+P.ew*16,h=(32+P.ew*18)*Math.max(o,.08);
    ctx.beginPath();ctx.ellipse(x,y,w,h,0,0,TAU);fillStroke(ctx,C.WH,6);
    const px=x+P.ex*10,py=y+P.ey*10;
    ctx.beginPath();ctx.ellipse(px,py,Math.max(5,13-P.ew*3),Math.max(4,16*Math.min(1,o*1.2)),0,0,TAU);ctx.fillStyle=C.BK;ctx.fill();
    ctx.beginPath();ctx.arc(px-4,py-5,4,0,TAU);ctx.fillStyle=C.WH;ctx.fill();
  }else{
    const px=x+P.ex*9,py=y+P.ey*9,h=Math.max(2.5,25*o);
    ctx.beginPath();ctx.ellipse(px,py,15.5,h,0,0,TAU);ctx.fillStyle=C.BK;ctx.fill();
    if(o>.35){ctx.beginPath();ctx.arc(px-5,py-h*.35,4.8,0,TAU);ctx.fillStyle=C.WH;ctx.fill();}
  }
}
function drawBrow(ctx,side,raise,tilt,P){
  const cy=-48-raise*16;
  const ox=side*74,ix=side*13;
  const oy=cy-Math.sin(tilt*D2R)*-26*0 + (-tilt*0.0);
  const iy=cy+Math.sin(tilt*D2R)*30,oy2=cy-Math.sin(tilt*D2R)*8;
  ctx.beginPath();ctx.moveTo(ox,oy2);ctx.quadraticCurveTo(side*42,Math.min(iy,oy2)-7-raise*2,ix,iy);
  ctx.lineCap='round';ctx.strokeStyle=C.H1;ctx.lineWidth=15;
  ctx.save();ctx.strokeStyle=C.BK;ctx.lineWidth=22;ctx.stroke();ctx.restore();ctx.stroke();
}
function drawMouth(ctx,P,t){
  const y=48,m=P.mouth,o=clamp(P.mo,0,1);
  ctx.lineCap='round';ctx.lineJoin='round';
  if(m==='smile'){ctx.beginPath();ctx.moveTo(-26,y-4);ctx.quadraticCurveTo(0,y+20,26,y-4);ctx.strokeStyle=C.BK;ctx.lineWidth=7;ctx.stroke();}
  else if(m==='flat'){ctx.beginPath();ctx.moveTo(-18,y+4);ctx.lineTo(18,y+4);ctx.strokeStyle=C.BK;ctx.lineWidth=7;ctx.stroke();}
  else if(m==='frown'){ctx.beginPath();ctx.moveTo(-26,y+14);ctx.quadraticCurveTo(0,y-10,26,y+14);ctx.strokeStyle=C.BK;ctx.lineWidth=7;ctx.stroke();}
  else if(m==='wavy'){ctx.beginPath();ctx.moveTo(-28,y+6);ctx.bezierCurveTo(-14,y-8,-6,y+16,6,y+2);ctx.bezierCurveTo(14,y-6,20,y+8,28,y);ctx.strokeStyle=C.BK;ctx.lineWidth=7;ctx.stroke();}
  else if(m==='o'){ctx.beginPath();ctx.ellipse(0,y+6,13+o*6,16+o*10,0,0,TAU);fillStroke(ctx,'#7a1f2b',5);}
  else{ // 'open' / fala
    const w=30+o*10,h=6+o*34;
    ctx.beginPath();ctx.moveTo(-w,y-8);ctx.quadraticCurveTo(0,y-4,w,y-8);ctx.quadraticCurveTo(w*.9,y-8+h*1.3,0,y-8+h*1.3);ctx.quadraticCurveTo(-w*.9,y-8+h*1.3,-w,y-8);
    fillStroke(ctx,'#B3263A',6);
    ctx.save();ctx.clip();
    ctx.fillStyle='#FF8095';ctx.beginPath();ctx.ellipse(0,y-8+h*1.3,w*.6,h*.45,0,0,TAU);ctx.fill();
    if(m==='open'||m==='grit'){ctx.fillStyle=C.WH;ctx.fillRect(-w,y-9,w*2,Math.min(9,h*.35));}
    ctx.restore();
  }
}
function drawHair(ctx){
  const pts=[[-120,12],[-128,-40],[-152,-72],[-118,-86],[-137,-128],[-96,-112],[-82,-154],[-50,-123],[-30,-174],[-4,-126],[30,-168],[46,-121],[86,-152],[82,-106],[127,-118],[108,-80],[142,-56],[118,-24],[122,12],
    [102,-14],[92,-48],[70,-64],[44,-46],[22,-72],[-4,-44],[-30,-74],[-56,-50],[-82,-64],[-100,-30],[-104,6]];
  ctx.beginPath();pts.forEach((p,i)=>i?ctx.lineTo(p[0],p[1]):ctx.moveTo(p[0],p[1]));ctx.closePath();
  fillStroke(ctx,C.H1,7);
  ctx.strokeStyle=C.H2;ctx.lineWidth=6;ctx.lineCap='round';
  [[[-100,-80],[-80,-120]],[[-20,-120],[-8,-150]],[[60,-112],[80,-135]],[[-60,-78],[-48,-100]],[[98,-92],[116,-100]]].forEach(l=>{ctx.beginPath();ctx.moveTo(...l[0]);ctx.lineTo(...l[1]);ctx.stroke();});
}
function drawHead(ctx,P,t,blink){
  ctx.save();
  ctx.translate(P.hdx,-296+P.hdy);ctx.rotate(P.hr*D2R);
  // cabelo de trás
  ctx.beginPath();ctx.ellipse(0,-6,122,110,0,0,TAU);fillStroke(ctx,C.H1,7);
  // orelhas
  [-1,1].forEach(s=>{ctx.beginPath();ctx.ellipse(s*112,14,18,24,0,0,TAU);fillStroke(ctx,C.SK,6);});
  // rosto
  ctx.beginPath();ctx.ellipse(0,4,116,106,0,0,TAU);fillStroke(ctx,C.SK,7);
  // bochecha/nariz
  ctx.beginPath();ctx.moveTo(-4,26);ctx.quadraticCurveTo(0,32,6,26);ctx.strokeStyle='#d9a98f';ctx.lineWidth=4;ctx.lineCap='round';ctx.stroke();
  drawEye(ctx,-1,P,blink);drawEye(ctx,1,P,blink);
  drawBrow(ctx,-1,P.bl,P.btl,P);drawBrow(ctx,1,P.br,P.btr,P);
  drawMouth(ctx,P,t);
  if(P.sweat>0.02){ // gota de suor
    const a=P.sweat;ctx.save();ctx.translate(92,-52+(1-a)*-6);ctx.scale(a,a);
    ctx.beginPath();ctx.moveTo(0,-26);ctx.quadraticCurveTo(22,6,0,16);ctx.quadraticCurveTo(-22,6,0,-26);fillStroke(ctx,C.BL,5);ctx.restore();
  }
  drawHair(ctx);
  ctx.restore();
}
function drawHand(ctx,p,kind,side,rot){
  ctx.save();ctx.translate(p[0],p[1]);ctx.rotate((rot||0)*D2R);
  if(kind==='open'){
    ctx.beginPath();ctx.ellipse(0,6,26,32,0,0,TAU);fillStroke(ctx,C.SK,6);
    for(let i=-1;i<=1;i++){ctx.beginPath();ctx.moveTo(i*9,16);ctx.lineTo(i*9,36);ctx.strokeStyle=C.BK;ctx.lineWidth=4;ctx.stroke();}
  }else if(kind==='point'){
    ctx.beginPath();ctx.ellipse(0,0,25,25,0,0,TAU);fillStroke(ctx,C.SK,6);
    ctx.beginPath();ctx.roundRect(-8,-52,16,40,8);fillStroke(ctx,C.SK,5);
  }else{
    ctx.beginPath();ctx.ellipse(0,0,26,25,0,0,TAU);fillStroke(ctx,C.SK,6);
    ctx.beginPath();ctx.ellipse(side*-14,-10,10,14,.5*side,0,TAU);fillStroke(ctx,C.SK,4);
  }
  ctx.restore();
}
function drawShoe(ctx,p,side,lift){
  ctx.save();ctx.translate(p[0],p[1]);
  ctx.beginPath();ctx.roundRect(-34,-20,72,40,[18,24,10,10]);
  fillStroke(ctx,C.BK,7);
  ctx.beginPath();ctx.roundRect(-34,6,72,16,8);fillStroke(ctx,C.WH,5);
  ctx.beginPath();ctx.ellipse(side*18,-4,16,12,0,0,TAU);ctx.fillStyle=C.GR;ctx.fill();
  ctx.restore();
}
const HOLD={}; // itens segurados: HOLD[nome](ctx,P,G) desenha no espaço local da mão
function drawIAgoReal(ctx,Pin,t,G){
  const P=Pin;G=G||{};
  ctx.save();
  ctx.translate(P.x,P.y);
  ctx.scale(P.face*P.s*(1+P.sq*.5),P.s*(1-P.sq));
  const bobY=P.bob;ctx.translate(0,bobY);
  // sombra
  // piscadas
  const bp=(t%3.4);let blink=1;if(bp>3.25){blink=Math.abs((bp-3.325)/0.075);blink=clamp(blink,0,1);} if(P.noBlink)blink=1;
  // pernas
  const legW=54;
  [[-1,P.lf],[1,P.rf]].forEach(([s,f])=>{
    const hip=[s*42,-4];const r=ik(hip,f,108,106,s);
    stroke2(ctx,()=>{ctx.beginPath();ctx.moveTo(...hip);ctx.lineTo(...r.elbow);ctx.lineTo(...r.end);},legW,C.DG);
    // bolso cargo
    const mx=(hip[0]+r.elbow[0])/2,my=(hip[1]+r.elbow[1])/2;
    ctx.save();ctx.translate(mx+s*18,my);ctx.beginPath();ctx.roundRect(-9,-14,18,30,5);fillStroke(ctx,'#3b3b3b',4);ctx.restore();
    // barra
    stroke2(ctx,()=>{ctx.beginPath();ctx.moveTo(r.end[0]-s*0,r.end[1]-22);ctx.lineTo(r.end[0],r.end[1]-6);},58,'#1b1b1b',6);
    drawShoe(ctx,[r.end[0]+s*8,r.end[1]+14],s);
  });
  // torso (rotaciona na cintura)
  ctx.save();ctx.rotate(P.lean*D2R);
  ctx.beginPath();
  ctx.moveTo(-84,-168);ctx.quadraticCurveTo(-100,-90,-86,6);ctx.lineTo(86,6);ctx.quadraticCurveTo(100,-90,84,-168);
  ctx.quadraticCurveTo(0,-198,-84,-168);fillStroke(ctx,C.BK,7);
  ctx.fillStyle='#161616';ctx.fill();
  // bolso canguru, barra e cordões
  ctx.beginPath();ctx.moveTo(-58,-40);ctx.lineTo(58,-40);ctx.lineTo(70,-4);ctx.lineTo(-70,-4);ctx.closePath();ctx.fillStyle='#202020';ctx.fill();ctx.lineWidth=5;ctx.strokeStyle=C.BK;ctx.stroke();
  ctx.beginPath();ctx.moveTo(-86,-6);ctx.lineTo(86,-6);ctx.strokeStyle='#2c2c2c';ctx.lineWidth=7;ctx.stroke();
  // capuz
  ctx.beginPath();ctx.ellipse(0,-176,72,26,0,0,TAU);fillStroke(ctx,'#1d1d1d',6);
  [-1,1].forEach(s=>{ctx.beginPath();ctx.moveTo(s*22,-160);ctx.lineTo(s*26,-92);ctx.strokeStyle=C.GR;ctx.lineWidth=7;ctx.lineCap='round';ctx.stroke();ctx.beginPath();ctx.arc(s*26,-88,6,0,TAU);ctx.fillStyle=C.GR;ctx.fill();});
  ctx.restore();
  // ombros de referência após lean
  const lr=P.lean*D2R,sh=(s)=>[s*84*Math.cos(lr)+(-170)*-Math.sin(lr)*1+0, s*84*Math.sin(lr)+(-170)*Math.cos(lr)+8];
  // braços
  [[-1,P.lh,P.lrot,'L',P.lhand],[1,P.rh,P.rrot,'R',P.rhand]].forEach(([s,h,rot,k,hs])=>{
    const root=sh(s);const r=ik(root,h,96,92,s);
    stroke2(ctx,()=>{ctx.beginPath();ctx.moveTo(...root);ctx.lineTo(...r.elbow);ctx.lineTo(...r.end);},46,'#161616');
    // punho
    const hv=P['hold'+k];
    if(hv&&HOLD[hv]){ctx.save();ctx.translate(...r.end);ctx.rotate(rot*D2R);HOLD[hv](ctx,P,G,k);ctx.restore();}
    drawHand(ctx,r.end,hs,s,rot);
  });
  // pescoço + cabeça
  drawHead(ctx,P,t,blink);
  ctx.restore();
}
function handWorld(P,k){const h=k==='L'?P.lh:P.rh;return [P.x+P.face*P.s*h[0],P.y+P.bob+P.s*h[1]];}
function headWorld(P){return [P.x+P.face*P.s*P.hdx,P.y+P.bob+P.s*(-296+P.hdy)];}

// ===== objetos, cenário, partículas e overlays =====
const FONT=(w,px,it='italic')=>`${it} ${w} ${px}px Inter, 'DejaVu Sans', sans-serif`;
function phoneShapeReal(ctx,P){ // centrado em (0,0), 92x184
  const g=P||{};
  const col=g.case===0?'#2a2a2a':C.Y;
  ctx.beginPath();ctx.roundRect(-46,-92,92,184,18);fillStroke(ctx,col,6);
  ctx.beginPath();ctx.roundRect(-39,-85,78,170,12);ctx.fillStyle=C.BK;ctx.fill();
  const s=g.screen||'on';
  if(s==='on'){
    const gr=ctx.createLinearGradient(0,-80,0,80);gr.addColorStop(0,'#35c0ff');gr.addColorStop(1,'#a566ff');
    ctx.beginPath();ctx.roundRect(-36,-82,72,164,10);ctx.fillStyle=gr;ctx.fill();
    for(let i=0;i<9;i++){ctx.beginPath();ctx.roundRect(-28+(i%3)*20,-46+Math.floor(i/3)*24,15,15,4);ctx.fillStyle='rgba(255,255,255,.85)';ctx.fill();}
  }else if(s==='glitch'){
    ctx.beginPath();ctx.roundRect(-36,-82,72,164,10);ctx.fillStyle='#1a1a1a';ctx.fill();
    for(let i=0;i<7;i++){ctx.fillStyle=['#ff2d95','#2dffea','#fff'][i%3];ctx.globalAlpha=.7;ctx.fillRect(-36,-70+i*22+((g.gl||0)*13+i*7)%14,72,5);}ctx.globalAlpha=1;
  }else if(s==='pow'){
    ctx.beginPath();ctx.roundRect(-36,-82,72,164,10);ctx.fillStyle='#14161a';ctx.fill();
    ctx.beginPath();ctx.arc(0,0,22,-1.2,TAU-1.9);ctx.strokeStyle=C.Y;ctx.lineWidth=7;ctx.lineCap='round';ctx.stroke();
    ctx.beginPath();ctx.moveTo(0,-30);ctx.lineTo(0,-4);ctx.stroke();
  }else if(s==='off'){ctx.beginPath();ctx.roundRect(-36,-82,72,164,10);ctx.fillStyle='#0a0a0a';ctx.fill();
    ctx.beginPath();ctx.moveTo(-30,-70);ctx.lineTo(-6,-76);ctx.lineTo(-22,-60);ctx.fillStyle='rgba(255,255,255,.12)';ctx.fill();}
  ctx.beginPath();ctx.roundRect(-14,-82,28,8,4);ctx.fillStyle=C.BK;ctx.fill();
}
function phoneBack(ctx,P){ // vista traseira sem capa
  ctx.beginPath();ctx.roundRect(-46,-92,92,184,18);fillStroke(ctx,'#6f7a86',6);
  ctx.beginPath();ctx.roundRect(-36,-80,44,50,12);fillStroke(ctx,'#3b434c',5);
  [[-22,-68],[-22,-46]].forEach(p=>{ctx.beginPath();ctx.arc(p[0]+10,p[1],8,0,TAU);fillStroke(ctx,C.BK,3);});
}
function glass(ctx,fill=.7){
  ctx.beginPath();ctx.moveTo(-28,-48);ctx.lineTo(28,-48);ctx.lineTo(22,48);ctx.quadraticCurveTo(0,56,-22,48);ctx.closePath();
  ctx.fillStyle='rgba(200,235,255,.55)';ctx.fill();ctx.lineWidth=6;ctx.strokeStyle=C.BK;ctx.stroke();
  const y0=48-96*fill;ctx.beginPath();ctx.moveTo(-26+(y0+48)*.07,y0);ctx.lineTo(26-(y0+48)*.07*0.9,y0);ctx.lineTo(22,46);ctx.quadraticCurveTo(0,54,-22,46);ctx.closePath();ctx.fillStyle=C.BL;ctx.fill();
}
function jar(ctx,w=150,h=190,lid=true){
  ctx.beginPath();ctx.roundRect(-w/2,-h/2,w,h,26);ctx.fillStyle='rgba(255,255,255,.75)';ctx.fill();ctx.lineWidth=7;ctx.strokeStyle=C.BK;ctx.stroke();
  ctx.save();ctx.beginPath();ctx.roundRect(-w/2+4,-h/2+34,w-8,h-38,22);ctx.clip();
  ctx.fillStyle='#fff';ctx.fillRect(-w/2,-h/2+40,w,h);
  for(let i=0;i<40;i++){const rx=(rnd(i)-.5)*(w-30),ry=-h/2+50+rnd(i+90)*(h-70);ctx.save();ctx.translate(rx,ry);ctx.rotate(rnd(i+9)*3);ctx.beginPath();ctx.ellipse(0,0,9,3.5,0,0,TAU);ctx.fillStyle=i%3?'#f1ece0':'#e4ddc9';ctx.fill();ctx.restore();}
  ctx.restore();
  ctx.beginPath();ctx.roundRect(-w/2-4,-h/2-26,w+8,34,12);fillStroke(ctx,C.Y,6);
  ctx.beginPath();ctx.roundRect(-w*.34,-h*.1,w*.68,h*.3,8);fillStroke(ctx,C.Y,4);
  ctx.fillStyle=C.BK;ctx.font=FONT(900,Math.round(w*.15));ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillText('ARROZ',0,h*.05);
}
function dryer(ctx){
  ctx.beginPath();ctx.roundRect(-78,-96,130,64,[32,22,22,32]);fillStroke(ctx,C.Y,7);
  ctx.beginPath();ctx.roundRect(-96,-90,26,52,8);fillStroke(ctx,C.DG,6);
  ctx.beginPath();ctx.roundRect(-16,-40,38,96,10);fillStroke(ctx,C.DG,7);
  ctx.beginPath();ctx.arc(-44,-64,8,0,TAU);ctx.fillStyle=C.BK;ctx.fill();
}
function cloth(ctx,w=1){
  ctx.beginPath();ctx.moveTo(-60,-30);ctx.quadraticCurveTo(-10,-60,50,-34);ctx.quadraticCurveTo(70,0,46,34);ctx.quadraticCurveTo(0,56,-56,30);ctx.quadraticCurveTo(-78,0,-60,-30);
  fillStroke(ctx,'#ffffff',6);ctx.strokeStyle='#e6e2d6';ctx.lineWidth=4;
  for(let i=-1;i<=1;i++){ctx.beginPath();ctx.moveTo(-40,i*16);ctx.lineTo(40,i*16);ctx.stroke();}
}
HOLD.phone=(ctx,P,G)=>{ctx.translate(0,-48);ctx.rotate((G.phoneRot||0)*D2R);phoneShape(ctx,G.phone);ctx.rotate(-(G.phoneRot||0)*D2R);ctx.translate(0,48);};
HOLD.phoneBack=(ctx,P,G)=>{ctx.translate(0,-48);phoneBack(ctx);ctx.translate(0,48);};
HOLD.glass=(ctx,P,G)=>{ctx.translate(0,-34);glass(ctx,G.glassFill??.7);ctx.translate(0,34);};
HOLD.jar=(ctx)=>{ctx.translate(0,-30);jar(ctx);ctx.translate(0,30);};
HOLD.dryer=(ctx,P,G,k)=>{ctx.save();if(k==='R')ctx.scale(-1,1);ctx.translate(18,-6);ctx.rotate(.15);dryer(ctx);ctx.restore();};
HOLD.cloth=(ctx)=>{ctx.translate(0,-10);cloth(ctx);ctx.translate(0,10);};
// ---------- cenário ----------
function drawKitchenReal(ctx,G){
  const FL=1500,CT=1250;
  ctx.fillStyle='#F3EFE4';ctx.fillRect(-200,0,2700,FL);
  ctx.fillStyle='#fff';ctx.fillRect(-200,820,2700,CT-820);
  ctx.strokeStyle='#d8d4c8';ctx.lineWidth=3;
  for(let y=820;y<CT;y+=54){ctx.beginPath();ctx.moveTo(-200,y);ctx.lineTo(2500,y);ctx.stroke();}
  for(let y=820,r=0;y<CT;y+=54,r++)for(let x=-200+(r%2)*60;x<2500;x+=120){ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(x,y+54);ctx.stroke();}
  ctx.fillStyle='#d6d3cb';ctx.fillRect(-200,FL,2700,420);
  ctx.strokeStyle='#bdb9ad';ctx.lineWidth=4;for(let x=-200;x<2500;x+=180){ctx.beginPath();ctx.moveTo(x,FL);ctx.lineTo(x-90,1920);ctx.stroke();}
  ctx.fillStyle='#0D0D0D';ctx.fillRect(-200,FL-6,2700,10);
  // janela
  ctx.beginPath();ctx.roundRect(1560,300,420,420,18);fillStroke(ctx,'#bfe7fb',9);
  ctx.strokeStyle=C.BK;ctx.lineWidth=8;ctx.beginPath();ctx.moveTo(1770,300);ctx.lineTo(1770,720);ctx.moveTo(1560,510);ctx.lineTo(1980,510);ctx.stroke();
  ctx.fillStyle='rgba(255,255,255,.55)';ctx.beginPath();ctx.moveTo(1590,330);ctx.lineTo(1650,330);ctx.lineTo(1590,420);ctx.fill();
  // armários altos
  ctx.beginPath();ctx.roundRect(640,250,820,470,14);fillStroke(ctx,C.Y,8);
  ctx.lineWidth=7;ctx.strokeStyle=C.BK;for(let i=1;i<4;i++){ctx.beginPath();ctx.moveTo(640+i*205,250);ctx.lineTo(640+i*205,720);ctx.stroke();}
  for(let i=0;i<4;i++){ctx.beginPath();ctx.roundRect(640+i*205+(i%2?24:150),600,12,70,6);fillStroke(ctx,C.BK,0);}
  // relógio
  ctx.beginPath();ctx.arc(1100,140,70,0,TAU);fillStroke(ctx,C.WH,8);
  ctx.strokeStyle=C.BK;ctx.lineWidth=7;ctx.lineCap='round';ctx.beginPath();ctx.moveTo(1100,140);ctx.lineTo(1100,95);ctx.moveTo(1100,140);ctx.lineTo(1132,152);ctx.stroke();
  // despensa
  const po=G.pantryOpen||0;
  ctx.beginPath();ctx.roundRect(60,300,470,1200,14);fillStroke(ctx,'#2b2b2b',9);
  ctx.fillStyle='#1a1a1a';ctx.fillRect(78,318,434,1164);
  for(let i=0;i<4;i++){ctx.fillStyle=C.Y;ctx.fillRect(78,330+i*288+250,434,16);ctx.fillStyle=C.BK;ctx.fillRect(78,330+i*288+264,434,6);}
  [[140,640],[220,650],[420,640]].forEach((p,i)=>{ctx.beginPath();ctx.roundRect(p[0]-26,p[1]-68,52,100,10);fillStroke(ctx,['#e5303b','#fff','#7FD1F5'][i],5);});
  ctx.save();ctx.translate(360,1081);if(!G.jarGone)jar(ctx,120,150);ctx.restore();
  [[160,350+288*2],[360,925]].forEach((p,i)=>{ctx.beginPath();ctx.roundRect(p[0]-40,p[1]-46,80,76,10);fillStroke(ctx,i?C.Y:C.WH,5);});
  ctx.save();ctx.beginPath();ctx.roundRect(60,300,470,1200,14);ctx.clip();
  const dw=235*(1-po*.85);
  [[60,dw,1],[530-dw,dw,-1]].forEach(([x,w,s])=>{ctx.beginPath();ctx.roundRect(x,300,w,1200,10);fillStroke(ctx,C.Y,9);
    if(w>120){ctx.beginPath();ctx.roundRect(x+(s>0?w-40:26),860,14,120,7);fillStroke(ctx,C.BK,0);}});
  ctx.restore();
  // base do balcão
  ctx.fillStyle='#2E2E2E';ctx.fillRect(560,CT,1700,FL-CT);ctx.lineWidth=8;ctx.strokeStyle=C.BK;ctx.strokeRect(560,CT,1700,FL-CT);
  for(let i=0;i<7;i++){const x=560+i*236;ctx.strokeRect(x,CT+12,236,FL-CT-30);ctx.beginPath();ctx.roundRect(x+100,CT+40,38,10,5);fillStroke(ctx,C.Y,0);}
  ctx.beginPath();ctx.roundRect(540,CT-30,1700,36,6);fillStroke(ctx,'#f7f7f7',8);
  ctx.beginPath();ctx.ellipse(900,CT-40,78,22,0,0,TAU);fillStroke(ctx,C.DG,6);
  [[870,-70,'#e5303b'],[920,-72,C.Y],[895,-92,'#7bc043']].forEach(a=>{ctx.beginPath();ctx.arc(a[0],CT+a[1]+2,24,0,TAU);fillStroke(ctx,a[2],5);});
  // torneira
  stroke2(ctx,()=>{ctx.beginPath();ctx.moveTo(1930,1124);ctx.lineTo(1930,980);ctx.quadraticCurveTo(1930,920,1870,920);ctx.lineTo(1810,920);ctx.lineTo(1810,950);},26,'#cfd6dc',6);
  stroke2(ctx,()=>{ctx.beginPath();ctx.moveTo(1930,990);ctx.lineTo(1975,980);},14,'#cfd6dc',5);
  sinkBack(ctx,G);
}
const SINK={x0:1590,x1:2060,top:1110,bot:1250,wl:1172};
function sinkBack(ctx,G){
  ctx.beginPath();ctx.roundRect(SINK.x0,SINK.top,SINK.x1-SINK.x0,SINK.bot-SINK.top+4,[10,10,26,26]);ctx.fillStyle='#8f9aa3';ctx.fill();
  ctx.fillStyle='#aab5be';ctx.fillRect(SINK.x0+8,SINK.top+8,SINK.x1-SINK.x0-16,50);
}
function sinkFrontReal(ctx,G,t){
  const wl=SINK.wl-(G.wlRise||0);
  ctx.save();ctx.beginPath();ctx.roundRect(SINK.x0+6,SINK.top+6,SINK.x1-SINK.x0-12,SINK.bot-SINK.top-2,[6,6,22,22]);ctx.clip();
  ctx.beginPath();ctx.moveTo(SINK.x0,wl);
  for(let x=SINK.x0;x<=SINK.x1;x+=12)ctx.lineTo(x,wl+Math.sin(x*.05+t*3)*3+(G.slosh||0)*Math.sin(x*.03-t*9)*6);
  ctx.lineTo(SINK.x1,1260);ctx.lineTo(SINK.x0,1260);ctx.closePath();
  ctx.fillStyle='rgba(111,201,245,.72)';ctx.fill();
  ctx.strokeStyle='rgba(255,255,255,.8)';ctx.lineWidth=5;ctx.beginPath();for(let x=SINK.x0;x<=SINK.x1;x+=12){const y=wl+Math.sin(x*.05+t*3)*3+(G.slosh||0)*Math.sin(x*.03-t*9)*6;x===SINK.x0?ctx.moveTo(x,y):ctx.lineTo(x,y);}ctx.stroke();
  ctx.restore();
  ctx.beginPath();ctx.roundRect(SINK.x0,SINK.top,SINK.x1-SINK.x0,SINK.bot-SINK.top+4,[10,10,26,26]);ctx.lineWidth=9;ctx.strokeStyle=C.BK;ctx.stroke();
  ctx.beginPath();ctx.roundRect(SINK.x0-14,SINK.top-14,SINK.x1-SINK.x0+28,26,10);fillStroke(ctx,'#d9dee2',8);
}
// ---------- partículas ----------
function particlesReal(ctx,t,t0,x,y,n,seed,o){
  o=Object.assign({v:420,sp:Math.PI,ang:-Math.PI/2,g:1500,life:1.1,col:'rgba(120,205,250,.95)',size:9,rs:.7},o||{});
  const dt=t-t0;if(dt<0||dt>o.life)return;
  for(let i=0;i<n;i++){
    const a=o.ang+(rnd(seed+i)-.5)*o.sp,v=o.v*(.4+rnd(seed+i+50)*o.rs);
    const px=x+Math.cos(a)*v*dt,py=y+Math.sin(a)*v*dt+.5*o.g*dt*dt;
    const f=1-dt/o.life,r=o.size*(.5+rnd(seed+i+9))*(.4+.6*f);
    ctx.globalAlpha=clamp(f*1.6,0,1);ctx.beginPath();
    if(o.drop){ctx.ellipse(px,py,r*.7,r*1.2,0,0,TAU);}else ctx.arc(px,py,r,0,TAU);
    ctx.fillStyle=o.col;ctx.fill();if(o.ol){ctx.strokeStyle=C.BK;ctx.lineWidth=2.5;ctx.stroke();}
  }
  ctx.globalAlpha=1;
}
function dropAtReal(ctx,t,t0,x,y,o){o=o||{};const dt=t-t0;if(dt<0)return;const yy=y+.5*1700*dt*dt;if(yy>(o.floor||1e9)||dt>2)return;
  ctx.beginPath();ctx.moveTo(x,yy-14);ctx.quadraticCurveTo(x+9,yy+2,x,yy+9);ctx.quadraticCurveTo(x-9,yy+2,x,yy-14);fillStroke(ctx,C.BL,3);}
// ---------- overlays em tela ----------
function wrapText(ctx,text,maxW){const words=text.split(' '),lines=[];let cur='';for(const w of words){const test=cur?cur+' '+w:w;if(ctx.measureText(test).width>maxW&&cur){lines.push(cur);cur=w;}else cur=test;}lines.push(cur);return lines;}
function caption(ctx,text,a,y0=1530){
  if(!text||a<=0)return;
  ctx.save();ctx.globalAlpha=clamp(a,0,1);ctx.font=FONT(800,52);ctx.textAlign='center';ctx.textBaseline='middle';
  const lines=wrapText(ctx,text,900),lh=66,h=lines.length*lh+38,y=y0+(1-clamp(a,0,1))*20;
  ctx.beginPath();ctx.roundRect(60,y,960,h,28);ctx.fillStyle='rgba(13,13,13,.86)';ctx.fill();ctx.lineWidth=5;ctx.strokeStyle=C.Y;ctx.stroke();
  ctx.fillStyle='#fff';lines.forEach((l,i)=>ctx.fillText(l,540,y+19+lh*(i+.5)));
  ctx.restore();
}
function popText(ctx,text,x,y,u,o){
  o=o||{};if(u<=0)return;const s=E.back(clamp(u,0,1)),px=o.px||120;
  ctx.save();ctx.translate(x,y);ctx.rotate((o.rot||0)*D2R);ctx.scale(s,s);ctx.font=FONT(900,px);ctx.textAlign='center';ctx.textBaseline='middle';
  ctx.lineJoin='round';ctx.lineWidth=px*.2;ctx.strokeStyle=C.BK;ctx.strokeText(text,0,0);ctx.fillStyle=o.col||C.Y;ctx.fillText(text,0,0);ctx.restore();
}
function banner(ctx,text,u){
  if(u<=0)return;const e=E.out(clamp(u,0,1));ctx.save();ctx.font=FONT(900,60);ctx.textAlign='center';ctx.textBaseline='middle';
  const w=ctx.measureText(text).width+90,x=540,y=250;ctx.translate(x+(1-e)*-1200,y);ctx.rotate(-2*D2R);
  ctx.beginPath();ctx.roundRect(-w/2,-58,w,116,22);ctx.fillStyle=C.Y;ctx.fill();ctx.lineWidth=8;ctx.strokeStyle=C.BK;ctx.stroke();
  ctx.fillStyle=C.BK;ctx.fillText(text,0,4);ctx.restore();
}
function prohibit(ctx,x,y,r,u,spin=0){
  if(u<=0)return;const s=E.back(clamp(u,0,1));ctx.save();ctx.translate(x,y);ctx.scale(s,s);
  ctx.beginPath();ctx.arc(0,0,r,0,TAU);ctx.lineWidth=r*.22;ctx.strokeStyle=C.RED;ctx.stroke();
  ctx.beginPath();ctx.arc(0,0,r*1.12,0,TAU);ctx.lineWidth=5;ctx.strokeStyle=C.BK;ctx.stroke();ctx.beginPath();ctx.arc(0,0,r*.88,0,TAU);ctx.stroke();
  const k=r*.707;ctx.beginPath();ctx.moveTo(-k,-k);ctx.lineTo(k,k);ctx.lineWidth=r*.22;ctx.strokeStyle=C.RED;ctx.lineCap='round';ctx.stroke();ctx.restore();
}
function bigX(ctx,x,y,r,u){if(u<=0)return;const s=E.back(clamp(u,0,1));ctx.save();ctx.translate(x,y);ctx.scale(s,s);ctx.lineCap='round';
  [C.BK,C.RED].forEach((c,i)=>{ctx.strokeStyle=c;ctx.lineWidth=i?r*.3:r*.3+12;ctx.beginPath();ctx.moveTo(-r,-r);ctx.lineTo(r,r);ctx.moveTo(r,-r);ctx.lineTo(-r,r);ctx.stroke();});ctx.restore();}
function questionMark(ctx,x,y,u,sz=130,rot=0){
  if(u<=0)return;const s=E.back(clamp(u,0,1));ctx.save();ctx.translate(x,y);ctx.rotate(rot*D2R);ctx.scale(s,s);ctx.font=FONT(900,sz);ctx.textAlign='center';ctx.textBaseline='middle';
  ctx.lineJoin='round';ctx.lineWidth=sz*.18;ctx.strokeStyle=C.BK;ctx.strokeText('?',0,0);ctx.fillStyle=C.Y;ctx.fillText('?',0,0);ctx.restore();
}
function sparks(ctx,x,y,u,r=90,n=8,col=C.Y){
  if(u<=0||u>=1)return;ctx.save();ctx.translate(x,y);ctx.strokeStyle=col;ctx.lineWidth=11;ctx.lineCap='round';
  for(let i=0;i<n;i++){const a=i/n*TAU+.3,r0=r*(.5+.7*u),r1=r0+34*(1-u*.5);ctx.globalAlpha=1-u;ctx.beginPath();ctx.moveTo(Math.cos(a)*r0,Math.sin(a)*r0);ctx.lineTo(Math.cos(a)*r1,Math.sin(a)*r1);ctx.stroke();}ctx.restore();
}
function powerIcon(ctx,x,y,r,u){if(u<=0)return;const s=E.back(clamp(u,0,1));ctx.save();ctx.translate(x,y);ctx.scale(s,s);
  ctx.beginPath();ctx.arc(0,0,r*1.25,0,TAU);fillStroke(ctx,C.BK,8,C.Y);
  ctx.beginPath();ctx.arc(0,0,r*.72,-1.15,TAU-1.99);ctx.strokeStyle=C.Y;ctx.lineWidth=r*.2;ctx.lineCap='round';ctx.stroke();
  ctx.beginPath();ctx.moveTo(0,-r*.95);ctx.lineTo(0,-r*.1);ctx.stroke();ctx.restore();}
function charger(ctx,x,y,u,t){if(u<=0)return;const s=E.back(clamp(u,0,1));ctx.save();ctx.translate(x,y);ctx.scale(s,s);
  ctx.beginPath();ctx.roundRect(-70,-70,140,140,26);fillStroke(ctx,C.WH,8);
  ctx.beginPath();ctx.roundRect(-30,-64,18,36,3);ctx.roundRect(12,-64,18,36,3);ctx.fillStyle=C.BK;ctx.fill();
  stroke2(ctx,()=>{ctx.beginPath();ctx.moveTo(0,70);ctx.bezierCurveTo(0,150,-80,120,-80,190);},12,C.WH,5);
  ctx.beginPath();ctx.roundRect(-100,188,40,60,8);fillStroke(ctx,C.DG,6);
  ctx.restore();}
function vinheta(ctx,u){
  if(u<=0||u>=1)return;
  const inn=E.out(clamp(u/.25,0,1)),out=clamp((u-.82)/.18,0,1);
  ctx.save();ctx.globalAlpha=1-out;
  ctx.fillStyle=C.BK;ctx.fillRect(0,0,W,H);
  ctx.save();ctx.translate(540,960);ctx.rotate(u*.6);for(let i=0;i<16;i++){ctx.rotate(TAU/16);ctx.beginPath();ctx.moveTo(0,0);ctx.lineTo(1400,-90);ctx.lineTo(1400,90);ctx.closePath();ctx.fillStyle=i%2?'#1c1c1c':'#262626';ctx.fill();}ctx.restore();
  ctx.beginPath();ctx.arc(540,960,520*inn,0,TAU);ctx.strokeStyle=C.Y;ctx.lineWidth=16;ctx.stroke();
  ctx.translate(540,960);const sc=.65+.5*E.back(inn)-.1*out;ctx.scale(sc,sc);ctx.rotate(-4*D2R);
  ctx.font=FONT(900,190);ctx.textBaseline='middle';
  const wIA=ctx.measureText('IA').width,wG=ctx.measureText('gora').width,wQ=ctx.measureText('?').width,tot=wIA+wG+wQ;
  let x=-tot/2;ctx.textAlign='left';ctx.lineJoin='round';
  [['IA',C.Y,wIA],['gora',C.WH,wG],['?',C.Y,wQ]].forEach(([s,c,w],i)=>{
    const dy=(1-clamp((u-.05*i)/.2,0,1))*-90;
    ctx.save();ctx.translate(0,dy);ctx.lineWidth=46;ctx.strokeStyle=C.BK;ctx.strokeText(s,x,0);ctx.fillStyle=c;ctx.fillText(s,x,0);ctx.restore();x+=w;});
  ctx.restore();
}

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
    if(false){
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
function macroReal(ctx,t,u){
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
  if(false){const dt=t-31.12;const sx=P.x+P.s*100-20,sy=P.y+P.s*(-205)-40;let x=sx-300*E.out(clamp(dt/.7,0,1)),y=sy+ (dt<.3?-120*Math.sin(dt/.3*Math.PI/2):-120+ (dt-.3)*(dt-.3)*2300*0.5*1.0);y=Math.min(y,1190);const rot=-90*dt*2;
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
function phoneInsideReal(ctx,t,u){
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
function setCamReal(ctx,cam,shake,t){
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
  ctx.setTransform(1,0,0,1,0,0);if(MODE.full){ctx.fillStyle=C.BK;ctx.fillRect(0,0,W,H);}
  if(t<12)scene12(ctx,t);
  else if(t<24)scene3(ctx,t);
  else if(t<35)scene4(ctx,t);
  else if(t<46)scene5(ctx,t);
  else if(t<57)scene6(ctx,t);
  else sceneEnd(ctx,t);
  ctx.setTransform(1,0,0,1,0,0);
  [24,35,46,57].forEach(b=>wipe(ctx,t,b));
}

function drawIAgo(ctx,P,t,G){CAP.P=P;CAP.G=G;if(!MODE.overlay)drawIAgoReal(ctx,P,t,G);}
function setCam(ctx,cam,shake,t){CAP.cam=cam;CAP.shake=shake;setCamReal(ctx,cam,shake,t);}
function drawKitchen(ctx,...a){CAP.K=a[0];if(!MODE.overlay)return drawKitchenReal(ctx,...a);}
function sinkFront(ctx,...a){CAP.S=a[0];if(!MODE.overlay)return sinkFrontReal(ctx,...a);}
function particles(ctx,...a){if(!MODE.overlay)return particlesReal(ctx,...a);}
function dropAt(ctx,...a){if(!MODE.overlay)return dropAtReal(ctx,...a);}
function phoneShape(ctx,...a){if(!MODE.overlay)return phoneShapeReal(ctx,...a);}
function phoneInside(ctx,...a){if(!MODE.overlay)return phoneInsideReal(ctx,...a);}
function macro(ctx,...a){if(!MODE.overlay)return macroReal(ctx,...a);}
export {MODE,CAP,render,drawIAgoReal,BASE_POSE,handWorld,headWorld,phoneShapeReal,phoneBack,phoneFall,PH,R12,R3,R4,R5,R6,sample,E,C,TAU,D2R,clamp,rnd,SINK,FONT,mix};
