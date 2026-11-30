// Aplica la marca del usuario a esta plantilla: copia marca.json, pone sus tipografías y su logo.
// Uso (dentro de la plantilla): node tools/aplicar_marca.mjs ../marca.json
import fs from 'node:fs';
import path from 'node:path';
import {createRequire} from 'node:module';

const origen = path.resolve(process.argv[2] ?? '../marca.json');
const m = JSON.parse(fs.readFileSync(origen, 'utf8'));
for (const k of ['canal', 'paleta', 'tipografias', 'moneda', 'cierre', 'logo']) {
  if (!m[k]) throw new Error(`marca.json: falta «${k}». Repite la entrevista de marca.`);
}
for (const k of ['fondo', 'texto', 'secundario', 'acento']) {
  if (!/^#[0-9a-fA-F]{3}([0-9a-fA-F]{3})?$/.test(m.paleta[k] ?? '')) throw new Error(`marca.json: paleta.${k} tiene que ser un color #RRGGBB`);
}

// Las tipografías de Google Fonts se importan por nombre sin espacios: «Playfair Display» -> PlayfairDisplay.
const modulo = (n) => n.replace(/\s+/g, '');
for (const n of [m.tipografias.titulos, m.tipografias.texto]) {
  const esm = path.join(path.dirname(createRequire(path.resolve('package.json')).resolve('@remotion/google-fonts/package.json')), 'dist/esm');
  if (!fs.existsSync(path.join(esm, modulo(n) + '.mjs'))) {
    throw new Error(`La tipografía «${n}» no está en Google Fonts (o falta npm install). Elige otra de fonts.google.com.`);
  }
}
const tok = 'src/marca/tokens.ts';
let s = fs.readFileSync(tok, 'utf8');
s = s.replace(/loadFont as loadTitulos\} from '@remotion\/google-fonts\/[^']+'/, `loadFont as loadTitulos} from '@remotion/google-fonts/${modulo(m.tipografias.titulos)}'`);
s = s.replace(/loadFont as loadTexto\} from '@remotion\/google-fonts\/[^']+'/, `loadFont as loadTexto} from '@remotion/google-fonts/${modulo(m.tipografias.texto)}'`);
fs.writeFileSync(tok, s);

// El logo va a public/ con su mismo nombre de archivo.
const logo = path.resolve(path.dirname(origen), m.logo);
if (fs.existsSync(logo)) {
  fs.mkdirSync('public', {recursive: true});
  fs.copyFileSync(logo, path.join('public', path.basename(logo)));
  m.logo = path.basename(logo);
} else if (m.cierre.muestra_logo) {
  throw new Error(`No encuentro el logo en ${logo}. Pon el archivo ahí o cambia cierre.muestra_logo a false.`);
}
fs.writeFileSync('src/marca/marca.json', JSON.stringify(m, null, 2));
console.log(`Marca aplicada: ${m.canal} · ${m.tipografias.titulos} / ${m.tipografias.texto} · logo ${m.logo}`);
