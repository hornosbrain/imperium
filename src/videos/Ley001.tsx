import React from 'react';
import {AbsoluteFill, useCurrentFrame, useVideoConfig} from 'remotion';
import {Cierre} from '../marca/Cierre';
import {Fondo} from '../marca/Fondo';
import {Moneda, Peon} from '../marca/Peon';
import {Contador, Pildora} from '../marca/Rotulos';
import {C, cinzel, clamp} from '../marca/tokens';
import {BRILLO_B, BRILLO_O, CUESTA, Check, Esc, Maquina, Pill, Svg, T, back, enCuesta, eio, eo, lerp, monedaEmpujada, seg, sobreCuesta, useStage} from './kit';

// LEY 01 · Tus primeros 10.000 € — guion en guiones/001_primeros_10000.md
// Los tiempos salen de videos/001_primeros_10000/props.json (los escribe build.py a partir de la voz).

export type Ley001Props = {escenas: number[]; cues: Record<string, number>; durationInFrames: number};

export const LEY001_DEF: Ley001Props = {
  escenas: [0, 5.2, 12.0, 15.2, 17.6, 26.2, 31.2, 34.0, 39.0, 46.6, 54.2, 57.8, 64.8],
  cues: {
    recta: 8.0, diez: 9.0, cien: 10.4, rinde: 13.6, ciegas: 21.0, que: 22.4, quien: 23.6, pagar: 24.6,
    nada: 27.4, lanzas: 28.6, seis: 29.8, noloes: 32.6, que8: 36.0, quien8: 37.0, pagan8: 37.9,
    abajo: 41.0, diezmil: 43.0, maquina: 45.6, misma: 50.6, diezveces: 52.6, construir: 60.6, fin: 63.3,
  },
  durationInFrames: 2100,
};

const GRIS = C.gris;
const suelo = (x1: number, x2: number, y = 640, op = 0.55) => (
  <line x1={x1} y1={y} x2={x2} y2={y} stroke={C.hueso} strokeWidth={3} strokeDasharray="14 12" opacity={op} />
);
const SOMBRA = 'drop-shadow(0 0 10px rgba(11,11,12,0.9)) ' + BRILLO_B;

// ───────── 1 · Gancho: el peón empuja la moneda cuesta arriba
const S1: React.FC<{t: number; d: number; v: boolean}> = ({t, d, v}) => {
  const s = 1.5;
  const R = 150;
  const dP = 215 + 86 * eio(seg(t, 0, d - 0.9)) - 30 * eio(seg(t, d - 0.9, d - 0.1));
  const pe = enCuesta(dP);
  const mo = monedaEmpujada(dP, s, R, 20);
  const fin = enCuesta(1600);
  const giro0 = monedaEmpujada(215, s, R, 20).d;
  return (
    <Esc t={t} d={d} sinEntrada>
      <Svg>
        <g style={{filter: BRILLO_B}}>
          <line x1={-700} y1={CUESTA.y0} x2={CUESTA.x0} y2={CUESTA.y0} stroke={C.hueso} strokeWidth={3} strokeDasharray="14 12" opacity={0.55} />
          <line x1={CUESTA.x0} y1={CUESTA.y0} x2={fin.x} y2={fin.y} stroke={C.hueso} strokeWidth={3.5} strokeLinecap="round" />
          {[0, 1, 2].map((i) => {
            const ph = (t * 1.3 + i * 0.37) % 1;
            return (
              <line key={i} x1={pe.x - 190 - i * 34 - ph * 40} y1={pe.y - 70 - i * 62} x2={pe.x - 120 - i * 34 - ph * 40} y2={pe.y - 70 - i * 62 - 25} stroke={C.hueso} strokeWidth={3} strokeLinecap="round" opacity={0.34 * Math.sin(Math.PI * ph)} />
            );
          })}
        </g>
        <g style={{filter: BRILLO_O}}>
          <Moneda x={mo.x} y={mo.y} r={R} giro={((mo.d - giro0) / R) * 57.3} />
        </g>
        <g style={{filter: SOMBRA}}>
          <Peon x={pe.x} y={pe.y} s={s} inclinacion={20} brazos="empuja" />
        </g>
      </Svg>
      <Pill x={500} y={v ? 850 : 772} k={seg(t, 0.2, 0.55)} size={26}>
        TUS PRIMEROS 10.000 €
      </Pill>
    </Esc>
  );
};

