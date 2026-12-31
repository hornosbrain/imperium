// LF04 · Reparto principal. Pies en (x, y). «Tú» mide 1,75 m = 640 u; Consuelo 1,56 m = 570 u (misma escala: 366 u/m).
// Partes de cada uno: cabeza (pelo, oreja, 2 ojos, 2 cejas, nariz, boca), cuello, torso, 2 brazos con mano, 2 piernas con zapato.
import React, {useId} from 'react';
import {Forma, Linea, mezcla, Pal, Tubo} from './tinta';

type V = {x: number; y: number};
export type Pose = {la: number; la2: number; ra: number; ra2: number; ll: number; ll2: number; rl: number; rl2: number; lean?: number};
// Grados: 0 = abajo, positivo = hacia fuera. la/la2 = brazo y antebrazo del lado izquierdo de la pantalla.
export const POSES = {
  quieto: {la: 14, la2: -8, ra: 14, ra2: -8, ll: 7, ll2: -3, rl: 7, rl2: -3},
  lapiz: {la: 30, la2: -105, ra: 34, ra2: -138, ll: 7, ll2: -3, rl: 9, rl2: -3},
  ofrece: {la: 16, la2: -10, ra: 48, ra2: 40, ll: 8, ll2: -3, rl: 10, rl2: -3},
  manosArriba: {la: 60, la2: 95, ra: 60, ra2: 95, ll: 12, ll2: -5, rl: 12, rl2: -5},
  jarras: {la: 52, la2: -100, ra: 52, ra2: -100, ll: 9, ll2: -3, rl: 9, rl2: -3},
  caderas: {la: 58, la2: -92, ra: 58, ra2: -92, ll: 6, ll2: 0, rl: 6, rl2: 0},
  enseña: {la: 14, la2: -8, ra: 34, ra2: 96, ll: 8, ll2: -3, rl: 10, rl2: -3},
  apunta: {la: 40, la2: -120, ra: 40, ra2: -112, ll: 6, ll2: 0, rl: 6, rl2: 0},
  regazo: {la: 24, la2: -58, ra: 24, ra2: -58, ll: 6, ll2: 0, rl: 6, rl2: 0},
  viejo: {la: 20, la2: -12, ra: 26, ra2: -80, ll: 10, ll2: -8, rl: 10, rl2: -8, lean: 26},
} satisfies Record<string, Pose>;

export type Cara = {abre?: number; ceja?: [number, number]; alto?: number; boca: 'recta' | 'sonrisa' | 'susto' | 'picara' | 'triste' | 'apretada'; mira?: [number, number]};
// ceja = [altura del extremo de fuera, altura del extremo de dentro] sumada a la base; negativo = más arriba.
export const CARAS = {
  neutra: {abre: 0.8, boca: 'recta'},
  sonrisa: {abre: 0.9, alto: -6, boca: 'sonrisa'},
  susto: {abre: 1.2, alto: -16, ceja: [2, -8], boca: 'susto', mira: [0, 0]},
  picara: {abre: 0.55, ceja: [-4, 8], boca: 'picara', mira: [4, 0]},
  triste: {abre: 0.7, ceja: [10, -8], boca: 'triste', mira: [0, 6]},
  apuro: {abre: 1, ceja: [6, -10], boca: 'apretada', mira: [-6, 0]},
  sospecha: {abre: 0.45, ceja: [-6, 10], boca: 'recta', mira: [5, 1]},
} satisfies Record<string, Cara>;

const dir = (a: number, s: -1 | 1): V => ({x: Math.sin((a * Math.PI) / 180) * s, y: Math.cos((a * Math.PI) / 180)});
export const paso = (o: V, a: number, s: -1 | 1, l: number): V => {const d = dir(a, s); return {x: o.x + d.x * l, y: o.y + d.y * l};};
export const L = (...p: V[]) => 'M' + p.map((q) => `${q.x.toFixed(1)},${q.y.toFixed(1)}`).join(' L');
export const mitad = (a: V, b: V, t: number): V => ({x: a.x + (b.x - a.x) * t, y: a.y + (b.y - a.y) * t});

