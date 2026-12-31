// LF04 · Secundarios del guion V2. Pies en (x, y), misma escala que el reparto principal (366 u/m). Ninguno es azul: ese color es solo del protagonista.
// Partes de cada uno: cabeza (pelo, oreja, 2 ojos, 2 cejas, nariz, boca), cuello, torso, 2 brazos con mano, 2 piernas con zapato.
// Ponzi, Buffett y Magie son figuras genéricas de época con su nombre; no son retratos.
import React from 'react';
import {Boca, CabezaConsuelo, Cara, CARAS, Ceja, L, Mano, mitad, Objeto, Ojo, paso, Peinado, Pose, POSES} from './Personajes';
import {Forma, Linea, mezcla, Pal, Tubo, Txt} from './tinta';

const usePal = () => React.useContext(Pal);
const GRANATE = '#8d5f78', MARRON = '#8a5a3c', CARAMELO = '#b98a5e', GRIS = '#c9ccd6';

/* ---------- objetos de mano: (0,0) = punto de agarre ---------- */
export const Sobre: React.FC = () => { const p = usePal(); return <g transform="rotate(-8)"><Forma d="M-56,-66 H56 V12 H-56Z" c={p.papel} w={6} /><Linea d="M-56,-66 L0,-24 L56,-66" w={5} /></g>; };
/** Tarta: plato, bizcocho, cobertura, vela con forma de 1 y llama. */
export const Tarta: React.FC = () => { const p = usePal(); return <g transform="translate(-34 -6)"><Forma d="M-84,0 H84 L66,18 H-66Z" c={GRIS} w={6} /><Forma d="M-66,-62 H66 V0 H-66Z" c={CARAMELO} w={6} /><Forma d="M-66,-62 H66 V-40 q-16,20 -33,0 q-16,20 -33,0 q-16,20 -33,0 q-17,20 -33,0Z" c={p.papel} w={5} /><Forma d="M-8,-128 L8,-136 V-64 H-8 V-112 L-18,-108 L-22,-118Z" c={p.acento} w={5} /><Forma d="M0,-170 q16,18 0,28 q-16,-10 0,-28Z" c={p.acento} w={4} /></g>; };
/** Sello de caucho: pomo, cuello, base. */
export const Sello: React.FC = () => { const p = usePal(); return <g transform="translate(0 28)"><Forma d="M-12,-52 a18,18 0 1,1 24,0 V-6 H-12Z" c={MARRON} w={5} /><Forma d="M-38,-6 H38 V20 H-38Z" c={MARRON} w={5} /><Forma d="M-38,20 H38 V32 H-38Z" c={p.tinta} w={4} /></g>; };
export const Nota: React.FC = () => { const p = usePal(); return <g transform="rotate(10)"><Forma d="M-42,-84 H38 V16 H-42Z" c={p.papel} w={5} /><Linea d="M-30,-64 H24 M-30,-46 H24 M-30,-28 H10" w={4} /><Linea d="M-6,-2 q10,-16 18,0 t16,-2" w={4} /></g>; };
/** Abrigo doblado sobre el antebrazo: paño colgando, cuello, manga suelta, botones. */
export const Abrigo: React.FC = () => { const p = usePal(); return <g transform="translate(14 -6) scale(1.35)"><Forma d="M-4,-6 q14,4 12,30 L16,124 H-14 L-12,20Z" c={mezcla(CARAMELO, p.tinta, 0.18)} w={5} /><Forma d="M-62,-20 C-40,-36 6,-34 16,-14 L2,104 C-22,116 -54,114 -74,100Z" c={CARAMELO} w={6} sombra="M-20,-40 H30 V130 H-20Z" /><Forma d="M-62,-20 L-44,8 L-20,-28Z" c={MARRON} w={5} /><Linea d="M-44,10 L-50,104" w={4} />{[36, 68].map((y) => <circle key={y} cx={-34} cy={y} r={6} fill={p.tinta} />)}</g>; };
/** Sopera con la tapa levantada y avena dentro: cuerpo, pie, 2 asas, tapa. */
export const Sopera: React.FC = () => { const p = usePal(); return <g transform="translate(-52 8)"><Forma d="M-62,-42 H62 C62,6 40,30 18,30 H-18 C-40,30 -62,6 -62,-42Z" c={p.papel} w={6} sombra="M30,-50 H70 V40 H0Z" /><Forma d="M-26,30 H26 L32,46 H-32Z" c={p.papel} w={5} /><Forma d="M-56,-42 C-40,-66 40,-66 56,-42Z" c={CARAMELO} w={5} />{[[-24, -50], [-4, -54], [18, -50], [4, -46]].map(([x, y]) => <ellipse key={x} cx={x} cy={y} rx={6} ry={3.5} fill={p.papel} stroke={p.tinta} strokeWidth={2.5} />)}<Linea d="M-62,-30 h-16 v18 h18 M62,-30 h16 v18 h-18" w={6} /></g>; };
export const Cable: React.FC = () => { const p = usePal(); return <g transform="translate(0 40)"><Linea d="M0,-40 C-60,-20 -50,50 0,40 C54,30 40,-30 -6,-12 C-48,6 -20,56 30,62 C58,66 46,92 20,96" w={7} c="#a8543a" /><Linea d="M0,-40 q18,-6 16,14" w={5} c={p.tinta} /></g>; };

