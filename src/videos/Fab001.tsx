import React from 'react';
import {AbsoluteFill, useCurrentFrame, useVideoConfig} from 'remotion';
import {Cierre} from '../marca/Cierre';
import {Fondo} from '../marca/Fondo';
import {Peon} from '../marca/Peon';
import {Pildora} from '../marca/Rotulos';
import {C, cinzel, clamp} from '../marca/tokens';
import {BRILLO_B, BRILLO_O, Esc, Pill, Stage, Svg, T, back, eio, eo, lerp, seg, useStage} from './kit';

// FÁBULA 01 · Los cinco perros del granjero — guion en guiones/004_fabula_cinco_perros.md
// Los tiempos salen de videos/004_cinco_perros/props.json (los escribe build.py a partir de la voz).

export type Fab001Props = {escenas: number[]; cues: Record<string, number>; durationInFrames: number};

export const FAB001_DEF: Fab001Props = {
  escenas: [0.0, 5.122, 13.651, 16.084, 26.752, 32.027, 37.839, 42.785, 48.648, 58.009, 65.685, 73.636],
  cues: {
    valla: 2.271, noche: 3.191, nunca: 3.93, granjero: 5.411, cinco: 6.316, juntos: 8.891, derribado: 10.402, sabia: 13.09,
    nunca3: 14.218, juntos3: 15.467, primero: 16.375, hueso: 17.359, mejor: 19.375, segundo: 21.157, fuego: 22.912,
    tercero: 23.853, caricia: 24.876, demas: 26.203, favorito: 28.354, vigilar: 30.296, cuatro: 31.409, ladraban: 32.177,
    sobras: 34.988, ninguno: 35.917, valla7: 37.308, anos: 38.768, vieja: 40.931, pie: 42.351, fabula: 43.362, real: 45.491,
    divide: 47.225, controlarte: 49.475, ganarte: 50.767, compitas: 52.462, tuyos: 53.631, empresas: 54.774, amigos: 56.334,
    familias: 57.273, especial: 59.4, enfrenta: 60.464, premiando: 62.276, vigilar12: 64.269, valla12: 64.844, pregunta: 66.381,
    favorito13: 67.813, romperiais: 69.026, pelear: 70.427, vosotros: 71.127, fin: 71.636,
  },
  durationInFrames: 2350,
};

type Q = Record<string, number>;
type SP = {t: number; d: number; c: Q; v: boolean};
const GRIS = C.gris;
const suelo = (x1: number, x2: number, y = 640, op = 0.55) => (
  <line x1={x1} y1={y} x2={x2} y2={y} stroke={C.hueso} strokeWidth={3} strokeDasharray="14 12" opacity={op} />
);
const CORONA = 'M -19 -141 L -19 -162 L -9 -152 L 0 -167 L 9 -152 L 19 -162 L 19 -141 Z';

// ───────── Personajes y objetos (todo de lado, pies en (x, y))

// Perro: mira a la derecha con dir = 1 y a la izquierda con dir = −1 (los valores intermedios hacen el giro).
const Perro: React.FC<{x: number; y: number; s?: number; dir?: number; color?: string; cola?: number; boca?: number; paso?: number; cabeza?: number; op?: number}> = ({
  x,
  y,
  s = 1,
  dir = 1,
  color = C.hueso,
  cola = 0,
  boca = 0,
  paso = 0,
  cabeza = 0,
  op = 1,
}) => {
  const sw = 9 * Math.sin(paso);
  const d = Math.abs(dir) < 0.06 ? 0.06 * (dir < 0 ? -1 : 1) : dir;
  return (
    <g transform={`translate(${x} ${y}) scale(${s * d} ${s})`} opacity={op}>
      <g stroke={color} strokeWidth={11} strokeLinecap="round">
        <line x1={-40} y1={-56} x2={-40 + sw} y2={0} />
        <line x1={-24} y1={-56} x2={-24 - sw} y2={0} />
        <line x1={26} y1={-56} x2={26 - sw} y2={0} />
        <line x1={40} y1={-56} x2={40 + sw} y2={0} />
      </g>
      <path d="M -50 -84 Q -76 -96 -80 -126" transform={`rotate(${cola} -50 -84)`} fill="none" stroke={color} strokeWidth={9} strokeLinecap="round" />
      <rect x={-58} y={-100} width={112} height={50} rx={25} fill={color} />
      <line x1={38} y1={-86} x2={58} y2={-114} stroke={color} strokeWidth={28} strokeLinecap="round" />
      <g transform={`rotate(${cabeza} 52 -108)`}>
        <rect x={68} y={-114} width={30} height={10} rx={5} fill={color} transform={`rotate(${boca * 30} 70 -110)`} />
        <circle cx={64} cy={-122} r={24} fill={color} />
        <rect x={70} y={-130} width={36} height={18} rx={9} fill={color} />
        <path d="M 47 -138 L 53 -165 L 68 -142 Z" fill={color} stroke={color} strokeWidth={3} strokeLinejoin="round" />
        <circle cx={72} cy={-129} r={3.8} fill={C.negro} />
        <circle cx={104} cy={-124} r={4} fill={C.negro} />
      </g>
    </g>
  );
};

