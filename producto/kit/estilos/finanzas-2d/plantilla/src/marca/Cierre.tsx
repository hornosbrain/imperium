import React from 'react';
import {AbsoluteFill, Img, staticFile, useCurrentFrame, useVideoConfig} from 'remotion';
import {Fondo} from './Fondo';
import {C, cinzel, easeInOut, easeOut, MARCA, rgba, sora, tramo} from './tokens';

// Cierre de marca (3,6 s): sale el logo, se escribe el nombre del canal, una regla de acento y la frase de cierre.
// Todo sale de marca.json; el logo va en public/logo.(svg|png).
export const CIERRE_FRAMES = 108;

const easeOutBack = (t: number) => {
  const c1 = 1.25;
  const c3 = c1 + 1;
  const x = Math.min(1, Math.max(0, t));
  return 1 + c3 * Math.pow(x - 1, 3) + c1 * Math.pow(x - 1, 2);
};

export const Cierre: React.FC<{fondo?: boolean; desde?: number; frase?: string}> = ({fondo = true, desde = 0, frase}) => {
  const frame = useCurrentFrame() - desde;
  const {width, height} = useVideoConfig();
  const u = Math.min(width, height) / 1080;
  const logo = easeOutBack(tramo(frame, 4, 26));
  const nombre = easeInOut(tramo(frame, 22, 52));
  const regla = easeInOut(tramo(frame, 46, 66));
  const lema = easeOut(tramo(frame, 58, 76));
  const sale = 1 - easeInOut(tramo(frame, 96, 108));
  const texto = frase ?? MARCA.cierre.frase;
  const letras = MARCA.canal.toUpperCase();

  const contenido = (
    <AbsoluteFill style={{alignItems: 'center', justifyContent: 'center', flexDirection: 'column', gap: 34 * u, opacity: sale}}>
      {MARCA.cierre.muestra_logo ? (
        <Img
          src={staticFile(MARCA.logo.replace(/^marca\//, ''))}
          style={{width: 260 * u, height: 260 * u, objectFit: 'contain', transform: `scale(${logo})`, opacity: Math.min(1, logo * 1.5)}}
        />
      ) : null}
      <div style={{display: 'grid', gridTemplateColumns: `${nombre}fr`, overflow: 'hidden'}}>
        <div
          style={{
            minWidth: 0,
            whiteSpace: 'nowrap',
            fontFamily: cinzel,
            fontWeight: 700,
            fontSize: Math.min(110 * u, (width * 0.86) / Math.max(4, letras.length * 0.78)),
            letterSpacing: '0.12em',
            paddingLeft: '0.12em',
            color: C.hueso,
            textShadow: `0 0 ${24 * u}px ${rgba(C.hueso, 0.3)}`,
          }}
        >
          {letras}
        </div>
      </div>
      <div style={{width: 420 * u * regla, height: 3 * u, background: C.oro, boxShadow: `0 0 ${14 * u}px ${rgba(C.oro, 0.6)}`}} />
      {texto ? (
        <div
          style={{
            fontFamily: sora,
            fontWeight: 600,
            fontSize: 26 * u,
            letterSpacing: '0.34em',
            paddingLeft: '0.34em',
            color: C.gris,
            opacity: lema,
            transform: `translateY(${(1 - lema) * 14 * u}px)`,
            textAlign: 'center',
          }}
        >
          {texto}
        </div>
      ) : null}
    </AbsoluteFill>
  );
  return fondo ? <Fondo>{contenido}</Fondo> : contenido;
};
