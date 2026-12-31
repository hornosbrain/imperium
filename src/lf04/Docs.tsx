// Planos de «papel» del vídeo (documentos, gráficos, cifras): pantalla completa 1920 × 1080.
import React from 'react';
import {Forma, Linea, PALETAS, Txt} from './tinta';
import {ORO} from './Pension';

const p = PALETAS.azul;
const caja = (x: number, y: number, w: number, h: number) => `M${x},${y} H${x + w} V${y + h} H${x}Z`;

/** Mesa de madera con un papel encima. */
export const Mesa: React.FC<{children: React.ReactNode}> = ({children}) => (
  <g>
    <rect width={1920} height={1080} fill="#8a5a3c" />
    {[135, 405, 675, 945].map((y, i) => <g key={y}><Linea d={`M0,${y} H1920`} w={5} c="#6e452d" /><Linea d={`M${300 + i * 370},${y - 135} v135`} w={5} c="#6e452d" /></g>)}
    {children}
  </g>
);
export const Papel: React.FC<{x?: number; y?: number; w?: number; h?: number; g?: number; c?: string; children?: React.ReactNode}> = ({x = 420, y = 100, w = 1080, h = 880, g = -1.2, c, children}) => (
  <g transform={`rotate(${g} 960 540)`}><Forma d={caja(x, y, w, h)} c={c ?? p.papel} w={8} />{children}</g>
);
/** Cifra de dinero: placa oscura, letras de oro. */
export const Oro: React.FC<{x?: number; y: number; t: string; s?: number}> = ({x = 960, y, t, s = 120}) => (
  <g><Forma d={caja(x - (t.length * s * 0.31 + 40), y - s * 0.95, t.length * s * 0.62 + 80, s * 1.3)} c={p.tinta} w={6} /><Txt x={x} y={y} t={t} s={s} c={t.includes('$') ? ORO : p.papel} /></g>
);
const Lineas: React.FC<{n: number; x: number; y: number; w: number; s?: number}> = ({n, x, y, w, s = 48}) =>
  <g>{Array.from({length: n}, (_, i) => <Linea key={i} d={`M${x},${y + i * s} h${w - (i % 3) * 70}`} w={5} />)}</g>;