// Valla vieja: postes torcidos y dos travesaños. `caida` tumba los postes (grados), `temb` la hace temblar.
const TILT = [-5, 3, -7, 4, -2, 6, -4, 5];
const Valla: React.FC<{x1: number; x2: number; y?: number; caida?: number; temb?: number; t?: number; hierba?: number}> = ({
  x1,
  x2,
  y = 640,
  caida = 0,
  temb = 0,
  t = 0,
  hierba = 0,
}) => {
  const n = Math.max(2, Math.round((x2 - x1) / 70) + 1);
  const P = Array.from({length: n}, (_, i) => {
    const px = x1 + ((x2 - x1) * i) / (n - 1);
    const deg = TILT[i % TILT.length] * (1 - clamp(caida / 30)) + caida + temb * 5 * Math.sin(t * 38 + i * 1.7);
    return {px, deg, a: (deg * Math.PI) / 180};
  });
  const at = (p: {px: number; a: number}, h: number) => `${(p.px + Math.sin(p.a) * h).toFixed(1)},${(y - Math.cos(p.a) * h).toFixed(1)}`;
  return (
    <g>
      {P.map((p, i) => (
        <g key={i} transform={`translate(${p.px} ${y}) rotate(${p.deg})`}>
          <path d="M -9 0 L -9 -118 L 0 -132 L 9 -118 L 9 0 Z" fill={C.negro} stroke={C.hueso} strokeWidth={3.5} strokeLinejoin="round" />
        </g>
      ))}
      {[42, 92].map((h) => (
        <polyline key={h} points={P.map((p) => at(p, h)).join(' ')} fill="none" stroke={C.hueso} strokeWidth={7} strokeLinecap="round" strokeLinejoin="round" />
      ))}
      {hierba > 0
        ? P.map((p, i) => (
            <path
              key={i}
              d={`M ${p.px - 22} ${y} L ${p.px - 16} ${y - 20 * hierba} L ${p.px - 10} ${y} M ${p.px + 10} ${y} L ${p.px + 17} ${y - 26 * hierba} L ${p.px + 23} ${y}`}
              fill="none"
              stroke={C.hueso}
              strokeWidth={3}
              strokeLinejoin="round"
              opacity={0.8}
            />
          ))
        : null}
    </g>
  );
};

// Granjero: peón alto con sombrero y farol. `arriba` = brazo levantado (para la sombra que mueve los hilos).
const Granjero: React.FC<{x: number; y: number; s?: number; color?: string; t?: number; farol?: boolean; arriba?: boolean; op?: number}> = ({
  x,
  y,
  s = 1,
  color = C.hueso,
  t = 0,
  farol = true,
  arriba = false,
  op = 1,
}) => (
  <g transform={`translate(${x} ${y}) scale(${s})`} opacity={op}>
    <path d="M -32 0 L -19 -96 Q 0 -114 19 -96 L 32 0 Z" fill={color} />
    <circle cx={0} cy={-136} r={25} fill={color} />
    <rect x={-22} y={-186} width={44} height={36} rx={5} fill={color} />
    <line x1={-42} y1={-152} x2={42} y2={-152} stroke={color} strokeWidth={8} strokeLinecap="round" />
    {arriba ? (
      <line x1={12} y1={-88} x2={44} y2={-172} stroke={color} strokeWidth={11} strokeLinecap="round" />
    ) : (
      <line x1={14} y1={-82} x2={46} y2={-54} stroke={color} strokeWidth={10} strokeLinecap="round" />
    )}
    {farol ? (
      <g>
        <line x1={48} y1={-54} x2={48} y2={-40} stroke={color} strokeWidth={3} />
        <rect x={36} y={-40} width={24} height={32} rx={5} fill={C.negro} stroke={color} strokeWidth={3.5} />
        <circle cx={48} cy={-24} r={6 + 0.8 * Math.sin(t * 9)} fill={C.hueso} />
      </g>
    ) : null}
  </g>
);

// Mano que baja desde arriba; (x, y) = punta de los dedos.
const Mano: React.FC<{x: number; y: number; color?: string}> = ({x, y, color = GRIS}) => (
  <g transform={`translate(${x} ${y})`}>
    <rect x={-17} y={-1700} width={34} height={1660} rx={14} fill={color} />
    <rect x={-30} y={-48} width={60} height={42} rx={16} fill={color} />
    {[0, 1, 2, 3].map((i) => (
      <rect key={i} x={-28 + i * 15} y={-14} width={11} height={14 + (i === 1 || i === 2 ? 4 : 0)} rx={5} fill={color} />
    ))}
  </g>
);

const Fuego: React.FC<{x: number; y: number; s?: number; t: number}> = ({x, y, s = 1, t}) => {
  const f = 6 * Math.sin(t * 17) + 4 * Math.sin(t * 29);
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <line x1={-36} y1={-4} x2={36} y2={-16} stroke={C.hueso} strokeWidth={10} strokeLinecap="round" />
      <line x1={-36} y1={-16} x2={36} y2={-4} stroke={C.hueso} strokeWidth={10} strokeLinecap="round" />
      <path d={`M 0 -14 C -30 -34 -16 -66 ${f * 0.6} ${-94 - f} C 16 -66 30 -34 0 -14 Z`} fill="none" stroke={C.hueso} strokeWidth={4.5} strokeLinejoin="round" />
      <path d={`M 0 -18 C -14 -30 -8 -48 ${-f * 0.4} ${-62 + f * 0.6} C 8 -48 14 -30 0 -18 Z`} fill={C.hueso} opacity={0.85} />
    </g>
  );
};

const Hueso: React.FC<{x: number; y: number; s?: number; rot?: number; color?: string}> = ({x, y, s = 1, rot = 0, color = C.hueso}) => (
  <g transform={`translate(${x} ${y}) rotate(${rot}) scale(${s})`} fill={color}>
    <rect x={-26} y={-6} width={52} height={12} />
    <circle cx={-27} cy={-7} r={8.5} />
    <circle cx={-27} cy={7} r={8.5} />
    <circle cx={27} cy={-7} r={8.5} />
    <circle cx={27} cy={7} r={8.5} />
  </g>
);

