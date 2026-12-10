// Render the LF01 2D edit (3D clips + cards + mixed audio) to out/LF01_ponzi.mp4.
// usage: REMOTION_TMP='C:\remotion-tmp' node tools/lf01-edit.mjs [frames]   (frames = optional test length)
import fs from "node:fs";
if (process.env.REMOTION_TMP) { fs.mkdirSync(process.env.REMOTION_TMP, { recursive: true }); process.env.TEMP = process.env.TMP = process.env.REMOTION_TMP; }
import { bundle } from "@remotion/bundler";
import { renderMedia, selectComposition } from "@remotion/renderer";
import path from "node:path";
const LF = process.env.LF || "LF01_ponzi", D = `videos/${LF}`, ID = LF.slice(0, 4).toUpperCase(), NAME = LF.toUpperCase().replace(/^(LF\d\d)_(.*)$/, (_, a, b) => `${a}_${b.toLowerCase()}`);
const plan = JSON.parse(fs.readFileSync(`${D}/plan.json`, "utf8"));
const lines = JSON.parse(fs.readFileSync(`${D}/lineas.json`, "utf8"));
const missing = plan.clips.filter((c) => !fs.existsSync(`${D}/segs/${c.id}.mp4`)).map((c) => c.id);
if (missing.length) throw new Error("faltan tomas: " + missing.join(","));
// public dir only with what the edit reads: segs/ (junction) + mezcla.wav (hard link)
const pub = path.resolve(`${D}/pub`);
fs.mkdirSync(pub, { recursive: true });
if (!fs.existsSync(`${pub}/segs`)) fs.symlinkSync(path.resolve(`${D}/segs`), `${pub}/segs`, "junction");
fs.rmSync(`${pub}/mezcla.wav`, { force: true });
fs.linkSync(path.resolve(`${D}/audio/mezcla.wav`), `${pub}/mezcla.wav`);
const inputProps = { clips: plan.clips, cards: plan.cards, lines, frames: plan.frames, audio: "mezcla.wav" };
const browserExecutable = process.env.BROWSER ?? (process.platform === "win32" ? "C:/Program Files/Google/Chrome/Application/chrome.exe" : null);
const serveUrl = await bundle({ entryPoint: path.resolve("src/lf3d/index.tsx"), publicDir: pub });
const composition = await selectComposition({ serveUrl, id: ID, inputProps, browserExecutable });
const test = Number(process.argv[2] || 0);
const out = path.resolve(test ? `out/${ID}_test.mp4` : `out/${NAME}.mp4`);
const t0 = Date.now();
await renderMedia({ composition, serveUrl, codec: "h264", crf: 18, outputLocation: out, inputProps, browserExecutable,
  concurrency: Number(process.env.CONC || 4), timeoutInMilliseconds: 240000, ...(test ? { frameRange: [0, test - 1] } : {}),
  onProgress: ({ progress }) => { const p = Math.round(progress * 100); if (p % 10 === 0 && p !== globalThis.lastP) { globalThis.lastP = p; console.log(p + "%"); } } });
console.log("listo", out, ((Date.now() - t0) / 60000).toFixed(1) + " min");