/* ---------- cabezas ---------- */
export type Pelo = 'raya' | 'calvo' | 'rizos' | 'canoso' | 'rapado';
export type Gorro = 'canotier' | 'panadero' | 'gorraCobrar' | 'gorraRenovar' | 'gorra' | 'visera';
export const CabezaSenor: React.FC<{cara: Cara; pelo?: Pelo; color?: string; bigote?: boolean; gafas?: boolean; gorro?: Gorro; papada?: boolean}> = ({cara, pelo = 'raya', color = MARRON, bigote, gafas, gorro, papada}) => {
  const p = usePal(), c = pelo === 'canoso' ? GRIS : color;
  const tapado = gorro && gorro !== 'visera';
  return <g>
    <Forma d="M-48,-12 C-68,-22 -78,-4 -70,10 C-64,24 -52,26 -44,16Z" c={p.piel} w={6} />
    <Forma d={papada ? 'M-54,-30 C-58,-96 62,-100 64,-28 C76,24 66,80 20,90 C-30,96 -68,56 -54,-30Z' : 'M-52,-30 C-56,-96 60,-98 62,-28 C66,20 56,70 14,84 C-24,90 -50,50 -52,-30Z'} c={p.piel} sombra="M-70,-10 C-40,30 -30,70 6,80 L4,110 H-80Z" punto={mezcla(p.piel, p.acento, 0.65)} />
    {pelo === 'calvo' ? <Forma d="M-52,-20 C-70,-30 -68,-56 -50,-60 C-40,-44 -38,-30 -40,-6Z M54,-48 C68,-44 70,-24 62,-16 C58,-28 56,-38 54,-48Z" c={c} w={5} />
      : pelo === 'rizos' ? <Forma d="M-54,-6 C-84,-18 -76,-50 -60,-52 C-76,-84 -44,-104 -24,-88 C-20,-116 22,-116 28,-92 C52,-108 80,-80 62,-60 C78,-48 72,-24 60,-30 C40,-68 -6,-70 -34,-46 C-40,-34 -40,-20 -40,-4Z" c={c} />
        : pelo === 'rapado' ? <Forma d="M-52,-14 C-64,-102 62,-106 62,-40 C30,-70 -18,-68 -34,-44 L-40,-6Z" c={mezcla(c, p.piel, 0.45)} />
          : <Forma d="M-52,-6 C-72,-70 -36,-108 10,-106 C52,-106 72,-72 64,-36 C50,-64 30,-74 6,-70 C-2,-86 -12,-92 -26,-90 C-22,-78 -26,-66 -36,-54 C-42,-42 -40,-22 -38,-6Z" c={c} />}
    {gorro === 'visera' ? <g><Forma d="M-52,-48 C-20,-66 30,-68 62,-52 L98,-40 C80,-26 56,-34 40,-44 C10,-54 -24,-50 -48,-34Z" c="#4a5a86" w={5} /></g> : null}
    <Ojo x={2} y={-14} rx={15} ry={17} cara={cara} piel={p.piel} pup={7.5} /><Ojo x={42} y={-14} rx={12} ry={16} cara={cara} piel={p.piel} pup={7.5} />
    <Ceja x1={-20} x2={16} y={-44} c={cara} /><Ceja x1={32} x2={60} y={-44} c={cara} der />
    <Boca b={cara.boca} x={22} y={52} />
    {bigote ? <Forma d="M-12,38 C4,24 22,26 28,32 C36,24 54,26 66,40 C50,48 38,44 28,40 C18,46 2,48 -12,38Z" c={c} w={5} /> : null}
    <Forma d="M24,0 C44,-8 76,4 74,22 C72,40 40,38 30,26" c={p.piel} w={6} /><path d="M24,4 L30,26" stroke={p.piel} strokeWidth={8} />
    {gafas ? <g fill="none" stroke={p.tinta} strokeWidth={6}><circle cx={1} cy={-14} r={24} /><ellipse cx={47} cy={-14} rx={19} ry={23} /><path d="M24,-18 q4,-6 8,0 M-23,-16 L-50,-10" /></g> : null}
    {gorro === 'panadero' ? <g><Forma d="M-46,-62 C-86,-78 -74,-134 -30,-124 C-26,-160 34,-162 36,-126 C78,-142 98,-88 54,-66Z" c="#ffffff" sombra="M30,-170 H110 V-60 H20Z" /><Forma d="M-50,-72 C-14,-88 24,-88 58,-74 L60,-52 C22,-66 -14,-66 -50,-50Z" c="#ffffff" w={6} /></g> : null}
    {gorro === 'canotier' ? <g><Forma d="M-44,-70 L-38,-132 Q10,-146 58,-130 L60,-70Z" c="#f4f1ea" /><Forma d="M-42,-92 Q10,-104 60,-90 L60,-74 Q10,-88 -43,-76Z" c={p.oscuro} w={5} /><Forma d="M-78,-66 Q8,-96 98,-64 Q100,-50 82,-52 Q10,-74 -66,-50 Q-84,-50 -78,-66Z" c="#f4f1ea" /></g> : null}
    {tapado && gorro !== 'panadero' && gorro !== 'canotier' ? (() => {
      const g = gorro === 'gorraCobrar' ? p.oscuro : gorro === 'gorraRenovar' ? p.acento : MARRON;
      return <g><Forma d="M-58,-48 C-64,-118 62,-126 66,-60 L96,-50 C90,-36 60,-42 44,-50 C10,-60 -28,-56 -56,-38Z" c={g} />{gorro === 'gorra' ? null : <Txt x={4} y={-68} t={gorro === 'gorraCobrar' ? 'C' : 'R'} s={38} c={p.papel} />}</g>;
    })() : null}
  </g>;
};

