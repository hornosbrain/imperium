// Stills of several set presets from one bundle: node tools/lf03-sets.mjs <outDir> set[|dp|dl|fov|segJSON],...  (static camera, frame 0, scale 0.5)
import fs from "node:fs";
if (process.env.REMOTION_TMP) { fs.mkdirSync(process.env.REMOTION_TMP, { recursive: true }); process.env.TEMP = process.env.TMP = process.env.REMOTION_TMP; }
import { bundle } from "@remotion/bundler";
import { renderStill, selectComposition } from "@remotion/renderer";
import path from "node:path";
const [out, list] = process.argv.slice(2);
fs.mkdirSync(out, { recursive: true });
const browserExecutable = "C:/Program Files/Google/Chrome/Application/chrome.exe", chromiumOptions = { gl: "angle" };
const serveUrl = await bundle({ entryPoint: path.resolve("src/lf3d/index.tsx"), publicDir: path.resolve("public") });
for (const item of list.split(",,")) {
  const [set, dp, dl, fov, extra] = item.split("|");
  const v = (s) => (s ? s.split(" ").map(Number) : undefined);
  const seg = { frames: 24, move: "static", ...(dp ? { dp: v(dp) } : {}), ...(dl ? { dl: v(dl) } : {}), ...(fov ? { fov: Number(fov) } : {}), ...(extra ? JSON.parse(extra) : {}) };
  const inputProps = { set, seg };
  const composition = await selectComposition({ serveUrl, id: "LFSeg", inputProps, browserExecutable, chromiumOptions });
  const name = `${out}/${set}_${(extra ? JSON.parse(extra).act : "") + (dp || "").replace(/ /g, "_")}.jpg`;
  await renderStill({ composition, serveUrl, frame: Number(process.env.F || 12), output: name, imageFormat: "jpeg", jpegQuality: 85, scale: Number(process.env.SCALE || 0.5), inputProps, browserExecutable, chromiumOptions, timeoutInMilliseconds: 180000 });
  console.log(name);
}
