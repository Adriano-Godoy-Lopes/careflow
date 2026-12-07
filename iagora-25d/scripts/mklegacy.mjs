// Gera src/legacy/iago2d.js a partir do motor 2D original (mantém a identidade do IAgo intacta).
import fs from 'fs';
let e=fs.readFileSync('legacy-src/engine.js','utf8'), i=fs.readFileSync('legacy-src/items.js','utf8'), s=fs.readFileSync('legacy-src/scenes.js','utf8');
let src=e+'\n'+i+'\n'+s;
const must=(a,b)=>{if(!src.includes(a))throw new Error('patch não encontrado: '+a.slice(0,60));src=src.replace(a,b);};
const MODE='const MODE={overlay:false,full:false};const CAP={};\n';
// captura + supressão do que passa a ser 3D no modo "overlay"
must('function drawIAgo(ctx,Pin,t,G){','function drawIAgoReal(ctx,Pin,t,G){');
src+=`\nfunction drawIAgo(ctx,P,t,G){CAP.P=P;CAP.G=G;if(!MODE.overlay)drawIAgoReal(ctx,P,t,G);}`;
must('function setCam(ctx,cam,shake,t){','function setCamReal(ctx,cam,shake,t){');
src+=`\nfunction setCam(ctx,cam,shake,t){CAP.cam=cam;CAP.shake=shake;setCamReal(ctx,cam,shake,t);}`;
for(const f of ['drawKitchen','sinkFront','particles','dropAt','phoneShape','phoneInside','macro']){
  must('function '+f+'(','function '+f+'Real(');
  src+=`\nfunction ${f}(ctx,...a){${f==='drawKitchen'?'CAP.K=a[0];':''}${f==='sinkFront'?'CAP.S=a[0];':''}if(!MODE.overlay)return ${f}Real(ctx,...a);}`;
}
must("ctx.setTransform(1,0,0,1,0,0);ctx.fillStyle=C.BK;ctx.fillRect(0,0,W,H);\n  if(t<12)","ctx.setTransform(1,0,0,1,0,0);if(MODE.full){ctx.fillStyle=C.BK;ctx.fillRect(0,0,W,H);}\n  if(t<12)");
must("if(t<47.3){ctx.save();ctx.translate(1100,1196);ctx.scale(-1,1);ctx.rotate(-.12);dryer(ctx);ctx.restore();}","");
must("if(t<PH.t1){ // rastros em câmera lenta","if(false){");
must("if(t>=31.12&&t<31.12+2){const dt=t-31.12;","if(false){const dt=t-31.12;");
src=MODE+src+`\nexport {MODE,CAP,render,drawIAgoReal,BASE_POSE,handWorld,headWorld,phoneShapeReal,phoneBack,phoneFall,PH,R12,R3,R4,R5,R6,sample,E,C,TAU,D2R,clamp,rnd,SINK,FONT,mix};\n`;
fs.writeFileSync('src/legacy/iago2d.js',src);console.log('legacy ok',src.length);