/** Lizzie Magie (figura genérica, 1933): cara larga, moño alto blanco, sin gafas (para que no se confunda con Consuelo). */
export const CabezaLizzie: React.FC<{cara: Cara}> = ({cara}) => {
  const p = usePal(), pelo = '#e3e1e8';
  return <g>
    <Forma d="M-40,-80 C-78,-96 -66,-152 -12,-150 C36,-150 50,-104 24,-86Z" c={pelo} sombra="M30,-150 H90 V-40 H20Z" punto={mezcla(pelo, p.oscuro, 0.35)} />
    <Forma d="M-46,-48 C-50,-98 52,-102 56,-48 C62,-4 56,36 40,66 C28,88 -2,92 -18,74 C-40,50 -48,0 -46,-48Z" c={p.piel} sombra="M-60,-10 C-30,30 -30,66 -4,82 L-8,110 H-70Z" punto={mezcla(p.piel, p.acento, 0.6)} />
    <Forma d="M-42,-4 C-56,-12 -64,2 -58,14 C-54,24 -46,24 -40,18Z" c={p.piel} w={5} />
    <Forma d="M-46,-22 C-58,-92 -8,-112 26,-100 C56,-94 64,-70 58,-50 C40,-74 10,-80 -10,-72 C-30,-62 -38,-46 -40,-20Z" c={pelo} />
    <Linea d="M-32,-68 C-16,-92 14,-96 40,-84" w={4} c={p.oscuro} />
    <Ojo x={2} y={-14} rx={13} ry={14} cara={cara} piel={p.piel} pup={6.5} /><Ojo x={38} y={-14} rx={11} ry={13} cara={cara} piel={p.piel} pup={6.5} />
    <Ceja x1={-18} x2={14} y={-38} c={cara} color={mezcla(pelo, p.tinta, 0.6)} /><Ceja x1={28} x2={54} y={-38} c={cara} der color={mezcla(pelo, p.tinta, 0.6)} />
    <Boca b={cara.boca} x={20} y={48} k={0.75} />
    <Forma d="M22,-8 C34,8 56,26 52,32 C46,38 34,34 28,30" c={p.piel} w={5} /><path d="M22,-4 L28,28" stroke={p.piel} strokeWidth={7} />
    <Linea d="M-16,6 L-26,10 M-4,40 Q-10,50 -4,60 M46,44 q6,8 0,16" w={3.5} />
  </g>;
};

