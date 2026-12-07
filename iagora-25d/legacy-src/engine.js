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
function drawIAgo(ctx,Pin,t,G){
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
