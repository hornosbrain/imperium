import React from 'react';
import {AbsoluteFill, useCurrentFrame, useVideoConfig} from 'remotion';
import {Cierre} from '../marca/Cierre';
import {Fondo} from '../marca/Fondo';
import {Moneda, Peon, Pila} from '../marca/Peon';
import {miles, Pildora} from '../marca/Rotulos';
import {C, cinzel, clamp, sora} from '../marca/tokens';
import {BRILLO_B, BRILLO_O, Check, Engranaje, T, back, eio, eo, lerp, seg, useStage} from './kit';

// NOVATO VS PRO 01 · Tus primeros 90 días al emprender desde cero — SIN VOZ, pantalla partida
// (H izquierda/derecha, V arriba/abajo). Guion: guiones/006_novato_vs_pro.md.
// Tiempos fijos en videos/006_novato_vs_pro/props.json (los usa el sonido).

export type Nvp001Props = {escenas: number[]; durationInFrames: number};
export const NVP001_DEF: Nvp001Props = {
  escenas: [0, 4.5, 15, 25.5, 36, 46.5, 57, 65, 70],
  durationInFrames: 2241,
};

const GRIS = C.gris;
const W = 620; // cada mitad se dibuja en 620×460
const HH = 460;
const SUELO = 430;
const CN = 0.8; // entra la frase del novato
const CP = 1.8; // entra la del pro
const SN = 8.0; // sello ✗
const SP = 8.5; // sello ✓
type F = React.FC<{t: number}>;

// ───────── Mitades de pantalla
const usePaneles = () => {
  const {width, height} = useVideoConfig();
  if (height > width) {
    const k = 553 / HH;
    const x = (width - W * k) / 2;
    return {k, r: [{x, y: 430}, {x, y: 1007}]};
  }
  const k = 880 / W;
  const y = 300 + (740 - HH * k) / 2;
  return {k, r: [{x: 60, y}, {x: 980, y}]};
};
const Capa: React.FC<{lado: 0 | 1; op?: number; children: React.ReactNode}> = ({lado, op = 1, children}) => {
  const p = usePaneles();
  const r = p.r[lado];
  return <div style={{position: 'absolute', left: r.x, top: r.y, width: W, height: HH, transform: `scale(${p.k})`, transformOrigin: '0 0', opacity: op}}>{children}</div>;
};
const PSvg: React.FC<{children: React.ReactNode}> = ({children}) => (
  <svg width={W} height={HH} viewBox={`0 0 ${W} ${HH}`} style={{position: 'absolute', left: 0, top: 0, overflow: 'visible'}}>
    {children}
  </svg>
);

// Marco fijo de cada mitad: borde, etiqueta NOVATO/PRO y contador de ingresos.
const Marco: React.FC<{lado: 0 | 1; t: number; fin: number; valor: number}> = ({lado, t, fin, valor}) => {
  const col = lado ? C.hueso : GRIS;
  return (
    <Capa lado={lado} op={1 - seg(t, fin - 0.3, fin)}>
      <PSvg>
        <rect x={0} y={0} width={W} height={HH} rx={22} fill="rgba(242,239,230,0.025)" stroke={col} strokeWidth={lado ? 3.5 : 3} opacity={lado ? 0.9 : 0.6} style={lado ? {filter: BRILLO_B} : undefined} />
        <rect x={22} y={20} width={lado ? 96 : 150} height={40} rx={20} fill={lado ? C.hueso : 'none'} stroke={col} strokeWidth={2.5} />
        <T x={lado ? 72 : 99} y={47} size={18} w={700} color={lado ? C.negro : GRIS}>
          {lado ? 'PRO' : 'NOVATO'}
        </T>
        <T x={598} y={38} size={13} anchor="end" color={GRIS}>
          INGRESOS
        </T>
        <g style={lado && valor > 0 ? {filter: BRILLO_O} : undefined}>
          <T x={598} y={76} size={34} w={700} sp={0} anchor="end" color={lado && valor > 0 ? C.oro : GRIS}>
            {`${miles(valor)} €`}
          </T>
        </g>
      </PSvg>
    </Capa>
  );
};

const Leyenda: React.FC<{texto: string; t: number}> = ({texto, t}) =>
  t < 0 ? null : (
    <div style={{position: 'absolute', left: 22, right: 22, top: 94, textAlign: 'center', fontFamily: sora, fontWeight: 600, fontSize: 27, lineHeight: 1.2, color: C.hueso}}>
      {texto.split(' ').map((w, i) => {
        const k = eo(seg(t, i * 0.06, 0.24 + i * 0.06));
        return (
          <span key={i} style={{display: 'inline-block', opacity: k, transform: `translateY(${(1 - k) * 0.3}em)`, marginRight: '0.24em'}}>
            {w}
          </span>
        );
      })}
    </div>
  );

