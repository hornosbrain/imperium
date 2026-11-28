import React from 'react';
import {AbsoluteFill, useCurrentFrame, useVideoConfig} from 'remotion';
import {Cierre} from '../marca/Cierre';
import {Fondo} from '../marca/Fondo';
import {Peon} from '../marca/Peon';
import {Contador, Pildora} from '../marca/Rotulos';
import {C, cinzel, clamp} from '../marca/tokens';
import {BRILLO_B, BRILLO_O, Esc, Pill, Svg, T, back, eio, eo, lerp, seg, useStage} from './kit';
import {CORONA, SOMBRA, suelo} from './Ley005';

// 009 · LEY 06 · Tu entorno es tu techo — guion en guiones/009_tu_entorno_es_tu_techo.md
// Los tiempos salen de videos/009_tu_entorno/props.json (los escribe build.py a partir de la voz).

export type Ley006Props = {escenas: number[]; cues: Record<string, number>; durationInFrames: number};

export const LEY006_DEF: Ley006Props = {
  escenas: [0.0, 4.733, 12.726, 18.311, 23.834, 30.545, 35.956, 42.361, 51.326, 58.155, 63.673, 70.198, 77.337],
  cues: {
    talento: 2.4, entorno: 3.92, mayoria: 5.003, encima: 9.043, destacar: 10.543, salir: 11.823, mejor: 13.196, arriba: 14.836,
    sotano: 17.556, daniel: 19.081, dos: 21.461, futbol: 25.104, caro: 25.864, propone: 27.524, otros: 29.804, semana: 33.215,
    tres: 33.915, empresa: 35.115, precios: 36.546, hora: 38.226, cinco: 39.726, normal7: 41.606, sube: 44.051, doble: 46.491,
    aprendido: 47.571, cambiado: 49.311, copias: 52.276, ves: 54.616, cifras: 55.916, techo: 57.476, curso: 60.945, cambiar: 62.465,
    abandonar: 65.223, sumar: 67.423, pasos: 68.843, talento12: 72.508, normal12: 74.668, fin: 75.337,
  },
  durationInFrames: 2461,
};

const GRIS = C.gris;
const bote = (t: number, vel = 11, h = 9) => -h * Math.abs(Math.sin(t * vel));

// Techo: línea gruesa con rayado por encima (hormigón).
const Techo: React.FC<{y: number; x1?: number; x2?: number; op?: number}> = ({y, x1 = 120, x2 = 880, op = 1}) => (
  <g opacity={op}>
    <line x1={x1} y1={y} x2={x2} y2={y} stroke={C.hueso} strokeWidth={6} strokeLinecap="round" />
    {Array.from({length: Math.floor((x2 - x1) / 40)}, (_, i) => (
      <line key={i} x1={x1 + 20 + i * 40} y1={y - 4} x2={x1 + 40 + i * 40} y2={y - 26} stroke={C.hueso} strokeWidth={2.5} opacity={0.45} />
    ))}
  </g>
);

// Bocadillo de diálogo; (x, y) = punta de la cola.
const Bocadillo: React.FC<{x: number; y: number; k: number; children: React.ReactNode; w: number; oro?: boolean}> = ({x, y, k, children, w, oro = false}) =>
  k <= 0 ? null : (
    <g transform={`translate(${x} ${y}) scale(${0.8 + 0.2 * back(k)})`} opacity={clamp(k * 1.8)}>
      <path d={`M 0 0 L -10 -22 L ${-w / 2} -22 Q ${-w / 2 - 12} -22 ${-w / 2 - 12} -34 L ${-w / 2 - 12} -76 Q ${-w / 2 - 12} -88 ${-w / 2} -88 L ${w / 2} -88 Q ${w / 2 + 12} -88 ${w / 2 + 12} -76 L ${w / 2 + 12} -34 Q ${w / 2 + 12} -22 ${w / 2} -22 L 12 -22 Z`}
        fill={C.negro} stroke={oro ? C.oro : C.hueso} strokeWidth={3} strokeLinejoin="round" />
      <g transform="translate(0 -55)">{children}</g>
    </g>
  );

const Bombilla: React.FC<{on: number}> = ({on}) => (
  <g>
    <circle cx={0} cy={-6} r={16} fill={on > 0.5 ? C.hueso : 'none'} stroke={C.hueso} strokeWidth={3} opacity={0.4 + 0.6 * on} />
    <rect x={-7} y={10} width={14} height={9} rx={2} fill="none" stroke={C.hueso} strokeWidth={3} />
  </g>
);

