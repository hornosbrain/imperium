import React from 'react';
import {AbsoluteFill, useCurrentFrame, useVideoConfig} from 'remotion';
import {Cierre} from '../marca/Cierre';
import {Fondo} from '../marca/Fondo';
import {Moneda, Peon, Pila} from '../marca/Peon';
import {miles, Pildora} from '../marca/Rotulos';
import {C, cinzel, clamp, sora} from '../marca/tokens';
import {BRILLO_B, BRILLO_O, Esc, Maquina, Pill, Svg, T, back, eio, eo, lerp, seg, useStage} from './kit';

// LEY 03 · El que más falla, gana — SIN VOZ: el texto en pantalla es el guion (guiones/003_el_que_mas_falla.md).
// Tiempos fijos en videos/003_el_que_mas_falla/props.json (los usa también el sonido).

export type Ley003Props = {escenas: number[]; durationInFrames: number};
export const LEY003_DEF: Ley003Props = {
  escenas: [0, 4.5, 8, 12, 16, 20, 24, 29, 33, 37, 41, 46, 50, 54, 59, 63, 67, 72, 76],
  durationInFrames: 2421,
};

// * = palabra resaltada (fondo hueso). Las seguidas se juntan en un solo resalte.
const TEXTOS = [
  '¿POR QUÉ EL QUE SUSPENDÍA ACABÓ GANANDO MÁS QUE TODA SU CLASE?',
  'Porque el dinero no premia al más listo.',
  'Premia al que pierde el *miedo *a *fallar.',
  'En el colegio, cada error te bajaba la nota.',
  'Así que aprendiste a no fallar.',
  'Fuera del colegio, la regla se da la vuelta.',
  'Nadie cuenta tus errores. Solo cuentan *lo *que *funciona.',
  'Lucía abre su primera tienda online.',
  'Producto 1: 0 ventas.',
  'Producto 2: nadie lo mira.',
  'Producto 3: 4 ventas. No sabe por qué.',
  'Cada intento le enseña qué quiere la gente.',
  'Fallar solo sale caro *si *paras.',
  'Si sigues, cada fallo se convierte en información.',
  '10 intentos = 10 lecciones.',
  'Expediente perfecto = 0 lecciones.',
  'Fallar no es el precio de equivocarte. Es el precio de *descubrir *lo *que *funciona.',
];

const GRIS = C.gris;
const SOMBRA = 'drop-shadow(0 0 10px rgba(11,11,12,0.9)) ' + BRILLO_B;
const CORONA = 'M -19 -141 L -19 -162 L -9 -152 L 0 -167 L 9 -152 L 19 -162 L 19 -141 Z';
const suelo = (x1: number, x2: number, y = 640, op = 0.55) => (
  <line x1={x1} y1={y} x2={x2} y2={y} stroke={C.hueso} strokeWidth={3} strokeDasharray="14 12" opacity={op} />
);
const eur = (n: number) => `${miles(n)} €`;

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
const Birrete: React.FC<{x: number; y: number; s: number; color?: string; op?: number}> = ({x, y, s, color = C.hueso, op = 1}) => (
  <g transform={`translate(${x} ${y}) scale(${s})`} opacity={op}>
    <path d="M -36 -139 L 0 -152 L 36 -139 L 0 -126 Z" fill={color} />
    <path d="M 0 -139 L 28 -132 L 28 -112" fill="none" stroke={color} strokeWidth={3} strokeLinecap="round" />
  </g>
);
const Lucia: React.FC<{x: number; y: number; s?: number; brazos?: 'abajo' | 'arriba'; op?: number}> = ({x, y, s = 1, brazos = 'abajo', op = 1}) => (
  <g opacity={op}>
    <circle cx={x - 24 * s} cy={y - 112 * s} r={10 * s} fill={C.hueso} />
    <Peon x={x} y={y} s={s} brazos={brazos} />
  </g>
);
const Carta: React.FC<{x: number; y: number; w: number; h: number; letra: string; size?: number; rot?: number; op?: number}> = ({x, y, w, h, letra, size = 40, rot = 0, op = 1}) => (
  <g transform={`translate(${x} ${y}) rotate(${rot})`} opacity={op}>
    <rect x={-w / 2} y={-h / 2} width={w} height={h} rx={6} fill={C.negro} stroke={C.hueso} strokeWidth={3} />
    <text x={0} y={size * 0.36} textAnchor="middle" fontFamily={sora} fontWeight={700} fontSize={size} fill={C.hueso}>
      {letra}
    </text>
  </g>
);
const Bombilla: React.FC<{x: number; y: number; on: number; s?: number}> = ({x, y, on, s = 1}) => (
  <g transform={`translate(${x} ${y}) scale(${s * (1 + 0.12 * Math.sin(Math.PI * clamp(on)))})`}>
    {on > 0 ? <circle r={70} fill={C.hueso} opacity={0.08 * on} /> : null}
    <circle cy={-18} r={34} fill={C.hueso} fillOpacity={0.88 * on} stroke={on > 0 ? C.hueso : GRIS} strokeWidth={3.5} strokeDasharray={on > 0 ? undefined : '8 7'} />
    <rect x={-15} y={14} width={30} height={22} rx={4} fill="none" stroke={on > 0 ? C.hueso : GRIS} strokeWidth={3.5} />
    <line x1={-15} y1={25} x2={15} y2={25} stroke={on > 0 ? C.hueso : GRIS} strokeWidth={2.5} />
  </g>
);
// salto de un punto a otro (k 0..1) con arco
const salto = (a: {x: number; y: number}, b: {x: number; y: number}, k: number, h = 50) => ({x: lerp(a.x, b.x, eio(k)), y: lerp(a.y, b.y, eio(k)) - h * Math.sin(Math.PI * k)});