const Cuenco: React.FC<{x: number; y: number; s?: number}> = ({x, y, s = 1}) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <circle cx={-18} cy={-30} r={11} fill={GRIS} />
    <circle cx={0} cy={-35} r={12} fill={GRIS} />
    <circle cx={18} cy={-30} r={11} fill={GRIS} />
    <path d="M -48 -30 L 48 -30 L 35 0 L -35 0 Z" fill={C.negro} stroke={C.hueso} strokeWidth={4} strokeLinejoin="round" />
  </g>
);

// Corona centrada en (x, y).
const Corona: React.FC<{x: number; y: number; s?: number; op?: number; color?: string}> = ({x, y, s = 1, op = 1, color = C.oro}) =>
  op <= 0 ? null : <path d={CORONA} transform={`translate(${x} ${y}) scale(${s}) translate(0 154)`} fill={color} opacity={op} />;

// ───────── Noche: luna y estrellas (capa fija mientras dura la fábula)
const ESTRELLAS = [
  [-260, -40], [-120, 120], [40, -110], [150, 60], [270, -20], [400, 110], [520, -80], [640, 40], [720, -150], [980, 60],
  [1080, -60], [1200, 140], [1300, -10], [-40, 250], [320, 230], [600, 250], [1150, 280], [470, -170],
];
const Noche: React.FC<{t: number; op: number}> = ({t, op}) =>
  op <= 0 ? null : (
    <Stage opacity={op}>
      <Svg>
        {ESTRELLAS.map(([x, y], i) => (
          <circle key={i} cx={x} cy={y} r={i % 3 === 0 ? 3 : 2.2} fill={C.hueso} opacity={0.3 + 0.3 * Math.sin(t * 1.4 + i * 1.9)} />
        ))}
        <g style={{filter: BRILLO_B}}>
          <circle cx={845} cy={120} r={54} fill={C.hueso} />
          <circle cx={868} cy={104} r={47} fill={C.negro} />
        </g>
      </Svg>
    </Stage>
  );

// ───────── 1 · Gancho: cinco perros, una valla vieja
const XS1 = [90, 210, 330, 450, 570];
const S1: React.FC<SP> = ({t, d, c, v}) => {
  const z = 1 + 0.12 * eio(seg(t, c.valla - 0.3, c.valla + 0.7));
  const temb = 0.18 * seg(t, c.valla - 0.2, c.valla + 0.2) * (1 - seg(t, c.nunca - 0.2, c.nunca + 0.3));
  return (
    <Esc t={t} d={d} sinEntrada>
      <Svg>
        <g transform={`translate(810 560) scale(${z}) translate(-810 -560)`} style={{filter: BRILLO_B}}>
          {suelo(-300, 1300)}
          <Valla x1={665} x2={965} t={t} temb={temb} />
          {XS1.map((x, i) => (
            <Perro key={i} x={x} y={640} s={0.68} cola={18 * Math.sin(t * 9 + i * 1.3)} cabeza={4 * Math.sin(t * 2 + i)} />
          ))}
        </g>
      </Svg>
      <Pill x={500} y={v ? 860 : 770} k={seg(t, -1, 0) * (1 - seg(t, c.nunca - 0.25, c.nunca - 0.1))} hueca>
        5 PERROS · 1 VALLA
      </Pill>
      <Pill x={500} y={v ? 860 : 770} k={seg(t, c.nunca - 0.1, c.nunca + 0.2)}>
        NUNCA LO HICIERON
      </Pill>
    </Esc>
  );
};

// ───────── 2 · El granjero lo sabía: juntos, la valla cae (imaginado) y vuelve
const XS2 = [250, 360, 470, 580, 690];
const S2: React.FC<SP> = ({t, d, c, v}) => {
  const llega = eo(seg(t, c.granjero - 0.8, c.granjero + 0.3));
  const fx = lerp(-150, 110, llega);
  const vuelta = eio(seg(t, c.sabia - 0.9, c.sabia - 0.2));
  const emp = eio(seg(t, c.juntos - 0.1, c.derribado + 0.1)) * (1 - vuelta);
  const cae = eio(seg(t, c.derribado + 0.05, c.derribado + 0.55)) * (1 - vuelta);
  const polvo = seg(t, c.derribado + 0.4, c.derribado + 1.3);
  return (
    <Esc t={t} d={d}>
      <Svg>
        <g style={{filter: BRILLO_B}}>
          {suelo(-300, 1300)}
          <Valla x1={775} x2={975} caida={80 * cae} t={t} temb={0.7 * emp * (1 - cae)} />
          {polvo > 0 && polvo < 1 && vuelta === 0
            ? [0, 1, 2, 3].map((i) => (
                <circle key={i} cx={820 + i * 55} cy={628} r={12 + 30 * eo(polvo)} fill="none" stroke={C.hueso} strokeWidth={3} opacity={0.6 * (1 - polvo)} />
              ))
            : null}
          {XS2.map((x, i) => (
            <Perro
              key={i}
              x={x + 85 * emp}
              y={640}
              s={0.6}
              op={eo(seg(t, c.cinco - 0.3 + i * 0.12, c.cinco + i * 0.12))}
              cola={18 * Math.sin(t * 9 + i)}
              paso={emp > 0.02 && emp < 0.98 ? t * 18 + i : 0}
            />
          ))}
          <g transform={`translate(0 ${llega < 1 ? -6 * Math.abs(Math.sin(t * 9)) : 0})`}>
            <Granjero x={fx} y={640} s={1.05} t={t} />
          </g>
        </g>
      </Svg>
      <Pill x={500} y={v ? 860 : 770} k={seg(t, c.juntos - 0.1, c.juntos + 0.2) * (1 - seg(t, c.sabia - 0.75, c.sabia - 0.55))}>
        JUNTOS: VALLA ROTA
      </Pill>
      <Pill x={500} y={v ? 860 : 770} k={seg(t, c.sabia - 0.45, c.sabia - 0.15)} hueca>
        EL GRANJERO LO SABÍA
      </Pill>
    </Esc>
  );
};

