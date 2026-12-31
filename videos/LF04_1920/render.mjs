// Uso (desde imperium/): node videos/LF04_1920/render.mjs tomas [i,j,…]   |   prueba <desde> <hasta>   |   video
import {bundle} from '@remotion/bundler';
import {openBrowser, renderMedia, renderStill, selectComposition} from '@remotion/renderer';
import fs from 'node:fs';
import path from 'node:path';
const [modo, a, b] = process.argv.slice(2);
const pub = path.resolve('videos/LF04_1920/public');
fs.mkdirSync(path.join(pub, 'tomas'), {recursive: true});
const serveUrl = await bundle({entryPoint: path.resolve('src/lf04/Video.tsx'), publicDir: pub});
const puppeteerInstance = await openBrowser('chrome');
if (modo === 'tomas') {
  const composition = await selectComposition({serveUrl, id: 'LF04Tomas', puppeteerInstance});
  const cola = a ? a.split(',').map(Number) : [...Array(composition.durationInFrames).keys()];
  console.log('fotos', cola.length);
  const una = async () => {
    for (let f; (f = cola.shift()) !== undefined;) await renderStill({composition, serveUrl, puppeteerInstance, frame: f, scale: 1.5, imageFormat: 'jpeg', jpegQuality: 93, output: path.join(pub, 'tomas', `${String(f).padStart(3, '0')}.jpg`)});
  };
  await Promise.all([una(), una(), una()]);
  if (!a) fs.copyFileSync(path.join(pub, 'tomas', '000.jpg'), path.join(pub, 'tomas', 'fin.jpg'));
} else {
  // el bundle copia public/ al crearse: las fotos tienen que existir antes
  const composition = await selectComposition({serveUrl, id: 'LF04Video', puppeteerInstance});
  const dir = path.resolve('videos/LF04_1920');
  const render = (rango, salida) => renderMedia({composition, serveUrl, puppeteerInstance, codec: 'h264', crf: 19, imageFormat: 'jpeg', jpegQuality: 92, muted: true, concurrency: 2, frameRange: rango, outputLocation: salida});
  if (modo === 'prueba') await render([Number(a), Number(b)], path.join(dir, 'LF04_prueba.mp4'));
  else {
    // por tramos: si se corta, al relanzar sigue donde estaba (borrar tramos/ si cambia la imagen)
    fs.mkdirSync(path.join(dir, 'tramos'), {recursive: true});
    const lista = [];
    for (let i = 0, n = composition.durationInFrames; i < n; i += 3000) {
      const tramo = path.join(dir, 'tramos', `${String(i).padStart(5, '0')}.mp4`);
      lista.push(`file '${path.basename(tramo)}'`);
      if (fs.existsSync(tramo)) continue;
      const parte = tramo.replace('.mp4', '.parte.mp4');
      await render([i, Math.min(n, i + 3000) - 1], parte);
      fs.renameSync(parte, tramo);
      console.log('tramo', i, '/', n);
    }
    fs.writeFileSync(path.join(dir, 'tramos', 'lista.txt'), lista.join('\n'));
  }
  console.log('OK');
}
await puppeteerInstance.close({silent: true});