// ───────── P1 · Gancho: toda la clase en gris, el de las tres F sube a 289.431 €
const XS = [140, 320, 500, 680, 860];
const P1: React.FC<{t: number; d: number}> = ({t, d}) => {
  const gris = eio(seg(t, 0.9, 1.8));
  const val = lerp(4200, 289431, Math.pow(eo(seg(t, 0, 3.4)), 1.3));
  return (
    <Esc t={t} d={d} sinEntrada>
      <Svg>
        <g style={{filter: BRILLO_B}}>
          {suelo(20, 980)}
          {XS.map((x, i) =>
            i === 2 ? null : (
              <g key={i} opacity={lerp(1, 0.32, gris)}>
                <Peon x={x} y={640} s={0.9} />
                <Birrete x={x} y={640} s={0.9} />
                <T x={x} y={440} size={26} w={700} sp={0.02} color={GRIS} op={gris}>
                  0 €
                </T>
              </g>
            ),
          )}
          <g style={{filter: SOMBRA}}>
            <Peon x={500} y={640} s={0.9} />
            <Birrete x={500} y={640} s={0.9} />
          </g>
          {[0, 1, 2].map((i) => (
            <Carta key={i} x={572 + i * 4} y={600 - i * 30} w={44} h={52} letra="F" size={30} rot={-8 + i * 7} />
          ))}
        </g>
        <g style={{filter: BRILLO_O}}>
          <T x={500} y={410} size={58} w={700} sp={0.02} color={C.oro}>
            {eur(val)}
          </T>
        </g>
      </Svg>
    </Esc>
  );
};

// ───────── P2 · El dinero no premia al más listo
const P2: React.FC<{t: number; d: number}> = ({t, d}) => (
  <Esc t={t} d={d}>
    <Svg>
      <g style={{filter: BRILLO_B}}>
        {suelo(120, 880)}
        <Peon x={360} y={640} s={1.15} />
        <Birrete x={360} y={640} s={1.15} />
        <g transform={`translate(600 430) scale(${0.85 + 0.15 * back(seg(t, 0.15, 0.55))})`} opacity={seg(t, 0.15, 0.45)}>
          <rect x={-110} y={-140} width={220} height={280} rx={14} fill={C.negro} stroke={C.hueso} strokeWidth={4} />
          <T x={0} y={-96} size={18} color={GRIS}>
            BOLETÍN
          </T>
          {[0, 1, 2].map((i) => (
            <g key={i}>
              <rect x={-80} y={-66 + i * 62} width={90} height={10} rx={5} fill={GRIS} />
              <T x={60} y={-52 + i * 62} size={30} w={700} sp={0}>
                10
              </T>
            </g>
          ))}
        </g>
        <T x={360} y={360} size={34} w={700} sp={0.02} color={GRIS} op={seg(t, 1.2, 1.6)}>
          0 €
        </T>
      </g>
    </Svg>
  </Esc>
);

