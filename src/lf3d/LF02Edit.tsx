// LF02 Lotería: the 2D edit over the 3D clips (same engine as LF01Edit). Rule from Gabi (09/12): something is always on
// screen and what the voice says is shown, so almost every line has a card: graphics, stamps, counters, captions.
// Gold only on money (£ $ € and coins). No hard black: the kicker sits on a dark panel over the 3D.
import React from "react";
import { AbsoluteFill, Audio, Img, Sequence, spring, staticFile, useCurrentFrame, useVideoConfig, interpolate, Easing } from "remotion";
import { C, cinzel, sora } from "../marca/tokens";
import { Cierre, CIERRE_FRAMES } from "../marca/Cierre";
import { CardView, ClipView, Panel, outline, clampI } from "./LF01Edit";

type Clip = { id: string; f0: number; seg: { frames: number } };
type Card = { f0: number; frames: number; kind: string; text: string };
type Line = { t0: number; dur: number };
export type LF02Props = { clips: Clip[]; cards: Card[]; lines: Line[]; frames: number; audio?: string;
  /** review only (tools/lf02-cards.mjs): show the clip's first-frame still instead of the 3D video */
  preview?: boolean };

const FPS = 24;
const RED = "#c0353a", INKC = "#0B0B0C";
const isMoney = (t: string) => /[£$€]/.test(t);
const S = (n: number) => `${n}px`;
const sp = (f: number, fps: number, d = 12) => spring({ frame: f, fps, config: { damping: d, stiffness: 180 } });
const txt = (size: number, color = C.hueso, w = 700, font = sora): React.CSSProperties => ({ fontFamily: font, fontWeight: w, fontSize: size, color, lineHeight: 1.1 });

/** a gold coin (money only) */
const Coin: React.FC<{ x: number; y: number; r?: number; label?: string }> = ({ x, y, r = 40, label = "£" }) => (
  <div style={{ position: "absolute", left: x - r, top: y - r, width: 2 * r, height: 2 * r, borderRadius: r, background: C.oro, border: `${Math.max(3, r / 8)}px solid ${INKC}`,
    display: "flex", justifyContent: "center", alignItems: "center", ...txt(r * 0.9, INKC) }}>{label}</div>
);
/** a little bean-head person icon (white, ink outline) */
const Bean: React.FC<{ x: number; y: number; s?: number; col?: string; rot?: number; op?: number }> = ({ x, y, s = 1, col = C.hueso, rot = 0, op = 1 }) => (
  <svg style={{ position: "absolute", left: x - 30 * s, top: y - 90 * s, overflow: "visible", opacity: op, transform: `rotate(${rot}deg)`, transformOrigin: "50% 100%" }} width={60 * s} height={110 * s} viewBox="0 0 60 110">
    <ellipse cx="30" cy="22" rx="20" ry="22" fill={col} stroke={INKC} strokeWidth="4" />
    <path d="M14 46 Q30 40 46 46 L44 82 Q30 88 16 82 Z" fill={col} stroke={INKC} strokeWidth="4" />
    <path d="M22 84 L20 106 M38 84 L40 106" stroke={INKC} strokeWidth="4" />
  </svg>
);
/** envelope with a label */
const Env: React.FC<{ x: number; y: number; label: string; s?: number; rot?: number; op?: number }> = ({ x, y, label, s = 1, rot = 0, op = 1 }) => (
  <div style={{ position: "absolute", left: x - 150 * s, top: y - 95 * s, width: 300 * s, height: 190 * s, opacity: op, transform: `rotate(${rot}deg) scale(${s > 0 ? 1 : 0})`,
    background: C.hueso, border: `${6 * s}px solid ${INKC}`, borderRadius: 10 * s, overflow: "hidden" }}>
    <svg width="100%" height="100%" viewBox="0 0 300 190" preserveAspectRatio="none" style={{ position: "absolute" }}><path d="M0 0 L150 105 L300 0" fill="none" stroke={INKC} strokeWidth="6" /></svg>
    <div style={{ position: "absolute", bottom: 14 * s, width: "100%", textAlign: "center", ...txt(30 * s, INKC) }}>{label}</div>
  </div>
);
/** caption: white, the *starred* words in gold */
const Caption: React.FC<{ text: string; frames: number }> = ({ text, frames }) => {
  const f = useCurrentFrame(), words = text.split(" ");
  const out = interpolate(f, [frames - 5, frames], [1, 0], clampI);
  return <AbsoluteFill style={{ justifyContent: "flex-end", alignItems: "center", paddingBottom: 120, opacity: out }}>
    <div style={{ maxWidth: 1500, textAlign: "center", ...txt(76, C.hueso, 700, cinzel), textShadow: outline }}>
      {words.map((w, i) => { const key = w.includes("*"), a = interpolate(f, [i * 2, i * 2 + 5], [0, 1], clampI);
        return <span key={i} style={{ opacity: a, display: "inline-block", transform: `translateY(${(1 - a) * 18}px)`, color: key ? C.oro : C.hueso, fontSize: key ? 86 : undefined, marginRight: 24 }}>{w.replace(/\*/g, "")}</span>; })}
    </div></AbsoluteFill>;
};
const REGLA_SUB: Record<string, string> = { "REGLA 1": "Aparca el dinero antes de tocarlo", "REGLA 2": "Lo que entra una vez no paga gastos de cada mes", "REGLA 3": "Rico es lo que se queda trabajando para ti" };