// ───────── 2 · La mayoría cree en la línea recta
const EJE = {ox: 330, oy: 640, x2: 940, y2: 170};
const P1 = {x: 389, y: 596};
const P2 = {x: 920, y: 200};
const Ejes: React.FC<{k: number; anos?: number}> = ({k, anos = 1}) => (
  <g opacity={k}>
    <line x1={EJE.ox} y1={EJE.oy} x2={lerp(EJE.ox, EJE.x2, k)} y2={EJE.oy} stroke={C.hueso} strokeWidth={3} strokeLinecap="round" />
    <line x1={EJE.ox} y1={EJE.oy} x2={EJE.ox} y2={lerp(EJE.oy, EJE.y2, k)} stroke={C.hueso} strokeWidth={3} strokeLinecap="round" />
    <T x={EJE.x2} y={EJE.oy + 38} anchor="end" size={17} color={GRIS} op={anos}>
      AÑOS
    </T>
    <T x={EJE.ox - 16} y={EJE.y2 + 14} anchor="end" size={20} color={GRIS} sp={0}>
      €
    </T>
  </g>
);
const Mayoria: React.FC<{t: number; huye?: number}> = ({t, huye = 0}) => (
  <g>
    {[0, 1, 2, 3, 4].map((i) => (
      <Peon key={i} x={62 + i * 48 - 170 * eio(clamp(huye * 1.25 - i * 0.06))} y={640} s={0.62} color={GRIS} opacity={eo(seg(t, 0.05 + i * 0.07, 0.4 + i * 0.07)) * lerp(0.95, 0.1, eio(huye))} inclinacion={-10 * huye} />
    ))}
  </g>
);
const S2: React.FC<{t: number; d: number; c: {recta: number; diez: number; cien: number}}> = ({t, d, c}) => {
  const a = eo(seg(t, c.diez, c.diez + 0.7));
  const b = eio(seg(t, c.cien, c.cien + 1.3));
  const fin = b > 0 ? {x: lerp(P1.x, P2.x, b), y: lerp(P1.y, P2.y, b)} : {x: lerp(EJE.ox, P1.x, a), y: lerp(EJE.oy, P1.y, a)};
  const k1 = seg(t, c.diez + 0.5, c.diez + 0.85);
  const k2 = seg(t, c.cien + 1.1, c.cien + 1.5);
  return (
    <Esc t={t} d={d}>
      <Svg>
        <g style={{filter: BRILLO_B}}>
          {suelo(20, 290)}
          <Mayoria t={t} />
          <T x={158} y={690} size={18} color={GRIS} op={seg(t, 0.4, 0.8)}>
            LA MAYORÍA
          </T>
          <Ejes k={eo(seg(t, 0.15, 0.8))} anos={1 - k2} />
          <line x1={EJE.ox} y1={EJE.oy} x2={fin.x} y2={fin.y} stroke={C.hueso} strokeWidth={4} strokeDasharray="13 10" strokeLinecap="round" opacity={a > 0 ? 1 : 0} />
          <g opacity={k1}>
            <line x1={P1.x} y1={EJE.oy - 8} x2={P1.x} y2={EJE.oy + 8} stroke={C.hueso} strokeWidth={3} />
            <T x={P1.x} y={EJE.oy + 38} size={17}>
              1 AÑO
            </T>
          </g>
          <g opacity={k2}>
            <line x1={P2.x} y1={EJE.oy - 8} x2={P2.x} y2={EJE.oy + 8} stroke={C.hueso} strokeWidth={3} />
            <T x={P2.x} y={EJE.oy + 38} size={17}>
              10 AÑOS
            </T>
          </g>
        </g>
        <g style={{filter: BRILLO_O}}>
          <circle cx={fin.x} cy={fin.y} r={a > 0 ? 9 : 0} fill={C.oro} />
          <T x={P1.x + 26} y={P1.y + 30} anchor="start" size={26} w={700} sp={0.02} color={C.oro} op={k1}>
            10.000 €
          </T>
          <T x={P2.x - 6} y={P2.y - 26} anchor="end" size={34} w={700} sp={0.02} color={C.oro} op={k2}>
            100.000 €
          </T>
        </g>
      </Svg>
      <Pill x={560} y={96} k={seg(t, c.recta - 0.1, c.recta + 0.25)} hueca>
        EN LÍNEA RECTA
      </Pill>
    </Esc>
  );
};

