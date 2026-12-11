// LF03 Impuestos de los ricos: the 2D edit over the 3D clips (same engine as LF02Edit: Cam2D over each clip, cards on top).
// Rules (REGLAS_LARGOS_3D.md): something always on screen, what the voice says is shown, captions only on key lines,
// gold ONLY on money (anything with € $ or "M€"), no hard black (the kicker sits on a dark panel over the 3D).
import React from "react";
import { AbsoluteFill, Audio, Img, Sequence, spring, staticFile, useCurrentFrame, useVideoConfig, interpolate, Easing } from "remotion";
import { C, cinzel, sora } from "../marca/tokens";
import { Cierre, CIERRE_FRAMES } from "../marca/Cierre";
import { CardView, ClipView, Panel, outline, clampI } from "./LF01Edit";

type Clip = { id: string; f0: number; seg: { frames: number } };
type Card = { f0: number; frames: number; kind: string; text: string };
type Line = { t0: number; dur: number };
export type LF03Props = { clips: Clip[]; cards: Card[]; lines: Line[]; frames: number; audio?: string; preview?: boolean };

const FPS = 24;
const RED = "#c0353a", INKC = "#0B0B0C";
const isMoney = (t: string) => /[£$€]/.test(t);
const sp = (f: number, fps: number, d = 12) => spring({ frame: f, fps, config: { damping: d, stiffness: 180 } });
const txt = (size: number, color = C.hueso, w = 700, font = sora): React.CSSProperties => ({ fontFamily: font, fontWeight: w, fontSize: size, color, lineHeight: 1.1 });
const money = (t: string) => (isMoney(t) ? C.oro : C.hueso);
const ease = (f: number, a: number, b: number, e = Easing.out(Easing.cubic)) => interpolate(f, [a, b], [0, 1], { ...clampI, easing: e });

const Caption: React.FC<{ text: string; frames: number }> = ({ text, frames }) => {
  const f = useCurrentFrame(), words = text.split(" ");
  const out = interpolate(f, [frames - 5, frames], [1, 0], clampI);
  return <AbsoluteFill style={{ justifyContent: "flex-end", alignItems: "center", paddingBottom: 120, opacity: out, background: "linear-gradient(to top, rgba(11,11,12,.75) 0%, rgba(11,11,12,.45) 22%, rgba(11,11,12,0) 38%)" }}>
    <div style={{ maxWidth: 1500, textAlign: "center", ...txt(76, C.hueso, 700, cinzel), textShadow: outline }}>
      {words.map((w, i) => { const key = w.includes("*"), a = interpolate(f, [i * 2, i * 2 + 5], [0, 1], clampI);
        return <span key={i} style={{ opacity: a, display: "inline-block", transform: `translateY(${(1 - a) * 18}px)`, color: key ? C.oro : C.hueso, fontSize: key ? 86 : undefined, marginRight: 24 }}>{w.replace(/\*/g, "")}</span>; })}
    </div></AbsoluteFill>;
};
const Box: React.FC<{ children: React.ReactNode; w?: number; col?: string; style?: React.CSSProperties }> = ({ children, w = 520, col = C.hueso, style }) => (
  <div style={{ width: w, padding: "30px 26px", background: "#141416", border: `6px solid ${col}`, borderRadius: 22, textAlign: "center", ...txt(56, col, 700, cinzel), ...style }}>{children}</div>
);
const REGLA_SUB: Record<string, string> = { "REGLA 1": "Ten cosas que crezcan solas", "REGLA 2": "No vendas por vender", "REGLA 3": "Deuda solo para lo que sube" };

