import React from 'react';
import {AbsoluteFill, useCurrentFrame, useVideoConfig} from 'remotion';
import {Cierre} from '../marca/Cierre';
import {Fondo} from '../marca/Fondo';
import {Moneda, Peon, Pila} from '../marca/Peon';
import {Contador, Pildora} from '../marca/Rotulos';
import {C, cinzel, clamp} from '../marca/tokens';
import {BRILLO_B, BRILLO_O, Esc, Maquina, Pill, Svg, T, back, eio, eo, lerp, seg, useStage} from './kit';

// 008 · LEY 05 · Ahorrar no te hace rico — guion en guiones/008_ahorrar_no_te_hace_rico.md
// Los tiempos salen de videos/008_ahorrar_no_rico/props.json (los escribe build.py a partir de la voz).

export type Ley005Props = {escenas: number[]; cues: Record<string, number>; durationInFrames: number};

export const LEY005_DEF: Ley005Props = {
  escenas: [0.0, 4.471, 13.023, 19.256, 25.889, 33.764, 38.671, 45.843, 55.929, 63.468, 68.156, 72.942, 76.839, 83.879],
  cues: {
    pobre: 1.96, rico: 3.72, mayoria: 4.741, bastante: 8.681, guardar: 9.941, distintas: 12.061, quitarle: 13.713, trabajar: 17.033,
    mas: 18.633, sergio: 20.046, mil: 21.166, trescientos: 23.406, fallar: 24.946, sale: 26.219, viaja: 27.179, capricho: 28.839,
    diez: 29.579, treinta: 31.479, inflacion: 35.794, quitado: 36.534, elena: 39.261, segundo: 42.001, curso: 43.501, ordenador: 44.341,
    web: 45.241, servicio: 46.9, pierde: 48.9, tercero: 50.4, cuatrocientos: 51.4, sergio8: 53.9, entero: 55.2, esperar: 59.119,
    multiplicarse: 62.199, guardan: 65.478, gastan: 67.318, colchon: 69.666, dormir: 71.746, seguridad: 74.512, dormido: 75.932,
    rico13: 79.729, gastarlo: 81.189, fin: 81.879,
  },
  durationInFrames: 2657,
};

const GRIS = C.gris;
const L = {stroke: C.hueso, strokeWidth: 4, strokeLinecap: 'round' as const, strokeLinejoin: 'round' as const, fill: 'none'};
export const suelo = (x1: number, x2: number, y = 640, op = 0.55) => (
  <line x1={x1} y1={y} x2={x2} y2={y} stroke={C.hueso} strokeWidth={3} strokeDasharray="14 12" opacity={op} />
);
export const SOMBRA = 'drop-shadow(0 0 10px rgba(11,11,12,0.9)) ' + BRILLO_B;
export const CORONA = 'M -19 -141 L -19 -162 L -9 -152 L 0 -167 L 9 -152 L 19 -162 L 19 -141 Z';

// ───────── dibujos
// Hucha de cerdito. (x, y) = pies; s = escala (1 ≈ 200 px de ancho).
const Hucha: React.FC<{x: number; y: number; s?: number; color?: string}> = ({x, y, s = 1, color = C.hueso}) => (
  <g transform={`translate(${x} ${y}) scale(${s})`} stroke={color} strokeWidth={4 / s} strokeLinecap="round" strokeLinejoin="round">
    <rect x={-58} y={-30} width={22} height={30} rx={6} fill={C.negro} />
    <rect x={30} y={-30} width={22} height={30} rx={6} fill={C.negro} />
    <path d="M -96 -88 Q -122 -100 -112 -118 Q -104 -128 -96 -112" fill="none" />
    <ellipse cx={0} cy={-88} rx={96} ry={66} fill={C.negro} />
    <rect x={88} y={-108} width={26} height={38} rx={10} fill={C.negro} />
    <circle cx={98} cy={-89} r={2.5} fill={color} />
    <circle cx={106} cy={-89} r={2.5} fill={color} />
    <path d="M 28 -146 L 44 -176 L 62 -138" fill={C.negro} />
    <circle cx={58} cy={-104} r={5} fill={color} stroke="none" />
    <line x1={-26} y1={-150} x2={22} y2={-150} strokeWidth={8 / s} />
  </g>
);
const BOCA_HUCHA = (x: number, y: number, s: number) => ({x: x - 2 * s, y: y - 150 * s});

const CajaFuerte: React.FC<{x: number; y: number; cierra: number}> = ({x, y, cierra}) => (
  <g transform={`translate(${x} ${y})`} {...L}>
    <rect x={-110} y={-200} width={220} height={200} rx={12} fill={C.negro} />
    <rect x={-92} y={-182} width={184} height={164} rx={8} />
    <g transform={`translate(-92 -100) scale(${lerp(-0.15, 1, eo(cierra))} 1)`}>
      <rect x={0} y={-82} width={184} height={164} rx={8} fill={C.negro} />
      <circle cx={110} cy={0} r={30} />
      {[0, 1, 2, 3, 4, 5].map((i) => (
        <line key={i} x1={110 + 30 * Math.cos(i + cierra * 4)} y1={30 * Math.sin(i + cierra * 4)} x2={110 + 40 * Math.cos(i + cierra * 4)} y2={40 * Math.sin(i + cierra * 4)} />
      ))}
    </g>
  </g>
);