// ───────── P3 · Las F se vuelven escalones
const escalon = (i: number) => ({x: 300 + i * 130, top: 640 - 110 * (i + 1)});
const P3: React.FC<{t: number; d: number}> = ({t, d}) => {
  const pts = [{x: 210, y: 640}, ...[0, 1, 2].map((i) => ({x: escalon(i).x + 65, y: escalon(i).top}))];
  let p = pts[0];
  for (let i = 0; i < 3; i++) {
    const k = seg(t, 1.5 + i * 0.5, 1.9 + i * 0.5);
    if (k > 0) {
      p = salto(pts[i], pts[i + 1], k, 60);
    }
  }
  const llega = seg(t, 2.9, 3.3);
  return (
    <Esc t={t} d={d}>
      <Svg>
        <g style={{filter: BRILLO_B}}>
          {suelo(60, 940)}
          {[0, 1, 2].map((i) => {
            const e = escalon(i);
            const k = eo(seg(t, 0.2 + i * 0.22, 0.7 + i * 0.22));
            const h = (640 - e.top) * k;
            return (
              <g key={i}>
                <rect x={e.x} y={640 - h} width={130} height={h} fill={C.negro} stroke={C.hueso} strokeWidth={3.5} />
                <T x={e.x + 65} y={640 - h + 62} size={44} w={700} sp={0} op={k}>
                  F
                </T>
              </g>
            );
          })}
          <Peon x={p.x} y={p.y} s={0.85} brazos={llega >= 1 ? 'arriba' : 'abajo'} />
        </g>
        <g style={{filter: BRILLO_O}}>
          <Moneda x={790} y={250 + 8 * Math.sin(t * 2.4)} r={38 + 8 * Math.sin(Math.PI * llega)} giro={10 * Math.sin(t * 1.8)} />
        </g>
      </Svg>
    </Esc>
  );
};

// ───────── P4 · Cada error te bajaba la nota
const P4: React.FC<{t: number; d: number}> = ({t, d}) => {
  const xs = [0.9, 1.7, 2.5].map((a) => seg(t, a, a + 0.2));
  const nota = 10 - xs.filter((k) => k >= 1).length;
  return (
    <Esc t={t} d={d}>
      <Svg>
        <g style={{filter: BRILLO_B}}>
          <rect x={250} y={230} width={500} height={380} rx={18} fill={C.negro} stroke={C.hueso} strokeWidth={4} />
          <T x={500} y={285} size={20} color={GRIS}>
            ERROR = −1
          </T>
          <line x1={500} y1={315} x2={500} y2={580} stroke={C.hueso} strokeWidth={2} opacity={0.3} />
          {xs.map((k, i) => (
            <g key={i}>
              <rect x={290} y={340 + i * 80} width={110} height={12} rx={6} fill={GRIS} />
              <g transform={`translate(450 ${346 + i * 80}) scale(${back(k)})`} opacity={k > 0 ? 1 : 0}>
                <path d="M -16 -16 L 16 16 M 16 -16 L -16 16" stroke={C.hueso} strokeWidth={6} strokeLinecap="round" />
              </g>
            </g>
          ))}
          <T x={625} y={360} size={18} color={GRIS}>
            NOTA
          </T>
          <T x={625} y={500} size={130} w={700} sp={0}>
            {`${nota}`}
          </T>
        </g>
      </Svg>
    </Esc>
  );
};

// ───────── P5 · Aprendiste a no fallar: esconde el papel
const P5: React.FC<{t: number; d: number}> = ({t, d}) => {
  const arruga = eio(seg(t, 1.1, 1.6));
  const va = eio(seg(t, 1.7, 2.5));
  const bx = lerp(610, 470, va);
  const by = lerp(500, 545, va);
  return (
    <Esc t={t} d={d}>
      <Svg>
        <g style={{filter: BRILLO_B}}>
          {suelo(240, 760)}
          <g transform={`translate(${bx} ${by})`}>
            <g transform={`scale(${1 - arruga}) rotate(${-8 + 20 * arruga})`} opacity={1 - arruga}>
              <rect x={-55} y={-70} width={110} height={140} rx={6} fill={C.negro} stroke={C.hueso} strokeWidth={3} />
              <text x={0} y={22} textAnchor="middle" fontFamily={sora} fontWeight={700} fontSize={64} fill={C.hueso}>
                F
              </text>
            </g>
            <path d="M -26 -6 L -14 -24 L 6 -27 L 22 -14 L 27 6 L 14 24 L -6 26 L -24 14 Z M -14 -24 L 0 -4 L 22 -14 M 0 -4 L -6 26" fill={C.negro} stroke={C.hueso} strokeWidth={3} strokeLinejoin="round" transform={`scale(${arruga})`} opacity={arruga} />
          </g>
          <Peon x={500} y={640} s={1.2} inclinacion={-4 * va} />
          {va > 0 && va < 1
            ? [0, 1].map((i) => <line key={i} x1={620 - i * 10} y1={515 + i * 26} x2={660 - i * 10} y2={515 + i * 26} stroke={C.hueso} strokeWidth={3} strokeLinecap="round" opacity={0.5 * Math.sin(Math.PI * va)} />)
            : null}
        </g>
      </Svg>
    </Esc>
  );
};

