// Review the 2D cards of LF03 without the 3D render: each card at 3 moments (start+6, middle, end-6), drawn over the
// clip's first-frame still from tools/lf01-check.mjs (out/lf03check) -> out/lf03cards/<n>_<k>.jpg
// usage: REMOTION_TMP='C:\remotion-tmp' node tools/lf02-cards.mjs [cardIndex,...]
import fs from "node:fs";
if (process.env.REMOTION_TMP) { fs.mkdirSync(process.env.REMOTION_TMP, { recursive: true }); process.env.TEMP = process.env.TMP = process.env.REMOTION_TMP; }
import { bundle } from "@remotion/bundler";
import { renderStill, selectComposition } from "@remotion/renderer";
import path from "node:path";
const D = "videos/LF03_impuestos", plan = JSON.parse(fs.readFileSync(`${D}/plan.json`, "utf8")), lines = JSON.parse(fs.readFileSync(`${D}/lineas.json`, "utf8"));
const only = process.argv[2] ? new Set(process.argv[2].split(",").map(Number)) : null;
fs.mkdirSync("out/lf03cards", { recursive: true });
const browserExecutable = "C:/Program Files/Google/Chrome/Application/chrome.exe";
const inputProps = { clips: plan.clips, cards: plan.cards, lines, frames: plan.frames, preview: true };
const serveUrl = await bundle({ entryPoint: path.resolve("src/lf3d/index.tsx"), publicDir: path.resolve("out/lf03check") });
const composition = await selectComposition({ serveUrl, id: "LF03", inputProps, browserExecutable });
for (const [n, c] of plan.cards.entries()) {
  if (only && !only.has(n)) continue;
  const fr = [c.f0 + Math.min(6, c.frames - 1), c.f0 + Math.floor(c.frames / 2), c.f0 + Math.max(0, c.frames - 7)];
  for (const [k, f] of fr.entries())
    await renderStill({ composition, serveUrl, frame: f, output: `out/lf03cards/${String(n).padStart(2, "0")}_${k}.jpg`, imageFormat: "jpeg", jpegQuality: 80, scale: 0.4, inputProps, browserExecutable });
  process.stdout.write(n + " ");
}