const Balon = () => (
  <g stroke={C.hueso} strokeWidth={3} fill="none">
    <circle r={17} />
    <path d="M -6 -5 L 0 -10 L 6 -5 L 4 3 L -4 3 Z" fill={C.hueso} />
  </g>
);

// Mesa vista de frente: tablero y dos patas. (x, y) = centro del tablero.
const Mesa: React.FC<{x: number; y: number; w: number}> = ({x, y, w}) => (
  <g stroke={C.hueso} strokeWidth={4} strokeLinecap="round">
    <line x1={x - w / 2} y1={y} x2={x + w / 2} y2={y} strokeWidth={7} />
    <line x1={x - w / 2 + 30} y1={y} x2={x - w / 2 + 30} y2={640} />
    <line x1={x + w / 2 - 30} y1={y} x2={x + w / 2 - 30} y2={640} />
  </g>
);

const Silla: React.FC<{x: number; y: number}> = ({x, y}) => (
  <g stroke={C.hueso} strokeWidth={4} strokeLinecap="round" fill="none" transform={`translate(${x} ${y})`}>
    <path d="M -24 0 L -24 -44 L 24 -44 M 24 -44 L 24 0 M -24 -44 L -24 -100" />
  </g>
);

const AMIGOS = [200, 330, 670, 800];
const SUELDOS = ['1.300 €', '1.500 €', '1.600 €', '1.400 €'];

// ───────── 1 · Techo bajo: salta y se da en la cabeza
const S1: React.FC<{t: number; d: number; c: {entorno: number}; v: boolean}> = ({t, d, c, v}) => {
  const ph = (t * 1.3) % 1;
  const salto = Math.sin(Math.PI * clamp(ph / 0.6));
  const golpe = ph > 0.27 && ph < 0.4;
  const y = 640 - 95 * salto;
  return (
    <Esc t={t} d={d} sinEntrada>
      <Svg>
        <g style={{filter: BRILLO_B}}>
          {suelo(-200, 1200)}
          <Techo y={430} />
          {golpe ? (
            <g stroke={C.hueso} strokeWidth={3.5} strokeLinecap="round">
              <line x1={470} y1={445} x2={450} y2={470} />
              <line x1={530} y1={445} x2={550} y2={470} />
              <line x1={500} y1={448} x2={500} y2={476} />
            </g>
          ) : null}
        </g>
        <g style={{filter: SOMBRA}}>
          <Peon x={500} y={y} s={1.1} color={GRIS} brazos={salto > 0.3 ? 'arriba' : 'abajo'} />
        </g>
      </Svg>
      <Pill x={500} y={v ? 850 : 772} k={seg(t, c.entorno - 0.15, c.entorno + 0.2)} size={26}>
        TU ENTORNO
      </Pill>
    </Esc>
  );
};

// ───────── 2 · Destacar en tu grupo no es salir de él
const S2: React.FC<{t: number; d: number; c: {encima: number; destacar: number; salir: number}}> = ({t, d, c}) => {
  const est = eio(seg(t, c.destacar - 0.6, c.destacar + 0.3));
  return (
    <Esc t={t} d={d}>
      <Svg>
        <g style={{filter: BRILLO_B}}>
          {suelo(20, 980)}
          <g transform={`translate(0 ${-60 * (1 - eo(seg(t, c.encima - 0.25, c.encima + 0.1)))})`}>
            <Techo y={380} op={seg(t, c.encima - 0.25, c.encima)} />
          </g>
          {[260, 380, 500, 620, 740].map((x, i) => (
            <g key={i} opacity={eo(seg(t, 0.1 + i * 0.12, 0.4 + i * 0.12))}>
              {i === 2 ? (
                <g transform={`translate(${x} 640) scale(1 ${1 + 0.3 * est}) translate(${-x} -640)`}>
                  <Peon x={x} y={640} s={1} />
                </g>
              ) : (
                <Peon x={x} y={640} s={1} color={GRIS} />
              )}
            </g>
          ))}
        </g>
      </Svg>
      <Pill x={500} y={720} k={seg(t, c.salir - 0.2, c.salir + 0.15)}>
        DESTACAR ≠ SALIR
      </Pill>
    </Esc>
  );
};

