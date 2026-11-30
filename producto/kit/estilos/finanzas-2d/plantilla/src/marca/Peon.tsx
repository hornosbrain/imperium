import React from 'react';
import {C, MARCA} from './tokens';

// El personaje del estilo: un peón (cabeza + cuerpo de campana).
// Sin corona = el que todavía empuja. Con corona de oro = el Rey (el que construyó).
// Se dibuja dentro de un <svg>; (x, y) son los pies y `s` la escala (1 = 190 px de alto con corona).
export const Peon: React.FC<{
  x: number;
  y: number;
  s?: number;
  corona?: boolean;
  color?: string;
  inclinacion?: number; // grados hacia delante
  brazos?: 'abajo' | 'empuja' | 'arriba';
  opacity?: number;
}> = ({x, y, s = 1, corona = false, color = C.hueso, inclinacion = 0, brazos = 'abajo', opacity = 1}) => (
  <g transform={`translate(${x} ${y}) rotate(${inclinacion}) scale(${s})`} opacity={opacity}>
    {brazos === 'empuja' ? (
      <g stroke={color} strokeWidth={10} strokeLinecap="round" fill="none">
        <path d="M 8 -74 L 64 -92" />
        <path d="M 8 -58 L 66 -70" />
      </g>
    ) : null}
    {brazos === 'arriba' ? (
      <g stroke={color} strokeWidth={10} strokeLinecap="round" fill="none">
        <path d="M -12 -74 L -40 -118" />
        <path d="M 12 -74 L 40 -118" />
      </g>
    ) : null}
    <path d="M -28 0 L -16 -80 Q 0 -96 16 -80 L 28 0 Z" fill={color} />
    <circle cx={0} cy={-116} r={23} fill={color} />
    {corona ? <path d="M -19 -141 L -19 -162 L -9 -152 L 0 -167 L 9 -152 L 19 -162 L 19 -141 Z" fill={C.oro} /> : null}
  </g>
);

// Moneda de oro (también hace de «piedra» cuando es grande).
export const Moneda: React.FC<{x: number; y: number; r: number; giro?: number; signo?: string}> = ({x, y, r, giro = 0, signo = MARCA.moneda.simbolo}) => (
  <g transform={`translate(${x} ${y}) rotate(${giro})`}>
    <circle r={r} fill={C.negro} stroke={C.oro} strokeWidth={Math.max(3, r * 0.075)} />
    <circle r={r * 0.78} fill="none" stroke={C.oro} strokeWidth={Math.max(1.5, r * 0.02)} opacity={0.55} />
    <text
      x={0}
      y={r * 0.31}
      textAnchor="middle"
      fontFamily="Sora, sans-serif"
      fontWeight={700}
      fontSize={r * 0.88}
      fill={C.oro}
    >
      {signo}
    </text>
  </g>
);

// Pila de monedas vista de lado.
export const Pila: React.FC<{x: number; y: number; n: number; w: number}> = ({x, y, n, w}) => {
  const h = w * 0.2;
  return (
    <g>
      {Array.from({length: n}, (_, i) => (
        <g key={i} transform={`translate(${x} ${y - i * h * 0.92})`}>
          <rect x={-w / 2} y={-h} width={w} height={h} rx={h / 2} fill={C.negro} stroke={C.oro} strokeWidth={Math.max(2, w * 0.03)} />
        </g>
      ))}
    </g>
  );
};
