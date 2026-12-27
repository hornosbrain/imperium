// Short S01 (Ponzi). Un tramo: render <salida.mp4> <f0-f1>. Fotos: node tools/s01-short.mjs fotos 0,1.5,8.6 -> out/s01/*.jpg   Render: node tools/s01-short.mjs render <salida.mp4>
import fs from "node:fs";
import path from "node:path";
import { bundle } from "@remotion/bundler";
import { renderMedia, renderStill, selectComposition } from "@remotion/renderer";
const [modo, arg, rango] = process.argv.slice(2);
if (!["fotos", "render"].includes(modo) || !arg) throw new Error("uso: fotos <segundos,...> | render <salida.mp4>");
const D = "videos/S01_ponzi_short", pub = path.resolve(`${D}/pub`);
const plan = JSON.parse(fs.readFileSync(`${D}/plan.json`, "utf8"));
// solo se copian las tomas usadas: el bundle duplica la carpeta pública
fs.mkdirSync(`${pub}/segs`, { recursive: true });
for (const id of new Set(plan.shots.map((s) => s.clip).filter(Boolean))) fs.copyFileSync(`videos/LF01_ponzi/segs/${id}.mp4`, `${pub}/segs/${id}.mp4`);
if (modo === "render") fs.copyFileSync(`${D}/audio/mezcla.wav`, `${pub}/mezcla.wav`);
const inputProps = { ...plan, ...(modo === "render" ? { audio: "mezcla.wav" } : {}) };
const browserExecutable = process.env.BROWSER ?? "C:/Program Files/Google/Chrome/Application/chrome.exe";
const serveUrl = await bundle({ entryPoint: path.resolve("src/lf3d/index.tsx"), publicDir: pub });
const composition = await selectComposition({ serveUrl, id: "S01", inputProps, browserExecutable });
if (modo === "fotos") {
  fs.mkdirSync("out/s01", { recursive: true });
  for (const [i, t] of arg.split(",").entries())
    await renderStill({ composition, serveUrl, frame: Math.min(composition.durationInFrames - 1, Math.round(+t * 24)), output: `out/s01/${String(i).padStart(2, "0")}.jpg`, imageFormat: "jpeg", scale: 0.33, inputProps, browserExecutable });
} else await renderMedia({ composition, serveUrl, codec: "h264", crf: 18, ...(rango ? { frameRange: rango.split("-").map(Number) } : {}), outputLocation: path.resolve(arg), inputProps, browserExecutable, concurrency: 2, timeoutInMilliseconds: 240000 });
console.log("listo");
