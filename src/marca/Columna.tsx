import React from 'react';
import {C} from './tokens';

// Proporciones de una columna (en unidades de «u»): fuste, capitel y basa.
export const COL = {fuste: 30, cap: 46, capH: 9, estrias: 2};
// Alturas relativas de las 4 columnas del logo (la 4.ª es la más alta y lleva capitel de oro).
export const ALTURAS = [0.34, 0.54, 0.76, 1];

// Una columna dibujada con rects dentro de un <svg>. (x = centro, y = suelo, h = altura total.)
export const ColumnaSvg: React.FC<{
  x: number;
  y: number;
  h: number;
  u: number;
  oro?: number; // 0..1 cuánto oro lleva el capitel
  capitel?: number; // 0..1 aparición del capitel
  color?: string;
  opacity?: number;
}> = ({x, y, h, u, oro = 0, capitel = 1, color = C.hueso, opacity = 1}) => {
  const fw = COL.fuste * u;
  const cw = COL.cap * u;
  const ch = COL.capH * u;
  const alto = Math.max(h, ch * 2);
  const capW = cw * (0.6 + 0.4 * capitel);
  return (
    <g opacity={opacity}>
      <rect x={x - cw / 2} y={y - ch} width={cw} height={ch} fill={color} />
      <rect x={x - fw / 2} y={y - alto + ch} width={fw} height={alto - 2 * ch} fill={color} />
      <rect x={x - fw / 6 - u} y={y - alto + ch * 1.9} width={u * 2} height={Math.max(0, alto - ch * 3.8)} fill={C.negro} opacity={0.9} />
      <rect x={x + fw / 6 - u} y={y - alto + ch * 1.9} width={u * 2} height={Math.max(0, alto - ch * 3.8)} fill={C.negro} opacity={0.9} />
      <rect x={x - capW / 2} y={y - alto} width={capW} height={ch} fill={color} opacity={capitel} />
      <rect x={x - capW / 2} y={y - alto} width={capW} height={ch} fill={C.oro} opacity={capitel * oro} />
    </g>
  );
};

// Logo estático: 4 columnas que suben sobre una línea de suelo.
export const LogoColumnas: React.FC<{size: number; suelo?: boolean}> = ({size, suelo = true}) => {
  const u = size / 300;
  const paso = 62 * u;
  const H = 205 * u;
  const y = size * 0.82;
  const x0 = size / 2 - paso * 1.5;
  return (
    <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`}>
      {ALTURAS.map((a, i) => (
        <ColumnaSvg key={i} x={x0 + paso * i} y={y} h={H * a} u={u} oro={i === 3 ? 1 : 0} />
      ))}
      {suelo ? <rect x={x0 - 44 * u} y={y + 7 * u} width={paso * 3 + 88 * u} height={3 * u} fill={C.hueso} /> : null}
    </svg>
  );
};