// Calendario de un mes / año (cabecera rellena).
export const Hoja: React.FC<{x: number; y: number; arriba: string; abajo: string; s?: number; flip?: number}> = ({x, y, arriba, abajo, s = 1, flip = 0}) => (
  <g transform={`translate(${x} ${y}) scale(${s} ${s * (1 - 0.9 * flip)})`}>
    <rect x={-100} y={-110} width={200} height={220} rx={14} fill={C.negro} stroke={C.hueso} strokeWidth={4} />
    <rect x={-100} y={-110} width={200} height={54} rx={14} fill={C.hueso} />
    <T x={0} y={-74} size={20} w={700} color={C.negro}>
      {arriba}
    </T>
    <T x={0} y={56} size={abajo.length > 3 ? 46 : 96} w={700} sp={0}>
      {abajo}
    </T>
  </g>
);

const Tacha: React.FC<{k: number}> = ({k}) =>
  k <= 0 ? null : (
    <g stroke={C.hueso} strokeWidth={7} strokeLinecap="round">
      <line x1={-62} y1={-62} x2={lerp(-62, 62, clamp(k * 2))} y2={lerp(-62, 62, clamp(k * 2))} />
      {k > 0.5 ? <line x1={62} y1={-62} x2={lerp(62, -62, clamp(k * 2 - 1))} y2={lerp(-62, 62, clamp(k * 2 - 1))} /> : null}
    </g>
  );
const Copa = () => (
  <g {...L}>
    <path d="M -38 -50 L 38 -50 L 0 0 Z" />
    <path d="M 0 0 L 0 42 M -24 44 L 24 44" />
    <circle cx={22} cy={-58} r={9} />
  </g>
);
const Avion = () => (
  <g {...L} transform="rotate(-30)">
    <path d="M -56 0 Q 0 -10 56 0 Q 0 10 -56 0 Z" />
    <path d="M -6 -4 L -24 -44 L -8 -44 L 18 -4 M -6 4 L -24 44 L -8 44 L 18 4 M -48 -2 L -58 -20 L -50 -20 L -38 -2" />
  </g>
);
const Regalo = () => (
  <g {...L}>
    <rect x={-44} y={-20} width={88} height={64} rx={4} />
    <rect x={-50} y={-40} width={100} height={22} rx={4} />
    <path d="M 0 -40 L 0 44 M 0 -40 Q -30 -76 -36 -52 Q -36 -40 0 -40 Q 30 -76 36 -52 Q 36 -40 0 -40" />
  </g>
);
const Birrete = () => (
  <g {...L}>
    <path d="M -62 -14 L 0 -40 L 62 -14 L 0 12 Z" />
    <path d="M -34 0 L -34 30 Q 0 48 34 30 L 34 0" />
    <path d="M 62 -14 L 62 26" />
  </g>
);
const Portatil = () => (
  <g {...L}>
    <rect x={-50} y={-44} width={100} height={66} rx={6} />
    <path d="M -66 30 L 66 30 L 58 40 L -58 40 Z" />
  </g>
);
const Web = () => (
  <g {...L}>
    <circle r={44} />
    <ellipse rx={18} ry={44} />
    <path d="M -44 0 L 44 0 M -38 -22 L 38 -22 M -38 22 L 38 22" />
  </g>
);
export const Zzz: React.FC<{t: number; x: number; y: number; op?: number}> = ({t, x, y, op = 1}) => (
  <g>
    {[0, 1, 2].map((i) => {
      const ph = (t * 0.7 + i * 0.33) % 1;
      return (
        <T key={i} x={x + ph * 30 + i * 6} y={y - ph * 90} anchor="start" size={22 + i * 5} w={700} sp={0} op={Math.sin(Math.PI * ph) * 0.8 * op}>
          z
        </T>
      );
    })}
  </g>
);
const Colchon: React.FC<{x: number; y: number; w: number}> = ({x, y, w}) => (
  <g transform={`translate(${x} ${y})`} {...L}>
    <rect x={-w / 2} y={-70} width={w} height={70} rx={26} fill={C.negro} />
    {Array.from({length: Math.floor(w / 70)}, (_, i) => (
      <circle key={i} cx={-w / 2 + 35 + i * 70} cy={-35} r={3.5} fill={C.hueso} stroke="none" opacity={0.6} />
    ))}
    <rect x={-w / 2 + 14} y={-104} width={110} height={36} rx={16} fill={C.negro} />
  </g>
);

// Moneda que vuela de A a B con arco; p 0..1
export const Vuela: React.FC<{p: number; a: {x: number; y: number}; b: {x: number; y: number}; r?: number; alto?: number}> = ({p, a, b, r = 18, alto = 80}) =>
  p > 0 && p < 1 ? <Moneda x={lerp(a.x, b.x, eio(p))} y={lerp(a.y, b.y, eio(p)) - alto * Math.sin(Math.PI * p)} r={r} giro={p * 360} /> : null;