// ───────── 3 · El mejor del grupo… y el grupo en el sótano (la cámara se aleja)
const S3: React.FC<{t: number; d: number; c: {mejor: number; arriba: number; sotano: number}}> = ({t, d, c}) => {
  const sube = eio(seg(t, c.mejor - 0.4, c.mejor + 0.4));
  const z = lerp(1, 0.42, eio(seg(t, c.sotano - 1.6, c.sotano + 0.2)));
  const pisos = seg(t, c.sotano - 1.0, c.sotano);
  return (
    <Esc t={t} d={d}>
      <Svg>
        <g transform={`translate(500 600) scale(${z}) translate(-500 -600)`}>
          <g style={{filter: BRILLO_B}}>
            {suelo(-400, 1400)}
            <Techo y={360} x1={-400} x2={1400} />
            <g opacity={pisos}>
              <T x={-300} y={340} anchor="start" size={26} w={700} color={GRIS}>
                CALLE
              </T>
              <rect x={260} y={-780} width={480} height={1140} fill="none" stroke={C.hueso} strokeWidth={5} />
              {Array.from({length: 6}, (_, i) => (
                <g key={i}>
                  <line x1={260} y1={360 - (i + 1) * 190} x2={740} y2={360 - (i + 1) * 190} stroke={C.hueso} strokeWidth={3} opacity={0.6} />
                  {[340, 500, 660].map((wx) => (
                    <rect key={wx} x={wx - 40} y={360 - (i + 1) * 190 + 50} width={80} height={90} fill="none" stroke={C.hueso} strokeWidth={3} opacity={0.5} />
                  ))}
                </g>
              ))}
            </g>
            {[320, 440, 560, 680].map((x) => (
              <Peon key={x} x={x} y={640} s={1} color={GRIS} />
            ))}
            <Peon x={lerp(800, 500, sube)} y={lerp(640, 505, sube) - 30 * Math.sin(Math.PI * sube)} s={1} />
          </g>
        </g>
      </Svg>
      <Pill x={500} y={200} k={seg(t, c.arriba - 0.3, c.arriba + 0.1) * (1 - seg(t, c.sotano - 1.6, c.sotano - 1.3))} hueca>
        EL MEJOR DEL GRUPO
      </Pill>
      <Pill x={500} y={740} k={seg(t, c.sotano - 0.15, c.sotano + 0.2)}>
        SÓTANO
      </Pill>
    </Esc>
  );
};

// Daniel y sus amigos (escenas 4 y 5 comparten el grupo)
const Grupo: React.FC<{t: number; sueldos: number; dos: number}> = ({t, sueldos, dos}) => (
  <>
    <g style={{filter: BRILLO_B}}>
      {suelo(60, 940)}
      {AMIGOS.map((x, i) => (
        <g key={i}>
          <Peon x={x} y={640} s={0.95} color={GRIS} />
          <T x={x} y={430} size={22} w={700} color={GRIS} sp={0.02} op={seg(t, sueldos + i * 0.15, sueldos + 0.3 + i * 0.15)}>
            {SUELDOS[i]}
          </T>
        </g>
      ))}
    </g>
    <g style={{filter: SOMBRA}}>
      <Peon x={500} y={640} s={1.1} />
    </g>
    <g style={{filter: BRILLO_O}}>
      <T x={500} y={400} size={34} w={700} color={C.oro} sp={0.02} op={seg(t, dos - 0.1, dos + 0.25)}>
        2.100 €
      </T>
    </g>
  </>
);

// ───────── 4 · Daniel: el que más gana de sus amigos
const S4: React.FC<{t: number; d: number; c: {daniel: number; dos: number}}> = ({t, d, c}) => (
  <Esc t={t} d={d}>
    <Svg>
      <Grupo t={t} sueldos={c.daniel + 0.4} dos={c.dos} />
    </Svg>
    <Pill x={500} y={300} k={seg(t, c.daniel - 0.1, c.daniel + 0.25)}>
      DANIEL
    </Pill>
  </Esc>
);

