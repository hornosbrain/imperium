// Renderiza todas las láminas de un carrusel (prop n = 1..N) con un solo bundle.
// Uso: node tools/carrusel.mjs <ComposicionId> <N> <carpeta_salida> [prefijo]
import {bundle} from '@remotion/bundler';
import {renderStill, selectComposition} from '@remotion/renderer';
import fs from 'node:fs';
import path from 'node:path';

const [id, N, out, prefijo = 'lamina'] = process.argv.slice(2);
fs.mkdirSync(out, {recursive: true});
const serveUrl = await bundle({entryPoint: path.resolve('src/index.ts')});
for (let n = 1; n <= Number(N); n++) {
  const inputProps = {n};
  const composition = await selectComposition({serveUrl, id, inputProps});
  const output = path.join(out, `${prefijo}_${String(n).padStart(2, '0')}.png`);
  await renderStill({composition, serveUrl, output, frame: 0, inputProps});
  console.log('ok', output);
}