// ───────── 1 · Gancho: abrazado a la hucha; la bandera RICO se aleja
const S1: React.FC<{t: number; d: number; c: {rico: number}; v: boolean}> = ({t, d, c, v}) => {
  const fx = 780 + 150 * eio(seg(t, c.rico - 0.3, c.rico + 0.8));
  const boca = BOCA_HUCHA(360, 640, 1);
  return (
    <Esc t={t} d={d} sinEntrada>
      <Svg>
        <g style={{filter: BRILLO_B}}>
          {suelo(-200, 1200)}
          <Hucha x={360} y={640} />
          <line x1={fx} y1={640} x2={fx} y2={330} stroke={C.hueso} strokeWidth={4} strokeLinecap="round" />
          <path d={`M ${fx} 334 L ${fx + 110} 364 L ${fx} 394 Z`} fill="none" stroke={C.hueso} strokeWidth={3.5} strokeLinejoin="round" />
          <T x={fx + 50} y={440} size={20} w={700} color={GRIS}>
            RICO
          </T>
          <line x1={520} y1={560} x2={fx - 20} y2={560} stroke={C.hueso} strokeWidth={2.5} strokeDasharray="8 9" opacity={0.5} />
        </g>
        <g style={{filter: BRILLO_O}}>
          {[0, 1, 2, 3].map((i) => (
            <Vuela key={i} p={seg(t, 0.3 + i * 0.95, 1.0 + i * 0.95)} a={{x: 200, y: 360}} b={boca} r={16} alto={60} />
          ))}
          <path d={CORONA} transform={`translate(${fx + 38} 470) scale(0.68)`} fill={C.oro} />
        </g>
        <g style={{filter: SOMBRA}}>
          <Peon x={200} y={640} s={1.15} color={GRIS} brazos="empuja" />
        </g>
      </Svg>
      <Pill x={500} y={v ? 850 : 772} k={seg(t, 0.2, 0.55)} size={26}>
        ¿AHORRAR DINERO?
      </Pill>
    </Esc>
  );
};

// ───────── 2 · Guardar ≠ hacerse rico
const S2: React.FC<{t: number; d: number; c: {bastante: number; guardar: number; distintas: number}}> = ({t, d, c}) => {
  const sep = 50 * eio(seg(t, c.distintas - 0.3, c.distintas + 0.3));
  const ig = seg(t, c.bastante - 0.6, c.bastante - 0.2);
  const tacha = seg(t, c.distintas - 0.2, c.distintas + 0.1);
  const n = 1 + Math.floor(8 * eo(seg(t, c.guardar, d - 0.4)));
  const xs = [300 - sep, 700 + sep];
  return (
    <Esc t={t} d={d}>
      <Svg>
        <g style={{filter: BRILLO_B}}>
          {xs.map((x, i) => (
            <g key={i} opacity={eo(seg(t, 0.05 + i * 0.25, 0.45 + i * 0.25))}>
              <circle cx={x} cy={360} r={160} fill="none" stroke={C.hueso} strokeWidth={4} />
              <T x={x} y={575} size={24} w={700}>
                {i === 0 ? 'GUARDAR' : 'HACERSE RICO'}
              </T>
            </g>
          ))}
          <g opacity={eo(seg(t, 0.15, 0.5))}>
            <Hucha x={xs[0] - 6} y={430} s={0.85} />
          </g>
          <g opacity={ig} transform={`translate(500 360) scale(${0.8 + 0.2 * back(ig)})`}>
            <line x1={-30} y1={-12} x2={30} y2={-12} stroke={C.hueso} strokeWidth={8} strokeLinecap="round" />
            <line x1={-30} y1={12} x2={30} y2={12} stroke={C.hueso} strokeWidth={8} strokeLinecap="round" />
            <line x1={-18} y1={34} x2={lerp(-18, 18, tacha)} y2={lerp(34, -34, tacha)} stroke={C.hueso} strokeWidth={8} strokeLinecap="round" opacity={tacha > 0 ? 1 : 0} />
          </g>
        </g>
        <g style={{filter: BRILLO_O}} opacity={eo(seg(t, 0.4, 0.75))}>
          <Pila x={xs[1]} y={450} n={n} w={120} />
        </g>
      </Svg>
      <Pill x={500} y={690} k={seg(t, c.distintas, c.distintas + 0.3)}>
        DOS COSAS DISTINTAS
      </Pill>
    </Esc>
  );
};

// ───────── 3 · Quitar (caja fuerte) · poner a trabajar (máquina)
const S3: React.FC<{t: number; d: number; c: {quitarle: number; trabajar: number; mas: number}}> = ({t, d, c}) => {
  const MX = 740;
  const MS = 0.55;
  const tolva = {x: MX - 30 * MS, y: 640 - 264 * MS};
  const boca = {x: MX + 198 * MS, y: 640 - 27 * MS};
  const entra1 = seg(t, c.quitarle - 0.2, c.quitarle + 0.5);
  const cierra = seg(t, c.quitarle + 0.6, c.quitarle + 1.1);
  const der = eo(seg(t, c.trabajar - 0.9, c.trabajar - 0.4));
  const entra2 = seg(t, c.trabajar - 0.1, c.trabajar + 0.5);
  const salen = [0, 1].map((i) => seg(t, c.mas - 0.2 + i * 0.3, c.mas + 0.3 + i * 0.3));
  return (
    <Esc t={t} d={d}>
      <Svg>
        <g style={{filter: BRILLO_B}}>
          <line x1={500} y1={130} x2={500} y2={650} stroke={C.hueso} strokeWidth={2.5} strokeDasharray="10 12" opacity={0.45} />
          {suelo(40, 460)}
          {suelo(540, 980, 640, 0.55 * der)}
          <CajaFuerte x={250} y={640} cierra={cierra} />
          <T x={250} y={700} size={21} w={700} op={seg(t, c.quitarle - 0.2, c.quitarle + 0.2)}>
            QUITAR
          </T>
          <g opacity={der}>
            <Maquina x={MX} y={640} s={MS} giro={t * 160} />
            <T x={MX} y={700} size={21} w={700} op={seg(t, c.trabajar - 0.2, c.trabajar + 0.2)}>
              PONER A TRABAJAR
            </T>
          </g>
        </g>
        <g style={{filter: BRILLO_O}}>
          {cierra < 0.6 ? <Vuela p={entra1 >= 1 ? 0.999 : entra1} a={{x: 120, y: 200}} b={{x: 250, y: 545}} r={26} /> : null}
          <Vuela p={entra2} a={{x: 600, y: 200}} b={tolva} r={20} />
          {salen.map((p, i) => (
            <Vuela key={i} p={p} a={boca} b={{x: 905, y: 620 - i * 6}} r={18} alto={40} />
          ))}
          {salen[1] >= 1 ? <Pila x={905} y={640} n={2} w={60} /> : null}
        </g>
      </Svg>
    </Esc>
  );
};