// Contenido de una mitad durante un bloque: frase arriba, dibujo y sello ✗ / ✓.
const Mitad: React.FC<{lado: 0 | 1; t: number; d: number; texto?: string; capT?: number; sello?: number; sinEntrada?: boolean; children?: React.ReactNode}> = ({
  lado,
  t,
  d,
  texto,
  capT = 1,
  sello,
  sinEntrada = false,
  children,
}) => {
  if (t < 0 || t >= d) {
    return null;
  }
  const a = Math.min(sinEntrada ? 1 : seg(t, 0, 0.2), 1 - seg(t, d - 0.16, d));
  const col = lado ? C.hueso : GRIS;
  const ks = sello === undefined ? 0 : back(seg(t, sello, sello + 0.35));
  return (
    <Capa lado={lado} op={a}>
      <PSvg>
        <g style={lado ? {filter: BRILLO_B} : undefined}>{children}</g>
        {ks > 0 ? (
          <g transform={`translate(578 404) scale(${ks})`}>
            <circle r={24} fill={C.negro} stroke={col} strokeWidth={3.5} />
            {lado ? <Check x={0} y={1} s={0.55} k={1} /> : <path d="M -9 -9 L 9 9 M 9 -9 L -9 9" stroke={col} strokeWidth={5} strokeLinecap="round" />}
          </g>
        ) : null}
      </PSvg>
      {texto ? <Leyenda texto={texto} t={t - capT} /> : null}
    </Capa>
  );
};

// ───────── Piezas
const suelo = (col: string) => <line x1={30} y1={SUELO} x2={590} y2={SUELO} stroke={col} strokeWidth={3} strokeDasharray="12 10" opacity={0.5} />;

const Bocadillo: React.FC<{x: number; y: number; texto: string; k: number; col?: string; op?: number}> = ({x, y, texto, k, col = C.hueso, op = 1}) => {
  if (k <= 0 || op <= 0) {
    return null;
  }
  const w = 34 + texto.length * 13.5;
  const h = 44;
  const tx = -w / 2 + 22;
  return (
    <g transform={`translate(${x} ${y}) scale(${0.7 + 0.3 * back(k)})`} opacity={clamp(k * 1.8) * op}>
      <path d={`M ${tx - 8} ${h / 2 - 2} L ${tx - 12} ${h / 2 + 16} L ${tx + 10} ${h / 2 - 2}`} fill={C.negro} stroke={col} strokeWidth={3} strokeLinejoin="round" />
      <rect x={-w / 2} y={-h / 2} width={w} height={h} rx={h / 2} fill={C.negro} stroke={col} strokeWidth={3} />
      <T x={0} y={8} size={20} w={700} sp={0.04} color={col}>
        {texto}
      </T>
    </g>
  );
};

const estrella = (r1: number, r2: number) =>
  Array.from({length: 10}, (_, i) => {
    const a = -Math.PI / 2 + (i * Math.PI) / 5;
    const r = i % 2 ? r2 : r1;
    return `${i ? 'L' : 'M'} ${(Math.cos(a) * r).toFixed(1)} ${(Math.sin(a) * r).toFixed(1)}`;
  }).join(' ') + ' Z';

// El logo de 300 €: anillos, estrella y rayos que giran.
const LogoBonito: React.FC<{x: number; y: number; s: number; t: number; op?: number}> = ({x, y, s, t, op = 1}) => (
  <g transform={`translate(${x} ${y}) scale(${s})`} opacity={op}>
    {Array.from({length: 12}, (_, i) => (
      <line key={i} x1={0} y1={-94} x2={0} y2={-112} stroke={GRIS} strokeWidth={3} strokeLinecap="round" transform={`rotate(${(i / 12) * 360 + t * 20})`} opacity={0.6} />
    ))}
    <circle r={80} fill={C.negro} stroke={GRIS} strokeWidth={5} />
    <circle r={64} fill="none" stroke={GRIS} strokeWidth={2} />
    <path d={estrella(42, 18)} fill={GRIS} />
  </g>
);

const Calendario: React.FC<{x: number; y: number; titulo: string; n: number; col: string}> = ({x, y, titulo, n, col}) => (
  <g transform={`translate(${x} ${y})`}>
    <rect x={-58} y={-62} width={116} height={124} rx={10} fill={C.negro} stroke={col} strokeWidth={3} />
    <rect x={-58} y={-62} width={116} height={32} rx={10} fill={col} />
    <T x={0} y={-40} size={14} w={700} color={C.negro}>
      {titulo}
    </T>
    <T x={0} y={44} size={64} w={700} sp={0} color={col}>
      {`${n}`}
    </T>
  </g>
);

// Etiqueta de precio en oro: (x, y) = centro del cuerpo.
const Etiqueta: React.FC<{x: number; y: number; s?: number; texto: string; rot?: number}> = ({x, y, s = 1, texto, rot = 0}) => (
  <g transform={`translate(${x} ${y}) rotate(${rot}) scale(${s})`}>
    <path d="M -150 -55 L 105 -55 L 160 0 L 105 55 L -150 55 Z" fill={C.negro} stroke={C.oro} strokeWidth={5} strokeLinejoin="round" />
    <circle cx={112} cy={0} r={10} fill="none" stroke={C.oro} strokeWidth={4} />
    <text x={-22} y={15} textAnchor="middle" fontFamily={sora} fontWeight={700} fontSize={42} fill={C.oro}>
      {texto}
    </text>
  </g>
);

