// LF01 Ponzi: the 2D edit over the 3D clips. Reads plan.json (clips + cards) and lineas.json (voice lines) passed as props.
// Clips play back to back; on each voice line inside a clip the frame jumps between 100 % and 108 % (jump cut, dial 2).
// Cards are the text, the lesson rótulos (white, no gold) and the lesson graphics the 3D sets don't carry. Gold only on money.
import React from "react";
import { AbsoluteFill, Audio, OffthreadVideo, Sequence, spring, staticFile, useCurrentFrame, useVideoConfig, interpolate, Easing } from "remotion";
import { C, cinzel, sora } from "../marca/tokens";
import { Cierre, CIERRE_FRAMES } from "../marca/Cierre";

type Clip = { id: string; f0: number; seg: { frames: number } };
type Card = { f0: number; frames: number; kind: string; text: string };
type Line = { t0: number; dur: number };
export type LF01Props = { clips: Clip[]; cards: Card[]; lines: Line[]; frames: number; audio?: string };

const FPS = 24;
export const clampI = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
const isMoney = (t: string) => /\$/.test(t);

/** jump cut: scale toggles at every voice line start inside the clip, 3-frame ease */
export const ClipView: React.FC<{ c: Clip; lines: Line[] }> = ({ c, lines }) => {
  const f = useCurrentFrame();
  const starts = lines.map((l) => Math.round(l.t0 * FPS) - c.f0).filter((s) => s > 6 && s < c.seg.frames - 6);
  let k = 0, last = -99;
  for (const s of starts) if (f >= s) { k++; last = s; }
  const target = k % 2 ? 1.08 : 1, prev = k % 2 ? 1 : 1.08;
  const sc = k === 0 ? 1 : interpolate(f, [last, last + 3], [prev, target], { ...clampI, easing: Easing.out(Easing.cubic) });
  return (
    <AbsoluteFill style={{ transform: `scale(${sc})`, transformOrigin: "50% 45%" }}>
      <OffthreadVideo src={staticFile(`segs/${c.id}.mp4`)} muted />
    </AbsoluteFill>
  );
};

export const outline = "0 0 2px #000, 0 4px 18px rgba(0,0,0,.55), 3px 3px 0 #0B0B0C, -3px 3px 0 #0B0B0C, 3px -3px 0 #0B0B0C, -3px -3px 0 #0B0B0C";
const LESSON_SUB: Record<string, string> = {
  "LECCIÓN 1": "El dinero sale de crear valor", "LECCIÓN 2": "Más rentabilidad, más riesgo", "LECCIÓN 3": "¿Cabe?",
  "LECCIÓN 4": "Pásalo a un año", "LECCIÓN 5": "Que otros ganen no prueba nada", "LECCIÓN 6": "El lujo prueba que entra dinero, no que se gane",
  "LECCIÓN 7": "La cuenta de la servilleta", "LECCIÓN 8": "¿Y si todos sacan el mismo día?", TEST: "4 preguntas antes de meter dinero",
};

export const Panel: React.FC<{ children: React.ReactNode; dark?: boolean }> = ({ children, dark }) => {
  const f = useCurrentFrame();
  const a = interpolate(f, [0, 6], [0, 1], clampI);
  return <AbsoluteFill style={{ background: dark ? `rgba(11,11,12,${0.86 * a})` : `rgba(11,11,12,${0.55 * a})`, justifyContent: "center", alignItems: "center", opacity: a }}>{children}</AbsoluteFill>;
};