// ───────── P6 · La regla se da la vuelta
const P6: React.FC<{t: number; d: number}> = ({t, d}) => {
  const k = eio(seg(t, 1.1, 2.0));
  const sy = Math.cos(Math.PI * k);
  const atras = k > 0.5;
  return (
    <Esc t={t} d={d}>
      <Svg>
        <g style={{filter: BRILLO_B}}>
          {suelo(120, 880)}
          <line x1={500} y1={640} x2={500} y2={395} stroke={C.hueso} strokeWidth={6} strokeLinecap="round" />
          <g transform={`translate(500 320) scale(1 ${Math.max(0.02, Math.abs(sy))})`}>
            <rect x={-220} y={-75} width={440} height={150} rx={16} fill={atras ? C.hueso : C.negro} stroke={C.hueso} strokeWidth={4} />
            <T x={0} y={atras ? 16 : 18} size={atras ? 34 : 50} w={700} sp={0.06} color={atras ? C.negro : C.hueso}>
              {atras ? 'ERROR = APRENDES' : 'ERROR = −1'}
            </T>
          </g>
          <Peon x={230} y={640} s={0.9} />
        </g>
      </Svg>
    </Esc>
  );
};

// ───────── P7 · Marcador doble: errores (con telaraña) · lo que funciona
const Telarana: React.FC<{x: number; y: number}> = ({x, y}) => {
  const angs = [0, 22, 45, 68, 90].map((a) => (a * Math.PI) / 180);
  return (
    <g stroke={GRIS} strokeWidth={1.6} fill="none" opacity={0.8}>
      {angs.map((a, i) => (
        <line key={i} x1={x} y1={y} x2={x + Math.cos(a) * 95} y2={y + Math.sin(a) * 95} />
      ))}
      {[30, 55, 80].map((r) => (
        <polyline key={r} points={angs.map((a) => `${x + Math.cos(a) * r},${y + Math.sin(a) * r}`).join(' ')} />
      ))}
    </g>
  );
};
const P7: React.FC<{t: number; d: number}> = ({t, d}) => {
  const on = seg(t, 1.8, 2.2);
  const n = [2.3, 3.0, 3.7].filter((a) => t >= a).length;
  return (
    <Esc t={t} d={d}>
      <Svg>
        <g style={{filter: BRILLO_B}}>
          <g opacity={0.4}>
            <rect x={90} y={250} width={370} height={310} rx={18} fill={C.negro} stroke={GRIS} strokeWidth={3} />
            <Telarana x={92} y={252} />
            <T x={275} y={310} size={20} color={GRIS}>
              ERRORES
            </T>
            <T x={275} y={470} size={110} w={700} sp={0} color={GRIS}>
              —
            </T>
          </g>
          <g opacity={lerp(0.4, 1, on)}>
            <rect x={540} y={250} width={370} height={310} rx={18} fill={C.negro} stroke={on > 0.5 ? C.hueso : GRIS} strokeWidth={on > 0.5 ? 5 : 3} />
            <T x={725} y={310} size={20} color={on > 0.5 ? C.hueso : GRIS}>
              LO QUE FUNCIONA
            </T>
            <T x={725} y={480} size={130} w={700} sp={0} color={on > 0.5 ? C.hueso : GRIS}>
              {`${n}`}
            </T>
          </g>
        </g>
      </Svg>
    </Esc>
  );
};