// ───────── 5 · Fútbol, todo caro… «eso es para otros»
const S5: React.FC<{t: number; d: number; c: {futbol: number; caro: number; propone: number; otros: number}}> = ({t, d, c}) => {
  const idea = seg(t, c.propone - 0.1, c.propone + 0.2);
  const apaga = seg(t, c.otros, c.otros + 0.3);
  return (
    <Esc t={t} d={d} sinEntrada>
      <Svg>
        <Grupo t={t} sueldos={999} dos={999} />
        <g style={{filter: BRILLO_B}}>
          <Bocadillo x={200} y={470} k={seg(t, c.futbol - 0.1, c.futbol + 0.2) * (1 - seg(t, c.propone - 0.4, c.propone - 0.1))} w={60}>
            <Balon />
          </Bocadillo>
          <Bocadillo x={800} y={470} k={seg(t, c.caro - 0.2, c.caro + 0.1) * (1 - seg(t, c.propone - 0.4, c.propone - 0.1))} w={170}>
            <T x={0} y={8} size={20} w={700}>
              TODO CARO
            </T>
          </Bocadillo>
          <Bocadillo x={500} y={300} k={idea * (1 - apaga)} w={300}>
            <g transform="translate(-132 2)">
              <Bombilla on={1 - apaga} />
            </g>
            <T x={24} y={8} size={18} w={700}>
              ¿MONTAMOS ALGO?
            </T>
          </Bocadillo>
          <Bocadillo x={670} y={470} k={seg(t, c.otros - 0.5, c.otros - 0.2)} w={250}>
            <T x={0} y={8} size={18} w={700}>
              ESO ES PARA OTROS
            </T>
          </Bocadillo>
        </g>
      </Svg>
    </Esc>
  );
};

// La mesa nueva (escenas 6 y 7)
const CLIENTES = [500, 640, 780];
const MesaNueva: React.FC = () => (
  <>
    <g style={{filter: BRILLO_B}}>
      {suelo(60, 940)}
      {CLIENTES.map((x) => (
        <Peon key={x} x={x} y={600} s={0.95} />
      ))}
      <Mesa x={640} y={560} w={420} />
    </g>
    <g style={{filter: SOMBRA}}>
      <Peon x={390} y={640} s={1.05} color={GRIS} />
    </g>
  </>
);

// ───────── 6 · Comer cada semana con tres clientes
const S6: React.FC<{t: number; d: number; c: {semana: number; tres: number; empresa: number}}> = ({t, d, c}) => {
  const sem = 1 + Math.floor(11 * seg(t, c.semana, d - 0.3));
  return (
    <Esc t={t} d={d}>
      <Svg>
        <g opacity={seg(t, c.tres - 0.3, c.tres + 0.1)}>
          <MesaNueva />
        </g>
        <g style={{filter: BRILLO_B}} opacity={eo(seg(t, 0.1, 0.4))}>
          <T x={300} y={300} size={22} w={700} color={GRIS}>
            {`SEMANA ${sem}`}
          </T>
        </g>
      </Svg>
      <Pill x={640} y={260} k={seg(t, c.empresa - 0.2, c.empresa + 0.15)} hueca>
        TIENEN EMPRESA
      </Pill>
      <Pill x={300} y={220} k={seg(t, c.semana - 0.2, c.semana + 0.1)}>
        CADA SEMANA
      </Pill>
    </Esc>
  );
};

// ───────── 7 · Precio por hora · 5.000 € por proyecto · es normal
const S7: React.FC<{t: number; d: number; c: {precios: number; cinco: number; normal: number}}> = ({t, d, c}) => (
  <Esc t={t} d={d} sinEntrada>
    <Svg>
      <MesaNueva />
      <g style={{filter: BRILLO_B}}>
        <Bocadillo x={500} y={430} k={seg(t, c.precios - 0.1, c.precios + 0.2)} w={200}>
          <T x={0} y={8} size={19} w={700}>
            PRECIO/HORA
          </T>
        </Bocadillo>
      </g>
      <g style={{filter: BRILLO_O}}>
        <Bocadillo x={780} y={430} k={seg(t, c.cinco - 0.1, c.cinco + 0.2)} w={290} oro>
          <T x={0} y={8} size={19} w={700} color={C.oro}>
            5.000 € POR PROYECTO
          </T>
        </Bocadillo>
      </g>
    </Svg>
    <Pill x={640} y={200} k={seg(t, c.normal - 0.15, c.normal + 0.2)}>
      ES NORMAL
    </Pill>
  </Esc>
);

