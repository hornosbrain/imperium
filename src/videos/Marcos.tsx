import React from 'react';
import {AbsoluteFill, useVideoConfig} from 'remotion';
import {Fondo} from '../marca/Fondo';
import {Moneda, Peon, Pila} from '../marca/Peon';
import {Contador, Pildora, Tesis} from '../marca/Rotulos';
import {C} from '../marca/tokens';

// Marcos de estilo (fotos fijas) para aprobar el look antes de animar.
// Sirven en vertical (9:16) y horizontal (16:9): misma escena, otra composición.

export const MarcoGancho: React.FC = () => {
  const {width, height} = useVideoConfig();
  const u = Math.min(width, height) / 1080;
  const v = height > width;
  const ang = v ? 24 : 20;
  const rad = (ang * Math.PI) / 180;
  const dir = {x: Math.cos(rad), y: -Math.sin(rad)};
  const nor = {x: -Math.sin(rad), y: -Math.cos(rad)};
  const x0 = v ? width * 0.1 : width * 0.3;
  const y0 = v ? height * 0.69 : height * 0.86;
  const P = (d: number) => ({x: x0 + dir.x * d, y: y0 + dir.y * d});
  const s = (v ? 1.7 : 1.45) * u;
  const R = (v ? 165 : 140) * u;
  const dPeon = (v ? 250 : 300) * u;
  const pe = P(dPeon);
  const incl = 20;
  const ri = (incl * Math.PI) / 180;
  // manos del peón (punto local 65,-81 girado e inclinado)
  const mano = {
    x: pe.x + (65 * Math.cos(ri) + 81 * Math.sin(ri)) * s,
    y: pe.y + (65 * Math.sin(ri) - 81 * Math.cos(ri)) * s,
  };
  // la moneda descansa en la cuesta y toca las manos
  // (se busca desde lejos hacia el peón: el primer punto donde la moneda roza las manos)
  let pc = {x: P(dPeon + R * 4).x + nor.x * R, y: P(dPeon + R * 4).y + nor.y * R};
  for (let d = dPeon + R * 4; d > dPeon; d -= 2) {
    const c = {x: P(d).x + nor.x * R, y: P(d).y + nor.y * R};
    if (Math.hypot(c.x - mano.x, c.y - mano.y) <= R * 1.04) {
      pc = c;
      break;
    }
  }
  const fin = P(width * 1.4);
  return (
    <Fondo focoX={pc.x / width} focoY={(pc.y - R * 0.4) / height}>
      <svg width={width} height={height} viewBox={`0 0 ${width} ${height}`} style={{position: 'absolute', inset: 0, filter: `drop-shadow(0 0 ${14 * u}px rgba(242,239,230,0.28))`}}>
        <line x1={0} y1={y0} x2={x0} y2={y0} stroke={C.hueso} strokeWidth={3 * u} strokeDasharray={`${14 * u} ${12 * u}`} opacity={0.6} />
        <line x1={x0} y1={y0} x2={fin.x} y2={fin.y} stroke={C.hueso} strokeWidth={3.5 * u} strokeLinecap="round" />
        {[0.45, 0.62, 0.8].map((k, i) => (
          <line
            key={i}
            x1={pe.x - (150 + i * 46) * u}
            y1={pe.y - 150 * s * k}
            x2={pe.x - (70 + i * 30) * u}
            y2={pe.y - 150 * s * k - 30 * u * Math.tan(rad)}
            stroke={C.hueso}
            strokeWidth={3 * u}
            strokeLinecap="round"
            opacity={0.35 - i * 0.08}
          />
        ))}
      </svg>
      <svg width={width} height={height} viewBox={`0 0 ${width} ${height}`} style={{position: 'absolute', inset: 0, filter: `drop-shadow(0 0 ${22 * u}px rgba(217,169,58,0.5))`}}>
        <Moneda x={pc.x} y={pc.y} r={R} giro={-12} />
      </svg>
      <svg width={width} height={height} viewBox={`0 0 ${width} ${height}`} style={{position: 'absolute', inset: 0, filter: `drop-shadow(0 0 ${14 * u}px rgba(11,11,12,0.9)) drop-shadow(0 0 ${12 * u}px rgba(242,239,230,0.25))`}}>
        <Peon x={pe.x} y={pe.y} s={s} inclinacion={incl} brazos="empuja" />
      </svg>
      <AbsoluteFill>
        <div style={{position: 'absolute', left: 0, right: 0, top: v ? height * 0.115 : height * 0.07, textAlign: 'center'}}>
          <Pildora u={u} hueca>
            LEY 01
          </Pildora>
        </div>
        <Contador titulo="SU DINERO" valor={1100} u={u * (v ? 1 : 0.92)} style={{position: 'absolute', left: 0, right: 0, top: v ? height * 0.165 : height * 0.15}} />
        <div style={{position: 'absolute', left: 0, right: 0, top: v ? height * 0.79 : height * 0.9, textAlign: 'center'}}>
          <Pildora u={u * 1.12}>TUS PRIMEROS 10.000 €</Pildora>
        </div>
      </AbsoluteFill>
    </Fondo>
  );
};

export const MarcoFinal: React.FC = () => {
  const {width, height} = useVideoConfig();
  const u = Math.min(width, height) / 1080;
  const v = height > width;
  const ys = v ? height * 0.62 : height * 0.7;
  const cx = width / 2;
  const s = (v ? 1.9 : 1.6) * u;
  const xr = cx - (v ? 150 : 190) * u;
  const xp = cx + (v ? 170 : 210) * u;
  return (
    <Fondo focoX={xr / width} focoY={(ys - 200 * u) / height} luz={1.25}>
      <svg width={width} height={height} viewBox={`0 0 ${width} ${height}`} style={{position: 'absolute', inset: 0, filter: `drop-shadow(0 0 ${16 * u}px rgba(242,239,230,0.32))`}}>
        <line x1={cx - 420 * u} y1={ys} x2={cx + 420 * u} y2={ys} stroke={C.hueso} strokeWidth={3 * u} strokeDasharray={`${14 * u} ${12 * u}`} opacity={0.6} />
        <Peon x={xr} y={ys} s={s} corona brazos="abajo" />
      </svg>
      <svg width={width} height={height} viewBox={`0 0 ${width} ${height}`} style={{position: 'absolute', inset: 0, filter: `drop-shadow(0 0 ${20 * u}px rgba(217,169,58,0.45))`}}>
        <Pila x={xp} y={ys} n={9} w={150 * u} />
        <Pila x={xp + 170 * u} y={ys} n={5} w={150 * u} />
        <Moneda x={xp + 85 * u} y={ys - 330 * u} r={46 * u} giro={10} />
      </svg>
      <AbsoluteFill>
        <div style={{position: 'absolute', left: 0, right: 0, top: v ? height * 0.115 : height * 0.07, textAlign: 'center'}}>
          <Pildora u={u} hueca>
            LEY 01
          </Pildora>
        </div>
        <Contador titulo="SU DINERO" valor={100000} u={u * (v ? 1 : 0.92)} style={{position: 'absolute', left: 0, right: 0, top: v ? height * 0.165 : height * 0.15}} />
        <Tesis u={u * (v ? 1 : 0.95)} style={{position: 'absolute', left: 0, right: 0, top: v ? height * 0.71 : height * 0.79}}>
          CONSTRUYE{v ? <br /> : ' '}LA MÁQUINA.
        </Tesis>
      </AbsoluteFill>
    </Fondo>
  );
};
