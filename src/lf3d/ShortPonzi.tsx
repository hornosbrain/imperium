// Short vertical (1080x1920, 24 fps) hecho con tomas 16:9 ya renderizadas de LF01. Todo sale de videos/S01_ponzi_short/plan.json.
import React from "react";
import { AbsoluteFill, Audio, Easing, interpolate, OffthreadVideo, Sequence, spring, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { C, cinzel, sora } from "../marca/tokens";
import { Moneda, Peon } from "../marca/Peon";
import { clampI, outline } from "./LF01Edit";

// t = segundos; cx = centro del recorte en la toma (0..1); z = zoom de inicio y fin; punch = instantes de zoom de golpe
type Shot = { t: number; clip?: string; graf?: "tubo" | "fila"; ss?: number; cx?: number; cx2?: number; z?: [number, number]; punch?: number[]; dim?: number };
type Txt = { t: number; fin: number; text: string; size?: number; oro?: boolean; tacha?: boolean; y?: number; fuente?: "sora" };
export type ShortPonziProps = { dur: number; shots: Shot[]; texts: Txt[]; kicker: [string, number][]; cta: { t: number; text: string }; audio?: string };
const FPS = 24, fr = (s: number) => Math.round(s * FPS);

const Toma: React.FC<{ s: Shot; n: number }> = ({ s, n }) => {
  const f = useCurrentFrame(), { fps } = useVideoConfig();
  const [z0, z1] = s.z ?? [1, 1.08];
  const p = interpolate(f, [0, n], [0, 1], { ...clampI, easing: Easing.inOut(Easing.sin) });
  let z = z0 + (z1 - z0) * p;
  for (const t of s.punch ?? []) z += 0.18 * spring({ frame: f - fr(t - s.t), fps, config: { damping: 13, stiffness: 200 } });
  const cx = (s.cx ?? 0.5) + ((s.cx2 ?? s.cx ?? 0.5) - (s.cx ?? 0.5)) * p;
  const W = (1920 * 1920) / 1080; // ancho de la toma a 1920 de alto
  const x = Math.min(0, Math.max(1080 - W, 540 - cx * W));
  return <AbsoluteFill style={{ overflow: "hidden", transform: `scale(${z})`, transformOrigin: "50% 58%" }}>
    <OffthreadVideo src={staticFile(`segs/${s.clip}.mp4`)} startFrom={fr(s.ss ?? 0)} muted style={{ position: "absolute", left: x, top: 0, width: W, height: 1920, maxWidth: "none" }} />
    <AbsoluteFill style={{ background: "linear-gradient(rgba(11,11,12,.72), rgba(11,11,12,.5) 26%, transparent 42%)" }} />
    {s.dim ? <AbsoluteFill style={{ background: C.negro, opacity: s.dim }} /> : null}
  </AbsoluteFill>;
};

const rot: React.CSSProperties = { fontFamily: sora, fontWeight: 700, fontSize: 58, letterSpacing: "0.04em", color: C.hueso, textAlign: "center" };
/** el oro baja del cliente nuevo al viejo; Ponzi está en medio y no invierte nada */
const Tubo: React.FC = () => {
  const f = useCurrentFrame(), { fps } = useVideoConfig();
  const e = (d: number) => spring({ frame: f - d, fps, config: { damping: 14 } });
  const viejo = fr(3.15); // «se lo da al cliente viejo»
  return <AbsoluteFill style={{ background: C.negro }}>
    <svg viewBox="0 0 1080 1920" width={1080} height={1920}>
      <rect x={480} y={690} width={120} height={730} rx={60} fill="rgba(242,239,230,.08)" stroke={C.hueso} strokeWidth={6} />
      {Array.from({ length: 6 }, (_, i) => {
        const d = f - 8 - i * 16, p = ((d / FPS) * 0.42) % 1;
        const y = 740 + p * 630;
        return d < 0 || (f < viejo && y > 1050) ? null : <Moneda key={i} x={540} y={y} r={44} signo="$" />;
      })}
      <rect x={330} y={985} width={420} height={130} rx={18} fill={C.hueso} />
      <text x={540} y={1073} textAnchor="middle" fontFamily={cinzel} fontWeight={700} fontSize={78} fill={C.negro}>PONZI</text>
      <Peon x={540} y={670} s={1.35 * e(0)} brazos="abajo" />
      <Peon x={540} y={1640} s={1.35 * e(viejo - 4)} brazos="arriba" />
    </svg>
    <div style={{ ...rot, position: "absolute", top: 395, width: "100%", opacity: e(2) }}>CLIENTE NUEVO</div>
    <div style={{ ...rot, position: "absolute", top: 1665, width: "100%", opacity: e(viejo - 2) }}>CLIENTE VIEJO</div>
  </AbsoluteFill>;
};
/** la fila: cobran los de delante; tú eres el último */
const Fila: React.FC = () => {
  const f = useCurrentFrame(), { fps } = useVideoConfig();
  const tu = fr(2.35);
  return <AbsoluteFill style={{ background: C.negro }}>
    <svg viewBox="0 0 1080 1920" width={1080} height={1920}>
      {[0, 1, 2, 3].map((i) => {
        const a = spring({ frame: f + 14 - i * 5, fps, config: { damping: 13 } }), ultimo = i === 3, y = 830 + i * 270;
        const m = spring({ frame: f - i * 9 - 8, fps, config: { damping: 11 } });
        return <g key={i} opacity={ultimo ? interpolate(f, [tu - 2, tu + 3], [0, 1], clampI) : Math.min(1, a)}>
          <Peon x={330} y={y} s={1.45} color={ultimo ? C.hueso : C.gris} brazos={ultimo ? "abajo" : "arriba"} />
          {ultimo ? <text x={620} y={y - 60} fontFamily={cinzel} fontWeight={700} fontSize={150} fill={C.hueso}>TÚ</text>
            : [0, 1, 2].map((k) => <g key={k} transform={`translate(${590 + k * 115} ${y - 95}) scale(${m})`}><Moneda x={0} y={0} r={50} signo="$" /></g>)}
        </g>;
      })}
    </svg>
  </AbsoluteFill>;
};

const Texto: React.FC<{ c: Txt }> = ({ c }) => {
  const f = useCurrentFrame(), { fps } = useVideoConfig(), n = fr(c.fin - c.t);
  const s = c.t === 0 ? 1 : spring({ frame: f + 2, fps, config: { damping: 13, stiffness: 220 } });
  return <div style={{ position: "absolute", top: c.y ?? 330, left: 60, right: 60, textAlign: "center", whiteSpace: "pre-line", opacity: interpolate(f, [n - 3, n], [1, 0], clampI),
    transform: `scale(${s})`, fontFamily: c.fuente ? sora : cinzel, fontWeight: 700, fontSize: c.size ?? 104, lineHeight: 1.08, color: c.oro ? C.oro : C.hueso, textShadow: outline }}>
    <span style={{ position: "relative" }}>{c.text}{c.tacha ? <span style={{ position: "absolute", left: "-4%", top: "50%", height: 14, background: C.hueso, boxShadow: "0 0 0 4px #0B0B0C",
      width: `${interpolate(f, [8, 14], [0, 108], clampI)}%` }} /> : null}</span></div>;
};

export const ShortPonzi: React.FC<ShortPonziProps> = ({ dur, shots, texts, kicker, cta, audio }) => {
  const f = useCurrentFrame(), end = fr(dur);
  return <AbsoluteFill style={{ background: C.negro }}>
    {shots.map((s, i) => { const a = fr(s.t), n = (i + 1 < shots.length ? fr(shots[i + 1].t) : end) - a;
      return <Sequence key={i} from={a} durationInFrames={n}>{s.graf === "tubo" ? <Tubo /> : s.graf === "fila" ? <Fila /> : <Toma s={s} n={n} />}</Sequence>; })}
    {texts.map((c, i) => <Sequence key={"t" + i} from={fr(c.t)} durationInFrames={fr(c.fin) - fr(c.t)}><Texto c={c} /></Sequence>)}
    <div style={{ position: "absolute", top: 470, left: 70, right: 70, textAlign: "center", fontFamily: cinzel, fontWeight: 700, fontSize: 100, lineHeight: 1.16, color: C.hueso, textShadow: outline }}>
      {kicker.map(([w, t], i) => <span key={i} style={{ opacity: interpolate(f, [fr(t) - 1, fr(t) + 2], [0, 1], clampI), color: /dinero/.test(w) ? C.oro : C.hueso }}>{w} </span>)}
    </div>
    <div style={{ position: "absolute", top: 1330, width: "100%", textAlign: "center", fontFamily: sora, fontWeight: 600, fontSize: 44, color: C.hueso, textShadow: outline,
      opacity: interpolate(f, [fr(cta.t), fr(cta.t) + 6], [0, 1], clampI) }}>{cta.text}</div>
    {audio ? <Audio src={staticFile(audio)} /> : null}
  </AbsoluteFill>;
};
