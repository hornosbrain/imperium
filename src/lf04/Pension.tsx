// LF04 · La pensión de Consuelo (calle Catorce): habitación y cocina-comedor.
// Mismas unidades que los personajes (366 u/m). y = 0 es el rodapié; el suelo sigue hasta 180. Techo a 960 u (2,62 m).
// Zonas libres para personajes (pies en y 60-140): habitación x 480-1280, cocina x 440-840 y 1440-1900; `detras` = sentados al otro lado de la mesa.
import React, {useId} from 'react';
import {Silla} from './Personajes';
import {Forma, Linea, mezcla, Pal, Tubo, Txt} from './tinta';

export const ANCHO = 2240, TECHO = -960;
// Grises y azules a mano: mezclar el azul con el papel crema da verde, y el verde es solo de los billetes.
export const M1 = '#a56b45', M2 = '#8a5a3c', ORO = '#f2b632', GRIS = '#abb2c2', CIELO = '#c2dbef', VIDRIO = '#dde7f1';
export const caja = (x: number, y: number, w: number, h: number) => `M${x},${y} H${x + w} V${y + h} H${x}Z`;

/** Caja con la sombra a la derecha y abajo. */
export const Caja: React.FC<{x: number; y: number; w: number; h: number; c: string; l?: number; punto?: string}> = ({x, y, w, h, c, l = 6, punto}) =>
  <Forma d={caja(x, y, w, h)} c={c} w={l} punto={punto} sombra={`M${x + w * 0.8},${y} H${x + w} V${y + h} H${x} V${y + h * 0.86} H${x + w * 0.72}Z`} />;
export const Apoyo: React.FC<{x: number; y: number; w: number}> = ({x, y, w}) => {
  const p = React.useContext(Pal);
  return <path d={`M${x - 8},${y - 8} H${x + w + 14} L${x + w + 40},${y + 14} H${x + 14}Z`} fill={p.tinta} opacity={0.22} />;
};

/** Pared, techo y suelo. Las fugas van a (1120, -700). */
const Fuga = (x: number, y: number) => 1120 + ((x - 1120) * (y + 700)) / 700;
export const Cuarto: React.FC<{pared: string; suelo: [string, string]; baldosa?: boolean; children?: React.ReactNode}> = ({pared, suelo, baldosa, children}) => {
  const p = React.useContext(Pal);
  const filas = baldosa ? [0, 30, 68, 116, 184] : [0, 184], paso = baldosa ? 112 : 140, n = Math.ceil(2520 / paso);
  const techo = mezcla(p.papel, '#8d5f78', 0.12), raya = mezcla(techo, '#5b5876', 0.3);
  const arriba = (x: number, y: number) => 1120 + ((x - 1120) * (-500 - y)) / 460;
  return (
    <g>
      <rect y={TECHO} width={ANCHO} height={960} fill={pared} />
      {children}
      <path d={`M0,${TECHO} H${ANCHO} V${TECHO - 124} H0Z`} fill={techo} />
      {Array.from({length: 17}, (_, i) => i * 140).map((x) => <path key={x} d={`M${x},${TECHO} L${arriba(x, TECHO - 124)},${TECHO - 124}`} stroke={raya} strokeWidth={4} />)}
      {[-1006].map((y) => <path key={y} d={`M0,${y} H${ANCHO}`} stroke={raya} strokeWidth={4} />)}
      <Forma d={caja(-20, TECHO - 4, ANCHO + 40, 26)} c={p.papel} w={6} sombra={caja(-20, TECHO + 12, ANCHO + 40, 12)} punto={mezcla(p.papel, p.oscuro, 0.45)} />
      {filas.slice(1).map((y2, f) => Array.from({length: n}, (_, i) => {
        const y1 = filas[f], a = -140 + i * paso, b = a + paso;
        return <path key={`${f}-${i}`} d={`M${Fuga(a, y1)},${y1} H${Fuga(b, y1)} L${Fuga(b, y2)},${y2} H${Fuga(a, y2)}Z`} fill={suelo[(i + f) % 2]} stroke={mezcla(suelo[1], p.tinta, 0.35)} strokeWidth={3} />;
      }))}
      <Forma d={caja(-20, -34, ANCHO + 40, 34)} c={baldosa ? mezcla(p.oscuro, p.papel, 0.35) : M2} w={6} />
    </g>);
};