/* ---------- cuerpo ---------- */
export type Ropa = {
  arriba: string; abajo: string; falda?: number; /* y del bajo de la falda */ manga?: 'corta' | 'larga'; zapato?: string;
  delantal?: string; chaleco?: string; corbata?: string; cuello?: boolean; tirantes?: boolean; panos?: 'hombre' | 'mujer';
};
type Mide = {cadera: number; hombro: number; ancho: number; brazo: [number, number]; pierna: [number, number]; g: number};
export const ADULTO: Mide = {cadera: -252, hombro: -432, ancho: 46, brazo: [92, 78], pierna: [118, 108], g: 42};
export const MUJER: Mide = {cadera: -236, hombro: -396, ancho: 42, brazo: [82, 70], pierna: [110, 100], g: 36};
export const NINA: Mide = {cadera: -126, hombro: -236, ancho: 32, brazo: [52, 46], pierna: [60, 52], g: 28};

export type PropsPersona = {x: number; y: number; s?: number; pose?: Pose; ropa: Ropa; mide?: Mide; cabeza: React.ReactNode; kCabeza?: number; izq?: Objeto; der?: Objeto; enIzq?: React.ReactNode; enDer?: React.ReactNode; flip?: boolean};
export const Persona: React.FC<PropsPersona> = ({x, y, s = 1, pose = POSES.quieto, ropa, mide = ADULTO, cabeza, kCabeza = 1, izq, der, enIzq, enDer, flip}) => {
  const p = usePal(), {cadera: hy, hombro: sy, ancho: an, g} = mide, zap = ropa.zapato ?? p.tinta;
  const k = g / 42;
  const brazo = (l: -1 | 1, a: number, b: number) => {
    const o = {x: l * an, y: sy + 22 * k}, e = paso(o, a, l, mide.brazo[0]), h = paso(e, a + b, l, mide.brazo[1]);
    return {o, e, h, ang: a + b};
  };
  const pierna = (l: -1 | 1, a: number, b: number) => {
    const o = {x: l * 19 * k, y: hy}, r = paso(o, a, l, mide.pierna[0]), t = paso(r, a + b, l, mide.pierna[1]);
    return {o, k: r, t: {x: t.x, y: -22 * k}};
  };
  const A = brazo(-1, pose.la, pose.la2), B = brazo(1, pose.ra, pose.ra2), piernas = [pierna(-1, pose.ll, pose.ll2), pierna(1, pose.rl, pose.rl2)];
  const Brazo = (b: typeof A, l: -1 | 1, o?: Objeto, cosa?: React.ReactNode) => {
    const agarre = paso(b.h, b.ang, l, 20 * k), corta = ropa.manga === 'corta';
    return <g><Tubo d={L(b.e, b.h)} c={p.piel} g={26 * k} /><Tubo d={L(b.o, b.e, mitad(b.e, b.h, corta ? 0.1 : 0.82))} c={ropa.arriba} g={g * 0.92} />
      {cosa ? <g transform={`translate(${agarre.x} ${agarre.y})`}>{cosa}</g> : null}<Mano en={b.h} ang={b.ang} lado={l} c={p.piel} cosa={o} k={k} />
    </g>;
  };
  const falda = ropa.falda;
  return <g transform={`translate(${x} ${y}) scale(${flip ? -s : s} ${s})`}>
    <ellipse cy={2} rx={104 * k} ry={13} fill={p.tinta} opacity={0.22} />
    {piernas.map((q, i) => <g key={i}>
      <Tubo d={falda ? L({x: q.o.x, y: falda - 14}, q.t) : L(q.o, q.k, q.t)} c={falda ? mezcla(p.piel, GRIS, 0.35) : ropa.abajo} g={falda ? 24 * k : g} cap="butt" />
      <Forma d={`M${q.t.x - 22 * k},${-34 * k} H${q.t.x + 16 * k} C${q.t.x + 24 * k},${-30 * k} ${q.t.x + 48 * k},${-30 * k} ${q.t.x + 52 * k},${-6 * k} V0 H${q.t.x - 24 * k}Z`} c={zap} w={6} />
    </g>)}
    <Tubo d={`M0,${sy + 10} V${sy - 40 * k}`} c={p.piel} g={34 * k} cap="butt" />
    <Forma d={`M${-an},${sy + 14} C${-an + 6},${sy - 2} -18,${sy - 6} 0,${sy - 6} C18,${sy - 6} ${an - 6},${sy - 2} ${an},${sy + 14} L${an + 8 * k},${hy + 14} H${-an - 8 * k}Z`} c={ropa.arriba} sombra={`M10,${sy - 10} H90 V${hy + 30} H-6 C14,${hy - 40} 28,${sy + 60} 10,${sy - 10}Z`} />
    {falda ? <Forma d={`M${-an - 6 * k},${hy - 12} H${an + 6 * k} L${an + 50 * k},${falda} C${an},${falda + 12} ${-an},${falda + 12} ${-an - 50 * k},${falda}Z`} c={ropa.abajo} sombra={`M20,${hy - 20} H130 V${falda + 30} H${30}Z`} />
      : <Forma d={`M${-an - 8 * k},${hy - 6} H${an + 8 * k} L${an + 10 * k},${hy + 30} H${-an - 10 * k}Z`} c={ropa.abajo} w={6} />}
    {ropa.chaleco ? <Forma d={`M${-an + 4},${sy + 8} L-14,${sy} L0,${sy + 66} L14,${sy} L${an - 4},${sy + 8} L${an + 2},${hy + 6} L0,${hy + 22} L${-an - 2},${hy + 6}Z`} c={ropa.chaleco} w={6} /> : null}
    {ropa.cuello ? <g><Forma d={`M0,${sy + 8 * k} L${-24 * k},${sy - 10 * k} L${-30 * k},${sy + 14 * k} L${-10 * k},${sy + 26 * k}Z`} c={p.papel} w={5} /><Forma d={`M0,${sy + 8 * k} L${24 * k},${sy - 10 * k} L${30 * k},${sy + 14 * k} L${10 * k},${sy + 26 * k}Z`} c={p.papel} w={5} /></g> : null}
    {ropa.corbata ? <Forma d={`M-7,${sy + 14} H7 L11,${sy + 62} L0,${sy + 80} L-11,${sy + 62}Z`} c={ropa.corbata} w={5} /> : null}
    {ropa.tirantes ? <g>{[-1, 1].map((l) => <Tubo key={l} d={`M${l * 24},${sy} L${l * 22},${hy - 6}`} c={p.oscuro} g={13} w={5} cap="butt" />)}</g> : null}
    {ropa.chaleco ? [0, 1, 2].map((i) => <circle key={i} cx={0} cy={sy + 92 + i * 34} r={5} fill={p.papel} stroke={p.tinta} strokeWidth={3} />) : null}
    {ropa.delantal ? <g><Linea d={`M${-24 * k},${sy + 44 * k} L${-14 * k},${sy} M${24 * k},${sy + 44 * k} L${14 * k},${sy}`} w={8} />
      <Forma d={`M${-28 * k},${sy + 42 * k} H${28 * k} L${32 * k},${hy - 22} L${54 * k},${hy - 14} L${62 * k},${hy + 96 * k} C${20 * k},${hy + 106 * k} ${-20 * k},${hy + 106 * k} ${-62 * k},${hy + 96 * k} L${-54 * k},${hy - 14} L${-32 * k},${hy - 22}Z`} c={ropa.delantal} w={6} /><Forma d={`M${-24 * k},${hy + 20 * k} H${24 * k} V${hy + 58 * k} H${-24 * k}Z`} c={ropa.delantal} w={5} /></g> : null}
    {Brazo(A, -1, izq, enIzq)}{Brazo(B, 1, der, enDer)}
    <g transform={`translate(2 ${sy - 100 * kCabeza + (mide === NINA ? 8 : 0)}) scale(${kCabeza})`}>{cabeza}</g>
  </g>;
};