// ───────── P8 · Lucía abre su tienda
const P8: React.FC<{t: number; d: number}> = ({t, d}) => {
  const pc = back(seg(t, 0.3, 0.8));
  return (
    <Esc t={t} d={d}>
      <Svg>
        <g style={{filter: BRILLO_B}}>
          {suelo(80, 920)}
          <Lucia x={250} y={640} s={1.15} />
          <g transform={`translate(640 600) scale(${0.85 + 0.15 * pc})`} opacity={clamp(pc * 1.5)}>
            <path d="M -210 0 L 210 0 L 185 -26 L -185 -26 Z" fill={C.negro} stroke={C.hueso} strokeWidth={4} strokeLinejoin="round" />
            <rect x={-175} y={-266} width={350} height={234} rx={12} fill={C.negro} stroke={C.hueso} strokeWidth={4} />
            <rect x={-175} y={-266} width={350} height={44} rx={12} fill={C.hueso} />
            <T x={0} y={-236} size={18} w={700} color={C.negro}>
              MI TIENDA
            </T>
            {[0, 1, 2].map((i) => (
              <rect key={i} x={-150 + i * 105} y={-200} width={90} height={90} rx={8} fill="none" stroke={GRIS} strokeWidth={2.5} strokeDasharray="8 7" />
            ))}
            <T x={0} y={-62} size={17} color={GRIS}>
              0 PEDIDOS
            </T>
          </g>
        </g>
      </Svg>
      <Pill x={250} y={410} k={seg(t, 0.2, 0.55)} hueca>
        LUCÍA
      </Pill>
    </Esc>
  );
};

// ───────── P9–P11 · Producto 1, 2 y 3
const P9: React.FC<{t: number; d: number; t2: number; t3: number}> = ({t, d, t2, t3}) => {
  const ap = [0.15, t2 + 0.15, t3 + 0.15];
  const actual = t >= t3 ? 2 : t >= t2 ? 1 : 0;
  const lx = actual === 0 ? 250 : actual === 1 ? lerp(250, 500, eio(seg(t, t2, t2 + 0.8))) : lerp(500, 750, eio(seg(t, t3, t3 + 0.8)));
  const andando = (t > t2 && t < t2 + 0.8) || (t > t3 && t < t3 + 0.8);
  return (
    <Esc t={t} d={d}>
      <Svg>
        <g style={{filter: BRILLO_B}}>
          {suelo(80, 920, 700)}
          {[250, 500, 750].map((x, i) => {
            const k = seg(t, ap[i], ap[i] + 0.4);
            const op = clamp(k * 1.6) * (i === actual ? 1 : 0.42);
            return (
              <g key={i} transform={`translate(${x} 400) scale(${0.85 + 0.15 * back(k)})`} opacity={op}>
                <rect x={-100} y={-140} width={200} height={260} rx={16} fill={C.negro} stroke={C.hueso} strokeWidth={4} />
                <T x={0} y={-100} size={17} color={GRIS}>
                  {`PRODUCTO ${i + 1}`}
                </T>
                {i === 0 ? (
                  <>
                    <T x={0} y={40} size={110} w={700} sp={0}>
                      0
                    </T>
                    <T x={0} y={100} size={16} color={GRIS}>
                      VENTAS
                    </T>
                  </>
                ) : null}
                {i === 1
                  ? [0, 1, 2].map((j) => {
                      const ph = (t * 0.6 + j * 0.33) % 1;
                      return (
                        <T key={j} x={-30 + j * 26 + ph * 10} y={40 - j * 30 - ph * 20} size={34 + j * 10} w={700} sp={0} op={0.4 + 0.6 * Math.sin(Math.PI * ph)}>
                          z
                        </T>
                      );
                    })
                  : null}
                {i === 1 ? (
                  <T x={0} y={100} size={16} color={GRIS}>
                    0 VISITAS
                  </T>
                ) : null}
                {i === 2 ? (
                  <>
                    <T x={0} y={100} size={16} color={GRIS}>
                      VENTAS
                    </T>
                    <T x={62} y={-30} size={56} w={700} sp={0} op={seg(t, ap[2] + 1.6, ap[2] + 1.9)}>
                      ?
                    </T>
                  </>
                ) : null}
              </g>
            );
          })}
          <Lucia x={lx} y={700 + (andando ? -6 * Math.abs(Math.sin(t * 11)) : 0)} s={0.5} />
        </g>
        <g style={{filter: BRILLO_O}} opacity={seg(t, ap[2] + 0.2, ap[2] + 0.5)}>
          <T x={750} y={455} size={110} w={700} sp={0} color={C.oro}>
            4
          </T>
        </g>
      </Svg>
    </Esc>
  );
};