// ───────── El túnel (gancho y final): los dos cavan hacia el mismo oro.
const RUTAS = [
  [
    [150, 165],
    [128, 250],
    [250, 292],
    [205, 360],
    [330, 388],
    [400, 398],
  ],
  [
    [150, 165],
    [168, 250],
    [300, 318],
    [462, 386],
  ],
];
const ORO = {x: 505, y: 392};
const largo = (p: number[][]) => p.slice(1).reduce((s, q, i) => s + Math.hypot(q[0] - p[i][0], q[1] - p[i][1]), 0);
const enRuta = (p: number[][], dist: number) => {
  let r = dist;
  for (let i = 1; i < p.length; i++) {
    const a = p[i - 1];
    const b = p[i];
    const l = Math.hypot(b[0] - a[0], b[1] - a[1]);
    if (r <= l) {
      const f = r / l;
      return {x: a[0] + (b[0] - a[0]) * f, y: a[1] + (b[1] - a[1]) * f};
    }
    r -= l;
  }
  const z = p[p.length - 1];
  return {x: z[0], y: z[1]};
};
const Tunel: React.FC<{lado: 0 | 1; k: number; t: number; llega?: number; sinPeon?: boolean}> = ({lado, k, t, llega = 0, sinPeon = false}) => {
  const ruta = RUTAS[lado];
  const L = largo(ruta);
  const col = lado ? C.hueso : GRIS;
  const p = enRuta(ruta, L * k);
  const dd = 'M ' + ruta.map((q) => q.join(' ')).join(' L ');
  const brillo = Math.max(llega, 0.5 + 0.5 * Math.sin(t * 3));
  return (
    <g>
      <path d="M 4 165 H 616 V 438 Q 616 456 598 456 H 22 Q 4 456 4 438 Z" fill="#141416" />
      {Array.from({length: 46}, (_, i) => (
        <circle key={i} cx={20 + ((i * 137.5) % 580)} cy={185 + ((i * 71.3) % 255)} r={i % 3 === 0 ? 3 : 2} fill={GRIS} opacity={0.25} />
      ))}
      <line x1={4} y1={165} x2={616} y2={165} stroke={col} strokeWidth={3} opacity={0.7} />
      <path d={`M 28 165 Q 72 ${155 - 34 * k} 116 165 Z`} fill="#24242a" stroke={GRIS} strokeWidth={2} />
      <path d={dd} fill="none" stroke={col} strokeWidth={58} strokeLinecap="round" strokeLinejoin="round" opacity={0.5} strokeDasharray={L} strokeDashoffset={L * (1 - k)} />
      <path d={dd} fill="none" stroke={C.negro} strokeWidth={50} strokeLinecap="round" strokeLinejoin="round" strokeDasharray={L} strokeDashoffset={L * (1 - k)} />
      <g style={{filter: BRILLO_O}} opacity={0.55 + 0.45 * brillo}>
        <Pila x={ORO.x} y={446} n={2} w={78} />
        <Moneda x={ORO.x} y={ORO.y} r={24} />
        {llega > 0 && llega < 1 ? <circle cx={ORO.x} cy={ORO.y} r={30 + 85 * eo(llega)} fill="none" stroke={C.oro} strokeWidth={5} opacity={0.85 * (1 - llega)} /> : null}
        {llega > 0
          ? [0, 1, 2, 3].map((j) => {
              const q = seg(llega, j * 0.08, 0.6 + j * 0.08);
              return q > 0 && q < 1 ? <Moneda key={j} x={ORO.x + (j - 1.5) * 34 * q} y={ORO.y - 110 * Math.sin(Math.PI * q)} r={11} /> : null;
            })
          : null}
      </g>
      {!sinPeon ? (
        <g>
          <Peon x={p.x} y={p.y + 23} s={0.4} color={col} corona={lado === 1 && llega > 0.4} inclinacion={llega > 0 ? 0 : 8 * Math.sin(t * 10)} brazos={llega > 0.4 ? 'arriba' : 'abajo'} />
          {llega > 0 ? null : <line x1={p.x + 6} y1={p.y - 2} x2={p.x + 6 + 18 * Math.cos(t * 10)} y2={p.y + 14} stroke={col} strokeWidth={3.5} strokeLinecap="round" />}
          {llega > 0
            ? null
            : [0, 1, 2].map((j) => {
                const ph = (t * 2.2 + j / 3) % 1;
                return <circle key={j} cx={p.x - 10 - 30 * ph} cy={p.y - 10 - 30 * Math.sin(Math.PI * ph)} r={3} fill={GRIS} opacity={(1 - ph) * 0.8} />;
              })}
        </g>
      ) : null}
    </g>
  );
};

