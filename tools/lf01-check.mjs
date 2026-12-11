// First + last frame of every clip of a long video (quarter size) -> out/<video>check/<id>_a.jpg / _b.jpg, to review framings before the long render.
// usage: [LF=LF02_loteria] node tools/lf01-check.mjs [id,id,...]   (LF defaults to LF01_ponzi)
import fs from "node:fs";
if (process.env.REMOTION_TMP) { fs.mkdirSync(process.env.REMOTION_TMP, { recursive: true }); process.env.TEMP = process.env.TMP = process.env.REMOTION_TMP; }
import { bundle } from "@remotion/bundler";
import { renderStill, selectComposition } from "@remotion/renderer";
import path from "node:path";
const LF = process.env.LF || "LF01_ponzi", OUT = `out/${LF.slice(0, 4).toLowerCase()}check`;
const plan = JSON.parse(fs.readFileSync(`videos/${LF}/plan.json`, "utf8"));
const only = process.argv[2] ? new Set(process.argv[2].split(",")) : null;
fs.mkdirSync(OUT, { recursive: true });
const browserExecutable = "C:/Program Files/Google/Chrome/Application/chrome.exe", chromiumOptions = { gl: "angle" };
const serveUrl = await bundle({ entryPoint: path.resolve("src/lf3d/index.tsx"), publicDir: path.resolve("public") });
for (const c of plan.clips) {
  if (only && !only.has(c.id)) continue;
  if (process.env.SKIP && fs.existsSync(`${OUT}/${c.id}_b.jpg`)) continue;
  const inputProps = { set: c.set, seg: c.seg, ...(c.full === false ? { full: false } : {}) };
  const composition = await selectComposition({ serveUrl, id: "LFSeg", inputProps, browserExecutable, chromiumOptions });
  for (const [k, f] of [["a", 0], ["b", c.seg.frames - 1]])
    await renderStill({ composition, serveUrl, frame: f, output: `${OUT}/${c.id}_${k}.jpg`, imageFormat: "jpeg", jpegQuality: 80, scale: 0.25, inputProps, browserExecutable, chromiumOptions, timeoutInMilliseconds: 180000 });
  process.stdout.write(c.id + " ");
}