// ───────── P12 · Puzle: 3 piezas de 8
const P12: React.FC<{t: number; d: number}> = ({t, d}) => {
  const llenas = [1, 4, 6];
  return (
    <Esc t={t} d={d}>
      <Svg>
        <g style={{filter: BRILLO_B}}>
          {Array.from({length: 8}, (_, i) => {
            const x = 265 + (i % 4) * 120;
            const y = 260 + Math.floor(i / 4) * 120;
            const j = llenas.indexOf(i);
            const k = j < 0 ? 0 : seg(t, 0.7 + j * 0.8, 1.0 + j * 0.8);
            return (
              <g key={i} transform={`translate(${x + 55} ${y + 55}) scale(${1 + 0.1 * Math.sin(Math.PI * k)})`}>
                <rect x={-55} y={-55} width={110} height={110} rx={10} fill={C.hueso} fillOpacity={0.9 * k} stroke={k > 0 ? C.hueso : GRIS} strokeWidth={3} strokeDasharray={k > 0 ? undefined : '9 8'} />
                <circle cx={55} cy={0} r={14} fill={k > 0 ? C.hueso : C.negro} stroke={k > 0 ? C.hueso : GRIS} strokeWidth={3} strokeDasharray={k > 0 ? undefined : '6 6'} opacity={i % 4 === 3 ? 0 : 1} />
              </g>
            );
          })}
          <T x={500} y={560} size={24} w={700} op={seg(t, 2.5, 2.9)}>
            3 DE 8
          </T>
          <T x={500} y={600} size={17} color={GRIS} op={seg(t, 2.5, 2.9)}>
            QUÉ QUIERE LA GENTE
          </T>
        </g>
      </Svg>
    </Esc>
  );
};

// ───────── P13 · Velocímetro: el coste del fallo baja a 0 mientras camina
const P13: React.FC<{t: number; d: number}> = ({t, d}) => {
  const v = lerp(0.88, 0, eio(seg(t, 0.6, 3.2)));
  const a = Math.PI - v * Math.PI;
  const CX = 500;
  const CY = 470;
  const px = lerp(140, 860, seg(t, 0.1, d));
  return (
    <Esc t={t} d={d}>
      <Svg>
        <g style={{filter: BRILLO_B}}>
          <path d={`M ${CX - 200} ${CY} A 200 200 0 0 1 ${CX + 200} ${CY}`} fill="none" stroke={C.hueso} strokeWidth={5} strokeLinecap="round" />
          {Array.from({length: 9}, (_, i) => {
            const aa = Math.PI - (i / 8) * Math.PI;
            return <line key={i} x1={CX + Math.cos(aa) * 172} y1={CY - Math.sin(aa) * 172} x2={CX + Math.cos(aa) * 190} y2={CY - Math.sin(aa) * 190} stroke={C.hueso} strokeWidth={3} opacity={0.6} />;
          })}
          <line x1={CX} y1={CY} x2={CX + Math.cos(a) * 160} y2={CY - Math.sin(a) * 160} stroke={C.hueso} strokeWidth={6} strokeLinecap="round" />
          <circle cx={CX} cy={CY} r={14} fill={C.hueso} />
          <T x={CX} y={CY + 50} size={18} color={GRIS}>
            COSTE DEL FALLO
          </T>
          {suelo(60, 940, 700)}
          <Peon x={px} y={700 - 6 * Math.abs(Math.sin(t * 8))} s={0.55} inclinacion={6} />
        </g>
        <g style={{filter: BRILLO_O}}>
          <T x={CX} y={CY - 60} size={44} w={700} sp={0.02} color={C.oro}>
            {eur(Math.round((v * 600) / 10) * 10)}
          </T>
        </g>
      </Svg>
    </Esc>
  );
};

// ───────── P14 · Cinta: entran fallos (X), salen lecciones
const P14: React.FC<{t: number; d: number}> = ({t, d}) => {
  const MS = 0.72;
  const boca = {x: 500 + 198 * MS, y: 640 - 27 * MS};
  return (
    <Esc t={t} d={d}>
      <Svg>
        <g style={{filter: BRILLO_B}}>
          <line x1={40} y1={655} x2={960} y2={655} stroke={C.hueso} strokeWidth={4} />
          <line x1={40} y1={667} x2={960} y2={667} stroke={C.hueso} strokeWidth={4} strokeDasharray="6 20" strokeDashoffset={-t * 120} opacity={0.6} />
          {Array.from({length: 7}, (_, i) => {
            const p = seg(t, i * 0.7, i * 0.7 + 1.6);
            return p > 0 && p < 1 ? (
              <g key={i} transform={`translate(${lerp(40, 385, p)} 620)`} opacity={1 - seg(p, 0.85, 1)}>
                <path d="M -16 -16 L 16 16 M 16 -16 L -16 16" stroke={GRIS} strokeWidth={6} strokeLinecap="round" />
              </g>
            ) : null;
          })}
          <Maquina x={500} y={640} s={MS} giro={t * 180} />
          {Array.from({length: 6}, (_, i) => {
            const p = seg(t, 1.3 + i * 0.7, 1.3 + i * 0.7 + 1.4);
            return p > 0 && p < 1 ? (
              <g key={i} transform={`translate(${lerp(boca.x, 960, p)} ${boca.y - 8})`} opacity={seg(p, 0, 0.1) * (1 - seg(p, 0.9, 1))}>
                <circle r={20} fill={C.hueso} />
                <text x={0} y={8} textAnchor="middle" fontFamily={sora} fontWeight={700} fontSize={24} fill={C.negro}>
                  i
                </text>
              </g>
            ) : null;
          })}
          <T x={210} y={720} size={17} color={GRIS}>
            FALLOS
          </T>
          <T x={830} y={720} size={17}>
            INFORMACIÓN
          </T>
        </g>
      </Svg>
    </Esc>
  );
};