/* ---------- objetos de mano: (0,0) = punto de agarre ---------- */
export type Objeto = 'lapiz' | 'hoja' | 'libreta' | 'billetes' | 'plato';
export const Cosa: React.FC<{o: Objeto}> = ({o}) => {
  const p = React.useContext(Pal);
  if (o === 'lapiz') return ( // Partes: cuerpo, punta, mina, goma
    <g transform="rotate(28)">
      <Forma d="M-6,-62 H6 V30 H-6 Z" c={p.acento} w={5} /><Forma d="M-6,30 H6 L0,50 Z" c={p.papel} w={5} />
      <Linea d="M0,45 V50" w={6} /><Forma d="M-6,-74 H6 V-62 H-6 Z" c={p.piel} w={5} />
    </g>);
  if (o === 'hoja') return ( // Partes: papel con doblez, encabezado, renglones
    <g transform="rotate(-8)"><Forma d="M-62,-104 H40 L58,-86 V22 H-62 Z" c={p.papel} sombra="M-62,4 H58 V22 H-62 Z" punto={mezcla(p.papel, p.tinta, 0.35)} w={6} />
      <Linea d="M40,-104 V-86 H58" w={4} /><Linea d="M-44,-80 H16" w={7} /><Linea d="M-44,-58 H38 M-44,-40 H38 M-44,-22 H10" w={3.5} /></g>);
  if (o === 'libreta') return ( // Partes: tapa, hojas, espiral, dos columnas, rayitas
    <g transform="rotate(-7)"><Forma d="M-60,-96 H56 V30 H-60 Z" c={p.oscuro} w={7} /><Forma d="M-50,-84 H46 V20 H-50 Z" c={p.papel} w={4} />
      <Linea d="M-2,-78 V14" w={3.5} /><Linea d="M-42,-64 v14 M-34,-64 v14 M-26,-64 v14 M-18,-64 v14 M-46,-54 L-12,-60 M-42,-38 v14 M-34,-38 v14 M-26,-38 v14" w={3.5} />
      <Linea d="M8,-58 H36 M8,-40 H36 M8,-22 H28" w={3.5} />
      <Linea d="M-44,-104 v14 M-26,-104 v14 M-8,-104 v14 M10,-104 v14 M28,-104 v14 M44,-104 v14" w={6} /></g>);
  if (o === 'billetes') return ( // único verde: el dinero
    <g>{[-24, -6, 12].map((r) => <g key={r} transform={`rotate(${r})`}><Forma d="M-24,-96 H24 V8 H-24 Z" c="#6fae6b" w={5} /><circle cy={-52} r={13} fill="none" stroke={p.tinta} strokeWidth={4} /></g>)}</g>);
  return ( // plato: borde, fondo, brillo
    <g><Forma d="M-64,-34 a64,64 0 1,0 128,0 a64,64 0 1,0 -128,0Z" c={p.papel} sombra="M20,-100 H80 V40 H-30 C30,20 40,-40 20,-100Z" punto={mezcla(p.papel, p.oscuro, 0.5)} w={6} />
      <circle cy={-34} r={40} fill="none" stroke={p.tinta} strokeWidth={4} /></g>);
};

/* ---------- mano: muñeca en (0,0), dedos hacia +y ---------- */
export const Mano: React.FC<{en: V; ang: number; lado: -1 | 1; c: string; cosa?: Objeto; k?: number; manchas?: boolean; abierta?: boolean}> = ({en, ang, lado, c, cosa, k = 1, manchas, abierta}) => {
  const p = React.useContext(Pal);
  const t = `translate(${en.x} ${en.y}) rotate(${-ang * lado}) scale(${lado === -1 ? k : -k} ${k})`;
  if (cosa) {
    const g = paso(en, ang, lado, 20 * k);
    return (
      <g>
        <g transform={t}><Forma d="M-16,-4 C-24,10 -22,34 -8,38 C6,42 20,36 21,20 C22,8 18,0 14,-4Z" c={c} w={6} /></g>
        <g transform={`translate(${g.x} ${g.y})`}><Cosa o={cosa} /></g>
        <g transform={t}>{[4, 15, 26].map((y) => <Forma key={y} d={`M-8,${y} h20 a6,6 0 0 1 0,12 h-20 a6,6 0 0 1 0,-12Z`} c={c} w={5} />)}</g>
      </g>);
  }
  return (
    <g transform={t}>
      {abierta ? (
        <><Tubo d="M10,14 L31,24" c={c} g={13} w={6} />{[[-13, 60], [-2, 66], [10, 60]].map(([x, y], i) => <Tubo key={i} d={`M${x * 0.7},30 L${x * 1.5},${y}`} c={c} g={13} w={6} />)}
          <Forma d="M-15,-4 C-22,12 -20,34 -12,40 H12 C20,32 20,10 14,-4Z" c={c} w={6} /><path d="M-10,30 H11 V42 H-10Z" fill={c} /></>
      ) : (
        <><Forma d="M-14,-4 C-22,12 -21,36 -13,50 C-8,58 -1,56 0,50 C3,57 11,55 13,48 C20,34 20,12 14,-4Z" c={c} w={6} />
          <Linea d="M-1,50 V32 M-9,48 V36" w={4} /><Tubo d="M11,12 Q23,20 20,34" c={c} g={13} w={6} /></>
      )}
      {manchas ? <g fill={mezcla(c, p.tinta, 0.45)}><circle cx={-7} cy={12} r={3.4} /><circle cx={2} cy={20} r={2.6} /><circle cx={-5} cy={26} r={2.2} /></g> : null}
    </g>);
};

