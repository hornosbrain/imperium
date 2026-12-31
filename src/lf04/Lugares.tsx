// LF04 · Biblioteca de lugares del «vuelves a 1920»: calle, tienda, playa, bolsa, supermercado y garaje. Dibujo propio; de la referencia solo sale qué sitios hacen falta.
// Mismo marco que Pension.tsx (2240 de ancho, y = 0 al fondo del suelo, suelo hasta 180). Cada lugar tiene su escala: personaje s = ESCALA[lugar].
// Sin amarillo ni verde: en Imperium son solo del dinero.
import React from 'react';
import {ANCHO, Apoyo, Caja, caja, CIELO, Cuarto, Fachada, GRIS, Lampara, M1, M2, TECHO, Ventana, VIDRIO} from './Pension';
import {Forma, Linea, mezcla, Pal, Tubo, Txt} from './tinta';

export const UM = 366; // u por metro de los personajes a s = 1
export const ESCALA = {calle: 160 / UM, tienda: 1, playa: 200 / UM, bolsa: 240 / UM, super: 270 / UM, garaje: 340 / UM};
export const MALVA = '#8d5f78', LADRILLO = '#b5604a', ROSA = '#eab4a6';
export const usePal = () => React.useContext(Pal);
/** Azar estable 0-1. */
export const azar = (i: number, k = 1) => { const v = Math.sin(i * 127.1 + k * 311.7) * 43758.5453; return v - Math.floor(v); };
export const serie = (n: number) => Array.from({length: n}, (_, i) => i);

/** Pieza plana (relleno + tinta), para lo pequeño o lejano. */
export const Pl: React.FC<{d: string; c: string; w?: number}> = ({d, c, w = 5}) => <path d={d} fill={c} stroke={usePal().tinta} strokeWidth={w} strokeLinejoin="round" />;
export const Cartel: React.FC<{x: number; y: number; w: number; h: number; t: string; s: number; c?: string; tc?: string; l?: number}> = ({x, y, w, h, t, s, c, tc, l}) => {
  const p = usePal();
  return <g><Caja x={x} y={y} w={w} h={h} c={c ?? p.papel} l={l} punto={mezcla(c ?? p.papel, p.oscuro, 0.3)} /><Txt x={x + w / 2} y={y + h / 2 + s * 0.35} t={t} s={s} c={tc} /></g>;
};
/** Rueda: goma, llanta, radios, buje. (x, y) = centro. */
const Rueda: React.FC<{x: number; y: number; r: number; n?: number; c: string}> = ({x, y, r, n = 10, c}) => {
  const p = usePal();
  return <g><circle cx={x} cy={y} r={r} fill={p.tinta} /><circle cx={x} cy={y} r={r * 0.8} fill={mezcla(p.papel, p.tinta, 0.25)} />
    {serie(n).map((i) => <path key={i} d={`M${x},${y} L${x + Math.cos((i * 2 * Math.PI) / n) * r * 0.82},${y + Math.sin((i * 2 * Math.PI) / n) * r * 0.82}`} stroke={c} strokeWidth={r * 0.1} />)}
    <circle cx={x} cy={y} r={r * 0.8} fill="none" stroke={p.tinta} strokeWidth={4} /><circle cx={x} cy={y} r={r * 0.2} fill={c} stroke={p.tinta} strokeWidth={4} /></g>;
};
/** Toldo a rayas con faldón de ondas. */
export const Toldo: React.FC<{x: number; y: number; w: number; h: number; c: string; n?: number; vuelo?: number}> = ({x, y, w, h, c, n = 8, vuelo = 24}) => {
  const p = usePal(), a = w / n, b = (w + vuelo * 2) / n;
  return <g>{serie(n).map((i) => { const x2 = x - vuelo + i * b; return <Pl key={i} d={`M${x + i * a},${y} h${a} L${x2 + b},${y + h} v${h * 0.16} a${b / 2},${h * 0.2} 0 0 1 ${-b},0 v${-h * 0.16}Z`} c={i % 2 ? p.papel : c} />; })}<Linea d={`M${x - vuelo},${y + h} H${x + w + vuelo}`} w={4} /></g>;
};
/** Género de estantería. (x, y) = base izquierda; lata, tarro, caja o botella según i. */
export const Genero: React.FC<{x: number; y: number; h: number; i: number}> = ({x, y, h, i}) => {
  const p = usePal(), c = [p.acento, p.oscuro, MALVA, mezcla(p.base, p.papel, 0.35), LADRILLO][(i * 7) % 5], a = h * 0.62;
  switch ((i * 5) % 4) {
    case 0: return <g><Pl d={caja(x, y - h * 0.8, a, h * 0.8)} c={c} w={4} /><path d={caja(x + 2, y - h * 0.58, a - 4, h * 0.32)} fill={p.papel} /><Linea d={`M${x - 2},${y - h * 0.8} h${a + 4}`} w={7} c={p.tinta} /></g>;
    case 1: return <g><Pl d={`M${x},${y} V${y - h * 0.6} q0,${-h * 0.12} ${a * 0.2},${-h * 0.12} h${a * 0.6} q${a * 0.2},0 ${a * 0.2},${h * 0.12} V${y}Z`} c={VIDRIO} w={4} /><path d={caja(x + 4, y - h * 0.44, a - 8, h * 0.42)} fill={c} /><Pl d={caja(x + a * 0.12, y - h * 0.86, a * 0.76, h * 0.14)} c={M2} w={4} /></g>;
    case 2: return <g><Pl d={caja(x, y - h * 0.92, a, h * 0.92)} c={p.papel} w={4} /><path d={caja(x + 2, y - h * 0.9, a - 4, h * 0.3)} fill={c} /><circle cx={x + a / 2} cy={y - h * 0.3} r={a * 0.2} fill={c} /></g>;
    default: return <g><Pl d={`M${x + a * 0.1},${y} V${y - h * 0.55} q${a * 0.25},${-h * 0.1} ${a * 0.25},${-h * 0.4} h${a * 0.3} q0,${h * 0.3} ${a * 0.25},${h * 0.4} V${y}Z`} c={c} w={4} /><path d={caja(x + a * 0.14, y - h * 0.42, a * 0.72, h * 0.22)} fill={p.papel} /></g>;
  }
};
/** Estantería: laterales, baldas y género. `lleno` 0-1. */
export const Estantes: React.FC<{x: number; y: number; w: number; h: number; filas: number; lleno?: number; c?: string; semilla?: number}> = ({x, y, w, h, filas, lleno = 1, c = M1, semilla = 0}) => {
  const p = usePal(), b = h / filas, a = b * 0.76, n = Math.floor((w - 40) / (a * 0.74)), paso = (w - 40) / n;
  return <g><path d={caja(x, y, w, h)} fill={mezcla(c, p.tinta, 0.42)} stroke={p.tinta} strokeWidth={6} />
    {serie(filas).map((f) => <g key={f}>{serie(n).filter((i) => ((i * 13 + f * 7 + semilla) % 20) / 20 < lleno).map((i) => <Genero key={i} x={x + 24 + i * paso} y={y + (f + 1) * b - 12} h={a} i={Math.floor(i / 3) + f * 3 + semilla} />)}<Pl d={caja(x, y + (f + 1) * b - 12, w, 14)} c={c} /></g>)}
    <Pl d={caja(x - 8, y - 8, 20, h + 14) + caja(x + w - 12, y - 8, 20, h + 14) + caja(x - 14, y - 18, w + 28, 16)} c={c} /></g>;
};
/** Caja registradora. (x, y) = centro de la base; 40 cm de ancho a e u/m. Partes: cajón, cuerpo, teclas, visor, manivela. */
export const Registradora: React.FC<{x: number; y: number; e: number; t?: string}> = ({x, y, e, t = '0,05'}) => {
  const p = usePal();
  return <g transform={`translate(${x} ${y}) scale(${e / UM})`}><Linea d="M82,-120 h26 v-44" w={10} /><circle cx={108} cy={-172} r={12} fill={p.acento} stroke={p.tinta} strokeWidth={5} />
    <Caja x={-92} y={-48} w={184} h={48} c={M2} /><circle cx={0} cy={-24} r={8} fill={p.papel} stroke={p.tinta} strokeWidth={4} />
    <Forma d="M-80,-48 L-74,-130 C-70,-160 -56,-168 -40,-170 H40 C56,-168 70,-160 74,-130 L80,-48Z" c={mezcla(MALVA, p.papel, 0.25)} sombra="M40,-180 H90 V-40 H30Z" />
    {serie(10).map((i) => <circle key={i} cx={-46 + (i % 5) * 23} cy={-96 + Math.floor(i / 5) * 26} r={8} fill={p.papel} stroke={p.tinta} strokeWidth={4} />)}
    <Caja x={-62} y={-226} w={124} h={58} c={p.papel} /><Txt x={0} y={-184} t={t} s={36} /></g>;
};
export const Nube: React.FC<{x: number; y: number; s?: number; c?: string}> = ({x, y, s = 1, c}) => <path transform={`translate(${x} ${y}) scale(${s})`} d="M0,0 C-30,0 -34,-34 -4,-38 C4,-70 56,-76 70,-46 C96,-66 134,-44 126,-18 C150,-16 148,0 128,0Z" fill={c ?? usePal().papel} />;
export const Edificios: React.FC<{y: number; c: string; v: string; alto?: number; n?: number}> = ({y, c, v, alto = 1, n = 18}) => <g>{serie(n).map((i) => { const w = ANCHO / n, h = (150 + ((i * 97) % 11) * 26) * alto, x = i * w; return <g key={i}><path d={caja(x, y - h, w + 1, h) + (i % 4 === 1 ? `M${x + w * 0.2},${y - h} v${-40 * alto} h${w * 0.6} v${40 * alto}Z M${x + w * 0.46},${y - h - 38 * alto} v${-50 * alto} h${w * 0.08} v${50 * alto}Z` : '')} fill={c} />{serie(Math.floor(h / 44) * 3).map((k) => ((k * 7 + i) % 5 ? <rect key={k} x={x + w * (0.16 + (k % 3) * 0.26)} y={y - h + 18 + Math.floor(k / 3) * 44} width={w * 0.14} height={20} fill={v} /> : null))}</g>; })}</g>;

