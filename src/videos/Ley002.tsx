import React from 'react';
import {AbsoluteFill, useCurrentFrame, useVideoConfig} from 'remotion';
import {Cierre} from '../marca/Cierre';
import {Fondo} from '../marca/Fondo';
import {Moneda, Peon, Pila} from '../marca/Peon';
import {Contador, Pildora} from '../marca/Rotulos';
import {C, cinzel, clamp} from '../marca/tokens';
import {BRILLO_B, BRILLO_O, Check, Engranaje, Esc, Maquina, Pill, Svg, T, back, eio, eo, lerp, seg, useStage} from './kit';

// LEY 02 · Ganar dinero no es hacerse rico — guion en guiones/002_ganar_no_es_hacerse_rico.md
// Los tiempos salen de videos/002_ganar_no_es_rico/props.json (los escribe build.py a partir de la voz).

export type Ley002Props = {escenas: number[]; cues: Record<string, number>; durationInFrames: number};

export const LEY002_DEF: Ley002Props = {
  escenas: [0.0, 4.726, 11.535, 18.801, 22.331, 26.81, 31.852, 39.266, 47.635, 57.228, 63.154, 67.276, 73.801],
  cues: {
    lejos: 2.813, rico: 4.228, mismo: 7.929, noson: 8.806, dos: 10.084, cobrar: 12.625, hacerse: 14.435, pagando: 16.518,
    dos3: 20.223, vez: 21.919, marcos: 23.115, semana: 26.208, encargo: 27.148, horas: 28.555, hoy: 31.371, nunca: 32.34,
    audiencia: 34.81, producto: 35.92, algo: 36.922, diez: 39.416, tres: 42.3, trabajado: 43.769, lunes: 45.646, cero: 47.18,
    unavez: 50.884, nada: 53.17, hasta: 55.215, siempre: 56.574, hoy9: 60.309, crecer: 62.525, facturas: 64.806,
    cobrar10: 66.44, robe: 69.311, vida: 71.532, fin: 71.801,
  },
  durationInFrames: 2355,
};

const GRIS = C.gris;
const suelo = (x1: number, x2: number, y = 640, op = 0.55) => (
  <line x1={x1} y1={y} x2={x2} y2={y} stroke={C.hueso} strokeWidth={3} strokeDasharray="14 12" opacity={op} />
);
const SOMBRA = 'drop-shadow(0 0 10px rgba(11,11,12,0.9)) ' + BRILLO_B;
const CORONA = 'M -19 -141 L -19 -162 L -9 -152 L 0 -167 L 9 -152 L 19 -162 L 19 -141 Z';
const bote = (t: number, vel = 11, h = 9) => -h * Math.abs(Math.sin(t * vel));

// Rayas de velocidad detrás de alguien que corre (x, y = espalda).
const Rayas: React.FC<{t: number; x: number; y: number; op?: number}> = ({t, x, y, op = 1}) => (
  <g>
    {[0, 1, 2].map((i) => {
      const ph = (t * 1.6 + i * 0.37) % 1;
      return (
        <line key={i} x1={x - 40 - ph * 50} y1={y + i * 34} x2={x - 100 - ph * 50} y2={y + i * 34} stroke={C.hueso} strokeWidth={3} strokeLinecap="round" opacity={op * 0.4 * Math.sin(Math.PI * ph)} />
      );
    })}
  </g>
);

// ───────── 1 · Gancho: corre detrás de una moneda colgada de un palo y la meta se aleja
const S1: React.FC<{t: number; d: number; c: {lejos: number}; v: boolean}> = ({t, d, c, v}) => {
  const fx = 820 + 130 * eio(seg(t, c.lejos - 0.1, c.lejos + 0.9));
  const py = 600 + bote(t);
  const pend = 8 * Math.sin(t * 5.5);
  return (
    <Esc t={t} d={d} sinEntrada>
      <Svg>
        <g style={{filter: BRILLO_B}}>
          {suelo(-200, 1200)}
          {/* cinta de correr */}
          <rect x={178} y={600} width={404} height={40} rx={20} fill={C.negro} stroke={C.hueso} strokeWidth={3.5} />
          <line x1={200} y1={603} x2={560} y2={603} stroke={C.hueso} strokeWidth={4} strokeDasharray="10 16" strokeDashoffset={t * 420} opacity={0.7} />
          <circle cx={200} cy={620} r={11} fill="none" stroke={C.hueso} strokeWidth={3} />
          <circle cx={560} cy={620} r={11} fill="none" stroke={C.hueso} strokeWidth={3} />
          <path d="M 560 600 L 560 400 L 470 400" fill="none" stroke={C.hueso} strokeWidth={4} strokeLinecap="round" strokeLinejoin="round" />
          <line x1={478} y1={400} x2={478 + 50 * Math.sin((pend * Math.PI) / 180)} y2={400 + 50 * Math.cos((pend * Math.PI) / 180)} stroke={C.hueso} strokeWidth={2} />
          <Rayas t={t} x={330} y={470} />
          {/* la meta: bandera con corona */}
          <line x1={fx} y1={640} x2={fx} y2={330} stroke={C.hueso} strokeWidth={4} strokeLinecap="round" />
          <path d={`M ${fx} 334 L ${fx + 110} 364 L ${fx} 394 Z`} fill="none" stroke={C.hueso} strokeWidth={3.5} strokeLinejoin="round" />
          <line x1={640} y1={560} x2={fx - 20} y2={560} stroke={C.hueso} strokeWidth={2.5} strokeDasharray="8 9" opacity={0.5} />
        </g>
        <g style={{filter: BRILLO_O}}>
          <Moneda x={478 + 76 * Math.sin((pend * Math.PI) / 180)} y={400 + 76 * Math.cos((pend * Math.PI) / 180)} r={26} giro={pend} />
          <path d={CORONA} transform={`translate(${fx + 38} 470) scale(0.68)`} fill={C.oro} />
        </g>
        <g style={{filter: SOMBRA}}>
          <Peon x={360} y={py} s={1.2} inclinacion={12} />
        </g>
      </Svg>
      <Pill x={500} y={v ? 850 : 772} k={seg(t, 0.2, 0.55)} size={26}>
        ¿HACERSE RICO?
      </Pill>
    </Esc>
  );
};

