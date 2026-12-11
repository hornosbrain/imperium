// LF01 Ponzi: test views of each set, chosen with the Remotion inputProp `set` (stills: SET=oficina node tools/lf3d-stills.mjs …).
// Shot 16 of the timeline renders whichever preset is picked; the real LF01 timeline comes later from the storyboard.
import { getInputProps } from "remotion";
import type { LightPreset } from "./lights";

type V3 = [number, number, number];
const D0 = 6.0; // same ground height as story.ts (not imported: story.ts imports this file)

export type Preset = { pos: V3; look: V3; fov: number; focus: V3; cInf: number; light: "day" | "golden"; cast: string; sunAz?: number; sunEl?: number;
  fog?: { col: string; top: string; near: number; far: number }; lightOv?: Partial<LightPreset>; variant?: string };
/** moonlit night (street panic): cold blue lit side, deep shade, lamps glow */
const NIGHT: Partial<LightPreset> = { lit: [0.55, 0.65, 1.0], shade: [0.1, 0.11, 0.22], lift: [0.03, 0.04, 0.1], charTint: [0.7, 0.78, 1.0], charShade: 0.8, sunCol: "#9fb4ff", sunI: 1.2 };

/** set origins in the world (x, z); every set is built around its own origin, far from the bridge town */
export const ORIGIN: Record<string, [number, number]> = {
  oficina: [190, -80],
  leccion: [230, -80],
  puerto: [-300, -30], // on the river quay (z = -30 is the quay edge), far west of the bridge town
  cocina: [190, -130],
  montreal: [-200, -150],
  celda: [230, -130], hospital: [270, -130], juzgado: [230, -180], redaccion: [270, -180],
  mansion: [-120, -300], escenario: [310, -80],
  calle_uk: [420, -200], carbon: [420, -320], // LF02
  bar: [470, -80], torre: [520, -80], bancoin: [470, -140], notaria: [520, -140], // LF03
};

const O = (k: string, x: number, y: number, z: number): V3 => [ORIGIN[k][0] + x, D0 + y, ORIGIN[k][1] + z];

