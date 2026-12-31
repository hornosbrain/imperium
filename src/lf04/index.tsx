// Entrada propia de LF04: así el bundle no carga los demás videos.
import React from 'react';
import {Composition, registerRoot} from 'remotion';
import {LF04Hojas} from './Hojas';
registerRoot(() => <Composition id="LF04Hojas" component={LF04Hojas} width={1920} height={1080} fps={30} durationInFrames={53} />);