// ───────── 8 · Mismo Daniel, otro «normal»: la regla sube detrás de él
const S8: React.FC<{t: number; d: number; c: {aprendido: number; cambiado: number}}> = ({t, d, c}) => {
  const h = lerp(140, 380, eio(seg(t, c.cambiado - 0.3, c.cambiado + 0.8)));
  return (
    <Esc t={t} d={d}>
      <Svg>
        <g style={{filter: BRILLO_B}}>
          {suelo(60, 940)}
          <rect x={640} y={640 - h} width={70} height={h} rx={8} fill="none" stroke={C.hueso} strokeWidth={4} />
          {Array.from({length: Math.floor(h / 40)}, (_, i) => (
            <line key={i} x1={640} y1={630 - i * 40} x2={662} y2={630 - i * 40} stroke={C.hueso} strokeWidth={3} />
          ))}
          <T x={675} y={640 - h - 24} size={18} w={700} color={GRIS}>
            LO NORMAL
          </T>
        </g>
        <g style={{filter: SOMBRA}}>
          <Peon x={450} y={640} s={1.15} />
        </g>
      </Svg>
      <Pill x={300} y={360} k={seg(t, c.aprendido - 0.2, c.aprendido + 0.15)} hueca>
        MISMO DANIEL
      </Pill>
      <Pill x={675} y={180} k={seg(t, c.cambiado - 0.1, c.cambiado + 0.25)}>
        OTRO «NORMAL»
      </Pill>
    </Esc>
  );
};

// ───────── 9 · Las cifras que oyes se apilan y hacen de techo
const CIFRAS = [
  {v: '1.300 €', x: 160, at: 0, oro: false},
  {v: '1.500 €', x: 840, at: 0.4, oro: false},
  {v: '4.200 €', x: 180, at: 1.0, oro: true},
  {v: '5.000 €', x: 820, at: 1.4, oro: true},
];
const S9: React.FC<{t: number; d: number; c: {copias: number; ves: number; cifras: number; techo: number}}> = ({t, d, c}) => {
  const ty = lerp(430, 210, eio(seg(t, c.cifras + 0.6, c.techo + 0.3)));
  return (
    <Esc t={t} d={d}>
      <Svg>
        <g style={{filter: BRILLO_B}}>
          {suelo(60, 940)}
          <Techo y={ty} x1={200} x2={800} op={seg(t, c.ves - 0.3, c.ves)} />
        </g>
        <g style={{filter: SOMBRA}}>
          <Peon x={500} y={640} s={1.1} />
        </g>
        {CIFRAS.map((n, i) => {
          const p = eio(seg(t, c.cifras - 0.4 + n.at, c.cifras + 0.5 + n.at));
          return (
            <g key={i} style={{filter: n.oro ? BRILLO_O : BRILLO_B}}>
              <T x={lerp(n.x, 305 + i * 130, p)} y={lerp(300, ty - 40, p)} size={26} w={700} sp={0.02} color={n.oro ? C.oro : GRIS} op={seg(t, c.cifras - 0.5 + n.at, c.cifras - 0.2 + n.at)}>
                {n.v}
              </T>
            </g>
          );
        })}
      </Svg>
      <Pill x={500} y={720} k={seg(t, c.techo - 0.2, c.techo + 0.15)}>
        LO QUE OYES = TU TECHO
      </Pill>
    </Esc>
  );
};

// ───────── 10 · No empieza por un curso: cambia de mesa
const S10: React.FC<{t: number; d: number; c: {curso: number; cambiar: number}}> = ({t, d, c}) => {
  const m = eio(seg(t, c.cambiar - 0.6, c.cambiar + 0.7));
  const x = lerp(330, 640, m);
  return (
    <Esc t={t} d={d}>
      <Svg>
        <g style={{filter: BRILLO_B}}>
          {suelo(20, 980)}
          <Mesa x={200} y={560} w={240} />
          <Peon x={140} y={600} s={0.8} color={GRIS} />
          <Peon x={260} y={600} s={0.8} color={GRIS} />
          <Mesa x={800} y={560} w={300} />
          {[720, 880].map((cx) => (
            <Peon key={cx} x={cx} y={600} s={0.8} />
          ))}
          <g opacity={seg(t, c.curso - 0.3, c.curso)}>
            <rect x={420} y={590} width={90} height={50} rx={4} fill={C.negro} stroke={GRIS} strokeWidth={3} />
            <T x={465} y={622} size={15} w={700} color={GRIS} sp={0.08}>
              CURSO
            </T>
          </g>
          <Silla x={x + 50} y={640 + bote(t, 10, 5) * m * (1 - m) * 4} />
        </g>
        <g style={{filter: SOMBRA}}>
          <Peon x={x} y={640 + bote(t, 10, 6) * Math.min(1, m * (1 - m) * 8)} s={1} brazos={m > 0 && m < 1 ? 'empuja' : 'abajo'} />
        </g>
      </Svg>
      <Pill x={500} y={250} k={seg(t, c.cambiar - 0.1, c.cambiar + 0.25)}>
        CAMBIA DE MESA
      </Pill>
    </Esc>
  );
};

