import React from 'react';
import {AbsoluteFill, useCurrentFrame, useVideoConfig} from 'remotion';
import {Cierre} from '../marca/Cierre';
import {Fondo} from '../marca/Fondo';
import {Moneda, Peon, Pila} from '../marca/Peon';
import {miles, Pildora} from '../marca/Rotulos';
import {C, cinzel, clamp, sora} from '../marca/tokens';
import {BRILLO_B, BRILLO_O, Check, Engranaje, Esc, Pill, Svg, T, back, eio, eo, lerp, seg, useStage} from './kit';

// LEY 04 · Te pagan por el problema, no por el esfuerzo — SIN VOZ: el texto en pantalla es el guion
// (guiones/005_pagan_por_el_problema.md). Tiempos fijos en videos/005_pagan_por_el_problema/props.json (los usa el sonido).

export type Ley004Props = {escenas: number[]; durationInFrames: number};
export const LEY004_DEF: Ley004Props = {
  escenas: [0, 4, 8, 12, 16, 20, 25, 29, 34, 38, 43, 48, 53, 57, 61, 66, 71, 75],
  durationInFrames: 2391,
};

// * = palabra resaltada (fondo hueso). Las seguidas se juntan en un solo resalte.
const TEXTOS = [
  'TE PAGAN POR EL *PROBLEMA, NO POR EL ESFUERZO.',
  'Pablo pasa 6 meses creando una app.',
  'Tiene 40 funciones.',
  'La lanza. La pagan *0 *personas.',
  'Ana hace una hoja de cálculo en una tarde.',
  'Le ahorra 5 horas a la semana a un restaurante.',
  'La cobra a 49 € al mes.',
  '30 restaurantes la pagan.',
  'Pablo trabajó más. *Ana *cobra *más.',
  'El precio no lo pone *lo *difícil que fue hacerlo.',
  'Lo pone *lo *que *vale para quien paga.',
  'La gente paga por *ahorrar *tiempo.',
  'Por quitarse *un *dolor *de *cabeza.',
  'Y por *dormir *tranquila.',
  'Antes de construir nada, pregunta: ¿qué le quita el sueño a alguien?',
  'Ahí está tu *idea *de *negocio.',
];

const GRIS = C.gris;
const SOMBRA = 'drop-shadow(0 0 10px rgba(11,11,12,0.9)) ' + BRILLO_B;
const CORONA = 'M -19 -141 L -19 -162 L -9 -152 L 0 -167 L 9 -152 L 19 -162 L 19 -141 Z';
const suelo = (x1: number, x2: number, y = 640, op = 0.55) => (
  <line x1={x1} y1={y} x2={x2} y2={y} stroke={C.hueso} strokeWidth={3} strokeDasharray="14 12" opacity={op} />
);

// ───────── Rótulo: la frase entra palabra a palabra
const Rotulo: React.FC<{texto: string; t: number; d: number; ya?: number}> = ({texto, t, d, ya = 0}) => {
  const st = useStage();
  if (t < 0 || t >= d) {
    return null;
  }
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
  const sale = 1 - seg(t, d - 0.2, d);
  const fs = (st.v ? 60 : 50) * st.u;
  return (
    <div
      style={{
        position: 'absolute',
        left: st.v ? '7%' : '12%',
        right: st.v ? '7%' : '12%',
        top: st.v ? st.height * 0.17 : st.height * 0.075,
        textAlign: 'center',
        fontFamily: sora,
        fontWeight: 700,
        fontSize: fs,
        lineHeight: 1.22,
        color: C.hueso,
        opacity: sale,
        textShadow: '0 0 18px rgba(242,239,230,0.22)',
      }}
    >
      {grupos.map((g, i) => {
        const k = eo(seg(t + ya, 0.06 + i * 0.085, 0.32 + i * 0.085));
        return (
          <span key={i} style={{display: 'inline-block', opacity: k, transform: `translateY(${(1 - k) * 0.3}em)`, marginRight: '0.26em'}}>
            <span style={g.hi ? {background: C.hueso, color: C.negro, padding: '0 0.16em', borderRadius: '0.14em', textShadow: 'none', boxShadow: `0 0 ${20 * st.u}px rgba(242,239,230,0.35)`} : undefined}>{g.txt}</span>
          </span>
        );
      })}
    </div>
  );
};

