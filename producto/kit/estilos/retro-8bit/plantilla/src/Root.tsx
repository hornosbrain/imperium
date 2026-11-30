import React from 'react';
import {Composition} from 'remotion';
import {Ejemplo, EJEMPLO_FRAMES} from './videos/Ejemplo';

// V = vertical 9:16 (TikTok, Reels, Shorts). H = horizontal 16:9 (YouTube, Facebook).
// Cada video nuevo se registra aquí dos veces (V y H) con la misma escena: el motor dibuja 360x640 o 640x360 según la composición.
export const Root: React.FC = () => (
  <>
    <Composition id="EjemploV" component={Ejemplo} width={1080} height={1920} fps={30} durationInFrames={EJEMPLO_FRAMES} />
    <Composition id="EjemploH" component={Ejemplo} width={1920} height={1080} fps={30} durationInFrames={EJEMPLO_FRAMES} />
  </>
);