// ───────── 4 · Sergio guarda 300 € cada mes
const MESES = ['ENE', 'FEB', 'MAR', 'ABR', 'MAY', 'JUN', 'JUL', 'AGO', 'SEP', 'OCT', 'NOV', 'DIC'];
const S4: React.FC<{t: number; d: number; c: {sergio: number; mil: number; trescientos: number}}> = ({t, d, c}) => {
  const a = c.trescientos - 0.4;
  const mes = (i: number) => a + (i * (d - 0.5 - a)) / 12;
  const n = MESES.filter((_, i) => t >= mes(i)).length;
  const boca = BOCA_HUCHA(330, 640, 1);
  return (
    <Esc t={t} d={d}>
      <Svg>
        <g style={{filter: BRILLO_B}}>
          {suelo(20, 980)}
          <Peon x={170} y={640} s={1.05} color={GRIS} />
          <Hucha x={330} y={640} />
          <g opacity={eo(seg(t, c.sergio + 0.1, c.sergio + 0.5))}>
            <Hoja x={720} y={330} arriba="AÑO 1" abajo={MESES[Math.max(0, n - 1)]} />
          </g>
          <T x={720} y={520} size={21} w={700} color={GRIS} op={seg(t, c.mil - 0.1, c.mil + 0.2)}>
            GANA 1.800 €/MES
          </T>
        </g>
        <g style={{filter: BRILLO_O}}>
          {MESES.map((_, i) => (
            <Vuela key={i} p={seg(t, mes(i), mes(i) + 0.4)} a={{x: 640, y: 420}} b={boca} r={16} alto={70} />
          ))}
          <T x={720} y={570} size={30} w={700} color={C.oro} sp={0.04} op={seg(t, c.trescientos - 0.1, c.trescientos + 0.2)}>
            GUARDA 300 €
          </T>
        </g>
      </Svg>
      <Pill x={170} y={410} k={seg(t, c.sergio - 0.1, c.sergio + 0.25)} hueca>
        SERGIO
      </Pill>
    </Esc>
  );
};

// ───────── 5 · Sin salir, sin viajar, sin caprichos… año 10
const S5: React.FC<{t: number; d: number; c: {sale: number; viaja: number; capricho: number; diez: number; treinta: number}}> = ({t, d, c}) => {
  const ic = [
    {x: 300, at: c.sale, el: <Copa />},
    {x: 500, at: c.viaja, el: <Avion />},
    {x: 700, at: c.capricho, el: <Regalo />},
  ];
  const fuera = seg(t, c.diez - 0.4, c.diez);
  const crece = eio(seg(t, c.diez, c.treinta + 0.3));
  const ano = 1 + Math.floor(9 * seg(t, c.diez - 0.1, c.diez + 0.9));
  return (
    <Esc t={t} d={d}>
      <Svg>
        <g style={{filter: BRILLO_B}}>
          {suelo(20, 980)}
          <g opacity={1 - fuera}>
            {ic.map((x, i) => (
              <g key={i} transform={`translate(${x.x} 300)`} opacity={eo(seg(t, 0.1 + i * 0.12, 0.4 + i * 0.12))}>
                <g opacity={1 - 0.55 * seg(t, x.at, x.at + 0.3)}>{x.el}</g>
                <Tacha k={seg(t, x.at - 0.05, x.at + 0.35)} />
              </g>
            ))}
          </g>
          <g opacity={fuera}>
            <Hoja x={760} y={330} arriba="AÑO" abajo={`${ano}`} s={0.9} />
          </g>
          <Peon x={150} y={640} s={1.0} color={GRIS} />
          <Hucha x={lerp(330, 420, crece)} y={640} s={lerp(0.85, 1.45, crece)} />
        </g>
      </Svg>
    </Esc>
  );
};