// ───────── 3 · Hace la cuenta y se rinde
const S3: React.FC<{t: number; d: number; c: {rinde: number}}> = ({t, d, c}) => {
  const tr = Math.max(0.55, c.rinde - 0.75);
  const res = seg(t, tr, tr + 0.2);
  const huye = seg(t, c.rinde, c.rinde + 0.9);
  const pop = back(seg(t, 0.05, 0.45));
  return (
    <Esc t={t} d={d}>
      <Svg>
        <g style={{filter: BRILLO_B}}>
          {suelo(20, 480)}
          <Mayoria t={t + 1} huye={huye} />
          <Peon x={lerp(330, 392, eio(seg(t, c.rinde + 0.3, c.rinde + 1.0)))} y={640} s={0.92} />
          <g transform={`translate(750 335) scale(${0.8 + 0.2 * pop})`} opacity={clamp(pop * 1.5)}>
            <rect x={-150} y={-195} width={300} height={390} rx={22} fill={C.negro} stroke={C.hueso} strokeWidth={4} />
            <rect x={-126} y={-171} width={252} height={84} rx={10} fill={res > 0.5 ? C.hueso : C.negro} stroke={C.hueso} strokeWidth={3} />
            {res > 0.5 ? (
              <T x={0} y={-114} size={38} w={700} sp={0.06} color={C.negro}>
                10 AÑOS
              </T>
            ) : (
              <T x={0} y={-119} size={23} w={600} sp={0.04}>
                100.000 ÷ 10.000
              </T>
            )}
            {Array.from({length: 16}, (_, i) => {
              const cx = -126 + (i % 4) * 66;
              const cy = -65 + Math.floor(i / 4) * 60;
              const igual = i === 15;
              return <rect key={i} x={cx} y={cy} width={54} height={48} rx={9} fill={igual && res > 0 ? C.hueso : 'none'} stroke={C.hueso} strokeWidth={2.5} opacity={igual ? 1 : 0.7} />;
            })}
          </g>
        </g>
      </Svg>
      <Pill x={300} y={400} k={seg(t, c.rinde - 0.05, c.rinde + 0.3)}>
        SE RINDEN ANTES DE EMPEZAR
      </Pill>
    </Esc>
  );
};

// ───────── 4 · Pero el dinero no funciona así: la recta se dobla
const S4: React.FC<{t: number; d: number}> = ({t, d}) => {
  const q = eio(seg(t, 0.25, 1.2));
  const pts: string[] = [];
  let ult = {x: EJE.ox, y: EJE.oy};
  for (let x = EJE.ox; x <= 920; x += 10) {
    const k = (x - EJE.ox) / 590;
    const y = lerp(EJE.oy - 440 * k, EJE.oy - 470 * Math.pow(k, 3.4), q);
    pts.push(`${x},${y.toFixed(1)}`);
    ult = {x, y};
  }
  return (
    <Esc t={t} d={d}>
      <Svg>
        <g style={{filter: BRILLO_B}}>
          <Ejes k={1} />
          <line x1={EJE.ox} y1={EJE.oy} x2={P2.x} y2={P2.y} stroke={C.hueso} strokeWidth={3} strokeDasharray="13 10" opacity={0.28} />
          <polyline points={pts.join(' ')} fill="none" stroke={C.hueso} strokeWidth={5} strokeLinecap="round" strokeLinejoin="round" />
          <Peon x={170} y={640} s={0.92} />
          {suelo(20, 290)}
        </g>
        <g style={{filter: BRILLO_O}}>
          <circle cx={ult.x} cy={ult.y} r={10} fill={C.oro} />
        </g>
      </Svg>
      <Pill x={560} y={96} k={seg(t, 0.35, 0.7)}>
        NO ES UNA RECTA
      </Pill>
    </Esc>
  );
};

// ───────── 5 · Empiezas a ciegas: tres preguntas
const Caja: React.FC<{x: number; y: number; k: number; ok?: number; t: number; i: number}> = ({x, y, k, ok = 0, t, i}) => (
  <g transform={`translate(${x} ${y + 4 * Math.sin(t * 1.8 + i * 1.3)}) scale(${0.78 + 0.22 * back(k)})`} opacity={clamp(k * 1.6)}>
    <rect x={-86} y={-86} width={172} height={172} rx={18} fill={C.negro} stroke={C.hueso} strokeWidth={ok > 0 ? 4.5 : 3} strokeDasharray={ok > 0 ? undefined : '12 10'} />
    <text x={0} y={34} textAnchor="middle" fontFamily="Sora, sans-serif" fontWeight={700} fontSize={96} fill={C.hueso} opacity={1 - clamp(ok * 4)}>
      ?
    </text>
    <Check x={0} y={0} s={2} k={ok} />
  </g>
);
const S5: React.FC<{t: number; d: number; c: {ciegas: number; que: number; quien: number; pagar: number}}> = ({t, d, c}) => {
  const cajas = [
    {x: 440, l: '¿QUÉ VENDO?', at: c.que},
    {x: 650, l: '¿A QUIÉN?', at: c.quien},
    {x: 860, l: '¿PAGARÁN?', at: c.pagar},
  ];
  return (
    <Esc t={t} d={d}>
      <Svg>
        <defs>
          <radialGradient id="halo5">
            <stop offset="0%" stopColor={C.hueso} stopOpacity={0.16} />
            <stop offset="100%" stopColor={C.hueso} stopOpacity={0} />
          </radialGradient>
        </defs>
        <circle cx={190} cy={540} r={230} fill="url(#halo5)" />
        <g style={{filter: BRILLO_B}}>
          {suelo(20, 980)}
          <Peon x={190} y={640} s={1.2} />
          {cajas.map((b, i) => {
            const k = seg(t, b.at - 0.12, b.at + 0.3);
            return (
              <g key={i}>
                <Caja x={b.x} y={340} k={k} t={t} i={i} />
                <T x={b.x} y={482} size={19} op={clamp(k * 1.5)}>
                  {b.l}
                </T>
              </g>
            );
          })}
        </g>
      </Svg>
      <Pill x={190} y={300} k={seg(t, c.ciegas - 0.1, c.ciegas + 0.25)} hueca>
        A CIEGAS
      </Pill>
    </Esc>
  );
};