// ───────── 3 · Nunca les dio de comer juntos: los cuencos se separan
const DEST3 = [
  [150, 330],
  [850, 330],
  [150, 640],
  [850, 640],
  [500, 500],
];
const S3: React.FC<SP> = ({t, d, c}) => {
  const k = eio(seg(t, c.nunca3 - 0.2, c.juntos3 + 0.2));
  const div = seg(t, c.juntos3 - 0.3, c.juntos3 + 0.3);
  return (
    <Esc t={t} d={d}>
      <Svg>
        <g style={{filter: BRILLO_B}}>
          <g opacity={0.6 * div} stroke={C.hueso} strokeWidth={3} strokeDasharray="12 12">
            <line x1={320} y1={220} x2={320} y2={700} />
            <line x1={680} y1={220} x2={680} y2={700} />
            <line x1={0} y1={490} x2={320} y2={490} />
            <line x1={680} y1={490} x2={1000} y2={490} />
          </g>
          {DEST3.map(([dx, dy], i) => (
            <Cuenco key={i} x={lerp(380 + i * 60, dx, k)} y={lerp(520, dy, k) - 70 * Math.sin(Math.PI * k)} s={0.9} />
          ))}
        </g>
      </Svg>
      <Pill x={500} y={150} k={seg(t, c.nunca3 - 0.15, c.nunca3 + 0.15)}>
        NUNCA JUNTOS
      </Pill>
    </Esc>
  );
};

// ───────── 4 · Tres regalos: el hueso, el fuego, la caricia. La corona pasa de uno a otro
const XS4 = [130, 315, 500, 685, 870];
const S4: React.FC<SP> = ({t, d, c}) => {
  const m1 = eio(seg(t, c.segundo - 0.1, c.segundo + 0.4));
  const m2 = eio(seg(t, c.tercero - 0.1, c.tercero + 0.4));
  const fav = t < c.segundo ? 0 : t < c.tercero ? 1 : 2;
  const crx = lerp(lerp(XS4[0], XS4[1], m1), XS4[2], m2) + 40 * 0.62;
  const crk = seg(t, c.mejor - 0.9, c.mejor - 0.5);
  const hu = seg(t, c.hueso - 0.4, c.hueso + 0.35);
  const fu = eo(seg(t, c.fuego - 0.25, c.fuego + 0.2));
  const ma = eio(seg(t, c.caricia - 0.55, c.caricia - 0.05));
  const pat = seg(t, c.caricia - 0.05, c.caricia + 0.1);
  const giro = eio(seg(t, c.demas - 0.25, c.demas + 0.15));
  const ETQ = [
    {l: 'EL HUESO', at: c.hueso},
    {l: 'EL FUEGO', at: c.fuego},
    {l: 'LA CARICIA', at: c.caricia},
  ];
  return (
    <Esc t={t} d={d}>
      <Svg>
        <g style={{filter: BRILLO_B}}>
          {suelo(-300, 1300)}
          {fu > 0 ? <Fuego x={XS4[1] + 96} y={640} s={0.55 * fu} t={t} /> : null}
          {XS4.map((x, i) => (
            <Perro
              key={i}
              x={x}
              y={640}
              s={0.62}
              dir={i > 2 ? 1 - 2 * giro : 1}
              cola={(fav === i ? 30 : 10) * Math.sin(t * (fav === i ? 15 : 6) + i)}
              cabeza={i === 2 ? -8 * pat + 3 * Math.sin(t * 11) * pat : 0}
            />
          ))}
          {hu > 0 ? <Hueso x={lerp(-90, XS4[0] + 78, eo(hu))} y={lerp(120, 632, eo(hu)) - 130 * Math.sin(Math.PI * hu)} rot={540 * eo(hu)} s={0.9} /> : null}
          {ETQ.map((e, i) => (
            <T key={i} x={XS4[i] + 20} y={712} size={18} color={GRIS} op={seg(t, e.at - 0.1, e.at + 0.3)}>
              {e.l}
            </T>
          ))}
          {ma > 0 ? <Mano x={XS4[2] + 42} y={lerp(-160, 548 + 7 * Math.sin(t * 12) * pat, ma)} /> : null}
        </g>
        <g style={{filter: BRILLO_O}}>
          <Corona x={crx} y={640 - 165 * 0.62 - 26 + 5 * Math.sin(t * 3)} s={1.15 * back(crk)} op={clamp(crk * 2)} />
        </g>
      </Svg>
      <Pill x={500} y={210} k={seg(t, c.mejor - 0.9, c.mejor - 0.6)} hueca>
        «TÚ ERES EL MEJOR»
      </Pill>
    </Esc>
  );
};