// ───────── 6 · La inflación se lo come
const S6: React.FC<{t: number; d: number; c: {inflacion: number; quitado: number}}> = ({t, d, c}) => {
  const k = eio(seg(t, c.inflacion - 0.3, d - 0.2));
  return (
    <Esc t={t} d={d}>
      <Svg>
        <g style={{filter: BRILLO_B}}>
          {suelo(20, 980)}
          <Peon x={260} y={640} s={1.0} color={GRIS} />
          {[0, 1, 2, 3].map((i) => {
            const ph = (t * 0.8 + i * 0.25) % 1;
            return k > 0 ? <path key={i} d="M 0 -12 Q 7 0 0 6 Q -7 0 0 -12 Z" transform={`translate(${560 + i * 30} ${520 + ph * 110}) scale(1.3)`} fill={C.oro} opacity={Math.sin(Math.PI * ph) * 0.7} /> : null;
          })}
        </g>
        <g style={{filter: BRILLO_O}}>
          <g transform={`translate(600 640) scale(${lerp(1, 0.82, k)} ${lerp(1, 0.55, k)}) translate(-600 -640)`}>
            <Pila x={600} y={640} n={12} w={150} />
          </g>
          <T x={600} y={300} size={44} w={700} color={C.oro} sp={0.02}>
            36.000 €
          </T>
        </g>
      </Svg>
      <Pill x={600} y={200} k={seg(t, c.inflacion - 0.1, c.inflacion + 0.25)}>
        INFLACIÓN
      </Pill>
    </Esc>
  );
};

// ───────── 7 · Elena se lo gasta: curso, ordenador, web
const S7: React.FC<{t: number; d: number; c: {elena: number; segundo: number; curso: number; ordenador: number; web: number}}> = ({t, d, c}) => {
  const cajas = [
    {x: 460, l: 'CURSO', at: c.curso, el: <Birrete />},
    {x: 660, l: 'ORDENADOR', at: c.ordenador, el: <Portatil />},
    {x: 860, l: 'WEB', at: c.web, el: <Web />},
  ];
  return (
    <Esc t={t} d={d}>
      <Svg>
        <g style={{filter: BRILLO_B}}>
          {suelo(20, 980)}
          {cajas.map((b, i) => {
            const on = seg(t, b.at - 0.05, b.at + 0.3);
            return (
              <g key={i} transform={`translate(${b.x} 330)`} opacity={eo(seg(t, c.segundo - 0.2 + i * 0.1, c.segundo + 0.2 + i * 0.1))}>
                <rect x={-80} y={-80} width={160} height={160} rx={16} fill={C.negro} stroke={on > 0.5 ? C.hueso : GRIS} strokeWidth={3.5} strokeDasharray={on > 0.5 ? undefined : '12 10'} />
                <g opacity={0.35 + 0.65 * on} transform={`scale(${0.9 + 0.1 * back(on)})`}>
                  {b.el}
                </g>
                <T x={0} y={120} size={19} w={700} color={on > 0.5 ? C.hueso : GRIS}>
                  {b.l}
                </T>
              </g>
            );
          })}
          <T x={180} y={200} size={22} w={700} color={GRIS} op={seg(t, c.segundo - 0.1, c.segundo + 0.2)}>
            AÑO 2
          </T>
        </g>
        <g style={{filter: BRILLO_O}}>
          {cajas.map((b, i) => (
            <Vuela key={i} p={seg(t, b.at - 0.45, b.at)} a={{x: 200, y: 430}} b={{x: b.x, y: 330}} r={18} alto={90} />
          ))}
        </g>
        <g style={{filter: SOMBRA}}>
          <Peon x={180} y={640} s={1.1} brazos={t > c.curso - 0.5 && t < c.web ? 'arriba' : 'abajo'} />
        </g>
      </Svg>
      <Pill x={180} y={390} k={seg(t, c.elena - 0.1, c.elena + 0.25)}>
        ELENA
      </Pill>
    </Esc>
  );
};