export const PRESETS: Record<string, Preset> = {
  calle: { pos: [-1.5, D0 + 1.8, -198], look: [6, D0 + 2.2, -206.5], fov: 40, focus: [3.3, D0 + 1.9, -206.8], cInf: 10, light: "day", cast: "calle" },
  oficina: { pos: O("oficina", 1.6, 2.3, 6.8), look: O("oficina", -0.2, 1.25, -1.2), fov: 42, focus: O("oficina", -0.4, 1.9, 0.6), cInf: 7, light: "day", cast: "oficina", sunAz: 150, sunEl: 50 }, // interior: sun from behind the lens, high
  leccion: { pos: O("leccion", 1.8, 2.9, 5.2), look: O("leccion", 0, 1.0, -0.6), fov: 40, focus: O("leccion", 0.2, 1.2, 0), cInf: 6, light: "day", cast: "none", sunAz: 160, sunEl: 60 },
  puerto: { pos: O("puerto", -15, 2.6, -15), look: O("puerto", 0, 5.0, 5), fov: 42, focus: O("puerto", -6, 1.6, -6), cInf: 8, light: "day", cast: "puerto", sunAz: 120, sunEl: 25,
    fog: { col: "#c9d2d8", top: "#aab8c4", near: 8, far: 110 } },
  cocina: { pos: O("cocina", 1.4, 2.0, 6.4), look: O("cocina", -0.6, 1.3, -1.5), fov: 42, focus: O("cocina", -0.8, 1.7, -0.6), cInf: 7, light: "day", cast: "cocina", sunAz: 150, sunEl: 50 },
  montreal: { pos: O("montreal", -9, 1.7, -3.5), look: O("montreal", 4, 3.2, 6.5), fov: 42, focus: O("montreal", 2, 2.5, 7), cInf: 6, light: "day", cast: "montreal", sunAz: 110, sunEl: 30,
    fog: { col: "#dfe6ee", top: "#b9c8d8", near: 15, far: 160 } },
  celda: { pos: O("celda", 1.3, 1.9, 5.4), look: O("celda", -0.6, 1.3, -1.8), fov: 44, focus: O("celda", -1.6, 1.0, -2.0), cInf: 7, light: "day", cast: "celda", sunAz: 155, sunEl: 55 },
  hospital: { pos: O("hospital", 0.9, 2.0, 5.0), look: O("hospital", 0, 1.1, -1.5), fov: 44, focus: O("hospital", 0, 0.8, -1.0), cInf: 7, light: "day", cast: "hospital", sunAz: 160, sunEl: 35 },
  mansion: { pos: O("mansion", -12, 1.8, 24), look: O("mansion", 0, 5.0, -6), fov: 42, focus: O("mansion", 0, 4, -4), cInf: 10, light: "golden", cast: "mansion", sunAz: 130, sunEl: 14 },
  juzgado: { pos: O("juzgado", 0.4, 2.9, 6.0), look: O("juzgado", 0, 1.5, -2.5), fov: 48, focus: O("juzgado", 0, 1.8, -2.8), cInf: 8, light: "day", cast: "juzgado", sunAz: 160, sunEl: 55 },
  redaccion: { pos: O("redaccion", -1.0, 2.2, 7.4), look: O("redaccion", 0.4, 1.5, -1.5), fov: 52, focus: O("redaccion", 0, 1.5, -1), cInf: 8, light: "day", cast: "redaccion", sunAz: 160, sunEl: 55 },
  calle_noche: { pos: [-1.5, D0 + 1.8, -198], look: [6, D0 + 2.2, -206.5], fov: 40, focus: [3.3, D0 + 1.9, -206.8], cInf: 10, light: "day", cast: "calle", sunAz: 120, sunEl: 35,
    lightOv: NIGHT, fog: { col: "#1c2440", top: "#0b1026", near: 30, far: 160 } },
  calle_movil: { pos: [-1.5, D0 + 1.8, -198], look: [6, D0 + 2.2, -206.5], fov: 40, focus: [3.3, D0 + 1.9, -206.8], cInf: 10, light: "day", cast: "calle", variant: "movil" },
  zarossi: { pos: O("oficina", 1.6, 2.3, 6.8), look: O("oficina", -0.2, 1.25, -1.2), fov: 42, focus: O("oficina", -0.4, 1.9, 0.6), cInf: 7, light: "day", cast: "zarossi", sunAz: 150, sunEl: 50 },
  hanover: { pos: O("oficina", 1.6, 2.3, 6.8), look: O("oficina", -0.2, 1.25, -1.2), fov: 42, focus: O("oficina", -0.4, 1.9, 0.6), cInf: 7, light: "day", cast: "hanover", sunAz: 150, sunEl: 50 },
  leccion_embudo: { pos: O("leccion", 1.6, 3.9, 2.2), look: O("leccion", 0, 1.9, 0), fov: 40, focus: O("leccion", 0, 2.2, 0), cInf: 6, light: "day", cast: "none", sunAz: 160, sunEl: 60, variant: "embudo" },
  leccion_servilleta: { pos: O("leccion", 1.3, 2.6, 1.9), look: O("leccion", 1.0, 0.93, 0.2), fov: 40, focus: O("leccion", 1.0, 0.93, 0.2), cInf: 4, light: "day", cast: "none", sunAz: 160, sunEl: 60, variant: "servilleta" },
  leccion_puerta: { pos: O("leccion", 1.0, 1.9, 2.8), look: O("leccion", 0, 1.3, -0.4), fov: 40, focus: O("leccion", 0, 1.2, -0.3), cInf: 5, light: "day", cast: "none", sunAz: 160, sunEl: 60, variant: "puerta" },
  galeria: { pos: O("mansion", 0, 1.6, 22), look: O("mansion", 0, 1.1, 14), fov: 44, focus: O("mansion", 0, 1.1, 14), cInf: 8, light: "day", cast: "galeria", sunAz: 160, sunEl: 45 },
  escenario: { pos: O("escenario", 0, 3.2, 9.5), look: O("escenario", 0, 1.6, -5), fov: 44, focus: O("escenario", 0, 2.5, -4), cInf: 8, light: "day", cast: "none", sunAz: 160, sunEl: 55,
    fog: { col: "#121118", top: "#121118", near: 18, far: 60 } },
  // ---- LF02 Lotería ----
  calle_uk: { pos: O("calle_uk", -2.5, 1.8, -4.2), look: O("calle_uk", 5.2, 1.4, 2.4), fov: 42, focus: O("calle_uk", 4.9, 1.2, 2.2), cInf: 8, light: "day", cast: "uk", sunAz: 140, sunEl: 35,
    fog: { col: "#c4c8d0", top: "#a4abb6", near: 25, far: 150 } },
  banco: { pos: O("calle_uk", 12.5, 1.7, 0.5), look: O("calle_uk", 12.5, 2.0, -8), fov: 44, focus: O("calle_uk", 12.5, 1.2, -6.4), cInf: 7, light: "day", cast: "banco", sunAz: 140, sunEl: 35,
    fog: { col: "#c4c8d0", top: "#a4abb6", near: 25, far: 150 } },
  carbon: { pos: O("carbon", -4.5, 2.4, 8.5), look: O("carbon", 2.5, 1.4, -2.5), fov: 44, focus: O("carbon", 0.6, 1.2, -1.2), cInf: 8, light: "day", cast: "carbon", sunAz: 120, sunEl: 20,
    lightOv: { sunCol: "#dfe6ee", charTint: [0.9, 0.94, 1.0], lit: [1.32, 1.4, 1.55] },
    fog: { col: "#c9d0cf", top: "#aeb8b8", near: 10, far: 90 } },
  mansion_fiesta: { pos: O("mansion", -3, 1.8, 22), look: O("mansion", 0, 2.6, 2), fov: 44, focus: O("mansion", 0, 1.2, 10), cInf: 9, light: "golden", cast: "fiesta", sunAz: 130, sunEl: 10,
    lightOv: NIGHT, fog: { col: "#1c2440", top: "#0b1026", near: 30, far: 160 }, variant: "fiesta" },
  estudio: { pos: O("leccion", 1.4, 2.0, 4.3), look: O("leccion", -0.4, 1.3, -1.2), fov: 40, focus: O("leccion", -1.0, 1.4, -1.9), cInf: 6, light: "day", cast: "economista", sunAz: 160, sunEl: 60 },
  // ---- LF03 Impuestos ----
  estudio3: { pos: O("leccion", 1.4, 2.0, 4.3), look: O("leccion", -0.4, 1.3, -1.2), fov: 40, focus: O("leccion", -0.6, 1.3, -1.0), cInf: 6, light: "day", cast: "estudio3", sunAz: 160, sunEl: 60 },
  bar: { pos: O("bar", 1.2, 1.9, 5.6), look: O("bar", -0.4, 1.3, -1.6), fov: 44, focus: O("bar", -0.5, 1.4, -1.6), cInf: 7, light: "day", cast: "bar", sunAz: 150, sunEl: 50 },
  torre: { pos: O("torre", 1.4, 2.0, 6.2), look: O("torre", -0.2, 1.4, -2.0), fov: 44, focus: O("torre", 0, 1.3, -2.4), cInf: 7, light: "day", cast: "torre", sunAz: 160, sunEl: 45 },
  bancoin: { pos: O("bancoin", 1.0, 1.9, 6.2), look: O("bancoin", -1.4, 1.6, -1.6), fov: 46, focus: O("bancoin", -2.0, 1.4, -1.8), cInf: 7, light: "day", cast: "bancoin", sunAz: 155, sunEl: 50 },
  notaria: { pos: O("notaria", 0.8, 1.9, 5.4), look: O("notaria", 0, 1.4, -1.8), fov: 44, focus: O("notaria", 0, 1.2, -2.2), cInf: 7, light: "day", cast: "notaria", sunAz: 150, sunEl: 45 },
};

