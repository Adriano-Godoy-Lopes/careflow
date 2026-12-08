// node tools/render_vinheta.mjs [scale]  -> out/IAgora_Vinheta_V2.mp4 (scale 0.5 = prévia 540x960 em out/IAgora_Vinheta_V2_preview.mp4)
import {bundle} from '@remotion/bundler';
import {renderMedia, selectComposition} from '@remotion/renderer';
const scale = Number(process.argv[2] || 1);
const serveUrl = await bundle({entryPoint: 'src/index.ts'});
const o = {browserExecutable: '/opt/pw-browsers/chromium', chromiumOptions: {gl: 'swangle'}};
const comp = await selectComposition({serveUrl, id: 'Vinheta2', ...o});
await renderMedia({composition: comp, serveUrl, codec: 'h264', crf: 16, pixelFormat: 'yuv420p', scale, concurrency: 1, jpegQuality: 95, outputLocation: scale === 1 ? 'out/IAgora_Vinheta_V2.mp4' : 'out/IAgora_Vinheta_V2_preview.mp4', ...o});
console.log('DONE');