// ───────── 5 · Todos se creen el favorito y se vigilan entre ellos
const P5 = Array.from({length: 5}, (_, i) => {
  const a = -Math.PI / 2 + (i * 2 * Math.PI) / 5;
  const x = 500 + 250 * Math.cos(a);
  return {x, y: 510 + 200 * Math.sin(a), dir: x < 495 ? 1 : -1};
});
const S5: React.FC<SP> = ({t, d, c}) => {
  const s = 0.55;
  const ojo = (p: {x: number; y: number; dir: number}) => ({x: p.x + 72 * s * p.dir, y: p.y - 129 * s});
  const pares: [number, number][] = [];
  for (let i = 0; i < 5; i++) {
    for (let j = i + 1; j < 5; j++) {
      pares.push([i, j]);
    }
  }
  const pulso = 1 + 0.6 * Math.sin(Math.PI * seg(t, c.cuatro - 0.1, c.cuatro + 0.5));
  return (
    <Esc t={t} d={d}>
      <Svg>
        <g style={{filter: BRILLO_B}}>
          {pares.map(([i, j], k) => {
            const p = eo(seg(t, c.vigilar - 0.25 + k * 0.07, c.vigilar + 0.25 + k * 0.07));
            const a = ojo(P5[i]);
            const b = ojo(P5[j]);
            return p > 0 ? (
              <line key={k} x1={a.x} y1={a.y} x2={lerp(a.x, b.x, p)} y2={lerp(a.y, b.y, p)} stroke={C.hueso} strokeWidth={2.5 * pulso} strokeDasharray="8 9" opacity={0.55} />
            ) : null;
          })}
          {P5.map((p, i) => (
            <Perro key={i} x={p.x} y={p.y} s={s} dir={p.dir} cola={14 * Math.sin(t * 8 + i * 1.4)} cabeza={-6 * seg(t, c.vigilar - 0.3, c.vigilar)} />
          ))}
        </g>
        <g style={{filter: BRILLO_O}}>
          {P5.map((p, i) => {
            const k = seg(t, c.favorito - 0.35 + i * 0.1, c.favorito + i * 0.1);
            return <Corona key={i} x={p.x + 36 * s * p.dir} y={p.y - 165 * s - 22} s={0.85 * back(k)} op={clamp(k * 2)} />;
          })}
        </g>
      </Svg>
      <Pill x={500} y={110} k={seg(t, c.favorito - 0.45, c.favorito - 0.15) * (1 - seg(t, c.cuatro - 0.45, c.cuatro - 0.25))} size={20}>
        TODOS SE CREEN EL FAVORITO
      </Pill>
      <Pill x={500} y={110} k={seg(t, c.cuatro - 0.25, c.cuatro + 0.05)} hueca size={20}>
        CADA UNO VIGILA A 4
      </Pill>
    </Esc>
  );
};

// ───────── 6 · Se pelean por las sobras; la valla, al fondo, intacta
const S6: React.FC<SP> = ({t, d, c}) => {
  const CX = 330;
  const CY = 525;
  const nubes = Array.from({length: 9}, (_, i) => {
    const a = (i * 2 * Math.PI) / 9 + t * 0.9;
    const r = 112 + 14 * Math.sin(t * 13 + i * 2);
    return {x: CX + r * Math.cos(a) * 1.25, y: CY + r * Math.sin(a) * 0.72, r: 60 + 10 * Math.sin(t * 11 + i)};
  });
  const sob = seg(t, c.sobras - 0.35, c.sobras + 0.75);
  const pelea = seg(t, 0, 0.35);
  return (
    <Esc t={t} d={d}>
      <Svg>
        <g style={{filter: BRILLO_B}}>
          {suelo(-300, 1300)}
          <Valla x1={690} x2={965} t={t} />
          <Perro x={CX - 215 + 8 * Math.sin(t * 17)} y={640} s={0.62} dir={1} boca={Math.abs(Math.sin(t * 13))} cola={20 * Math.sin(t * 20)} />
          <Perro x={CX + 215 + 8 * Math.sin(t * 15 + 1)} y={640} s={0.62} dir={-1} boca={Math.abs(Math.sin(t * 11 + 1))} cola={20 * Math.sin(t * 18)} />
          <g opacity={pelea}>
            {[0, 1, 2, 3, 4].map((i) => {
              const a = (i * 2 * Math.PI) / 5 + t * 2.6;
              const x = CX + 190 * Math.cos(a) * 1.15;
              const y = CY + 125 * Math.sin(a);
              return <line key={i} x1={CX + 120 * Math.cos(a)} y1={CY + 80 * Math.sin(a)} x2={x} y2={y} stroke={C.hueso} strokeWidth={11} strokeLinecap="round" />;
            })}
            {nubes.map((n, i) => (
              <circle key={i} cx={n.x} cy={n.y} r={n.r} fill={C.negro} stroke={C.hueso} strokeWidth={4} />
            ))}
            <ellipse cx={CX} cy={CY} rx={150} ry={95} fill={C.negro} />
            {[0, 1, 2].map((i) => {
              const ph = (t * 2.2 + i * 0.33) % 1;
              return (
                <T key={i} x={CX - 90 + i * 90} y={CY + 12 - 10 * Math.sin(t * 9 + i)} size={30 + 8 * Math.sin(Math.PI * ph)} w={800} sp={0.02} op={0.35 + 0.65 * Math.sin(Math.PI * ph)}>
                  {['GRR', '✶', '¡!'][i]}
                </T>
              );
            })}
          </g>
          {sob > 0 && sob < 1 ? <Hueso x={CX + lerp(-40, 60, sob)} y={CY - 150 - 120 * Math.sin(Math.PI * sob)} rot={sob * 720} s={0.75} color={GRIS} /> : null}
        </g>
      </Svg>
      <Pill x={500} y={150} k={seg(t, c.ladraban - 0.1, c.ladraban + 0.2) * (1 - seg(t, c.ninguno - 0.35, c.ninguno - 0.15))} hueca>
        SE PELEAN POR LAS SOBRAS
      </Pill>
      <Pill x={828} y={400} k={seg(t, c.ninguno - 0.15, c.ninguno + 0.15)} size={20}>
        NADIE MIRA LA VALLA
      </Pill>
    </Esc>
  );
};