/* ---------- reparto ---------- */
type P = {x: number; y: number; s?: number; pose?: Pose; cara?: Cara; flip?: boolean};
const hija = (peinado: Peinado, cara: Cara) => <CabezaConsuelo cara={cara} peinado={peinado} />;
/** La hija de Consuelo de niña (1920-25), unos 1,15 m. */
export const Nina: React.FC<P & {auricular?: boolean}> = ({cara = CARAS.sonrisa, pose = POSES.quieto, ...q}) =>
  <Persona {...q} pose={pose} mide={NINA} kCabeza={0.86} cabeza={hija('nina', cara)} ropa={{arriba: GRANATE, abajo: GRANATE, falda: -78, manga: 'corta', cuello: true}} />;
/** La hija con unos 30 años (1933-40). */
export const HijaJoven: React.FC<P & {tarta?: boolean}> = ({cara = CARAS.sonrisa, pose, tarta, ...q}) =>
  <Persona {...q} pose={pose ?? (tarta ? POSES.ofrece : POSES.quieto)} mide={MUJER} cabeza={hija('joven', cara)} enDer={tarta ? <Tarta /> : undefined} ropa={{arriba: GRANATE, abajo: GRANATE, falda: -104, manga: 'corta', cuello: true}} />;
/** La hija con unos 50 (1961): vestido sobrio y rebeca. */
export const HijaMadura: React.FC<P & {libreta?: boolean}> = ({cara = CARAS.triste, pose, libreta, ...q}) =>
  <Persona {...q} pose={pose ?? (libreta ? POSES.enseña : POSES.quieto)} mide={MUJER} cabeza={hija('madura', cara)} der={libreta ? 'libreta' : undefined} ropa={{arriba: mezcla(GRANATE, '#3d3550', 0.4), abajo: mezcla(GRANATE, '#3d3550', 0.65), falda: -88, cuello: true}} />;