// ───────── 2 · Ganar dinero ≠ hacerse rico: dos juegos
const S2: React.FC<{t: number; d: number; c: {mismo: number; noson: number; dos: number}}> = ({t, d, c}) => {
  const sep = 50 * eio(seg(t, c.noson, c.noson + 0.6));
  const ig = seg(t, c.mismo - 0.5, c.mismo - 0.1);
  const tacha = seg(t, c.noson - 0.05, c.noson + 0.25);
  const n = 1 + Math.floor(7 * eo(seg(t, 0.6, d - 0.6)));
  const j = seg(t, c.dos - 0.1, c.dos + 0.3);
  const xs = [300 - sep, 700 + sep];
  return (
    <Esc t={t} d={d}>
      <Svg>
        <g style={{filter: BRILLO_B}}>
          {xs.map((x, i) => (
            <g key={i} opacity={eo(seg(t, 0.05 + i * 0.25, 0.45 + i * 0.25))}>
              <circle cx={x} cy={360} r={160} fill="none" stroke={C.hueso} strokeWidth={4} />
              <T x={x} y={575} size={24} w={700}>
                {i === 0 ? 'GANAR DINERO' : 'HACERSE RICO'}
              </T>
              <T x={x} y={170} size={18} color={GRIS} op={j}>
                {i === 0 ? 'JUEGO 1' : 'JUEGO 2'}
              </T>
            </g>
          ))}
          <g opacity={ig} transform={`translate(500 360) scale(${0.8 + 0.2 * back(ig)})`}>
            <line x1={-30} y1={-12} x2={30} y2={-12} stroke={C.hueso} strokeWidth={8} strokeLinecap="round" />
            <line x1={-30} y1={12} x2={30} y2={12} stroke={C.hueso} strokeWidth={8} strokeLinecap="round" />
            <line x1={-18} y1={34} x2={lerp(-18, 18, tacha)} y2={lerp(34, -34, tacha)} stroke={C.hueso} strokeWidth={8} strokeLinecap="round" opacity={tacha > 0 ? 1 : 0} />
          </g>
        </g>
        <g style={{filter: BRILLO_O}}>
          <g opacity={eo(seg(t, 0.15, 0.5))}>
            <Moneda x={xs[0]} y={360 + 10 * Math.sin(t * 2.2)} r={52} giro={8 * Math.sin(t * 1.7)} />
          </g>
          <g opacity={eo(seg(t, 0.4, 0.75))}>
            <Pila x={xs[1]} y={440} n={n} w={120} />
          </g>
        </g>
      </Svg>
      <Pill x={500} y={690} k={seg(t, c.noson, c.noson + 0.3)}>
        NO SON LO MISMO
      </Pill>
    </Esc>
  );
};