// ───────── 8 · Año 1 pierde, año 3 cobra 400 €/mes · 3.600 vs 4.800 al año
const S8: React.FC<{t: number; d: number; c: {servicio: number; pierde: number; tercero: number; cuatrocientos: number; sergio8: number; entero: number}}> = ({t, d, c}) => {
  const OX = 80;
  const X1 = 560;
  const Y0 = 430;
  const k = seg(t, c.servicio, c.cuatrocientos + 0.4);
  // año 1 por debajo de cero (pierde), luego sube
  const py = (u: number) => Y0 + (u < 0.33 ? 70 * Math.sin((Math.PI * u) / 0.33) : -200 * Math.pow((u - 0.33) / 0.67, 1.6));
  const linea: string[] = [];
  for (let u = 0; u <= k; u += 0.01) {
    linea.push(`${(OX + (X1 - OX) * u).toFixed(1)},${py(u).toFixed(1)}`);
  }
  const fin = {x: OX + (X1 - OX) * k, y: py(k)};
  const barras = seg(t, c.sergio8 - 0.5, c.sergio8);
  const hS = 3600 / 4800 * 300 * eo(seg(t, c.sergio8 - 0.2, c.sergio8 + 0.4));
  const hE = 300 * eo(seg(t, c.entero - 0.4, c.entero + 0.2));
  return (
    <Esc t={t} d={d}>
      <Svg>
        <g style={{filter: BRILLO_B}}>
          <line x1={OX} y1={Y0} x2={X1 + 20} y2={Y0} stroke={C.hueso} strokeWidth={3} strokeLinecap="round" />
          <line x1={OX} y1={560} x2={OX} y2={150} stroke={C.hueso} strokeWidth={3} strokeLinecap="round" />
          <T x={OX - 12} y={Y0 + 7} anchor="end" size={18} color={GRIS} sp={0}>
            0
          </T>
          {['AÑO 1', 'AÑO 2', 'AÑO 3'].map((a, i) => (
            <T key={i} x={OX + (X1 - OX) * (i * 0.33 + 0.165)} y={600} size={16} color={GRIS} op={seg(t, 0.2 + i * 0.15, 0.5 + i * 0.15)}>
              {a}
            </T>
          ))}
          <T x={OX + (X1 - OX) * 0.165} y={Y0 + 120} size={18} w={700} color={GRIS} op={seg(t, c.pierde - 0.2, c.pierde + 0.2)}>
            PIERDE
          </T>
          {linea.length > 1 ? <polyline points={linea.join(' ')} fill="none" stroke={C.hueso} strokeWidth={4.5} strokeLinejoin="round" strokeLinecap="round" /> : null}
          <g opacity={barras}>
            <line x1={660} y1={600} x2={960} y2={600} stroke={C.hueso} strokeWidth={3} strokeLinecap="round" />
            <rect x={690} y={600 - hS} width={100} height={hS} rx={6} fill={GRIS} />
            <T x={740} y={640} size={17} w={700} color={GRIS}>
              SERGIO
            </T>
            <T x={740} y={590 - hS} size={20} w={700} color={GRIS} sp={0.02} op={seg(t, c.sergio8 + 0.2, c.sergio8 + 0.5)}>
              3.600 €
            </T>
            <T x={880} y={640} size={17} w={700}>
              ELENA
            </T>
            <T x={810} y={170} size={16} color={GRIS} op={seg(t, c.sergio8, c.sergio8 + 0.3)}>
              EN UN AÑO
            </T>
          </g>
        </g>
        <g style={{filter: BRILLO_O}}>
          {k > 0.33 ? <circle cx={fin.x} cy={fin.y} r={9} fill={C.oro} /> : null}
          <T x={X1 - 20} y={py(1) - 30} size={30} w={700} color={C.oro} sp={0.02} op={seg(t, c.cuatrocientos - 0.1, c.cuatrocientos + 0.3)}>
            400 €/MES
          </T>
          <g opacity={barras}>
            <rect x={830} y={600 - hE} width={100} height={hE} rx={6} fill={C.oro} />
            <T x={880} y={590 - hE} size={20} w={700} color={C.oro} sp={0.02} op={seg(t, c.entero, c.entero + 0.3)}>
              4.800 €
            </T>
          </g>
        </g>
      </Svg>
      <Pill x={300} y={140} k={seg(t, c.servicio - 0.2, c.servicio + 0.15)} hueca size={20}>
        SU SERVICIO
      </Pill>
    </Esc>
  );
};

// ───────── 9 · Espera · se multiplica
const S9: React.FC<{t: number; d: number; c: {esperar: number; multiplicarse: number}}> = ({t, d, c}) => {
  const MX = 720;
  const MS = 0.55;
  const boca = {x: MX + 198 * MS, y: 640 - 27 * MS};
  const der = eo(seg(t, c.esperar + 0.4, c.esperar + 0.9));
  const salidas = Array.from({length: 14}, (_, i) => c.esperar + 1.0 + i * 0.32);
  const enPila = salidas.filter((s) => t >= s + 0.42).length;
  return (
    <Esc t={t} d={d}>
      <Svg>
        <g style={{filter: BRILLO_B}}>
          <line x1={500} y1={130} x2={500} y2={650} stroke={C.hueso} strokeWidth={2.5} strokeDasharray="10 12" opacity={0.45} />
          {suelo(40, 460)}
          {suelo(540, 980, 640, 0.55 * der)}
          <Hucha x={250} y={640} s={1.1} color={GRIS} />
          <Zzz t={t} x={340} y={460} op={seg(t, c.esperar - 0.3, c.esperar)} />
          <T x={250} y={700} size={21} w={700} color={GRIS} op={seg(t, c.esperar - 0.2, c.esperar + 0.2)}>
            ESPERA
          </T>
          <g opacity={der}>
            <Maquina x={MX} y={640} s={MS} giro={t * 200} />
            <T x={MX} y={700} size={21} w={700} op={seg(t, c.multiplicarse - 0.3, c.multiplicarse + 0.1)}>
              SE MULTIPLICA
            </T>
          </g>
        </g>
        <g style={{filter: BRILLO_O}} opacity={der}>
          {salidas.map((s, i) => (
            <Vuela key={i} p={seg(t, s, s + 0.42)} a={boca} b={{x: 915, y: 632 - Math.min(enPila, 12) * 12}} r={16} alto={40} />
          ))}
          {enPila > 0 ? <Pila x={915} y={640} n={Math.min(enPila, 12)} w={60} /> : null}
        </g>
      </Svg>
    </Esc>
  );
};

// ───────── 10 · No guardan más. Gastan mejor.
const S10: React.FC<{t: number; d: number; c: {guardan: number; gastan: number}}> = ({t, d, c}) => {
  const a = seg(t, c.guardan - 0.4, c.guardan + 0.2);
  const b = seg(t, c.gastan - 0.3, c.gastan + 0.3);
  const linea = (txt: string, k: number, top: number, col: string) => (
    <div
      style={{
        position: 'absolute',
        left: -100,
        width: 1200,
        top,
        textAlign: 'center',
        fontFamily: cinzel,
        fontWeight: 700,
        fontSize: 76,
        whiteSpace: 'nowrap',
        letterSpacing: `${lerp(0.2, 0.08, eo(k))}em`,
        color: col,
        opacity: k,
        textShadow: '0 0 22px rgba(242,239,230,0.3)',
      }}
    >
      {txt}
    </div>
  );
  return (
    <Esc t={t} d={d}>
      <Pill x={500} y={200} k={seg(t, 0.1, 0.4)} hueca>
        LOS RICOS
      </Pill>
      {linea('NO GUARDAN MÁS.', a, 270, GRIS)}
      {linea('GASTAN MEJOR.', b, 400, C.hueso)}
    </Esc>
  );
};

