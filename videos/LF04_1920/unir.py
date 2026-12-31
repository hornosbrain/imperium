"""LF04 · corta cada línea en su silencio, iguala volumen entre bloques, pone las pausas del guion.
Salida: audio/lineas/SX_NN.wav, lineas.json (t0, dur) y audio/voz_corrida.wav."""
import json, os, re, subprocess
import numpy as np
D = os.path.dirname(os.path.abspath(__file__)); SR = 48000
os.makedirs(f"{D}/audio/lineas", exist_ok=True)
B = json.load(open(f"{D}/bloques.json", encoding="utf-8"))
md = open(f"{D}/../../guiones/LF04_1920_veinte_dolares.md", encoding="utf-8").read().split("\n## Guion\n", 1)[1].split("\n## Dirección de montaje", 1)[0]
PAUSA = {"PAUSA": 1.6, "AUDIO": 1.2, "VISUAL": 0.9, "MARCADOR": 0.8}
antes, sec, p = [], -1, 0.0  # pausa mínima que pide el guion antes de cada línea
for t in map(str.strip, md.splitlines()):
    if t.startswith("### "): sec += 1; antes.append([]); p = 1.6
    elif t.startswith("("): p = max(p, PAUSA[re.match(r"\((\w+)", t)[1]])
    elif t: antes[sec].append(p); p = 0.0
assert [len(x) for x in antes] == [len(x) for x in B]
def lufs(f):
    e = subprocess.run(["ffmpeg", "-i", f, "-af", "ebur128", "-f", "null", "-"], capture_output=True, text=True, encoding="utf-8").stderr
    return float(re.findall(r"I:\s+(-?[\d.]+) LUFS", e)[-1])
clips = {}; raros = []
for k in range(10):
    f = f"{D}/audio/b{k}.mp3"; g = -24 - lufs(f)  # deja aire: las líneas sueltas no saturan
    x = np.frombuffer(subprocess.run(["ffmpeg", "-v", "error", "-i", f, "-ac", "1", "-ar", str(SR), "-f", "f32le", "-"], capture_output=True, check=True).stdout, np.float32) * 10 ** (g / 20)
    H = SR // 100; db = 20 * np.log10(np.sqrt((x[:len(x) // H * H].reshape(-1, H) ** 2).mean(1)) + 1e-9)
    J = json.load(open(f"{D}/audio/b{k}.json", encoding="utf-8")); q = db < -51
    # límites: silencio más largo cerca de cada cambio de línea
    cort = [(0, int(np.argmax(~q)))]
    for u, v in zip(J, J[1:]):
        i, j = max(0, int(u["b"] * 100) - 60), int(v["a"] * 100) + 60; best = (0, 0); s = None
        for r in range(i, min(j, len(q)) + 1):
            if r < min(j, len(q)) and q[r]: s = r if s is None else s
            elif s is not None: best = max(best, (r - s, s)); s = None
        while best[1] + best[0] < len(q) and q[best[1] + best[0]]: best = (best[0] + 1, best[1])
        if best[0] < 15: raros.append((k, v["text"][:40], best[0] * 10))
        if not best[0]: raise SystemExit(f"sin silencio b{k}: {v['text']}")
        m = (best[1] + best[0] / 2) / 100
        if not u['b'] - .15 <= m <= v['a'] + .7: raros.append((k, 'corte lejos', v['text'][:30], round(m, 2), u['b'], v['a']))
        cort.append((best[1], best[1] + best[0]))
    fin = len(q) - int(np.argmax(~q[::-1])); cort.append((fin, len(q)))
    print(f"b{k} ganancia {g:+.1f} dB · huecos ms", [(b - a) * 10 for a, b in cort[1:-1]])
    for n, o in enumerate(J):
        a, b = max(0, cort[n][1] - 4), min(len(q), cort[n + 1][0] + 8); y = x[a * H:b * H].copy()
        w = np.linspace(0, 1, 240); y[:240] *= w; y[-240:] *= w[::-1]
        clips[k, o["text"]] = (y, (cort[n][1] - cort[n][0]) / 100 if n else 0)
out, pista, t = [], [], 0.0
for k, L in enumerate(B):
    for n, l in enumerate(L):
        y, hueco = clips[k, l] if (k, l) in clips else (clips[3, l][0], 0.5)
        if out:
            s = max(antes[k][n], min(max(hueco, 0.35), 0.75)); pista.append(np.zeros(int(s * SR), np.float32)); t += len(pista[-1]) / SR
        i = f"S{k}_{n:02d}"
        subprocess.run(["ffmpeg", "-v", "error", "-y", "-f", "f32le", "-ar", str(SR), "-ac", "1", "-i", "-", "-c:a", "pcm_s16le", f"{D}/audio/lineas/{i}.wav"], input=y.astype(np.float32).tobytes(), check=True)
        out.append({"id": i, "sec": k, "text": l, "t0": round(t, 3), "dur": round(len(y) / SR, 3)}); pista.append(y); t += len(y) / SR
json.dump(out, open(f"{D}/lineas.json", "w", encoding="utf-8"), ensure_ascii=False, indent=1)
z = np.concatenate(pista).astype(np.float32); print("pico", round(float(20 * np.log10(abs(z).max())), 1), "dB")
subprocess.run(["ffmpeg", "-v", "error", "-y", "-f", "f32le", "-ar", str(SR), "-ac", "1", "-i", "-", "-af", "volume=8dB,alimiter=limit=0.84:level=0", "-c:a", "pcm_s16le", f"{D}/audio/voz_corrida.wav"], input=z.tobytes(), check=True)
cps = [(round(len(o["text"]) / o["dur"], 1), o["id"]) for o in out if len(o["text"]) > 30]
print(len(out), "líneas ·", round(t / 60, 2), "min · silencios cortos:", raros, "· car/s min-max", sorted(cps)[:3], sorted(cps)[-3:])
