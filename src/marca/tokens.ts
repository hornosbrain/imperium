import {loadFont as loadCinzel} from '@remotion/google-fonts/Cinzel';
import {loadFont as loadSora} from '@remotion/google-fonts/Sora';

// Paleta de Imperium: negro, blanco hueso y oro SOLO para el dinero.
export const C = {
  negro: '#0B0B0C',
  hueso: '#F2EFE6',
  gris: '#8F8C85',
  grisOsc: '#3B3A37',
  oro: '#D9A93A',
  oroClaro: '#F3D58A',
};

// Cinzel = títulos, logo y frase final. Sora = números y rótulos.
export const cinzel = loadCinzel('normal', {weights: ['500', '700'], subsets: ['latin']}).fontFamily;
export const sora = loadSora('normal', {weights: ['400', '600', '700'], subsets: ['latin', 'latin-ext']}).fontFamily;

export const clamp = (v: number, a = 0, b = 1) => Math.max(a, Math.min(b, v));
export const easeOut = (t: number) => 1 - Math.pow(1 - clamp(t), 3);
export const easeInOut = (t: number) => {
  const x = clamp(t);
  return x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2;
};
// Progreso 0..1 entre dos fotogramas.
export const tramo = (frame: number, from: number, to: number) => clamp((frame - from) / (to - from));
