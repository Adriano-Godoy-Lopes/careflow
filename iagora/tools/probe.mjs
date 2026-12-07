import {bundle} from '@remotion/bundler';
import {renderMedia, selectComposition} from '@remotion/renderer';
const [id, from, to] = process.argv.slice(2);
const serveUrl = await bundle({entryPoint: 'src/index.ts'});
const browserExecutable = '/opt/pw-browsers/chromium';
const comp = await selectComposition({serveUrl, id, browserExecutable, chromiumOptions: {gl: 'swangle'}});
const t0 = Date.now();
await renderMedia({composition: comp, serveUrl, codec: 'h264', outputLocation: `/tmp/t/probe_${id}.mp4`, browserExecutable, chromiumOptions: {gl: 'swangle'}, frameRange: [Number(from), Number(to)], concurrency: 4, jpegQuality: 90, onProgress: ({renderedFrames}) => {}});
console.log('frames', Number(to) - Number(from) + 1, 'secs', (Date.now() - t0) / 1000);
