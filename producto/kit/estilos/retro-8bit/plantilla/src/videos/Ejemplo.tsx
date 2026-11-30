import React from 'react';
import {Retro, PropsVideo} from '../retro/Retro';
import {crearEjemplo, DURACION_S} from './ejemplo.escena.js';

export const EJEMPLO_FRAMES = Math.round(DURACION_S * 30);

// El ejemplo no lleva voz: estas palabras de prueba solo muestran cómo salen los subtítulos.
const frase = 'tu canal ahora es un videojuego cada video es un nivel nuevo';
export const EJEMPLO_PROPS: PropsVideo = {
  escenas: [0],
  cues: {},
  palabras: frase.split(' ').map((w, i) => [0.4 + i * 0.62, 0.4 + i * 0.62 + 0.5, w] as [number, number, string]),
  durationInFrames: EJEMPLO_FRAMES,
  offset: 0,
  fps: 30,
};

export const Ejemplo: React.FC<Partial<PropsVideo>> = (p) => <Retro crearEscena={crearEjemplo} props={{...EJEMPLO_PROPS, ...p}} />;