// ───────── P15 · 10 intentos = 10 lecciones
const P15: React.FC<{t: number; d: number}> = ({t, d}) => (
  <Esc t={t} d={d}>
    <Svg>
      <g style={{filter: BRILLO_B}}>
        {Array.from({length: 10}, (_, i) => (
          <Bombilla key={i} x={260 + (i % 5) * 120} y={330 + Math.floor(i / 5) * 180} on={seg(t, 0.5 + i * 0.22, 0.7 + i * 0.22)} />
        ))}
      </g>
    </Svg>
  </Esc>
);

// ───────── P16 · Expediente perfecto = 0 lecciones
const P16: React.FC<{t: number; d: number}> = ({t, d}) => (
  <Esc t={t} d={d}>
    <Svg>
      <g style={{filter: BRILLO_B}}>
        {suelo(120, 400)}
        <Peon x={250} y={640} s={1.1} />
        <Birrete x={250} y={640} s={1.1} />
        <Carta x={330} y={520} w={70} h={86} letra="10" size={30} rot={6} />
        {Array.from({length: 10}, (_, i) => (
          <Bombilla key={i} x={500 + (i % 5) * 95} y={340 + Math.floor(i / 5) * 150} on={0} s={0.78} />
        ))}
        <T x={690} y={640} size={26} w={700} op={seg(t, 1.0, 1.4)}>
          0 LECCIONES
        </T>
      </g>
    </Svg>
  </Esc>
);

// ───────── P17 · La pizarra con la F es una puerta al mundo real
const P17: React.FC<{t: number; d: number}> = ({t, d}) => {
  const abre = eio(seg(t, 2.2, 3.4));
  const px = lerp(250, 470, eio(seg(t, 3.6, 4.8)));
  return (
    <Esc t={t} d={d}>
      <Svg>
        <defs>
          <radialGradient id="luz17" cx="50%" cy="60%" r="70%">
            <stop offset="0%" stopColor={C.hueso} stopOpacity={0.95} />
            <stop offset="100%" stopColor={C.hueso} stopOpacity={0.35} />
          </radialGradient>
        </defs>
        <path d={`M 400 640 L 600 640 L ${600 + 160 * abre} 760 L ${400 - 160 * abre} 760 Z`} fill={C.hueso} opacity={0.14 * abre} />
        <g style={{filter: BRILLO_B}}>
          {suelo(60, 940)}
          <rect x={400} y={260} width={200} height={380} fill="url(#luz17)" opacity={abre} />
          <rect x={394} y={254} width={212} height={386} fill="none" stroke={C.hueso} strokeWidth={5} />
          <g transform={`translate(400 0) scale(${lerp(1, 0.12, abre)} 1)`}>
            <rect x={0} y={260} width={200} height={380} fill={C.negro} stroke={C.hueso} strokeWidth={4} />
            <rect x={16} y={276} width={168} height={260} fill="none" stroke={C.hueso} strokeWidth={2} opacity={0.6} />
            <text x={100} y={440} textAnchor="middle" fontFamily={sora} fontWeight={700} fontSize={120} fill={C.hueso}>
              F
            </text>
            <circle cx={178} cy={470} r={7} fill={C.hueso} />
          </g>
          <T x={500} y={225} size={22} w={700} op={seg(t, 2.6, 3.1)}>
            MUNDO REAL
          </T>
          <Peon x={px} y={640} s={0.85} opacity={1 - seg(t, 4.6, 4.9)} />
        </g>
      </Svg>
    </Esc>
  );
};