/* ---------- cara ---------- */
export const Ojo: React.FC<{x: number; y: number; rx: number; ry: number; cara: Cara; piel: string; pup: number}> = ({x, y, rx, ry, cara, piel, pup}) => {
  const p = React.useContext(Pal);
  const id = 'o' + useId().replace(/:/g, '');
  const a = cara.abre ?? 1, R = ry * Math.max(1, a), [mx, my] = cara.mira ?? [4, 0];
  const tapa = y - R + 2 * R * (1 - Math.min(1, a));
  return (
    <g>
      <clipPath id={id}><ellipse cx={x} cy={y} rx={rx} ry={R} /></clipPath>
      <ellipse cx={x} cy={y} rx={rx} ry={R} fill="#fffdf4" />
      <g clipPath={`url(#${id})`}>
        <circle cx={x + mx} cy={Math.max(y + my, tapa + pup * 0.6)} r={pup} fill={p.tinta} /><circle cx={x + mx + pup * 0.35} cy={Math.max(y + my, tapa + pup * 0.6) - pup * 0.35} r={pup * 0.28} fill="#fffdf4" />
        {a < 1 ? <><rect x={x - rx - 4} y={y - R - 4} width={rx * 2 + 8} height={tapa - y + R + 4} fill={piel} /><path d={`M${x - rx - 2},${tapa} H${x + rx + 2}`} stroke={p.tinta} strokeWidth={6} /></> : null}
      </g>
      <ellipse cx={x} cy={y} rx={rx} ry={R} fill="none" stroke={p.tinta} strokeWidth={5} />
    </g>);
};
export const Boca: React.FC<{b: Cara['boca']; x: number; y: number; k?: number}> = ({b, x, y, k = 1}) => {
  const p = React.useContext(Pal);
  const t = `translate(${x} ${y}) scale(${k})`;
  if (b === 'sonrisa') return <g transform={t}><path d="M-26,-9 C-10,-1 12,-2 28,-13 C28,12 14,22 0,21 C-16,20 -26,8 -26,-9Z" fill={p.tinta} stroke={p.tinta} strokeWidth={6} strokeLinejoin="round" /><path d="M-21,-4 C-8,3 12,2 24,-7 L22,3 C10,9 -8,10 -18,5Z" fill="#fffdf4" /></g>;
  if (b === 'susto') return <g transform={t}><ellipse cy={4} rx={13} ry={18} fill={p.tinta} /><ellipse cy={13} rx={8} ry={6} fill={p.acento} /></g>;
  const d = {recta: 'M-18,2 Q2,5 20,-1', picara: 'M-18,3 Q8,14 27,-9 M20,-13 Q29,-10 31,-3', triste: 'M-17,9 Q2,-7 20,6', apretada: 'M-21,2 q7,-9 14,0 t14,0 t14,-2'}[b];
  return <g transform={t}><Linea d={d} w={7} /></g>;
};
/** Ceja gorda de tinta, afinada en la punta de fuera. */
export const Ceja: React.FC<{x1: number; x2: number; y: number; c: Cara; der?: boolean; color?: string}> = ({x1, x2, y, c, der, color}) => {
  const p = React.useContext(Pal);
  const [f, d] = c.ceja ?? [0, 0], y0 = y + (c.alto ?? 0);
  const a = der ? d : f, b = der ? f : d;
  return <path d={`M${x1},${y0 + a} Q${(x1 + x2) / 2},${y0 + (a + b) / 2 - 9} ${x2},${y0 + b} L${x2 - 1},${y0 + b + 9} Q${(x1 + x2) / 2},${y0 + (a + b) / 2 + 1} ${x1 + 2},${y0 + a + 7}Z`} fill={color ?? p.tinta} stroke={p.tinta} strokeWidth={4} strokeLinejoin="round" />;
};