// ───────── 3 · Cobrar ya · que te siga pagando
const S3: React.FC<{t: number; d: number; c: {cobrar: number; hacerse: number; pagando: number}}> = ({t, d, c}) => {
  const t0 = c.cobrar - 0.4;
  const der = eo(seg(t, c.hacerse - 0.25, c.hacerse + 0.25));
  const MX = 760;
  const MS = 0.55;
  const boca = {x: MX + 198 * MS, y: 640 - 27 * MS};
  const salidas = Array.from({length: 12}, (_, i) => c.hacerse + 0.4 + i * 0.5);
  const enPila = salidas.filter((s) => t >= s + 0.45).length;
  return (
    <Esc t={t} d={d}>
      <Svg>
        <g style={{filter: BRILLO_B}}>
          <line x1={500} y1={130} x2={500} y2={650} stroke={C.hueso} strokeWidth={2.5} strokeDasharray="10 12" opacity={0.45} />
          {suelo(40, 460)}
          {suelo(540, 980, 640, 0.55 * der)}
          <Peon x={250} y={640} s={1} />
          <T x={250} y={700} size={21} w={700} op={seg(t, c.cobrar - 0.2, c.cobrar + 0.2)}>
            COBRAR YA
          </T>
          <g opacity={der}>
            <Maquina x={MX} y={640} s={MS} giro={t * 160} />
            <Peon x={600} y={640} s={0.62} inclinacion={-90} />
            {[0, 1, 2].map((i) => {
              const ph = (t * 0.7 + i * 0.33) % 1;
              return t > c.hacerse ? (
                <T key={i} x={580 + ph * 30 + i * 6} y={590 - ph * 90} anchor="start" size={20 + i * 4} w={700} sp={0} op={Math.sin(Math.PI * ph) * 0.8}>
                  z
                </T>
              ) : null;
            })}
            <T x={760} y={700} size={21} w={700} op={seg(t, c.pagando - 0.3, c.pagando + 0.1)}>
              QUE TE SIGA PAGANDO
            </T>
          </g>
        </g>
        <g style={{filter: BRILLO_O}}>
          {[0, 1, 2, 3].map((i) => {
            const p = seg(t, t0 + i * 1.45, t0 + i * 1.45 + 1.35);
            if (p <= 0 || p >= 1) {
              return null;
            }
            const entra = eo(seg(p, 0, 0.32));
            const sale = eio(seg(p, 0.6, 1));
            const x = lerp(lerp(90, 250, entra), 470, sale);
            const y = lerp(lerp(180, 440, entra), 160, sale) - 60 * Math.sin(Math.PI * sale);
            return (
              <g key={i} opacity={1 - seg(p, 0.85, 1)}>
                <Moneda x={x} y={y} r={30} giro={p * 360} />
              </g>
            );
          })}
          <g opacity={der}>
            {salidas.map((s, i) => {
              const p = seg(t, s, s + 0.45);
              return p > 0 && p < 1 ? <Moneda key={i} x={lerp(boca.x, 925, eo(p))} y={lerp(boca.y, 630 - enPila * 11, eo(p)) - 40 * Math.sin(Math.PI * p)} r={16} giro={p * 300} /> : null;
            })}
            {enPila > 0 ? <Pila x={925} y={640} n={enPila} w={58} /> : null}
          </g>
        </g>
      </Svg>
    </Esc>
  );
};

// ───────── 4 · No puedes con los dos: un solo foco
const S4: React.FC<{t: number; d: number; c: {vez: number}}> = ({t, d, c}) => {
  const aim = 500 + 310 * Math.sin(2 * Math.PI * 0.42 * Math.max(0, t - 0.25) - Math.PI / 2);
  const luz = (x: number) => 0.18 + 0.82 * clamp(1 - Math.abs(x - aim) / 230);
  return (
    <Esc t={t} d={d}>
      <Svg>
        <defs>
          <linearGradient id="foco4" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor={C.hueso} stopOpacity={0.24} />
            <stop offset="100%" stopColor={C.hueso} stopOpacity={0.04} />
          </linearGradient>
        </defs>
        <path d={`M 478 70 L 522 70 L ${aim + 170} 650 L ${aim - 170} 650 Z`} fill="url(#foco4)" />
        <ellipse cx={aim} cy={645} rx={170} ry={16} fill={C.hueso} opacity={0.1} />
        <g style={{filter: BRILLO_B}}>
          <rect x={470} y={46} width={60} height={30} rx={8} fill={C.negro} stroke={C.hueso} strokeWidth={3} />
          {suelo(40, 960)}
          <g opacity={luz(800)}>
            <Maquina x={800} y={640} s={0.5} giro={t * 120} />
            <T x={800} y={700} size={18} color={GRIS}>
              HACERSE RICO
            </T>
          </g>
          <T x={200} y={700} size={18} color={GRIS} op={luz(200)}>
            GANAR DINERO
          </T>
          <Peon x={500} y={640} s={1.05} inclinacion={6 * Math.sin(2 * Math.PI * 0.42 * Math.max(0, t - 0.25) - Math.PI / 2)} />
        </g>
        <g style={{filter: BRILLO_O}} opacity={luz(200)}>
          <Pila x={200} y={640} n={5} w={110} />
        </g>
      </Svg>
      <Pill x={500} y={300} k={seg(t, c.vez - 0.15, c.vez + 0.2)}>
        NO PUEDES CON LOS DOS
      </Pill>
    </Esc>
  );
};