/* ================================ CALLE ================================ */
/** Coche descubierto de 1920, 3,4 × 2 m a 160 u/m, mira a la izquierda. (x, y) = suelo. Partes: 4 ruedas (2 visibles), capó, radiador, faro, parabrisas, carrocería, 2 asientos, volante, capota, estribo, guardabarros. */
export const Coche: React.FC<{x: number; y: number; flip?: boolean}> = ({x, y, flip}) => {
  const p = usePal(), c = mezcla(p.oscuro, p.papel, 0.1);
  return <g transform={`translate(${x} ${y}) scale(${flip ? -1 : 1} 1)`}><path d="M-270,-6 H280 L300,10 H-250Z" fill={p.tinta} opacity={0.25} />
    <Linea d="M-52,-196 L-34,-312 M96,-190 V-312 M226,-196 L212,-312" w={8} />
    <Forma d="M-20,-196 C-14,-240 20,-240 26,-196Z M126,-196 C132,-248 176,-248 182,-196Z" c={M2} w={5} /><Linea d="M-46,-170 L-8,-218 M-22,-236 L10,-202" w={7} />
    <Forma d="M-236,-184 C-200,-196 -120,-200 -62,-200 V-176 L-40,-176 L-30,-196 H62 V-178 H92 V-200 H232 C244,-160 240,-110 226,-84 H-236Z" c={c} sombra="M-240,-116 H240 V-80 H-240Z M180,-210 H250 V-80 H200Z" />
    <Linea d="M-62,-198 V-86 M62,-190 V-90 M92,-190 V-90 M-190,-160 v44 M-166,-162 v46 M-142,-164 v48 M-118,-164 v48" w={5} />
    <Forma d="M-262,-192 h26 v110 h-26Z" c={GRIS} w={6} /><circle cx={-262} cy={-150} r={20} fill={p.papel} stroke={p.tinta} strokeWidth={6} />
    <Forma d="M-62,-200 L-84,-300 H-66 L-44,-200Z" c={VIDRIO} w={6} />
    <Forma d="M-92,-312 C-60,-340 180,-344 236,-312 L230,-292 H-88Z" c={M2} sombra="M-92,-306 H240 V-290 H-92Z" />
    <Rueda x={-172} y={-60} r={60} c={LADRILLO} /><Rueda x={170} y={-60} r={60} c={LADRILLO} />
    <Linea d="M-246,-84 C-232,-142 -116,-142 -98,-74 L-84,-60 H84 L98,-74 C116,-142 232,-142 248,-84" w={13} /></g>;
};
/** Caballo (1,6 m a la cruz) con carro de manzanas a 160 u/m; mira a la derecha. (x, y) = suelo bajo el pecho del caballo. */
export const CarroManzanas: React.FC<{x: number; y: number}> = ({x, y}) => {
  const p = usePal(), pelo = mezcla(M1, p.papel, 0.12), crin = p.tinta, lejos = mezcla(pelo, p.tinta, 0.35);
  return <g transform={`translate(${x} ${y})`}><path d="M-680,-6 H130 L150,10 H-660Z" fill={p.tinta} opacity={0.25} />
    <Tubo d="M52,-150 L60,-78 L54,-12" c={lejos} g={24} w={6} /><Tubo d="M-104,-150 L-120,-84 L-108,-12" c={lejos} g={24} w={6} />
    <Forma d="M-146,-212 C-190,-200 -186,-120 -172,-74 C-160,-96 -150,-150 -138,-180Z" c={crin} w={5} />
    <Forma d="M-154,-180 C-156,-236 -96,-244 -30,-232 C14,-226 44,-240 66,-264 C92,-300 108,-330 132,-346 L136,-374 L154,-350 C178,-338 200,-304 222,-280 C230,-262 212,-246 194,-250 C176,-262 160,-270 146,-268 C126,-248 122,-214 110,-180 C102,-150 78,-140 46,-138 C0,-128 -60,-126 -104,-142 C-134,-146 -152,-156 -154,-180Z" c={pelo} sombra="M-160,-168 C-60,-150 60,-160 120,-200 V-120 H-160Z" />
    <Forma d="M134,-352 C96,-340 74,-296 58,-262 C40,-240 30,-236 22,-236 C50,-272 70,-330 112,-362Z" c={crin} w={5} />
    <circle cx={168} cy={-312} r={7} fill={p.tinta} /><Linea d="M208,-272 l4,-4 M192,-256 q12,-2 20,-10" w={5} /><Linea d="M150,-290 L186,-326 M178,-262 L204,-300 M160,-300 L30,-226" w={5} c={LADRILLO} />
    <Tubo d="M84,-146 L88,-76 L84,-12" c={pelo} g={27} w={6} /><Tubo d="M-124,-156 L-146,-84 L-134,-12" c={pelo} g={29} w={6} />
    <Pl d="M66,-18 h34 l6,20 h-44Z M-152,-18 h34 l6,20 h-44Z" c={p.tinta} /><Forma d="M62,-262 C36,-226 34,-170 48,-134 L66,-134 C56,-174 58,-220 82,-258Z" c={LADRILLO} w={5} /><Linea d="M50,-172 H-250" w={10} />
    {serie(27).map((i) => { const f = i < 12 ? 0 : i < 21 ? 1 : 2, n = [12, 9, 6][f], k = i - [0, 12, 21][f]; return <g key={i}><circle cx={-440 + (k - (n - 1) / 2) * 34} cy={-232 - f * 26} r={20} fill={(i * 3) % 4 ? p.acento : mezcla(p.acento, MALVA, 0.5)} stroke={p.tinta} strokeWidth={5} /><path d={`M${-440 + (k - (n - 1) / 2) * 34},${-250 - f * 26} l4,-9`} stroke={p.tinta} strokeWidth={4} /></g>; })}
    <Caja x={-664} y={-222} w={444} h={44} c={M1} /><Caja x={-664} y={-172} w={444} h={44} c={M1} /><Tubo d="M-650,-228 V-124 M-234,-228 V-124" c={M2} g={16} w={5} cap="butt" />
    <Cartel x={-530} y={-206} w={180} h={62} t="MANZANAS" s={26} /><Rueda x={-442} y={-72} r={72} n={12} c={M1} /></g>;
};
/** Local de planta baja (3,2 m). Partes: zócalo, escaparate, puerta con cristal, rótulo, toldo. */
const Local: React.FC<{x: number; w: number; nombre: string; c: string; puertaIzq?: boolean; toldo?: string; children?: React.ReactNode}> = ({x, w, nombre, c, puertaIzq, toldo, children}) => {
  const p = usePal(), px = puertaIzq ? x + 26 : x + w - 166, ex = puertaIzq ? x + 196 : x + 28, ew = w - 226;
  return <g><Caja x={x} y={-520} w={w} h={520} c={c} /><Caja x={px} y={-352} w={140} h={352} c={mezcla(c, p.tinta, 0.3)} /><Pl d={caja(px + 22, -326, 96, 190)} c={mezcla(p.oscuro, p.papel, 0.2)} /><Linea d={`M${px + 36},-190 L${px + 82},-290`} w={5} c={VIDRIO} /><circle cx={px + 122} cy={-164} r={7} fill={p.papel} stroke={p.tinta} strokeWidth={4} />
    <Pl d={caja(ex, -360, ew, 262)} c={mezcla(p.oscuro, p.papel, 0.2)} w={7} /><g transform={`translate(${ex} -98)`}>{children}</g><Linea d={`M${ex + ew * 0.7},-120 L${ex + ew * 0.86},-250 M${ex + ew * 0.8},-120 L${ex + ew * 0.93},-226`} w={5} c={VIDRIO} /><Caja x={ex - 10} y={-100} w={ew + 20} h={16} c={mezcla(c, p.papel, 0.4)} l={5} />
    <Cartel x={x + 14} y={-506} w={w - 28} h={66} t={nombre} s={44} c={mezcla(p.oscuro, p.tinta, 0.2)} tc={p.papel} />{toldo ? <Toldo x={ex - 6} y={-430} w={ew + 12} h={86} c={toldo} n={Math.round(ew / 60) * 2 - 1} /> : null}</g>;
};
/** Calle de 1920. Zona libre: x 780-1500, pies y 30-150. Coche y carro van aparte. */
export const Calle: React.FC<{children?: React.ReactNode}> = ({children}) => {
  const p = usePal(), acera = mezcla(GRIS, p.papel, 0.5), calzada = mezcla(MALVA, '#c9c3d3', 0.72);
  return <g><rect y={-1084} width={ANCHO} height={1084} fill={CIELO} /><Nube x={960} y={-900} s={1.3} /><Nube x={1290} y={-790} s={0.8} />
    <g transform="translate(700 0) scale(.42 1)"><Edificios y={-86} c={mezcla(MALVA, CIELO, 0.6)} v={mezcla(MALVA, CIELO, 0.8)} alto={1.75} n={12} /></g>
    <Fachada x={866} y={-600} w={170} h={560} c={mezcla(LADRILLO, CIELO, 0.45)} cols={3} filas={6} /><Fachada x={1290} y={-680} w={180} h={640} c={mezcla(MALVA, CIELO, 0.4)} cols={3} filas={7} />
    {/* depósito de agua */}<Linea d="M1330,-690 V-740 M1420,-690 V-740 M1330,-700 L1420,-738" w={6} /><Pl d="M1318,-836 H1432 V-740 H1318Z" c={M1} /><Pl d="M1306,-836 L1375,-886 L1444,-836Z" c={M2} /><Linea d="M1318,-806 H1432 M1318,-770 H1432" w={4} />
    {/* tren elevado: pilares, tablero, vagón con ventanas */}
    <Pl d="M1020,-326 h22 V-40 h-22Z M1300,-326 h22 V-40 h-22Z" c={p.oscuro} /><Linea d="M1040,-250 L1090,-318 M1302,-250 L1252,-318" w={9} /><Caja x={840} y={-352} w={680} h={36} c={p.oscuro} /><Caja x={960} y={-470} w={420} h={104} c={LADRILLO} /><Pl d="M950,-470 q10,-24 40,-24 h360 q30,0 40,24Z" c={M2} />{serie(7).map((i) => <Pl key={i} d={caja(984 + i * 54, -444, 36, 40)} c={p.papel} w={4} />)}<circle cx={1020} cy={-358} r={13} fill={p.tinta} /><circle cx={1320} cy={-358} r={13} fill={p.tinta} />
    {/* bocacalle con gente lejana */}<path d={caja(840, -90, 660, 92)} fill={acera} /><Pl d="M930,0 L1090,-90 H1250 L1410,0Z" c={calzada} w={4} />
    {serie(6).map((i) => { const x = 970 + i * 78, y = -16 - (i % 3) * 20, c = [p.oscuro, MALVA, M2][i % 3]; return <g key={i}><Linea d={`M${x - 6},${y} v13 M${x + 6},${y} v13`} w={6} /><Pl d={`M${x - 13},${y} L${x - 11},${y - 62} q11,-14 22,0 L${x + 13},${y}Z`} c={mezcla(c, CIELO, 0.25)} w={3} /><circle cx={x} cy={y - 80} r={10} fill={p.papel} stroke={p.tinta} strokeWidth={3} /><Pl d={`M${x - 15},${y - 85} h30 v-4 h-7 v-11 h-16 v11 h-7Z`} c={p.tinta} w={2} /></g>; })}
    {/* edificio izquierdo */}<Caja x={-20} y={-1100} w={880} h={1100} c={mezcla(LADRILLO, p.papel, 0.12)} />
    <path d={serie(46).map((i) => `M${20 + ((i * 173) % 800)},${-1070 + ((i * 67) % 520)} h34 M${40 + ((i * 173) % 800)},${-1052 + ((i * 67) % 520)} h30`).join('')} stroke={mezcla(LADRILLO, p.tinta, 0.35)} strokeWidth={4} />
    {serie(4).map((i) => <g key={i}><Caja x={60 + i * 196} y={-870} w={120} h={230} c={p.papel} /><Pl d={caja(76 + i * 196, -854, 88, 198)} c={mezcla(p.oscuro, p.papel, i === 2 ? 0.55 : 0.2)} /><Linea d={`M${76 + i * 196},-756 h88`} w={9} /><Caja x={46 + i * 196} y={-638} w={148} h={18} c={p.papel} l={5} /></g>)}
    <Forma d="M256,-700 h120 v46 h-120Z" c={MALVA} w={5} />{[280, 312, 346].map((x) => <circle key={x} cx={x} cy={-712} r={15} fill={p.acento} stroke={p.tinta} strokeWidth={4} />)}
    <Caja x={-20} y={-560} w={890} h={34} c={mezcla(LADRILLO, p.papel, 0.5)} />
    <Local x={0} w={850} nombre="ULTRAMARINOS CONSUELO" c={p.oscuro} toldo={p.acento}>{serie(9).map((i) => <Genero key={i} x={26 + i * 64} y={0} h={74} i={i} />)}{serie(7).map((i) => <Genero key={i} x={58 + i * 72} y={-116} h={66} i={i + 4} />)}<Linea d="M10,-112 H612" w={8} /></Local>
    {/* edificio derecho */}<Caja x={1490} y={-1100} w={780} h={1100} c={mezcla(MALVA, p.papel, 0.25)} />
    {serie(4).map((i) => <g key={i}><Caja x={1540 + i * 182} y={-880} w={110} h={240} c={p.papel} /><Pl d={`M${1554 + i * 182},-654 V-830 q41,-46 82,0 V-654Z`} c={mezcla(p.oscuro, p.papel, i === 1 ? 0.55 : 0.2)} /><Linea d={`M${1554 + i * 182},-750 h82`} w={9} /></g>)}
    {/* escalera de incendios */}<Linea d="M1690,-620 H2020 M1690,-700 H2020 M1690,-700 V-620 M2020,-700 V-620 M1730,-700 V-620 M1770,-700 V-620 M1810,-700 V-620 M1850,-700 V-620 M1890,-700 V-620 M1930,-700 V-620 M1950,-620 L1850,-1084 M1990,-620 L1890,-1084" w={7} /><Linea d={serie(9).map((i) => `M${1939 - i * 11},${-672 - i * 48} h40`).join('')} w={6} />
    <Caja x={1480} y={-560} w={790} h={34} c={mezcla(MALVA, p.papel, 0.6)} />
    <Local x={1500} w={740} nombre="SOMBREROS" c={M2} puertaIzq toldo={p.base}>{serie(4).map((i) => <g key={i} transform={`translate(${70 + i * 124} 0)`}><Linea d={`M0,0 V${-60 - (i % 2) * 62} M-24,0 H24`} w={8} c={p.papel} /><g transform={`translate(0 ${-60 - (i % 2) * 62})`}>{i % 2 ? <Pl d="M-54,0 h108 v-10 h-26 v-60 h-56 v60 h-26Z" c={p.tinta} /> : <Pl d="M-52,0 C-30,10 30,10 52,0 L34,-8 C36,-60 -36,-60 -34,-8Z" c={[p.acento, GRIS][i / 2]} />}</g></g>)}</Local>
    {/* acera, bordillo y calzada */}<path d={`M0,0 H${ANCHO} V46 H0Z`} fill={acera} /><Linea d={serie(15).map((i) => `M${i * 160},0 L${i * 170 - 60},46`).join('')} w={3} c={mezcla(acera, p.tinta, 0.35)} /><Linea d={`M0,0 H${ANCHO}`} />
    <Caja x={-20} y={44} w={ANCHO + 40} h={20} c={GRIS} /><path d={`M0,66 H${ANCHO} V190 H0Z`} fill={calzada} /><Linea d={serie(60).map((i) => `M${(i * 211) % ANCHO},${80 + ((i * 37) % 96)} h30`).join('')} w={4} c={mezcla(calzada, p.tinta, 0.25)} />
    {/* farola y boca de riego */}<Tubo d="M1470,34 V-420" c={p.oscuro} g={20} w={6} /><Forma d="M1446,38 L1456,-16 H1484 L1494,38Z" c={p.oscuro} /><circle cx={1470} cy={-452} r={34} fill={p.papel} stroke={p.tinta} strokeWidth={7} /><Pl d="M1450,-484 h40 l-10,-20 h-20Z" c={p.oscuro} />
    <Forma d="M900,38 V-40 C900,-66 940,-66 940,-40 V38Z" c={p.acento} sombra="M922,-70 H950 V40 H918Z" /><Pl d="M890,-14 h60 v18 h-60Z M892,30 h56 v10 h-56Z" c={p.acento} />
    {children}</g>;
};