export type Edad = 20 | 56 | 80;
export const CabezaTu: React.FC<{cara: Cara; edad?: Edad; oreja?: boolean}> = ({cara, edad = 20, oreja}) => {
  const p = React.useContext(Pal);
  const piel = p.base, pelo = edad === 20 ? p.oscuro : edad === 56 ? mezcla(p.oscuro, p.papel, 0.45) : p.papel;
  const v = edad === 80;
  return (
    <g>
      <Forma d="M-46,-14 C-66,-26 -76,-8 -70,8 C-66,22 -54,28 -44,20Z" c={piel} w={6} /><Linea d="M-60,-6 Q-52,0 -57,10" w={4} />
      <Forma d={v ? 'M-52,-30 C-56,-78 -20,-98 14,-94 C52,-90 62,-58 60,-24 C58,0 60,22 54,48 C46,78 20,90 2,86 C-22,82 -44,52 -52,14Z' : 'M-52,-30 C-56,-78 -20,-96 14,-92 C52,-88 64,-58 62,-24 C62,0 60,22 52,44 C42,72 20,84 2,82 C-26,80 -46,52 -52,14Z'}
        c={piel} sombra="M-60,-40 C-34,0 -36,50 6,74 L20,100 H-70 Z" />
      {edad === 20 ? (
        <><Forma d="M-58,8 C-74,-40 -64,-92 -22,-106 C-4,-134 44,-150 84,-128 C70,-124 66,-118 66,-110 C82,-110 92,-100 95,-86 C74,-94 42,-82 16,-66 C-6,-56 -26,-52 -34,-30 L-38,8 C-44,0 -52,0 -58,8Z" c={pelo} sombra="M-70,-60 C-40,-70 10,-70 60,-100 L100,-80 L0,-40 L-30,20 H-70Z" />
          <Linea d="M-8,-104 C14,-122 38,-126 58,-122 M-34,-78 C-14,-92 10,-98 34,-100" w={4} c={mezcla(p.oscuro, p.base, 0.6)} /></>
      ) : edad === 56 ? (
        <Forma d="M-56,8 C-74,-34 -66,-82 -32,-98 C-6,-112 34,-112 52,-88 C30,-88 6,-80 -10,-70 C-28,-60 -34,-44 -36,-26 L-38,8 C-44,2 -52,2 -56,8Z" c={pelo} sombra="M-70,-50 C-50,-60 -40,-50 -20,-66 L-36,20 H-70Z" />
      ) : (
        <><Forma d="M-48,16 C-60,14 -74,2 -72,-14 C-84,-24 -76,-44 -62,-44 C-58,-56 -42,-54 -40,-42 C-32,-30 -40,-18 -42,-8Z" c={pelo} w={6} sombra="M-60,-10 L-30,-20 V30 H-70Z" punto={mezcla(p.papel, p.oscuro, 0.5)} />
          <Linea d="M-8,-92 Q0,-112 16,-108 M2,-93 Q12,-106 26,-102" w={4} />
          <g fill={mezcla(piel, p.tinta, 0.4)}><ellipse cx={22} cy={-76} rx={6} ry={4} /><ellipse cx={4} cy={-68} rx={4} ry={3} /><ellipse cx={-18} cy={-74} rx={5} ry={4} /></g></>
      )}
      {oreja ? <g transform="translate(-62 -24) rotate(-118) scale(.62)"><Cosa o="lapiz" /></g> : null}
      <Ojo x={4} y={-14} rx={18} ry={21} cara={cara} piel={piel} pup={8} /><Ojo x={43} y={-14} rx={14} ry={20} cara={cara} piel={piel} pup={8} />
      <Ceja x1={-20} x2={18} y={-50} c={cara} color={edad === 20 ? undefined : pelo} /><Ceja x1={34} x2={62} y={-50} c={cara} der color={edad === 20 ? undefined : pelo} />
      {edad > 20 ? <Linea d="M-14,14 Q-2,22 10,16 M-22,-12 L-32,-18 M-22,-6 L-33,-5 M-8,38 Q-14,50 -8,62" w={4} /> : null}
      {v ? <Linea d="M4,-68 Q20,-74 38,-68 M36,72 Q26,80 14,76 M-14,22 Q0,32 14,22" w={4} /> : null}
      <Boca b={cara.boca} x={24} y={55} />
      <Forma d="M27,2 C44,-6 88,0 90,20 C91,40 52,40 33,30" c={piel} w={6} sombra="M36,22 C60,30 80,24 94,14 V44 H30Z" /><path d="M27,5 L33,29" stroke={piel} strokeWidth={8} />
    </g>);
};