// ───────── 5 · Marcos: todo tiene que pagar esta semana. Ahora, ahora, ahora
const DIAS = ['L', 'M', 'X', 'J', 'V', 'S', 'D'];
const S5: React.FC<{t: number; d: number; l6: number; c: {marcos: number; semana: number; encargo: number; horas: number; hoy: number}}> = ({t, d, l6, c}) => {
  const cal = Math.min(eo(seg(t, c.marcos + 0.2, c.marcos + 0.6)), 1 - seg(t, l6 - 0.3, l6));
  const llena = eio(seg(t, c.marcos + 0.6, c.semana + 0.2));
  const tab = seg(t, l6 - 0.05, l6 + 0.35);
  const filas = [
    {l: 'ENCARGO RÁPIDO', at: c.encargo},
    {l: 'HORAS EXTRA', at: c.horas},
    {l: 'LO QUE DÉ HOY', at: c.hoy},
  ];
  return (
    <Esc t={t} d={d}>
      <Svg>
        <g style={{filter: BRILLO_B}}>
          {suelo(20, 260)}
          <Peon x={130} y={640} s={1.1} />
          <g opacity={cal}>
            <T x={630} y={250} size={20} color={GRIS}>
              ESTA SEMANA
            </T>
            {DIAS.map((dd, i) => {
              const x = 390 + i * 80;
              const f = clamp(llena * 7 - i);
              return (
                <g key={i}>
                  <rect x={x} y={290} width={66} height={86} rx={10} fill={C.hueso} fillOpacity={0.9 * f} stroke={C.hueso} strokeWidth={3} />
                  <T x={x + 33} y={344} size={26} w={700} sp={0} color={f > 0.5 ? C.negro : C.hueso}>
                    {dd}
                  </T>
                </g>
              );
            })}
            <T x={630} y={430} size={20} w={700} op={seg(t, c.semana - 0.2, c.semana + 0.1)}>
              TIENE QUE PAGAR YA
            </T>
          </g>
          <g opacity={tab}>
            {filas.map((f, i) => {
              const y = 230 + i * 130;
              const k = seg(t, l6 + 0.05 + i * 0.12, l6 + 0.35 + i * 0.12);
              const ok = seg(t, f.at - 0.1, f.at + 0.15);
              return (
                <g key={i} opacity={k}>
                  <T x={395} y={y + 8} anchor="end" size={19} color={GRIS}>
                    {f.l}
                  </T>
                  <g transform={`translate(560 ${y}) scale(${1 + 0.1 * Math.sin(Math.PI * ok)})`}>
                    <rect x={-86} y={-34} width={172} height={68} rx={34} fill={C.hueso} fillOpacity={ok} stroke={C.hueso} strokeWidth={3} />
                    <T x={4} y={8} size={22} w={700} color={ok > 0.5 ? C.negro : C.hueso}>
                      AHORA
                    </T>
                  </g>
                  <g transform={`translate(780 ${y})`} opacity={0.45}>
                    <rect x={-86} y={-34} width={172} height={68} rx={34} fill="none" stroke={GRIS} strokeWidth={3} strokeDasharray="9 8" />
                    <T x={4} y={8} size={22} w={700} color={GRIS}>
                      LUEGO
                    </T>
                  </g>
                </g>
              );
            })}
          </g>
        </g>
        <g style={{filter: BRILLO_O}}>
          {filas.map((f, i) => {
            const p = seg(t, f.at + 0.05, f.at + 1.1);
            return p > 0 && p < 1 ? (
              <T key={i} x={660} y={230 + i * 130 - 50 - 50 * eo(p)} anchor="start" size={30} w={700} sp={0.02} color={C.oro} op={1 - seg(p, 0.6, 1)}>
                +100 €
              </T>
            ) : null;
          })}
        </g>
      </Svg>
      <Pill x={130} y={410} k={seg(t, c.marcos - 0.1, c.marcos + 0.25)} hueca>
        MARCOS
      </Pill>
    </Esc>
  );
};

// ───────── 6 · Lo que nunca hace: lo que todavía no paga
const S6: React.FC<{t: number; d: number; c: {nunca: number; audiencia: number; producto: number; algo: number}}> = ({t, d, c}) => {
  const cajas = [
    {x: 260, l: 'AUDIENCIA', at: c.audiencia},
    {x: 500, l: 'PRODUCTO', at: c.producto},
    {x: 740, l: 'SE VENDE SOLO', at: c.algo},
  ];
  const px = lerp(-60, 1080, seg(t, 0.2, d - 0.1));
  return (
    <Esc t={t} d={d}>
      <Svg>
        <g style={{filter: BRILLO_B}}>
          {suelo(0, 1000)}
          {cajas.map((b, i) => {
            const k = seg(t, b.at - 0.25, b.at + 0.15);
            return (
              <g key={i} opacity={clamp(k * 1.5)} transform={`translate(${b.x} 330) scale(${0.85 + 0.15 * back(k)})`}>
                <rect x={-95} y={-95} width={190} height={190} rx={18} fill={C.negro} stroke={GRIS} strokeWidth={3} strokeDasharray="12 10" />
                {i === 0 ? [-40, 0, 40].map((dx) => <Peon key={dx} x={dx} y={38} s={0.4} color={GRIS} />) : null}
                {i === 1 ? (
                  <g stroke={GRIS} strokeWidth={4} fill="none" strokeLinejoin="round">
                    <path d="M -46 -20 L 0 -44 L 46 -20 L 46 34 L 0 58 L -46 34 Z" />
                    <path d="M -46 -20 L 0 4 L 46 -20 M 0 4 L 0 58" />
                  </g>
                ) : null}
                {i === 2 ? <Engranaje x={0} y={4} r={38} giro={0} color={GRIS} /> : null}
                <T x={0} y={140} size={19} w={700} color={GRIS}>
                  {b.l}
                </T>
                <T x={0} y={172} size={16} color={GRIS} op={0.8}>
                  0 € ESTA SEMANA
                </T>
              </g>
            );
          })}
          <Rayas t={t} x={px - 10} y={560} op={0.8} />
          <Peon x={px} y={640 + bote(t, 12, 7)} s={0.72} inclinacion={14} />
        </g>
        <g style={{filter: BRILLO_O}}>
          <Moneda x={px + 90} y={565 + bote(t + 0.3, 12, 6)} r={20} giro={t * 200} />
        </g>
      </Svg>
      <Pill x={500} y={110} k={seg(t, c.nunca - 0.1, c.nunca + 0.25)} hueca>
        NUNCA LO QUE TODAVÍA NO PAGA
      </Pill>
    </Esc>
  );
};