/** Puerta de 85 × 205 cm, siempre en x 110-420. Partes: marco, hoja con 4 cuarterones, pomo, cerradura, 2 bisagras, umbral. */
const Puerta: React.FC<{abierta?: boolean}> = ({abierta}) => {
  const p = React.useContext(Pal), hoja = mezcla(M2, p.papel, 0.12), hondo = mezcla(hoja, p.tinta, 0.25);
  return (
    <g>
      <Caja x={86} y={-778} w={358} h={778} c={M2} />
      <rect x={114} y={-748} width={302} height={748} fill={p.oscuro} />
      {abierta ? (
        <g><path d="M114,-748 H416 V-120 H114Z" fill={mezcla(p.oscuro, p.papel, 0.22)} /><path d="M114,-120 H416 V0 H114Z" fill={mezcla(p.oscuro, p.papel, 0.1)} />
          <Linea d="M114,-120 H416" w={5} /><path d={caja(196, -640, 190, 520)} fill={mezcla(M2, p.oscuro, 0.45)} stroke={p.tinta} strokeWidth={6} /><path d={caja(220, -500, 142, 150) + caja(220, -310, 142, 160)} fill="none" stroke={p.tinta} strokeWidth={5} /><circle cx={362} cy={-338} r={9} fill={p.papel} stroke={p.tinta} strokeWidth={4} /><Txt x={291} y={-556} t="5" s={48} c={p.papel} />
          <Forma d="M114,-748 L30,-776 V34 L114,0Z" c={hoja} sombra="M80,-800 H120 V40 H80Z" />
          <Forma d="M98,-690 L50,-704 V-410 L98,-406Z M98,-330 L50,-332 V-50 L98,-66Z" c={hondo} w={5} /><circle cx={44} cy={-366} r={12} fill={p.papel} stroke={p.tinta} strokeWidth={5} /></g>
      ) : (
        <g><Caja x={118} y={-744} w={294} h={740} c={hoja} />
          {[[146, -712, 108, 300], [276, -712, 108, 300], [146, -326, 108, 280], [276, -326, 108, 280]].map(([x, y, w, h]) => <Caja key={`${x}${y}`} x={x} y={y} w={w} h={h} c={hondo} l={5} />)}
          <circle cx={392} cy={-366} r={15} fill={p.papel} stroke={p.tinta} strokeWidth={6} /><Linea d="M392,-334 v12" w={7} />
          <Linea d="M122,-660 v44 M122,-130 v44" w={11} /></g>)}
      <Forma d={caja(100, -8, 330, 16)} c={M1} w={5} />
    </g>);
};

/** Ventana de guillotina. Partes: marco, vista, 2 hojas con travesaño, alféizar, cortinas y (si `persiana`) estor enrollable. */
export const Ventana: React.FC<{x: number; y: number; w: number; h: number; persiana?: number; cortina?: string; children: React.ReactNode}> = ({x, y, w, h, persiana, cortina, children}) => {
  const p = React.useContext(Pal), id = 'v' + useId().replace(/:/g, ''), baja = (persiana ?? 0) * h;
  return (
    <g>
      <Caja x={x - 26} y={y - 26} w={w + 52} h={h + 40} c={p.papel} punto={mezcla(p.papel, p.oscuro, 0.4)} />
      <clipPath id={id}><path d={caja(x, y, w, h)} /></clipPath>
      <g clipPath={`url(#${id})`}>{children}</g>
      <Linea d={caja(x, y, w, h)} /><Tubo d={`M${x},${y + h / 2} H${x + w}`} c={p.papel} g={20} cap="butt" />{persiana === undefined ? <Tubo d={`M${x + w / 2},${y} V${y + h}`} c={p.papel} g={14} w={6} cap="butt" /> : null}
      {persiana === undefined ? null : <g><Forma d={caja(x + 4, y, w - 8, baja)} c={mezcla(p.papel, M1, 0.35)} w={6} sombra={caja(x, y + baja - 26, w, 26)} /><Tubo d={`M${x - 14},${y - 4} H${x + w + 14}`} c={M1} g={28} /><Linea d={`M${x + w / 2},${y + baja} v34`} w={5} /><circle cx={x + w / 2} cy={y + baja + 42} r={9} fill="none" stroke={p.tinta} strokeWidth={5} /></g>}
      {cortina ? <g>{[0, 1].map((i) => <g key={i} transform={i ? `translate(${2 * x + w} 0) scale(-1 1)` : undefined}><Forma d={`M${x - 34},${y - 30} H${x + w * 0.3} C${x + w * 0.24},${y + h * 0.4} ${x + 10},${y + h * 0.5} ${x - 6},${y + h * 0.62} L${x},${y + h + 6} H${x - 38}Z`} c={cortina} sombra={`M${x - 40},${y + h * 0.3} L${x + w * 0.2},${y + h * 0.3} L${x - 6},${y + h * 0.7} V${y + h + 10} H${x - 40}Z`} />
        <Linea d={`M${x - 8},${y - 10} L${x - 16},${y + h * 0.55} M${x + w * 0.16},${y - 10} L${x + 4},${y + h * 0.42}`} w={4} /></g>)}<Tubo d={`M${x - 54},${y - 34} H${x + w + 54}`} c={M1} g={16} w={6} /></g> : null}
      <Caja x={x - 40} y={y + h + 14} w={w + 80} h={22} c={p.papel} punto={mezcla(p.papel, p.oscuro, 0.4)} />
    </g>);
};

