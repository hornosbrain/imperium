import React from 'react';
import {AbsoluteFill} from 'remotion';
import {LogoColumnas} from '../marca/Columna';
import {Fondo} from '../marca/Fondo';
import {Moneda, Peon} from '../marca/Peon';
import {Pildora} from '../marca/Rotulos';
import {C, cinzel, sora} from '../marca/tokens';

// 007 · Carrusel «5 trucos sucios en una negociación (y cómo frenarlos)». 7 láminas 1080×1350, una por render (prop n).

type Truco = {nombre: string; que: string; ejemplo: string; frena: string; dibujo: React.ReactNode};

const L = {stroke: C.hueso, strokeWidth: 7, strokeLinecap: 'round' as const, strokeLinejoin: 'round' as const, fill: 'none'};

const Ancla = () => (
  <g {...L}>
    <circle cx={0} cy={-120} r={22} />
    <path d="M 0 -98 L 0 110" />
    <path d="M -60 -60 L 60 -60" />
    <path d="M -110 30 Q -100 110 0 112 Q 100 110 110 30" />
    <path d="M -128 50 L -110 30 L -88 46" />
    <path d="M 128 50 L 110 30 L 88 46" />
  </g>
);

const Reloj = () => (
  <g {...L}>
    <path d="M -85 -135 L 85 -135 M -85 135 L 85 135" strokeWidth={10} />
    <path d="M -68 -135 Q -68 -40 -10 -6 Q 0 0 -10 6 Q -68 40 -68 135" />
    <path d="M 68 -135 Q 68 -40 10 -6 Q 0 0 10 6 Q 68 40 68 135" />
    <path d="M -48 -78 Q 0 -60 48 -78 Q 30 -30 0 -14 Q -30 -30 -48 -78 Z" fill={C.gris} stroke="none" />
    <path d="M 0 0 L 0 95" strokeWidth={3} stroke={C.gris} strokeDasharray="2 9" />
    <path d="M -50 130 Q 0 88 50 130 Z" fill={C.gris} stroke="none" />
  </g>
);

const Mascara: React.FC<{x: number; feliz: boolean; color: string; giro: number}> = ({x, feliz, color, giro}) => (
  <g transform={`translate(${x} 0) rotate(${giro})`} stroke={color} strokeWidth={7} strokeLinecap="round" strokeLinejoin="round" fill={C.negro}>
    <path d="M -70 -95 Q 0 -120 70 -95 Q 80 10 0 110 Q -80 10 -70 -95 Z" />
    <path d={feliz ? 'M -42 -30 Q -28 -46 -14 -30' : 'M -42 -40 Q -28 -24 -14 -40'} fill="none" />
    <path d={feliz ? 'M 14 -30 Q 28 -46 42 -30' : 'M 14 -40 Q 28 -24 42 -40'} fill="none" />
    <path d={feliz ? 'M -36 30 Q 0 66 36 30' : 'M -36 52 Q 0 18 36 52'} fill="none" />
  </g>
);

const Mascaras = () => (
  <g>
    <Mascara x={-62} feliz={false} color={C.gris} giro={-12} />
    <Mascara x={62} feliz color={C.hueso} giro={12} />
  </g>
);

const Candado = () => (
  <g {...L}>
    <path d="M -130 -20 Q -60 -70 0 -40 Q 60 -70 130 -20 Q 60 40 0 30 Q -60 40 -130 -20 Z" />
    <path d="M -130 -20 Q 0 -10 130 -20" />
    <path d="M -30 40 L -30 10 Q -30 -22 0 -22 Q 30 -22 30 10 L 30 40" strokeWidth={9} />
    <rect x={-48} y={36} width={96} height={80} rx={12} fill={C.negro} strokeWidth={9} />
    <circle cx={0} cy={68} r={9} fill={C.hueso} stroke="none" />
    <path d="M 0 74 L 0 94" strokeWidth={6} />
  </g>
);

