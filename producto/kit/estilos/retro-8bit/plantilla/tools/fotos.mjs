// Saca fotogramas sueltos de una composición (un solo bundle) para revisar sin renderizar el video entero.
// Uso: node tools/fotos.mjs <ComposicionId> <props.json> <carpeta_salida> <seg1,seg2,...> [escala]
import {bundle} from '@remotion/bundler';
import {renderStill, selectComposition} from '@remotion/renderer';
import fs from 'node:fs';
import path from 'node:path';

const [id, propsPath, out, lista, escala = '0.5'] = process.argv.slice(2);
const inputProps = JSON.parse(fs.readFileSync(propsPath, 'utf8'));
fs.mkdirSync(out, {recursive: true});
const serveUrl = await bundle({entryPoint: path.resolve('src/index.ts')});
const composition = await selectComposition({serveUrl, id, inputProps});
for (const s of lista.split(',').map(Number)) {
  const frame = Math.min(composition.durationInFrames - 1, Math.round(s * composition.fps));
  const output = path.join(out, `${id}_${s.toFixed(2).padStart(6, '0')}.png`);
  await renderStill({composition, serveUrl, output, frame, inputProps, scale: Number(escala), chromiumOptions: {gl: "angle"}});
  console.log('ok', output);
}
