import React from 'react';
import {AbsoluteFill, useCurrentFrame, useVideoConfig} from 'remotion';
import {Cierre, CIERRE_FRAMES} from '../marca/Cierre';
import {Fondo} from '../marca/Fondo';
import {Moneda, Peon, Pila} from '../marca/Peon';
import {C, cinzel, sora} from '../marca/tokens';
import {back, eio, eo, lerp, seg} from './kit';

// Piezas del largo de YouTube (L01): tarjeta de capítulo, título del gancho, final con pantalla final y miniatura.
// Todo en 1920×1080 (la miniatura en 1280×720). Los capítulos son los videos ya renderizados.

const Salida: React.FC<{dur: number; children: React.ReactNode}> = ({dur, children}) => {
  const f = useCurrentFrame();
  const op = 1 - seg(f, dur - 8, dur);
  return <AbsoluteFill style={{opacity: op}}>{children}</AbsoluteFill>;
};

// ---------- tarjeta de capítulo ----------
export type CapProps = {n: number; total: number; titulo: string; durationInFrames: number};
export const CAP_DEF: CapProps = {n: 1, total: 6, titulo: 'TUS PRIMEROS 10.000 €', durationInFrames: 105};

export const Capitulo: React.FC<CapProps> = ({n, total, titulo, durationInFrames}) => {
  const f = useCurrentFrame();
  const t = f / 30;
  const num = back(seg(t, 0.05, 0.55));
  const regla = eio(seg(t, 0.35, 0.95));
  const pal = titulo.split(' ');
  return (
    <Fondo luz={0.95}>
      <Salida dur={durationInFrames}>
        <AbsoluteFill style={{alignItems: 'center', justifyContent: 'center'}}>
          <div style={{position: 'absolute', top: 250, fontFamily: sora, fontWeight: 600, fontSize: 26, letterSpacing: '0.5em', paddingLeft: '0.5em',
            color: C.gris, opacity: eo(seg(t, 0, 0.4))}}>CAPÍTULO</div>
          <div style={{position: 'absolute', top: 300, fontFamily: cinzel, fontWeight: 700, fontSize: 260, lineHeight: 1, color: C.hueso,
            opacity: seg(t, 0.05, 0.3), transform: `scale(${lerp(0.82, 1, num)})`, filter: 'drop-shadow(0 0 18px rgba(242,239,230,0.25))'}}>
            {String(n).padStart(2, '0')}
          </div>
          <div style={{position: 'absolute', top: 600, width: 520 * regla, height: 3, background: C.hueso, opacity: 0.8}} />
          <div style={{position: 'absolute', top: 640, display: 'flex', gap: 22, fontFamily: cinzel, fontWeight: 700, fontSize: 76, color: C.hueso,
            letterSpacing: '0.04em'}}>
            {pal.map((w, i) => {
              const k = eo(seg(t, 0.45 + i * 0.09, 0.8 + i * 0.09));
              const oro = w.includes('€');
              return <span key={i} style={{opacity: k, transform: `translateY(${(1 - k) * 26}px)`, color: oro ? C.oro : C.hueso}}>{w}</span>;
            })}
          </div>
          {/* en qué capítulo vas */}
          <div style={{position: 'absolute', top: 820, display: 'flex', gap: 26}}>
            {Array.from({length: total}).map((_, i) => {
              const k = eo(seg(t, 0.6 + i * 0.05, 0.9 + i * 0.05));
              const yo = i === n - 1;
              return (
                <div key={i} style={{width: yo ? 58 : 34, height: 8, borderRadius: 4, opacity: k,
                  background: i < n ? C.hueso : C.grisOsc, boxShadow: yo ? '0 0 14px rgba(242,239,230,0.55)' : 'none'}} />
              );
            })}
          </div>
        </AbsoluteFill>
      </Salida>
    </Fondo>
  );
};

// ---------- título del gancho: «6 reglas del dinero» ----------
export const TITULO_DEF = {durationInFrames: 140};
export const TituloLargo: React.FC<{durationInFrames: number}> = ({durationInFrames}) => {
  const f = useCurrentFrame();
  const t = f / 30;
  const W = 1920;
  const xs = Array.from({length: 6}, (_, i) => W / 2 + (i - 2.5) * 190);
  const corona = seg(t, 2.2, 2.6);
  return (
    <Fondo luz={1} focoY={0.4}>
      <Salida dur={durationInFrames}>
        <AbsoluteFill style={{alignItems: 'center'}}>
          <div style={{position: 'absolute', top: 170, display: 'flex', alignItems: 'baseline', gap: 34, fontFamily: cinzel, fontWeight: 700, color: C.hueso,
            filter: 'drop-shadow(0 0 16px rgba(242,239,230,0.22))'}}>
            <span style={{fontSize: 210, lineHeight: 1, opacity: seg(t, 0, 0.25), transform: `scale(${lerp(0.8, 1, back(seg(t, 0, 0.5)))})`}}>6</span>
            <span style={{fontSize: 104, letterSpacing: '0.04em', opacity: eo(seg(t, 0.25, 0.7)), transform: `translateX(${(1 - eo(seg(t, 0.25, 0.7))) * -30}px)`}}>
              REGLAS DEL DINERO
            </span>
          </div>
          <div style={{position: 'absolute', top: 420, fontFamily: sora, fontWeight: 600, fontSize: 40, letterSpacing: '0.32em', paddingLeft: '0.32em',
            color: C.gris, opacity: eo(seg(t, 0.8, 1.3))}}>QUE NO TE ENSEÑAN EN EL COLEGIO</div>
        </AbsoluteFill>
        <svg width={1920} height={1080} style={{position: 'absolute', inset: 0}}>
          <rect x={W / 2 - 620 * eo(seg(t, 0.9, 1.5))} y={902} width={1240 * eo(seg(t, 0.9, 1.5))} height={3} fill={C.hueso} opacity={0.5} />
          {xs.map((x, i) => {
            const k = back(seg(t, 1.0 + i * 0.16, 1.45 + i * 0.16));
            const rey = i === 5;
            return (
              <g key={i} opacity={seg(t, 1.0 + i * 0.16, 1.15 + i * 0.16)} transform={`translate(0 ${(1 - k) * 40})`}>
                <Peon x={x} y={900} s={1.15} color={rey ? C.hueso : C.gris} corona={rey && corona > 0}
                  opacity={1} />
              </g>
            );
          })}
          {corona > 0 ? <Pila x={xs[5] + 120} y={900} n={Math.round(6 * eo(corona))} w={70} /> : null}
        </svg>
      </Salida>
    </Fondo>
  );
};