/** Fachada de ladrillo con ventanas; `filas`/`cols` en la rejilla dada. */
export const Fachada: React.FC<{x: number; y: number; w: number; h: number; c: string; cols: number; filas: number}> = ({x, y, w, h, c, cols, filas}) => {
  const p = React.useContext(Pal), a = w / cols, b = h / filas;
  return <g><path d={caja(x, y, w, h)} fill={c} stroke={p.tinta} strokeWidth={5} /><path d={caja(x - 8, y - 12, w + 16, 18)} fill={mezcla(c, p.papel, 0.4)} stroke={p.tinta} strokeWidth={5} />
    {Array.from({length: cols * filas}, (_, i) => <g key={i} transform={`translate(${x + (i % cols) * a + a * 0.26} ${y + Math.floor(i / cols) * b + b * 0.28})`}><rect width={a * 0.48} height={b * 0.5} fill={mezcla(p.oscuro, p.papel, i % 3 ? 0.15 : 0.55)} stroke={p.tinta} strokeWidth={4} /><path d={`M-5,${b * 0.5} h${a * 0.48 + 10}`} stroke={p.papel} strokeWidth={6} /></g>)}</g>;
};
/** Bombilla con tulipa de esmalte. Partes: florón, cable, casquillo, tulipa, bombilla. */
export const Lampara: React.FC<{x: number; y: number}> = ({x, y}) => {
  const p = React.useContext(Pal);
  return <g><Forma d={`M${x - 24},-1010 H${x + 24} L${x + 12},-992 H${x - 12}Z`} c={p.papel} w={5} /><Linea d={`M${x},-992 V${y - 50}`} w={6} /><circle cx={x} cy={y + 2} r={17} fill="#fffdf4" stroke={p.tinta} strokeWidth={5} />
    <Forma d={`M${x - 13},${y - 56} H${x + 13} L${x + 20},${y - 34} L${x + 74},${y} H${x - 74} L${x - 20},${y - 34}Z`} c={p.oscuro} sombra={`M${x + 10},${y - 60} L${x + 90},${y + 4} H${x + 20}Z`} /></g>;
};