// ───────── 6 · Publicas y nada. Lanzas y compran seis
const S6: React.FC<{t: number; d: number; c: {nada: number; lanzas: number; seis: number}}> = ({t, d, c}) => {
  const bk = back(seg(t, c.lanzas - 0.32, c.lanzas + 0.02));
  const press = 1 - 0.09 * Math.sin(Math.PI * seg(t, c.lanzas, c.lanzas + 0.24));
  const monedas = [0, 1, 2, 3, 4, 5].map((k) => seg(t, c.seis - 0.1 + k * 0.13, c.seis + 0.34 + k * 0.13));
  const n = monedas.filter((p) => p >= 1).length;
  return (
    <Esc t={t} d={d}>
      <Svg>
        <g style={{filter: BRILLO_B}}>
          <rect x={150} y={130} width={250} height={480} rx={34} fill={C.negro} stroke={C.hueso} strokeWidth={4} />
          <rect x={245} y={147} width={60} height={9} rx={4.5} fill={C.hueso} opacity={0.8} />
          {[0, 1, 2].map((i) => {
            const k = eo(seg(t, 0.12 + i * 0.28, 0.42 + i * 0.28));
            const y = 186 + i * 132 + (1 - k) * 22;
            return (
              <g key={i} opacity={k}>
                <rect x={172} y={y} width={206} height={112} rx={13} fill="none" stroke={C.hueso} strokeWidth={2.5} opacity={0.9} />
                <rect x={190} y={y + 18} width={124} height={10} rx={5} fill={GRIS} />
                <rect x={190} y={y + 40} width={84} height={10} rx={5} fill={GRIS} opacity={0.7} />
                <path d="M 0 7 C -11 -4 -5 -11 0 -4 C 5 -11 11 -4 0 7 Z" transform={`translate(200 ${y + 84}) scale(1.25)`} fill="none" stroke={C.hueso} strokeWidth={2} />
                <T x={222} y={y + 93} anchor="start" size={22} w={700} sp={0}>
                  0
                </T>
              </g>
            );
          })}
          <g transform={`translate(700 250) scale(${(0.7 + 0.3 * bk) * press})`} opacity={clamp(bk * 1.6)}>
            <rect x={-132} y={-43} width={264} height={86} rx={43} fill={C.hueso} />
            <T x={6} y={10} size={28} w={700} sp={0.2} color={C.negro}>
              LANZAR
            </T>
          </g>
          <T x={700} y={410} size={30} w={700} sp={0.12} op={seg(t, c.seis - 0.25, c.seis)}>
            {`CLIENTES: ${n}`}
          </T>
          {monedas.map((p, k) =>
            p >= 1 ? <Peon key={k} x={590 + k * 44} y={640} s={0.42 * back(seg(t, c.seis + 0.34 + k * 0.13, c.seis + 0.6 + k * 0.13))} /> : null,
          )}
          {suelo(540, 860, 640, 0.55 * seg(t, c.seis, c.seis + 0.4))}
        </g>
        <g style={{filter: BRILLO_O}}>
          {monedas.map((p, k) =>
            p > 0 ? <Moneda key={k} x={lerp(700, 590 + k * 44, eo(p))} y={lerp(250, 500, eo(p)) - 95 * Math.sin(Math.PI * p)} r={17} giro={p * 240} /> : null,
          )}
        </g>
      </Svg>
      <Pill x={275} y={90} k={seg(t, 0.3, 0.6)} hueca>
        SEMANA 4
      </Pill>
      <Pill x={275} y={662} k={seg(t, c.nada - 0.18, c.nada + 0.15)} hueca>
        NO PASA NADA
      </Pill>
    </Esc>
  );
};