// ───────── 11 · Sin abandonar a los amigos; alguien tres pasos por delante
const S11: React.FC<{t: number; d: number; c: {abandonar: number; sumar: number; pasos: number}}> = ({t, d, c}) => {
  const esc = eo(seg(t, c.sumar - 0.3, c.sumar + 0.3));
  const saluda = Math.sin(t * 9) > 0 && t > c.abandonar - 0.2 && t < c.sumar;
  return (
    <Esc t={t} d={d}>
      <Svg>
        <g style={{filter: BRILLO_B}}>
          {suelo(20, 980)}
          {[110, 220].map((x) => (
            <Peon key={x} x={x} y={640} s={0.85} color={GRIS} />
          ))}
          <g opacity={esc}>
            {[0, 1, 2, 3].map((i) => (
              <path key={i} d={`M ${560 + i * 90} ${640 - i * 70} L ${560 + i * 90} ${640 - (i + 1) * 70} L ${650 + i * 90} ${640 - (i + 1) * 70}`} fill="none" stroke={C.hueso} strokeWidth={4} strokeLinejoin="round" />
            ))}
            <line x1={560} y1={640} x2={940} y2={640} stroke={C.hueso} strokeWidth={4} />
            <Peon x={605 + 3 * 90} y={640 - 3 * 70 - 70} s={0.95} brazos={t > c.pasos - 0.2 ? 'empuja' : 'abajo'} inclinacion={-14} />
          </g>
        </g>
        <g style={{filter: SOMBRA}}>
          <Peon x={440} y={640} s={1.05} brazos={saluda ? 'arriba' : 'abajo'} />
        </g>
      </Svg>
      <Pill x={760} y={200} k={seg(t, c.pasos - 0.2, c.pasos + 0.15)}>
        TRES PASOS POR DELANTE
      </Pill>
    </Esc>
  );
};

// ───────── 12 · Final: el techo sube y Daniel gana la corona
const SFinal: React.FC<{t: number; d: number; c: {talento: number; normal: number}; v: boolean}> = ({t, d, c, v}) => {
  const ty = lerp(430, 110, eio(seg(t, 0.5, c.normal)));
  const cor = seg(t, c.normal - 0.35, c.normal + 0.1);
  const dest = seg(t, c.normal + 0.05, c.normal + 0.75);
  const tes = seg(t, c.normal - 0.05, c.normal + 0.55);
  const S = 1.3;
  return (
    <Esc t={t} d={d}>
      <Svg>
        <g style={{filter: BRILLO_B}}>
          {suelo(20, 980)}
          <Techo y={ty} />
        </g>
        <g style={{filter: SOMBRA}}>
          <Peon x={500} y={640} s={S} brazos={cor >= 1 ? 'arriba' : 'abajo'} />
        </g>
        <g style={{filter: BRILLO_O}}>
          <path d={CORONA} transform={`translate(500 ${640 - (1 - back(cor)) * 260}) scale(${S})`} fill={C.oro} opacity={clamp(cor * 3)} />
          {dest > 0 && dest < 1 ? <circle cx={500} cy={640 - 150 * S} r={30 + 190 * eo(dest)} fill="none" stroke={C.oro} strokeWidth={5} opacity={0.8 * (1 - dest)} /> : null}
        </g>
      </Svg>
      <Pill x={500} y={v ? 850 : 772} k={seg(t, c.talento - 0.2, c.talento + 0.15) * (1 - seg(t, c.normal - 0.3, c.normal - 0.05))} hueca size={22}>
        LO QUE TE PARECE NORMAL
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
        CAMBIA DE MESA.
      </div>
    </Esc>
  );
};