// ───────── 01 · LA IDEA
const N1: F = ({t}) => {
  const k = seg(t, 0.9, 6.8);
  const libros = Math.floor(lerp(1, 7.99, eo(k)));
  const sem = 1 + Math.min(2, Math.floor(3 * k));
  return (
    <g>
      {suelo(GRIS)}
      <Peon x={140} y={SUELO} s={0.8} color={GRIS} inclinacion={-3 + 2 * Math.sin(t * 1.6)} />
      <g opacity={seg(t, 0.9, 1.3) * (0.75 + 0.25 * Math.sin(t * 3))}>
        <circle cx={188} cy={292} r={6} fill="none" stroke={GRIS} strokeWidth={3} />
        <circle cx={206} cy={268} r={10} fill="none" stroke={GRIS} strokeWidth={3} />
        <ellipse cx={250} cy={226} rx={38} ry={30} fill={C.negro} stroke={GRIS} strokeWidth={3} />
        <T x={250} y={238} size={32} w={700} sp={0} color={GRIS}>
          ?
        </T>
      </g>
      {Array.from({length: libros}, (_, i) => (
        <g key={i} transform={`translate(${360 + (((i * 7) % 3) - 1) * 6} ${SUELO - 22 - i * 22})`}>
          <rect x={-58} y={0} width={116} height={20} rx={3} fill={C.negro} stroke={GRIS} strokeWidth={3} />
          <line x1={-40} y1={10} x2={30} y2={10} stroke={GRIS} strokeWidth={2} opacity={0.6} />
        </g>
      ))}
      <Calendario x={515} y={290} titulo="SEMANA" n={sem} col={GRIS} />
    </g>
  );
};
const P1: F = ({t}) => {
  const n = Math.floor(20 * eo(seg(t, 2.0, 7.2)) + 0.0001);
  return (
    <g>
      {suelo(C.hueso)}
      <line x1={195} y1={322} x2={590} y2={322} stroke={C.hueso} strokeWidth={2} strokeDasharray="8 8" opacity={0.35} />
      <Peon x={95} y={SUELO} s={0.8} brazos="empuja" />
      {Array.from({length: 20}, (_, i) => {
        const x = 220 + (i % 10) * 39;
        const y = i < 10 ? 322 : SUELO;
        const on = i < n;
        return (
          <g key={i}>
            <Peon x={x} y={y} s={0.3} color={on ? C.hueso : GRIS} opacity={on ? 1 : 0.45} />
            {on ? (
              <T x={x} y={y - 50} size={16} w={700} sp={0}>
                !
              </T>
            ) : null}
          </g>
        );
      })}
      <T x={395} y={212} size={40} w={700} sp={0}>
        {`${n} / 20`}
      </T>
      <T x={395} y={242} size={14} color={GRIS}>
        PERSONAS
      </T>
    </g>
  );
};

// ───────── 02 · EL PRODUCTO
const N2: F = ({t}) => {
  const k = seg(t, 0.9, 7.0);
  const g = eo(k);
  return (
    <g>
      {suelo(GRIS)}
      <Peon x={110} y={SUELO} s={0.8} color={GRIS} inclinacion={4 + 3 * Math.sin(t * 8)} />
      {[
        [300, 262, 1],
        [372, 250, 0.75],
        [430, 266, 0.55],
      ].map(([x, y, f], i) => (
        <Engranaje key={i} x={x} y={y} r={lerp(6, 30, g) * f} giro={(i % 2 ? -1 : 1) * t * 70} color={GRIS} />
      ))}
      <rect x={240} y={262} width={240} height={168} fill={C.negro} stroke={GRIS} strokeWidth={4} />
      {Array.from({length: 7}, (_, i) => (
        <line key={i} x1={252} y1={286 + i * 20} x2={468} y2={286 + i * 20} stroke={GRIS} strokeWidth={2} opacity={0.45} />
      ))}
      <rect x={290} y={322} width={140} height={34} rx={6} fill={C.negro} stroke={GRIS} strokeWidth={2.5} />
      <T x={360} y={345} size={14} w={700} color={GRIS}>
        EN SECRETO
      </T>
      <Calendario x={545} y={300} titulo="MES" n={1 + Math.min(1, Math.floor(2 * k))} col={GRIS} />
    </g>
  );
};
const P2: F = ({t}) => {
  const n = [0, 1, 2, 3, 4].filter((i) => t >= 2.6 + i * 0.9).length;
  return (
    <g>
      {suelo(C.hueso)}
      <Peon x={80} y={SUELO} s={0.8} />
      <g opacity={seg(t, 1.9, 2.3)}>
        <rect x={140} y={250} width={150} height={120} rx={10} fill="none" stroke={C.hueso} strokeWidth={3} strokeDasharray="10 8" />
        <line x1={160} y1={282} x2={250} y2={282} stroke={C.hueso} strokeWidth={3} opacity={0.6} />
        <line x1={160} y1={308} x2={230} y2={308} stroke={C.hueso} strokeWidth={3} opacity={0.6} />
        <line x1={160} y1={334} x2={262} y2={334} stroke={C.hueso} strokeWidth={3} opacity={0.6} />
        <T x={215} y={398} size={14} color={GRIS}>
          BOCETO
        </T>
      </g>
      {Array.from({length: 5}, (_, i) => {
        const p = eio(seg(t, 2.0 + i * 0.9, 2.6 + i * 0.9));
        if (p <= 0) {
          return null;
        }
        const x = lerp(590, 455, p);
        const y = lerp(300, 392 - i * 28, p) - 50 * Math.sin(Math.PI * p);
        return (
          <g key={i} transform={`translate(${x} ${y}) rotate(${lerp(-25, i % 2 ? 3 : -3, p)})`} opacity={clamp(p * 4)}>
            <rect x={-62} y={-13} width={124} height={26} rx={5} fill={C.negro} stroke={C.hueso} strokeWidth={3} />
            <line x1={26} y1={-13} x2={26} y2={13} stroke={C.hueso} strokeWidth={2} strokeDasharray="4 4" />
            <T x={-16} y={5} size={12} w={700} sp={0.12}>
              RESERVA
            </T>
          </g>
        );
      })}
      <T x={455} y={208} size={34} w={700} sp={0} op={seg(t, 2.5, 2.8)}>
        {`${n}`}
      </T>
      <T x={455} y={236} size={14} color={GRIS} op={seg(t, 2.5, 2.8)}>
        RESERVAS
      </T>
    </g>
  );
};

