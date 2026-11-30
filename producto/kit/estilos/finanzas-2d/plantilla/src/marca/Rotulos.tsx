import React from 'react';
import {C, cinzel, MARCA, rgba, sora} from "./tokens";

// Dinero con la moneda y el formato de la marca (marca.json → moneda).
export const euros = (n: number) => (MARCA.moneda.delante ? `${MARCA.moneda.simbolo}${miles(n)}` : `${miles(n)} ${MARCA.moneda.simbolo}`);
export const miles = (n: number) => Math.round(n).toLocaleString(MARCA.moneda.locale, {useGrouping: "always"} as unknown as Intl.NumberFormatOptions);

// Contador de dinero: rótulo chico arriba y cifra grande en oro.
export const Contador: React.FC<{titulo: string; valor: number; u: number; signo?: string; style?: React.CSSProperties}> = ({
  titulo,
  valor,
  u,
  signo = MARCA.moneda.simbolo,
  style,
}) => (
  <div style={{textAlign: 'center', ...style}}>
    <div style={{fontFamily: sora, fontWeight: 600, fontSize: 22 * u, letterSpacing: '0.34em', paddingLeft: '0.34em', color: C.gris}}>{titulo}</div>
    <div
      style={{
        fontFamily: sora,
        fontWeight: 700,
        fontSize: 92 * u,
        lineHeight: 1.15,
        color: C.oro,
        fontVariantNumeric: 'tabular-nums',
        textShadow: `0 0 ${26 * u}px ${rgba(C.oro, 0.45)}`,
      }}
    >
      {MARCA.moneda.delante ? `${signo}${miles(valor)}` : `${miles(valor)} ${signo}`}
    </div>
  </div>
);

// Píldora de rótulo (blanca rellena o solo contorno).
export const Pildora: React.FC<{children: React.ReactNode; u: number; hueca?: boolean; style?: React.CSSProperties}> = ({children, u, hueca = false, style}) => (
  <div
    style={{
      display: 'inline-block',
      fontFamily: sora,
      fontWeight: 700,
      fontSize: 21 * u,
      letterSpacing: '0.2em',
      padding: `${9 * u}px ${20 * u}px ${9 * u}px ${24 * u}px`,
      borderRadius: 999,
      color: hueca ? C.hueso : C.negro,
      background: hueca ? 'transparent' : C.hueso,
      border: `${2 * u}px solid ${C.hueso}`,
      whiteSpace: 'nowrap',
      ...style,
    }}
  >
    {children}
  </div>
);

// Frase-tesis final, en Cinzel.
export const Tesis: React.FC<{children: React.ReactNode; u: number; style?: React.CSSProperties}> = ({children, u, style}) => (
  <div
    style={{
      fontFamily: cinzel,
      fontWeight: 700,
      fontSize: 66 * u,
      letterSpacing: '0.1em',
      lineHeight: 1.2,
      color: C.hueso,
      textAlign: 'center',
      textShadow: `0 0 ${22 * u}px ${rgba(C.hueso, 0.35)}`,
      ...style,
    }}
  >
    {children}
  </div>
);
