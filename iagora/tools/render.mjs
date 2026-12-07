// Render final: node tools/render.mjs  -> out/IAgora_EP001_V2r2.mp4 + out/Thumbnail.png
import {bundle} from '@remotion/bundler';
import {renderMedia, renderStill, selectComposition} from '@remotion/renderer';
import fs from 'fs';
fs.mkdirSync('out', {recursive: true});
const serveUrl = await bundle({entryPoint: 'src/index.ts'});
const o = {browserExecutable: '/opt/pw-browsers/chromium', chromiumOptions: {gl: 'swangle'}};
const th = await selectComposition({serveUrl, id: 'Thumbnail', ...o});
await renderStill({composition: th, serveUrl, output: 'out/Thumbnail.png', imageFormat: 'png', ...o});
const comp = await selectComposition({serveUrl, id: 'Episode', ...o});
let last = 0;
await renderMedia({composition: comp, serveUrl, codec: 'h264', crf: 18, pixelFormat: 'yuv420p', outputLocation: 'out/IAgora_EP001_V2r2.mp4', concurrency: 1, jpegQuality: 95, ...o,
  onProgress: ({renderedFrames}) => { if (renderedFrames - last >= 120) { last = renderedFrames; console.log('progress', renderedFrames, '/', comp.durationInFrames); } }});
console.log('DONE');