// ───────── 03 · LA MARCA
const N3: F = ({t}) => {
  const ap = back(seg(t, 0.9, 1.5));
  const cae = seg(t, 1.7, 2.1);
  return (
    <g>
      {suelo(GRIS)}
      <Peon x={120} y={SUELO} s={0.8} color={GRIS} inclinacion={-4} />
      {ap > 0 ? <LogoBonito x={400} y={282} s={ap} t={t} op={clamp(ap * 2)} /> : null}
      <T x={400} y={lerp(392, 420, eo(cae))} size={30} w={700} sp={0} color={GRIS} op={clamp(cae * 3)}>
        −300 €
      </T>
    </g>
  );
};
const GARABATO =
  'M -90 10 C -84 -30 -66 -30 -66 4 C -66 26 -52 26 -46 0 C -40 -22 -28 -22 -26 2 C -24 24 -10 24 -4 -2 C 2 -40 14 -40 14 -4 C 14 22 30 22 36 -2 C 42 -26 56 -24 56 2 C 56 22 74 20 90 -6';
const P3: F = ({t}) => {
  const k = seg(t, 2.0, 3.4);
  const sub = seg(t, 3.3, 3.7);
  const sigue = eio(seg(t, 4.2, 6.8));
  return (
    <g>
      {suelo(C.hueso)}
      <g transform="translate(230 290) rotate(-4)" opacity={seg(t, 1.8, 2.1)}>
        <rect x={-120} y={-70} width={240} height={140} rx={6} fill={C.negro} stroke={C.hueso} strokeWidth={3} />
        {k > 0 ? <path d={GARABATO} fill="none" stroke={C.hueso} strokeWidth={5} strokeLinecap="round" strokeLinejoin="round" pathLength={1} strokeDasharray={1} strokeDashoffset={1 - k} /> : null}
        {sub > 0 ? <path d="M -80 36 Q 0 46 84 32" fill="none" stroke={C.hueso} strokeWidth={4} strokeLinecap="round" pathLength={1} strokeDasharray={1} strokeDashoffset={1 - sub} /> : null}
      </g>
      <T x={230} y={400} size={18} color={GRIS} op={seg(t, 3.6, 4.0)}>
        COSTE: 0 €
      </T>
      <Peon x={lerp(430, 520, sigue)} y={SUELO} s={0.8} inclinacion={sigue > 0 && sigue < 1 ? 6 : 0} />
      <g opacity={seg(t, 4.0, 4.4)}>
        <path d="M 430 232 L 540 232 M 522 216 L 540 232 L 522 248" stroke={C.hueso} strokeWidth={5} fill="none" strokeLinecap="round" strokeLinejoin="round" />
        <T x={482} y={212} size={16} w={700}>
          SIGUE
        </T>
      </g>
    </g>
  );
};