export const Tu: React.FC<{x: number; y: number; s?: number; pose?: Pose; cara?: Cara; edad?: Edad; delantal?: boolean; oreja?: boolean; izq?: Objeto; der?: Objeto; abiertas?: boolean; flip?: boolean}> =
  ({x, y, s = 1, pose = POSES.quieto, cara = CARAS.neutra, edad = 20, delantal, oreja, izq, der, abiertas, flip}) => {
    const p = React.useContext(Pal);
    const P: Pose = pose, viejo = edad === 80, lean = P.lean ?? 0;
    const hy = viejo ? -232 : -252, sy = hy - (viejo ? 160 : 180), sx = lean;
    const pant = mezcla(p.base, p.oscuro, 0.55), traje = edad === 20 ? p.papel : edad === 56 ? p.oscuro : mezcla(p.base, p.oscuro, 0.75);
    const gB = edad === 20 ? 34 : viejo ? 46 : 40, gP = edad === 20 ? 46 : viejo ? 60 : 52;
    const brazo = (l: -1 | 1, a: number, b: number) => {
      const o = {x: sx + l * (edad === 20 ? 40 : 46), y: sy + 22}, e = paso(o, a, l, 92), h = paso(e, a + b, l, 78);
      return {o, e, h, ang: a + b};
    };
    const pierna = (l: -1 | 1, a: number, b: number) => {
      const o = {x: l * 19, y: hy}, k = paso(o, a, l, 118), t = paso(k, a + b, l, 108);
      return {o, k, t: {x: t.x, y: -22}};
    };
    const A = brazo(-1, P.la, P.la2), B = brazo(1, P.ra, P.ra2), I = pierna(-1, P.ll, P.ll2), D = pierna(1, P.rl, P.rl2);
    const Brazo = (b: typeof A, l: -1 | 1, o?: Objeto) => edad === 20 ? (
      <g><Tubo d={L(b.e, b.h)} c={p.base} g={27} /><Tubo d={L(b.o, b.e, mitad(b.e, b.h, 0.32))} c={p.papel} g={gB} />
        <Tubo d={L(mitad(b.e, b.h, 0.28), mitad(b.e, b.h, 0.5))} c={p.papel} g={gB + 6} cap="butt" /><Mano en={b.h} ang={b.ang} lado={l} c={p.base} cosa={o} abierta={abiertas} /></g>
    ) : (
      <g><Tubo d={L(b.e, b.h)} c={p.papel} g={28} /><Tubo d={L(b.o, b.e, mitad(b.e, b.h, viejo ? 0.95 : 0.8))} c={traje} g={gB} /><Mano en={b.h} ang={b.ang} lado={l} c={p.base} cosa={o} manchas={viejo} abierta={abiertas} /></g>);
    const an = edad === 20 ? 42 : viejo ? 64 : 54, ci = edad === 20 ? 36 : viejo ? 66 : 56;
    const torso = `M${sx - an},${sy + 14} C${sx - an + 6},${sy - 2} ${sx - 18},${sy - 6} ${sx},${sy - 6} C${sx + 18},${sy - 6} ${sx + an - 6},${sy - 2} ${sx + an},${sy + 14} L${ci},${hy + (edad === 20 ? 14 : 40)} H${-ci} Z`;
    return (
      <g transform={`translate(${x} ${y}) scale(${flip ? -s : s} ${s})`}>
        <ellipse cy={2} rx={104} ry={13} fill={p.tinta} opacity={0.22} />
        {[I, D].map((q, i) => {
          const l = i ? 1 : -1, corto = edad === 20 ? 0.8 : 1;
          return <g key={i}><Tubo d={L(q.k, q.t)} c={edad === 20 ? p.papel : pant} g={22} />
            <Tubo d={L(q.o, q.k, mitad(q.k, q.t, corto))} c={edad === 20 ? pant : traje} g={gP} cap="butt" />
            <Forma d={`M${q.t.x - 22},${-34} H${q.t.x + 16} C${q.t.x + 24},-30 ${q.t.x + 50},-32 ${q.t.x + 54},-6 V0 H${q.t.x - 24} Z`} c={p.oscuro} sombra={`M${q.t.x - 30},-12 H${q.t.x + 60} V4 H${q.t.x - 30}Z`} key={l} /></g>;
        })}
        <Tubo d={`M${sx},${sy + 10} L${sx + lean * 0.6 + 2},${sy - 40}`} c={p.base} g={34} cap="butt" />
        <Forma d={torso} c={traje} sombra={`M${sx + 8},${sy - 10} H${sx + 90} V${hy + 60} H-10 C10,${hy - 40} ${sx + 26},${sy + 70} ${sx + 8},${sy - 10}Z`} punto={edad === 20 ? mezcla(p.papel, p.oscuro, 0.4) : undefined} />
        {edad === 20 ? (
          <g><Forma d={`M-39,${hy - 14} H39 L46,${hy + 34} H-46 Z`} c={pant} w={6} />
            {/* tirantes con botón */}
            <Tubo d={`M-24,${sy} L-22,${hy - 8}`} c={p.oscuro} g={13} w={5} cap="butt" /><Tubo d={`M24,${sy} L22,${hy - 8}`} c={p.oscuro} g={13} w={5} cap="butt" />
            <circle cx={-22} cy={hy - 2} r={5} fill={p.papel} /><circle cx={22} cy={hy - 2} r={5} fill={p.papel} />
            <Forma d={`M0,${sy + 8} L-24,${sy - 10} L-30,${sy + 14} L-10,${sy + 26}Z`} c={p.papel} w={5} /><Forma d={`M0,${sy + 8} L24,${sy - 10} L30,${sy + 14} L10,${sy + 26}Z`} c={p.papel} w={5} />
            <Linea d={`M0,${sy + 30} V${hy - 16}`} w={4} /></g>
        ) : (
          <g><Forma d={`M${sx - 22},${sy - 6} H${sx + 22} L${sx * 0.6},${sy + 92}Z`} c={p.papel} w={5} />
            <Forma d={`M${sx - 7},${sy + 2} H${sx + 7} L${sx * 0.8 + 11},${sy + 62} L${sx * 0.7},${sy + 80} L${sx * 0.8 - 11},${sy + 62}Z`} c={p.base} w={5} />
            <Forma d={`M${sx - 24},${sy - 8} L${sx - 44},${sy + 34} L${sx - 28},${sy + 42} L${sx * 0.6},${sy + 100} Z`} c={traje} w={5} /><Forma d={`M${sx + 24},${sy - 8} L${sx + 44},${sy + 34} L${sx + 28},${sy + 42} L${sx * 0.6},${sy + 100} Z`} c={traje} w={5} />
            <Linea d={`M${sx * 0.6},${sy + 100} L0,${hy + 38}`} w={5} /><circle cx={sx * 0.4 + 11} cy={sy + 120} r={5} fill={p.papel} />
            {viejo ? <Linea d={`M-52,${hy + 6} q14,-10 26,2 M34,${hy + 14} q12,-12 24,-2 M-46,${sy + 90} q12,10 24,4`} w={4} /> : <Linea d={`M22,${sy + 62} h22`} w={5} c={p.papel} />}</g>
        )}
        {delantal ? ( // Partes: peto, cintas al cuello y a la cintura, falda, bolsillo, manchas
          <g><Linea d={`M-26,${sy + 40} L-14,${sy - 4} M26,${sy + 40} L14,${sy - 4}`} w={8} /><Tubo d={`M-38,${hy - 22} H38`} c={p.acento} g={16} w={5} cap="butt" />
            <Forma d={`M-28,${sy + 38} H28 L32,${hy - 26} L58,${hy - 16} L64,${hy + 116} C20,${hy + 128} -20,${hy + 128} -64,${hy + 116} L-58,${hy - 16} L-32,${hy - 26}Z`} c={p.acento} sombra={`M20,${sy + 30} H80 V${hy + 140} H-60 C30,${hy + 100} 34,${hy} 20,${sy + 30}Z`} />
            <Forma d={`M-28,${hy + 22} H28 V${hy + 66} H-28Z`} c={p.acento} w={5} /></g>
        ) : null}
        {Brazo(A, -1, izq)}{Brazo(B, 1, der)}
        <g transform={`translate(${sx + lean * 0.9 + 2} ${sy - 104 + (viejo ? 14 : 0)}) rotate(${viejo ? 6 : 0})`}><CabezaTu cara={cara} edad={edad} oreja={oreja} /></g>
      </g>);
  };