// ---------- final: logo + pantalla final de YouTube (los elementos los pone YouTube encima) ----------
export const FINAL_DEF = {durationInFrames: CIERRE_FRAMES + 30 + 450};
export const VIDEO_BOX = {x: 150, y: 330, w: 800, h: 450};
export const SUBS = {x: 1440, y: 555, r: 165};

export const FinalLargo: React.FC<{durationInFrames: number}> = ({durationInFrames}) => {
  const f = useCurrentFrame();
  const t0 = CIERRE_FRAMES + 18;
  const k = eio(seg(f, t0, t0 + 20));
  const caja = eo(seg(f, t0 + 10, t0 + 34));
  return (
    <AbsoluteFill style={{backgroundColor: C.negro}}>
      <AbsoluteFill style={{opacity: 1 - k}}>
        <Cierre fondo />
      </AbsoluteFill>
      {k > 0 ? (
        <AbsoluteFill style={{opacity: k}}>
          <Fondo luz={0.8}>
            <Salida dur={durationInFrames}>
              <div style={{position: 'absolute', top: 120, left: 0, right: 0, textAlign: 'center', fontFamily: cinzel, fontWeight: 700, fontSize: 64,
                letterSpacing: '0.14em', color: C.hueso}}>IMPERIUM</div>
              <div style={{position: 'absolute', top: 205, left: 0, right: 0, textAlign: 'center', fontFamily: sora, fontWeight: 600, fontSize: 22,
                letterSpacing: '0.46em', paddingLeft: '0.46em', color: C.gris}}>DINERO · PODER · MENTE</div>
              <div style={{position: 'absolute', left: VIDEO_BOX.x, top: VIDEO_BOX.y - 64, width: VIDEO_BOX.w, fontFamily: sora, fontWeight: 600, fontSize: 28,
                letterSpacing: '0.3em', color: C.hueso, opacity: caja}}>LA SIGUIENTE REGLA →</div>
              <div style={{position: 'absolute', left: VIDEO_BOX.x, top: VIDEO_BOX.y, width: VIDEO_BOX.w, height: VIDEO_BOX.h, borderRadius: 18,
                border: `2px solid rgba(242,239,230,${0.35 * caja})`, background: 'rgba(242,239,230,0.03)'}} />
              <div style={{position: 'absolute', left: SUBS.x - SUBS.r, top: SUBS.y - SUBS.r, width: SUBS.r * 2, height: SUBS.r * 2, borderRadius: '50%',
                border: `2px solid rgba(242,239,230,${0.35 * caja})`, background: 'rgba(242,239,230,0.03)'}} />
              <div style={{position: 'absolute', left: SUBS.x - 220, width: 440, top: SUBS.y + SUBS.r + 34, textAlign: 'center', fontFamily: sora,
                fontWeight: 600, fontSize: 26, letterSpacing: '0.3em', color: C.gris, opacity: caja}}>SUSCRÍBETE</div>
            </Salida>
          </Fondo>
        </AbsoluteFill>
      ) : null}
    </AbsoluteFill>
  );
};

// ---------- miniatura 1280×720 ----------
export const Miniatura: React.FC = () => {
  const {width} = useVideoConfig();
  return (
    <Fondo luz={1.3} focoX={0.72} focoY={0.5}>
      <div style={{position: 'absolute', left: 70, top: 120, fontFamily: cinzel, fontWeight: 700, color: C.hueso, lineHeight: 0.92,
        filter: 'drop-shadow(0 0 14px rgba(242,239,230,0.25))'}}>
        <div style={{fontSize: 250}}>6</div>
        <div style={{fontSize: 92, letterSpacing: '0.02em'}}>REGLAS</div>
        <div style={{fontSize: 92, letterSpacing: '0.02em'}}>DEL <span style={{color: C.oro}}>DINERO</span></div>
      </div>
      <div style={{position: 'absolute', left: 76, top: 600, fontFamily: sora, fontWeight: 700, fontSize: 34, letterSpacing: '0.12em', color: C.gris}}>
        QUE NO TE ENSEÑAN
      </div>
      <svg width={width} height={720} style={{position: 'absolute', inset: 0}}>
        <rect x={700} y={622} width={540} height={4} fill={C.hueso} opacity={0.5} />
        <Peon x={790} y={620} s={1.35} color={C.gris} brazos="empuja" inclinacion={8} />
        <Moneda x={930} y={570} r={52} />
        <Pila x={1150} y={620} n={7} w={110} />
        <Peon x={1050} y={620} s={1.75} color={C.hueso} corona />
      </svg>
    </Fondo>
  );
};
