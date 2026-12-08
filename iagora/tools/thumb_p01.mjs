import {bundle} from '@remotion/bundler';
import {renderStill, selectComposition} from '@remotion/renderer';
const serveUrl = await bundle({entryPoint: 'src/index.ts', outDir: '/tmp/t/bthumb'});
const o = {browserExecutable: '/opt/pw-browsers/chromium', chromiumOptions: {gl: 'swangle'}};
const composition = await selectComposition({serveUrl, id: 'ThumbP01', ...o});
await renderStill({composition, serveUrl, frame: 0, output: 'out/Thumbnail_P01.png', ...o});
console.log('ok');
