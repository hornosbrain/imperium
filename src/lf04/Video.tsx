// Vídeo LF04: fotos quietas de cada plano (composición LF04Tomas) + cámara, saltos y rótulos en vivo (LF04Video).
import React from 'react';
import {AbsoluteFill, Composition, Easing, Img, interpolate, registerRoot, staticFile, useCurrentFrame} from 'remotion';
import lineas from '../../videos/LF04_1920/lineas.json';
import {Cuadro, ROTULOS, TOMAS, Toma} from './Plan';
import {Pal, PALETAS, Txt, Forma} from './tinta';
import {ORO} from './Pension';

const FPS = 24;
const L = Object.fromEntries((lineas as {id: string; t0: number; dur: number}[]).map((l) => [l.id, l]));
const fin = lineas[lineas.length - 1].t0 + lineas[lineas.length - 1].dur;
/** corte a negro tras «engañarla», y pantalla final para los enlaces de YouTube */
const NEGRO = fin + 0.35, TOTAL = fin + 12;

const fotos = TOMAS.flatMap((t) => t.k.map((_, n) => ({t, n})));
const inicio = (t: Toma) => Math.max(0, Math.round((L[t.id].t0 + (t.off ?? 0) - 0.12) * FPS));
const cortes = TOMAS.map(inicio);
cortes.forEach((c, i) => { if (i && c <= cortes[i - 1]) throw new Error(`plano fuera de orden: ${TOMAS[i].id} #${i}`); });
const primera = TOMAS.map((_, i) => TOMAS.slice(0, i).reduce((a, t) => a + t.k.length, 0));

const Foto: React.FC = () => {
  const {t, n} = fotos[useCurrentFrame()] ?? fotos[0];
  return <Pal.Provider value={PALETAS.azul}><AbsoluteFill style={{backgroundColor: '#efe3c4'}}><svg viewBox="0 0 1920 1080" width="100%" height="100%"><Cuadro t={t} n={n} /></svg></AbsoluteFill></Pal.Provider>;
};

const Rotulo: React.FC<{t: string; dinero?: boolean; f: number; d: number}> = ({t, dinero, f, d}) => {
  const y = interpolate(f, [0, 7, d - 6, d], [-130, 0, 0, -130], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: Easing.out(Easing.cubic)});
  const w = t.length * 27 + 90;
  return <g transform={`translate(0 ${y})`}><Forma d={`M40,40 H${40 + w} V124 H40Z`} c={dinero ? PALETAS.azul.tinta : PALETAS.azul.papel} w={6} /><Txt x={40 + w / 2} y={96} t={t} s={42} c={dinero ? ORO : PALETAS.azul.tinta} /></g>;
};

const Pelicula: React.FC = () => {
  const f = useCurrentFrame(), s = f / FPS;
  let i = 0;
  while (i + 1 < TOMAS.length && cortes[i + 1] <= f) i++;
  const t = TOMAS[i], a = cortes[i], b = cortes[i + 1] ?? Math.round(NEGRO * FPS), d = Math.max(1, b - a);
  const n = Math.min(t.k.length - 1, Math.floor(((f - a) / d) * t.k.length));
  const desde = Math.ceil(a + (n * d) / t.k.length);
  const u = interpolate(f, [a, b], [0, 1], {extrapolateRight: 'clamp', easing: Easing.inOut(Easing.sin)});
  // golpe de tebeo al entrar el plano o cambiar de pose
  const golpe = interpolate(f - desde, [0, 6], [n ? 0.025 : 0.04, 0], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
  const [p, q] = t.cam!;
  const [cx, cy, cz] = [0, 1, 2].map((j) => p[j] + (q[j] - p[j]) * u);
  const z = cz * (1 + golpe), k = t.plano ? 0.857143 : 1;
  const px = cx * k, py = t.plano ? (cy + 1080) * k : cy;
  const clamp = (v: number, max: number) => Math.min(0, Math.max(v, max - max * z));
  const tx = clamp(960 - px * z, 1920), ty = clamp(540 - py * z, 1080);
  return (
    <AbsoluteFill style={{backgroundColor: '#000'}}>
      {s < NEGRO ? (
        <Img src={staticFile(`tomas/${String(primera[i] + n).padStart(3, '0')}.jpg`)} style={{position: 'absolute', width: 1920, height: 1080, transformOrigin: '0 0', transform: `translate(${tx}px, ${ty}px) scale(${z})`}} />
      ) : s > NEGRO + 1.6 ? (
        <AbsoluteFill style={{opacity: interpolate(s, [NEGRO + 1.6, NEGRO + 2.4], [0, 0.55], {extrapolateRight: 'clamp'})}}><Img src={staticFile('tomas/fin.jpg')} style={{width: 1920, height: 1080}} /></AbsoluteFill>
      ) : null}
      {s < NEGRO ? (
        <Pal.Provider value={PALETAS.azul}><svg viewBox="0 0 1920 1080" width={1920} height={1080} style={{position: 'absolute'}}>
          {ROTULOS.map(([id, off, dur, texto, dinero]) => { const r = Math.round((L[id].t0 + off) * FPS), rd = Math.round(dur * FPS); return f >= r && f < r + rd ? <Rotulo key={id + texto} t={texto} dinero={dinero} f={f - r} d={rd} /> : null; })}
        </svg></Pal.Provider>
      ) : null}
    </AbsoluteFill>
  );
};

registerRoot(() => (
  <>
    <Composition id="LF04Tomas" component={Foto} width={1920} height={1080} fps={30} durationInFrames={fotos.length} />
    <Composition id="LF04Video" component={Pelicula} width={1920} height={1080} fps={FPS} durationInFrames={Math.round(TOTAL * FPS)} />
  </>
));
