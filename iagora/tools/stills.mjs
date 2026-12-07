// Renderiza varios frames de uma composicao (bundle uma vez) e monta contact sheet.  uso: node tools/stills.mjs S1 10,40,... [cols]
import {bundle} from '@remotion/bundler';
import {renderStill, selectComposition} from '@remotion/renderer';
import {execSync} from 'child_process';
import fs from 'fs';
const [id, frames, cols = '3'] = process.argv.slice(2);
const out = `/tmp/t/st_${id}`; fs.rmSync(out, {recursive: true, force: true}); fs.mkdirSync(out, {recursive: true});
const serveUrl = await bundle({entryPoint: 'src/index.ts', webpackOverride: (c) => c});
const browserExecutable = '/opt/pw-browsers/chromium';
const comp = await selectComposition({serveUrl, id, browserExecutable, chromiumOptions: {gl: 'swangle'}});
const list = frames.split(',').map(Number);
let i = 0;
for (const f of list) { await renderStill({composition: comp, serveUrl, frame: f, output: `${out}/${String(i++).padStart(3, '0')}.png`, browserExecutable, chromiumOptions: {gl: 'swangle'}, imageFormat: 'png'}); console.log('frame', f); }
const rows = Math.ceil(list.length / Number(cols));
execSync(`ffmpeg -y -loglevel error -framerate 1 -i ${out}/%03d.png -vf "scale=360:-1,tile=${cols}x${rows}" -frames:v 1 /tmp/t/sheet_${id}.png`);
console.log('sheet /tmp/t/sheet_' + id + '.png');