// ───────── 11-12 · El colchón y el dinero dormido (una sola escena para dos líneas)
const S11: React.FC<{t: number; d: number; l12: number; c: {colchon: number; dormir: number; seguridad: number; dormido: number}}> = ({t, d, l12, c}) => {
  const n = 1 + Math.floor(5 * eo(seg(t, c.colchon, c.colchon + 1.0)));
  const extra = Math.floor(11 * eo(seg(t, l12 + 0.2, c.dormido + 0.2)));
  return (
    <Esc t={t} d={d}>
      <Svg>
        <g style={{filter: BRILLO_B}}>
          {suelo(20, 980)}
          <Colchon x={380} y={640} w={460} />
          <g style={{filter: SOMBRA}}>
            <Peon x={300} y={556} s={0.75} inclinacion={-90} />
          </g>
          <Zzz t={t} x={250} y={440} op={seg(t, c.dormir - 0.3, c.dormir)} />
          <Zzz t={t + 0.4} x={830} y={300} op={seg(t, c.dormido - 0.4, c.dormido)} />
        </g>
        <g style={{filter: BRILLO_O}}>
          {Array.from({length: n}, (_, i) => (
            <Moneda key={i} x={430 + i * 30} y={548 - (i % 2) * 6} r={16} />
          ))}
          {extra > 0 ? <Pila x={800} y={640} n={extra} w={110} /> : null}
        </g>
      </Svg>
      <Pill x={380} y={300} k={seg(t, c.colchon - 0.1, c.colchon + 0.25) * (1 - seg(t, l12 - 0.2, l12))} hueca>
        EL COLCHÓN
      </Pill>
      <Pill x={800} y={180} k={seg(t, c.dormido - 0.1, c.dormido + 0.25)}>
        DINERO DORMIDO
      </Pill>
      <Pill x={800} y={180} k={seg(t, c.seguridad - 0.2, c.seguridad + 0.1) * (1 - seg(t, c.dormido - 0.3, c.dormido - 0.1))} hueca>
        NO ES SEGURIDAD
      </Pill>
    </Esc>
  );
};

// ───────── 13 · Final: Elena con corona junto a su máquina
const SFinal: React.FC<{t: number; d: number; c: {rico: number; gastarlo: number}; v: boolean}> = ({t, d, c, v}) => {
  const MX = 640;
  const MS = 0.8;
  const boca = {x: MX + 198 * MS, y: 640 - 27 * MS};
  const on = eo(seg(t, 0.1, 0.5));
  const salidas = Array.from({length: 18}, (_, i) => 0.6 + i * 0.34);
  const enPila = salidas.filter((s) => t >= s + 0.42).length;
  const cor = seg(t, c.gastarlo - 0.35, c.gastarlo + 0.1);
  const dest = seg(t, c.gastarlo + 0.05, c.gastarlo + 0.75);
  const tes = seg(t, c.gastarlo - 0.05, c.gastarlo + 0.55);
  const PX = 290;
  const S = 1.3;
  return (
    <Esc t={t} d={d}>
      <Svg>
        <g style={{filter: BRILLO_B}}>
          {suelo(20, 1000)}
          <g opacity={on}>
            <Maquina x={MX} y={640} s={MS} giro={t * 200} />
          </g>
        </g>
        <g style={{filter: BRILLO_O}}>
          {salidas.map((s, i) => (
            <Vuela key={i} p={seg(t, s, s + 0.42)} a={boca} b={{x: 905, y: 632 - Math.min(enPila, 14) * 13}} r={18} alto={50} />
          ))}
          {enPila > 0 ? <Pila x={905} y={640} n={Math.min(enPila, 14)} w={66} /> : null}
        </g>
        <g style={{filter: SOMBRA}}>
          <Peon x={PX} y={640} s={S} brazos={cor >= 1 ? 'arriba' : 'abajo'} />
        </g>
        <g style={{filter: BRILLO_O}}>
          <path d={CORONA} transform={`translate(${PX} ${640 - (1 - back(cor)) * 260}) scale(${S})`} fill={C.oro} opacity={clamp(cor * 3)} />
          {dest > 0 && dest < 1 ? <circle cx={PX} cy={640 - 150 * S} r={30 + 190 * eo(dest)} fill="none" stroke={C.oro} strokeWidth={5} opacity={0.8 * (1 - dest)} /> : null}
        </g>
      </Svg>
      <Pill x={500} y={v ? 850 : 772} k={seg(t, 0.25, 0.6) * (1 - seg(t, c.gastarlo - 0.3, c.gastarlo - 0.05))} hueca size={22}>
        {t < c.rico - 0.2 ? 'AHORRAR TE PROTEGE' : 'SABER EN QUÉ GASTARLO'}
      </Pill>
      <div
        style={{
          position: 'absolute',
          left: -200,
          width: 1400,
          top: v ? 790 : 728,
          textAlign: 'center',
          fontFamily: cinzel,
          fontWeight: 700,
          fontSize: v ? 62 : 48,
          letterSpacing: `${lerp(0.2, 0.08, eo(tes))}em`,
          color: C.hueso,
          opacity: tes,
          textShadow: '0 0 22px rgba(242,239,230,0.38)',
        }}
      >
        GASTA PARA CONSTRUIR.
      </div>
    </Esc>
  );
};