/** Bisnieta Consuelo (2023): jersey, vaqueros, zapatillas. */
export const Bisnieta: React.FC<P & {nota?: boolean}> = ({cara = CARAS.neutra, pose, nota, ...q}) => {
  const p = usePal();
  return <Persona {...q} pose={pose ?? (nota ? POSES.enseña : POSES.quieto)} mide={MUJER} cabeza={hija('hoy', cara)} enDer={nota ? <Nota /> : undefined} ropa={{arriba: GRANATE, abajo: '#56749c', zapato: p.papel}} />;
};
export const Lizzie: React.FC<P & {lapiz?: boolean}> = ({cara = CARAS.neutra, pose, lapiz, ...q}) => {
  const p = usePal(), v = mezcla(p.oscuro, p.tinta, 0.35);
  return <Persona {...q} pose={pose ?? (lapiz ? POSES.enseña : POSES.regazo)} mide={{...MUJER, cadera: -256, hombro: -422, ancho: 36, pierna: [120, 108]}} cabeza={<CabezaLizzie cara={cara} />} der={lapiz ? 'lapiz' : undefined} ropa={{arriba: v, abajo: v, falda: -46, cuello: true}} />;
};
export const Panadero: React.FC<P> = ({cara = CARAS.apuro, pose = {...POSES.ofrece, ra: 12, ra2: 80}, ...q}) =>
  <Persona {...q} pose={pose} mide={{...ADULTO, ancho: 58, g: 48}} cabeza={<CabezaSenor cara={cara} gorro="panadero" bigote papada color="#5b3a2e" />} enDer={<Sobre />} ropa={{arriba: '#ffffff', abajo: '#7c7f92', delantal: '#e9dfc8'}} />;