// ───────── 7 · Parece poco. No lo es.
const S7: React.FC<{t: number; d: number; c: {no: number}}> = ({t, d, c}) => {
  const sube = eo(seg(t, 0.05, 0.6));
  const pulso = seg(t, c.no, c.no + 0.7);
  return (
    <Esc t={t} d={d}>
      <Svg>
        <g style={{filter: BRILLO_B}}>
          {suelo(180, 820)}
          <rect x={560} y={640 - 500 * sube} width={112} height={500 * sube} fill="none" stroke={C.hueso} strokeWidth={3.5} strokeDasharray="12 10" />
          <T x={616} y={678} size={18} color={GRIS} op={sube}>
            LA META
          </T>
        </g>
        <g style={{filter: BRILLO_O}}>
          <T x={616} y={118} size={34} w={700} sp={0.02} color={C.oro} op={sube}>
            10.000 €
          </T>
          <rect x={328} y={640 - 15 * (1 + 0.8 * Math.sin(Math.PI * pulso))} width={112} height={15 * (1 + 0.8 * Math.sin(Math.PI * pulso))} fill={C.oro} />
          <T x={384} y={596} size={48} w={700} sp={0.02} color={C.oro}>
            294 €
          </T>
          {pulso > 0 && pulso < 1 ? <circle cx={384} cy={610} r={60 + 150 * eo(pulso)} fill="none" stroke={C.oro} strokeWidth={4} opacity={0.7 * (1 - pulso)} /> : null}
        </g>
      </Svg>
      <Pill x={384} y={486} k={seg(t, 0.1, 0.4) * (1 - seg(t, c.no - 0.12, c.no))} hueca>
        PARECE POCO
      </Pill>
      <Pill x={384} y={486} k={seg(t, c.no, c.no + 0.3)}>
        NO LO ES
      </Pill>
    </Esc>
  );
};

// ───────── 8 · Con esas seis ya sabes qué, a quién y que pagan
const S8: React.FC<{t: number; d: number; c: {que: number; quien: number; pagan: number}}> = ({t, d, c}) => {
  const cajas = [
    {x: 290, l: 'QUÉ VENDER', at: c.que},
    {x: 500, l: 'A QUIÉN', at: c.quien},
    {x: 710, l: 'QUE PAGAN', at: c.pagan},
  ];
  return (
    <Esc t={t} d={d}>
      <Svg>
        <g style={{filter: BRILLO_B}}>
          {suelo(260, 740)}
          {[0, 1, 2, 3, 4, 5].map((i) => (
            <Peon key={i} x={350 + i * 60} y={640} s={0.5} opacity={eo(seg(t, 0.05 + i * 0.05, 0.35 + i * 0.05))} />
          ))}
          <T x={500} y={690} size={18} color={GRIS} op={seg(t, 0.3, 0.6)}>
            TUS 6 CLIENTES
          </T>
          {cajas.map((b, i) => {
            const ok = seg(t, b.at, b.at + 0.4);
            return (
              <g key={i}>
                <Caja x={b.x} y={280} k={seg(t, 0.02 + i * 0.06, 0.3 + i * 0.06)} ok={ok} t={t} i={i} />
                <T x={b.x} y={422} size={20} w={700} color={ok > 0 ? C.hueso : GRIS} op={seg(t, 0.2, 0.5)}>
                  {b.l}
                </T>
              </g>
            );
          })}
        </g>
        <g style={{filter: BRILLO_O}}>
          {cajas.map((b, i) => {
            const ok = seg(t, b.at, b.at + 0.6);
            return ok > 0 && ok < 1 ? <rect key={i} x={b.x - 86 - 40 * eo(ok)} y={280 - 86 - 40 * eo(ok)} width={172 + 80 * eo(ok)} height={172 + 80 * eo(ok)} rx={18 + 14 * ok} fill="none" stroke={C.oro} strokeWidth={4} opacity={0.75 * (1 - ok)} /> : null;
          })}
        </g>
      </Svg>
    </Esc>
  );
};