// ───────── Composición
export const Ley005: React.FC<Ley005Props> = ({escenas: e, cues: q}) => {
  const frame = useCurrentFrame();
  const {fps, height} = useVideoConfig();
  const st = useStage();
  const t = frame / fps;
  const E = (i: number, j = i + 1) => ({t: t - e[i], d: e[j] - e[i]});
  const r = (name: string, i: number) => q[name] - e[i];

  // contador de ahorros: sube despacio en el gancho; Sergio suma 300 € al mes y llega a 36.000 € en el año 10
  let val = 0;
  let titulo = 'SUS AHORROS';
  if (t < e[1]) {
    val = 300 * [0, 1, 2, 3].filter((i) => t >= 1.0 + i * 0.95).length; // las 4 monedas del gancho
  } else if (t < e[4]) {
    titulo = 'SERGIO · AHORRADO';
    const a = q.trescientos - 0.4;
    const d = e[4] - e[3];
    val = 300 * Array.from({length: 12}, (_, i) => a + (i * (d - 0.5 - (a - e[3]))) / 12 + 0.4).filter((x) => t >= x).length;
  } else {
    titulo = 'SERGIO · AHORRADO';
    val = lerp(3600, 36000, eio(seg(t, q.diez, q.treinta + 0.3)));
  }
  const tramos: [number, number][] = [
    [-1, e[1] - 0.12],
    [e[3] + 0.15, e[5] - 0.12],
  ];
  const visContador = Math.max(...tramos.map(([a, b]) => Math.min(a < 0 ? 1 : seg(t, a, a + 0.25), 1 - seg(t, b - 0.2, b))));
  const visLey = Math.min(seg(t, 0.15, 0.5), 1 - seg(t, e[13] - 0.3, e[13] - 0.05));
  const cierreDesde = Math.round(e[13] * fps);
  const tc = t - e[13];

  return (
    <Fondo focoX={0.5} focoY={st.v ? 0.55 : 0.6}>
      <S1 {...E(0)} c={{rico: r('rico', 0)}} v={st.v} />
      <S2 {...E(1)} c={{bastante: r('bastante', 1), guardar: r('guardar', 1), distintas: r('distintas', 1)}} />
      <S3 {...E(2)} c={{quitarle: r('quitarle', 2), trabajar: r('trabajar', 2), mas: r('mas', 2)}} />
      <S4 {...E(3)} c={{sergio: r('sergio', 3), mil: r('mil', 3), trescientos: r('trescientos', 3)}} />
      <S5 {...E(4)} c={{sale: r('sale', 4), viaja: r('viaja', 4), capricho: r('capricho', 4), diez: r('diez', 4), treinta: r('treinta', 4)}} />
      <S6 {...E(5)} c={{inflacion: r('inflacion', 5), quitado: r('quitado', 5)}} />
      <S7 {...E(6)} c={{elena: r('elena', 6), segundo: r('segundo', 6), curso: r('curso', 6), ordenador: r('ordenador', 6), web: r('web', 6)}} />
      <S8 {...E(7)} c={{servicio: r('servicio', 7), pierde: r('pierde', 7), tercero: r('tercero', 7), cuatrocientos: r('cuatrocientos', 7), sergio8: r('sergio8', 7), entero: r('entero', 7)}} />
      <S9 {...E(8)} c={{esperar: r('esperar', 8), multiplicarse: r('multiplicarse', 8)}} />
      <S10 {...E(9)} c={{guardan: r('guardan', 9), gastan: r('gastan', 9)}} />
      <S11 {...E(10, 12)} l12={e[11] - e[10]} c={{colchon: r('colchon', 10), dormir: r('dormir', 10), seguridad: r('seguridad', 10), dormido: r('dormido', 10)}} />
      <SFinal {...E(12, 13)} c={{rico: r('rico13', 12), gastarlo: r('gastarlo', 12)}} v={st.v} />
      <AbsoluteFill>
        <Contador
          titulo={titulo}
          valor={val}
          u={st.u * (st.v ? 1 : 0.8)}
          style={{position: 'absolute', left: 0, right: 0, top: st.v ? height * 0.165 : height * 0.04, opacity: visContador}}
        />
        <div style={st.v ? {position: 'absolute', left: 0, right: 0, top: height * 0.115, textAlign: 'center', opacity: visLey} : {position: 'absolute', left: st.width * 0.035, top: height * 0.06, opacity: visLey}}>
          <Pildora u={st.u} hueca>
            LEY 05
          </Pildora>
        </div>
      </AbsoluteFill>
      {tc >= 0 ? (
        <AbsoluteFill style={{opacity: seg(tc, 0, 0.15)}}>
          <Cierre fondo={false} desde={cierreDesde} />
          <div style={{position: 'absolute', left: 0, right: 0, top: st.v ? height * 0.66 : height * 0.8, textAlign: 'center', opacity: seg(tc, 3.0, 3.4)}}>
            <Pildora u={st.u * 1.05}>LEY 06 · MAÑANA</Pildora>
          </div>
        </AbsoluteFill>
      ) : null}
    </Fondo>
  );
};
