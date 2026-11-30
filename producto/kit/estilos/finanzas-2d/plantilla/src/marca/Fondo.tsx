import React from 'react';
import {AbsoluteFill, useVideoConfig} from 'remotion';
import {C, rgba} from "./tokens";

// Fondo de marca: negro, rejilla de puntos suave, foco de luz y viñeta.
export const Fondo: React.FC<{focoX?: number; focoY?: number; luz?: number; children?: React.ReactNode}> = ({
  focoX = 0.5,
  focoY = 0.45,
  luz = 1,
  children,
}) => {
  const {width, height} = useVideoConfig();
  const u = Math.min(width, height) / 1080;
  const paso = 38 * u;
  return (
    <AbsoluteFill style={{backgroundColor: C.negro}}>
      <AbsoluteFill
        style={{
          backgroundImage: `radial-gradient(${rgba(C.hueso, 0.2)} ${1.3 * u}px, transparent ${1.9 * u}px)`,
          backgroundSize: `${paso}px ${paso}px`,
          backgroundPosition: `${paso / 2}px ${paso / 2}px`,
        }}
      />
      <AbsoluteFill
        style={{
          background: `radial-gradient(ellipse 62% 48% at ${focoX * 100}% ${focoY * 100}%, ${rgba(C.hueso, 0.11 * luz)}, ${rgba(C.negro, 0)} 72%)`,
        }}
      />
      <AbsoluteFill style={{background: 'radial-gradient(ellipse at center, rgba(0,0,0,0) 42%, rgba(0,0,0,0.78) 100%)'}} />
      {children}
    </AbsoluteFill>
  );
};