export const CardView: React.FC<{ c: Card }> = ({ c }) => {
  const f = useCurrentFrame(), { fps } = useVideoConfig();
  const pop = spring({ frame: f, fps, config: { damping: 12, stiffness: 180 } });
  const out = interpolate(f, [c.frames - 5, c.frames], [1, 0], clampI);
  const parts = c.text.split("|");
  switch (c.kind) {
    case "flash": return <AbsoluteFill style={{ background: "#fff", opacity: interpolate(f, [0, c.frames], [1, 0], clampI) }} />;
    case "black": return <AbsoluteFill style={{ background: C.negro }} />;
    case "place": {
      const n = Math.floor(interpolate(f, [0, 12], [0, c.text.length], clampI));
      return <AbsoluteFill style={{ opacity: out }}><div style={{ position: "absolute", left: 90, bottom: 110, padding: "14px 28px", background: "rgba(11,11,12,.72)", borderLeft: `6px solid ${C.hueso}`,
        fontFamily: sora, fontWeight: 600, fontSize: 44, letterSpacing: "0.22em", color: C.hueso }}>{c.text.slice(0, n)}</div></AbsoluteFill>;
    }
    case "big": return <AbsoluteFill style={{ justifyContent: "center", alignItems: "center", opacity: out }}>
      <div style={{ transform: `scale(${pop})`, fontFamily: cinzel, fontWeight: 700, fontSize: c.text.length > 16 ? 92 : 130, color: isMoney(c.text) ? C.oro : C.hueso, textShadow: outline, textAlign: "center", maxWidth: 1600 }}>{c.text}</div>
    </AbsoluteFill>;
    case "quote": return <AbsoluteFill style={{ opacity: out }}><div style={{ position: "absolute", left: 160, right: 160, bottom: 120, textAlign: "center", fontFamily: cinzel, fontWeight: 500, fontStyle: "italic",
      fontSize: 54, lineHeight: 1.25, color: C.hueso, textShadow: outline, opacity: interpolate(f, [0, 10], [0, 1], clampI) }}>{c.text}</div></AbsoluteFill>;
    case "lesson": { // white rótulo drops in with a bounce, then wipes up
      const y = interpolate(pop, [0, 1], [-1100, 0]), up = interpolate(f, [c.frames - 7, c.frames], [0, -1100], { ...clampI, easing: Easing.in(Easing.cubic) });
      return <AbsoluteFill style={{ background: C.hueso, transform: `translateY(${y + up}px)`, justifyContent: "center", alignItems: "center" }}>
        <div style={{ fontFamily: sora, fontWeight: 600, fontSize: 34, letterSpacing: "0.4em", color: C.gris, marginBottom: 18 }}>LECCIÓN DE DINERO</div>
        <div style={{ fontFamily: cinzel, fontWeight: 700, fontSize: 170, color: C.negro, lineHeight: 1 }}>{c.text}</div>
        <div style={{ marginTop: 34, fontFamily: sora, fontWeight: 400, fontSize: 50, color: C.grisOsc }}>{LESSON_SUB[c.text] ?? ""}</div>
      </AbsoluteFill>;
    }
    case "calc": { // 50 % / 45 días rolls to +2.500 % al año
      const v = Math.round(interpolate(f, [70, 70 + 8 * FPS], [50, 2500], { ...clampI, easing: Easing.inOut(Easing.cubic) }));
      return <Panel><div style={{ opacity: out, width: 1300, padding: "60px 80px", borderRadius: 28, background: "#1c1c20", border: `6px solid ${C.grisOsc}`, textAlign: "center" }}>
        <div style={{ fontFamily: sora, fontWeight: 600, fontSize: 70, color: C.gris }}>{parts[0]}</div>
        <div style={{ margin: "30px 0", height: 4, background: C.grisOsc }} />
        <div style={{ fontFamily: sora, fontWeight: 700, fontSize: 170, color: C.hueso, fontVariantNumeric: "tabular-nums" }}>+{v.toLocaleString("es-ES")} %</div>
        <div style={{ fontFamily: sora, fontWeight: 600, fontSize: 64, letterSpacing: "0.2em", color: C.hueso, opacity: interpolate(f, [70 + 8 * FPS, 70 + 8 * FPS + 8], [0, 1], clampI) }}>AL AÑO</div>
      </div></Panel>;
    }
    case "months": return <Panel><div style={{ display: "flex", gap: 80, alignItems: "flex-end", height: 640, opacity: out }}>
      {parts.map((p, i) => { const s = spring({ frame: f - i * Math.round(c.frames / 3.4), fps, config: { damping: 14 } }), h = [60, 160, 560][i] * s;
        const [m, v] = p.split(" · ");
        return <div key={i} style={{ textAlign: "center", width: 320 }}>
          <div style={{ fontFamily: sora, fontWeight: 700, fontSize: 54, color: C.oro, opacity: s }}>{v}</div>
          <div style={{ height: h, margin: "14px auto", width: 200, background: C.oro, border: "5px solid #0B0B0C", borderRadius: 10 }} />
          <div style={{ fontFamily: sora, fontWeight: 600, fontSize: 46, letterSpacing: "0.2em", color: C.hueso }}>{m}</div></div>; })}
    </div></Panel>;
    case "compare": return <Panel><div style={{ display: "flex", gap: 140, alignItems: "center", opacity: out }}>
      {parts.map((p, i) => <div key={i} style={{ transform: `scale(${spring({ frame: f - i * 18, fps, config: { damping: 12 } })})`, fontFamily: sora, fontWeight: 700, fontSize: i ? 110 : 120,
        color: isMoney(p) ? C.oro : C.hueso, textShadow: outline }}>{p}</div>)}
      <div style={{ position: "absolute", fontFamily: cinzel, fontWeight: 700, fontSize: 80, color: C.gris }}>vs</div>
    </div></Panel>;
    case "test": { // four boxes tick one by one
      const items = parts, step = c.frames / (items.length + 0.6);
      return <Panel dark><div style={{ opacity: out, width: 1400 }}>
        <div style={{ fontFamily: cinzel, fontWeight: 700, fontSize: 90, color: C.hueso, marginBottom: 40 }}>TEST ANTI-PONZI</div>
        {items.map((t, i) => { const on = f > (i + 0.4) * step, s = spring({ frame: f - (i + 0.4) * step, fps, config: { damping: 11 } });
          return <div key={i} style={{ display: "flex", alignItems: "center", gap: 36, margin: "26px 0", opacity: interpolate(f, [i * step, i * step + 8], [0.25, 1], clampI) }}>
            <div style={{ width: 84, height: 84, border: `6px solid ${C.hueso}`, borderRadius: 12, display: "flex", justifyContent: "center", alignItems: "center", fontFamily: sora, fontWeight: 700, fontSize: 70, color: C.hueso }}>
              {on ? <span style={{ transform: `scale(${s})` }}>✓</span> : null}</div>
            <div style={{ fontFamily: sora, fontWeight: 600, fontSize: 58, color: C.hueso }}>{i + 1}. {t}</div></div>; })}
      </div></Panel>;
    }
    case "lesson1": { // two tables: bread made and sold (value) vs one coin passed around (nothing new)
      const x = 260 * Math.sin((f / FPS) * Math.PI * 0.9);
      return <Panel dark><div style={{ display: "flex", gap: 90, opacity: out }}>
        {[["HORNEAR Y VENDER PAN", "VALOR NUEVO ✓", true], ["PASARSE LA MISMA MONEDA", "NADA NUEVO ✗", false]].map(([t, s, ok], i) =>
          <div key={i} style={{ width: 720, height: 560, borderRadius: 26, background: "#1c1c20", border: `6px solid ${ok ? C.hueso : C.grisOsc}`, position: "relative", textAlign: "center", paddingTop: 40 }}>
            <div style={{ fontFamily: sora, fontWeight: 700, fontSize: 46, color: C.hueso }}>{t as string}</div>
            {ok ? <div style={{ fontSize: 210, marginTop: 40 }}>🍞</div>
              : <div style={{ position: "absolute", top: 250, left: 330 + x, width: 110, height: 110, borderRadius: 60, background: C.oro, border: "6px solid #0B0B0C" }} />}
            <div style={{ position: "absolute", bottom: 40, width: "100%", fontFamily: sora, fontWeight: 700, fontSize: 56, color: ok ? C.hueso : C.gris }}>{s as string}</div>
          </div>)}
      </div></Panel>;
    }
    case "tube": { // gold from a new client runs down a tube to an old client; Ponzi keeps one coin
      const coins = Array.from({ length: 7 }, (_, i) => ((f / FPS) * 0.45 + i / 7) % 1);
      return <Panel dark><div style={{ position: "relative", width: 1600, height: 640, opacity: out }}>
        <div style={{ position: "absolute", left: 300, right: 300, top: 260, height: 120, borderRadius: 60, border: `6px solid ${C.hueso}`, background: "rgba(242,239,230,.08)" }} />
        {coins.map((p, i) => <div key={i} style={{ position: "absolute", left: 320 + p * 900, top: 280, width: 80, height: 80, borderRadius: 40, background: C.oro, border: "5px solid #0B0B0C" }} />)}
        <div style={{ position: "absolute", left: 0, top: 230, width: 280, textAlign: "center", fontFamily: sora, fontWeight: 700, fontSize: 44, color: C.hueso }}>CLIENTE<br />NUEVO</div>
        <div style={{ position: "absolute", right: 0, top: 230, width: 280, textAlign: "center", fontFamily: sora, fontWeight: 700, fontSize: 44, color: C.hueso }}>CLIENTE<br />VIEJO</div>
        <div style={{ position: "absolute", left: 700, top: 440, width: 200, textAlign: "center" }}>
          <div style={{ width: 80, height: 80, margin: "0 auto", borderRadius: 40, background: C.oro, border: "5px solid #0B0B0C" }} />
          <div style={{ fontFamily: sora, fontWeight: 700, fontSize: 40, color: C.hueso, marginTop: 10 }}>PONZI</div></div>
        <div style={{ position: "absolute", top: 40, width: "100%", textAlign: "center", fontFamily: cinzel, fontWeight: 700, fontSize: 70, color: C.hueso }}>NO INVIERTE: TRASPASA</div>
      </div></Panel>;
    }
    case "billboard": return <Panel><div style={{ transform: `scale(${0.6 + 0.4 * pop})`, opacity: out, width: 1300, height: 560, background: C.hueso, border: "12px solid #0B0B0C", borderRadius: 14, display: "flex", alignItems: "center", gap: 60, padding: 60 }}>
      <div style={{ width: 300, height: 300, borderRadius: 160, background: "#f2d3b3", border: "8px solid #0B0B0C", flexShrink: 0, display: "flex", justifyContent: "center", alignItems: "center", fontSize: 140 }}>😁</div>
      <div><div style={{ fontFamily: cinzel, fontWeight: 700, fontSize: 96, color: C.negro, lineHeight: 1.05 }}>¡MI VECINO GANÓ!</div>
        <div style={{ fontFamily: sora, fontWeight: 600, fontSize: 52, color: C.grisOsc, marginTop: 24 }}>…y eso no prueba nada.</div></div></div></Panel>;
    case "cardboard": { // the luxury is a theatre flat: it tips over backwards and shows its prop braces
      const tip = interpolate(f, [Math.round(c.frames * 0.45), Math.round(c.frames * 0.45) + 14], [0, 88], { ...clampI, easing: Easing.in(Easing.quad) });
      return <Panel dark><div style={{ perspective: 1400, opacity: out, textAlign: "center" }}>
        <div style={{ transform: `rotateX(${tip}deg)`, transformOrigin: "50% 100%", width: 1200, height: 520, background: C.hueso, border: "10px solid #0B0B0C", borderRadius: 10, display: "flex", justifyContent: "center", alignItems: "center", gap: 60, fontSize: 220 }}>
          <span>🏛️</span><span>🚗</span></div>
        <div style={{ marginTop: 50, fontFamily: sora, fontWeight: 700, fontSize: 58, color: C.hueso, opacity: interpolate(tip, [60, 88], [0, 1], clampI) }}>EL LUJO ES DECORADO</div>
      </div></Panel>;
    }
    case "kicker": {
      const words = c.text.split(" ");
      return <AbsoluteFill style={{ background: C.negro, justifyContent: "center", alignItems: "center", padding: 160 }}>
        <div style={{ fontFamily: cinzel, fontWeight: 700, fontSize: 92, lineHeight: 1.2, textAlign: "center", color: C.hueso }}>
          {words.map((w, i) => <span key={i} style={{ opacity: interpolate(f, [i * 3, i * 3 + 6], [0, 1], clampI), color: i >= words.length - 4 && i < words.length - 2 ? C.oro : C.hueso }}>{w} </span>)}
        </div></AbsoluteFill>;
    }
  }
  return null;
};

export const LF01Edit: React.FC<LF01Props> = ({ clips, cards, lines, frames, audio }) => (
  <AbsoluteFill style={{ background: C.negro }}>
    {clips.map((c) => <Sequence key={c.id} from={c.f0} durationInFrames={c.seg.frames}><ClipView c={c} lines={lines} /></Sequence>)}
    {cards.map((c, i) => <Sequence key={"c" + i} from={c.f0} durationInFrames={c.frames}><CardView c={c} /></Sequence>)}
    <Sequence from={frames}><Cierre idioma="es" /></Sequence>
    {audio ? <Audio src={staticFile(audio)} /> : null}
  </AbsoluteFill>
);
export const LF01_TAIL = CIERRE_FRAMES; // Cierre plays frame by frame at 24 fps (4.5 s)