/* ================================ TIENDA ================================ */
/** Ultramarinos por dentro (366 u/m). `crisis` = 1932: baldas casi vacías y color apagado. Tú: x 560-960; Consuelo detrás del mostrador, sobre una tarima de 20 cm (`detras`, x 1360-1700, pies en y -72). */
export const Tienda: React.FC<{crisis?: boolean; detras?: React.ReactNode; children?: React.ReactNode}> = ({crisis, detras, children}) => {
  const p = usePal(), g = (c: string) => (crisis ? mezcla(c, '#8b8fa0', 0.6) : c), pared = g(mezcla(p.papel, ROSA, 0.4)), mostr = g(p.oscuro), mad = g(M1);
  return <g><Cuarto pared={pared} suelo={[g(mezcla(M1, p.papel, 0.12)), g(mezcla(M1, p.tinta, 0.1))]}>{serie(28).map((i) => <path key={i} d={`M${i * 84},${TECHO} V0`} stroke={mezcla(pared, MALVA, 0.25)} strokeWidth={4} />)}<rect y={-330} width={ANCHO} height={330} fill={g(M2)} />{serie(28).map((i) => <path key={i} d={`M${i * 84},-330 V0`} stroke={mezcla(M2, p.tinta, 0.4)} strokeWidth={4} />)}<Forma d={caja(-20, -344, ANCHO + 40, 22)} c={mad} w={5} /></Cuarto>
    {/* puerta de la calle: marco, cristal, cartel, campanilla, tirador */}<Caja x={86} y={-790} w={358} h={790} c={g(M2)} /><Pl d={caja(118, -756, 294, 752)} c={mostr} /><path d={caja(156, -716, 218, 440)} fill={crisis ? GRIS : CIELO} stroke={p.tinta} strokeWidth={7} /><Fachada x={164} y={-640} w={202} h={364} c={g(mezcla(MALVA, p.papel, 0.35))} cols={2} filas={3} /><Pl d={caja(156, -216, 218, 160)} c={mezcla(mostr, p.tinta, 0.35)} />
    <Linea d="M210,-560 L265,-610 L320,-560" w={4} /><Cartel x={186} y={-560} w={158} h={74} t="ABIERTO" s={28} /><circle cx={392} cy={-340} r={14} fill={p.papel} stroke={p.tinta} strokeWidth={6} /><Linea d="M420,-812 q26,-4 26,18" w={6} /><Pl d="M428,-764 q18,-40 36,0Z" c={GRIS} />
    {/* escaparate */}<Ventana x={540} y={-860} w={400} h={400}><path d={caja(540, -860, 400, 400)} fill={crisis ? GRIS : CIELO} /><Fachada x={520} y={-760} w={210} h={320} c={g(mezcla(LADRILLO, p.papel, 0.3))} cols={3} filas={3} /><Fachada x={740} y={-820} w={240} h={400} c={g(mezcla(MALVA, p.papel, 0.35))} cols={3} filas={4} /></Ventana>
    {/* cartel de siempre */}<Linea d="M600,-392 L740,-420 L880,-392" w={4} /><Caja x={556} y={-394} w={368} h={132} c={p.papel} punto={mezcla(p.papel, p.oscuro, 0.3)} /><Txt x={740} y={-340} t="HOY NO SE FÍA," s={40} /><Txt x={740} y={-288} t="MAÑANA SÍ" s={40} c={p.acento} />
    <Estantes x={1060} y={-900} w={1100} h={520} filas={4} lleno={crisis ? 0.12 : 1} c={mad} />
    {/* escalera de la estantería */}<Tubo d="M1880,-350 L1936,-920 M1990,-350 L2036,-920" c={g(M2)} g={18} w={6} /><Linea d={serie(6).map((i) => `M${1888 + i * 9},${-430 - i * 84} h${106 - i}`).join('')} w={12} />
    <Lampara x={990} y={-700} />{detras}
    {/* mostrador: 94 cm, tablero, 5 cuarterones, zócalo */}<Apoyo x={1060} y={44} w={1100} /><Caja x={1060} y={-316} w={1110} h={354} c={mostr} l={8} />{serie(5).map((i) => <Caja key={i} x={1086 + i * 214} y={-270} w={190} h={250} c={mezcla(mostr, p.papel, 0.14)} />)}<Forma d={caja(1034, -346, 1160, 34)} c={mad} sombra={caja(1034, -326, 1160, 14)} w={8} /><Pl d={caja(1050, 8, 1130, 32)} c={mezcla(mostr, p.tinta, 0.4)} />
    {/* sobre el mostrador: báscula (base, columna, esfera, plato), tarro, libreta de fiado, caja */}
    <Forma d="M1110,-346 L1126,-380 H1244 L1260,-346Z" c={p.acento} /><Tubo d="M1185,-380 V-440" c={GRIS} g={26} w={6} /><circle cx={1185} cy={-500} r={66} fill={p.papel} stroke={p.tinta} strokeWidth={9} /><Linea d={serie(12).map((i) => `M${1185 + Math.cos(i * 0.5236) * 48},${-500 + Math.sin(i * 0.5236) * 48} L${1185 + Math.cos(i * 0.5236) * 55},${-500 + Math.sin(i * 0.5236) * 55}`).join('')} w={5} /><Linea d="M1185,-500 L1213,-528" w={6} c={p.acento} /><Forma d="M1110,-582 H1260 C1250,-560 1230,-556 1185,-556 C1140,-556 1120,-560 1110,-582Z" c={GRIS} />
    <Forma d="M1700,-350 V-450 q0,-22 20,-22 h64 q20,0 20,22 V-350Z" c={VIDRIO} />{crisis ? null : serie(9).map((i) => <circle key={i} cx={1722 + (i % 3) * 30} cy={-366 - Math.floor(i / 3) * 24} r={13} fill={[p.acento, p.papel, MALVA][(i * 2) % 3]} stroke={p.tinta} strokeWidth={4} />)}<Pl d={caja(1698, -490, 108, 22)} c={M2} />
    <g transform="translate(1390 -350)"><Forma d="M0,0 L22,-26 H196 L212,0Z" c={p.papel} w={6} /><Linea d="M108,-24 V-2 M40,-16 H92 M34,-8 H92 M124,-16 H178 M124,-8 H184" w={3.5} /></g><Cartel x={1420} y={-300} w={152} h={56} t="FIADO" s={36} /><Registradora x={2020} y={-346} e={UM} />
    {/* sacos, barril y escoba */}{crisis ? null : <g><Apoyo x={900} y={96} w={160} /><Forma d="M900,-110 C890,-60 880,40 900,94 H1066 C1086,40 1076,-60 1064,-110Z" c={mezcla(p.papel, M1, 0.3)} sombra="M1030,-120 H1090 V100 H1010Z" /><Forma d="M890,-126 C930,-170 1030,-172 1076,-126 C1060,-98 906,-98 890,-126Z" c={p.papel} w={6} /><Txt x={982} y={20} t="HARINA" s={34} /></g>}
    <g transform="translate(-440 0)"><Tubo d="M492,-30 L470,-520" c={M1} g={16} w={6} /><Forma d="M470,-40 H518 L536,60 H456Z" c={mezcla(M1, p.papel, 0.35)} sombra="M506,-40 H540 V60 H510Z" /><Linea d="M480,-10 L474,52 M496,-10 V54 M510,-10 L518,52" w={4} /></g>
    {children}</g>;
};

