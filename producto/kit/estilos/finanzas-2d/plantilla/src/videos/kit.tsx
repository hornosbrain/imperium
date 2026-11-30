import React from 'react';
import {useVideoConfig} from 'remotion';
import {C, clamp, easeInOut, easeOut, rgba, sora} from '../marca/tokens';

// Caja de herramientas de las escenas. Todo se dibuja en un escenario de 1000×800
// que se escala y se centra igual en vertical (9:16) y horizontal (16:9).

export const seg = (t: number, a: number, b: number) => clamp((t - a) / (b - a));
export const eo = easeOut;
export const eio = easeInOut;
export const lerp = (a: number, b: number, k: number) => a + (b - a) * k;
export const back = (t: number) => {
  const c1 = 1.7;
  const c3 = c1 + 1;
  const x = clamp(t);
  return 1 + c3 * Math.pow(x - 1, 3) + c1 * Math.pow(x - 1, 2);
};

export const BRILLO_B = `drop-shadow(0 0 9px ${rgba(C.hueso, 0.3)})`;
export const BRILLO_O = `drop-shadow(0 0 13px ${rgba(C.oro, 0.55)})`;

export const useStage = () => {
  const {width, height} = useVideoConfig();
  const v = height > width;
  const k = v ? width / 1000 : Math.min(width / 1000, (height * 0.74) / 800);
  const x0 = (width - 1000 * k) / 2;
  const y0 = v ? height * 0.335 : height * 0.235;
  return {width, height, v, k, x0, y0, u: Math.min(width, height) / 1080};
};

export const Stage: React.FC<{opacity?: number; children: React.ReactNode}> = ({opacity = 1, children}) => {
  const s = useStage();
  return (
    <div style={{position: 'absolute', left: s.x0, top: s.y0, width: 1000, height: 800, transform: `scale(${s.k})`, transformOrigin: '0 0', opacity}}>
      {children}
    </div>
  );
};

// Una escena: aparece y se va con un fundido corto.
export const Esc: React.FC<{t: number; d: number; sinEntrada?: boolean; children: React.ReactNode}> = ({t, d, sinEntrada = false, children}) => {
  if (t < 0 || t >= d) {
    return null;
  }
  const a = Math.min(sinEntrada ? 1 : seg(t, 0, 0.2), 1 - seg(t, d - 0.16, d));
  return (
    <Stage opacity={a}>
      <div style={{position: 'absolute', inset: 0, transform: `scale(${0.985 + 0.015 * eo(seg(t, 0, 0.45))})`, transformOrigin: '50% 50%'}}>{children}</div>
    </Stage>
  );
};

export const Svg: React.FC<{children: React.ReactNode}> = ({children}) => (
  <svg width={1000} height={800} viewBox="0 0 1000 800" style={{position: 'absolute', left: 0, top: 0, overflow: 'visible'}}>
    {children}
  </svg>
);

// Texto dentro del svg (rótulos chicos en mayúsculas espaciadas).
export const T: React.FC<{
  x: number;
  y: number;
  children: React.ReactNode;
  size?: number;
  color?: string;
  anchor?: 'start' | 'middle' | 'end';
  w?: number;
  sp?: number;
  op?: number;
}> = ({x, y, children, size = 22, color = C.hueso, anchor = 'middle', w = 600, sp = 0.18, op = 1}) => (
  <text x={x} y={y} textAnchor={anchor} fontFamily={sora} fontWeight={w} fontSize={size} letterSpacing={`${sp}em`} fill={color} opacity={op}>
    {children}
  </text>
);

// Píldora de texto en coordenadas del escenario. k = aparición 0..1.
export const Pill: React.FC<{x: number; y: number; k?: number; hueca?: boolean; size?: number; children: React.ReactNode}> = ({
  x,
  y,
  k = 1,
  hueca = false,
  size = 22,
  children,
}) =>
  k <= 0 ? null : (
    <div
      style={{
        position: 'absolute',
        left: x,
        top: y,
        transform: `translate(-50%, -50%) scale(${0.86 + 0.14 * back(k)})`,
        opacity: clamp(k * 1.8),
        fontFamily: sora,
        fontWeight: 700,
        fontSize: size,
        letterSpacing: '0.18em',
        padding: `${size * 0.42}px ${size * 0.9}px ${size * 0.42}px ${size * 1.08}px`,
        borderRadius: 999,
        color: hueca ? C.hueso : C.negro,
        background: hueca ? rgba(C.negro, 0.72) : C.hueso,
        border: `2px solid ${C.hueso}`,
        whiteSpace: 'nowrap',
        boxShadow: hueca ? 'none' : `0 0 20px ${rgba(C.hueso, 0.32)}`,
      }}
    >
      {children}
    </div>
  );