// ───────── 7 · Pasan los años y la valla sigue en pie
const S7: React.FC<SP> = ({t, d, c}) => {
  const k = seg(t, c.anos - 0.3, c.vieja - 0.2);
  const ano = 1 + Math.floor(6 * k);
  const ph = (6 * k) % 1;
  const flip = k > 0 && k < 1 ? Math.sin(Math.PI * clamp(ph * 3)) : 0;
  return (
    <Esc t={t} d={d}>
      <Svg>
        <g style={{filter: BRILLO_B}}>
          {suelo(-300, 1300)}
          <g transform={`translate(250 330) scale(1 ${1 - 0.8 * flip})`} opacity={eo(seg(t, 0.05, 0.4))}>
            <rect x={-120} y={-130} width={240} height={260} rx={16} fill={C.negro} stroke={C.hueso} strokeWidth={4} />
            <rect x={-120} y={-130} width={240} height={60} rx={16} fill={C.hueso} />
            <T x={0} y={-90} size={22} w={700} color={C.negro}>
              AÑO
            </T>
            <T x={0} y={70} size={120} w={700} sp={0}>
              {`${ano}`}
            </T>
          </g>
          <Valla x1={560} x2={950} hierba={eio(seg(t, c.anos - 0.3, c.pie))} />
          <T x={755} y={705} size={18} color={GRIS} op={seg(t, c.vieja - 0.2, c.vieja + 0.2)}>
            IGUAL DE VIEJA
          </T>
        </g>
      </Svg>
      <Pill x={755} y={380} k={seg(t, c.pie - 0.2, c.pie + 0.1)}>
        SIGUE EN PIE
      </Pill>
    </Esc>
  );
};

// ───────── 8 · Es una fábula… la jugada es real: DIVIDE Y VENCERÁS (la tarjeta se parte en dos)
const MiniFabula: React.FC<{t: number}> = ({t}) => (
  <g>
    <rect x={-20} y={250} width={1040} height={450} rx={34} fill={C.negro} stroke={C.hueso} strokeWidth={7} />
    {[
      [80, 320],
      [260, 370],
      [470, 300],
      [610, 360],
    ].map(([x, y], i) => (
      <circle key={i} cx={x} cy={y} r={4} fill={C.hueso} opacity={0.6} />
    ))}
    <circle cx={860} cy={350} r={42} fill={C.hueso} />
    <circle cx={878} cy={337} r={36} fill={C.negro} />
    {suelo(20, 980)}
    <Valla x1={665} x2={950} />
    {XS1.map((x, i) => (
      <Perro key={i} x={x} y={640} s={0.68} cola={14 * Math.sin(t * 8 + i)} />
    ))}
  </g>
);
const S8: React.FC<SP> = ({t, d, c, v}) => {
  const enc = eio(seg(t, c.fabula - 0.3, c.fabula + 0.5));
  const cs = lerp(0.82, 0.6, enc);
  const sp = eio(seg(t, c.divide - 0.15, c.divide + 0.45));
  const tx = seg(t, c.divide - 0.05, c.divide + 0.5);
  const cont = (lado: number) => (
    <g transform={`translate(${lado * 150 * sp} ${12 * sp}) rotate(${lado * 6 * sp} 500 475)`}>
      <g clipPath={`url(#mitad8${lado < 0 ? 'i' : 'd'})`}>
        <MiniFabula t={t} />
      </g>
    </g>
  );
  return (
    <Esc t={t} d={d}>
      <Svg>
        <defs>
          <clipPath id="mitad8i">
            <rect x={-100} y={150} width={600} height={650} />
          </clipPath>
          <clipPath id="mitad8d">
            <rect x={500} y={150} width={600} height={650} />
          </clipPath>
        </defs>
        <g transform={`translate(500 ${lerp(360, 300, enc)}) scale(${cs}) translate(-500 -475)`} style={{filter: BRILLO_B}} opacity={eo(seg(t, 0, 0.3))}>
          {cont(-1)}
          {cont(1)}
        </g>
        <T x={500} y={lerp(360, 300, enc) + 225 * cs + 46} size={20} color={GRIS} op={seg(t, c.fabula - 0.1, c.fabula + 0.3) * (1 - sp)}>
          ES UNA FÁBULA
        </T>
      </Svg>
      <Pill x={500} y={600} k={seg(t, c.real - 0.2, c.real + 0.1) * (1 - seg(t, c.divide - 0.4, c.divide - 0.2))}>
        LA JUGADA ES REAL
      </Pill>
      <div
        style={{
          position: 'absolute',
          left: -200,
          width: 1400,
          top: v ? 545 : 565,
          textAlign: 'center',
          fontFamily: cinzel,
          fontWeight: 700,
          fontSize: v ? 72 : 56,
          lineHeight: 1.15,
          letterSpacing: `${lerp(0.22, 0.08, eo(tx))}em`,
          color: C.hueso,
          opacity: tx,
          textShadow: '0 0 22px rgba(242,239,230,0.38)',
        }}
      >
        DIVIDE{v ? <br /> : ' '}Y VENCERÁS.
      </div>
    </Esc>
  );
};