/* ================================ HABITACIÓN ================================ */
export const Habitacion: React.FC<{persiana?: number; abierta?: boolean; children?: React.ReactNode}> = ({persiana = 0.22, abierta, children}) => {
  const p = React.useContext(Pal), malva = mezcla(p.papel, '#8d5f78', 0.42), raya = mezcla(malva, p.papel, 0.35), manta = mezcla('#8d5f78', p.oscuro, 0.35);
  const gris = GRIS, hierro = mezcla(p.oscuro, p.tinta, 0.5), cielo = CIELO;
  return (
    <g>
      <Cuarto pared={malva} suelo={[mezcla(M1, p.papel, 0.12), mezcla(M1, p.tinta, 0.1)]}>
        {Array.from({length: 23}, (_, i) => <g key={i}><rect x={i * 100 + 8} y={TECHO} width={44} height={960} fill={raya} />{Array.from({length: 6}, (_, j) => <path key={j} d={`M${i * 100 + 80},${-860 + j * 150 + (i % 2) * 75} l9,12 l-9,12 l-9,-12Z`} fill={mezcla(malva, manta, 0.45)} />)}</g>)}
        {/* papel despegado: es una pensión barata */}
        <Forma d="M640,-938 H730 C728,-900 716,-868 690,-850 C694,-884 676,-920 640,-938Z" c={p.papel} w={5} />
      </Cuarto>
      <Puerta abierta={abierta} />
      {/* colgador: tabla, 3 ganchos, gorra, chaqueta */}
      <Caja x={1890} y={-700} w={300} h={30} c={M2} /><Linea d="M1930,-680 v26 q0,14 14,10 M2040,-680 v26 q0,14 14,10 M2150,-680 v26 q0,14 14,10" w={8} />
      <Tubo d="M1990,-630 L1974,-430" c={mezcla(p.oscuro, p.papel, 0.2)} g={40} cap="butt" /><Tubo d="M2100,-630 L2116,-430" c={mezcla(p.oscuro, p.papel, 0.2)} g={40} cap="butt" /><Forma d="M1984,-640 C2020,-672 2070,-672 2106,-640 L2098,-520 L2108,-396 H1982 L1992,-520Z" c={mezcla(p.oscuro, p.papel, 0.2)} sombra="M2062,-680 H2140 V-360 H2050Z" /><Forma d="M2045,-560 L2018,-664 H2072Z" c={manta} w={5} /><Linea d="M2045,-560 V-398 M2002,-460 h26 M2062,-460 h26" w={5} /><circle cx={2056} cy={-520} r={5} fill={p.papel} /><circle cx={2056} cy={-480} r={5} fill={p.papel} />
      <Forma d="M1884,-622 C1888,-664 1968,-668 1976,-626 C1996,-624 2000,-608 1986,-604 H1890Z" c={gris} sombra="M1880,-624 H2000 V-600 H1880Z" w={6} />
      {/* cuadro del barco: marco, mar, casco, 2 chimeneas, humo */}
      <Caja x={1600} y={-760} w={230} h={170} c={M2} /><path d={caja(1620, -740, 190, 130)} fill={cielo} stroke={p.tinta} strokeWidth={5} /><path d="M1620,-650 q24,-12 48,0 t48,0 t48,0 t46,0 V-610 H1620Z" fill={p.oscuro} />
      <Forma d="M1650,-672 H1782 L1764,-642 H1666Z" c={p.tinta} w={4} /><Forma d="M1676,-690 H1756 V-672 H1676Z" c={p.papel} w={4} /><Linea d="M1700,-692 v-20 M1728,-692 v-20" w={10} />
      {/* ventana a la calle */}
      <Ventana x={860} y={-820} w={370} h={440} persiana={persiana}>
        <path d={caja(860, -820, 370, 440)} fill={cielo} />
        <Fachada x={900} y={-590} w={90} h={300} c={mezcla(p.oscuro, p.papel, 0.55)} cols={2} filas={5} /><Fachada x={840} y={-520} w={180} h={300} c={mezcla(M2, p.papel, 0.25)} cols={3} filas={3} /><Fachada x={1010} y={-690} w={250} h={420} c={mezcla('#8d5f78', p.papel, 0.25)} cols={3} filas={4} />
        <Linea d="M888,-508 L850,-536 M888,-452 L850,-434 M1204,-508 L1240,-536 M1204,-452 L1240,-434" w={4} />
        <Forma d="M888,-512 C990,-494 1100,-494 1204,-512 V-448 C1100,-430 990,-430 888,-448Z" c={p.papel} w={5} />
        <Txt x={1046} y={-470} t="HAPPY NEW YEAR" s={30} c={p.oscuro} /><Txt x={1046} y={-441} t="1920" s={29} c={p.acento} />
      </Ventana>
      {/* radiador: 9 elementos, 2 pies, llave */}
      <Apoyo x={880} y={14} w={330} /><Linea d="M1212,-40 H1250 V0" w={10} />{Array.from({length: 9}, (_, i) => <Tubo key={i} d={`M${898 + i * 36},-34 V-226`} c={gris} g={32} w={6} />)}<Linea d="M898,-24 V8 M1186,-24 V8" w={14} /><circle cx={1226} cy={-40} r={13} fill={p.acento} stroke={p.tinta} strokeWidth={5} />
      {/* palanganero: espejo, tablero, cajón, 4 patas, balda, jarra, palangana, toalla */}
      <Forma d="M572,-740 C572,-800 708,-800 708,-740 V-500 H572Z" c={M2} /><path d="M590,-736 C590,-780 690,-780 690,-736 V-518 H590Z" fill={VIDRIO} stroke={p.tinta} strokeWidth={5} /><Linea d="M612,-600 L668,-690 M632,-570 L674,-640" w={6} c="#fffdf4" />
      <Apoyo x={510} y={20} w={260} /><Tubo d="M548,0 V-270 M732,0 V-270" c={M2} g={16} cap="butt" /><Caja x={510} y={-120} w={260} h={20} c={M1} /><Tubo d="M526,22 V-270 M754,22 V-270" c={M1} g={22} cap="butt" />
      <Caja x={514} y={-282} w={252} h={70} c={M1} /><circle cx={640} cy={-248} r={9} fill={p.papel} stroke={p.tinta} strokeWidth={5} /><Caja x={496} y={-304} w={288} h={24} c={M1} />
      <Forma d="M560,-352 H706 C704,-318 680,-304 660,-304 H606 C586,-304 562,-318 560,-352Z" c={p.papel} sombra="M650,-360 H720 V-300 H610Z" punto={mezcla(p.papel, p.oscuro, 0.5)} /><Linea d="M584,-338 H680" w={4} c={p.base} />
      <Forma d="M712,-430 L742,-440 C740,-410 774,-392 772,-350 C770,-318 760,-304 742,-304 H726 C704,-304 698,-330 702,-356 C706,-384 722,-396 712,-430Z" c={p.papel} sombra="M744,-450 H790 V-300 H730Z" punto={mezcla(p.papel, p.oscuro, 0.5)} /><Linea d="M744,-420 q44,0 32,56" w={7} />
      <Linea d="M500,-206 H598" w={9} /><Forma d="M514,-206 H584 V-60 H514Z" c={p.papel} w={5} sombra="M560,-206 H590 V-60 H550Z" punto={mezcla(p.papel, p.oscuro, 0.4)} /><Linea d="M518,-92 H580 M518,-80 H580" w={4} c={p.acento} />
      <Lampara x={1410} y={-800} />
      {/* cama de hierro: cabecero, piecero, somier, colchón, sábana, almohada, manta con cuadros, 4 patas */}
      <Apoyo x={1520} y={44} w={690} />
            <Forma d="M1540,-170 H2196 V-100 H1540Z" c={p.papel} sombra="M1540,-126 H2196 V-100 H1540Z" punto={mezcla(p.papel, p.oscuro, 0.4)} /><Tubo d="M1536,-92 H2200" c={hierro} g={18} cap="butt" />
      <Forma d="M1552,-168 C1540,-206 1552,-238 1590,-236 C1640,-246 1700,-242 1726,-226 C1746,-206 1742,-178 1730,-168Z" c={p.papel} sombra="M1560,-190 H1750 V-160 H1550Z" punto={mezcla(p.papel, p.oscuro, 0.4)} />
      <Forma d="M1716,-186 C1840,-214 2060,-206 2192,-190 V-66 C2130,-48 2080,-74 2010,-58 C1930,-44 1850,-72 1760,-54 C1742,-90 1724,-130 1716,-186Z" c={manta} sombra="M1716,-120 C1900,-100 2050,-110 2200,-130 V-30 H1720Z" /><Forma d="M1712,-190 C1750,-200 1780,-202 1812,-204 L1846,-60 C1816,-56 1790,-66 1758,-52 C1738,-90 1720,-140 1712,-190Z" c={p.papel} w={5} sombra="M1780,-210 H1850 V-40 H1800Z" punto={mezcla(p.papel, p.oscuro, 0.4)} /><Linea d="M1740,-190 Q1752,-130 1772,-84 M1782,-196 L1800,-120" w={4} />
      <Tubo d="M2208,46 V-280" c={hierro} g={24} /><circle cx={2208} cy={-298} r={17} fill={hierro} stroke={p.tinta} strokeWidth={6} /><Tubo d="M1530,46 V-370" c={hierro} g={24} /><circle cx={1530} cy={-388} r={17} fill={hierro} stroke={p.tinta} strokeWidth={6} />
      {/* mesilla de 63 cm: tablero, cajón, 4 patas, balda · encima: lámpara, despertador, cuenta y moneda */}
      <Apoyo x={1318} y={40} w={176} /><Tubo d="M1348,14 V-190 M1464,14 V-190" c={M2} g={14} cap="butt" /><Caja x={1322} y={-76} w={168} h={16} c={M1} l={5} /><Tubo d="M1334,40 V-190 M1478,40 V-190" c={M1} g={20} cap="butt" />
      <Caja x={1324} y={-206} w={164} h={66} c={M1} /><circle cx={1406} cy={-172} r={9} fill={p.papel} stroke={p.tinta} strokeWidth={5} /><Forma d="M1320,-246 H1492 L1506,-224 H1306Z" c={M1} /><Caja x={1306} y={-224} w={200} h={18} c={M2} l={5} />
      <g transform="translate(-6 0)"><Tubo d="M1346,-246 V-318" c={p.papel} g={16} w={6} /><Forma d="M1322,-236 C1322,-254 1370,-254 1370,-236Z" c={p.papel} w={5} /><Forma d="M1322,-396 H1370 L1392,-316 H1300Z" c={manta} sombra="M1356,-400 H1400 V-310 H1350Z" /></g>
      <g transform="translate(17 0)"><Linea d="M1428,-250 l-8,14 M1462,-250 l8,14" w={7} /><circle cx={1445} cy={-278} r={31} fill={p.papel} stroke={p.tinta} strokeWidth={8} /><Linea d="M1445,-278 V-298 M1445,-278 L1458,-270 M1424,-310 a11,11 0 0 1 14,-6 M1466,-310 a11,11 0 0 0 -14,-6" w={5} /></g>
      <Forma d="M1378,-244 H1428 L1432,-228 H1374Z" c={p.papel} w={3} /><ellipse cx={1403} cy={-239} rx={17} ry={8} fill={ORO} stroke={p.tinta} strokeWidth={4} />
      {/* alfombra */}
      <Forma d="M560,104 C560,56 1190,56 1190,104 C1190,152 560,152 560,104Z" c={manta} w={6} /><path d="M610,104 C610,72 1140,72 1140,104 C1140,136 610,136 610,104Z" fill="none" stroke={p.papel} strokeWidth={6} />
      {children}
      {/* primer plano: maleta (cuerpo, 2 correas, asa, cantoneras) */}
      <g transform="translate(0 24)"><Apoyo x={1800} y={168} w={320} /><Linea d="M1920,-22 v-16 q0,-14 14,-14 h52 q14,0 14,14 v16" w={13} /><Caja x={1800} y={-22} w={320} h={190} c={mezcla(M2, p.acento, 0.18)} l={8} /><Linea d="M1804,20 H2116" w={5} /><Tubo d="M1870,-18 V164 M2050,-18 V164" c={M1} g={22} w={6} cap="butt" />
      <Forma d="M1930,60 L2006,48 L2012,98 L1936,110Z" c={p.papel} w={4} /><Txt x={1971} y={89} t="VIGO" s={24} c={p.oscuro} /></g>
    </g>);
};