// ───────── P18 · Falla más rápido: Lucía con corona
const P18: React.FC<{t: number; d: number}> = ({t, d}) => {
  const cor = seg(t, 0.5, 0.95);
  const dest = seg(t, 0.95, 1.65);
  const n = Math.floor(lerp(0, 12, eo(seg(t, 0.4, 2.6))));
  const S = 1.35;
  const X0 = 440;
  return (
    <Esc t={t} d={d}>
      <Svg>
        <g style={{filter: SOMBRA}}>
          {suelo(140, 860)}
          <Lucia x={X0} y={640} s={S} brazos={cor >= 1 ? 'arriba' : 'abajo'} />
        </g>
        <g style={{filter: BRILLO_O}}>
          <path d={CORONA} transform={`translate(${X0} ${640 - (1 - back(cor)) * 260}) scale(${S})`} fill={C.oro} opacity={clamp(cor * 3)} />
          {dest > 0 && dest < 1 ? <circle cx={X0} cy={640 - 150 * S} r={30 + 190 * eo(dest)} fill="none" stroke={C.oro} strokeWidth={5} opacity={0.8 * (1 - dest)} /> : null}
          {n > 0 ? <Pila x={650} y={640} n={n} w={90} /> : null}
          <T x={650} y={430 - n * 4} size={34} w={700} sp={0.02} color={C.oro} op={seg(t, 0.6, 1.0)}>
            {`${miles(lerp(0, 2860, eo(seg(t, 0.4, 2.6))))} €/MES`}
          </T>
        </g>
      </Svg>
    </Esc>
  );
};

// ───────── Composición
const ESCENAS: React.FC<{t: number; d: number}>[] = [P1, P2, P3, P4, P5, P6, P7, P8];
export const Ley003: React.FC<Ley003Props> = ({escenas: e}) => {
  const frame = useCurrentFrame();
  const {fps, height} = useVideoConfig();
  const st = useStage();
  const t = frame / fps;
  const E = (i: number, j = i + 1) => ({t: t - e[i], d: e[j] - e[i]});
  const visLey = Math.min(seg(t, 0.15, 0.5), 1 - seg(t, e[18] - 0.3, e[18] - 0.05));
  const tc = t - e[18];
  const fin = E(17, 18);
  const tes = seg(fin.t, 0.2, 0.8);
  return (
    <Fondo focoX={0.5} focoY={st.v ? 0.55 : 0.6}>
      {ESCENAS.map((S, i) => (
        <S key={i} {...E(i)} />
      ))}
      <P9 {...E(8, 11)} t2={e[9] - e[8]} t3={e[10] - e[8]} />
      <P12 {...E(11)} />
      <P13 {...E(12)} />
      <P14 {...E(13)} />
      <P15 {...E(14)} />
      <P16 {...E(15)} />
      <P17 {...E(16)} />
      <P18 {...fin} />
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
              top: st.v ? height * 0.2 : height * 0.09,
              textAlign: 'center',
              fontFamily: cinzel,
              fontWeight: 700,
              fontSize: (st.v ? 96 : 84) * st.u,
              lineHeight: 1.15,
              letterSpacing: `${lerp(0.24, 0.1, eo(tes))}em`,
              color: C.hueso,
              opacity: tes * (1 - seg(fin.t, fin.d - 0.2, fin.d)),
              textShadow: '0 0 26px rgba(242,239,230,0.4)',
            }}
          >
            FALLA MÁS{st.v ? <br /> : ' '}RÁPIDO.
          </div>
        ) : null}
        <div style={st.v ? {position: 'absolute', left: 0, right: 0, top: height * 0.115, textAlign: 'center', opacity: visLey} : {position: 'absolute', left: st.width * 0.035, top: height * 0.06, opacity: visLey}}>
          <Pildora u={st.u} hueca>
            LEY 03
          </Pildora>
        </div>
      </AbsoluteFill>
      {tc >= 0 ? (
        <AbsoluteFill style={{opacity: seg(tc, 0, 0.15)}}>
          <Cierre fondo={false} desde={Math.round(e[18] * fps)} />
          <div style={{position: 'absolute', left: 0, right: 0, top: st.v ? height * 0.66 : height * 0.8, textAlign: 'center', opacity: seg(tc, 3.0, 3.4)}}>
            <Pildora u={st.u * 1.05}>LEY 04 · MAÑANA</Pildora>
          </div>
        </AbsoluteFill>
      ) : null}
    </Fondo>
  );
};