/* ================================ PLAYA ================================ */
const Palmera: React.FC<{x: number; y: number; s?: number; flip?: boolean}> = ({x, y, s = 1, flip}) => {
  const p = usePal(), hoja = mezcla(p.oscuro, p.base, 0.35);
  return <g transform={`translate(${x} ${y}) scale(${flip ? -s : s} ${s})`}><Tubo d="M0,0 C10,-160 40,-320 96,-460" c={M1} g={34} /><Linea d={serie(9).map((i) => `M${-10 + i * i * 1.15},${-40 - i * 46} l24,-6`).join('')} w={5} />
    {[[-190, 60], [-210, -40], [-110, -130], [60, -150], [190, -70], [190, 50]].map(([a, b], i) => <Forma key={i} d={`M96,-462 Q${96 + a * 0.5},${-500 + b * 0.5 - 60} ${96 + a},${-462 + b} Q${96 + a * 0.55},${-470 + b * 0.5} 96,-462Z`} c={i % 2 ? hoja : mezcla(hoja, p.oscuro, 0.4)} w={6} />)}<circle cx={82} cy={-446} r={15} fill={M2} stroke={p.tinta} strokeWidth={5} /><circle cx={110} cy={-444} r={15} fill={M2} stroke={p.tinta} strokeWidth={5} /></g>;
};
/** Playa. `lugar` feria = 1920, paseo con noria y puesto de helados; solares = Florida 1925, parcelas vendidas en la arena. Zona libre: x 700-1500, pies y 40-130. */
export const Playa: React.FC<{lugar?: 'feria' | 'solares'; children?: React.ReactNode}> = ({lugar = 'feria', children}) => {
  const p = usePal(), sol = lugar === 'solares', arena = mezcla(p.papel, M1, 0.22), mar = sol ? '#5fb3d9' : mezcla(p.base, p.papel, 0.2), cielo = sol ? [ROSA, '#f2cdbd', '#f8e2d2'] : ['#a9cfec', CIELO, '#dcebf3'];
  return <g>{cielo.map((c, i) => <rect key={c} y={-1084 + i * 230} width={ANCHO} height={700} fill={c} />)}<circle cx={sol ? 1560 : 420} cy={-800} r={92} fill="#fffaf0" /><Nube x={760} y={-820} s={1.7} /><Nube x={sol ? 200 : 1880} y={-930} s={1.4} /><Nube x={1240} y={-700} s={0.9} />
    <path d={`M0,-400 H${ANCHO} V-100 H0Z`} fill={mar} /><path d={`M0,-400 H${ANCHO} V-340 H0Z`} fill={mezcla(mar, p.oscuro, 0.35)} /><Linea d={serie(44).map((i) => `M${azar(i) * ANCHO},${-366 + azar(i, 2) * 150} q22,-10 44,0 t44,0`).join('')} w={4} c={mezcla(mar, p.papel, 0.6)} /><Linea d={`M0,-400 H${ANCHO}`} w={5} />
    {sol ? <g>{/* barco y hotel en obras */}<g transform="translate(560 0)"><Pl d="M300,-404 L330,-360 H560 L600,-404Z" c={p.papel} /><Pl d="M380,-404 v-44 h130 v44Z M430,-448 v-40 h26 v40Z" c={p.acento} /></g>
      </g>
      : <g>{/* muelle: pilotes, tablero, casetas, noria, montaña rusa */}<Linea d={serie(15).map((i) => `M${1010 + i * 90},-400 V-290`).join('')} w={16} c={M2} /><Linea d={serie(14).map((i) => `M${1010 + i * 90},-300 L${1100 + i * 90},-396`).join('')} w={6} c={M2} />
        <Linea d={serie(16).map((i) => `M${1010 + i * 36},-420 V${-560 - Math.sin(i * 0.62) * 110}`).join('')} w={6} c={mezcla(M1, p.papel, 0.3)} /><Linea d={'M960,-424 ' + serie(16).map((i) => `L${1010 + i * 36},${-560 - Math.sin(i * 0.62) * 110}`).join(' ') + ' L1610,-424'} w={11} c={p.acento} />
        <Linea d="M1810,-660 L1700,-420 M1810,-660 L1920,-420" w={16} />{serie(12).map((i) => { const a = i * 0.5236, x = 1810 + Math.cos(a) * 230, y = -660 + Math.sin(a) * 230; return <g key={i}><Linea d={`M1810,-660 L${x},${y}`} w={5} /><Pl d={`M${x - 24},${y + 8} h48 l-8,32 h-32Z M${x - 28},${y - 14} q28,-20 56,0Z`} c={[p.acento, p.oscuro, p.papel, MALVA][i % 4]} /></g>; })}<circle cx={1810} cy={-660} r={230} fill="none" stroke={p.tinta} strokeWidth={10} /><circle cx={1810} cy={-660} r={196} fill="none" stroke={p.tinta} strokeWidth={5} /><circle cx={1810} cy={-660} r={24} fill={p.acento} stroke={p.tinta} strokeWidth={6} />
        {serie(7).map((i) => <g key={i}><Pl d={caja(1300 + i * 134, -500, 116, 90)} c={[p.papel, ROSA, mezcla(p.base, p.papel, 0.5), mezcla(MALVA, p.papel, 0.4)][i % 4]} /><Pl d={`M${1288 + i * 134},-500 l70,-54 l70,54Z`} c={[LADRILLO, p.oscuro, MALVA][i % 3]} /><Pl d={caja(1342 + i * 134, -468, 32, 58)} c={p.oscuro} w={4} /></g>)}<Caja x={930} y={-418} w={1350} h={30} c={M1} /></g>}
    {/* orilla y arena */}<path d={`M0,-190 C200,-150 420,-206 660,-168 S1140,-206 1420,-160 S1960,-200 ${ANCHO},-164 V190 H0Z`} fill={p.papel} /><path d={`M0,-164 C200,-124 420,-180 660,-142 S1140,-180 1420,-134 S1960,-174 ${ANCHO},-138 V190 H0Z`} fill={arena} /><Linea d={`M0,-190 C200,-150 420,-206 660,-168 S1140,-206 1420,-160 S1960,-200 ${ANCHO},-164`} w={5} /><g fill={mezcla(arena, p.tinta, 0.3)}>{serie(120).map((i) => <circle key={i} cx={azar(i) * ANCHO} cy={-90 + azar(i, 2) * 264} r={3.5} />)}</g>
    {sol ? <g>{serie(4).map((f) => <Linea key={f} d={`M0,${-104 + f * f * 26} H${ANCHO}`} w={4} c={p.papel} />)}<g transform="translate(0 128)"><Fachada x={1830} y={-780} w={330} h={520} c={mezcla(p.papel, ROSA, 0.5)} cols={4} filas={6} /><Linea d="M1806,-250 V-860 M2184,-250 V-860 M1806,-420 H2184 M1806,-600 H2184 M1806,-780 H2184 M1806,-250 L2184,-420 M2184,-420 L1806,-600 M1806,-600 L2184,-780" w={8} c={M2} /><Linea d="M1910,-790 V-830 M2080,-790 V-830" w={11} /><Cartel x={1860} y={-900} w={270} h={84} t="GRAN HOTEL" s={34} /></g>{/* estacas de las parcelas */}
      {[[230, -70, 0.55], [520, -76, 0.55], [840, -70, 0.55], [1070, -76, 0.55], [1300, -70, 0.55], [1755, -76, 0.55], [2050, -70, 0.55], [660, 4, 0.8], [1460, 8, 0.8], [1900, 4, 0.8], [120, 130, 1.1], [2080, 126, 1.1]].map(([x, y, s], i) => <g key={i} transform={`translate(${x} ${y}) scale(${s})`}><Tubo d="M0,10 V-150" c={M1} g={18} w={6} cap="butt" /><Cartel x={-100} y={-206} w={200} h={82} t="VENDIDO" s={36} c={p.acento} tc={p.papel} /></g>)}<Palmera x={360} y={60} s={1.15} /><Palmera x={1640} y={20} s={0.9} flip /></g>
      : <g>{/* sombrilla y toalla */}<Forma d="M220,70 L560,58 L620,104 L250,120Z" c={p.papel} /><Linea d="M300,66 L336,116 M380,64 L424,112 M460,62 L512,108" w={12} c={p.acento} /><Tubo d="M320,16 L390,-280" c={M1} g={16} w={6} /><Pl d="M262,44 q54,-58 112,0Z" c={mezcla(arena, M1, 0.2)} /><g transform="rotate(10 390 -280)">{serie(6).map((i) => <Pl key={i} d={`M390,-330 Q${190 + i * 66},-300 ${150 + i * 80},-190 q40,-16 80,0 Q${256 + i * 66},-300 390,-330Z`} c={i % 2 ? p.papel : p.acento} w={6} />)}</g>
        {/* carrito de helados: caja, tapas, toldo, 2 postes, 2 ruedas, rótulo */}<Apoyo x={1640} y={104} w={380} /><Tubo d="M1668,-130 V-370 M1992,-130 V-370" c={M2} g={16} w={6} cap="butt" /><Toldo x={1660} y={-450} w={340} h={90} c={p.base} n={9} /><Caja x={1640} y={-140} w={380} h={190} c={p.papel} punto={mezcla(p.papel, p.oscuro, 0.35)} l={8} /><Caja x={1626} y={-160} w={408} h={26} c={M1} /><Forma d="M1700,-160 q0,-34 44,-34 t44,34Z M1860,-160 q0,-34 44,-34 t44,34Z" c={GRIS} />
        <Txt x={1830} y={-66} t="HELADOS" s={62} c={p.oscuro} /><Txt x={1830} y={6} t="5 ¢" s={62} c={p.acento} /><Rueda x={1710} y={56} r={52} c={LADRILLO} /><Rueda x={1950} y={56} r={52} c={LADRILLO} />
        {/* castillo y cubo */}<Forma d="M640,-20 h22 v16 h20 v-16 h24 v16 h20 v-16 h22 V60 H616 V30 h24Z" c={mezcla(arena, M1, 0.25)} sombra="M710,-30 H760 V70 H700Z" /><Linea d="M684,-20 V-70" w={5} /><Pl d="M684,-70 l36,14 l-36,14Z" c={p.acento} w={4} /><Pl d="M668,60 v-22 q16,-18 32,0 v22Z" c={p.tinta} w={3} /></g>}
    {children}</g>;
};