const Card3: React.FC<{ c: Card }> = ({ c }) => {
  const f = useCurrentFrame(), { fps } = useVideoConfig();
  const pop = sp(f, fps), out = interpolate(f, [c.frames - 5, c.frames], [1, 0], clampI), parts = c.text.split("|");
  switch (c.kind) {
    case "cap": return <Caption text={c.text} frames={c.frames} />;
    case "big": return <AbsoluteFill style={{ justifyContent: "flex-start", alignItems: "center", paddingTop: 110, opacity: out }}>
      <div style={{ transform: `scale(${pop})`, ...txt(c.text.length > 16 ? 96 : 140, money(c.text), 700, cinzel), textShadow: outline, textAlign: "center", maxWidth: 1600, padding: "14px 50px", background: "rgba(11,11,12,.72)", borderRadius: 20 }}>{c.text}</div></AbsoluteFill>;
    case "stamp": {
      const s = interpolate(f, [0, 5], [2.4, 1], { ...clampI, easing: Easing.in(Easing.cubic) }), sh = f > 4 && f < 10 ? 6 * Math.sin(f * 3) : 0;
      return <AbsoluteFill style={{ justifyContent: "center", alignItems: "center", opacity: out }}>
        <div style={{ transform: `translate(${sh}px, ${sh}px) scale(${s}) rotate(-8deg)`, padding: "18px 50px", border: `12px solid ${RED}`, borderRadius: 16, ...txt(130, RED, 700, cinzel), background: "rgba(242,239,230,.85)" }}>{c.text}</div></AbsoluteFill>;
    }
    case "zero": { // the tax-return box with a giant 0 $: the card zooms out from the box (hook, frame 0 already moving)
      const z = interpolate(f, [0, 16], [2.6, 1], { ...clampI, easing: Easing.out(Easing.exp) });
      return <Panel><div style={{ transform: `scale(${z})`, opacity: out, textAlign: "center" }}>
        <div style={{ ...txt(52, C.hueso, 700), letterSpacing: "0.2em", marginBottom: 18, textShadow: outline }}>IMPUESTO SOBRE LA RENTA · {parts[1]}</div>
        <div style={{ display: "inline-block", padding: "10px 90px", border: `8px solid ${C.hueso}`, borderRadius: 18, background: "#141416" }}>
          <div style={{ ...txt(300, C.oro, 700, cinzel), textShadow: outline }}>{parts[0]}</div></div></div></Panel>;
    }
    case "ficha": { // fact card: NAME | detail | figure (figure in gold if it is money)
      const x = interpolate(pop, [0, 1], [-700, 0]);
      return <AbsoluteFill style={{ opacity: out }}><div style={{ position: "absolute", left: 90, top: 120, transform: `translateX(${x}px)`, padding: "26px 40px", background: "rgba(11,11,12,.84)", borderLeft: `10px solid ${C.hueso}`, borderRadius: 8, maxWidth: 900 }}>
        <div style={{ ...txt(64, C.hueso, 700, cinzel) }}>{parts[0]}</div>
        {parts[1] ? <div style={{ ...txt(50, "#cfccc4", 600), marginTop: 10 }}>{parts[1]}</div> : null}
        {parts[2] ? <div style={{ ...txt(96, money(parts[2]), 700), marginTop: 12, transform: `scale(${sp(f - 8, fps, 10)})`, transformOrigin: "0 50%" }}>{parts[2]}</div> : null}
      </div></AbsoluteFill>;
    }
    case "nomina": { // payslip; scissors cut off the tax strip, which falls away
      const cut = ease(f, 14, 30), fall = ease(f, 30, 48, Easing.in(Easing.quad));
      return <AbsoluteFill style={{ opacity: out }}><div style={{ position: "absolute", right: 120, top: 120, width: 560, height: 700, transform: `scale(${pop})` }}>
        <div style={{ position: "absolute", inset: 0, background: C.hueso, border: `8px solid ${INKC}`, borderRadius: 14, padding: 34 }}>
          <div style={{ ...txt(54, INKC, 700, cinzel) }}>NÓMINA</div>
          {[0, 1, 2, 3].map((i) => <div key={i} style={{ height: 18, width: `${80 - i * 12}%`, background: C.gris, borderRadius: 9, marginTop: 30 }} />)}
          <div style={{ ...txt(64, C.oro, 700), marginTop: 50, WebkitTextStroke: `2px ${INKC}` }}>1.500 €</div></div>
        <div style={{ position: "absolute", left: 0, right: 0, bottom: 0, height: 150, background: "#d9d6cf", border: `8px solid ${INKC}`, borderRadius: 14, display: "flex", justifyContent: "center", alignItems: "center",
          ...txt(44, INKC), transform: `translateY(${fall * 500}px) rotate(${fall * 18}deg)` }}>{parts[0]}</div>
        <svg width="150" height="110" viewBox="0 0 150 110" style={{ position: "absolute", left: -120 + cut * 700, bottom: 140, transform: `rotate(${Math.sin(f) * 12}deg)` }}>
          <line x1="40" y1="30" x2="148" y2={64 - 14 * Math.abs(Math.sin(f * 0.8))} stroke={C.hueso} strokeWidth="10" /><line x1="40" y1="80" x2="148" y2={46 + 14 * Math.abs(Math.sin(f * 0.8))} stroke={C.hueso} strokeWidth="10" />
          <circle cx="26" cy="26" r="18" fill="none" stroke={C.hueso} strokeWidth="9" /><circle cx="26" cy="84" r="18" fill="none" stroke={C.hueso} strokeWidth="9" /></svg>
      </div></AbsoluteFill>;
    }
    case "cols": { // "label A|value A|label B|value B": numbers -> bars to scale; text -> two boxes side by side
      const num = (v: string) => /^~?[\d.,]+\s*[%$€]?$/.test(v.trim()) ? parseFloat(v.replace(/[^\d,.]/g, "").replace(",", ".")) : NaN;
      const nA = num(parts[1]), nB = num(parts[3]), g = ease(f, 6, Math.max(20, c.frames - 16), Easing.inOut(Easing.cubic));
      if (isNaN(nA) || isNaN(nB)) return <Panel dark><div style={{ display: "flex", gap: 90, opacity: out }}>
        {[[parts[0], parts[1]], [parts[2], parts[3]]].map(([lab, val], i) => <div key={i} style={{ textAlign: "center", transform: `scale(${sp(f - i * 8, fps, 11)})` }}>
          <div style={{ ...txt(76, C.hueso, 700, cinzel), marginBottom: 20 }}>{lab}</div><Box w={620} col={money(val) === C.oro ? C.oro : C.hueso}>{val}</Box></div>)}</div></Panel>;
      const mx = Math.max(nA, nB);
      return <Panel dark><div style={{ display: "flex", gap: 220, alignItems: "flex-end", height: 700, opacity: out }}>
        {[[parts[0], parts[1], nA], [parts[2], parts[3], nB]].map(([lab, val, n], i) => <div key={i} style={{ textAlign: "center", width: 440 }}>
          <div style={{ ...txt(80, money(String(val)), 700), marginBottom: 18 }}>{val}</div>
          <div style={{ height: Math.max(10, 440 * (Number(n) / mx) * g), background: i ? C.gris : C.hueso, border: `6px solid ${INKC}`, borderRadius: 10 }} />
          <div style={{ ...txt(60, C.hueso, 700, cinzel), marginTop: 20 }}>{lab}</div></div>)}
      </div></Panel>;
    }
    case "cards3": { // three cards face down; text = how many are turned (1..3); "alert" shakes the third with a warning sign
      const n = c.text === "alert" ? 3 : Number(c.text), L = ["COMPRA", "PIDE PRESTADO", "MUERE"];
      return <Panel><div style={{ display: "flex", gap: 70, opacity: out }}>
        {L.map((t, i) => { const turn = i < n ? ease(f, 4 + i * 9, 12 + i * 9) : 0, sh = c.text === "alert" && i === 2 ? 8 * Math.sin(f * 2.2) : 0;
          return <div key={i} style={{ position: "relative", width: 440, height: 600, transform: `rotateY(${180 - turn * 180}deg) translateX(${sh}px)`, transformStyle: "preserve-3d" }}>
            <div style={{ position: "absolute", inset: 0, backfaceVisibility: "hidden", background: C.hueso, border: `10px solid ${INKC}`, borderRadius: 26, display: "flex", flexDirection: "column", justifyContent: "center", alignItems: "center" }}>
              <div style={{ ...txt(44, C.gris, 600), letterSpacing: "0.3em" }}>PASO {i + 1}</div>
              <div style={{ ...txt(t.length > 8 ? 58 : 76, INKC, 700, cinzel), marginTop: 20, textAlign: "center" }}>{t}</div>
              {c.text === "alert" && i === 2 ? <svg width="130" height="115" viewBox="0 0 130 115" style={{ position: "absolute", top: -100, transform: `scale(${sp(f - 6, fps, 8)})` }}><path d="M65 6 L124 108 L6 108 Z" fill={RED} stroke={INKC} strokeWidth="6" strokeLinejoin="round" /><rect x="58" y="38" width="14" height="40" fill={C.hueso} /><rect x="58" y="86" width="14" height="13" fill={C.hueso} /></svg> : null}</div>
            <div style={{ position: "absolute", inset: 0, backfaceVisibility: "hidden", transform: "rotateY(180deg)", background: "#1c1c20", border: `10px solid ${C.hueso}`, borderRadius: 26,
              backgroundImage: "repeating-linear-gradient(45deg, #2a2a30 0 20px, #1c1c20 20px 40px)" }} /></div>; })}
      </div></Panel>;
    }
    case "counter": { // "from|to|prefix|suffix|decimals" counts up (gold if money)
      const [a, b, pre = "", suf = "", dec = "0"] = parts, k = ease(f, 4, Math.max(10, c.frames - 14), Easing.out(Easing.quad));
      const v = (Number(a) + (Number(b) - Number(a)) * k).toLocaleString("es-ES", { minimumFractionDigits: Number(dec), maximumFractionDigits: Number(dec) });
      return <AbsoluteFill style={{ justifyContent: "flex-start", alignItems: "center", paddingTop: 110, opacity: out }}>
        <div style={{ transform: `scale(${pop})`, padding: "24px 60px", background: "rgba(11,11,12,.78)", borderRadius: 24, border: `5px solid ${C.grisOsc}` }}>
          <div style={{ ...txt(150, money(pre + suf) === C.oro ? C.oro : C.hueso, 700), fontVariantNumeric: "tabular-nums", textShadow: outline }}>{pre}{v}{suf}</div></div></AbsoluteFill>;
    }
    case "pops": return <AbsoluteFill style={{ opacity: out }}>{parts.map((p, i) => { const s = sp(f - i * 7, fps, 10);
      return <div key={i} style={{ position: "absolute", left: [140, 700, 1240][i % 3], top: [170, 300, 160][i % 3], transform: `scale(${s}) rotate(${(i - 1) * 4}deg)`, padding: "16px 40px", background: C.hueso, border: `6px solid ${INKC}`, borderRadius: 14, ...txt(64, INKC, 700, cinzel) }}>{p}</div>; })}</AbsoluteFill>;
    case "growth": { // gold bars rise one after another: "1 M€|10 M€|50 M€|100 M€"; text ending "|erase": the gain above the first bar glows then wipes away
      const erase = parts[parts.length - 1] === "erase", vals = parts.filter((p) => p !== "erase"), nums = vals.map((v) => parseFloat(v.replace(",", "."))), mx = Math.max(...nums);
      const wipe = erase ? ease(f, c.frames * 0.45, c.frames * 0.75, Easing.inOut(Easing.cubic)) : 0, glow = erase ? 0.5 + 0.5 * Math.sin(f * 0.6) : 0;
      return <Panel dark><div style={{ display: "flex", gap: 70, alignItems: "flex-end", height: 700, opacity: out }}>
        {vals.map((v, i) => { const h = (nums[i] / mx) * 520 * ease(f, 4 + i * 8, 16 + i * 8), base = (nums[0] / mx) * 520;
          return <div key={i} style={{ textAlign: "center", width: 250 }}>
            <div style={{ ...txt(54, C.oro, 700), marginBottom: 12, opacity: i && wipe > 0.9 ? 0.3 : 1 }}>{v}</div>
            <div style={{ position: "relative", height: Math.max(8, h), background: C.oro, border: `6px solid ${INKC}`, borderRadius: 8, overflow: "hidden" }}>
              {erase && i ? <div style={{ position: "absolute", left: 0, right: 0, top: 0, bottom: base, background: `rgba(255,248,220,${glow * 0.5})`, transform: `scaleY(${1 - wipe})`, transformOrigin: "50% 0%" }} /> : null}
              {erase && i ? <div style={{ position: "absolute", left: 0, right: 0, top: 0, height: `${wipe * 100}%`, maxHeight: Math.max(0, h - base), background: "#1c1c20" }} /> : null}</div>
            <div style={{ ...txt(40, C.gris, 600), marginTop: 14 }}>{["AÑO 0", "AÑO 3", "AÑO 7", "AÑO 10"][i] ?? ""}</div></div>; })}
      </div></Panel>;
    }
    case "flow": { // "A>B" or "A>B>C" boxes with arrows; "@label" under the arrow; a leading "~" crosses a box out
      const [body, label] = c.text.split("@"), B = body.split(">");
      return <Panel><div style={{ display: "flex", alignItems: "center", gap: 30, opacity: out }}>
        {B.map((b, i) => { const cross = b.startsWith("~"), t = b.replace("~", ""), s = sp(f - i * 10, fps, 11);
          return <React.Fragment key={i}>
            {i ? <div style={{ textAlign: "center", minWidth: 220, opacity: ease(f, i * 10 - 4, i * 10 + 4) }}><div style={{ ...txt(120, C.hueso) }}>→</div>
              {label ? <div style={{ ...txt(46, money(label), 700), whiteSpace: "nowrap" }}>{label}</div> : null}</div> : null}
            <div style={{ position: "relative", transform: `scale(${s})` }}><Box w={B.length > 2 ? 440 : 560} col={money(t) === C.oro ? C.oro : C.hueso}>{t}</Box>
              {cross ? <div style={{ position: "absolute", left: -20, right: -20, top: "46%", height: 16, background: RED, transform: `rotate(-12deg) scaleX(${ease(f, i * 10 + 8, i * 10 + 16)})` }} /> : null}</div>
          </React.Fragment>; })}
      </div></Panel>;
    }
    case "curves": { // two growth curves: taxed every year (low) vs left alone (high); the gap fills in gold
      const k = ease(f, 4, c.frames - 18, Easing.inOut(Easing.cubic)), W = 1300, H = 560, N = 40;
      const pt = (r: number, i: number) => [80 + (i / N) * (W - 120), H - 40 - ((Math.pow(1 + r, i / 2) - 1) / (Math.pow(1.1, N / 2) - 1)) * (H - 180)];
      const path = (r: number) => Array.from({ length: Math.round(N * k) + 1 }, (_, i) => pt(r, i)).map(([x, y], i) => `${i ? "L" : "M"}${x},${y}`).join(" ");
      const hi = Array.from({ length: Math.round(N * k) + 1 }, (_, i) => pt(0.1, i)), lo = Array.from({ length: Math.round(N * k) + 1 }, (_, i) => pt(0.07, i)).reverse();
      return <Panel dark><svg width={W} height={H + 60} style={{ opacity: out }}>
        <path d={[...hi, ...lo].map(([x, y], i) => `${i ? "L" : "M"}${x},${y}`).join(" ") + "Z"} fill={C.oro} opacity={0.55} />
        <path d={path(0.07)} fill="none" stroke={C.gris} strokeWidth={10} /><path d={path(0.1)} fill="none" stroke={C.hueso} strokeWidth={12} />
        <rect x={80} y={14} width={50} height={14} fill={C.hueso} /><text x={146} y={34} fill={C.hueso} style={txt(52, C.hueso)}>SIN TOCAR</text>
        <rect x={80} y={74} width={50} height={14} fill={C.gris} /><text x={146} y={94} fill={C.gris} style={txt(52, C.gris)}>CON IMPUESTOS CADA AÑO</text>
      </svg></Panel>;
    }
    case "icon": { // small drawn gags: inspector (magnifier + ?), snowball, phone (margin call), plant (money tree)
      const t = parts[0], label = parts[1];
      const draw = () => {
        if (t === "lupa") return <div style={{ position: "relative", width: 420, height: 420 }}>
          <div style={{ position: "absolute", left: 40 + 30 * Math.sin(f * 0.15), top: 40, width: 240, height: 240, borderRadius: 140, border: `22px solid ${C.hueso}`, background: "rgba(242,239,230,.12)" }} />
          <div style={{ position: "absolute", left: 260 + 30 * Math.sin(f * 0.15), top: 250, width: 40, height: 170, background: C.hueso, transform: "rotate(-45deg)", borderRadius: 12 }} />
          <div style={{ position: "absolute", left: 120 + 30 * Math.sin(f * 0.15), top: 60, ...txt(180, C.hueso, 700, cinzel), transform: `scale(${sp(f - 10, fps, 8)})` }}>?</div></div>;
        if (t === "bola") { const r = 60 + 120 * ease(f, 0, c.frames - 6, Easing.in(Easing.quad)), x = -200 + 1100 * ease(f, 0, c.frames - 6, Easing.linear);
          return <div style={{ position: "relative", width: 1300, height: 480 }}><div style={{ position: "absolute", left: 0, right: 0, top: 420, height: 8, background: C.gris, transform: "rotate(-8deg)" }} />
            <div style={{ position: "absolute", left: x, top: 420 - 2 * r + x * 0.14 - 60, width: 2 * r, height: 2 * r, borderRadius: r, background: C.hueso, border: `8px solid ${INKC}`, transform: `rotate(${f * 12}deg)` }}>
              <div style={{ position: "absolute", left: "30%", top: "20%", width: "18%", height: "18%", borderRadius: "50%", background: "#d9d6cf" }} /></div></div>; }
        if (t === "telefono") { const ring = Math.sin(f * 2.4) * 10;
          return <div style={{ position: "relative", width: 520, height: 420, textAlign: "center" }}>
            <svg width="300" height="260" viewBox="0 0 300 260" style={{ display: "block", margin: "0 auto", transform: `rotate(${ring}deg)` }}>
              <rect x="40" y="120" width="220" height="120" rx="24" fill={C.hueso} stroke={INKC} strokeWidth="8" /><circle cx="150" cy="180" r="34" fill="none" stroke={INKC} strokeWidth="8" />
              <path d="M20 90 Q150 0 280 90 L250 120 Q150 60 50 120 Z" fill={C.hueso} stroke={INKC} strokeWidth="8" strokeLinejoin="round" /></svg>
            {[0, 1, 2].map((i) => <div key={i} style={{ position: "absolute", left: 250 - (60 + i * 50), top: 140 - (60 + i * 50), width: 2 * (60 + i * 50), height: 2 * (60 + i * 50), borderRadius: "50%", border: `6px solid ${RED}`, opacity: ((f / 8 + i / 3) % 1) < 0.5 ? 0.8 : 0 }} />)}</div>; }
        if (t === "planta") { const g = ease(f, 6, c.frames - 10, Easing.out(Easing.cubic));
          return <div style={{ position: "relative", width: 520, height: 560 }}>
            <div style={{ position: "absolute", left: 160, top: 400, width: 200, height: 140, background: "#8a8f96", border: `8px solid ${INKC}`, borderRadius: "0 0 40px 40px" }} />
            <div style={{ position: "absolute", left: 252, top: 400 - 300 * g, width: 16, height: 300 * g, background: C.gris }} />
            {[0, 1, 2, 3, 4].map((i) => { const s = clampN((g - i * 0.15) / 0.3);
              return <div key={i} style={{ position: "absolute", left: 260 + (i % 2 ? 20 : -150), top: 360 - i * 60, width: 130, height: 64, background: "#2f8a55", border: `5px solid ${INKC}`, borderRadius: 8, transform: `scale(${s}) rotate(${i % 2 ? 14 : -14}deg)`,
                display: "flex", justifyContent: "center", alignItems: "center", ...txt(36, C.oro) }}>€</div>; })}</div>; }
        return null;
      };
      return <AbsoluteFill style={{ justifyContent: "center", alignItems: t === "bola" ? "center" : "flex-end", paddingRight: t === "bola" ? 0 : 160, opacity: out, background: "rgba(11,11,12,.45)" }}>
        <div style={{ transform: `scale(${pop})`, textAlign: "center" }}>{draw()}{label ? <div style={{ ...txt(84, money(label), 700, cinzel), marginTop: 10, textShadow: outline }}>{label}</div> : null}</div></AbsoluteFill>;
    }
    case "calc": { // lines of a sum appear one by one: "+7 M€ al año|−60.000 € de intereses|= +6,94 M€"
      return <Panel><div style={{ padding: "40px 80px", background: "#141416", border: `6px solid ${C.hueso}`, borderRadius: 24, opacity: out, minWidth: 1000 }}>
        {parts.map((p, i) => { const a = ease(f, i * Math.max(10, (c.frames - 20) / parts.length), i * Math.max(10, (c.frames - 20) / parts.length) + 8);
          return <div key={i} style={{ ...txt(i === parts.length - 1 && p.startsWith("=") ? 110 : 84, money(p), 700), opacity: a, transform: `translateX(${(1 - a) * -60}px)`, padding: "8px 0", borderTop: p.startsWith("=") ? `5px solid ${C.gris}` : undefined }}>{p}</div>; })}
      </div></Panel>;
    }
    case "cycle": { // four labels round a circle, an arrow runs round: SUBEN → PRESTAMO → VIVE → OTRO PRÉSTAMO
      const R = 280, a = (f / FPS) * 120;
      return <Panel dark><div style={{ position: "relative", width: 900, height: 820, opacity: out }}>
        <div style={{ position: "absolute", left: 450 - R, top: 410 - R, width: 2 * R, height: 2 * R, borderRadius: "50%", border: `8px dashed ${C.gris}` }} />
        <svg width="60" height="60" viewBox="0 0 60 60" style={{ position: "absolute", left: 450 - 30, top: 410 - R - 30, transformOrigin: `30px ${R + 30}px`, transform: `rotate(${a}deg)` }}><path d="M8 8 L56 30 L8 52 Z" fill={C.hueso} /></svg>
        {parts.map((p, i) => { const an = (i / parts.length) * Math.PI * 2 - Math.PI / 2, s = sp(f - i * 6, fps, 11);
          return <div key={i} style={{ position: "absolute", left: 450 + Math.cos(an) * R - 190, top: 410 + Math.sin(an) * R - 50, width: 380, transform: `scale(${s})` }}><Box w={380} style={{ fontSize: 44, padding: "18px 14px" }}>{p}</Box></div>; })}
      </div></Panel>;
    }
    case "ledger": { // the banker's notebook: DEUDA TOTAL climbing; text "|tacha" strikes it through
      const [val, mode] = parts, strike = mode === "tacha" ? ease(f, 10, 22) : 0;
      return <AbsoluteFill style={{ opacity: out }}><div style={{ position: "absolute", right: 140, top: 140, width: 620, padding: 40, background: C.hueso, border: `8px solid ${INKC}`, borderRadius: 12, transform: `scale(${pop}) rotate(3deg)`,
        backgroundImage: "repeating-linear-gradient(0deg, transparent 0 58px, #c9c6bd 58px 61px)" }}>
        <div style={{ ...txt(44, INKC, 600), letterSpacing: "0.15em" }}>DEUDA TOTAL</div>
        <div style={{ position: "relative", display: "inline-block", ...txt(120, C.oro, 700), WebkitTextStroke: `2px ${INKC}`, marginTop: 10 }}>{val}
          <div style={{ position: "absolute", left: -10, right: -10, top: "50%", height: 14, background: RED, transform: `scaleX(${strike})`, transformOrigin: "0 50%" }} /></div></div></AbsoluteFill>;
    }
    case "crash": { // share line climbs then plunges; label under it (e.g. 2008)
      const k = ease(f, 2, c.frames * 0.7, Easing.linear), W = 1300, H = 560, N = 30;
      const y = (i: number) => (i < 20 ? 420 - i * 15 : 120 + (i - 20) * 40), pts = Array.from({ length: Math.round(N * k) + 1 }, (_, i) => [80 + i * ((W - 160) / N), y(i)]);
      const drop = k > 0.67;
      return <Panel dark><svg width={W} height={H + 80} style={{ opacity: out, transform: drop ? `translate(${4 * Math.sin(f * 3)}px,0)` : undefined }}>
        <path d={pts.map(([x, yy], i) => `${i ? "L" : "M"}${x},${yy}`).join(" ")} fill="none" stroke={drop ? RED : C.hueso} strokeWidth={22} strokeLinejoin="round" />
        {parts[0] ? <text x={W / 2} y={H + 60} textAnchor="middle" fill={C.hueso} style={txt(56, C.hueso, 700, cinzel)}>{parts[0]}</text> : null}</svg></Panel>;
    }
    case "versus": { // left ✗ / right ✓: "TARJETA AL 20 % → UN MÓVIL|PISO · FORMACIÓN · FONDO"
      return <Panel><div style={{ display: "flex", gap: 120, opacity: out }}>
        {parts.map((p, i) => <div key={i} style={{ textAlign: "center", transform: `scale(${sp(f - i * 10, fps, 11)})` }}>
          <svg width="200" height="200" viewBox="0 0 200 200" style={{ display: "block", margin: "0 auto 10px" }}>{i ? <path d="M30 105 L82 155 L172 45" fill="none" stroke={C.hueso} strokeWidth="26" strokeLinecap="round" strokeLinejoin="round" />
            : <path d="M40 40 L160 160 M160 40 L40 160" stroke={RED} strokeWidth="26" strokeLinecap="round" />}</svg><Box w={620} col={i ? C.hueso : RED}>{p}</Box></div>)}
      </div></Panel>;
    }
    case "lines67": { // nómina-only line stops at 67; the other (nómina + inversión) keeps going
      const k = ease(f, 4, c.frames - 14, Easing.inOut(Easing.cubic)), W = 1300;
      const X = 80 + (W - 160) * k, stop = 80 + (W - 160) * 0.66;
      return <Panel dark><svg width={W} height={620} style={{ opacity: out }}>
        <line x1={80} y1={520} x2={Math.min(X, stop)} y2={520} stroke={C.gris} strokeWidth={14} />
        {X > stop ? <text x={stop} y={590} textAnchor="middle" fill={C.hueso} style={txt(52, C.hueso)}>67 AÑOS: SE ACABA</text> : null}
        <path d={`M80,380 Q${80 + (X - 80) * 0.6},380 ${X},${380 - 240 * k * k}`} fill="none" stroke={C.oro} strokeWidth={14} />
        <rect x={80} y={14} width={50} height={14} fill={C.oro} /><text x={146} y={34} fill={C.oro} style={txt(52, C.oro)}>NÓMINA + LO QUE CRECE</text>
        <rect x={80} y={74} width={50} height={14} fill={C.gris} /><text x={146} y={94} fill={C.gris} style={txt(52, C.gris)}>SOLO NÓMINA</text></svg></Panel>;
    }
    case "regla": {
      const y = interpolate(pop, [0, 1], [-1100, 0]), up = interpolate(f, [c.frames - 7, c.frames], [0, -1100], { ...clampI, easing: Easing.in(Easing.cubic) });
      return <AbsoluteFill style={{ background: C.hueso, transform: `translateY(${y + up}px)`, justifyContent: "center", alignItems: "center" }}>
        <div style={{ ...txt(34, C.gris, 600), letterSpacing: "0.4em", marginBottom: 18 }}>LO QUE SÍ PUEDES COPIAR</div>
        <div style={{ ...txt(170, C.negro, 700, cinzel), lineHeight: 1 }}>{c.text}</div>
        <div style={{ marginTop: 34, ...txt(56, C.grisOsc, 400) }}>{REGLA_SUB[c.text] ?? ""}</div></AbsoluteFill>;
    }
    case "kicker": {
      const words = c.text.split(" ");
      return <Panel dark><div style={{ padding: 160, textAlign: "center", ...txt(92, C.hueso, 700, cinzel), lineHeight: 1.2 }}>
        {words.map((w, i) => <span key={i} style={{ opacity: interpolate(f, [i * 3, i * 3 + 6], [0, 1], clampI), color: w.includes("*") ? C.oro : C.hueso }}>{w.replace(/\*/g, "")} </span>)}</div></Panel>;
    }
    default: return <CardView c={c} />; // place, flash from LF01
  }
};
const clampN = (x: number) => Math.max(0, Math.min(1, x));

