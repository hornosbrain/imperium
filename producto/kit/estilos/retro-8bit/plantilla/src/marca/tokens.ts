// Todo lo de la marca sale de marca.json (lo escribe tools/aplicar_marca.mjs desde mi-canal/marca.json).
import marca from './marca.json';
// aplicar_marca.mjs cambia estas dos líneas por las tipografías elegidas (Google Fonts).
import {loadFont as loadTitulos} from '@remotion/google-fonts/Cinzel';
import {loadFont as loadTexto} from '@remotion/google-fonts/Sora';

export const MARCA = marca;
const P = marca.paleta;

const hex = (h: string) => {
  const s = h.replace('#', '');
  const n = parseInt(s.length === 3 ? s.replace(/./g, (c) => c + c) : s, 16);
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
};
// Color de la marca con transparencia: rgba(C.acento, 0.4).
export const rgba = (h: string, a: number) => `rgba(${hex(h).join(',')},${a})`;
const mezcla = (a: string, b: string, k: number) => {
  const x = hex(a);
  const y = hex(b);
  return `#${x.map((v, i) => Math.round(v + (y[i] - v) * k).toString(16).padStart(2, '0')).join('')}`;
};

// Nombres cortos usados en todas las escenas: negro = fondo, hueso = texto, gris = secundario, oro = acento (solo para el dinero y los premios).
export const C = {
  negro: P.fondo,
  hueso: P.texto,
  gris: P.secundario,
  grisOsc: mezcla(P.secundario, P.fondo, 0.55),
  oro: P.acento,
  oroClaro: mezcla(P.acento, '#ffffff', 0.4),
};

// cinzel = títulos y frase final; sora = números y rótulos (los nombres se quedan aunque cambie la letra).
export const cinzel = loadTitulos(undefined, {ignoreTooManyRequestsWarning: true}).fontFamily;
export const sora = loadTexto(undefined, {ignoreTooManyRequestsWarning: true}).fontFamily;

export const clamp = (v: number, a = 0, b = 1) => Math.max(a, Math.min(b, v));
export const easeOut = (t: number) => 1 - Math.pow(1 - clamp(t), 3);
export const easeInOut = (t: number) => {
  const x = clamp(t);
  return x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2;
};
// Progreso 0..1 entre dos fotogramas.
export const tramo = (frame: number, from: number, to: number) => clamp((frame - from) / (to - from));
