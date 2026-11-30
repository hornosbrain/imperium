import React from 'react';
import {AbsoluteFill, Sequence, useCurrentFrame, useVideoConfig} from 'remotion';
import {Cierre, CIERRE_FRAMES} from '../marca/Cierre';
import {Fondo} from '../marca/Fondo';
import {Moneda, Peon} from '../marca/Peon';
import {Contador, Tesis} from '../marca/Rotulos';
import {C} from '../marca/tokens';
import {BRILLO_O, CUESTA, Esc, Maquina, Pill, Svg, back, enCuesta, eio, eo, monedaEmpujada, seg, useStage} from './kit';

// Video de prueba (10 s): sirve para comprobar que la marca del usuario se aplicó bien.
// Escena 1: el peón empuja la moneda cuesta arriba y el contador sube. Escena 2: la máquina y la corona. Luego el cierre.
export const EJEMPLO_FRAMES = 192 + CIERRE_FRAMES;

const Escena1: React.FC<{t: number}> = ({t}) => {
  const s = 1.05;
  const R = 62;
  const d = 140 + 260 * eio(seg(t, 0.2, 3.6));
  const pe = enCuesta(d);
  const mo = monedaEmpujada(d, s, R, 20);
  const fin = enCuesta(900);
  return (
    <Esc t={t} d={3.9}>
      <Svg>
        <line x1={-700} y1={CUESTA.y0} x2={CUESTA.x0} y2={CUESTA.y0} stroke={C.hueso} strokeWidth={3} strokeDasharray="14 12" opacity={0.55} />
        <line x1={CUESTA.x0} y1={CUESTA.y0} x2={fin.x} y2={fin.y} stroke={C.hueso} strokeWidth={3.5} strokeLinecap="round" />
        <g style={{filter: BRILLO_O}}>
          <Moneda x={mo.x} y={mo.y} r={R} giro={(mo.d / R) * 57.3} />
        </g>
        <Peon x={pe.x} y={pe.y} s={s} inclinacion={20} brazos="empuja" />
      </Svg>
      <Pill x={500} y={770} k={seg(t, 0.4, 0.8)}>TUS PRIMEROS 10.000</Pill>
    </Esc>
  );
};

const Escena2: React.FC<{t: number}> = ({t}) => {
  const giro = t * 160;
  const corona = back(seg(t, 1.2, 1.7));
  return (
    <Esc t={t} d={2.5}>
      <Svg>
        <line x1={-700} y1={640} x2={1700} y2={640} stroke={C.hueso} strokeWidth={3} strokeDasharray="14 12" opacity={0.5} />
        <Maquina x={430} y={640} s={0.95} giro={giro} />
        {[0, 1, 2].map((i) => {
          const p = seg(t, 0.3 + i * 0.25, 0.9 + i * 0.25);
          return p > 0 ? <Moneda key={i} x={620 + p * 90} y={600 - 60 * Math.sin(Math.PI * p) + p * 20} r={18} giro={p * 300} /> : null;
        })}
        <Peon x={790} y={640} s={0.95 + 0.05 * corona} corona={corona > 0.5} />
      </Svg>
    </Esc>
  );
};

export const Ejemplo: React.FC = () => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const st = useStage();
  const t = frame / fps;
  const valor = Math.round(10000 * eo(seg(t, 0.2, 3.6)));
  return (
    <AbsoluteFill>
      <Fondo>
        <Escena1 t={t} />
        <Escena2 t={t - 3.9} />
        {t < 3.9 ? (
          <div style={{position: 'absolute', left: 0, right: 0, top: st.v ? st.height * 0.16 : st.height * 0.06}}>
            <Contador titulo="SU DINERO" valor={valor} u={st.u} />
          </div>
        ) : null}
        {t >= 3.9 && t < 6.4 ? (
          <div style={{position: 'absolute', left: 0, right: 0, top: st.v ? st.height * 0.2 : st.height * 0.08, opacity: eo(seg(t, 4.1, 4.6))}}>
            <Tesis u={st.u}>CONSTRUYE LA MÁQUINA.</Tesis>
          </div>
        ) : null}
      </Fondo>
      <Sequence from={192}>
        <Cierre />
      </Sequence>
    </AbsoluteFill>
  );
};