// ───────── 04 · EL PRECIO
const N4: F = ({t}) => {
  const paso = t < 2.8 ? 0 : t < 4.6 ? 1 : 2;
  const a0 = [0.9, 2.8, 4.6][paso];
  const s = [0.72, 0.6, 0.48][paso] * (1 + 0.12 * Math.sin(Math.PI * seg(t, a0, a0 + 0.3)));
  return (
    <g>
      {suelo(GRIS)}
      <Peon x={110} y={SUELO} s={0.8} color={GRIS} />
      <g style={{filter: BRILLO_O}} opacity={seg(t, 0.9, 1.2)}>
        <Etiqueta x={345} y={290} s={s} texto={`${[29, 19, 9][paso]} €`} rot={-4} />
      </g>
      {[2.8, 4.6].map((a, i) => (
        <path
          key={i}
          d={`M ${525 + i * 40} 250 L ${525 + i * 40} 300 M ${511 + i * 40} 286 L ${525 + i * 40} 300 L ${539 + i * 40} 286`}
          stroke={GRIS}
          strokeWidth={4}
          fill="none"
          strokeLinecap="round"
          strokeLinejoin="round"
          opacity={seg(t, a, a + 0.3) * 0.8}
        />
      ))}
      <T x={345} y={400} size={18} color={GRIS} op={seg(t, 5.8, 6.2)}>
        VENTAS: 0
      </T>
    </g>
  );
};
const P4: F = ({t}) => {
  const i = t < 3.0 ? 0 : t < 4.0 ? 1 : t < 5.0 ? 2 : 3;
  const vuelve = t >= 6.4;
  const a0 = vuelve ? 6.4 : [2.0, 3.0, 4.0, 5.0][i];
  const s = (vuelve ? 0.7 : [0.55, 0.62, 0.7, 0.78][i]) * (1 + 0.12 * Math.sin(Math.PI * seg(t, a0, a0 + 0.3)));
  return (
    <g>
      {suelo(C.hueso)}
      <Peon x={90} y={SUELO} s={0.8} />
      <g style={{filter: BRILLO_O}}>
        <g opacity={seg(t, 2.0, 2.3)}>
          <Etiqueta x={300} y={280} s={s} texto={`${vuelve ? 149 : [49, 99, 149, 199][i]} €`} rot={4} />
        </g>
        <T x={300} y={400} size={22} w={700} sp={0.02} color={C.oro} op={seg(t, 7.0, 7.4)}>
          5 × 149 € = 745 €
        </T>
      </g>
      <Peon x={505} y={SUELO} s={0.5} />
      <Bocadillo x={528} y={322} texto="NO" k={seg(t, 5.3, 5.6)} op={1 - seg(t, 6.3, 6.6)} />
      {vuelve ? <Check x={458} y={226} s={0.6} k={seg(t, 6.5, 6.9)} /> : null}
    </g>
  );
};

// ───────── 05 · EL PRIMER NO
const N5: F = ({t}) => {
  const cae = eio(seg(t, 1.6, 2.6));
  const cartel = back(seg(t, 3.0, 3.6));
  const va = eio(seg(t, 4.4, 6.6));
  return (
    <g>
      {suelo(GRIS)}
      <Peon x={480} y={SUELO} s={0.55} />
      <Bocadillo x={502} y={318} texto="NO" k={seg(t, 1.1, 1.4)} />
      <Peon x={lerp(170, 30, va)} y={SUELO} s={0.8} color={GRIS} inclinacion={lerp(0, 14, cae)} opacity={1 - seg(t, 5.8, 6.6)} />
      <g transform="translate(330 250)">
        <line x1={0} y1={0} x2={0} y2={180} stroke={GRIS} strokeWidth={5} strokeLinecap="round" opacity={seg(t, 2.8, 3.0)} />
        <g transform={`rotate(${lerp(-100, 0, cartel)})`} opacity={seg(t, 2.9, 3.05)}>
          <rect x={-80} y={4} width={160} height={50} rx={6} fill={C.negro} stroke={GRIS} strokeWidth={3} />
          <T x={0} y={36} size={18} w={700} color={GRIS}>
            CERRADO
          </T>
        </g>
      </g>
    </g>
  );
};
const P5: F = ({t}) => (
  <g>
    {suelo(C.hueso)}
    <Peon x={150} y={SUELO} s={0.8} />
    <Peon x={480} y={SUELO} s={0.55} />
    <Bocadillo x={502} y={318} texto="NO" k={seg(t, 2.0, 2.3)} op={1 - seg(t, 4.0, 4.2)} />
    <Bocadillo x={222} y={280} texto="¿POR QUÉ?" k={seg(t, 3.0, 3.3)} op={1 - seg(t, 6.2, 6.4)} />
    <Bocadillo x={502} y={318} texto="NO ME FÍO" k={seg(t, 4.2, 4.5)} op={1 - seg(t, 6.3, 6.5)} />
    <g opacity={seg(t, 5.4, 5.7)} transform={`translate(340 210) scale(${0.85 + 0.15 * back(seg(t, 5.4, 5.8))})`}>
      <rect x={-96} y={-24} width={192} height={48} rx={10} fill={C.hueso} />
      <T x={-10} y={8} size={18} w={700} sp={0.08} color={C.negro}>
        + GARANTÍA
      </T>
      <Check x={70} y={0} s={0.42} color={C.negro} k={seg(t, 5.6, 6.0)} />
    </g>
    <Bocadillo x={502} y={318} texto="SÍ" k={seg(t, 6.6, 6.9)} />
  </g>
);

// ───────── DÍA 90 · EL RESULTADO
const N6: F = ({t}) => (
  <g>
    {suelo(GRIS)}
    <Peon x={110} y={SUELO} s={0.8} color={GRIS} inclinacion={6} />
    <T x={290} y={320} size={96} w={700} sp={0} color={GRIS} op={seg(t, 0.9, 1.4)}>
      0 €
    </T>
    <LogoBonito x={480} y={330} s={0.6} t={t} op={seg(t, 1.2, 1.6)} />
  </g>
);
const P6: F = ({t}) => {
  const v = lerp(0, 745, eo(seg(t, 1.9, 3.6)));
  return (
    <g>
      {suelo(C.hueso)}
      <Peon x={90} y={SUELO} s={0.8} brazos={t > 3.6 ? 'arriba' : 'abajo'} />
      {Array.from({length: 5}, (_, i) => (
        <Peon key={i} x={250 + i * 70} y={SUELO} s={0.45} opacity={seg(t, 2.0 + i * 0.3, 2.3 + i * 0.3)} />
      ))}
      <g style={{filter: BRILLO_O}}>
        <T x={390} y={285} size={84} w={700} sp={0} color={C.oro} op={seg(t, 1.8, 2.1)}>
          {`${miles(v)} €`}
        </T>
      </g>
      <T x={390} y={330} size={18} w={700} op={seg(t, 3.0, 3.4)}>
        5 CLIENTES
      </T>
    </g>
  );
};