// ───────── 9 · La escalera era una máquina
const S9: React.FC<{t: number; d: number; c: {diezmil: number; maquina: number}}> = ({t, d, c}) => {
  const pos = (i: number) => (i < 0 ? {x: 150, y: 640} : {x: 275 + i * 90, y: 640 - (i + 1) * 70});
  const n = seg(t, 0.35, c.diezmil + 0.1) * 6;
  const i0 = Math.min(5, Math.floor(n));
  const f = n >= 6 ? 1 : eio(n - i0);
  const a = pos(i0 - 1);
  const b = pos(i0);
  const m = eio(seg(t, c.maquina - 0.8, c.maquina));
  const baja = eio(seg(t, c.maquina - 0.85, c.maquina - 0.2));
  const arriba = {x: lerp(a.x, b.x, f), y: lerp(a.y, b.y, f) - 30 * Math.sin(Math.PI * f)};
  const px = lerp(arriba.x, 850, baja);
  const py = lerp(arriba.y, 640, baja) - 90 * Math.sin(Math.PI * baja);
  return (
    <Esc t={t} d={d}>
      <Svg>
        <g style={{filter: BRILLO_B}}>
          {suelo(40, 960)}
          <Maquina x={500} y={640} giro={t * 150} op={seg(m, 0.65, 1)} />
          {[0, 1, 2, 3, 4, 5].map((i) => {
            const x = lerp(230 + i * 90, 350 + i * 50, m);
            const top = lerp(640 - (i + 1) * 70, 430, m);
            return <rect key={i} x={x} y={top} width={lerp(90.5, 50.5, m)} height={640 - top} fill={C.hueso} opacity={1 - seg(m, 0.55, 1)} />;
          })}
          <g opacity={1 - seg(m, 0, 0.3)}>
            <line x1={766} y1={220} x2={766} y2={150} stroke={C.hueso} strokeWidth={3.5} strokeLinecap="round" />
          </g>
          <Peon x={px} y={py} s={0.7} />
        </g>
        <g style={{filter: BRILLO_O}} opacity={1 - seg(m, 0, 0.3)}>
          <path d="M 768 152 L 812 166 L 768 180 Z" fill={C.oro} />
          <T x={826} y={176} anchor="start" size={26} w={700} sp={0.02} color={C.oro} op={seg(t, 0.5, 0.9)}>
            10.000 €
          </T>
        </g>
      </Svg>
      <Pill x={330} y={110} k={seg(t, 0.25, 0.55) * (1 - seg(t, c.maquina - 0.95, c.maquina - 0.8))} hueca size={20}>
        LO QUE NO SE VE DESDE ABAJO
      </Pill>
      <Pill x={500} y={300} k={seg(t, c.maquina - 0.1, c.maquina + 0.22)}>
        ERA UNA MÁQUINA
      </Pill>
    </Esc>
  );
};

// ───────── 10 · La misma máquina, encendida diez veces
const CELDA = (i: number) => ({x: 440 + (i % 5) * 108, y: 262 + Math.floor(i / 5) * 108});
const S10: React.FC<{t: number; d: number; c: {misma: number; diez: number}; tn: number[]}> = ({t, d, c, tn}) => (
  <Esc t={t} d={d}>
    <Svg>
      <g style={{filter: BRILLO_B}}>
        {suelo(40, 960)}
        <Maquina x={220} y={640} s={0.92} giro={t * 210} />
        {tn.map((ti, i) => {
          const k = seg(t, ti, ti + 0.22);
          const p = CELDA(i);
          return (
            <g key={i} transform={`translate(${p.x + 46} ${p.y + 46}) scale(${1 + 0.12 * Math.sin(Math.PI * k)})`}>
              <rect x={-46} y={-46} width={92} height={92} rx={14} fill={C.hueso} fillOpacity={k} stroke={C.hueso} strokeWidth={3} strokeDasharray={k > 0 ? undefined : '10 8'} opacity={k > 0 ? 1 : 0.55} />
              <T x={0} y={10} size={28} w={700} sp={0} color={k > 0.5 ? C.negro : GRIS}>
                {`×${i + 1}`}
              </T>
            </g>
          );
        })}
        <T x={702} y={528} size={22} w={700} op={seg(t, c.diez, c.diez + 0.3)}>
          ENCENDIDA 10 VECES
        </T>
      </g>
      <g style={{filter: BRILLO_O}}>
        {tn.map((ti, i) => {
          const p = seg(t, ti - 0.42, ti);
          const q = CELDA(i);
          return p > 0 && p < 1 ? <Moneda key={i} x={lerp(402, q.x + 46, eo(p))} y={lerp(612, q.y + 46, eo(p)) - 70 * Math.sin(Math.PI * p)} r={15} giro={p * 300} /> : null;
        })}
      </g>
    </Svg>
    <Pill x={220} y={346} k={seg(t, c.misma - 0.1, c.misma + 0.25)}>
      LA MISMA MÁQUINA
    </Pill>
  </Esc>
);

