// First + last frame of every LF01 clip (half size) -> out/lf01check/<id>_a.jpg / _b.jpg, to review framings before the long render.
import fs from "node:fs";
if (process.env.REMOTION_TMP) { fs.mkdirSync(process.env.REMOTION_TMP, { recursive: true }); process.env.TEMP = process.env.TMP = process.env.REMOTION_TMP; }
import { bundle } from "@remotion/bundler";
import { renderStill, selectComposition } from "@remotion/renderer";
import path from "node:path";
const plan = JSON.parse(fs.readFileSync("videos/LF01_ponzi/plan.json", "utf8"));
const only = process.argv[2] ? new Set(process.argv[2].split(",")) : null;
fs.mkdirSync("out/lf01check", { recursive: true });
const browserExecutable = "C:/Program Files/Google/Chrome/Application/chrome.exe", chromiumOptions = { gl: "angle" };
const serveUrl = await bundle({ entryPoint: path.resolve("src/lf3d/index.tsx"), publicDir: path.resolve("public") });
for (const c of plan.clips) {
  if (only && !only.has(c.id)) continue;
  const inputProps = { set: c.set, seg: c.seg, ...(c.full === false ? { full: false } : {}) };
  const composition = await selectComposition({ serveUrl, id: "LFSeg", inputProps, browserExecutable, chromiumOptions });
  for (const [k, f] of [["a", 0], ["b", c.seg.frames - 1]])
    await renderStill({ composition, serveUrl, frame: f, output: `out/lf01check/${c.id}_${k}.jpg`, imageFormat: "jpeg", jpegQuality: 80, scale: 0.25, inputProps, browserExecutable, chromiumOptions, timeoutInMilliseconds: 180000 });
  process.stdout.write(c.id + " ");
}