/* ================================ BOLSA ================================ */
/** Oficina de bolsa (240 u/m). `crac` = octubre de 1929. Tú: x 300-1000 delante; empleado con `detras` (pies en y 0). */
export const Bolsa: React.FC<{crac?: boolean; detras?: React.ReactNode; children?: React.ReactNode}> = ({crac, detras, children}) => {
  const p = usePal(), g = (c: string) => (crac ? mezcla(c, '#7f8497', 0.5) : c), pared = g(mezcla(p.oscuro, GRIS, 0.62)), mad = g(M2), marmol = g('#e4e0dc'), pizarra = '#252a42';
  const v: [string, number][] = [['RADIO', 94], ['ACERO', 186], ['TRENES', 73], ['AUTOS', 58], ['SEDAS', 41], ['TELÉFONOS', 270], ['PETRÓLEO', 66], ['MINAS', 32]];
  return <g><Cuarto pared={pared} baldosa suelo={[g('#efe8dc'), g('#8794b0')]}>{serie(9).map((i) => <Caja key={i} x={30 + i * 246} y={-430} w={212} h={380} c={mezcla(pared, p.oscuro, 0.18)} />)}<Forma d={caja(-20, -462, ANCHO + 40, 24)} c={mezcla(pared, p.papel, 0.4)} w={5} /></Cuarto>
    {/* columnas: basa, fuste, capitel */}{[70, 2020].map((x) => <g key={x}><Forma d={caja(x, -920, 150, 890)} c={marmol} sombra={caja(x + 104, -920, 50, 890)} /><Linea d={`M${x + 36},-890 V-60 M${x + 74},-890 V-60`} w={4} c={mezcla(marmol, p.tinta, 0.3)} /><Caja x={x - 24} y={-944} w={198} h={42} c={marmol} /><Caja x={x - 24} y={-56} w={198} h={56} c={marmol} /></g>)}
    {/* pizarra: marco, 8 valores, repisa con tizas */}<Caja x={440} y={-900} w={1200} h={420} c={mad} l={8} /><rect x={464} y={-876} width={1152} height={372} fill={pizarra} stroke={p.tinta} strokeWidth={6} /><Txt x={1040} y={-822} t={crac ? 'OCTUBRE 1929' : 'COTIZACIONES DE HOY'} s={46} c={p.papel} /><Linea d="M500,-800 H1580 M1020,-790 V-520" w={4} c={mezcla(pizarra, p.papel, 0.5)} />
    {v.map(([n, k], i) => { const x = 484 + Math.floor(i / 4) * 550, y = -748 + (i % 4) * 66, pinta = mezcla(p.papel, pizarra, 0.1); return <g key={n}><g transform={`translate(${x + 130} ${y})`}><Txt x={0} y={0} t={n} s={38} c={pinta} /></g><Txt x={x + 330} y={y} t={`${k}`} s={42} c={crac ? mezcla(pizarra, p.papel, 0.5) : pinta} />{crac ? <g><Linea d={`M${x + 290},${y - 6} L${x + 372},${y - 24}`} w={4} c={p.acento} /><Txt x={x + 418} y={y} t={`${Math.round(k * 0.4)}`} s={42} c={p.acento} /></g> : null}<path d={crac ? `M${x + 464},${y - 30} h34 l-17,30Z` : `M${x + 440},${y} h34 l-17,-30Z`} fill={crac ? p.acento : pinta} /></g>; })}
    <Caja x={430} y={-484} w={1220} h={18} c={mad} l={5} />{/* escalera */}<g transform="translate(50 0)"><Tubo d="M1520,-280 L1572,-890 M1650,-280 L1690,-890" c={g(M1)} g={14} w={5} /><Linea d={serie(9).map((i) => `M${1524 + i * 6},${-330 - i * 62} h${126 - i}`).join('')} w={9} /></g>
    {/* reloj */}<circle cx={1862} cy={-740} r={98} fill={mad} stroke={p.tinta} strokeWidth={7} /><circle cx={1862} cy={-740} r={78} fill={p.papel} stroke={p.tinta} strokeWidth={5} /><Linea d={serie(12).map((i) => `M${1862 + Math.cos(i * 0.5236) * 60},${-740 + Math.sin(i * 0.5236) * 60} L${1862 + Math.cos(i * 0.5236) * 68},${-740 + Math.sin(i * 0.5236) * 68}`).join('')} w={5} /><Linea d="M1862,-740 L1828,-760 M1862,-740 V-794" w={8} />
    <Lampara x={330} y={-770} />{detras}
    {/* mostrador de 1,1 m: tablero de mármol, cuarterones, zócalo */}<Apoyo x={270} y={30} w={1700} /><Caja x={270} y={-244} w={1700} h={270} c={mad} l={8} />{serie(8).map((i) => <Caja key={i} x={296 + i * 208} y={-208} w={184} h={190} c={mezcla(mad, p.papel, 0.12)} />)}<Forma d={caja(246, -272, 1748, 32)} c={marmol} sombra={caja(246, -254, 1748, 14)} w={8} />
    {/* teleimpresora: peana, máquina, campana, cinta */}<Pl d={caja(370, -290, 150, 20)} c={M2} /><Pl d="M404,-290 v-40 h84 v40Z M420,-330 v-24 h50 v24Z" c={GRIS} /><circle cx={446} cy={-322} r={15} fill={p.papel} stroke={p.tinta} strokeWidth={5} /><path d="M384,-290 V-370 C384,-440 508,-440 508,-370 V-290Z" fill={VIDRIO} opacity={0.45} /><Linea d="M384,-290 V-370 C384,-440 508,-440 508,-370 V-290" /><Linea d="M404,-366 q4,-30 28,-38" w={6} c="#fffdf4" /><path d={crac ? 'M400,-300 C330,-300 350,-190 320,-120 S380,-20 330,40 S180,60 240,96 S420,60 460,104' : 'M400,-300 C330,-300 350,-200 322,-130 S352,-60 330,-20'} fill="none" stroke={p.tinta} strokeWidth={21} /><path d={crac ? 'M400,-300 C330,-300 350,-190 320,-120 S380,-20 330,40 S180,60 240,96 S420,60 460,104' : 'M400,-300 C330,-300 350,-200 322,-130 S352,-60 330,-20'} fill="none" stroke={p.papel} strokeWidth={13} />
    {/* ventanilla: marco, 7 barrotes, hueco, rótulo */}<Linea d={serie(7).map((i) => `M${1230 + i * 36},-272 V-448`).join('')} w={7} /><Tubo d="M1196,-272 V-460 H1480 V-272" c={mad} g={22} w={6} /><Pl d="M1290,-272 v-34 q48,-34 96,0 v34Z" c={mezcla(p.oscuro, GRIS, 0.4)} /><Cartel x={1222} y={-522} w={232} h={62} t={crac ? 'VENDER' : 'COMPRAR'} s={40} c={crac ? p.acento : p.papel} tc={crac ? p.papel : p.tinta} />
    <Pl d="M860,-272 q0,-32 34,-32 t34,32Z" c={GRIS} /><Linea d="M894,-306 v-8" w={9} /><Pl d={caja(980, -286, 120, 14) + caja(990, -300, 110, 14)} c={p.papel} w={4} />
    {/* teléfono de candelabro */}<Pl d="M1760,-272 q4,-20 34,-20 t34,20Z" c={p.tinta} /><Tubo d="M1794,-290 V-372" c={p.tinta} g={14} w={4} /><Pl d="M1776,-404 l34,8 v30 l-34,8Z" c={p.tinta} /><Linea d="M1820,-352 h18 M1838,-376 v52" w={13} />
    {crac ? <g>{serie(26).map((i) => <g key={i} transform={`translate(${(i * 397) % 2200} ${36 + ((i * 61) % 130)}) rotate(${(i * 47) % 90 - 45})`}><Pl d="M-30,-18 H30 V18 H-30Z" c={p.papel} w={4} /><Linea d="M-18,-6 H18 M-18,6 H8" w={3} /></g>)}{serie(7).map((i) => <g key={i} transform={`translate(${560 + ((i * 331) % 640)} ${-440 + ((i * 97) % 130)}) rotate(${i * 37})`}><Pl d="M-28,-17 H28 V17 H-28Z" c={p.papel} w={4} /></g>)}</g>
      : <g>{/* postes con cordón */}<Apoyo x={1530} y={122} w={420} />{[1540, 1740, 1940].map((x) => <g key={x}><Pl d={`M${x - 30},124 q30,-22 60,0Z`} c={GRIS} /><Tubo d={`M${x},112 V-90`} c={GRIS} g={14} w={5} /><circle cx={x} cy={-98} r={14} fill={GRIS} stroke={p.tinta} strokeWidth={5} /></g>)}<path d="M1540,-76 q100,90 200,0 q100,90 200,0" fill="none" stroke={p.tinta} strokeWidth={22} /><path d="M1540,-76 q100,90 200,0 q100,90 200,0" fill="none" stroke={p.acento} strokeWidth={12} /></g>}
    {children}</g>;
};