// ───────── 7 · Diez años, tres mil cobros… y cada lunes desde cero
const S7: React.FC<{t: number; d: number; c: {diez: number; tres: number; trabajado: number; lunes: number; cero: number}}> = ({t, d, c}) => {
  const ano = 1 + Math.floor(9 * seg(t, c.diez - 0.3, c.diez + 0.8));
  const cobros = Math.round(3000 * eo(seg(t, c.tres - 1.3, c.tres + 0.35)));
  const sol = eo(seg(t, c.lunes - 0.4, c.lunes + 0.8));
  const lunes = t >= c.lunes - 0.1;
  const flip = Math.sin(Math.PI * seg(t, c.lunes - 0.25, c.lunes + 0.05));
  const sudor = seg(t, c.trabajado - 0.2, c.trabajado + 1.6);
  return (
    <Esc t={t} d={d}>
      <Svg>
        <defs>
          <clipPath id="horiz7">
            <rect x={0} y={0} width={1000} height={640} />
          </clipPath>
        </defs>
        <g style={{filter: BRILLO_B}}>
          <g clipPath="url(#horiz7)" opacity={sol}>
            <circle cx={250} cy={640 + 90 - 130 * sol} r={90} fill="none" stroke={C.hueso} strokeWidth={4} />
            {Array.from({length: 7}, (_, i) => {
              const a = Math.PI * (0.1 + (i * 0.8) / 6);
              const cy = 640 + 90 - 130 * sol;
              return <line key={i} x1={250 - Math.cos(a) * 110} y1={cy - Math.sin(a) * 110} x2={250 - Math.cos(a) * 140} y2={cy - Math.sin(a) * 140} stroke={C.hueso} strokeWidth={3.5} strokeLinecap="round" />;
            })}
          </g>
          {suelo(20, 980)}
          <g transform={`translate(250 300) scale(1 ${1 - 0.9 * flip})`} opacity={eo(seg(t, 0.05, 0.4))}>
            <rect x={-120} y={-130} width={240} height={260} rx={16} fill={C.negro} stroke={C.hueso} strokeWidth={4} />
            <rect x={-120} y={-130} width={240} height={60} rx={16} fill={C.hueso} />
            <T x={0} y={-90} size={22} w={700} color={C.negro}>
              {lunes ? 'OTRA VEZ' : 'AÑO'}
            </T>
            <T x={0} y={lunes ? 48 : 70} size={lunes ? 48 : 120} w={700} sp={lunes ? 0.08 : 0}>
              {lunes ? 'LUNES' : `${ano}`}
            </T>
          </g>
          <T x={700} y={210} size={20} color={GRIS} op={seg(t, c.tres - 1.4, c.tres - 1.0)}>
            VECES QUE HA COBRADO
          </T>
          <T x={700} y={300} size={76} w={700} sp={0.02} op={seg(t, c.tres - 1.4, c.tres - 1.0)}>
            {`${cobros.toLocaleString('es-ES').replace(/\B(?=(\d{3})+(?!\d))/g, '.')}${cobros >= 3000 ? '+' : ''}`}
          </T>
          <Peon x={700} y={640 + bote(t, 9, 6) * (1 - seg(t, c.lunes, c.lunes + 0.3))} s={1} inclinacion={8 * Math.sin(t * 9) * (1 - seg(t, c.lunes, c.lunes + 0.3))} />
          {[0, 1].map((i) => {
            const ph = (sudor * 2.4 + i * 0.5) % 1;
            return sudor > 0 && sudor < 1 ? <path key={i} d="M 0 -12 Q 7 0 0 6 Q -7 0 0 -12 Z" transform={`translate(${740 + i * 18} ${505 + ph * 40}) scale(1.3)`} fill={C.hueso} opacity={Math.sin(Math.PI * ph) * 0.8} /> : null;
          })}
        </g>
      </Svg>
      <Pill x={700} y={400} k={seg(t, c.cero - 0.15, c.cero + 0.2)}>
        DESDE CERO
      </Pill>
    </Esc>
  );
};

