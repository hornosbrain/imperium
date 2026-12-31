// Técnica «tebeo de kiosco»: papel + color corrido + puntos de imprenta en la sombra + tinta más gorda abajo a la derecha.
import React, {useId} from 'react';
import {interpolateColors} from 'remotion';
import {loadFont} from '@remotion/google-fonts/Mali';

const {fontFamily} = loadFont('normal', {weights: ['700'], subsets: ['latin']});

export type Paleta = {nombre: string; tinta: string; papel: string; base: string; oscuro: string; acento: string; piel: string};
// El amarillo no está aquí a propósito: en Imperium el oro es solo del dinero.
export const PALETAS: Record<'azul' | 'menta' | 'violeta', Paleta> = {
  azul: {nombre: 'Azul', tinta: '#1b2036', papel: '#fff4d6', base: '#1f8fd6', oscuro: '#0d3b66', acento: '#f25f4c', piel: '#f8cfa8'},
  menta: {nombre: 'Menta', tinta: '#22223b', papel: '#fdf0d5', base: '#19b394', oscuro: '#0b5351', acento: '#ef6f6c', piel: '#f8cfa8'},
  violeta: {nombre: 'Violeta', tinta: '#231942', papel: '#fff1e0', base: '#8e5bd9', oscuro: '#4a2580', acento: '#ff7f51', piel: '#f8cfa8'},
};
export const Pal = React.createContext<Paleta>(PALETAS.azul);
export const mezcla = (a: string, b: string, t: number) => interpolateColors(t, [0, 1], [a, b]);

const CORRE = 'translate(6 5)';

/** Trama de puntos de un color; devuelve [defs, url]. */
const useTrama = (color: string): [React.ReactNode, string] => {
  const id = 't' + useId().replace(/:/g, '');
  return [
    <pattern key="t" id={id} width={9} height={9} patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><circle cx={4.5} cy={4.5} r={3} fill={color} /></pattern>,
    `url(#${id})`,
  ];
};

/** Forma cerrada. `sombra` = zona (path) que lleva puntos; se recorta sola a la forma. */
export const Forma: React.FC<{d: string; c: string; sombra?: string; punto?: string; w?: number}> = ({d, c, sombra, punto, w = 7}) => {
  const p = React.useContext(Pal);
  const clip = 'c' + useId().replace(/:/g, '');
  const [def, url] = useTrama(punto ?? mezcla(c, p.tinta, 0.5));
  return (
    <g strokeLinejoin="round">
      <defs>{sombra ? def : null}<clipPath id={clip}><path d={d} /></clipPath></defs>
      <path d={d} fill={p.tinta} stroke={p.tinta} strokeWidth={w} transform="translate(2.5 3)" />
      <path d={d} fill={p.papel} />
      <path d={d} fill={c} transform={CORRE} />
      {sombra ? <g clipPath={`url(#${clip})`}><path d={sombra} fill={url} /></g> : null}
      <path d={d} fill="none" stroke={p.tinta} strokeWidth={w} />
    </g>
  );
};

/** Tubo (brazo, pierna): un trazo gordo con tinta alrededor y puntos en el lado de la sombra. */
export const Tubo: React.FC<{d: string; c: string; g: number; w?: number; cap?: 'round' | 'butt'}> = ({d, c, g, w = 7, cap = 'round'}) => {
  const p = React.useContext(Pal);
  const [def, url] = useTrama(mezcla(c, p.tinta, 0.5));
  // Los extremos rectos (bajos, puños) llevan su raya de tinta.
  const n = (d.match(/-?[\d.]+/g) ?? []).map(Number), u = n.length;
  const raya = (x: number, y: number, x2: number, y2: number) => {
    const l = Math.hypot(x2 - x, y2 - y) || 1, nx = (-(y2 - y) / l) * (g / 2), ny = ((x2 - x) / l) * (g / 2);
    return `M${x - nx},${y - ny} L${x + nx},${y + ny}`;
  };
  const st = {d, fill: 'none', strokeLinejoin: 'round', strokeLinecap: cap} as const;
  return (
    <g>
      <defs>{def}</defs>
      <path {...st} stroke={p.tinta} strokeWidth={g + w} transform="translate(2.5 3)" />
      <path {...st} stroke={p.tinta} strokeWidth={g + w} />
      <path {...st} stroke={p.papel} strokeWidth={g - w} />
      <path {...st} stroke={c} strokeWidth={g - w - 3} transform="translate(2 1.5)" />
      <path {...st} stroke={url} strokeWidth={g * 0.36} transform={`translate(${g * 0.2} ${g * 0.05})`} strokeLinecap="butt" />
      {cap === 'butt' && !/[VH]/.test(d) ? <path d={raya(n[0], n[1], n[2], n[3]) + raya(n[u - 2], n[u - 1], n[u - 4], n[u - 3])} stroke={p.tinta} strokeWidth={w} strokeLinecap="round" /> : null}
    </g>
  );
};

export const Linea: React.FC<{d: string; w?: number; c?: string}> = ({d, w = 6, c}) => {
  const p = React.useContext(Pal);
  return <path d={d} fill="none" stroke={c ?? p.tinta} strokeWidth={w} strokeLinecap="round" strokeLinejoin="round" />;
};

export const Txt: React.FC<{x: number; y: number; t: string; s?: number; c?: string}> = ({x, y, t, s = 30, c}) => {
  const p = React.useContext(Pal);
  return <text x={x} y={y} textAnchor="middle" fontFamily={fontFamily} fontWeight={700} fontSize={s} fill={c ?? p.tinta}>{t}</text>;
};