const BLOQUES: {n: F; p: F; tn: string; tp: string}[] = [
  {n: N1, p: P1, tn: 'Busca la idea perfecta: 3 semanas leyendo.', tp: 'Pregunta a 20 personas qué les cuesta.'},
  {n: N2, p: P2, tn: 'Lo construye 2 meses en secreto.', tp: 'Lo vende antes de crearlo: 5 reservas.'},
  {n: N3, p: P3, tn: 'Paga 300 € por un logo.', tp: 'Escribe el nombre a mano y sigue.'},
  {n: N4, p: P4, tn: 'Pone el precio más bajo.', tp: 'Sube el precio hasta oír un «no».'},
  {n: N5, p: P5, tn: 'Primer «no»: lo deja.', tp: 'Primer «no»: pregunta por qué.'},
  {n: N6, p: P6, tn: '0 € y un logo bonito.', tp: '5 clientes y 745 €.'},
];
const TITULOS = ['LA IDEA', 'EL PRODUCTO', 'LA MARCA', 'EL PRECIO', 'EL PRIMER «NO»'];

// ───────── Cabecera: gancho, número de bloque o frase final
const Frase: React.FC<{texto: string; t: number; size: number}> = ({texto, t, size}) => {
  const grupos: {txt: string; hi: boolean}[] = [];
  for (const w of texto.split(' ')) {
    const hi = w.startsWith('*');
    const txt = hi ? w.slice(1) : w;
    const ult = grupos[grupos.length - 1];
    if (hi && ult && ult.hi) {
      ult.txt += ' ' + txt;
    } else {
      grupos.push({txt, hi});
    }
  }
  return (
    <div style={{fontFamily: sora, fontWeight: 700, fontSize: size, lineHeight: 1.22, color: C.hueso, textShadow: '0 0 18px rgba(242,239,230,0.22)'}}>
      {grupos.map((g, i) => {
        const k = eo(seg(t, 0.06 + i * 0.085, 0.32 + i * 0.085));
        return (
          <span key={i} style={{display: 'inline-block', opacity: k, transform: `translateY(${(1 - k) * 0.3}em)`, marginRight: '0.26em'}}>
            <span style={g.hi ? {background: C.hueso, color: C.negro, padding: '0 0.16em', borderRadius: '0.14em', textShadow: 'none', boxShadow: `0 0 ${size * 0.35}px rgba(242,239,230,0.35)`} : undefined}>{g.txt}</span>
          </span>
        );
      })}
    </div>
  );
};
const Cabecera: React.FC<{t: number; e: number[]}> = ({t, e}) => {
  const {width, height} = useVideoConfig();
  const v = height > width;
  const u = Math.min(width, height) / 1080;
  if (t >= e[8]) {
    return null;
  }
  let i = 0;
  while (i < 7 && t >= e[i + 1]) {
    i++;
  }
  const tb = t - e[i];
  const d = e[i + 1] - e[i];
  const caja: React.CSSProperties = {
    position: 'absolute',
    left: v ? '5%' : '8%',
    right: v ? '5%' : '8%',
    top: v ? 140 : 36,
    height: 280,
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    justifyContent: 'center',
    textAlign: 'center',
    opacity: Math.min(i === 0 ? 1 : seg(tb, 0, 0.2), 1 - seg(tb, d - 0.2, d)),
  };
  if (i === 0) {
    return (
      <div style={caja}>
        <div style={{fontFamily: sora, fontWeight: 600, fontSize: (v ? 28 : 26) * u, letterSpacing: '0.22em', color: GRIS, marginBottom: 18 * u}}>EMPRENDER DESDE CERO · 90 DÍAS</div>
        <Frase texto="Los dos empiezan igual. *Solo *uno *llega." t={tb + 0.6} size={(v ? 62 : 58) * u} />
      </div>
    );
  }
  if (i === 7) {
    const k = seg(tb, 0.2, 0.8);
    return (
      <div style={caja}>
        <div style={{fontFamily: cinzel, fontWeight: 700, fontSize: (v ? 56 : 66) * u, lineHeight: 1.18, letterSpacing: `${lerp(0.2, 0.06, eo(k))}em`, color: C.hueso, opacity: k, textShadow: '0 0 26px rgba(242,239,230,0.4)'}}>
          EL PRO NO TRABAJA MÁS.
          <br />
          TRABAJA EN ORDEN.
        </div>
      </div>
    );
  }
  const k = back(seg(tb, 0, 0.45));
  const k2 = eo(seg(tb, 0.2, 0.6));
  return (
    <div style={caja}>
      <div style={{fontFamily: cinzel, fontWeight: 700, fontSize: (v ? 124 : 108) * u, lineHeight: 1, color: C.hueso, opacity: clamp(k * 1.5), transform: `scale(${1.25 - 0.25 * k})`, textShadow: '0 0 26px rgba(242,239,230,0.35)'}}>
        {i === 6 ? 'DÍA 90' : `0${i}`}
      </div>
      <div style={{width: lerp(0, (v ? 160 : 180) * u, k2), height: 3 * u, background: C.hueso, opacity: 0.6, margin: `${16 * u}px 0`}} />
      <div style={{fontFamily: sora, fontWeight: 700, fontSize: (v ? 44 : 40) * u, letterSpacing: `${lerp(0.4, 0.2, k2)}em`, color: C.hueso, opacity: k2}}>{i === 6 ? 'EL RESULTADO' : TITULOS[i - 1]}</div>
    </div>
  );
};