/** Silla de la pensión. Partes: respaldo con 2 travesaños, asiento a 165 u (45 cm), 4 patas, travesaño bajo. Pies en (0,0). */
export const Silla: React.FC = () => (
  <g><Tubo d="M-72,-8 V-150 M72,-8 V-150" c="#8a5a3c" g={16} cap="butt" />
    <Tubo d="M-112,-160 V-400 M112,-160 V-400" c="#a56b45" g={22} /><Tubo d="M-112,-384 H112" c="#a56b45" g={28} /><Tubo d="M-112,-300 H112" c="#a56b45" g={20} />
    <Tubo d="M-112,-4 V-160 M112,-4 V-160" c="#a56b45" g={20} cap="butt" /><Tubo d="M-112,-60 H112" c="#8a5a3c" g={12} w={6} />
    <Forma d="M-130,-172 H130 V-146 H-130Z" c="#a56b45" sombra="M-130,-156 H130 V-140 H-130Z" /></g>
);

/* ================================ CONSUELO ================================ */
export type Peinado = 'nina' | 'joven' | 'madura' | 'hoy';
export const CabezaConsuelo: React.FC<{cara: Cara; gafas?: boolean; canas?: boolean; peinado?: Peinado}> = ({cara, gafas, canas, peinado}) => {
  const p = React.useContext(Pal);
  const base = mezcla(p.tinta, p.acento, 0.18);
  const pelo = canas ? mezcla(p.papel, p.tinta, 0.35) : peinado === 'madura' ? mezcla(base, p.papel, 0.3) : base, brillo = canas ? p.papel : mezcla(pelo, p.papel, 0.35);
  // Seña de familia en las tres edades de la hija y en la bisnieta: lazo del color del vestido de Consuelo.
  const lazo = (x: number, y: number, k = 1) => <g transform={`translate(${x} ${y}) scale(${k})`}><Forma d="M0,0 C-14,-24 -40,-20 -36,0 C-40,20 -14,24 0,0Z M0,0 C14,-24 40,-20 36,0 C40,20 14,24 0,0Z" c={p.acento} w={5} /><circle r={9} fill={p.acento} stroke={p.tinta} strokeWidth={5} /></g>;
  return (
    <g>
      {peinado === 'nina' ? [-1, 1].map((l) => <g key={l} transform={l === 1 ? 'translate(6 0)' : undefined}><Forma d={`M${l * 50},-30 C${l * 104},-34 ${l * 112},26 ${l * 80},56 C${l * 74},30 ${l * 58},16 ${l * 46},6Z`} c={pelo} /></g>)
        : peinado === 'joven' ? <Forma d="M-48,-70 C-100,-56 -92,6 -96,44 C-98,74 -60,80 -40,66 L60,60 C86,72 104,50 86,24 C92,-30 72,-84 40,-90Z" c={pelo} sombra="M-110,30 H-40 V90 H-110Z" />
          : peinado === 'madura' ? <Forma d="M-44,-78 C-70,-120 -10,-140 6,-104 C-6,-86 -20,-74 -44,-78Z" c={pelo} />
            : peinado === 'hoy' ? <Forma d="M-40,-76 C-92,-118 -138,-70 -122,-6 C-116,28 -130,48 -104,66 C-92,36 -88,8 -84,-18 C-78,-52 -62,-62 -40,-56Z" c={pelo} sombra="M-150,0 H-90 V80 H-150Z" />
              : <g>
        {/* moño bajo con el lápiz clavado */}
        <g transform="translate(-84 17) rotate(177)"><Cosa o="lapiz" /></g>
        <Forma d="M-58,2 C-84,-14 -120,2 -118,30 C-117,58 -84,68 -56,50Z" c={pelo} sombra="M-120,36 C-96,40 -76,36 -56,24 V70 H-120Z" /><Linea d="M-104,22 C-94,8 -78,8 -66,16 M-102,38 C-92,28 -80,26 -66,30" w={4} c={brillo} />
      </g>}
      <Forma d="M-62,-10 C-62,-64 -30,-84 4,-84 C44,-84 64,-54 64,-12 C72,8 70,40 52,60 C32,80 -14,82 -38,66 C-58,50 -62,20 -62,-10Z" c={p.piel} sombra="M-70,0 C-46,30 -40,62 -6,72 L4,100 H-70Z" punto={mezcla(p.piel, p.acento, 0.65)} />
      <Forma d="M-46,-6 C-62,-14 -70,2 -64,16 C-60,26 -50,28 -44,20Z" c={p.piel} w={6} />{peinado === 'nina' ? null : <circle cx={-56} cy={34} r={7} fill={p.papel} stroke={p.tinta} strokeWidth={5} />}
      <Forma d="M-58,-2 C-84,-46 -58,-106 4,-106 C58,-106 82,-62 68,-20 C62,-42 44,-58 20,-68 C2,-50 -28,-46 -40,-24 C-44,-12 -44,-6 -46,0Z" c={pelo} sombra="M-80,-60 C-50,-60 -20,-56 20,-68 L10,-40 L-40,20 H-90Z" />
      {peinado ? null : <Forma d="M20,-68 C10,-84 -4,-94 -20,-98 C-6,-104 14,-100 28,-88 C36,-80 34,-72 40,-60 Z" c={p.papel} w={4} />}
      <Linea d="M-54,-44 C-44,-66 -26,-74 -6,-74 M52,-74 C58,-66 62,-56 62,-46" w={4} c={brillo} />
      {peinado === 'nina' ? <g>{lazo(-62, -38, 0.8)}{lazo(70, -40, 0.62)}</g> : peinado === 'joven' ? lazo(-44, -86) : peinado === 'madura' ? lazo(-48, -80, 0.7) : peinado === 'hoy' ? lazo(-54, -66, 0.6) : null}
      <circle cx={-14} cy={30} r={13} fill={p.acento} opacity={0.45} /><circle cx={57} cy={27} r={8} fill={p.acento} opacity={0.45} />
      <Ojo x={2} y={-6} rx={15} ry={16} cara={cara} piel={p.piel} pup={7.5} /><Ojo x={42} y={-6} rx={12} ry={15} cara={cara} piel={p.piel} pup={7.5} />
      <Linea d="M-13,-12 L-23,-18 M53,-14 L61,-20" w={5} />
      <Ceja x1={-20} x2={16} y={-36} c={cara} /><Ceja x1={32} x2={58} y={-36} c={cara} der />
      <Boca b={cara.boca} x={24} y={45} k={0.85} /><Linea d="M6,74 Q22,82 40,73" w={4} />
      {gafas ? <g fill="none" stroke={p.tinta} strokeWidth={6}><circle cx={1} cy={-2} r={24} /><ellipse cx={47} cy={-2} rx={19} ry={23} /><path d="M24,-5 Q27,-11 29,-5 M-23,-4 L-52,-2" fill="none" /></g> : null}
      <Forma d="M24,2 C40,-4 62,2 61,17 C60,31 38,31 27,23" c={p.piel} w={6} /><path d="M24,5 L27,22" stroke={p.piel} strokeWidth={8} />
      {canas || peinado === 'madura' ? <Linea d="M-18,-2 L-28,0 M-16,6 L-25,11 M-6,42 Q-12,50 -7,58" w={4} /> : null}
    </g>);
};