/* ================================ COCINA ================================ */
/** El año decide el estado: agujero 1921-28, remiendo desde 1929, radio 1921-60, casi vacía y con la marca de la radio en 1961. */
export const Cocina: React.FC<{año?: number; abierta?: boolean; detras?: React.ReactNode; children?: React.ReactNode}> = ({año = 1920, abierta, detras, children}) => {
  const p = React.useContext(Pal), vacia = año >= 1961, agujero = año >= 1921 && año < 1929, radio = año >= 1921 && !vacia;
  const limpia = '#c4cbdb', pared = vacia ? mezcla(limpia, '#6b5560', 0.3) : limpia, azulejo = vacia ? mezcla(p.papel, '#6b5560', 0.2) : p.papel;
  const hierro = mezcla(p.oscuro, p.tinta, 0.55), gris = GRIS, pp = mezcla(p.papel, p.oscuro, 0.45);
  return (
    <g>
      <Cuarto pared={pared} baldosa suelo={['#efe8dc', '#8794b0']}>
        <rect y={-440} width={ANCHO} height={440} fill={azulejo} />
        {vacia ? <g><rect x={1948} y={-522} width={204} height={90} fill={limpia} /><rect x={1948} y={-440} width={204} height={90} fill={p.papel} /></g> : null}
        {Array.from({length: 10}, (_, j) => <path key={j} d={`M0,${-396 + j * 44} H${ANCHO}` + Array.from({length: 27}, (_, i) => ` M${i * 88 + (j % 2) * 44},${-440 + j * 44} v44`).join('')} stroke={mezcla(azulejo, p.oscuro, 0.25)} strokeWidth={3} fill="none" />)}
        <Forma d={caja(-20, -458, ANCHO + 40, 22)} c={mezcla(p.oscuro, p.papel, 0.35)} w={5} />
      </Cuarto>
      {/* techo: agujero de la antena o remiendo */}
      {agujero ? <g><path d="M1262,-1020 l22,-20 30,6 26,-12 34,14 32,2 -4,18 14,14 -40,10 -30,12 -34,-10 -36,2 4,-18Z" fill={p.tinta} stroke={p.papel} strokeWidth={7} strokeLinejoin="round" /><Linea d="M1258,-1012 l-34,10 -12,18 M1416,-1010 l30,14 20,-6 M1330,-988 l-6,18" w={4} /></g> : null}
      {año >= 1929 ? <g><Forma d="M1256,-1016 C1256,-1050 1420,-1050 1420,-1016 C1420,-982 1256,-982 1256,-1016Z" c={M1} w={6} sombra="M1256,-1010 H1420 V-980 H1256Z" /><g fill={p.tinta}>{[[1280, -1016], [1310, -1034], [1366, -1034], [1396, -1016], [1310, -998], [1366, -998]].map(([x, y]) => <circle key={`${x}${y}`} cx={x} cy={y} r={5} />)}</g></g> : null}
      <Puerta abierta={abierta} />
      {/* llavero: tabla, 6 ganchos, llaves con número */}
      <Caja x={470} y={-720} w={210} h={124} c={M2} />{[1, 2, 3, 4, 5, 6].map((n, i) => { const x = 505 + (i % 3) * 70, y = -704 + Math.floor(i / 3) * 58; return <g key={n}><Linea d={`M${x - 14},${y} v8`} w={6} />{vacia ? null : <g><circle cx={x - 14} cy={y + 16} r={8} fill="none" stroke={p.papel} strokeWidth={5} /><path d={`M${x - 14},${y + 24} v18 h8`} fill="none" stroke={p.papel} strokeWidth={5} /></g>}<Txt x={x + 12} y={y + 24} t={`${n}`} s={26} c={p.papel} /></g>; })}
      {/* cocina económica: tubo, cuerpo, plancha, 2 hornillos, horno, 2 patas, tirador · olla y tetera */}
      <g transform="translate(-22 0)"><Tubo d={`M790,-306 V${TECHO + 26}`} c={hierro} g={50} cap="butt" /><Forma d={caja(758, -620, 64, 20)} c={hierro} w={5} /><Forma d={caja(756, TECHO + 22, 68, 22)} c={hierro} w={5} />
      <Apoyo x={490} y={36} w={350} /><Linea d="M520,0 v34 M812,0 v34" w={24} /><Caja x={490} y={-296} w={350} h={300} c={hierro} punto={mezcla(hierro, p.papel, 0.25)} l={8} /><Forma d={caja(474, -318, 382, 26)} c={mezcla(hierro, p.papel, 0.3)} />
      <Caja x={516} y={-196} w={170} h={160} c={mezcla(hierro, p.papel, 0.15)} /><Tubo d="M540,-174 H662" c={p.papel} g={12} w={5} /><Caja x={710} y={-264} w={104} h={88} c={mezcla(hierro, p.papel, 0.15)} /><Linea d="M728,-240 H796 M728,-220 H796 M728,-200 H796" c={vacia ? p.tinta : p.acento} w={7} /><Caja x={710} y={-150} w={104} h={114} c={mezcla(hierro, p.papel, 0.15)} /><Linea d="M516,-246 H686" w={5} c={gris} />
      {vacia ? null : <g><Forma d="M514,-420 H650 V-340 C650,-324 640,-318 626,-318 H538 C524,-318 514,-324 514,-340Z" c={mezcla(p.base, p.oscuro, 0.6)} sombra="M620,-430 H660 V-310 H560Z" /><Forma d="M506,-436 H658 V-418 H506Z" c={p.papel} w={5} /><circle cx={582} cy={-446} r={10} fill={p.tinta} /><Linea d="M514,-388 h-18 v22 h18 M650,-388 h18 v22 h-18" w={7} />
        <g transform="translate(24 0)"><Forma d="M696,-318 C680,-350 692,-392 732,-392 C772,-392 784,-350 768,-318Z" c={gris} sombra="M750,-400 H790 V-310 H730Z" /><Linea d="M694,-356 l-22,-22 M702,-388 C704,-430 760,-430 762,-388" w={9} /></g></g>}</g>
      {/* reloj, calendario y estante con la lata, la harina, los botones y los recibos */}
      {vacia ? <g><Linea d="M960,-880 v12 M1310,-856 v12" w={7} /><path d={caja(906, -856, 108, 130)} fill={limpia} /></g> : <g>
        <Linea d="M930,-870 L960,-890 L990,-870" w={4} /><Caja x={906} y={-870} w={108} h={144} c={p.papel} punto={pp} l={5} /><Forma d={caja(906, -870, 108, 44)} c={p.acento} w={5} /><Txt x={960} y={-838} t={`${año}`} s={32} c={p.papel} /><Linea d="M922,-806 h12 M948,-806 h12 M974,-806 h12 M922,-784 h12 M948,-784 h12 M974,-784 h12 M922,-762 h12 M948,-762 h12 M974,-762 h12" w={6} />
        <circle cx={1312} cy={-790} r={56} fill={M2} stroke={p.tinta} strokeWidth={7} /><circle cx={1312} cy={-790} r={42} fill={p.papel} stroke={p.tinta} strokeWidth={5} /><Linea d="M1312,-790 V-818 M1312,-790 L1330,-780 M1312,-826 v3 M1312,-757 v3 M1278,-790 h3 M1343,-790 h3" w={5} /></g>}
      <Forma d="M950,-540 V-490 L924,-540Z M1340,-540 V-490 L1366,-540Z" c={M2} w={5} /><Caja x={890} y={-562} w={510} h={22} c={M1} />
      {vacia ? null : <g>
        <Forma d="M912,-664 C920,-676 984,-676 992,-664 L1000,-562 H904Z" c={p.papel} sombra="M974,-680 H1010 V-560 H950Z" punto={pp} /><Linea d="M918,-650 q34,10 68,0" w={5} /><Txt x={952} y={-602} t="HARINA" s={16} />
        <Caja x={1024} y={-638} w={142} h={76} c={mezcla(p.acento, p.oscuro, 0.35)} /><Forma d={caja(1018, -652, 154, 20)} c={gris} w={5} /><Forma d={caja(1036, -618, 118, 38)} c={p.papel} w={4} /><Txt x={1095} y={-593} t="MEMBRILLO" s={16} />
        <Forma d="M1196,-636 H1262 V-576 C1262,-566 1256,-562 1248,-562 H1210 C1202,-562 1196,-566 1196,-576Z" c={VIDRIO} w={6} /><Forma d={caja(1192, -654, 74, 20)} c={M2} w={5} />{[[1212, p.acento, -578], [1230, p.oscuro, -580], [1246, p.papel, -576], [1220, p.papel, -596], [1240, p.acento, -598]].map(([x, c, y], i) => <circle key={i} cx={x as number} cy={y as number} r={9} fill={c as string} stroke={p.tinta} strokeWidth={3.5} />)}
        <Linea d="M1332,-564 V-668" w={5} /><Forma d="M1290,-590 L1372,-598 L1376,-570 L1294,-566Z M1296,-618 L1364,-608 L1360,-584 L1292,-594Z M1300,-638 L1370,-644 L1372,-618 L1302,-612Z" c={p.papel} w={4} /><Linea d="M1312,-626 h40 M1306,-604 h36 M1306,-579 h50" w={3} />
</g>}
      <Lampara x={1140} y={-770} />
      {/* ventana al patio: pared de enfrente, escalera de incendios, tendedero */}
      <Ventana x={1500} y={-870} w={320} h={300} cortina={vacia ? undefined : mezcla(p.papel, p.acento, 0.3)}>
        <path d={caja(1500, -870, 320, 300)} fill={CIELO} /><Fachada x={1470} y={-800} w={380} h={300} c={mezcla(M2, p.papel, 0.3)} cols={4} filas={2} />
        <Linea d="M1570,-660 H1700 M1570,-690 H1700 M1580,-690 v30 M1610,-690 v30 M1640,-690 v30 M1690,-690 v30 M1696,-660 L1640,-570" w={5} />
        <Linea d="M1500,-684 Q1660,-650 1820,-684" w={4} />{vacia ? null : <Forma d="M1716,-670 H1762 V-610 H1742 L1739,-642 L1736,-610 H1716Z" c={p.papel} w={4} />}
      </Ventana>
      {/* fregadero: salpicadero, pila, escurridor, grifo con 2 llaves, 2 patas, sifón · platos y cubo */}
      <Apoyo x={1480} y={48} w={380} /><Caja x={1470} y={-420} w={400} h={104} c={p.papel} punto={pp} /><Tubo d="M1630,-170 V-90 H1670 V10" c={gris} g={20} />
      <Tubo d="M1500,46 V-190 M1840,46 V-190" c={p.papel} g={24} cap="butt" />
      <Linea d="M1532,-376 H1614 M1532,-390 v28 M1614,-390 v28" w={9} /><Tubo d="M1573,-368 V-424 C1573,-456 1646,-456 1646,-424 V-364" c={gris} g={20} w={6} />
      <Forma d="M1462,-318 H1878 V-286 H1866 L1852,-176 H1488 L1474,-286 H1462Z" c={p.papel} sombra="M1780,-320 H1890 V-170 H1480 V-196 H1770Z" punto={pp} w={8} /><Linea d="M1474,-286 H1866" w={5} /><Linea d="M1700,-306 H1850" w={4} c={pp} />
      {vacia ? null : <g>{[1716, 1752, 1788].map((x) => <Forma key={x} d={`M${x},-320 C${x - 16},-350 ${x - 16},-392 ${x},-420 C${x + 34},-404 ${x + 34},-336 ${x},-320Z`} c={p.papel} w={5} sombra={`M${x + 10},-420 H${x + 40} V-320 H${x + 6}Z`} punto={pp} />)}<Tubo d="M1700,-326 H1850 M1704,-326 V-366 M1846,-326 V-366" c={M1} g={12} w={5} />
        <Forma d="M1712,-86 H1826 L1812,42 H1726Z" c={gris} sombra="M1786,-90 H1840 V50 H1740Z" /><Linea d="M1712,-86 C1720,-150 1818,-150 1826,-86" w={6} /><Linea d="M1464,-250 H1552" w={9} /><Forma d="M1476,-250 h64 v110 q-32,14 -64,0Z" c={p.papel} w={5} sombra="M1520,-260 H1550 V-120 H1510Z" punto={pp} /><Linea d="M1480,-164 H1536 M1480,-176 H1536" w={4} c={p.acento} /></g>}
      {/* aparador: cuerpo, 2 cajones, 2 puertas, tablero, patas */}
      <Apoyo x={1910} y={30} w={290} /><Linea d="M1934,0 v28 M2176,0 v28" w={20} /><Caja x={1914} y={-330} w={284} h={334} c={M1} l={8} />{[1932, 2062].map((x) => <g key={x}><Caja x={x} y={-306} w={118} h={62} c={M2} /><circle cx={x + 59} cy={-275} r={8} fill={p.papel} stroke={p.tinta} strokeWidth={5} /><Caja x={x} y={-226} w={118} h={204} c={M2} /></g>)}<circle cx={2036} cy={-130} r={8} fill={p.papel} stroke={p.tinta} strokeWidth={5} /><circle cx={2076} cy={-130} r={8} fill={p.papel} stroke={p.tinta} strokeWidth={5} /><Forma d={caja(1898, -354, 316, 26)} c={M1} />
      {radio ? <g>{/* radio de galena: base, caja de avena con bobina, detector, 2 bornes, auriculares, antena */}
        <Linea d={agujero ? 'M2124,-420 C2200,-560 2130,-925 1960,-938 C1700,-955 1440,-900 1346,-1010' : 'M2124,-420 C2130,-610 1960,-630 1852,-584'} w={5} /><Linea d="M1962,-476 C1928,-450 1930,-400 1950,-378" w={4} /><Caja x={1936} y={-380} w={224} h={26} c={M2} />
        <Forma d="M1960,-470 H2096 V-382 H1960Z" c={p.papel} w={6} sombra={caja(1960, -404, 136, 22)} punto={pp} /><Forma d="M2096,-470 C2114,-470 2114,-382 2096,-382 C2080,-382 2080,-470 2096,-470Z" c={mezcla(p.acento, p.papel, 0.2)} w={5} /><path d={Array.from({length: 9}, (_, i) => `M${1974 + i * 7},-468 V-384`).join('')} stroke="#a8543a" strokeWidth={5} /><Txt x={2058} y={-421} t="AVENA" s={13} />
        <Linea d="M2124,-382 V-420 L2140,-436 M2146,-382 v-22" w={6} /><circle cx={2146} cy={-410} r={8} fill={gris} stroke={p.tinta} strokeWidth={4} />
        <Linea d="M1972,-478 C1976,-548 2068,-548 2072,-478" w={9} /><Forma d="M1956,-506 h28 v40 h-28Z M2060,-506 h28 v40 h-28Z" c={p.tinta} w={5} /></g>
        : vacia ? null : <g>{/* antes de la radio: sopera y tazas */}<Forma d="M1960,-430 H2080 C2080,-382 2060,-354 2042,-354 H1998 C1980,-354 1960,-382 1960,-430Z" c={p.papel} sombra="M2050,-440 H2090 V-350 H2010Z" punto={pp} /><Forma d="M1952,-430 C1964,-466 2076,-466 2088,-430Z" c={p.papel} w={6} /><circle cx={2020} cy={-466} r={10} fill={p.papel} stroke={p.tinta} strokeWidth={5} /><Forma d="M2112,-396 h52 l-6,42 h-40Z" c={p.papel} w={5} /><Linea d="M2164,-388 q18,2 -4,24" w={5} /></g>}
      {/* sillas y mesa de 150 × 75 cm: tablero, faldón, cajón, 4 patas */}
      {[1022, 1288].map((x) => <g key={x} transform={`translate(${x} 62)`}><Silla /></g>)}
      {detras}
      <g transform="translate(15 0)"><Apoyo x={864} y={130} w={552} /><Tubo d="M912,86 V-130 M1368,86 V-130" c={M2} g={22} cap="butt" /><Tubo d="M886,128 V-120 M1394,128 V-120" c={M1} g={32} cap="butt" /><Caja x={884} y={-126} w={512} h={58} c={M1} /><Caja x={1070} y={-116} w={140} h={40} c={M2} l={5} /><circle cx={1140} cy={-96} r={8} fill={p.papel} stroke={p.tinta} strokeWidth={5} />
      <Forma d="M886,-196 H1394 L1430,-146 H850Z" c={mezcla(M1, p.papel, 0.25)} sombra="M1300,-200 H1440 V-140 H1330Z" /><Forma d={caja(850, -146, 580, 22)} c={M1} /><Linea d="M920,-178 H1120 M1010,-162 H1270 M1230,-182 H1330" w={3.5} c={M2} /></g>
      {children}
      {/* primer plano: caja de patatas */}
      {vacia ? null : <g><Apoyo x={1990} y={172} w={250} />{[[2030, 66], [2080, 54], [2134, 64], [2186, 52], [2230, 66]].map(([x, y], i) => <Forma key={x} d={`M${x - 34},${y} C${x - 36},${y - 34} ${x + 30},${y - 38} ${x + 34},${y - 4} C${x + 34},${y + 26} ${x - 30},${y + 26} ${x - 34},${y}Z`} c={mezcla(M1, p.papel, i % 2 ? 0.35 : 0.25)} w={6} sombra={`M${x},${y} H${x + 40} V${y + 30} H${x - 30}Z`} />)}
        <Caja x={1990} y={72} w={280} h={44} c={M1} l={8} /><Caja x={1990} y={124} w={280} h={44} c={M1} l={8} /><Tubo d="M2008,70 V170" c={M2} g={24} cap="butt" /></g>}
    </g>);
};

/** Encaje a 1920 × 1080: techo arriba, suelo abajo y los 2240 u de ancho justos. */
export const Plano: React.FC<{children: React.ReactNode}> = ({children}) => <g transform="scale(.857143) translate(0 1080)">{children}</g>;
