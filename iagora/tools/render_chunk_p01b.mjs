// node tools/render_chunk.mjs <i> <n> : renders chunk i of n (muted) -> out/chunks_p01b/c<i>.mp4. Cada chunk roda em processo próprio (evita corrupção do render com várias abas).
import {bundle} from '@remotion/bundler';
import {renderMedia, selectComposition} from '@remotion/renderer';
const [i, n] = process.argv.slice(2).map(Number);
const serveUrl = await bundle({entryPoint: 'src/index.ts', outDir: `/tmp/t/bp01b_${i}`});
const o = {browserExecutable: '/opt/pw-browsers/chromium', chromiumOptions: {gl: 'swangle'}};
const comp = await selectComposition({serveUrl, id: 'SozinhoP01', ...o});
const per = Math.ceil(comp.durationInFrames / n), a = i * per, b = Math.min(comp.durationInFrames - 1, a + per - 1);
let last = 0;
await renderMedia({composition: comp, serveUrl, codec: 'h264', crf: 18, pixelFormat: 'yuv420p', muted: true, outputLocation: `out/chunks_p01b/c${i}.mp4`, concurrency: 1, jpegQuality: 95, frameRange: [a, b], ...o,
  onProgress: ({renderedFrames}) => { if (renderedFrames - last >= 60) { last = renderedFrames; console.log('chunk', i, renderedFrames, '/', b - a + 1); } }});
console.log('DONE', i);