// ───────── Piezas
// Ana = peón con moño (como Lucía en la Ley 03). Pablo = peón liso.
const Ana: React.FC<{x: number; y: number; s?: number; brazos?: 'abajo' | 'arriba'; op?: number}> = ({x, y, s = 1, brazos = 'abajo', op = 1}) => (
  <g opacity={op}>
    <circle cx={x - 24 * s} cy={y - 112 * s} r={10 * s} fill={C.hueso} />
    <Peon x={x} y={y} s={s} brazos={brazos} />
  </g>
);
const Reloj: React.FC<{x: number; y: number; r: number; h?: number; m?: number; color?: string; op?: number}> = ({x, y, r, h = 0, m = 0, color = C.hueso, op = 1}) => {
  const ah = ((h % 12) / 12) * 2 * Math.PI;
  const am = ((m % 60) / 60) * 2 * Math.PI;
  return (
    <g transform={`translate(${x} ${y})`} opacity={op}>
      <circle r={r} fill={C.negro} stroke={color} strokeWidth={Math.max(3, r * 0.06)} />
      {Array.from({length: 12}, (_, i) => {
        const a = (i / 12) * 2 * Math.PI;
        return <line key={i} x1={Math.sin(a) * r * 0.78} y1={-Math.cos(a) * r * 0.78} x2={Math.sin(a) * r * 0.9} y2={-Math.cos(a) * r * 0.9} stroke={color} strokeWidth={Math.max(1.5, r * 0.035)} opacity={0.7} />;
      })}
      <line x1={0} y1={0} x2={Math.sin(ah) * r * 0.48} y2={-Math.cos(ah) * r * 0.48} stroke={color} strokeWidth={Math.max(3, r * 0.08)} strokeLinecap="round" />
      <line x1={0} y1={0} x2={Math.sin(am) * r * 0.72} y2={-Math.cos(am) * r * 0.72} stroke={color} strokeWidth={Math.max(2, r * 0.05)} strokeLinecap="round" />
      <circle r={Math.max(3, r * 0.07)} fill={color} />
    </g>
  );
};
// Hoja de cálculo: (x, y) = centro. k = cuánto está dibujada (0..1).
const Hoja: React.FC<{x: number; y: number; w: number; h: number; k?: number; op?: number}> = ({x, y, w, h, k = 1, op = 1}) => {
  const filas = 5;
  const cols = 3;
  return (
    <g transform={`translate(${x - w / 2} ${y - h / 2})`} opacity={op}>
      <rect width={w} height={h} rx={10} fill={C.negro} stroke={C.hueso} strokeWidth={4} />
      <rect width={w} height={h / filas} rx={10} fill={C.hueso} opacity={seg(k, 0, 0.2)} />
      {Array.from({length: filas - 1}, (_, i) => (
        <line key={i} x1={0} y1={(h / filas) * (i + 1)} x2={w * seg(k, 0.1 + i * 0.12, 0.3 + i * 0.12)} y2={(h / filas) * (i + 1)} stroke={C.hueso} strokeWidth={2} opacity={0.7} />
      ))}
      {Array.from({length: cols - 1}, (_, i) => (
        <line key={i} x1={(w / cols) * (i + 1)} y1={h / filas} x2={(w / cols) * (i + 1)} y2={h / filas + (h - h / filas) * seg(k, 0.55 + i * 0.12, 0.85 + i * 0.12)} stroke={C.hueso} strokeWidth={2} opacity={0.7} />
      ))}
    </g>
  );
};
// Etiqueta de precio en oro: (x, y) = centro del cuerpo.
const Etiqueta: React.FC<{x: number; y: number; s?: number; texto: string; rot?: number; op?: number}> = ({x, y, s = 1, texto, rot = 0, op = 1}) => (
  <g transform={`translate(${x} ${y}) rotate(${rot}) scale(${s})`} opacity={op}>
    <path d="M -150 -55 L 105 -55 L 160 0 L 105 55 L -150 55 Z" fill={C.negro} stroke={C.oro} strokeWidth={5} strokeLinejoin="round" />
    <circle cx={112} cy={0} r={10} fill="none" stroke={C.oro} strokeWidth={4} />
    <text x={-22} y={15} textAnchor="middle" fontFamily={sora} fontWeight={700} fontSize={42} fill={C.oro}>
      {texto}
    </text>
  </g>
);
const Tienda: React.FC<{x: number; y: number; on: number}> = ({x, y, on}) => {
  const c = on > 0 ? C.hueso : GRIS;
  return (
    <g transform={`translate(${x} ${y}) scale(${1 + 0.18 * Math.sin(Math.PI * clamp(on))})`} opacity={on > 0 ? 1 : 0.5}>
      <rect x={-26} y={-8} width={52} height={36} fill={C.negro} stroke={c} strokeWidth={3} strokeDasharray={on > 0 ? undefined : '6 5'} />
      <path d="M -32 -8 L -26 -26 L 26 -26 L 32 -8 Z" fill={on > 0 ? C.hueso : 'none'} stroke={c} strokeWidth={3} strokeLinejoin="round" />
      <rect x={-8} y={8} width={16} height={20} fill="none" stroke={c} strokeWidth={2.5} />
    </g>
  );
};
const Burbuja: React.FC<{x: number; y: number; k: number; oro?: number; op?: number}> = ({x, y, k, oro = 0, op = 1}) => {
  if (k <= 0) {
    return null;
  }
  const s = (0.7 + 0.3 * back(k)) * (1 + 0.45 * eo(oro));
  const col = oro > 0 ? C.oro : C.hueso;
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`} opacity={clamp(k * 1.8) * op}>
      <path d="M -6 24 L -16 40 L 8 25" fill={oro > 0 ? C.oro : C.negro} stroke={col} strokeWidth={3} strokeLinejoin="round" />
      <ellipse rx={36} ry={27} fill={oro > 0 ? C.oro : C.negro} stroke={col} strokeWidth={3} />
      <text x={0} y={10} textAnchor="middle" fontFamily={sora} fontWeight={700} fontSize={28} fill={oro > 0 ? C.negro : C.hueso}>
        {oro > 0.5 ? '€' : '¿?'}
      </text>
    </g>
  );
};

// ───────── P1 · Gancho: la balanza. Un engranaje enorme pesa menos que un clip.
const P1: React.FC<{t: number; d: number}> = ({t, d}) => {
  const a = (lerp(-12, 14, back(seg(t, 0.9, 1.7))) * Math.PI) / 180;
  const P = {x: 500, y: 300};
  const L = {x: P.x - 250 * Math.cos(a), y: P.y - 250 * Math.sin(a)};
  const R = {x: P.x + 250 * Math.cos(a), y: P.y + 250 * Math.sin(a)};
  const pan = (e: {x: number; y: number}) => (
    <g>
      <line x1={e.x} y1={e.y} x2={e.x - 80} y2={e.y + 150} stroke={C.hueso} strokeWidth={2.5} opacity={0.75} />
      <line x1={e.x} y1={e.y} x2={e.x + 80} y2={e.y + 150} stroke={C.hueso} strokeWidth={2.5} opacity={0.75} />
      <path d={`M ${e.x - 92} ${e.y + 150} Q ${e.x} ${e.y + 190} ${e.x + 92} ${e.y + 150} Z`} fill={C.negro} stroke={C.hueso} strokeWidth={4} strokeLinejoin="round" />
    </g>
  );
  const cae = seg(t, 2.1, 2.5);
  return (
    <Esc t={t} d={d} sinEntrada>
      <Svg>
        <g style={{filter: BRILLO_B}}>
          <line x1={P.x} y1={P.y} x2={P.x} y2={640} stroke={C.hueso} strokeWidth={7} strokeLinecap="round" />
          <line x1={400} y1={640} x2={600} y2={640} stroke={C.hueso} strokeWidth={7} strokeLinecap="round" />
          <line x1={L.x} y1={L.y} x2={R.x} y2={R.y} stroke={C.hueso} strokeWidth={8} strokeLinecap="round" />
          <circle cx={P.x} cy={P.y} r={12} fill={C.hueso} />
          {pan(L)}
          {pan(R)}
          <Engranaje x={L.x} y={L.y + 88} r={50} giro={t * 25} />
          <path
            d="M -10 34 L -10 -22 A 10 10 0 0 1 10 -22 L 10 26 A 6 6 0 0 1 -2 26 L -2 -14"
            transform={`translate(${R.x - 14} ${R.y + 118}) rotate(-8) scale(1.3)`}
            fill="none"
            stroke={C.hueso}
            strokeWidth={4}
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <T x={L.x} y={L.y + 230} size={20} color={GRIS}>
            ESFUERZO
          </T>
          <T x={R.x} y={R.y + 230} size={20}>
            PROBLEMA
          </T>
        </g>
        <g style={{filter: BRILLO_O}} opacity={cae > 0 ? 1 : 0}>
          <Moneda x={R.x + 40} y={lerp(60, R.y + 128, eo(cae)) - 14 * Math.sin(Math.PI * seg(t, 2.5, 2.75))} r={24} />
        </g>
      </Svg>
    </Esc>
  );
};

// ───────── P2 · Pablo, 6 meses con su app; los engranajes crecen
const P2: React.FC<{t: number; d: number}> = ({t, d}) => {
  const mes = 1 + Math.floor(5 * seg(t, 0.4, 3.2));
  const crece = eo(seg(t, 0.3, 3.5));
  return (
    <Esc t={t} d={d}>
      <Svg>
        <g style={{filter: BRILLO_B}}>
          {suelo(60, 940)}
          <Peon x={230} y={640} s={1.1} inclinacion={4 + 2 * Math.sin(t * 9)} />
          <rect x={540} y={560} width={40} height={80} fill={C.hueso} />
          <rect x={470} y={630} width={180} height={10} rx={5} fill={C.hueso} />
          <rect x={390} y={330} width={340} height={230} rx={14} fill={C.negro} stroke={C.hueso} strokeWidth={4} />
          {Array.from({length: 6}, (_, i) => {
            const k = seg(t, 0.2 + i * 0.45, 0.5 + i * 0.45);
            return <rect key={i} x={420 + (i % 2) * 30} y={360 + i * 30} width={(120 + ((i * 53) % 130)) * k} height={10} rx={5} fill={i % 3 === 0 ? C.hueso : GRIS} />;
          })}
          {[
            [440, 230, 1],
            [565, 200, 0.8],
            [690, 240, 0.62],
          ].map(([x, y, f], i) => (
            <Engranaje key={i} x={x} y={y} r={lerp(8, 44, crece) * f} giro={(i % 2 ? -1 : 1) * t * 60} />
          ))}
          <g transform="translate(850 330)">
            <rect x={-65} y={-75} width={130} height={150} rx={10} fill={C.negro} stroke={C.hueso} strokeWidth={4} />
            <rect x={-65} y={-75} width={130} height={36} rx={10} fill={C.hueso} />
            <T x={0} y={-50} size={16} w={700} color={C.negro}>
              MES
            </T>
            <T x={0} y={50} size={74} w={700} sp={0}>
              {`${mes}`}
            </T>
          </g>
        </g>
      </Svg>
      <Pill x={230} y={400} k={seg(t, 0.2, 0.55)} hueca>
        PABLO
      </Pill>
    </Esc>
  );
};

// ───────── P3 · 40 funciones: la lista se llena de casillas
const P3: React.FC<{t: number; d: number}> = ({t, d}) => {
  const n = Math.floor(40 * eo(seg(t, 0.2, 3.0)));
  return (
    <Esc t={t} d={d}>
      <Svg>
        <g style={{filter: BRILLO_B}}>
          {Array.from({length: 40}, (_, i) => {
            const c = i % 5;
            const r = Math.floor(i / 5);
            const x = 220 + c * 125;
            const y = 190 + r * 50;
            const on = i < n;
            return (
              <g key={i}>
                <rect x={x} y={y} width={28} height={28} rx={6} fill="none" stroke={on ? C.hueso : GRIS} strokeWidth={3} />
                {on ? <Check x={x + 14} y={y + 14} s={0.42} k={1} /> : null}
                <rect x={x + 38} y={y + 9} width={46 + ((i * 17) % 22)} height={10} rx={5} fill={GRIS} opacity={0.7} />
              </g>
            );
          })}
          <T x={500} y={640} size={34} w={700} sp={0.06}>
            {`${n} FUNCIONES`}
          </T>
        </g>
      </Svg>
    </Esc>
  );
};

// ───────── P4 · La lanza. CLIENTES: 0
const P4: React.FC<{t: number; d: number}> = ({t, d}) => {
  const ap = back(seg(t, 0.15, 0.6));
  const chip = seg(t, 0.6, 0.9);
  const rueda = seg(t, 1.4, 3.6);
  return (
    <Esc t={t} d={d}>
      <Svg>
        <g style={{filter: BRILLO_B}}>
          {suelo(60, 940)}
          <Peon x={190} y={640} s={1} inclinacion={lerp(0, 9, eio(seg(t, 2.0, 2.8)))} />
          <g transform={`translate(590 390) scale(${0.85 + 0.15 * ap})`} opacity={clamp(ap * 1.5)}>
            <rect x={-230} y={-180} width={460} height={330} rx={16} fill={C.negro} stroke={C.hueso} strokeWidth={4} />
            <rect x={-230} y={-180} width={460} height={48} rx={16} fill={C.hueso} />
            <T x={-120} y={-148} size={18} w={700} color={C.negro}>
              MI APP
            </T>
            <g opacity={chip}>
              <rect x={60} y={-170} width={150} height={28} rx={14} fill={C.negro} />
              <T x={135} y={-150} size={14} w={700}>
                LANZADA
              </T>
            </g>
            <T x={0} y={-70} size={20} color={GRIS}>
              CLIENTES
            </T>
            <T x={0} y={90} size={170} w={700} sp={0}>
              0
            </T>
          </g>
          {rueda > 0 && rueda < 1 ? (
            <g transform={`translate(${lerp(980, 320, rueda)} ${612 - 10 * Math.abs(Math.sin(rueda * 14))}) rotate(${-rueda * 900})`} opacity={0.75 * Math.sin(Math.PI * rueda)}>
              <circle r={24} fill="none" stroke={GRIS} strokeWidth={2.5} />
              <path d="M -16 -8 Q 0 10 16 -6 M -12 12 Q 2 -14 14 10 M -20 4 Q -2 -20 8 18" fill="none" stroke={GRIS} strokeWidth={2} />
            </g>
          ) : null}
        </g>
      </Svg>
    </Esc>
  );
};

// ───────── P5 · Ana: una tarde y una hoja de cálculo
const P5: React.FC<{t: number; d: number}> = ({t, d}) => {
  const k = seg(t, 0.4, 3.0);
  return (
    <Esc t={t} d={d}>
      <Svg>
        <g style={{filter: BRILLO_B}}>
          {suelo(60, 940)}
          <Ana x={220} y={640} s={1.1} />
          <Reloj x={480} y={290} r={80} h={15 + 4 * eio(k)} m={240 * eio(k)} />
          <T x={480} y={420} size={18} color={GRIS}>
            UNA TARDE
          </T>
          <Hoja x={730} y={520} w={250} h={200} k={seg(t, 0.6, 2.6)} />
        </g>
      </Svg>
      <Pill x={220} y={400} k={seg(t, 0.2, 0.55)} hueca>
        ANA
      </Pill>
    </Esc>
  );
};

// ───────── P6 · 5 horas a la semana: del restaurante salen 5 relojes
const P6: React.FC<{t: number; d: number}> = ({t, d}) => {
  const O = {x: 300, y: 500};
  return (
    <Esc t={t} d={d}>
      <Svg>
        <g style={{filter: BRILLO_B}}>
          <line x1={150} y1={600} x2={450} y2={600} stroke={C.hueso} strokeWidth={6} strokeLinecap="round" />
          <path d="M -120 0 A 120 108 0 0 1 120 0 Z" transform="translate(300 594)" fill={C.negro} stroke={C.hueso} strokeWidth={5} strokeLinejoin="round" />
          <circle cx={300} cy={474} r={12} fill={C.hueso} />
          <T x={300} y={650} size={18} color={GRIS}>
            RESTAURANTE
          </T>
          {Array.from({length: 5}, (_, i) => {
            const p = eio(seg(t, 0.6 + i * 0.35, 1.3 + i * 0.35));
            if (p <= 0) {
              return null;
            }
            const x = lerp(O.x, 470 + i * 100, p);
            const y = lerp(O.y, 320, p) - 70 * Math.sin(Math.PI * p);
            return <Reloj key={i} x={x} y={y} r={lerp(12, 36, p)} h={2} m={t * 240 + i * 11} />;
          })}
          <T x={670} y={430} size={30} w={700} sp={0.04} op={seg(t, 2.6, 3.0)}>
            −5 HORAS / SEMANA
          </T>
        </g>
      </Svg>
    </Esc>
  );
};

// ───────── P7 · La cobra a 49 €/mes
const P7: React.FC<{t: number; d: number}> = ({t, d}) => {
  const k = seg(t, 0.3, 0.8);
  return (
    <Esc t={t} d={d}>
      <Svg>
        <g style={{filter: BRILLO_B}}>
          <Hoja x={250} y={420} w={220} h={176} />
          <path d={`M 390 420 L ${lerp(390, 470, eo(seg(t, 0.1, 0.4)))} 420`} stroke={C.hueso} strokeWidth={5} strokeLinecap="round" />
          <path d="M 458 408 L 472 420 L 458 432" fill="none" stroke={C.hueso} strokeWidth={5} strokeLinecap="round" strokeLinejoin="round" opacity={seg(t, 0.35, 0.45)} />
        </g>
        <g style={{filter: BRILLO_O}}>
          <Etiqueta x={690} y={420} s={0.8 + 0.2 * back(k)} texto="49 €/MES" rot={7 * Math.sin(t * 3.2) * (1 - seg(t, 0.8, 3.2))} op={clamp(k * 2)} />
        </g>
      </Svg>
    </Esc>
  );
};

// ───────── P8 · 30 restaurantes: la rejilla se llena y el dinero sube
const P8: React.FC<{t: number; d: number}> = ({t, d}) => {
  const nf = 30 * eo(seg(t, 0.3, 3.6));
  const n = Math.floor(nf);
  return (
    <Esc t={t} d={d}>
      <Svg>
        <g style={{filter: BRILLO_B}}>
          {Array.from({length: 30}, (_, i) => (
            <Tienda key={i} x={230 + (i % 6) * 108} y={210 + Math.floor(i / 6) * 76} on={i < n ? Math.max(0.001, clamp((nf - i) / 3)) : 0} />
          ))}
          <T x={500} y={612} size={18} color={GRIS}>
            SU DINERO
          </T>
        </g>
        <g style={{filter: BRILLO_O}}>
          <T x={500} y={685} size={56} w={700} sp={0.02} color={C.oro}>
            {`${miles(49 * n)} €/MES`}
          </T>
        </g>
      </Svg>
    </Esc>
  );
};

// ───────── P9 · Pantalla partida: esfuerzo y dinero, al revés
const Barra: React.FC<{x: number; h: number; oro?: boolean; label: string}> = ({x, h, oro = false, label}) => (
  <g>
    <rect x={x - 32} y={640 - h} width={64} height={Math.max(h, 0)} rx={6} fill={oro ? C.oro : C.hueso} opacity={oro ? 1 : 0.92} />
    <T x={x} y={672} size={14} sp={0.1} color={GRIS}>
      {label}
    </T>
  </g>
);
const P9: React.FC<{t: number; d: number}> = ({t, d}) => {
  const k = eo(seg(t, 0.4, 1.6));
  const k2 = eo(seg(t, 1.4, 2.6));
  return (
    <Esc t={t} d={d}>
      <Svg>
        <line x1={500} y1={200} x2={500} y2={690} stroke={C.hueso} strokeWidth={2.5} strokeDasharray="10 10" opacity={0.45} />
        <g style={{filter: BRILLO_B}}>
          <Peon x={160} y={640} s={0.9} />
          <Ana x={590} y={640} s={0.9} />
          <Barra x={300} h={330 * k} label="ESFUERZO" />
          <Barra x={700} h={60 * k} label="ESFUERZO" />
        </g>
        <g style={{filter: BRILLO_O}}>
          <Barra x={410} h={4 * k2} oro label="DINERO" />
          <Barra x={810} h={330 * k2} oro label="DINERO" />
          <T x={410} y={610} size={26} w={700} sp={0} color={C.oro} op={seg(t, 2.4, 2.7)}>
            0 €
          </T>
          <T x={810} y={290} size={26} w={700} sp={0} color={C.oro} op={seg(t, 2.4, 2.7)}>
            1.470 €
          </T>
        </g>
      </Svg>
      <Pill x={250} y={170} k={seg(t, 0.15, 0.5)} hueca>
        PABLO
      </Pill>
      <Pill x={750} y={170} k={seg(t, 0.25, 0.6)} hueca>
        ANA
      </Pill>
    </Esc>
  );
};

// ───────── P10 · Lo difícil no pone el precio: engranaje tachado
const P10: React.FC<{t: number; d: number}> = ({t, d}) => {
  const x = seg(t, 1.4, 1.9);
  const x2 = seg(t, 1.75, 2.25);
  const apaga = seg(t, 2.2, 2.8);
  return (
    <Esc t={t} d={d}>
      <Svg>
        <g style={{filter: BRILLO_B}}>
          <g opacity={lerp(1, 0.35, apaga)}>
            <Engranaje x={500} y={380} r={118} giro={t * 30 * (1 - apaga)} n={10} />
            <T x={500} y={598} size={18} color={GRIS}>
              HORAS · FUNCIONES · ESFUERZO
            </T>
          </g>
          {[
            [x, 'M 330 210 L 670 550'],
            [x2, 'M 670 210 L 330 550'],
          ].map(([k, dd], i) => (
            <g key={i}>
              <path d={dd as string} stroke={C.negro} strokeWidth={30} strokeLinecap="round" strokeDasharray={481} strokeDashoffset={481 * (1 - (k as number))} opacity={(k as number) > 0 ? 1 : 0} />
              <path d={dd as string} stroke={C.hueso} strokeWidth={16} strokeLinecap="round" strokeDasharray={481} strokeDashoffset={481 * (1 - (k as number))} opacity={(k as number) > 0 ? 1 : 0} />
            </g>
          ))}
        </g>
      </Svg>
    </Esc>
  );
};

// ───────── P11 · Lo pone lo que vale para quien paga: el cliente sonríe, la etiqueta sube
const P11: React.FC<{t: number; d: number}> = ({t, d}) => {
  const sonrie = eo(seg(t, 0.9, 1.5));
  const sube = eio(seg(t, 1.0, 3.6));
  const S = 1.15;
  return (
    <Esc t={t} d={d}>
      <Svg>
        <g style={{filter: BRILLO_B}}>
          {suelo(80, 520)}
          <Peon x={300} y={640} s={S} />
          <g transform={`translate(300 640) scale(${S})`}>
            <circle cx={-8} cy={-121} r={3.2} fill={C.negro} />
            <circle cx={8} cy={-121} r={3.2} fill={C.negro} />
            <path d={`M -10 -110 Q 0 ${lerp(-110, -99, sonrie)} 10 -110`} fill="none" stroke={C.negro} strokeWidth={3.2} strokeLinecap="round" />
          </g>
          <T x={300} y={680} size={16} color={GRIS}>
            QUIEN PAGA
          </T>
          <line x1={700} y1={640} x2={700} y2={200} stroke={C.hueso} strokeWidth={4} strokeLinecap="round" />
          {Array.from({length: 9}, (_, i) => (
            <line key={i} x1={688} y1={640 - i * 55} x2={712} y2={640 - i * 55} stroke={C.hueso} strokeWidth={3} opacity={0.6} />
          ))}
          <T x={700} y={175} size={16} color={GRIS}>
            LO QUE VALE PARA ÉL
          </T>
        </g>
        <g style={{filter: BRILLO_O}}>
          <Etiqueta x={735} y={lerp(590, 270, sube)} s={0.62} texto={`${Math.round(lerp(9, 49, sube))} €/MES`} />
        </g>
      </Svg>
    </Esc>
  );
};

// ───────── P12–P14 · Por qué paga la gente: tiempo, dolor de cabeza, dormir tranquila
const Rayo = () => <path d="M 14 -62 L -32 6 L 0 6 L -14 62 L 34 -8 L 2 -8 Z" fill={C.hueso} strokeLinejoin="round" />;
const Candado = () => (
  <g fill="none" stroke={C.hueso} strokeWidth={7} strokeLinecap="round">
    <path d="M -26 -8 V -30 A 26 26 0 0 1 26 -30 V -8" />
    <rect x={-44} y={-8} width={88} height={70} rx={12} fill={C.negro} />
    <circle cx={0} cy={22} r={7} fill={C.hueso} stroke="none" />
    <line x1={0} y1={26} x2={0} y2={42} strokeWidth={6} />
  </g>
);
const Q12: React.FC<{t: number; d: number; t2: number; t3: number}> = ({t, d, t2, t3}) => {
  const ap = [0.15, t2 + 0.15, t3 + 0.15];
  const actual = t >= t3 ? 2 : t >= t2 ? 1 : 0;
  const LAB = ['TIEMPO', 'DOLOR DE CABEZA', 'TRANQUILIDAD'];
  return (
    <Esc t={t} d={d}>
      <Svg>
        <g style={{filter: BRILLO_B}}>
          {[250, 500, 750].map((x, i) => {
            const k = seg(t, ap[i], ap[i] + 0.45);
            if (k <= 0) {
              return null;
            }
            const op = clamp(k * 1.6) * (i === actual ? 1 : 0.4);
            return (
              <g key={i} opacity={op}>
                <g transform={`translate(${x} 380) scale(${0.8 + 0.2 * back(k)})`}>
                  <circle r={100} fill="none" stroke={C.hueso} strokeWidth={i === actual ? 5 : 3} />
                  {i === 0 ? <Reloj x={0} y={0} r={58} h={3 + t * 0.4} m={t * 360} /> : null}
                  {i === 1 ? <Rayo /> : null}
                  {i === 2 ? <Candado /> : null}
                </g>
                <T x={x} y={530} size={16} sp={0.12}>
                  {LAB[i]}
                </T>
                <T x={x} y={250} size={16} sp={0.12} color={GRIS}>
                  {`${i + 1} / 3`}
                </T>
              </g>
            );
          })}
        </g>
      </Svg>
    </Esc>
  );
};

// ───────── P15–P16 · ¿Qué le quita el sueño a alguien? Una burbuja se enciende en oro.
const Q15: React.FC<{t: number; d: number; t2: number}> = ({t, d, t2}) => {
  const ELEGIDA = 7;
  const oro = seg(t, t2 + 0.3, t2 + 0.9);
  return (
    <Esc t={t} d={d}>
      <Svg>
        <g style={{filter: BRILLO_B}}>
          {Array.from({length: 10}, (_, i) => {
            const x = 200 + (i % 5) * 150;
            const y = i < 5 ? 420 : 690;
            const dim = i === ELEGIDA ? 1 : lerp(1, 0.32, oro);
            return (
              <g key={i} opacity={dim}>
                <Peon x={x} y={y} s={0.55} />
                {i === ELEGIDA ? null : <Burbuja x={x + 34} y={y - 128} k={seg(t, 0.3 + i * 0.14, 0.7 + i * 0.14)} />}
              </g>
            );
          })}
        </g>
        <g style={{filter: oro > 0 ? BRILLO_O : BRILLO_B}}>
          <Burbuja x={200 + 2 * 150 + 34} y={690 - 128} k={seg(t, 0.3 + ELEGIDA * 0.14, 0.7 + ELEGIDA * 0.14)} oro={oro} />
        </g>
      </Svg>
    </Esc>
  );
};

// ───────── P17 · Busca el dolor: Ana con corona
const P17: React.FC<{t: number; d: number}> = ({t, d}) => {
  const cor = seg(t, 0.5, 0.95);
  const dest = seg(t, 0.95, 1.65);
  const n = Math.floor(lerp(0, 10, eo(seg(t, 0.4, 2.4))));
  const S = 1.35;
  const X0 = 440;
  return (
    <Esc t={t} d={d}>
      <Svg>
        <g style={{filter: SOMBRA}}>
          {suelo(140, 860)}
          <Ana x={X0} y={640} s={S} brazos={cor >= 1 ? 'arriba' : 'abajo'} />
        </g>
        <g style={{filter: BRILLO_O}}>
          <path d={CORONA} transform={`translate(${X0} ${640 - (1 - back(cor)) * 260}) scale(${S})`} fill={C.oro} opacity={clamp(cor * 3)} />
          {dest > 0 && dest < 1 ? <circle cx={X0} cy={640 - 150 * S} r={30 + 190 * eo(dest)} fill="none" stroke={C.oro} strokeWidth={5} opacity={0.8 * (1 - dest)} /> : null}
          {n > 0 ? <Pila x={650} y={640} n={n} w={90} /> : null}
          <T x={650} y={440 - n * 4} size={34} w={700} sp={0.02} color={C.oro} op={seg(t, 0.6, 1.0)}>
            {`${miles(lerp(0, 1470, eo(seg(t, 0.4, 2.4))))} €/MES`}
          </T>
        </g>
      </Svg>
    </Esc>
  );
};

// ───────── Composición
const ESCENAS: React.FC<{t: number; d: number}>[] = [P1, P2, P3, P4, P5, P6, P7, P8, P9, P10, P11];
export const Ley004: React.FC<Ley004Props> = ({escenas: e}) => {
  const frame = useCurrentFrame();
  const {fps, height} = useVideoConfig();
  const st = useStage();
  const t = frame / fps;
  const E = (i: number, j = i + 1) => ({t: t - e[i], d: e[j] - e[i]});
  const visLey = Math.min(seg(t, 0.15, 0.5), 1 - seg(t, e[17] - 0.3, e[17] - 0.05));
  const tc = t - e[17];
  const fin = E(16, 17);
  const tes = seg(fin.t, 0.2, 0.8);
  return (
    <Fondo focoX={0.5} focoY={st.v ? 0.55 : 0.6}>
      {ESCENAS.map((S, i) => (
        <S key={i} {...E(i)} />
      ))}
      <Q12 {...E(11, 14)} t2={e[12] - e[11]} t3={e[13] - e[11]} />
      <Q15 {...E(14, 16)} t2={e[15] - e[14]} />
      <P17 {...fin} />
      <AbsoluteFill>
        {TEXTOS.map((tx, i) => (
          <Rotulo key={i} texto={tx} {...E(i)} ya={i === 0 ? 0.5 : 0} />
        ))}
        {fin.t >= 0 && fin.t < fin.d ? (
          <div
            style={{
              position: 'absolute',
              left: 0,
              right: 0,
              top: st.v ? height * 0.19 : height * 0.08,
              textAlign: 'center',
              fontFamily: cinzel,
              fontWeight: 700,
              fontSize: (st.v ? 84 : 74) * st.u,
              lineHeight: 1.15,
              letterSpacing: `${lerp(0.2, 0.08, eo(tes))}em`,
              color: C.hueso,
              opacity: tes * (1 - seg(fin.t, fin.d - 0.2, fin.d)),
              textShadow: '0 0 26px rgba(242,239,230,0.4)',
            }}
          >
            BUSCA EL DOLOR,
            <br />
            NO LA{st.v ? <br /> : ' '}DIFICULTAD.
          </div>
        ) : null}
        <div style={st.v ? {position: 'absolute', left: 0, right: 0, top: height * 0.115, textAlign: 'center', opacity: visLey} : {position: 'absolute', left: st.width * 0.035, top: height * 0.06, opacity: visLey}}>
          <Pildora u={st.u} hueca>
            LEY 04
          </Pildora>
        </div>
      </AbsoluteFill>
      {tc >= 0 ? (
        <AbsoluteFill style={{opacity: seg(tc, 0, 0.15)}}>
          <Cierre fondo={false} desde={Math.round(e[17] * fps)} />
          <div style={{position: 'absolute', left: 0, right: 0, top: st.v ? height * 0.66 : height * 0.8, textAlign: 'center', opacity: seg(tc, 3.0, 3.4)}}>
            <Pildora u={st.u * 1.05}>LEY 05 · MAÑANA</Pildora>
          </div>
        </AbsoluteFill>
      ) : null}
    </Fondo>
  );
};