export const Moneda: React.FC = () => (
  <Mesa>
    <ellipse cx={975} cy={600} rx={390} ry={380} fill={p.tinta} opacity={0.35} />
    <circle cx={960} cy={540} r={380} fill={ORO} stroke={p.tinta} strokeWidth={14} /><circle cx={960} cy={540} r={310} fill="none" stroke={p.tinta} strokeWidth={8} strokeDasharray="4 26" strokeLinecap="round" />
    <Txt x={960} y={630} t="20 $" s={270} /><Txt x={960} y={380} t="1920" s={70} />
  </Mesa>
);
export const Meta: React.FC<{crac?: boolean}> = ({crac}) => (
  <Mesa><Papel><Txt x={960} y={220} t="PENSIÓN · CALLE 14" s={56} /><Lineas n={3} x={560} y={290} w={800} />
    <Oro y={600} t="1.000.000.000 $" s={110} />{crac ? <g><Txt x={960} y={790} t="CRAC DE 1929" s={104} c={p.acento} /><Linea d="M640,830 H1280" w={10} c={p.acento} /></g> : null}</Papel></Mesa>
);
export const Calendario: React.FC<{duda?: boolean}> = ({duda}) => (
  <Mesa><Papel w={900} x={510}><Forma d={caja(510, 100, 900, 200)} c={p.acento} w={8} /><Txt x={960} y={245} t="1929" s={130} c={p.papel} />
    {Array.from({length: 35}, (_, i) => <g key={i}><Forma d={caja(560 + (i % 7) * 116, 350 + Math.floor(i / 7) * 118, 100, 100)} c={p.papel} w={4} />{duda && i % 4 === 1 ? <Txt x={610 + (i % 7) * 116} y={425 + Math.floor(i / 7) * 118} t="?" s={70} c={p.acento} /> : null}</g>)}
  </Papel></Mesa>
);
export const Periodico: React.FC = () => (
  <Mesa><Papel c="#ece5d0"><Txt x={960} y={220} t="THE PITTSBURGH POST" s={70} /><Linea d="M480,260 H1440" w={8} /><Txt x={960} y={370} t="KDKA: LAS ELECCIONES," s={74} /><Txt x={960} y={455} t="POR LA RADIO" s={74} />
    <Txt x={960} y={530} t="2 de noviembre de 1920" s={40} /><Lineas n={7} x={520} y={600} w={400} /><Lineas n={7} x={1000} y={600} w={420} /></Papel></Mesa>
);
export const Antena: React.FC<{paso: number}> = ({paso}) => (
  <Mesa><Papel><Txt x={960} y={220} t="RADIO DE GALENA" s={70} />
    <Forma d={caja(600, 520, 300, 260)} c="#d9a35f" w={8} />{Array.from({length: 11}, (_, i) => <Linea key={i} d={`M${620 + i * 26},520 v260`} w={9} c="#a8543a" />)}<Txt x={750} y={840} t="caja de avena" s={40} />
    {paso > 0 ? <g><Linea d="M900,560 C1080,540 1080,380 1220,330 M1220,330 v-60 M1170,270 h100 M1190,240 h60" w={9} /><Txt x={1260} y={420} t="antena" s={40} /></g> : null}
    {paso > 1 ? <g><Linea d="M900,740 C1020,800 1080,700 1120,720" w={7} /><Linea d="M1090,720 C1100,590 1310,590 1320,720" w={14} /><Forma d={caja(1070, 700, 50, 80)} c={p.tinta} /><Forma d={caja(1290, 700, 50, 80)} c={p.tinta} /><Txt x={1200} y={840} t="auriculares" s={40} /></g> : null}
  </Papel></Mesa>
);
export const Folleto: React.FC = () => (
  <Mesa><Papel w={820} x={550} c="#d6e3ee"><Txt x={960} y={200} t="BUREAU OF STANDARDS" s={46} /><Txt x={960} y={300} t="Construya su" s={80} /><Txt x={960} y={385} t="radio en casa" s={80} /><Txt x={960} y={450} t="Circular 120 · 1922" s={38} />
    <Forma d={caja(800, 540, 320, 240)} c="#d9a35f" w={8} />{Array.from({length: 12}, (_, i) => <Linea key={i} d={`M${820 + i * 26},540 v240`} w={9} c="#a8543a" />)}<Txt x={960} y={860} t="(sí, con la caja de avena)" s={42} /></Papel></Mesa>
);
export const Libreta: React.FC<{tachadas?: number; borradas?: number; titulo?: string}> = ({tachadas = 0, borradas = 0, titulo = 'CUARTO 5'}) => (
  <Mesa><Papel><Txt x={960} y={230} t={titulo} s={76} /><Linea d="M480,270 H1440" w={6} />
    {Array.from({length: 50 - borradas}, (_, i) => { const x = 540 + (i % 10) * 92, y = 340 + Math.floor(i / 10) * 108; return <g key={i}><Linea d={`M${x},${y} l10,70`} w={9} />{i < tachadas ? <Linea d={`M${x - 24},${y + 50} l60,-28`} w={8} c={p.acento} /> : null}</g>; })}
    <Txt x={960} y={930} t={`${50 - borradas} semanas × 8 $ = ${(50 - borradas) * 8} $`} s={60} /></Papel></Mesa>
);
export const DosColumnas: React.FC<{marca?: boolean}> = ({marca}) => (
  <Mesa><Papel><Linea d="M960,160 V920 M480,300 H1440" w={6} /><Txt x={720} y={255} t="ME DEBEN" s={70} /><Txt x={1200} y={255} t="PAGADO" s={70} />
    <Lineas n={6} x={520} y={380} w={360} s={70} /><Lineas n={6} x={1040} y={380} w={360} s={70} />
    <Txt x={1200} y={860} t="Cuarto 5 · 400 $" s={52} />{marca ? <ellipse cx={1200} cy={842} rx={230} ry={62} fill="none" stroke={p.acento} strokeWidth={12} /> : null}</Papel></Mesa>
);
export const Certificado: React.FC<{altria?: boolean; tasa?: boolean}> = ({altria, tasa}) => (
  <Mesa><Papel x={320} w={1280} y={160} h={760} c="#eef0e2"><Forma d={caja(360, 200, 1200, 680)} c="#eef0e2" w={5} /><Txt x={960} y={310} t="CERTIFICADO DE ACCIONES" s={52} />
    <Txt x={960} y={480} t={altria ? 'ALTRIA GROUP' : 'PHILIP MORRIS'} s={130} />{altria ? <Txt x={960} y={560} t="antes Philip Morris" s={52} /> : <Txt x={960} y={560} t="& Co. · tabacos" s={52} />}<Lineas n={3} x={520} y={630} w={880} />
    {tasa ? <Oro y={830} t="TASACIÓN 400 $" s={72} /> : null}</Papel></Mesa>
);
export const Nota: React.FC<{firma?: boolean}> = ({firma = true}) => (
  <Mesa><Papel w={1180} x={370}><Txt x={960} y={300} t="Para Consuelo:" s={70} /><Txt x={960} y={480} t="No las venda nunca." s={82} /><Txt x={960} y={600} t="Si le pagan algo," s={82} /><Txt x={960} y={710} t="compre más de las mismas." s={82} />
    {firma ? <Txt x={1260} y={890} t="El de las radios" s={60} c={p.oscuro} /> : null}</Papel></Mesa>
);
export const Cheque: React.FC<{de?: string; cifra: string; dorso?: boolean; nombres?: number}> = ({de = 'PÁGUESE A', cifra, dorso, nombres = 0}) => (
  <Mesa><Papel x={310} y={240} w={1300} h={600} c="#e3eadb">{dorso ? <g><Txt x={960} y={480} t="¿Y si vamos" s={110} /><Txt x={960} y={620} t="a medias?" s={110} />{nombres ? <Txt x={960} y={780} t="Lizzie Magie  ·  Tú" s={60} c={p.oscuro} /> : null}</g>
    : <g><Txt x={960} y={350} t="CHEQUE" s={70} /><Txt x={960} y={480} t={de} s={46} /><Linea d="M480,520 H1440" w={5} /><Oro y={690} t={cifra} s={120} /><Linea d="M1100,790 q60,-70 90,0 t90,-10 t90,0" w={7} /></g>}</Papel></Mesa>
);
export const Bonos: React.FC = () => (
  <Mesa>{[-9, -3, 3].map((g, i) => <Papel key={g} x={470 + i * 40} y={190 + i * 40} w={900} h={560} g={g} c="#e3eadb"><Txt x={920 + i * 40} y={320 + i * 40} t="BONO DEL TESORO" s={66} /><Lineas n={5} x={560 + i * 40} y={400 + i * 40} w={720} /></Papel>)}<Oro y={960} t="1.000.000 $" s={90} /></Mesa>
);
export const Carta: React.FC<{abierta?: boolean}> = ({abierta}) => (
  <Mesa>{abierta ? <Papel w={900} x={510}><Txt x={960} y={300} t="Diciembre de 1961" s={52} /><Txt x={960} y={500} t="Mi madre ha muerto." s={80} /><Lineas n={5} x={620} y={620} w={680} /></Papel>
    : <g><Papel x={420} y={250} w={1080} h={580} g={-4}><Linea d="M420,250 L960,600 L1500,250" w={8} /><Txt x={960} y={710} t="Calle Catorce · Nueva York" s={50} /><Forma d={caja(1310, 700, 130, 90)} c={p.acento} /></Papel></g>}</Mesa>
);
export const Extracto: React.FC<{titulo: string; filas: [string, string][]}> = ({titulo, filas}) => (
  <Mesa><Papel><Txt x={960} y={240} t={titulo} s={64} /><Linea d="M500,290 H1420" w={6} />{filas.map(([a, b], i) => <g key={a}><Txt x={700} y={420 + i * 170} t={a} s={Math.min(56, 940 / a.length)} /><Oro x={1240} y={420 + i * 170} t={b} s={Math.min(62, 720 / b.length)} /></g>)}</Papel></Mesa>
);
/** 1.000 casillas; solo una encendida. */
export const Mil: React.FC = () => (
  <g><rect width={1920} height={1080} fill={p.tinta} /><Txt x={960} y={90} t="1 millón de mil" s={56} c={p.papel} />
    {Array.from({length: 1000}, (_, i) => <rect key={i} x={170 + (i % 40) * 40} y={140 + Math.floor(i / 40) * 36} width={32} height={28} rx={4} fill={i === 0 ? ORO : '#3a4262'} />)}
    <Txt x={960} y={1050} t="Te faltan 999" s={50} c={p.papel} /></g>
);
/** La cartera sin vender: 1980 a 1986 (millones). */
export const Curva: React.FC<{hasta: number}> = ({hasta}) => {
  const v = [158.5, 208.9, 289.2, 488.7, 475.5, 921.1, 1051.9], X = (i: number) => 320 + i * 220, Y = (m: number) => 880 - m * 0.62;
  return (
    <Mesa><Papel x={160} y={70} w={1600} h={940} g={0}><Txt x={960} y={160} t="Si nadie hubiese vendido" s={60} /><Linea d={`M240,${Y(1000)} H1680`} w={5} c={p.acento} /><Txt x={430} y={Y(1000) - 18} t="1.000 millones" s={38} c={p.acento} />
      {v.slice(1, hasta + 1).map((m, i) => <path key={i} d={`M${X(i)},${Y(v[i])} L${X(i + 1)},${Y(m)}`} stroke={p.tinta} strokeWidth={10} strokeDasharray="26 22" strokeLinecap="round" />)}
      {v.slice(0, hasta + 1).map((m, i) => <g key={i}><circle cx={X(i)} cy={Y(m)} r={14} fill={ORO} stroke={p.tinta} strokeWidth={6} /><Txt x={X(i)} y={950} t={`${1980 + i}`} s={40} /></g>)}
      <Oro x={X(hasta) - (hasta > 4 ? 90 : -40)} y={Y(v[hasta]) - 40} t={`${Math.round(v[hasta])} M$`} s={46} />
    </Papel></Mesa>
  );
};
export const Tabla: React.FC<{filas: number}> = ({filas}) => (
  <Mesa><Papel x={300} w={1320}><Txt x={960} y={210} t="H. Bessembinder · 29.078 acciones · 1925–2023" s={48} /><Linea d="M380,260 H1540" w={6} /><Txt x={960} y={340} t="Mayor ganancia por cada dólar invertido" s={42} />
    {filas > 0 ? <g><Forma d={caja(380, 400, 1160, 130)} c="#e3eadb" /><Txt x={960} y={488} t="1 · ALTRIA GROUP (antes Philip Morris)" s={52} /></g> : <g><Forma d={caja(380, 400, 1160, 130)} c={p.papel} /><Txt x={960} y={488} t="1 · ?" s={64} /></g>}
    <Lineas n={6} x={420} y={600} w={1080} s={60} /></Papel></Mesa>
);
export const Grande: React.FC<{arriba: string; cifra: string; abajo: string; s?: number}> = ({arriba, cifra, abajo, s = 150}) => (
  <g><rect width={1920} height={1080} fill={p.tinta} /><Txt x={960} y={300} t={arriba} s={62} c={p.papel} /><Txt x={960} y={610} t={cifra} s={s} c={cifra.includes('$') ? ORO : p.papel} /><Txt x={960} y={820} t={abajo} s={46} c={p.papel} /></g>
);
/** Teletipo de RCA: precio arriba, saldo abajo. */
export const Rca: React.FC<{precio: number; saldo: string}> = ({precio, saldo}) => (
  <g><rect width={1920} height={1080} fill={p.tinta} /><Txt x={960} y={150} t="RCA · OPERACIÓN SIMULADA · 1928" s={52} c={p.papel} />
    <Txt x={480} y={400} t={`${precio} $`} s={170} c={p.papel} /><Txt x={480} y={480} t="precio de la acción" s={40} c={p.papel} />
    <Txt x={1400} y={400} t={saldo} s={140} c={ORO} /><Txt x={1400} y={480} t="te queda" s={40} c={p.papel} />
    <Linea d="M200,940 H1720 M200,940 V580" w={6} c={p.papel} />
    <path d={`M${[[100, 900], [110, 840], [120, 780], [140, 660], [150, 600]].filter(([q]) => q <= precio).map(([q, y], i) => `${240 + i * 340},${y}`).join(' L')}`} fill="none" stroke={p.acento} strokeWidth={14} strokeLinejoin="round" strokeLinecap="round" />
  </g>
);
export const Tablero: React.FC<{intereses?: boolean}> = ({intereses}) => (
  <Mesa><Forma d={caja(330, 40, 1260, 1000)} c="#eef0e2" w={8} />
    {Array.from({length: 9}, (_, i) => <g key={i}>{[80, 860].map((y) => <Forma key={y} d={caja(390 + i * 126, y, 126, 140)} c={i % 2 ? '#d6e3ee' : '#eab4a6'} />)}</g>)}
    {Array.from({length: 4}, (_, i) => <g key={i}>{[390, 1398].map((x) => <Forma key={x} d={caja(x, 220 + i * 160, 126, 160)} c={i % 2 ? '#d6e3ee' : '#eab4a6'} />)}</g>)}
    <Txt x={960} y={420} t="EL JUEGO" s={90} /><Txt x={960} y={520} t="(mantel de Consuelo)" s={44} />
    <g transform="translate(700 700)"><Forma d="M-40,40 L-28,-50 Q0,-78 28,-50 L40,40Z" c="#abb2c2" w={7} />{[-10, 12].map((y) => <Linea key={y} d={`M-24,${y} h48`} w={4} />)}<Txt x={0} y={110} t="Consuelo" s={40} /></g>
    <g transform="translate(1220 700)"><circle r={55} fill={p.acento} stroke={p.tinta} strokeWidth={8} />{[-16, 16].map((x) => <circle key={x} cx={x} r={9} fill={p.tinta} />)}<Txt x={0} y={110} t="Su hija" s={40} /></g>
    {intereses ? <g><Txt x={960} y={660} t="→" s={130} c={p.acento} /><Txt x={960} y={760} t="con intereses" s={52} c={p.acento} /></g> : null}
  </Mesa>
);
/** Teléfono de candelero sonando, con lo que se dice. */
export const Telefono: React.FC<{dice?: string; suena?: boolean}> = ({dice, suena}) => (
  <Mesa>
    <ellipse cx={760} cy={930} rx={240} ry={50} fill={p.tinta} opacity={0.35} />
    <Forma d="M580,920 C580,830 940,830 940,920Z" c="#2b3150" w={10} /><Forma d={caja(728, 380, 64, 500)} c="#2b3150" w={10} />
    <Forma d="M660,400 C640,250 660,190 760,190 C860,190 880,250 860,400 C800,370 720,370 660,400Z" c="#3a4262" w={10} /><ellipse cx={760} cy={250} rx={70} ry={40} fill={p.tinta} />
    <Linea d="M792,600 C920,600 940,520 1040,520" w={14} /><Forma d="M1030,430 L1180,390 L1200,640 L1050,600Z" c="#2b3150" w={10} />
    {suena ? <g>{[0, 1, 2].map((i) => <Linea key={i} d={`M${560 - i * 55},${200 - i * 10} q-50,80 0,170`} w={12} c={p.acento} />)}<Txt x={380} y={140} t="¡RING RING!" s={80} c={p.papel} /></g> : null}
    {dice ? <g><Forma d={caja(1020, 130, 820, 170)} c={p.papel} w={8} /><Txt x={1430} y={232} t={dice} s={Math.min(54, 1350 / dice.length)} /></g> : null}
  </Mesa>
);
export const Negro: React.FC = () => <rect width={1920} height={1080} fill="#000" />;