const Pinzas = () => (
  <g>
    <g transform="rotate(-18 0 120)">
      <Moneda x={0} y={120} r={54} />
      <g {...L} strokeWidth={8}>
        {/* pinzas: dos brazos que salen de una punta común arriba y aprietan la moneda por los lados */}
        <path d="M -14 -190 Q -40 -40 -62 112" />
        <path d="M 14 -190 Q 40 -40 62 112" />
        <path d="M -14 -190 Q 0 -206 14 -190" />
        <path d="M -62 112 L -52 118 M 62 112 L 52 118" strokeWidth={8} />
      </g>
    </g>
  </g>
);

const TRUCOS: Truco[] = [
  {nombre: 'El ancla', que: 'Sueltan primero una cifra absurda para que todo lo demás parezca barato.',
    ejemplo: '«Son 10.000 €». Acabas pagando 6.000 € y crees que ganaste.', frena: 'No negocies desde su cifra. Di la tuya, con motivos, y sigue desde ahí.', dibujo: <Ancla />},
  {nombre: 'La prisa falsa', que: 'Te meten un reloj para que no pienses.',
    ejemplo: '«Esta oferta solo vale hasta hoy».', frena: '«Si es buena hoy, será buena el lunes. Si no, no era para mí.»', dibujo: <Reloj />},
  {nombre: 'Poli bueno, poli malo', que: 'Uno aprieta y el otro «te ayuda».',
    ejemplo: '«Mi socio no quiere, pero yo te lo dejo en…»', frena: 'Trátalos como uno solo: «¿Qué me ofrecéis los dos?»', dibujo: <Mascaras />},
  {nombre: 'El silencio', que: 'Callan después de tu precio para que bajes tú solo.',
    ejemplo: 'Dices 500 €. Silencio. «Bueno, 450…»', frena: 'Di tu precio y calla tú también. El primero que habla, cede.', dibujo: <Candado />},
  {nombre: '«Solo una cosita más»', que: 'Cuando ya dijiste que sí, piden un extra pequeño.',
    ejemplo: '«Ya que estamos, ¿me lo envías mañana?»', frena: 'Todo extra tiene precio: «Claro, eso son 50 € más.»', dibujo: <Pinzas />},
];

// € en oro dentro de un texto (el oro es solo para el dinero)
const conEuros = (s: string) =>
  s.split(/(\d[\d.]*\s?€)/g).map((p, i) => (/\d[\d.]*\s?€/.test(p) ? <span key={i} style={{color: C.oro}}>{p}</span> : <React.Fragment key={i}>{p}</React.Fragment>));

const Puntos: React.FC<{n: number}> = ({n}) => (
  <div style={{position: 'absolute', bottom: 64, left: 0, right: 0, display: 'flex', justifyContent: 'center', gap: 16}}>
    {Array.from({length: 7}).map((_, i) => (
      <div key={i} style={{width: i === n - 1 ? 44 : 14, height: 8, borderRadius: 4, background: i === n - 1 ? C.hueso : C.grisOsc}} />
    ))}
  </div>
);

const Marca = () => (
  <div style={{position: 'absolute', top: 70, right: 76, fontFamily: cinzel, fontWeight: 700, fontSize: 28, letterSpacing: '0.18em', color: C.gris}}>IMPERIUM</div>
);

const Portada = () => (
  <Fondo luz={1.2} focoY={0.62}>
    <Marca />
    <div style={{position: 'absolute', top: 64, left: 76}}><Pildora u={1} hueca>CÓMO NEGOCIAR</Pildora></div>
    <div style={{position: 'absolute', top: 210, left: 76, right: 76, fontFamily: cinzel, fontWeight: 700, color: C.hueso, lineHeight: 1.02,
      textShadow: '0 0 22px rgba(242,239,230,0.25)'}}>
      <div style={{fontSize: 150}}>5 TRUCOS</div>
      <div style={{fontSize: 150}}>SUCIOS</div>
      <div style={{fontSize: 58, marginTop: 26, lineHeight: 1.15, letterSpacing: '0.02em'}}>PARA GANARTE EN UNA NEGOCIACIÓN</div>
    </div>
    <div style={{position: 'absolute', top: 800, left: 80, fontFamily: sora, fontWeight: 400, fontSize: 40, color: C.gris}}>…y cómo frenar cada uno.</div>
    <svg width={1080} height={1350} style={{position: 'absolute', inset: 0}}>
      <rect x={560} y={1176} width={440} height={4} fill={C.hueso} opacity={0.5} />
      <Peon x={650} y={1174} s={1.2} color={C.gris} />
      <Peon x={850} y={1174} s={1.9} color={C.hueso} corona />
    </svg>
    <div style={{position: 'absolute', bottom: 120, left: 80, fontFamily: sora, fontWeight: 600, fontSize: 28, letterSpacing: '0.3em', color: C.hueso}}>DESLIZA →</div>
    <Puntos n={1} />
  </Fondo>
);