/** El mismo empleado de Ponzi con las dos gorras. */
export const Empleado: React.FC<P & {ventanilla?: 'cobrar' | 'renovar'}> = ({cara = CARAS.sonrisa, pose = POSES.enseña, ventanilla = 'cobrar', ...q}) => {
  const p = usePal();
  return <Persona {...q} pose={pose} cabeza={<CabezaSenor cara={cara} gorro={ventanilla === 'cobrar' ? 'gorraCobrar' : 'gorraRenovar'} bigote color="#3b2c2c" />} der="billetes" ropa={{arriba: p.papel, abajo: '#4b4f63', chaleco: '#4b4f63', corbata: p.acento, cuello: true}} />;
};
export const Estanquero: React.FC<P> = ({cara = CARAS.picara, pose = {...POSES.ofrece, ra: 12, ra2: 80}, ...q}) => {
  const p = usePal();
  return <Persona {...q} pose={pose} mide={{...ADULTO, ancho: 52}} cabeza={<CabezaSenor cara={cara} pelo="calvo" bigote color="#4a3530" />} enDer={<Sobre />} ropa={{arriba: p.papel, abajo: '#5a4a44', chaleco: MARRON, cuello: true}} />;
};
export const Corredor: React.FC<P & {abrigo?: boolean}> = ({cara = CARAS.picara, pose, abrigo = true, ...q}) => {
  const p = usePal();
  return <Persona {...q} pose={pose ?? {...POSES.ofrece, la: 22, la2: -84}} cabeza={<CabezaSenor cara={cara} gorro="visera" color="#2f2a33" />} enIzq={abrigo ? <Abrigo /> : undefined} ropa={{arriba: p.papel, abajo: p.oscuro, chaleco: p.oscuro, corbata: GRANATE, cuello: true}} />;
};
export const Aprendiz: React.FC<P & {n?: 1 | 2}> = ({cara = CARAS.sonrisa, pose = {...POSES.regazo, la: 46, la2: -160, ra: 46, ra2: -160}, n = 1, ...q}) => {
  const p = usePal();
  return <Persona {...q} pose={pose} mide={{...ADULTO, cadera: -232, hombro: -396, ancho: 38, brazo: [84, 70], pierna: [108, 100], g: 36}} cabeza={<CabezaSenor cara={cara} pelo={n === 1 ? 'rizos' : 'rapado'} color={n === 1 ? '#a8543a' : '#3b2c2c'} gorro={n === 2 ? 'gorra' : undefined} />} der={n === 1 ? 'lapiz' : undefined} enIzq={n === 2 ? <Cable /> : undefined} ropa={{arriba: n === 1 ? p.papel : GRIS, abajo: '#5a6076', tirantes: true, cuello: true}} />;
};
export const Operario: React.FC<P> = ({cara = CARAS.neutra, pose = POSES.enseña, ...q}) =>
  <Persona {...q} pose={pose} cabeza={<CabezaSenor cara={cara} pelo="canoso" gorro="visera" bigote />} enDer={<Sello />} ropa={{arriba: '#7c86a6', abajo: '#4b4f63', delantal: '#5b5f70', manga: 'corta'}} />;
export const Huesped: React.FC<P> = ({cara = CARAS.susto, pose = POSES.ofrece, ...q}) => {
  const p = usePal();
  return <Persona {...q} pose={pose} mide={{...ADULTO, ancho: 50}} cabeza={<CabezaSenor cara={cara} pelo="calvo" gafas color="#6a5348" />} enDer={<Sopera />} ropa={{arriba: CARAMELO, abajo: '#5a4a44', corbata: p.oscuro, cuello: true}} />;
};
export const Cliente: React.FC<P> = ({cara = CARAS.apuro, pose = POSES.enseña, ...q}) =>
  <Persona {...q} pose={pose} cabeza={<CabezaSenor cara={cara} pelo="raya" gorro="gorra" color="#3b2c2c" />} der="hoja" enIzq={<Cable />} ropa={{arriba: '#9a8aa8', abajo: '#4b4f63', cuello: true}} />;

/** Ficha de documental: marco, busto genérico y nombre. (x, y) = centro. */
export const Ficha: React.FC<{x: number; y: number; nombre: string; dato: string; children: React.ReactNode; ropa: string}> = ({x, y, nombre, dato, children, ropa}) => {
  const p = usePal();
  return <g transform={`translate(${x} ${y})`}><Forma d="M-230,-330 H230 V330 H-230Z" c={p.papel} w={9} /><Forma d="M-198,-298 H198 V150 H-198Z" c="#cfe0f0" w={6} />
    <Forma d="M-150,150 C-150,30 -80,0 0,0 C80,0 150,30 150,150Z" c={ropa} w={7} /><Forma d="M-30,4 L0,50 L30,4Z" c={p.papel} w={5} /><g transform="translate(0 -96) scale(1.25)">{children}</g>
    <Txt x={0} y={228} t={nombre} s={52} /><Txt x={0} y={290} t={dato} s={32} c={p.oscuro} /></g>;
};