// ───────── 11 + 12 · Vuelve la cuesta: la máquina mueve la piedra y el peón gana la corona
const SFinal: React.FC<{t: number; d: number; c: {l12: number; construir: number; fin: number}; v: boolean}> = ({t, d, c, v}) => {
  const s = 1.5;
  const R = 150;
  const m0 = monedaEmpujada(271, s, R, 20);
  const on = seg(t, c.construir - 0.1, c.construir + 0.3);
  const sube = Math.pow(seg(t, c.construir + 0.25, c.construir + 2.7), 2);
  const dC = m0.d + 1500 * sube;
  const mo = sobreCuesta(dC, R);
  const fin = enCuesta(1600);
  const pe = enCuesta(240 - 70 * eio(seg(t, c.l12 + 0.35, c.l12 + 0.9)));
  const cor = seg(t, c.fin - 0.35, c.fin + 0.1);
  const dest = seg(t, c.fin + 0.05, c.fin + 0.75);
  const tes = seg(t, c.fin - 0.05, c.fin + 0.55);
  const belt = Math.max(0, t - c.construir);
  return (
    <Esc t={t} d={d}>
      <Svg>
        <g style={{filter: BRILLO_B}}>
          <line x1={-700} y1={CUESTA.y0} x2={1700} y2={CUESTA.y0} stroke={C.hueso} strokeWidth={3} strokeDasharray="14 12" opacity={0.5} />
          <line x1={CUESTA.x0} y1={CUESTA.y0} x2={fin.x} y2={fin.y} stroke={C.hueso} strokeWidth={3.5} strokeLinecap="round" />
          <line x1={CUESTA.x0} y1={CUESTA.y0 + 13} x2={fin.x} y2={fin.y + 13} stroke={C.hueso} strokeWidth={5} strokeDasharray="6 22" strokeDashoffset={-belt * 150} opacity={0.8 * on} />
          <Maquina x={770} y={CUESTA.y0} s={0.62 * back(on)} giro={belt * 260} op={clamp(on * 1.5)} />
        </g>
        <g style={{filter: BRILLO_O}}>
          {[0, 1, 2, 3, 4, 5, 6, 7, 8].map((j) => {
            const dj = (t - c.construir - 0.9) * 250 - j * 165;
            const pj = sobreCuesta(Math.max(0, dj), 21);
            return dj > 0 && dj < 1500 ? <Moneda key={j} x={pj.x} y={pj.y} r={21} giro={dj * 2.7} /> : null;
          })}
          <g opacity={lerp(0.78, 1, on)}>
            <Moneda x={mo.x} y={mo.y} r={R} giro={((dC - m0.d) / R) * 57.3} />
          </g>
        </g>
        <g style={{filter: SOMBRA}}>
          <Peon x={pe.x} y={pe.y} s={s} brazos={cor >= 1 ? 'arriba' : 'abajo'} />
        </g>
        <g style={{filter: BRILLO_O}}>
          <path
            d="M -19 -141 L -19 -162 L -9 -152 L 0 -167 L 9 -152 L 19 -162 L 19 -141 Z"
            transform={`translate(${pe.x} ${pe.y - (1 - back(cor)) * 260}) scale(${s})`}
            fill={C.oro}
            opacity={clamp(cor * 3)}
          />
          {dest > 0 && dest < 1 ? <circle cx={pe.x} cy={pe.y - 150 * s} r={30 + 190 * eo(dest)} fill="none" stroke={C.oro} strokeWidth={5} opacity={0.8 * (1 - dest)} /> : null}
        </g>
      </Svg>
      <Pill x={500} y={v ? 850 : 772} k={seg(t, 0.2, 0.5) * (1 - seg(t, c.l12 - 0.15, c.l12 + 0.1))} hueca size={24}>
        NO VA DE DINERO
      </Pill>
      <div
        style={{
          position: 'absolute',
          left: -200,
          width: 1400,
          top: v ? 808 : 724,
          textAlign: 'center',
          fontFamily: cinzel,
          fontWeight: 700,
          fontSize: v ? 68 : 54,
          lineHeight: 1.18,
          letterSpacing: `${lerp(0.22, 0.1, eo(tes))}em`,
          color: C.hueso,
          opacity: tes,
          textShadow: '0 0 22px rgba(242,239,230,0.38)',
        }}
      >
        CONSTRUYE{v ? <br /> : ' '}LA MÁQUINA.
      </div>
    </Esc>
  );
};