export const Engranaje: React.FC<{x: number; y: number; r: number; giro?: number; n?: number; color?: string}> = ({x, y, r, giro = 0, n = 8, color = C.hueso}) => (
  <g transform={`translate(${x} ${y}) rotate(${giro})`}>
    {Array.from({length: n}, (_, i) => (
      <rect key={i} x={-r * 0.17} y={-r * 1.24} width={r * 0.34} height={r * 0.36} rx={r * 0.05} fill={color} transform={`rotate(${(360 / n) * i})`} />
    ))}
    <circle r={r} fill={C.negro} stroke={color} strokeWidth={4} />
    <circle r={r * 0.36} fill="none" stroke={color} strokeWidth={3.5} />
  </g>
);

// La máquina: caja con engranajes, tolva arriba y boca de salida a la derecha. (x, y) = centro de la base.
export const Maquina: React.FC<{x: number; y: number; s?: number; giro?: number; op?: number}> = ({x, y, s = 1, giro = 0, op = 1}) => (
  <g transform={`translate(${x} ${y}) scale(${s})`} opacity={op}>
    <path d="M -72 -264 L 12 -264 L -10 -212 L -50 -212 Z" fill="none" stroke={C.hueso} strokeWidth={4} strokeLinejoin="round" />
    <path d="M 78 -212 V -252 M 58 -252 H 98" stroke={C.hueso} strokeWidth={4} strokeLinecap="round" fill="none" />
    <rect x={-150} y={-210} width={300} height={210} rx={10} fill={C.negro} stroke={C.hueso} strokeWidth={4} />
    <Engranaje x={-58} y={-104} r={46} giro={giro} />
    <Engranaje x={44} y={-68} r={30} giro={-giro * 1.53 + 14} />
    <Engranaje x={66} y={-150} r={20} giro={giro * 2.3} />
    <path d="M 150 -54 L 198 -42 L 198 -12 L 150 -12" fill={C.negro} stroke={C.hueso} strokeWidth={4} strokeLinejoin="round" />
  </g>
);

export const Check: React.FC<{x: number; y: number; s?: number; color?: string; k?: number}> = ({x, y, s = 1, color = C.hueso, k = 1}) => (
  <path
    d="M -24 2 L -7 19 L 26 -18"
    transform={`translate(${x} ${y}) scale(${s})`}
    fill="none"
    stroke={color}
    strokeWidth={9}
    strokeLinecap="round"
    strokeLinejoin="round"
    strokeDasharray={80}
    strokeDashoffset={80 * (1 - clamp(k))}
  />
);

// Cuesta compartida por el gancho y el final.
export const CUESTA = {x0: 60, y0: 690, ang: 20};
const RAD = (CUESTA.ang * Math.PI) / 180;
export const enCuesta = (d: number) => ({x: CUESTA.x0 + Math.cos(RAD) * d, y: CUESTA.y0 - Math.sin(RAD) * d});
export const sobreCuesta = (d: number, r: number) => {
  const p = enCuesta(d);
  return {x: p.x - Math.sin(RAD) * r, y: p.y - Math.cos(RAD) * r};
};
// Dónde queda la moneda (radio R) cuando el peón (pies en d, escala s, inclinado incl°) la empuja con las manos.
export const monedaEmpujada = (d: number, s: number, R: number, incl: number) => {
  const pe = enCuesta(d);
  const ri = (incl * Math.PI) / 180;
  const mano = {x: pe.x + (65 * Math.cos(ri) + 81 * Math.sin(ri)) * s, y: pe.y + (65 * Math.sin(ri) - 81 * Math.cos(ri)) * s};
  let dd = d + R * 4;
  for (; dd > d; dd -= 1.5) {
    const c = sobreCuesta(dd, R);
    if (Math.hypot(c.x - mano.x, c.y - mano.y) <= R * 1.04) {
      break;
    }
  }
  return {d: dd, ...sobreCuesta(dd, R)};
};
