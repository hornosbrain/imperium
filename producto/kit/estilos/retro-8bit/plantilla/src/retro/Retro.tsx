// Pinta una escena retro en Remotion: la escena 3D se dibuja en 360x640 (o 640x360) y se agranda x3 con píxeles duros.
import React, {useLayoutEffect, useRef, useState} from 'react';
import {continueRender, delayRender, staticFile, useCurrentFrame, useVideoConfig} from 'remotion';
import {loadFont} from '@remotion/google-fonts/PressStart2P';
import {C, MARCA} from '../marca/tokens';
import {crear} from './motor.js';

const {fontFamily, waitUntilDone} = loadFont(undefined, {ignoreTooManyRequestsWarning: true});

export type Escena = {
  init: (K: unknown, sc: unknown, cam: unknown, ctx: unknown) => void;
  frame: (t: number) => void;
  hud?: (h: unknown, t: number) => void;
  post?: (t: number) => {gris?: number; rojo?: number; oscuro?: number};
  cielo?: (t: number) => [string, string, string];
};
export type PropsVideo = {
  escenas: number[];
  cues: Record<string, number>;
  palabras?: [number, number, string][];
  durationInFrames: number;
  offset: number;
  fps: number;
};

// crearEscena: función que devuelve una escena nueva (cada composición tiene la suya).
export const Retro: React.FC<{crearEscena: () => Escena; props: PropsVideo}> = ({crearEscena, props}) => {
  const frame = useCurrentFrame();
  const {width, height, fps} = useVideoConfig();
  const W = width > height ? 640 : 360;
  const H = width > height ? 360 : 640;
  const ref = useRef<HTMLCanvasElement>(null);
  const dibujar = useRef<((t: number) => void) | null>(null);
  // logo y letra cargados antes del primer fotograma
  const [listo] = useState(() => delayRender('logo y letra del HUD'));
  const [logo, setLogo] = useState<HTMLImageElement | null | undefined>(undefined);

  useLayoutEffect(() => {
    const img = new Image();
    // la letra se registra cuando termina de bajar: hay que esperarla antes de escribir en el canvas
    const fin = (x: HTMLImageElement | null) => waitUntilDone().then(() => setLogo(x), () => setLogo(x));
    img.onload = () => fin(img);
    img.onerror = () => fin(null);
    img.src = staticFile(MARCA.logo.replace(/^marca\//, ''));
  }, []);

  useLayoutEffect(() => {
    if (logo === undefined || !ref.current) return;
    if (!dibujar.current) dibujar.current = crear(ref.current, crearEscena(), W, H, {props, marca: MARCA, C, logo, fuente: fontFamily});
    dibujar.current?.(frame / fps);
    continueRender(listo);
  }, [frame, logo, fps, W, H, crearEscena, props, listo]);

  return (
    <canvas
      ref={ref}
      width={W}
      height={H}
      style={{width: '100%', height: '100%', imageRendering: 'pixelated', display: 'block', background: '#000'}}
    />
  );
};
