// uso: node frames.cjs t1 t2 ...  -> /tmp/.../f_<t>.png   |   node frames.cjs --video out.mp4 [t0 t1]
const {chromium}=require('playwright');const path=require('path');const {spawn}=require('child_process');
(async()=>{
  const args=process.argv.slice(2);
  const b=await chromium.launch();const pg=await b.newPage({viewport:{width:1080,height:1920}});
  pg.on('console',m=>console.log('console:',m.text()));pg.on('pageerror',e=>console.log('ERR',e.message));
  await pg.goto('file://'+path.join(__dirname,'render.html'));await pg.waitForFunction('window.ready');
  if(args[0]==='--video'){
    const out=args[1],t0=+(args[2]||0),t1=+(args[3]||60),fps=30;
    const ff=spawn('ffmpeg',['-y','-loglevel','error','-f','image2pipe','-framerate',String(fps),'-c:v','mjpeg','-i','-','-c:v','libx264','-preset','medium','-crf','17','-pix_fmt','yuv420p',out]);
    ff.stderr.on('data',d=>process.stderr.write(d));
    const n=Math.round((t1-t0)*fps);const c=await pg.$('#c');
    for(let i=0;i<n;i++){await pg.evaluate(t=>window.draw(t),t0+i/fps);const buf=await c.screenshot({type:'jpeg',quality:96});if(!ff.stdin.write(buf))await new Promise(r=>ff.stdin.once('drain',r));if(i%150===0)console.log('frame',i,'/',n);}
    ff.stdin.end();await new Promise(r=>ff.on('close',r));
  }else{
    const dir=process.env.OUT||'/tmp/claude-0/s/089240281304/scratchpad/frames';require('fs').mkdirSync(dir,{recursive:true});
    for(const a of args){await pg.evaluate(t=>window.draw(t),+a);await (await pg.$('#c')).screenshot({path:`${dir}/f_${a}.png`});}
  }
  await b.close();
})();