export const Consuelo: React.FC<{x: number; y: number; s?: number; pose?: Pose; cara?: Cara; gafas?: boolean; canas?: boolean; sentada?: boolean; izq?: Objeto; der?: Objeto; flip?: boolean}> =
  ({x, y, s = 1, pose = POSES.quieto, cara = CARAS.neutra, gafas, canas, sentada, izq, der, flip}) => {
    const p = React.useContext(Pal);
    const sy = -388, baja = sentada ? 62 : 0; // al sentarse baja 62 u: el asiento queda a 165 u (45 cm)
    const brazo = (l: -1 | 1, a: number, b: number) => {
      const o = {x: l * 60, y: sy + 28}, e = paso(o, a, l, 86), h = paso(e, a + b, l, 70);
      return {o, e, h, ang: a + b};
    };
    const A = brazo(-1, pose.la, pose.la2), B = brazo(1, pose.ra, pose.ra2);
    const Brazo = (b: typeof A, l: -1 | 1, o?: Objeto) => <g><Tubo d={L(b.e, b.h)} c={p.piel} g={34} /><Tubo d={L(b.o, b.e, mitad(b.e, b.h, 0.45))} c={p.acento} g={52} />
      <Tubo d={L(mitad(b.e, b.h, 0.42), mitad(b.e, b.h, 0.64))} c={p.papel} g={50} cap="butt" /><Mano en={b.h} ang={b.ang} lado={l} c={p.piel} cosa={o} k={1.08} /></g>;
    const bajo = sentada ? -118 : -84, bajoV = bajo;
    return (
      <g transform={`translate(${x} ${y}) scale(${flip ? -s : s} ${s})`}>
        <ellipse cy={2} rx={128} ry={14} fill={p.tinta} opacity={0.22} />
        {sentada ? <Silla /> : null}
        {[-1, 1].map((l) => <g key={l}><Tubo d={`M${l * 40},${bajo - 20} L${l * 38},-24`} c={mezcla(p.papel, p.tinta, 0.25)} g={36} cap="butt" />
          <Forma d={`M${l * 38 - 24},-36 H${l * 38 + 20} C${l * 38 + 34},-30 ${l * 38 + 48},-24 ${l * 38 + 48},0 H${l * 38 - 26} Z`} c={p.tinta} /><Linea d={`M${l * 38 - 12},-22 H${l * 38 + 20}`} w={4} c={p.papel} /></g>)}
        <g transform={`translate(0 ${baja})`}>
          <Tubo d={`M2,${sy + 14} V${sy - 26}`} c={p.piel} g={48} cap="butt" />
          <Forma d={`M-66,${sy + 18} C-60,${sy - 4} -24,${sy - 6} 0,${sy - 6} C24,${sy - 6} 60,${sy - 4} 66,${sy + 18} C80,${sy + 70} 86,${sy + 110} 82,${sy + 140} C112,${sy + 176} 122,${bajoV - 100 - baja} 126,${bajoV - baja} C60,${bajoV + 14 - baja} -60,${bajoV + 14 - baja} -126,${bajoV - baja} C-122,${bajoV - 100 - baja} -112,${sy + 176} -82,${sy + 140} C-86,${sy + 110} -80,${sy + 70} -66,${sy + 18}Z`}
            c={p.acento} sombra={`M40,${sy - 10} H140 V0 H-90 C60,-60 70,${sy + 150} 40,${sy - 10}Z`} />
          {/* cuello redondo + delantal: peto, cinta, falda, bolsillo */}
          <Forma d={`M-58,${sy + 54} C-20,${sy + 64} 20,${sy + 64} 58,${sy + 54} L70,${sy + 138} C98,${sy + 176} 98,${bajoV - 110 - baja} 100,${bajoV - 30 - baja} C50,${bajoV - 14 - baja} -50,${bajoV - 14 - baja} -100,${bajoV - 30 - baja} C-98,${bajoV - 110 - baja} -98,${sy + 176} -70,${sy + 138}Z`}
            c={p.papel} sombra={`M44,${sy + 40} H120 V0 H-60 C60,-90 64,${sy + 140} 44,${sy + 40}Z`} punto={mezcla(p.papel, p.oscuro, 0.4)} />
          <Linea d={`M-52,${sy + 56} L-38,${sy} M52,${sy + 56} L38,${sy}`} w={9} />
          <Tubo d={`M-74,${sy + 138} C-30,${sy + 150} 30,${sy + 150} 74,${sy + 138}`} c={p.oscuro} g={18} w={6} cap="butt" />
          {sentada ? null : <Forma d={`M-34,${sy + 178} H34 V${sy + 226} C20,${sy + 236} -20,${sy + 236} -34,${sy + 226}Z`} c={p.papel} w={5} />}
          <Forma d={`M0,${sy + 10} C-12,${sy - 8} -30,${sy - 14} -40,${sy - 8} C-50,${sy + 8} -40,${sy + 30} -22,${sy + 34} C-8,${sy + 32} 0,${sy + 22} 0,${sy + 10}Z`} c={p.papel} w={5} />
          <Forma d={`M0,${sy + 10} C12,${sy - 8} 30,${sy - 14} 40,${sy - 8} C50,${sy + 8} 40,${sy + 30} 22,${sy + 34} C8,${sy + 32} 0,${sy + 22} 0,${sy + 10}Z`} c={p.papel} w={5} />
          {gafas ? null : <g fill="none" stroke={p.tinta} strokeWidth={5}><path d={`M-32,${sy + 4} Q-26,${sy + 60} -16,${sy + 78} M32,${sy + 4} Q26,${sy + 60} 16,${sy + 78}`} strokeWidth={3.5} /><circle cx={-17} cy={sy + 90} r={13} fill="#fffdf4" /><circle cx={17} cy={sy + 90} r={13} fill="#fffdf4" /><path d={`M-4,${sy + 88} q4,-5 8,0`} /></g>}
          {Brazo(A, -1, izq)}{Brazo(B, 1, der)}
          <g transform={`translate(4 ${sy - 80})`}><CabezaConsuelo cara={cara} gafas={gafas} canas={canas} /></g>
        </g>
      </g>);
  };