// ───────── 9 · No necesita ganarte: le basta con que compitas contra los tuyos
const XS9 = [140, 320, 500, 680, 860];
const BARRAS = [230, 410, 590, 770];
const S9: React.FC<SP> = ({t, d, c}) => {
  const tb = (i: number) => c.controlarte - 0.25 + i * 0.75;
  const baja = (i: number) => eo(seg(t, tb(i), tb(i) + 0.45));
  const j = Math.max(0, Math.min(3, Math.floor((t - tb(0) + 0.3) / 0.75)));
  const top = (i: number) => 470 - 560 * (1 - baja(i));
  const sube = seg(t, tb(j) + 0.45, tb(j) + 0.75);
  const hx = BARRAS[j];
  const hy = t < tb(0) - 0.3 ? -400 : lerp(top(j), -320, eio(sube)) + 4;
  const vs = seg(t, c.compitas - 0.2, c.compitas + 0.2) * (1 - seg(t, c.empresas - 0.4, c.empresas - 0.2));
  const ETQ = [
    {x: 220, l: 'EMPRESA', at: c.empresas},
    {x: 500, l: 'AMIGOS', at: c.amigos},
    {x: 780, l: 'FAMILIA', at: c.familias},
  ];
  return (
    <Esc t={t} d={d}>
      <Svg>
        <g style={{filter: BRILLO_B}}>
          {suelo(-300, 1300)}
          {XS9.map((x, i) => (
            <Peon key={i} x={x} y={640} s={0.8} inclinacion={(i % 2 ? 1 : -1) * 7 * Math.sin(t * 9 + i) * seg(t, c.compitas - 0.2, c.compitas + 0.2)} />
          ))}
          {BARRAS.map((x, i) =>
            t >= tb(i) ? <rect key={i} x={x - 7} y={top(i)} width={14} height={170} rx={4} fill={C.hueso} /> : null,
          )}
          {BARRAS.map((x, i) => (
            <T key={i} x={x} y={445} size={20} w={800} sp={0.04} op={vs}>
              VS
            </T>
          ))}
          {t >= tb(0) - 0.6 ? <Mano x={hx} y={hy} /> : null}
        </g>
      </Svg>
      <Pill x={500} y={215} k={seg(t, c.tuyos - 0.25, c.tuyos + 0.05) * (1 - seg(t, c.empresas - 0.4, c.empresas - 0.2))}>
        CONTRA LOS TUYOS
      </Pill>
      {ETQ.map((e, i) => (
        <Pill key={i} x={e.x} y={215} k={seg(t, e.at - 0.15, e.at + 0.15)} hueca size={20}>
          {e.l}
        </Pill>
      ))}
    </Esc>
  );
};

// ───────── 10 · Te hace sentir especial: la corona cuelga de un hilo del granjero
const OTROS = [130, 280, 720, 870];
const S10: React.FC<SP> = ({t, d, c}) => {
  const S = 1.15;
  const cr = seg(t, c.especial - 0.45, c.especial);
  const lin = seg(t, c.enfrenta - 0.2, c.enfrenta + 0.6);
  const som = eo(seg(t, c.premiando - 0.6, c.premiando + 0.4));
  const hilo = eo(seg(t, c.premiando + 0.1, c.premiando + 0.6));
  const cy = 640 - 154 * S - (1 - back(cr)) * 220 + (hilo > 0 ? 4 * Math.sin(t * 3) : 0);
  const mano = {x: 500 + 44 * 2.4, y: 640 - 172 * 2.4};
  const ojo = {x: 500, y: 640 - 116 * S};
  return (
    <Esc t={t} d={d}>
      <Svg>
        <Granjero x={500} y={640} s={2.4} color={GRIS} farol={false} arriba op={0.3 * som} />
        <g style={{filter: BRILLO_B}}>
          {suelo(-300, 1300)}
          {OTROS.map((x, i) => {
            const p = eo(seg(t, c.enfrenta - 0.2 + i * 0.12, c.enfrenta + 0.3 + i * 0.12));
            const to = {x, y: 640 - 116 * 0.75};
            return p > 0 ? <line key={i} x1={ojo.x} y1={ojo.y} x2={lerp(ojo.x, to.x, p)} y2={lerp(ojo.y, to.y, p)} stroke={C.hueso} strokeWidth={2.5} strokeDasharray="8 9" opacity={0.55 * lin} /> : null;
          })}
          {OTROS.map((x, i) => (
            <Peon key={i} x={x} y={640} s={0.75} />
          ))}
          <Peon x={500} y={640} s={S} />
          {hilo > 0 ? <line x1={mano.x} y1={mano.y} x2={lerp(mano.x, 500, hilo)} y2={lerp(mano.y, cy - 14 * S, hilo)} stroke={C.hueso} strokeWidth={2} opacity={0.75} /> : null}
        </g>
        <g style={{filter: BRILLO_O}}>
          <Corona x={500} y={cy} s={S} op={clamp(cr * 2)} />
        </g>
      </Svg>
      <Pill x={500} y={730} k={seg(t, c.especial - 0.3, c.especial) * (1 - seg(t, c.premiando - 0.35, c.premiando - 0.15))} hueca size={20}>
        «ERES ESPECIAL»
      </Pill>
      <Pill x={500} y={730} k={seg(t, c.premiando - 0.15, c.premiando + 0.15) * (1 - seg(t, c.vigilar12 - 0.35, c.vigilar12 - 0.15))}>
        NO ES UN PREMIO
      </Pill>
      <Pill x={500} y={730} k={seg(t, c.vigilar12 - 0.15, c.vigilar12 + 0.15)} size={20}>
        VIGILAS LA VALLA POR ÉL
      </Pill>
    </Esc>
  );
};

