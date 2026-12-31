// Fotos fijas de las láminas (qué es cada una: src/lf04/Hojas.tsx). Uso (desde imperium/): node videos/LF04_1920/hojas.mjs <carpeta> [0,1,3…]
import {bundle} from '@remotion/bundler';
import {openBrowser, renderStill, selectComposition} from '@remotion/renderer';
import path from 'node:path';
const [out, lista = '0,1,3,4,5,6,7'] = process.argv.slice(2);
const serveUrl = await bundle({entryPoint: path.resolve('src/lf04/index.tsx'), publicDir: path.resolve('videos/LF04_1920/public')});
const puppeteerInstance = await openBrowser('chrome');
const composition = await selectComposition({serveUrl, id: 'LF04Hojas', puppeteerInstance});
const nombres = ['personajes_1', 'personajes_2', 'personajes_3', 'pension_1_habitacion', 'pension_2_cocina', 'pension_3_epocas', 'pension_4_escala_habitacion', 'pension_5_escala_cocina', 'lugares_1_calle', 'lugares_2_tienda', 'lugares_3_playa', 'lugares_4_bolsa', 'lugares_5_supermercado', 'lugares_6_garaje', 'lugares_7_variantes', 'lugares_8_escala_a', 'lugares_9_escala_b', 'buffet_1_entrada', 'buffet_2_linea', 'buffet_3_comedor', 'buffet_4_cocina', 'buffet_5_sushi', 'buffet_6_escala_a', 'buffet_7_escala_b', 'trabajo_1_restaurante', 'trabajo_2_oficina', 'trabajo_3_reuniones', 'trabajo_4_consulta', 'trabajo_5_campo', 'trabajo_6_cabina', 'trabajo_7_escala_a', 'trabajo_8_escala_b', 'resto1920_1_mercado', 'resto1920_2_banco', 'resto1920_3_barberia', 'resto1920_4_patatas', 'resto1920_5_escuela', 'resto1920_6_escala_a', 'resto1920_7_escala_b', 'guion_1_taller', 'guion_2_lizzie', 'guion_3_imprenta', 'guion_4_despacho', 'guion_5_piso', 'guion_6_escala_a', 'guion_7_escala_b', 'reparto2_1_familia', 'reparto2_2_dinero', 'reparto2_3_oficios', 'reparto2_4_caras', 'reparto2_5_fichas', 'reparto2_6_escala_a', 'reparto2_7_escala_b'];
await Promise.all(lista.split(',').map((f) => renderStill({composition, serveUrl, puppeteerInstance, frame: Number(f), output: path.join(out, `LF04_${nombres[f]}.png`)})));
await puppeteerInstance.close({silent: true});