// ───────── Composición
export const Ley006: React.FC<Ley006Props> = ({escenas: e, cues: q}) => {
  const frame = useCurrentFrame();
  const {fps, height} = useVideoConfig();
  const st = useStage();
  const t = frame / fps;
  const E = (i: number, j = i + 1) => ({t: t - e[i], d: e[j] - e[i]});
  const r = (name: string, i: number) => q[name] - e[i];

  // contador: tu sueldo en el gancho; la tarifa de Daniel se dobla en la escena 8
  const enGancho = t < e[1];
  const val = enGancho ? 1500 : lerp(2100, 4200, eio(seg(t, q.sube, q.doble + 0.2)));
  const tramos: [number, number][] = [
    [-1, e[1] - 0.12],
    [e[7] + 0.15, e[8] - 0.12],
  ];
  const visContador = Math.max(...tramos.map(([a, b]) => Math.min(a < 0 ? 1 : seg(t, a, a + 0.25), 1 - seg(t, b - 0.2, b))));
  const visLey = Math.min(seg(t, 0.15, 0.5), 1 - seg(t, e[12] - 0.3, e[12] - 0.05));
  const cierreDesde = Math.round(e[12] * fps);
  const tc = t - e[12];

  return (
    <Fondo focoX={0.5} focoY={st.v ? 0.55 : 0.6}>
      <S1 {...E(0)} c={{entorno: r('entorno', 0)}} v={st.v} />
      <S2 {...E(1)} c={{encima: r('encima', 1), destacar: r('destacar', 1), salir: r('salir', 1)}} />
      <S3 {...E(2)} c={{mejor: r('mejor', 2), arriba: r('arriba', 2), sotano: r('sotano', 2)}} />
      <S4 {...E(3)} c={{daniel: r('daniel', 3), dos: r('dos', 3)}} />
      <S5 {...E(4)} c={{futbol: r('futbol', 4), caro: r('caro', 4), propone: r('propone', 4), otros: r('otros', 4)}} />
      <S6 {...E(5)} c={{semana: r('semana', 5), tres: r('tres', 5), empresa: r('empresa', 5)}} />
      <S7 {...E(6)} c={{precios: r('precios', 6), cinco: r('cinco', 6), normal: r('normal7', 6)}} />
      <S8 {...E(7)} c={{aprendido: r('aprendido', 7), cambiado: r('cambiado', 7)}} />
      <S9 {...E(8)} c={{copias: r('copias', 8), ves: r('ves', 8), cifras: r('cifras', 8), techo: r('techo', 8)}} />
      <S10 {...E(9)} c={{curso: r('curso', 9), cambiar: r('cambiar', 9)}} />
      <S11 {...E(10)} c={{abandonar: r('abandonar', 10), sumar: r('sumar', 10), pasos: r('pasos', 10)}} />
      <SFinal {...E(11, 12)} c={{talento: r('talento12', 11), normal: r('normal12', 11)}} v={st.v} />
      <AbsoluteFill>
        <Contador
          titulo={enGancho ? 'TU SUELDO' : 'SU TARIFA'}
          valor={val}
          u={st.u * (st.v ? 1 : 0.8)}
          style={{position: 'absolute', left: 0, right: 0, top: st.v ? height * 0.165 : height * 0.04, opacity: visContador}}
        />
        <div style={st.v ? {position: 'absolute', left: 0, right: 0, top: height * 0.115, textAlign: 'center', opacity: visLey} : {position: 'absolute', left: st.width * 0.035, top: height * 0.06, opacity: visLey}}>
          <Pildora u={st.u} hueca>
            LEY 06
          </Pildora>
        </div>
      </AbsoluteFill>
      {tc >= 0 ? (
        <AbsoluteFill style={{opacity: seg(tc, 0, 0.15)}}>
          <Cierre fondo={false} desde={cierreDesde} />
          <div style={{position: 'absolute', left: 0, right: 0, top: st.v ? height * 0.66 : height * 0.8, textAlign: 'center', opacity: seg(tc, 3.0, 3.4)}}>
            <Pildora u={st.u * 1.05}>LEY 07 · MAÑANA</Pildora>
          </div>
        </AbsoluteFill>
      ) : null}
    </Fondo>
  );
};