// ───────── Composición
export const Nvp001: React.FC<Nvp001Props> = ({escenas: e}) => {
  const frame = useCurrentFrame();
  const {fps, height} = useVideoConfig();
  const st = useStage();
  const t = frame / fps;
  const E = (i: number) => ({t: t - e[i], d: e[i + 1] - e[i]});
  const tc = t - e[8];
  const vPro = 745 * eo(seg(t, e[4] + 7.0, e[4] + 8.0));
  const fin = E(7);
  return (
    <Fondo focoX={0.5} focoY={0.55}>
      {t < e[8] ? (
        <>
          <Marco lado={0} t={t} fin={e[8]} valor={0} />
          <Marco lado={1} t={t} fin={e[8]} valor={vPro} />
        </>
      ) : null}
      <Mitad lado={0} {...E(0)} sinEntrada>
        <Tunel lado={0} t={t} k={lerp(0.18, 0.5, seg(t, 0, e[1]))} />
      </Mitad>
      <Mitad lado={1} {...E(0)} sinEntrada>
        <Tunel lado={1} t={t} k={lerp(0.18, 0.58, seg(t, 0, e[1]))} />
      </Mitad>
      {BLOQUES.map((b, i) => {
        const s = E(i + 1);
        const N = b.n;
        const P = b.p;
        return (
          <React.Fragment key={i}>
            <Mitad lado={0} {...s} texto={b.tn} capT={CN} sello={i < 5 ? SN : undefined}>
              <N t={s.t} />
            </Mitad>
            <Mitad lado={1} {...s} texto={b.tp} capT={CP} sello={i < 5 ? SP : undefined}>
              <P t={s.t} />
            </Mitad>
          </React.Fragment>
        );
      })}
      <Mitad lado={0} {...fin} texto="Lo dejó en el primer «no»." capT={0.9}>
        <Tunel lado={0} t={t} k={1} sinPeon />
        <g opacity={seg(fin.t, 0.5, 0.9)}>
          <path d="M 430 356 L 478 356 M 430 348 L 430 364 M 478 348 L 478 364" stroke={GRIS} strokeWidth={3} strokeLinecap="round" />
          <T x={454} y={336} size={14} w={700} color={GRIS}>
            A UN PALMO
          </T>
        </g>
      </Mitad>
      <Mitad lado={1} {...fin} texto="Siguió cavando." capT={1.4}>
        <Tunel lado={1} t={t} k={lerp(0.58, 1, eio(seg(fin.t, 0.3, 1.8)))} llega={seg(fin.t, 1.8, 2.6)} />
        <g style={{filter: BRILLO_O}}>
          <T x={470} y={300} size={30} w={700} sp={0} color={C.oro} op={seg(fin.t, 2.0, 2.4)}>
            +745 €
          </T>
        </g>
      </Mitad>
      <AbsoluteFill>
        <Cabecera t={t} e={e} />
        <div
          style={
            st.v
              ? {position: 'absolute', left: 0, right: 0, top: height * 0.045, textAlign: 'center', opacity: 1 - seg(t, e[8] - 0.3, e[8] - 0.05)}
              : {position: 'absolute', left: st.width * 0.035, top: height * 0.06, opacity: 1 - seg(t, e[8] - 0.3, e[8] - 0.05)}
          }
        >
          <Pildora u={st.u} hueca>
            NOVATO VS PRO
          </Pildora>
        </div>
      </AbsoluteFill>
      {tc >= 0 ? (
        <AbsoluteFill style={{opacity: seg(tc, 0, 0.15)}}>
          <Cierre fondo={false} desde={Math.round(e[8] * fps)} />
          <div style={{position: 'absolute', left: 0, right: 0, top: st.v ? height * 0.66 : height * 0.8, textAlign: 'center', opacity: seg(tc, 3.0, 3.4)}}>
            <Pildora u={st.u * 1.05}>¿NOVATO O PRO?</Pildora>
          </div>
        </AbsoluteFill>
      ) : null}
    </Fondo>
  );
};