/* ================================ SUPERMERCADO ================================ */
/** Carro de la compra a 270 u/m. (x, y) = suelo. Partes: cesta, rejilla, bastidor, asa, 2 ruedas visibles. */
export const CarroCompra: React.FC<{x: number; y: number}> = ({x, y}) => {
  const p = usePal();
  return <g transform={`translate(${x} ${y})`}><path d="M-100,-4 H130 L144,8 H-86Z" fill={p.tinta} opacity={0.25} /><g transform="translate(-50 -108)">{[0, 1, 2].map((i) => <Genero key={i} x={i * 48} y={0} h={96} i={i + 2} />)}</g>
    <Linea d="M-122,-236 L-86,-206 L-66,-66 L112,-52 M-66,-66 L-58,-34 H104" w={9} /><path d="M-86,-206 L142,-186 L114,-90 L-70,-84Z" fill={GRIS} opacity={0.35} /><Linea d="M-86,-206 L142,-186 L114,-90 L-70,-84Z M-80,-166 L132,-152 M-76,-126 L122,-120 M-44,-202 L-34,-86 M0,-198 L4,-88 M44,-194 L42,-88 M90,-190 L80,-89" w={5} /><Linea d="M-138,-240 H-106" w={16} c={p.acento} /><circle cx={-54} cy={-16} r={16} fill={p.tinta} /><circle cx={100} cy={-16} r={16} fill={p.tinta} /><circle cx={-54} cy={-16} r={5} fill={p.papel} /><circle cx={100} cy={-16} r={5} fill={p.papel} /></g>;
};
/** Supermercado de los años cincuenta (270 u/m). Zona libre: x 260-1000, pies y 60-150; cajera con `detras` (x 1780, pies en y 20). */
export const Supermercado: React.FC<{detras?: React.ReactNode; children?: React.ReactNode}> = ({detras, children}) => {
  const p = usePal(), pared = mezcla(p.papel, '#f3c3b4', 0.35), blanco = '#f3f1ee';
  return <g><Cuarto pared={pared} baldosa suelo={['#f3ece2', mezcla(p.acento, p.papel, 0.45)]}><rect y={-960} width={ANCHO} height={190} fill={p.base} /><Forma d={caja(-20, -782, ANCHO + 40, 20)} c={p.papel} w={5} /></Cuarto>
    <Txt x={1120} y={-830} t="COGE TÚ MISMO  ·  PAGA A LA SALIDA" s={72} c={p.papel} />
    {/* fluorescentes */}{[330, 1000, 1670].map((x) => <g key={x}><Linea d={`M${x + 40},-1050 V-1024 M${x + 200},-1050 V-1024`} w={5} /><Caja x={x} y={-1028} w={240} h={26} c={blanco} l={5} /></g>)}
    <Estantes x={40} y={-690} w={860} h={630} filas={5} c={mezcla(GRIS, p.papel, 0.3)} semilla={2} />{[[90, '7 ¢'], [360, '9 ¢'], [640, '4 ¢']].map(([x, t]) => <g key={x} transform={`rotate(-4 ${x} -600)`}><Cartel x={x as number} y={-744} w={170} h={104} t={t as string} s={70} c={p.acento} tc={p.papel} /></g>)}
    {/* cámara fría: cuerpo, 2 puertas de cristal con botellas, tiradores */}<Caja x={1420} y={-660} w={420} h={640} c={blanco} punto={GRIS} l={8} /><Txt x={1630} y={-606} t="LECHE FRESCA" s={42} c={p.oscuro} />{[1440, 1640].map((x) => <g key={x}><Pl d={caja(x, -580, 180, 520)} c={mezcla(p.oscuro, VIDRIO, 0.55)} />{serie(15).map((i) => <Pl key={i} d={`M${x + 16 + (i % 5) * 32},${-484 + Math.floor(i / 5) * 162} v-48 q8,-10 8,-28 h10 q0,18 8,28 v48Z`} c={blanco} w={4} />)}<Linea d={`M${x},-480 h180 M${x},-318 h180 M${x},-156 h180`} w={6} /><Linea d={`M${x + 40},-190 L${x + 110},-440`} w={6} c="#ffffff" /></g>)}<Linea d="M1614,-380 v80 M1650,-380 v80" w={11} c={p.acento} />
    <Estantes x={1900} y={-690} w={330} h={630} filas={5} c={mezcla(GRIS, p.papel, 0.3)} semilla={9} />
    {/* pirámide de latas sobre tarima */}<Apoyo x={960} y={50} w={400} /><Caja x={950} y={0} w={420} h={46} c={p.base} />{serie(7).map((f) => serie(7 - f).map((i) => { const x = 962 + f * 28 + i * 57, y = -2 - f * 70; return <g key={`${f}${i}`}><Pl d={caja(x, y - 68, 52, 68)} c={p.acento} w={5} /><path d={caja(x + 3, y - 50, 46, 30)} fill={p.papel} /><circle cx={x + 26} cy={y - 35} r={9} fill={LADRILLO} /></g>; }))}<Cartel x={1040} y={-640} w={240} h={96} t="SOPA 5 ¢" s={42} />
    {detras}
    {/* caja: mueble, cinta, registradora, poste con número */}<Tubo d="M2130,-142 V-620" c={GRIS} g={16} w={6} /><circle cx={2130} cy={-650} r={62} fill={p.acento} stroke={p.tinta} strokeWidth={7} /><Txt x={2130} y={-624} t="1" s={76} c={p.papel} /><Apoyo x={1500} y={100} w={680} /><Caja x={1500} y={-116} w={680} h={214} c={p.oscuro} l={8} /><Linea d="M1510,-50 H2170 M1510,-20 H2170" w={9} c={p.papel} /><Caja x={1480} y={-142} w={720} h={30} c={GRIS} l={7} /><Pl d={caja(1510, -152, 400, 14)} c={p.tinta} />{[0, 1, 2, 3].map((i) => <Genero key={i} x={1540 + i * 88} y={-152} h={84} i={i + 5} />)}<Registradora x={2020} y={-142} e={270} t="0,95" />
    {children}</g>;
};