// ───────── 8 · Paga una vez · paga siempre
const OX = 150;
const OY = 620;
const S8: React.FC<{t: number; d: number; c: {unavez: number; nada: number; hasta: number; siempre: number}}> = ({t, d, c}) => {
  const k1 = seg(t, 0.35, c.unavez + 0.3);
  const xa = OX + 750 * k1;
  const pa: string[] = [`${OX},${OY}`];
  for (let x = OX + 4; x <= xa; x += 4) {
    const ph = ((x - OX) % 75) / 75;
    const y = ph > 0.3 && ph < 0.7 ? OY - 110 * (1 - Math.abs(ph - 0.5) / 0.2) : OY;
    pa.push(`${x},${y.toFixed(1)}`);
  }
  const k2 = seg(t, c.nada - 0.7, c.hasta);
  const k3 = eio(seg(t, c.hasta, c.siempre + 0.45));
  const pb: string[] = [];
  const xb = 700 + 200 * k3;
  for (let x = OX; x <= OX + 550 * k2; x += 10) {
    pb.push(`${x},${OY - 6}`);
  }
  if (k3 > 0) {
    for (let x = 700; x <= xb; x += 4) {
      pb.push(`${x},${(OY - 6 - 480 * Math.pow((x - 700) / 200, 2.3)).toFixed(1)}`);
    }
  }
  const ult = pb.length ? pb[pb.length - 1].split(',').map(Number) : [OX, OY];
  return (
    <Esc t={t} d={d}>
      <Svg>
        <g style={{filter: BRILLO_B}}>
          <line x1={OX} y1={OY} x2={930} y2={OY} stroke={C.hueso} strokeWidth={3} strokeLinecap="round" />
          <line x1={OX} y1={OY} x2={OX} y2={120} stroke={C.hueso} strokeWidth={3} strokeLinecap="round" />
          <T x={930} y={OY + 40} anchor="end" size={17} color={GRIS}>
            TIEMPO
          </T>
          <T x={OX - 16} y={134} anchor="end" size={20} color={GRIS} sp={0}>
            €
          </T>
          <polyline points={pa.join(' ')} fill="none" stroke={C.hueso} strokeWidth={4} strokeLinejoin="round" opacity={lerp(1, 0.45, seg(t, c.nada - 0.4, c.nada))} />
        </g>
        <g style={{filter: BRILLO_O}}>
          {pb.length > 1 ? <polyline points={pb.join(' ')} fill="none" stroke={C.oro} strokeWidth={5} strokeLinecap="round" strokeLinejoin="round" /> : null}
          {pb.length > 1 ? <circle cx={ult[0]} cy={ult[1]} r={9} fill={C.oro} /> : null}
          <T x={420} y={OY + 40} size={17} color={C.oro} op={seg(t, c.nada - 0.2, c.nada + 0.2) * (1 - seg(t, c.hasta - 0.2, c.hasta))}>
            0 € · 0 € · 0 €
          </T>
        </g>
      </Svg>
      <Pill x={340} y={420} k={seg(t, c.unavez - 0.4, c.unavez - 0.05)} hueca>
        PAGA UNA VEZ
      </Pill>
      <Pill x={700} y={200} k={seg(t, c.siempre - 0.1, c.siempre + 0.25)}>
        PAGA SIEMPRE
      </Pill>
    </Esc>
  );
};

// ───────── 9 · Lo que podría crecer se seca mientras corre a por monedas
const Maceta: React.FC<{x: number; seca: number; i: number; t: number}> = ({x, seca, i, t}) => {
  const h = 110 - 25 * seca;
  const a = seca * (1.7 + i * 0.15) + 0.06 * Math.sin(t * 2 + i) * (1 - seca);
  const tip = {x: Math.sin(a) * h, y: -60 - Math.cos(a) * h};
  const col = seca > 0.5 ? GRIS : C.hueso;
  return (
    <g transform={`translate(${x} 640)`}>
      <path d="M -42 0 L -52 -60 L 52 -60 L 42 0 Z" fill={C.negro} stroke={C.hueso} strokeWidth={3.5} strokeLinejoin="round" />
      <path d={`M 0 -60 Q 0 ${-60 - h * 0.55} ${tip.x} ${tip.y}`} fill="none" stroke={col} strokeWidth={4} strokeLinecap="round" />
      <ellipse cx={tip.x - 14} cy={tip.y + 8} rx={16} ry={7} transform={`rotate(${-30 + a * 57} ${tip.x - 14} ${tip.y + 8})`} fill={col} />
      <ellipse cx={tip.x + 14} cy={tip.y + 8} rx={16} ry={7} transform={`rotate(${30 + a * 57} ${tip.x + 14} ${tip.y + 8})`} fill={col} />
    </g>
  );
};
const S9: React.FC<{t: number; d: number; c: {hoy: number; crecer: number}}> = ({t, d, c}) => {
  const px = lerp(560, 960, seg(t, 0.2, d));
  return (
    <Esc t={t} d={d}>
      <Svg>
        <g style={{filter: BRILLO_B}}>
          {suelo(20, 1000)}
          {[0, 1, 2].map((i) => (
            <Maceta key={i} x={170 + i * 145} i={i} t={t} seca={eio(seg(t, 0.9 + i * 0.5, c.crecer + 0.2 + i * 0.15))} />
          ))}
          <Rayas t={t} x={px - 10} y={520} op={0.8} />
          <Peon x={px} y={640 + bote(t, 12, 8)} s={0.95} inclinacion={14} />
        </g>
        <g style={{filter: BRILLO_O}}>
          <Moneda x={px + 110} y={540 + bote(t + 0.3, 12, 6)} r={24} giro={t * 220} />
        </g>
      </Svg>
      <Pill x={315} y={400} k={seg(t, c.crecer - 0.6, c.crecer - 0.25)} hueca>
        LO QUE PODRÍA CRECER
      </Pill>
      <Pill x={760} y={300} k={seg(t, c.hoy - 0.3, c.hoy + 0.05) * (1 - seg(t, c.crecer - 0.8, c.crecer - 0.6))} hueca>
        HOY
      </Pill>
    </Esc>
  );
};