const Card2: React.FC<{ c: Card }> = ({ c }) => {
  const f = useCurrentFrame(), { fps } = useVideoConfig();
  const pop = sp(f, fps), out = interpolate(f, [c.frames - 5, c.frames], [1, 0], clampI), parts = c.text.split("|");
  switch (c.kind) {
    case "cap": return <Caption text={c.text} frames={c.frames} />;
    case "big": return <AbsoluteFill style={{ justifyContent: "flex-start", alignItems: "center", paddingTop: 110, opacity: out }}> {/* upper third: faces sit mid-frame */}
      <div style={{ transform: `scale(${pop})`, ...txt(c.text.length > 16 ? 96 : 140, isMoney(c.text) ? C.oro : C.hueso, 700, cinzel), textShadow: outline, textAlign: "center", maxWidth: 1600 }}>{c.text}</div></AbsoluteFill>;
    case "ticket": { // the winning ticket: six balls light up one by one, then the prize in gold; the card zooms out from the balls
      const nums = ["07", "12", "19", "23", "38", "41"], z = 0.62 * interpolate(f, [0, 22], [1.3, 1], { ...clampI, easing: Easing.out(Easing.exp) });
      // on the left third: Mickey (centre of the shot) stays visible from frame 0
      return <AbsoluteFill style={{ justifyContent: "center", alignItems: "flex-start", paddingLeft: 70, opacity: out }}>
        <div style={{ transformOrigin: "left center", transform: `scale(${z}) rotate(${-3 + 2 * Math.sin(f / 9)}deg)`, width: 1180, padding: "46px 50px", background: C.hueso, border: `10px solid ${INKC}`, borderRadius: 22, boxShadow: "0 30px 60px rgba(0,0,0,.45)" }}>
          <div style={{ ...txt(44, C.grisOsc, 700), letterSpacing: "0.3em", textAlign: "center" }}>LOTERÍA · BOLETO GANADOR</div>
          <div style={{ display: "flex", justifyContent: "center", gap: 26, margin: "34px 0" }}>
            {nums.map((n, i) => { const on = f > 4 + i * 4; return <div key={i} style={{ width: 130, height: 130, borderRadius: 70, border: `7px solid ${INKC}`, background: on ? C.hueso : "#d9d4c8",
              boxShadow: on ? `0 0 0 8px ${C.oroClaro}` : "none", display: "flex", justifyContent: "center", alignItems: "center", ...txt(64, INKC), transform: `scale(${on ? sp(f - 4 - i * 4, fps, 8) : 1})` }}>{n}</div>; })}
          </div>
          <div style={{ textAlign: "center", ...txt(150, C.oro, 700, cinzel), WebkitTextStroke: `4px ${INKC}`, transform: `scale(${sp(f - 30, fps, 9)})` }}>£9.700.000</div>
        </div></AbsoluteFill>;
    }
    case "cheque": { // giant gold cheque with press flashes
      const fl = [6, 15, 22, 31, 40].some((k) => f >= k && f < k + 2) ? 0.55 : 0;
      return <AbsoluteFill style={{ opacity: out }}>
        <div style={{ position: "absolute", right: 120, top: 150, transform: `scale(${pop}) rotate(4deg)`, width: 900, height: 400, background: C.oroClaro, border: `10px solid ${INKC}`, borderRadius: 18, padding: 40 }}>
          <div style={{ ...txt(40, INKC), letterSpacing: "0.25em" }}>PÁGUESE A: MICHAEL CARROLL</div>
          <div style={{ ...txt(130, INKC, 700, cinzel), marginTop: 40 }}>£9.736.131</div>
          <div style={{ position: "absolute", bottom: 30, right: 40, ...txt(34, INKC, 600) }}>NOVIEMBRE 2002</div>
        </div>
        <AbsoluteFill style={{ background: "#fff", opacity: fl }} /></AbsoluteFill>;
    }
    case "counter": { // gold prize counting down to zero, ticks speed up
      const k = interpolate(f, [6, c.frames - 10], [0, 1], { ...clampI, easing: Easing.in(Easing.quad) }), v = Math.round(9700000 * (1 - k));
      return <AbsoluteFill style={{ justifyContent: "flex-start", alignItems: "center", paddingTop: 110, opacity: out }}>
        <div style={{ transform: `scale(${pop})`, padding: "24px 60px", background: "rgba(11,11,12,.78)", borderRadius: 24, border: `5px solid ${C.grisOsc}` }}>
          <div style={{ ...txt(150, v > 0 ? C.oro : C.hueso, 700), fontVariantNumeric: "tabular-nums", textShadow: outline }}>£{v.toLocaleString("es-ES")}</div></div></AbsoluteFill>;
    }
    case "pct70": { // "70 %" with ten winners, seven of them tip over; text "crack" breaks the number in two
      const crack = c.text === "crack", gap = crack ? interpolate(f, [4, 14], [0, 140], { ...clampI, easing: Easing.out(Easing.cubic) }) : 0;
      return <Panel><div style={{ position: "relative", width: 1500, height: 760, opacity: out }}>
        <div style={{ position: "absolute", top: 20, width: "100%", textAlign: "center", ...txt(260, C.hueso, 700, cinzel), textShadow: outline }}>
          <span style={{ display: "inline-block", transform: `translate(${-gap}px, ${gap * 0.5}px) rotate(${-gap / 14}deg)` }}>70</span>
          <span style={{ display: "inline-block", transform: `translate(${gap}px, ${gap * 0.6}px) rotate(${gap / 12}deg)`, marginLeft: 30 }}>%</span></div>
        {crack ? <div style={{ position: "absolute", top: 380, width: "100%", textAlign: "center", ...txt(110, RED, 700, cinzel), textShadow: outline, transform: `scale(${sp(f - 10, fps, 8)}) rotate(-6deg)` }}>FALSO</div>
          : Array.from({ length: 10 }, (_, i) => { const fall = i < 7 ? interpolate(f, [20 + i * 4, 30 + i * 4], [0, 85], { ...clampI, easing: Easing.in(Easing.quad) }) : 0;
            return <Bean key={i} x={210 + i * 120} y={700} s={1.1} rot={fall} col={i < 7 ? C.gris : C.hueso} />; })}
      </div></Panel>;
    }
    case "stamp": { // red stamp slams in, slight overshoot and shake
      const s = interpolate(f, [0, 5], [2.4, 1], { ...clampI, easing: Easing.in(Easing.cubic) }), sh = f > 4 && f < 10 ? 6 * Math.sin(f * 3) : 0;
      return <AbsoluteFill style={{ justifyContent: "center", alignItems: "center", opacity: out }}>
        <div style={{ transform: `translate(${sh}px, ${sh}px) scale(${s}) rotate(-8deg)`, padding: "18px 50px", border: `12px solid ${RED}`, borderRadius: 16, ...txt(130, RED, 700, cinzel), background: "rgba(242,239,230,.85)" }}>{c.text}</div></AbsoluteFill>;
    }
    case "icons3": { // three envelopes drop in a row: the windfalls of everyday life
      return <Panel><div style={{ position: "relative", width: 1500, height: 500, opacity: out }}>
        {parts.map((p, i) => { const s = sp(f - i * 10, fps, 10); return <Env key={i} x={250 + i * 500} y={250 + (1 - s) * -300} label={p} s={1.25} rot={(i - 1) * 4} op={s} />; })}
      </div></Panel>;
    }
    case "gifts": { // coins fly from Mickey to three relatives, a million each
      return <Panel><div style={{ position: "relative", width: 1600, height: 700, opacity: out }}>
        {parts.map((p, i) => { const s = sp(f - 8 - i * 12, fps, 10), x = 300 + i * 500;
          return <React.Fragment key={i}><Bean x={x} y={600} s={2.2} op={s} />
            <div style={{ position: "absolute", left: x - 180, top: 620, width: 360, textAlign: "center", ...txt(48), opacity: s }}>{p}</div>
            <Coin x={x} y={interpolate(s, [0, 1], [-80, 250])} r={70} label="1M" /></React.Fragment>; })}
      </div></Panel>;
    }
    case "pops": { // words pop one after another around the frame
      const pos = [[420, 330], [1460, 300], [480, 760], [1420, 780]];
      return <AbsoluteFill style={{ opacity: out }}>{parts.map((p, i) => { const s = sp(f - i * Math.round(c.frames / parts.length / 1.3), fps, 9);
        return <div key={i} style={{ position: "absolute", left: pos[i % 4][0] - 300, top: pos[i % 4][1] - 70, width: 600, textAlign: "center", transform: `scale(${s}) rotate(${(i % 2 ? 5 : -5)}deg)`, ...txt(120, C.hueso, 700, cinzel), textShadow: outline }}>{p}</div>; })}</AbsoluteFill>;
    }
    case "friends": { // "AMIGOS NUEVOS" counter climbing
      const v = Math.round(interpolate(f, [4, c.frames - 8], [5, 50], clampI));
      return <AbsoluteFill style={{ opacity: out }}><div style={{ position: "absolute", right: 90, top: 90, padding: "20px 40px", background: "rgba(11,11,12,.75)", borderRadius: 20, transform: `scale(${pop})` }}>
        <div style={{ ...txt(38, C.gris, 600), letterSpacing: "0.2em" }}>AMIGOS NUEVOS</div><div style={{ ...txt(130), fontVariantNumeric: "tabular-nums" }}>{v}</div></div></AbsoluteFill>;
    }
    case "hucha": { // glass piggy bank "£3,9 M" drips one coin a month; text "rota": a hammer smashes it, PENALIZACIÓN
      const broken = c.text.startsWith("rota"), hit = broken ? interpolate(f, [8, 14], [-60, 10], clampI) : -60, smash = broken && f > 14;
      const drip = ((f / FPS) * 0.7) % 1;
      return <Panel><div style={{ position: "relative", width: 1200, height: 760, opacity: out }}>
        <div style={{ position: "absolute", left: 300, top: 120, width: 600, height: 420, borderRadius: "50%", border: `10px solid ${C.hueso}`, background: "rgba(200,230,255,.16)",
          clipPath: smash ? "polygon(0 0,45% 0,52% 40%,40% 100%,0 100%)" : "none", transform: smash ? "translateX(-40px) rotate(-6deg)" : "none" }} />
        {smash ? <div style={{ position: "absolute", left: 300, top: 120, width: 600, height: 420, borderRadius: "50%", border: `10px solid ${C.hueso}`, clipPath: "polygon(45% 0,100% 0,100% 100%,40% 100%,52% 40%)", transform: "translateX(40px) rotate(7deg)" }} /> : null}
        {Array.from({ length: 14 }, (_, i) => <Coin key={i} x={430 + (i % 7) * 58 + (smash ? (i - 7) * 18 : 0)} y={450 - Math.floor(i / 7) * 60 + (smash ? (f - 14) * (3 + (i % 4)) : 0)} r={34} />)}
        <div style={{ position: "absolute", top: 20, width: "100%", textAlign: "center", ...txt(90, C.oro, 700, cinzel), textShadow: outline }}>£3,9 M</div>
        {!broken ? <><div style={{ position: "absolute", left: 590, top: 540, width: 20, height: 120, background: C.hueso }} /><Coin x={600} y={560 + drip * 160} r={30} />
          <div style={{ position: "absolute", left: 660, top: 640, ...txt(42, C.hueso, 600) }}>1 al mes</div></> : null}
        {broken ? <div style={{ position: "absolute", left: 560, top: 0, width: 60, height: 260, background: "#7a5a3a", border: `5px solid ${INKC}`, transform: `rotate(${hit}deg)`, transformOrigin: "50% 0%" }}>
          <div style={{ position: "absolute", left: -60, bottom: -20, width: 180, height: 80, background: "#6c7380", border: `5px solid ${INKC}`, borderRadius: 8 }} /></div> : null}
        {smash ? <div style={{ position: "absolute", top: 600, width: "100%", textAlign: "center", transform: `scale(${sp(f - 16, fps, 8)}) rotate(-5deg)`, ...txt(84, RED, 700, cinzel), textShadow: outline }}>PENALIZACIÓN</div> : null}
      </div></Panel>;
    }
    case "news": { // newspaper headline "70 %" (text "stamp": SIN FUENTE lands on it)
      const st = c.text === "stamp";
      return <Panel><div style={{ position: "relative", transform: `scale(${pop}) rotate(${interpolate(pop, [0, 1], [-30, -3])}deg)`, width: 1000, height: 640, background: "#ece6d6", border: `8px solid ${INKC}`, padding: 40, opacity: out }}>
        <div style={{ ...txt(44, C.grisOsc, 700, cinzel), borderBottom: `4px solid ${INKC}`, paddingBottom: 10 }}>THE DAILY NEWS</div>
        <div style={{ ...txt(150, INKC, 700, cinzel), marginTop: 30 }}>70 %</div>
        <div style={{ ...txt(50, INKC, 600) }}>de los ganadores de la lotería se arruina</div>
        {[0, 1, 2].map((i) => <div key={i} style={{ height: 14, background: "#c9c2b0", marginTop: 22, width: `${90 - i * 15}%` }} />)}
        {st ? <div style={{ position: "absolute", left: 200, top: 220, padding: "14px 40px", border: `12px solid ${RED}`, borderRadius: 14, ...txt(110, RED, 700, cinzel), background: "rgba(236,230,214,.8)",
          transform: `scale(${interpolate(f, [6, 11], [2.4, 1], clampI)}) rotate(-12deg)`, opacity: f > 6 ? 1 : 0 }}>SIN FUENTE</div> : null}
      </div></Panel>;
    }
    case "florida": { // Florida silhouette with 35.000 dots appearing
      const n = Math.round(interpolate(f, [6, c.frames - 12], [0, 220], clampI)), v = Math.round(interpolate(f, [6, c.frames - 12], [0, 35000], clampI));
      return <Panel><div style={{ position: "relative", width: 1400, height: 760, opacity: out }}>
        <svg width="900" height="700" viewBox="0 0 900 700" style={{ position: "absolute", left: 40, top: 30 }}>
          <path d="M60 80 L560 70 L600 130 L640 120 L700 260 L760 420 L780 560 L740 650 L680 640 L620 520 L560 420 L520 330 L470 250 L420 200 L330 150 L200 160 L80 150 Z" fill="#3f6a4a" stroke={C.hueso} strokeWidth="8" />
          {Array.from({ length: n }, (_, i) => { const a = Math.sin(i * 12.9898) * 43758.5, b = Math.sin(i * 78.233) * 12345.6, u = a - Math.floor(a), w = b - Math.floor(b);
            const x = 120 + u * 520 + (w > 0.6 ? w * 150 : 0), y = 110 + w * (w > 0.6 ? 480 : 90); return <circle key={i} cx={x} cy={y} r="7" fill={C.hueso} />; })}
        </svg>
        <div style={{ position: "absolute", right: 0, top: 200, textAlign: "right" }}><div style={{ ...txt(64, C.gris, 600), letterSpacing: "0.2em" }}>FLORIDA</div>
          <div style={{ ...txt(170), fontVariantNumeric: "tabular-nums" }}>{v.toLocaleString("es-ES")}</div><div style={{ ...txt(56, C.hueso, 600) }}>ganadores</div></div>
      </div></Panel>;
    }
    case "chart": { // bankruptcies over 5 years: big winners start at half and meet the small winners
      const k = interpolate(f, [8, c.frames - 20], [0, 1], { ...clampI, easing: Easing.inOut(Easing.cubic) }), W = 1300, H = 560;
      const big = (x: number) => H - 60 - (x < 0.35 ? 90 * x / 0.35 : 90 + 270 * (x - 0.35) / 0.65), small = (x: number) => H - 60 - 360 * Math.min(1, x / 0.9);
      const path = (g: (x: number) => number) => Array.from({ length: 41 }, (_, i) => i / 40).filter((x) => x <= k).map((x, i) => `${i ? "L" : "M"}${80 + x * (W - 160)} ${g(x)}`).join(" ");
      return <Panel><div style={{ position: "relative", width: W, height: H + 160, opacity: out }}>
        <div style={{ ...txt(60, C.hueso, 700, cinzel), textAlign: "center" }}>QUIEBRAS EN 5 AÑOS</div>
        <svg width={W} height={H} style={{ marginTop: 20 }}>
          <path d={`M80 20 L80 ${H - 60} L${W - 60} ${H - 60}`} stroke={C.gris} strokeWidth="6" fill="none" />
          <path d={path(small)} stroke={C.gris} strokeWidth="12" fill="none" strokeLinecap="round" />
          <path d={path(big)} stroke={C.oro} strokeWidth="14" fill="none" strokeLinecap="round" />
          {[1, 2, 3, 4, 5].map((y) => <text key={y} x={80 + (y / 5) * (W - 160)} y={H - 10} fill={C.gris} fontFamily={sora} fontSize="34" textAnchor="middle">año {y}</text>)}
        </svg>
        <div style={{ position: "absolute", left: 120, bottom: 0, ...txt(40, C.gris, 600) }}>— ganaron poco</div>
        <div style={{ position: "absolute", right: 60, bottom: 0, ...txt(40, C.oro, 600) }}>— ganaron 50.000–150.000 $</div>
      </div></Panel>;
    }
    case "split": { // Florida pile collapses, Sweden pile holds
      return <Panel><div style={{ display: "flex", gap: 120, opacity: out }}>
        {[["FLORIDA", true], ["SUECIA", false]].map(([t, fall], j) => <div key={j} style={{ position: "relative", width: 620, height: 640, background: "#1c1c20", borderRadius: 24, border: `6px solid ${C.grisOsc}` }}>
          <div style={{ textAlign: "center", marginTop: 30, ...txt(64, C.hueso, 700, cinzel) }}>{t as string}</div>
          {Array.from({ length: 10 }, (_, i) => { const dy = fall ? interpolate(f, [24 + i * 3, 40 + i * 3], [0, 300 + i * 20], { ...clampI, easing: Easing.in(Easing.quad) }) : 0;
            return <Coin key={i} x={310 + (i % 2 ? 14 : -14)} y={560 - i * 40 + dy} r={70} />; })}
          <div style={{ position: "absolute", bottom: 20, width: "100%", textAlign: "center", ...txt(48, fall ? C.gris : C.hueso, 600) }}>{fall ? "se va" : "se queda"}</div>
        </div>)}
      </div></Panel>;
    }
    case "head": { // the mental-accounting head: boxes SUELDO (locked) / AHORRO / CAPRICHOS (no lid); text picks the beat
      const beat = c.text, lockX = 380, openX = 1020;
      const drop = (x: number, k: number, el: React.ReactNode) => <div style={{ position: "absolute", left: x - 70, top: interpolate(k, [0, 1], [-80, 430]), width: 140 }}>{el}</div>;
      return <Panel><div style={{ position: "relative", width: 1400, height: 820, opacity: out }}>
        <svg width="1400" height="820" style={{ position: "absolute" }}><path d="M700 40 C1080 40 1240 300 1180 520 C1150 640 1080 700 1000 720 L1000 800 L420 800 L420 720 C300 690 220 600 220 430 C220 200 400 40 700 40 Z"
          fill="rgba(242,239,230,.08)" stroke={C.hueso} strokeWidth="8" strokeDasharray={beat === "boxes" ? `${interpolate(f, [0, 18], [0, 3000], clampI)} 3000` : undefined} /></svg>
        {[["SUELDO", lockX, true], ["AHORRO", 700, true], ["CAPRICHOS", openX, false]].map(([t, x, lid], i) => { const s = beat === "boxes" ? sp(f - 14 - i * 6, fps, 10) : 1;
          return <div key={i} style={{ position: "absolute", left: (x as number) - 130, top: 470, width: 260, height: 200, transform: `scale(${s})`, background: "#8a6a48", border: `7px solid ${INKC}`, borderRadius: 8 }}>
            {lid ? <div style={{ position: "absolute", top: -26, left: -10, width: 266, height: 30, background: "#6a4a2c", border: `6px solid ${INKC}` }} /> : null}
            {lid && i === 0 ? <div style={{ position: "absolute", top: 40, left: 95, width: 70, height: 60, background: C.gris, border: `6px solid ${INKC}`, borderRadius: 8 }} /> : null}
            <div style={{ position: "absolute", bottom: 14, width: "100%", textAlign: "center", ...txt(34, C.hueso) }}>{t as string}</div></div>; })}
        {beat === "sweat" ? drop(lockX, interpolate(f, [6, 24], [0, 1], { ...clampI, easing: Easing.in(Easing.quad) }), <><Coin x={70} y={70} r={60} /><div style={{ position: "absolute", left: 110, top: -10, width: 24, height: 34, borderRadius: "50% 50% 50% 50% / 60% 60% 40% 40%", background: "#8ec5ef", border: `4px solid ${INKC}` }} /></>) : null}
        {beat === "gift" || beat === "convert" ? (() => { const k = interpolate(f, [6, 24], [0, 1], { ...clampI, easing: Easing.in(Easing.quad) }), x = beat === "convert" ? interpolate(f, [26, 46], [openX, lockX], clampI) : openX;
          return drop(x, beat === "convert" ? Math.min(k, 0.5) + (f > 46 ? 0.5 : 0) : k, <div style={{ position: "absolute", width: 170, height: 90, background: C.oro, border: `6px solid ${INKC}`, borderRadius: 8, ...txt(44, INKC), display: "flex", justifyContent: "center", alignItems: "center" }}>
            £{beat === "gift" || f < 34 ? <div style={{ position: "absolute", top: -26, left: 60, width: 50, height: 30, borderRadius: 20, border: `8px solid ${RED}` }} /> : null}</div>); })() : null}
        {beat === "env" ? ["PAGA EXTRA", "HACIENDA", "HERENCIA"].map((t, i) => { const k = interpolate(f, [4 + i * 10, 20 + i * 10], [0, 1], { ...clampI, easing: Easing.in(Easing.quad) });
          return <Env key={i} x={openX + (i - 1) * 40} y={interpolate(k, [0, 1], [-100, 520])} label={t} s={0.6} rot={(i - 1) * 10} />; }) : null}
        {beat === "gone" ? ["MÓVIL NUEVO", "UN VIAJE", "CENAS"].map((t, i) => { const k = interpolate(f, [4 + i * 6, 30 + i * 6], [0, 1], { ...clampI, easing: Easing.out(Easing.cubic) });
          return <div key={i} style={{ position: "absolute", left: openX - 120 + (i - 1) * 380 * k, top: 460 - 420 * k, padding: "12px 26px", background: C.hueso, border: `6px solid ${INKC}`, borderRadius: 40, ...txt(40, INKC), opacity: 1 - k * 0.2, transform: `rotate(${(i - 1) * 12 * k}deg)` }}>{t}</div>; }) : null}
      </div></Panel>;
    }
    case "chips": { // casino chips shoved all-in
      const k = interpolate(f, [10, 26], [0, 1], { ...clampI, easing: Easing.inOut(Easing.cubic) });
      return <Panel><div style={{ position: "relative", width: 1500, height: 640, opacity: out }}>
        <div style={{ position: "absolute", left: 100, right: 100, top: 200, bottom: 40, background: "#2f5a3a", borderRadius: 300, border: `12px solid #6a4a2c` }} />
        {Array.from({ length: 18 }, (_, i) => <div key={i} style={{ position: "absolute", left: interpolate(k, [0, 1], [240 + (i % 3) * 120, 640 + (i % 3) * 60]), top: 420 - Math.floor(i / 3) * 30,
          width: 110, height: 40, borderRadius: "50%", background: C.oro, border: `5px solid ${INKC}` }} />)}
        <div style={{ position: "absolute", top: 40, width: "100%", textAlign: "center", ...txt(66, C.hueso, 700, cinzel), textShadow: outline }}>«EL DINERO DE LA CASA»</div>
      </div></Panel>;
    }
    case "regla": { // white rótulo drops in with a bounce, then wipes up (like LF01 "lesson")
      const y = interpolate(pop, [0, 1], [-1100, 0]), up = interpolate(f, [c.frames - 7, c.frames], [0, -1100], { ...clampI, easing: Easing.in(Easing.cubic) });
      return <AbsoluteFill style={{ background: C.hueso, transform: `translateY(${y + up}px)`, justifyContent: "center", alignItems: "center" }}>
        <div style={{ ...txt(34, C.gris, 600), letterSpacing: "0.4em", marginBottom: 18 }}>LECCIÓN DE DINERO</div>
        <div style={{ ...txt(170, C.negro, 700, cinzel), lineHeight: 1 }}>{c.text}</div>
        <div style={{ marginTop: 34, ...txt(50, C.grisOsc, 400) }}>{REGLA_SUB[c.text] ?? ""}</div></AbsoluteFill>;
    }
    case "safe": { // money goes into a safe, the clock spins weeks/months
      const spin = (f / FPS) * 360 * 1.5, lbl = ["SEMANAS", "MESES"][Math.floor(f / (FPS * 2.5)) % 2];
      return <Panel><div style={{ position: "relative", width: 1200, height: 700, opacity: out }}>
        <div style={{ position: "absolute", left: 120, top: 120, width: 520, height: 520, background: "#5a5f66", border: `10px solid ${INKC}`, borderRadius: 20 }}>
          <div style={{ position: "absolute", left: 160, top: 160, width: 200, height: 200, borderRadius: 100, border: `10px solid ${INKC}`, background: "#8a8f96" }} />
          <div style={{ position: "absolute", left: 250, top: 180, width: 20, height: 160, background: INKC, transform: `rotate(${spin / 3}deg)` }} /></div>
        <Coin x={380} y={interpolate(f, [0, 16], [-60, 380], { ...clampI, easing: Easing.in(Easing.quad) })} r={60} />
        <div style={{ position: "absolute", left: 760, top: 200, width: 300, height: 300, borderRadius: 150, border: `10px solid ${C.hueso}` }}>
          <div style={{ position: "absolute", left: 140, top: 30, width: 12, height: 120, background: C.hueso, transformOrigin: "50% 100%", transform: `rotate(${spin}deg)` }} /></div>
        <div style={{ position: "absolute", left: 760, top: 540, width: 300, textAlign: "center", ...txt(54) }}>{lbl}</div>
      </div></Panel>;
    }
    case "balance": { // ONE-OFF bundle vs a belt of monthly bills: the belt wins
      const tilt = interpolate(f, [20, 50], [0, 14], { ...clampI, easing: Easing.inOut(Easing.cubic) }), belt = (f * 9) % 160;
      return <Panel><div style={{ position: "relative", width: 1400, height: 760, opacity: out }}>
        <div style={{ position: "absolute", left: 690, top: 180, width: 20, height: 480, background: C.hueso }} />
        <div style={{ position: "absolute", left: 200, top: 160, width: 1000, height: 16, background: C.hueso, transform: `rotate(${-tilt}deg)` }}>
          <div style={{ position: "absolute", left: -20, top: 40, width: 300, textAlign: "center" }}><div style={{ width: 220, height: 120, margin: "0 auto", background: C.oro, border: `6px solid ${INKC}`, borderRadius: 10, ...txt(56, INKC), display: "flex", justifyContent: "center", alignItems: "center" }}>£££</div>
            <div style={{ ...txt(48), marginTop: 12 }}>UNA VEZ</div></div>
          <div style={{ position: "absolute", right: -20, top: 40, width: 300, height: 340, overflow: "hidden", textAlign: "center" }}>
            {Array.from({ length: 4 }, (_, i) => <div key={i} style={{ position: "absolute", left: 60, top: ((i * 80 + belt) % 320) - 60, width: 180, height: 60, background: C.hueso, border: `5px solid ${INKC}`, ...txt(30, INKC), display: "flex", justifyContent: "center", alignItems: "center" }}>FACTURA</div>)}</div>
          <div style={{ position: "absolute", right: -20, top: 390, width: 300, textAlign: "center", ...txt(48) }}>CADA MES</div>
        </div></div></Panel>;
    }
    case "bills": { // price tags fall on the mansion every month
      return <AbsoluteFill style={{ opacity: out }}>{parts.map((p, i) => { const k = ((f / FPS) * 0.8 + i * 0.33) % 1;
        return <div key={i} style={{ position: "absolute", left: 360 + i * 480, top: -120 + k * 480, opacity: interpolate(k, [0, 0.1, 0.85, 1], [0, 1, 1, 0]), padding: "14px 30px", background: C.hueso, border: `6px solid ${INKC}`, borderRadius: 10, transform: `rotate(${(i - 1) * 9}deg)`, ...txt(46, INKC) }}>
          {p} · <span style={{ color: C.oro, WebkitTextStroke: `1px ${INKC}` }}>£/mes</span></div>; })}</AbsoluteFill>;
    }
    case "machines": { // left: coins go in and straight out; right: gears turn coins into more coins
      const turn = (f / FPS) * 120, k = ((f / FPS) * 0.6) % 1;
      return <Panel><div style={{ display: "flex", gap: 100, opacity: out }}>
        {[false, true].map((gears, j) => <div key={j} style={{ position: "relative", width: 620, height: 620, background: "#1c1c20", border: `6px solid ${gears ? C.hueso : C.grisOsc}`, borderRadius: 24 }}>
          <div style={{ textAlign: "center", marginTop: 26, ...txt(52, gears ? C.hueso : C.gris, 700, cinzel) }}>{gears ? "SE QUEDA Y CRECE" : "ENTRA Y SALE"}</div>
          {gears ? [[230, 280, 1], [380, 360, -1]].map(([x, y, d], i) => <svg key={i} width="180" height="180" viewBox="-90 -90 180 180" style={{ position: "absolute", left: x - 90, top: y - 90, transform: `rotate(${d * turn}deg)` }}>
            {Array.from({ length: 8 }, (_, t) => <rect key={t} x="-14" y="-88" width="28" height="30" fill={C.hueso} transform={`rotate(${t * 45})`} />)}<circle r="62" fill={C.hueso} /><circle r="20" fill="#1c1c20" /></svg>) : null}
          <Coin x={gears ? 230 : 310} y={130 + k * 200} r={34} />
          {gears ? [0, 1].map((i) => <Coin key={i} x={330 + i * 80} y={470 + (k > 0.5 ? (k - 0.5) * 160 : -999)} r={34} />) : <Coin x={310} y={330 + k * 260} r={34} />}
        </div>)}
      </div></Panel>;
    }
    case "kicker": { // final line on a dark panel over the 3D (no hard black)
      const words = c.text.split(" ");
      return <Panel dark><div style={{ padding: 160, textAlign: "center", ...txt(92, C.hueso, 700, cinzel), lineHeight: 1.2 }}>
        {words.map((w, i) => <span key={i} style={{ opacity: interpolate(f, [i * 3, i * 3 + 6], [0, 1], clampI), color: /dinero/.test(w) ? C.oro : C.hueso }}>{w} </span>)}</div></Panel>;
    }
    default: return <CardView c={c} />; // place, flash, compare from LF01
  }
};