const Lamina: React.FC<{i: number}> = ({i}) => {
  const t = TRUCOS[i];
  return (
    <Fondo luz={1} focoY={0.25}>
      <Marca />
      <div style={{position: 'absolute', top: 64, left: 76}}><Pildora u={1}>{`TRUCO ${i + 1}/5`}</Pildora></div>
      <svg width={1080} height={420} viewBox="-540 -210 1080 420" style={{position: 'absolute', top: 140, left: 0, filter: 'drop-shadow(0 0 10px rgba(242,239,230,0.18))'}}>
        {t.dibujo}
      </svg>
      <div style={{position: 'absolute', top: 585, left: 76, right: 76}}>
        <div style={{fontFamily: cinzel, fontWeight: 700, fontSize: 76, lineHeight: 1.05, color: C.hueso}}>{t.nombre.toUpperCase()}</div>
        <div style={{marginTop: 18, fontFamily: sora, fontWeight: 400, fontSize: 38, lineHeight: 1.35, color: C.hueso, opacity: 0.86}}>{t.que}</div>
        <div style={{marginTop: 30, padding: '22px 28px', borderLeft: `5px solid ${C.gris}`, background: 'rgba(242,239,230,0.05)', borderRadius: 6,
          fontFamily: sora, fontWeight: 400, fontStyle: 'italic', fontSize: 33, lineHeight: 1.38, color: C.gris}}>
          {conEuros(t.ejemplo)}
        </div>
        <div style={{marginTop: 40, height: 2, background: C.hueso, opacity: 0.25}} />
        <div style={{marginTop: 30, fontFamily: sora, fontWeight: 700, fontSize: 24, letterSpacing: '0.32em', color: C.hueso}}>✓ CÓMO FRENARLO</div>
        <div style={{marginTop: 14, fontFamily: sora, fontWeight: 600, fontSize: 44, lineHeight: 1.3, color: C.hueso}}>{conEuros(t.frena)}</div>
      </div>
      <Puntos n={i + 2} />
    </Fondo>
  );
};

const Final = () => (
  <Fondo luz={1.1} focoY={0.42}>
    <AbsoluteFill style={{alignItems: 'center'}}>
      <div style={{position: 'absolute', top: 250, width: 900, textAlign: 'center', fontFamily: cinzel, fontWeight: 700, fontSize: 86, lineHeight: 1.12,
        color: C.hueso, textShadow: '0 0 22px rgba(242,239,230,0.3)'}}>QUIEN CONOCE EL TRUCO, YA NO CAE.</div>
      <div style={{position: 'absolute', top: 640}}><LogoColumnas size={300} /></div>
      <div style={{position: 'absolute', top: 960, fontFamily: cinzel, fontWeight: 700, fontSize: 64, letterSpacing: '0.14em', paddingLeft: '0.14em', color: C.hueso}}>IMPERIUM</div>
      <div style={{position: 'absolute', top: 1050, fontFamily: sora, fontWeight: 600, fontSize: 24, letterSpacing: '0.46em', paddingLeft: '0.46em', color: C.gris}}>
        DINERO · PODER · MENTE</div>
      <div style={{position: 'absolute', top: 1140, fontFamily: sora, fontWeight: 400, fontSize: 30, color: C.gris}}>Guárdalo para tu próxima negociación.</div>
    </AbsoluteFill>
    <Puntos n={7} />
  </Fondo>
);

export const CAR001_DEF = {n: 1};
export const Car001: React.FC<{n: number}> = ({n}) => (n === 1 ? <Portada /> : n === 7 ? <Final /> : <Lamina i={n - 2} />);