// ───────── 10 · Todos tenemos facturas
const FACT = [
  {x: 250, l: 'ALQUILER', v: '900 €'},
  {x: 500, l: 'LUZ', v: '120 €'},
  {x: 750, l: 'COMIDA', v: '350 €'},
];
const cuerdaY = (x: number) => 170 + 60 * (1 - Math.pow((x - 500) / 400, 2));
const S10: React.FC<{t: number; d: number; c: {facturas: number; cobrar: number}}> = ({t, d, c}) => {
  const vuelo = seg(t, c.cobrar - 0.1, c.cobrar + 0.55);
  return (
    <Esc t={t} d={d}>
      <Svg>
        <g style={{filter: BRILLO_B}}>
          <path d={`M 100 170 Q 500 290 900 170`} fill="none" stroke={C.hueso} strokeWidth={3} opacity={eo(seg(t, 0.05, 0.4))} />
          {FACT.map((f, i) => {
            const k = seg(t, c.facturas - 0.9 + i * 0.25, c.facturas - 0.5 + i * 0.25);
            const sw = 9 * Math.sin(t * 3 + i) * (1 - 0.6 * k) + 18 * (1 - k);
            const y0 = cuerdaY(f.x);
            return (
              <g key={i} opacity={clamp(k * 2)} transform={`translate(${f.x} ${y0 - 30 * (1 - eo(k))}) rotate(${sw})`}>
                <rect x={-8} y={-10} width={16} height={22} rx={3} fill={C.hueso} />
                <rect x={-85} y={10} width={170} height={130} rx={10} fill={C.negro} stroke={C.hueso} strokeWidth={3.5} />
                <T x={0} y={50} size={18} w={700} color={GRIS}>
                  {f.l}
                </T>
                <T x={0} y={106} size={36} w={700} sp={0.02} color={C.oro}>
                  {f.v}
                </T>
                {i === 0 ? <Check x={58} y={118} s={0.8} k={seg(t, c.cobrar + 0.5, c.cobrar + 0.8)} /> : null}
              </g>
            );
          })}
          {suelo(300, 700)}
          <Peon x={500} y={640} s={0.92} brazos={vuelo > 0 && vuelo < 1 ? 'arriba' : 'abajo'} />
        </g>
        <g style={{filter: BRILLO_O}}>
          {vuelo > 0 && vuelo < 1 ? <Moneda x={lerp(500, 250, eio(vuelo))} y={lerp(470, 330, eio(vuelo)) - 80 * Math.sin(Math.PI * vuelo)} r={22} giro={vuelo * 360} /> : null}
        </g>
      </Svg>
      <Pill x={500} y={432} k={seg(t, c.facturas - 0.2, c.facturas + 0.15)} hueca size={20}>
        TODOS TENEMOS FACTURAS
      </Pill>
    </Esc>
  );
};

// ───────── 11 · Final: la máquina encendida y el peón con corona
const SFinal: React.FC<{t: number; d: number; c: {robe: number; vida: number}; v: boolean}> = ({t, d, c, v}) => {
  const MX = 640;
  const MS = 0.8;
  const boca = {x: MX + 198 * MS, y: 640 - 27 * MS};
  const on = eo(seg(t, 0.1, 0.5));
  const salidas = Array.from({length: 18}, (_, i) => 0.6 + i * 0.34);
  const enPila = salidas.filter((s) => t >= s + 0.42).length;
  const cor = seg(t, c.vida - 0.35, c.vida + 0.1);
  const dest = seg(t, c.vida + 0.05, c.vida + 0.75);
  const tes = seg(t, c.vida - 0.05, c.vida + 0.55);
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
          {salidas.map((s, i) => {
            const p = seg(t, s, s + 0.42);
            return p > 0 && p < 1 ? <Moneda key={i} x={lerp(boca.x, 905, eo(p))} y={lerp(boca.y, 632 - Math.min(enPila, 14) * 13, eo(p)) - 50 * Math.sin(Math.PI * p)} r={18} giro={p * 300} /> : null;
          })}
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
      <Pill x={500} y={v ? 850 : 772} k={seg(t, 0.25, 0.6) * (1 - seg(t, c.vida - 0.3, c.vida - 0.05))} hueca size={22}>
        EL DINERO DE ESTE MES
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
          fontSize: v ? 62 : 44,
          lineHeight: 1.18,
          letterSpacing: `${lerp(0.2, 0.08, eo(tes))}em`,
          color: C.hueso,
          opacity: tes,
          textShadow: '0 0 22px rgba(242,239,230,0.38)',
        }}
      >
        CONSTRUYE LO QUE{v ? <br /> : ' '}TE PAGUE SIEMPRE.
      </div>
    </Esc>
  );
};