/** 2D camera over a calm 3D clip (/edicion-dinamica): slow push-in or pull-out alternating per clip, and a spring
 *  punch-in (+14 %) while a "big"/"stamp" card is up. Lets the 3D camera stay nearly still (cheaper, no flicker). */
const PUNCH = new Set(["big", "stamp", "counter", "regla"]);
const Cam2D: React.FC<{ i: number; frames: number; hits: [number, number][]; children: React.ReactNode }> = ({ i, frames, hits, children }) => {
  const f = useCurrentFrame(), { fps } = useVideoConfig();
  const k = interpolate(f, [0, frames], [0, 1], { ...clampI, easing: Easing.inOut(Easing.cubic) });
  const kb = i % 2 ? 1.1 - 0.08 * k : 1.02 + 0.08 * k;
  const punch = hits.reduce((a, [h0, h1]) => Math.max(a, sp(f - h0, fps, 14) * interpolate(f, [h1 - 6, h1], [1, 0], clampI)), 0);
  const ox = 50 + (i % 3 - 1) * 8; // anchor off-centre, rotates left / centre / right
  return <AbsoluteFill style={{ overflow: "hidden" }}><AbsoluteFill style={{ transformOrigin: `${ox}% 45%`, transform: `scale(${kb * (1 + 0.14 * punch)})` }}>{children}</AbsoluteFill></AbsoluteFill>;
};

export const LF02Edit: React.FC<LF02Props> = ({ clips, cards, lines, frames, audio, preview }) => (
  <AbsoluteFill style={{ background: C.negro }}>
    {clips.map((c, i) => { const hits = cards.filter((k) => PUNCH.has(k.kind) && k.f0 >= c.f0 && k.f0 < c.f0 + c.seg.frames).map((k) => [k.f0 - c.f0, k.f0 - c.f0 + k.frames] as [number, number]);
      return <Sequence key={c.id} from={c.f0} durationInFrames={c.seg.frames}><Cam2D i={i} frames={c.seg.frames} hits={hits}>
        {preview ? <Img src={staticFile(`${c.id}_a.jpg`)} style={{ width: "100%", height: "100%" }} /> : <ClipView c={c} lines={lines} />}</Cam2D></Sequence>; })}
    {cards.map((c, i) => <Sequence key={"c" + i} from={c.f0} durationInFrames={c.frames}><Card2 c={c} /></Sequence>)}
    <Sequence from={frames}><Cierre idioma="es" /></Sequence>
    {audio ? <Audio src={staticFile(audio)} /> : null}
  </AbsoluteFill>
);
export const LF02_TAIL = CIERRE_FRAMES;
