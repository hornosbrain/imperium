import React from 'react';
import {AbsoluteFill, useCurrentFrame, useVideoConfig} from 'remotion';
import {ALTURAS, COL, ColumnaSvg} from './Columna';
import {Fondo} from './Fondo';
import {C, cinzel, easeInOut, easeOut, sora, tramo} from './tokens';

// Cierre de marca (3,6 s a 30 fps): las 4 columnas suben como un gráfico,
// se juntan en una sola, esa columna pasa a ser la «I» y de detrás salen las letras: IMPERIUM.
export const CIERRE_FRAMES = 108;

const LEMA: Record<string, string> = {es: 'DINERO · PODER · MENTE', pt: 'DINHEIRO · PODER · MENTE'};

const easeOutBack = (t: number) => {
  const c1 = 1.25;
  const c3 = c1 + 1;
  const x = Math.min(1, Math.max(0, t));
  return 1 + c3 * Math.pow(x - 1, 3) + c1 * Math.pow(x - 1, 2);
};

export const Cierre: React.FC<{idioma?: 'es' | 'pt'; fondo?: boolean; desde?: number}> = ({idioma = 'es', fondo = true, desde = 0}) => {
  const frame = useCurrentFrame() - desde;
  const {width, height} = useVideoConfig();
  const u = Math.min(width, height) / 1080;
  const cx = width / 2;
  const cy = height * 0.48;

  // Medidas del logo grande y de la «I» del logotipo.
  const F = 124 * u; // cuerpo de letra
  const HI = F * 0.8; // alto de la columna-I
  const uW = HI / 150; // unidad de la columna-I (más ancha que las del logo para aguantar junto a las letras)
  const uL = 2.05 * u; // unidad del logo grande
  const HL = 205 * uL;
  const paso = 62 * uL;
  const yL = cy + HL / 2;
  const yW = cy + HI / 2;

  // 1) suelo y columnas que suben
  const suelo = easeOut(tramo(frame, 0, 10));
  // 2) se juntan
  const m = easeInOut(tramo(frame, 40, 58));
  const uCol = uL + (uW - uL) * m;
  const yCol = yL + (yW - yL) * m;
  // 3) logotipo
  const p = easeInOut(tramo(frame, 58, 86));
  const regla = easeInOut(tramo(frame, 74, 94));
  const lema = easeOut(tramo(frame, 84, 100));
  const brillo = tramo(frame, 92, 106);
  const etapaLogo = frame < 58;

  const lockup = (reveal: number, oculto = false) => (
    <div style={{display: 'flex', justifyContent: 'center', alignItems: 'baseline', visibility: oculto ? 'hidden' : 'visible'}}>
      <div style={{flex: '0 0 auto', lineHeight: 0, position: 'relative', zIndex: 2}}>
        <svg width={COL.cap * uW} height={HI} viewBox={`0 0 ${COL.cap * uW} ${HI}`} style={{display: 'block'}}>
          <ColumnaSvg x={(COL.cap * uW) / 2} y={HI} h={HI} u={uW} oro={1} />
          {!oculto && brillo > 0 && brillo < 1 ? (
            <rect x={-10 * uW + brillo * (COL.cap * uW + 10 * uW)} y={0} width={9 * uW} height={COL.capH * uW} fill={C.oroClaro} opacity={0.9} />
          ) : null}
        </svg>
      </div>
      <div style={{flex: '0 0 auto', display: 'grid', gridTemplateColumns: `${reveal}fr`}}>
        <div style={{overflow: 'hidden', minWidth: 0}}>
          <span
            style={{
              display: 'inline-block',
              whiteSpace: 'nowrap',
              fontFamily: cinzel,
              fontWeight: 700,
              fontSize: F,
              lineHeight: 1,
              letterSpacing: '0.12em',
              color: C.hueso,
              paddingLeft: '0.13em',
              marginRight: '-0.12em',
              transform: `translateX(${(reveal - 1) * 0.22}em)`,
            }}
          >
            MPERIUM
          </span>
        </div>
      </div>
    </div>
  );

  const contenido = (
    <AbsoluteFill style={{filter: `drop-shadow(0 0 ${12 * u}px rgba(242,239,230,0.22))`}}>
      {etapaLogo ? (
        <svg width={width} height={height} viewBox={`0 0 ${width} ${height}`} style={{position: 'absolute', inset: 0}}>
          <rect
            x={cx - (paso * 1.5 + 44 * uL) * suelo}
            y={yL + 7 * uL}
            width={(paso * 3 + 88 * uL) * suelo}
            height={3 * uL}
            fill={C.hueso}
            opacity={1 - tramo(frame, 40, 50)}
          />
          {ALTURAS.map((a, i) => {
            const ini = 3 + i * 4;
            const sube = easeOutBack(tramo(frame, ini, ini + 14));
            const xLogo = cx + (i - 1.5) * paso;
            const x = xLogo + (cx - xLogo) * m;
            const altoLogo = 205 * uL * a;
            const alto = (altoLogo + (HI - altoLogo) * m) * sube;
            return (
              <ColumnaSvg
                key={i}
                x={x}
                y={yCol}
                h={alto}
                u={uCol}
                capitel={easeOut(tramo(frame, ini + 8, ini + 14))}
                oro={i === 3 ? easeOut(tramo(frame, 24, 34)) : 0}
                opacity={i === 3 ? 1 : 1 - tramo(frame, 53, 58)}
              />
            );
          })}
        </svg>
      ) : (
        <>
          <div style={{position: 'absolute', left: 0, right: 0, top: yW - HI}}>{lockup(p)}</div>
          <div style={{position: 'absolute', left: 0, right: 0, top: yW + 30 * u, display: 'flex', justifyContent: 'center'}}>
            <div style={{position: 'relative'}}>
              <div style={{height: 0, overflow: 'hidden'}}>{lockup(1, true)}</div>
              <div style={{height: 2.5 * u, width: `${regla * 100}%`, background: C.oro}} />
            </div>
          </div>
          <div
            style={{
              position: 'absolute',
              left: 0,
              right: 0,
              top: yW + 62 * u,
              textAlign: 'center',
              fontFamily: sora,
              fontWeight: 600,
              fontSize: 23 * u,
              letterSpacing: '0.46em',
              paddingLeft: '0.46em',
              color: C.gris,
              opacity: lema,
              transform: `translateY(${(1 - lema) * 10 * u}px)`,
            }}
          >
            {LEMA[idioma]}
          </div>
        </>
      )}
    </AbsoluteFill>
  );

  return fondo ? <Fondo luz={0.9}>{contenido}</Fondo> : contenido;
};