/* ================================ GARAJE ================================ */
/** Garaje de 1976 (340 u/m), con la persiana subida a la derecha. Zona libre: x 1240-1960, pies y 60-150. `detras` = de pie tras el banco (x 480-900). */
export const Garaje: React.FC<{detras?: React.ReactNode; children?: React.ReactNode}> = ({detras, children}) => {
  const p = usePal(), tabla = mezcla(M1, p.papel, 0.45), hormigon = '#b9b6bd', atardecer = ['#f0a08a', '#f5bfa6', '#fadcc4'];
  return <g><Cuarto pared={tabla} suelo={[hormigon, hormigon]}>{serie(9).map((i) => <path key={i} d={`M0,${-900 + i * 104} H${ANCHO}`} stroke={mezcla(M1, p.tinta, 0.15)} strokeWidth={4} />)}</Cuarto>
    {/* fuera: cielo, colinas, casa, palmera, furgoneta, césped seco, entrada */}
    <clipPath id="lf04garaje"><path d={caja(1300, -760, 820, 760)} /></clipPath><g clipPath="url(#lf04garaje)">{atardecer.map((c, i) => <rect key={c} x={1300} y={-760 + i * 150} width={820} height={600} fill={c} />)}<circle cx={1470} cy={-560} r={58} fill="#fffaf0" /><path d="M1300,-300 Q1500,-430 1700,-320 T2120,-360 V0 H1300Z" fill={mezcla(MALVA, '#f5bfa6', 0.35)} />
      <Pl d={caja(1700, -360, 330, 200)} c={mezcla(p.papel, ROSA, 0.3)} /><Pl d="M1670,-360 L1740,-450 H2000 L2064,-360Z" c={LADRILLO} /><Pl d={caja(1740, -310, 80, 80)} c={VIDRIO} /><Pl d={caja(1880, -320, 74, 160)} c={p.oscuro} /><path d="M1300,-170 H2120 V0 H1300Z" fill={mezcla(M1, p.papel, 0.5)} /><path d="M1300,-150 H2120 V-96 H1300Z" fill={mezcla(GRIS, p.tinta, 0.25)} /><path d="M1420,-96 H1960 L2040,0 H1340Z" fill="#cfcbd0" />
      <g transform="translate(1590 -150) scale(.62)"><Palmera x={0} y={0} s={0.9} /></g>
      {/* furgoneta */}<g transform="translate(1440 -102)"><Forma d="M-120,-20 V-120 C-118,-156 -90,-166 -60,-166 H90 C116,-164 128,-120 134,-84 V-20Z" c={p.acento} sombra="M-120,-50 H140 V-10 H-120Z" w={6} /><Pl d="M-104,-126 h50 v36 h-50Z M-42,-126 h50 v36 h-50Z M20,-126 h62 l18,36 h-80Z" c={VIDRIO} w={4} /><Linea d="M-120,-74 H134" w={6} c={p.papel} /><circle cx={-66} cy={-16} r={24} fill={p.tinta} /><circle cx={78} cy={-16} r={24} fill={p.tinta} /><circle cx={-66} cy={-16} r={10} fill={GRIS} /><circle cx={78} cy={-16} r={10} fill={GRIS} /></g></g>
    {/* hueco: marco, persiana recogida, guías */}<path d="M1300,0 V-760 H2120 V0" fill="none" stroke={p.tinta} strokeWidth={44} /><path d="M1300,0 V-760 H2120 V0" fill="none" stroke={p.papel} strokeWidth={30} /><Caja x={1312} y={-748} w={796} h={74} c={GRIS} /><Linea d="M1316,-722 H2104 M1316,-698 H2104" w={4} /><Linea d="M1710,-674 v22" w={8} />
    {/* panel de herramientas: tablero perforado, martillo, sierra, llave, destornillador */}<g transform="translate(40 -44)"><Caja x={440} y={-820} w={500} h={300} c={mezcla(M2, p.papel, 0.3)} /><g fill={mezcla(M2, p.tinta, 0.45)}>{serie(66).map((i) => <circle key={i} cx={474 + (i % 11) * 43} cy={-790 + Math.floor(i / 11) * 48} r={4} />)}</g>
    <Tubo d="M510,-740 V-580" c={M1} g={18} w={5} /><Pl d="M474,-770 h66 l14,16 v18 h-80Z" c={GRIS} /><Pl d="M590,-760 l150,16 v30 l-150,24Z" c={GRIS} /><Forma d="M730,-764 h46 q18,40 0,72 h-46Z M746,-742 v30 h16 v-30Z" c={p.acento} w={5} /><Linea d="M594,-690 l14,8 14,-10 14,8 14,-10 14,7 14,-10 14,7 14,-10 14,6" w={4} /><Tubo d="M826,-720 V-590" c={GRIS} g={18} w={5} /><Pl d="M804,-776 v34 l12,16 h20 l12,-16 v-34 l-14,8 v22 h-16 v-22Z" c={GRIS} /><Tubo d="M892,-770 V-706" c={p.acento} g={22} w={5} /><Linea d="M892,-700 V-600" w={9} />
    {/* plano pegado con cinta */}<Forma d={caja(610, -668, 176, 130)} c={p.papel} w={5} sombra={caja(610, -560, 176, 22)} punto={mezcla(p.papel, p.oscuro, 0.3)} /><Linea d="M630,-640 h40 v30 h-40Z M700,-640 h60 v24 h-60Z M640,-586 h50 v26 h-50Z M670,-624 H700 M730,-616 V-574 H690" w={4} c={p.base} /></g>
    {/* bicicleta colgada: 2 ruedas, cuadro, plato, cadena, 2 pedales, manillar, sillín, ganchos */}<g transform="translate(-3 58) scale(1.1)"><Linea d="M96,-838 v28 M330,-838 v28" w={9} /><g fill="none" stroke={p.tinta}><circle cx={106} cy={-720} r={88} strokeWidth={12} /><circle cx={320} cy={-720} r={88} strokeWidth={12} /></g><Linea d={serie(8).map((i) => [106, 320].map((x) => `M${x},-720 l${Math.cos(i * 0.785) * 84},${Math.sin(i * 0.785) * 84}`).join('')).join('')} w={2.5} /><Linea d="M106,-720 L164,-832 L286,-838 L206,-716 L106,-720 M164,-832 L206,-716 M320,-720 L278,-866 M278,-866 h34 q18,4 10,24" w={12} c={p.base} /><Linea d="M164,-832 L158,-856" w={9} /><Pl d="M128,-868 h58 q8,12 -14,14 h-34Z" c={p.tinta} /><Linea d="M106,-728 L206,-738 M106,-712 L206,-694" w={4} /><circle cx={206} cy={-716} r={22} fill={GRIS} stroke={p.tinta} strokeWidth={5} /><Linea d="M206,-716 L228,-680 M206,-716 L184,-752" w={7} /><Linea d="M216,-678 h26 M172,-754 h26" w={11} /></g>
    {/* balda con cajas */}<Forma d="M80,-500 v44 l-22,-44Z M330,-500 v44 l22,-44Z" c={M2} w={5} /><Caja x={36} y={-520} w={340} h={22} c={M2} /><Cartel x={56} y={-610} w={146} h={90} t="PIEZAS" s={32} c={mezcla(M1, p.papel, 0.3)} /><Cartel x={214} y={-590} w={146} h={70} t="CABLES" s={30} c={mezcla(M1, p.papel, 0.3)} />
    {/* calendario */}<Caja x={1010} y={-790} w={170} h={210} c={p.papel} punto={mezcla(p.papel, p.oscuro, 0.3)} /><Pl d={caja(1010, -790, 170, 74)} c={p.acento} /><Txt x={1095} y={-736} t="1976" s={52} c={p.papel} /><Linea d={serie(12).map((i) => `M${1032 + (i % 4) * 36},${-684 + Math.floor(i / 4) * 34} h16`).join('')} w={9} />
    <Lampara x={1240} y={-850} />{detras}
    {/* banco de 90 cm: tablero, 4 patas, travesaño, cajón */}<Apoyo x={130} y={74} w={1000} /><Tubo d="M190,20 V-230 M1070,20 V-230" c={M2} g={28} cap="butt" /><Caja x={170} y={-90} w={920} h={22} c={M2} /><Cartel x={270} y={-198} w={210} h={108} t="CHATARRA" s={34} c={mezcla(M1, p.papel, 0.3)} /><Caja x={820} y={-190} w={170} h={100} c={GRIS} /><Linea d="M880,-190 q25,-28 50,0" w={8} />
    <Tubo d="M160,74 V-230 M1100,74 V-230" c={M1} g={36} cap="butt" /><Caja x={120} y={-272} w={1020} h={44} c={mezcla(M1, p.papel, 0.2)} l={8} />
    {/* ordenador casero: caja de madera con teclado, monitor, placa suelta, soldador, taza */}<Forma d="M420,-272 L444,-326 H700 L724,-272Z" c={M2} />{serie(21).map((i) => <rect key={i} x={462 + (i % 7) * 33 - Math.floor(i / 7) * 3} y={-318 + Math.floor(i / 7) * 14} width={24} height={9} fill={p.papel} />)}<Caja x={450} y={-520} w={244} h={194} c={mezcla(p.papel, GRIS, 0.35)} l={8} /><path d="M476,-496 h170 q8,0 8,8 v122 q0,8 -8,8 h-170 q-8,0 -8,-8 v-122 q0,-8 8,-8Z" fill="#1d2440" stroke={p.tinta} strokeWidth={6} /><Txt x={558} y={-412} t="HOLA_" s={46} c="#9fd3f5" /><circle cx={674} cy={-470} r={8} fill={p.acento} stroke={p.tinta} strokeWidth={4} /><circle cx={674} cy={-440} r={8} fill={p.papel} stroke={p.tinta} strokeWidth={4} />
    <Forma d="M790,-274 L812,-304 H980 L996,-274Z" c={p.base} w={6} />{serie(8).map((i) => <rect key={i} x={826 + (i % 4) * 38} y={-300 + Math.floor(i / 4) * 13} width={24} height={8} fill={p.tinta} />)}<Tubo d="M1010,-282 L1066,-300" c={p.acento} g={15} w={5} /><Linea d="M1066,-300 l34,-11" w={6} /><Forma d="M310,-272 v-40 h36 v40Z" c={p.papel} w={6} /><Linea d="M346,-304 q18,2 14,16 q-4,8 -14,6" w={5} />
    {children}</g>;
};