// ───────── Composición
export const Ley002: React.FC<Ley002Props> = ({escenas: e, cues: q}) => {
  const frame = useCurrentFrame();
  const {fps, height} = useVideoConfig();
  const st = useStage();
  const t = frame / fps;
  const E = (i: number, j = i + 1) => ({t: t - e[i], d: e[j] - e[i]});
  const r = (name: string, i: number) => q[name] - e[i];

  // contador «ESTA SEMANA»: sube y baja, luego +100 por decisión, crece y vuelve a 0 el lunes
  let val = 0;
  if (t < e[1]) {
    val = Math.round((230 + 170 * Math.sin(t * 2.6 - 0.6)) / 10) * 10;
  } else if (t < e[6]) {
    val = 100 * [q.encargo, q.horas, q.hoy].filter((x) => t >= x + 0.05).length;
  } else if (t < e[7]) {
    val = 300;
  } else {
    val = lerp(300, 1240, eio(seg(t, e[7] + 0.3, q.lunes))) * (1 - eio(seg(t, q.cero - 0.2, q.cero + 0.15)));
  }
  const tramos: [number, number][] = [
    [-1, e[1] - 0.12],
    [e[4] + 0.15, e[8] - 0.12],
  ];
  const visContador = Math.max(...tramos.map(([a, b]) => Math.min(a < 0 ? 1 : seg(t, a, a + 0.25), 1 - seg(t, b - 0.2, b))));
  const visLey = Math.min(seg(t, 0.15, 0.5), 1 - seg(t, e[12] - 0.3, e[12] - 0.05));
  const cierreDesde = Math.round(e[12] * fps);
  const tc = t - e[12];

  return (
    <Fondo focoX={0.5} focoY={st.v ? 0.55 : 0.6}>
      <S1 {...E(0)} c={{lejos: r('lejos', 0)}} v={st.v} />
      <S2 {...E(1)} c={{mismo: r('mismo', 1), noson: r('noson', 1), dos: r('dos', 1)}} />
      <S3 {...E(2)} c={{cobrar: r('cobrar', 2), hacerse: r('hacerse', 2), pagando: r('pagando', 2)}} />
      <S4 {...E(3)} c={{vez: r('vez', 3)}} />
      <S5 {...E(4, 6)} l6={e[5] - e[4]} c={{marcos: r('marcos', 4), semana: r('semana', 4), encargo: r('encargo', 4), horas: r('horas', 4), hoy: r('hoy', 4)}} />
      <S6 {...E(6)} c={{nunca: r('nunca', 6), audiencia: r('audiencia', 6), producto: r('producto', 6), algo: r('algo', 6)}} />
      <S7 {...E(7)} c={{diez: r('diez', 7), tres: r('tres', 7), trabajado: r('trabajado', 7), lunes: r('lunes', 7), cero: r('cero', 7)}} />
      <S8 {...E(8)} c={{unavez: r('unavez', 8), nada: r('nada', 8), hasta: r('hasta', 8), siempre: r('siempre', 8)}} />
      <S9 {...E(9)} c={{hoy: r('hoy9', 9), crecer: r('crecer', 9)}} />
      <S10 {...E(10)} c={{facturas: r('facturas', 10), cobrar: r('cobrar10', 10)}} />
      <SFinal {...E(11, 12)} c={{robe: r('robe', 11), vida: r('vida', 11)}} v={st.v} />
      <AbsoluteFill>
        <Contador
          titulo="ESTA SEMANA"
          valor={val}
          u={st.u * (st.v ? 1 : 0.8)}
          style={{position: 'absolute', left: 0, right: 0, top: st.v ? height * 0.165 : height * 0.04, opacity: visContador}}
        />
        <div style={st.v ? {position: 'absolute', left: 0, right: 0, top: height * 0.115, textAlign: 'center', opacity: visLey} : {position: 'absolute', left: st.width * 0.035, top: height * 0.06, opacity: visLey}}>
          <Pildora u={st.u} hueca>
            LEY 02
          </Pildora>
        </div>
      </AbsoluteFill>
      {tc >= 0 ? (
        <AbsoluteFill style={{opacity: seg(tc, 0, 0.15)}}>
          <Cierre fondo={false} desde={cierreDesde} />
          <div style={{position: 'absolute', left: 0, right: 0, top: st.v ? height * 0.66 : height * 0.8, textAlign: 'center', opacity: seg(tc, 3.0, 3.4)}}>
            <Pildora u={st.u * 1.05}>LEY 03 · MAÑANA</Pildora>
          </div>
        </AbsoluteFill>
      ) : null}
    </Fondo>
  );
};