// ───────── 11 · ¿Qué romperíais juntos? Los cinco se giran hacia la valla
const DIR11 = [1, -1, 1, -1, -1];
const S11: React.FC<SP> = ({t, d, c, v}) => {
  const avance = eio(seg(t, c.pelear - 0.2, c.vosotros + 0.3));
  const temb = seg(t, c.pelear - 0.1, c.vosotros + 0.2) * (1 - seg(t, d - 0.8, d - 0.2));
  const caeCor = seg(t, c.favorito13 + 0.1, c.favorito13 + 0.7);
  const tx = seg(t, c.romperiais - 0.15, c.romperiais + 0.4);
  return (
    <Esc t={t} d={d}>
      <Svg>
        <g style={{filter: BRILLO_B}}>
          {suelo(-300, 1300)}
          <Valla x1={665} x2={965} t={t} temb={0.9 * temb} caida={6 * avance} />
          {XS1.map((x, i) => {
            const g = eio(seg(t, c.romperiais - 0.55 + i * 0.08, c.romperiais - 0.2 + i * 0.08));
            return (
              <Perro
                key={i}
                x={x + 60 * avance}
                y={640}
                s={0.68}
                dir={lerp(DIR11[i], 1, g)}
                boca={(1 - g) * Math.abs(Math.sin(t * 12 + i)) * 0.7 * (1 - seg(t, c.pregunta - 0.3, c.pregunta))}
                cola={(g > 0.5 ? 26 : 10) * Math.sin(t * 10 + i)}
                paso={avance > 0.02 && avance < 0.98 ? t * 16 + i : 0}
              />
            );
          })}
        </g>
        <g style={{filter: BRILLO_O}}>
          {XS1.map((x, i) => (
            <Corona key={i} x={x + 36 * 0.68 * DIR11[i]} y={640 - 165 * 0.68 - 22 + 70 * caeCor * caeCor} s={0.8} op={1 - caeCor} />
          ))}
        </g>
      </Svg>
      <Pill x={500} y={v ? 860 : 770} k={seg(t, c.pregunta - 0.2, c.pregunta + 0.1) * (1 - seg(t, c.romperiais - 0.6, c.romperiais - 0.4))} hueca>
        ¿QUIÉN ES EL FAVORITO?
      </Pill>
      <div
        style={{
          position: 'absolute',
          left: -200,
          width: 1400,
          top: v ? 300 : 230,
          textAlign: 'center',
          fontFamily: cinzel,
          fontWeight: 700,
          fontSize: v ? 66 : 52,
          lineHeight: 1.18,
          letterSpacing: `${lerp(0.2, 0.08, eo(tx))}em`,
          color: C.hueso,
          opacity: tx,
          textShadow: '0 0 22px rgba(242,239,230,0.38)',
        }}
      >
        ¿QUÉ ROMPERÍAIS{v ? <br /> : ' '}JUNTOS?
      </div>
    </Esc>
  );
};

// ───────── Composición
export const Fab001: React.FC<Fab001Props> = ({escenas: e, cues: q}) => {
  const frame = useCurrentFrame();
  const {fps, height} = useVideoConfig();
  const st = useStage();
  const t = frame / fps;
  const P = (i: number, j = i + 1): SP => {
    const c: Q = {};
    for (const k of Object.keys(q)) {
      c[k] = q[k] - e[i];
    }
    return {t: t - e[i], d: e[j] - e[i], c, v: st.v};
  };
  const noche = t < e[10] ? 1 - seg(t, e[7] - 0.1, e[7] + 0.4) : seg(t, e[10], e[10] + 0.4) * (1 - seg(t, e[11] - 0.3, e[11]));
  const visEt = Math.min(seg(t, 0.15, 0.5), 1 - seg(t, e[11] - 0.3, e[11] - 0.05));
  const cierreDesde = Math.round(e[11] * fps);
  const tc = t - e[11];

  return (
    <Fondo focoX={0.5} focoY={st.v ? 0.55 : 0.6} luz={lerp(1, 0.75, noche)}>
      <Noche t={t} op={noche} />
      <S1 {...P(0)} />
      <S2 {...P(1)} />
      <S3 {...P(2)} />
      <S4 {...P(3)} />
      <S5 {...P(4)} />
      <S6 {...P(5)} />
      <S7 {...P(6)} />
      <S8 {...P(7)} />
      <S9 {...P(8)} />
      <S10 {...P(9)} />
      <S11 {...P(10)} />
      <AbsoluteFill>
        <div style={st.v ? {position: 'absolute', left: 0, right: 0, top: height * 0.115, textAlign: 'center', opacity: visEt} : {position: 'absolute', left: st.width * 0.035, top: height * 0.06, opacity: visEt}}>
          <Pildora u={st.u} hueca>
            FÁBULA 01
          </Pildora>
        </div>
      </AbsoluteFill>
      {tc >= 0 ? (
        <AbsoluteFill style={{opacity: seg(tc, 0, 0.15)}}>
          <Cierre fondo={false} desde={cierreDesde} />
          <div style={{position: 'absolute', left: 0, right: 0, top: st.v ? height * 0.66 : height * 0.8, textAlign: 'center', opacity: seg(tc, 3.0, 3.4)}}>
            <Pildora u={st.u * 1.05}>LEY 04 · MAÑANA</Pildora>
          </div>
        </AbsoluteFill>
      ) : null}
    </Fondo>
  );
};
