// node tools/p01_stills.mjs <t1> <t2> ... -> /tmp/p01/s_<t>.png (scale 0.3)  (conferencia rapida de quadros)
import {bundle} from '@remotion/bundler';
import {renderStill, selectComposition} from '@remotion/renderer';
const serveUrl = await bundle({entryPoint: 'src/index.ts'});
const o = {browserExecutable: '/opt/pw-browsers/chromium', chromiumOptions: {gl: 'swangle'}};
const comp = await selectComposition({serveUrl, id: 'SozinhoP01', ...o});
for (const t of process.argv.slice(2).map(Number)) await renderStill({composition: comp, serveUrl, frame: Math.min(comp.durationInFrames - 1, Math.round(t * 30)), scale: 0.3, output: `/tmp/p01/s_${String(t).replace('.', '_')}.png`, ...o});
console.log('ok');
