// ===== objetos, cenário, partículas e overlays =====
const FONT=(w,px,it='italic')=>`${it} ${w} ${px}px Inter, 'DejaVu Sans', sans-serif`;
function phoneShape(ctx,P){ // centrado em (0,0), 92x184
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
function drawKitchen(ctx,G){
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
function sinkFront(ctx,G,t){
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
function particles(ctx,t,t0,x,y,n,seed,o){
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
function dropAt(ctx,t,t0,x,y,o){o=o||{};const dt=t-t0;if(dt<0)return;const yy=y+.5*1700*dt*dt;if(yy>(o.floor||1e9)||dt>2)return;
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