export const SET = ((getInputProps() as { set?: string }).set ?? "calle") as string;
export const LF: Preset = PRESETS[SET] ?? PRESETS.calle;
/** office dressing: 1919 empty / 1920 overflowing with money */
export const OFFICE_FULL = (getInputProps() as { full?: boolean }).full ?? true;

/** LF01 timeline clip (inputProps.seg): one storyboard shot on the picked preset. Story frames run at 30 fps from 2025;
 *  the clip composition (LFSeg, 24 fps) maps its frames onto them. dp/dl shift the preset camera/look (metres). */
export type Move = "static" | "push" | "pull" | "truck" | "crane" | "orbit" | "pan" | "zoom";
export type Seg = { frames: number; dp?: V3; dl?: V3; fov?: number; move?: Move; amt?: number; ease?: "io" | "out" | "lin"; roll?: number;
  /** LF02: what the cast does in this clip (cast.ts LF02 section) and whether the lead moves the mouth */
  act?: string; talk?: boolean };
export const SEG = (getInputProps() as { seg?: Seg }).seg;
export const SEG_STORY_FRAMES = SEG ? Math.ceil((SEG.frames * 30) / 24) + 2 : 180;
const add = (a: V3, b?: V3): V3 => (b ? [a[0] + b[0], a[1] + b[1], a[2] + b[2]] : a);
export const segFocus = (): V3 => add(LF.focus, SEG?.dl);
export const segCam = (f: number) => {
  const s = SEG!, P = add(LF.pos, s.dp), L = add(LF.look, s.dl), fov0 = s.fov ?? LF.fov;
  const x = Math.min(1, Math.max(0, (f - 2025) / Math.max(1, SEG_STORY_FRAMES - 3)));
  const e = s.ease === "lin" ? x : s.ease === "out" ? 1 - (1 - x) ** 3 : x < 0.5 ? 4 * x ** 3 : 1 - (-2 * x + 2) ** 3 / 2;
  const mv = s.move ?? "push", a = s.amt ?? { static: 0, push: 0.12, pull: 0.15, truck: 1.5, crane: 2, orbit: 10, pan: 6, zoom: 0.15 }[mv];
  let pos: V3 = [...P], look: V3 = [...L], fov = fov0;
  const rot = (c: V3, p: V3, deg: number): V3 => { const r = (deg * Math.PI) / 180, dx = p[0] - c[0], dz = p[2] - c[2];
    return [c[0] + dx * Math.cos(r) - dz * Math.sin(r), p[1], c[2] + dx * Math.sin(r) + dz * Math.cos(r)]; };
  if (mv === "push" || mv === "pull") { const k = mv === "push" ? 1 - a * e : 1 + a * e; pos = [L[0] + (P[0] - L[0]) * k, L[1] + (P[1] - L[1]) * k, L[2] + (P[2] - L[2]) * k]; }
  if (mv === "truck") { const fx = L[0] - P[0], fz = L[2] - P[2], n = Math.hypot(fx, fz) || 1, rx = -fz / n, rz = fx / n;
    pos = [P[0] + rx * a * e, P[1], P[2] + rz * a * e]; look = [L[0] + rx * a * e, L[1], L[2] + rz * a * e]; }
  if (mv === "crane") { pos = [P[0], P[1] + a * e, P[2]]; look = [L[0], L[1] + a * e * 0.6, L[2]]; }
  if (mv === "orbit") pos = rot(L, P, a * e);
  if (mv === "pan") look = rot(P, L, a * e);
  if (mv === "zoom") fov = fov0 * (1 - a * e);
  return { pos, look, fov, roll: ((s.roll ?? 0) * Math.PI) / 180 };
};