/** 2D camera over a calm 3D clip: slow push-in / pull-out alternating per clip, spring punch-in while a strong card is up */
const PUNCH = new Set(["big", "stamp", "counter", "regla", "zero"]);
const Cam2D: React.FC<{ i: number; frames: number; hits: [number, number][]; children: React.ReactNode }> = ({ i, frames, hits, children }) => {
  const f = useCurrentFrame(), { fps } = useVideoConfig();
  const k = interpolate(f, [0, frames], [0, 1], { ...clampI, easing: Easing.inOut(Easing.cubic) });
  const kb = i % 2 ? 1.1 - 0.08 * k : 1.02 + 0.08 * k;
  const punch = hits.reduce((a, [h0, h1]) => Math.max(a, sp(f - h0, fps, 14) * interpolate(f, [h1 - 6, h1], [1, 0], clampI)), 0);
  const ox = 50 + (i % 3 - 1) * 8;
  return <AbsoluteFill style={{ overflow: "hidden" }}><AbsoluteFill style={{ transformOrigin: `${ox}% 45%`, transform: `scale(${kb * (1 + 0.14 * punch)})` }}>{children}</AbsoluteFill></AbsoluteFill>;
};

export const LF03Edit: React.FC<LF03Props> = ({ clips, cards, lines, frames, audio, preview }) => (
  <AbsoluteFill style={{ background: C.negro }}>
    {clips.map((c, i) => { const hits = cards.filter((k) => PUNCH.has(k.kind) && k.f0 >= c.f0 && k.f0 < c.f0 + c.seg.frames).map((k) => [k.f0 - c.f0, k.f0 - c.f0 + k.frames] as [number, number]);
      return <Sequence key={c.id} from={c.f0} durationInFrames={c.seg.frames}><Cam2D i={i} frames={c.seg.frames} hits={hits}>
        {preview ? <Img src={staticFile(`${c.id}_a.jpg`)} style={{ width: "100%", height: "100%" }} /> : <ClipView c={c} lines={lines} />}</Cam2D></Sequence>; })}
    {cards.map((c, i) => <Sequence key={"c" + i} from={c.f0} durationInFrames={c.frames}><Card3 c={c} /></Sequence>)}
    <Sequence from={frames}><Cierre idioma="es" /></Sequence>
    {audio ? <Audio src={staticFile(audio)} /> : null}
  </AbsoluteFill>
);
export const LF03_TAIL = CIERRE_FRAMES;
