// Render the LF01 3D clips from videos/LF01_ponzi/plan.json into videos/LF01_ponzi/segs/<id>.mp4 (skips the ones already there).
// usage: REMOTION_TMP='C:\remotion-tmp' node tools/lf01-segs.mjs [firstId-lastId] [scale]
import fs from "node:fs";
if (process.env.REMOTION_TMP) { fs.mkdirSync(process.env.REMOTION_TMP, { recursive: true }); process.env.TEMP = process.env.TMP = process.env.REMOTION_TMP; }
import { bundle } from "@remotion/bundler";
import { renderMedia, selectComposition } from "@remotion/renderer";
import path from "node:path";
const [range = "", scale = "1"] = process.argv.slice(2);
const LF = process.env.LF || "LF01_ponzi";
const plan = JSON.parse(fs.readFileSync(`videos/${LF}/plan.json`, "utf8"));
const [a, b] = range ? range.split("-").map(Number) : [0, 1e9];
const outDir = path.resolve(scale === "1" ? `videos/${LF}/segs` : `videos/${LF}/segs_${scale}`);
fs.mkdirSync(outDir, { recursive: true });
const browserExecutable = process.env.BROWSER ?? (process.platform === "win32" ? "C:/Program Files/Google/Chrome/Application/chrome.exe" : null);
const chromiumOptions = { gl: process.env.GL || (process.platform === "win32" ? "angle" : "angle-egl") };
const serveUrl = await bundle({ entryPoint: path.resolve("src/lf3d/index.tsx"), publicDir: path.resolve("public") });
for (const c of plan.clips) {
  const n = Number(c.id), out = path.join(outDir, `${c.id}.mp4`);
  if (n < a || n > (b ?? a) || fs.existsSync(out)) continue;
  const inputProps = { set: c.set, seg: c.seg, ...(c.full === false ? { full: false } : {}) };
  const composition = await selectComposition({ serveUrl, id: "LFSeg", inputProps, browserExecutable, chromiumOptions });
  const t0 = Date.now();
  await renderMedia({ composition, serveUrl, codec: "h264", crf: 18, outputLocation: out + ".part.mp4", inputProps, scale: Number(scale), concurrency: Number(process.env.CONC || 2),
    browserExecutable, chromiumOptions, timeoutInMilliseconds: 240000, muted: true });
  fs.renameSync(out + ".part.mp4", out);
  console.log("clip", c.id, c.set, c.seg.frames, "f", ((Date.now() - t0) / 1000).toFixed(0) + "s");
}