// ───────── Composición
export const Ley001: React.FC<Ley001Props> = ({escenas: e, cues: q}) => {
  const frame = useCurrentFrame();
  const {fps, height} = useVideoConfig();
  const st = useStage();
  const t = frame / fps;
  const E = (i: number, j = i + 1) => ({t: t - e[i], d: e[j] - e[i]});
  const r = (name: string, i: number) => q[name] - e[i];
  // cuándo se enciende cada casilla ×1…×10
  const tn = Array.from({length: 10}, (_, i) => lerp(0.55, r('diezveces', 9) + 0.3, i / 9));

  // contador de dinero
  let val = 1100;
  if (t < e[1]) {
    val = 300 + 800 * eo(seg(t, 0, e[1] * 0.92));
  } else if (t < e[5]) {
    val = 0;
  } else if (t < e[6]) {
    val = 49 * [0, 1, 2, 3, 4, 5].filter((k) => t - e[5] >= r('seis', 5) + 0.34 + k * 0.13).length;
  } else if (t < e[8]) {
    val = 294;
  } else if (t < e[9]) {
    val = lerp(294, 10000, eio(seg(t - e[8], 0.35, r('diezmil', 8) + 0.1)));
  } else if (t < e[10]) {
    const tt = t - e[9];
    val = Math.max(10000, Math.min(100000, 10000 * tn.reduce((acc, ti) => acc + eo(seg(tt, ti, ti + 0.3)), 0)));
  } else {
    val = 100000 + 186400 * eio(seg(t, q.construir, e[12] + 0.3));
  }
  const tramos: [number, number][] = [
    [-1, e[1] - 0.12],
    [e[4] + 0.15, e[10] - 0.12],
    [e[11] + 0.25, e[12] - 0.1],
  ];
  const visContador = Math.max(...tramos.map(([a, b]) => Math.min(a < 0 ? 1 : seg(t, a, a + 0.25), 1 - seg(t, b - 0.2, b))));
  const visLey = Math.min(seg(t, 0.15, 0.5), 1 - seg(t, e[12] - 0.3, e[12] - 0.05));
  const cierreDesde = Math.round(e[12] * fps);
  const tc = t - e[12];

  return (
    <Fondo focoX={0.5} focoY={st.v ? 0.55 : 0.6}>
      <S1 {...E(0)} v={st.v} />
      <S2 {...E(1)} c={{recta: r('recta', 1), diez: r('diez', 1), cien: r('cien', 1)}} />
      <S3 {...E(2)} c={{rinde: r('rinde', 2)}} />
      <S4 {...E(3)} />
      <S5 {...E(4)} c={{ciegas: r('ciegas', 4), que: r('que', 4), quien: r('quien', 4), pagar: r('pagar', 4)}} />
      <S6 {...E(5)} c={{nada: r('nada', 5), lanzas: r('lanzas', 5), seis: r('seis', 5)}} />
      <S7 {...E(6)} c={{no: r('noloes', 6)}} />
      <S8 {...E(7)} c={{que: r('que8', 7), quien: r('quien8', 7), pagan: r('pagan8', 7)}} />
      <S9 {...E(8)} c={{diezmil: r('diezmil', 8), maquina: r('maquina', 8)}} />
      <S10 {...E(9)} c={{misma: r('misma', 9), diez: r('diezveces', 9)}} tn={tn} />
      <SFinal {...E(10, 12)} c={{l12: e[11] - e[10], construir: r('construir', 10), fin: r('fin', 10)}} v={st.v} />
      <AbsoluteFill>
        <Contador
          titulo="SU DINERO"
          valor={val}
          u={st.u * (st.v ? 1 : 0.8)}
          style={{position: 'absolute', left: 0, right: 0, top: st.v ? height * 0.165 : height * 0.04, opacity: visContador}}
        />
        <div style={st.v ? {position: 'absolute', left: 0, right: 0, top: height * 0.115, textAlign: 'center', opacity: visLey} : {position: 'absolute', left: st.width * 0.035, top: height * 0.06, opacity: visLey}}>
          <Pildora u={st.u} hueca>
            LEY 01
          </Pildora>
        </div>
      </AbsoluteFill>
      {tc >= 0 ? (
        <AbsoluteFill style={{opacity: seg(tc, 0, 0.15)}}>
          <Cierre fondo={false} desde={cierreDesde} />
          <div style={{position: 'absolute', left: 0, right: 0, top: st.v ? height * 0.66 : height * 0.8, textAlign: 'center', opacity: seg(tc, 3.0, 3.4)}}>
            <Pildora u={st.u * 1.05}>LEY 02 · MAÑANA</Pildora>
          </div>
        </AbsoluteFill>
      ) : null}
    </Fondo>
  );
};
