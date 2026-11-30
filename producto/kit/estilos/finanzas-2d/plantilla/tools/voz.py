"""Voz de Fish Audio: narration.json -> audio/voz.wav + timing.json (tiempo de cada palabra).
Uso: python -I -X utf8 tools/voz.py <dir_video> [--key=ruta/fish.txt]
- Clave: --key, la variable FISH_API_KEY o ../claves/fish.txt (la carpeta mi-canal).
- Una petición por línea (`shot`), con caché por texto+voz: si cambiás una línea, solo se paga esa.
- `tempo` de narration.json acelera con atempo; los silencios de las puntas se recortan y entre líneas queda `max_gap`.
- Fish no da marcas por palabra: las saca faster-whisper y se reparten sobre las palabras del guion.
La clave nunca se imprime."""
import hashlib, json, os, re, subprocess, sys, urllib.request
import numpy as np

SR = 44100
A = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
args = [a for a in sys.argv[1:] if not a.startswith("--")]
opt = dict(a[2:].split("=", 1) for a in sys.argv[1:] if a.startswith("--") and "=" in a)
d = args[0] if os.path.isdir(args[0]) else os.path.join(A, "videos", args[0])
narr = json.load(open(os.path.join(d, "narration.json"), encoding="utf-8-sig"))
voice = narr["voice"]
assert voice.get("provider") == "fish", "narration.json: voice.provider tiene que ser «fish»"
tempo, gap = float(narr.get("tempo", 1.0)), float(narr.get("max_gap", 0.35))
cache = os.path.join(d, "voice_cache")
os.makedirs(cache, exist_ok=True)
os.makedirs(os.path.join(d, "audio"), exist_ok=True)
KEY = None


def fish(text, path):
    global KEY
    KEY = KEY or os.environ.get("FISH_API_KEY") or open(opt.get("key", os.path.join(A, "..", "claves", "fish.txt")), encoding="utf-8-sig").read().strip()
    body = {"text": text, "reference_id": voice["voice_id"], "format": "wav", "sample_rate": SR, "normalize": True,
            "temperature": voice.get("temperature", 0.7), "top_p": voice.get("top_p", 0.7)}
    req = urllib.request.Request("https://api.fish.audio/v1/tts", data=json.dumps(body).encode(), headers={
        "Authorization": "Bearer " + KEY, "Content-Type": "application/json", "model": voice.get("model", "s1")})
    data = urllib.request.urlopen(req, timeout=180).read()
    open(path, "wb").write(data)


def pcm(path):
    """Decodifica, acelera y recorta silencios de las puntas -> float32 mono a SR."""
    af = f"atempo={tempo}," if abs(tempo - 1) > 1e-3 else ""
    af += "silenceremove=start_periods=1:start_threshold=-45dB:start_silence=0.02,areverse," \
          "silenceremove=start_periods=1:start_threshold=-45dB:start_silence=0.06,areverse"
    raw = subprocess.run(["ffmpeg", "-v", "error", "-i", path, "-af", af, "-ac", "1", "-ar", str(SR), "-f", "f32le", "-"],
                         capture_output=True, check=True).stdout
    return np.frombuffer(raw, np.float32)


clips, hits, sent, log = [], 0, 0, []
for l in narr["lines"]:
    h = hashlib.sha1(json.dumps([l["text"], voice["voice_id"], voice.get("model", "s1"), voice.get("temperature"), voice.get("top_p")],
                                ensure_ascii=False).encode()).hexdigest()[:16]
    p = os.path.join(cache, f"{l['shot']}_{h}.wav")
    if os.path.exists(p):
        hits += 1
    else:
        fish(l["text"], p)
        sent += len(l["text"])
        log.append(l["shot"])
        print("fish", l["shot"], len(l["text"]), "caracteres", flush=True)
    clips.append(pcm(p))

# armar la pista: líneas pegadas con `gap` de silencio
out, lines, t = [], [], 0.0
for l, c in zip(narr["lines"], clips):
    if out:
        out.append(np.zeros(int(gap * SR), np.float32))
        t += gap
    lines.append({"shot": l["shot"], "text": l["text"], "start": round(t, 3), "end": round(t + len(c) / SR, 3)})
    out.append(c)
    t += len(c) / SR
wav = os.path.join(d, "audio", "voz.wav")
sig = np.concatenate(out)
subprocess.run(["ffmpeg", "-v", "error", "-y", "-f", "f32le", "-ar", str(SR), "-ac", "1", "-i", "-", "-c:a", "pcm_s16le", wav],
               input=sig.tobytes(), check=True)

# marcas por palabra. Con whisper (por defecto) o, con --whisper=no, por silencios:
# cada línea se parte en frases por su puntuación y cada frase se ata a un silencio real del audio.
norm = lambda s: re.sub(r"[^\w]", "", s.lower())  # noqa: E731
words = []


def silencios(c):
    """Silencios internos de una línea: [(ini_s, fin_s)] de 80 ms o más."""
    hop = int(0.01 * SR)
    n = len(c) // hop
    rms = np.sqrt(np.mean(c[:n * hop].reshape(n, hop) ** 2, axis=1) + 1e-12)
    sil = 20 * np.log10(rms / (rms.max() + 1e-12)) < -36
    runs, i = [], 0
    while i < n:
        if sil[i]:
            j = i
            while j < n and sil[j]:
                j += 1
            if i > 5 and j < n - 5 and j - i >= 8:
                runs.append((i * 0.01, j * 0.01))
            i = j
        else:
            i += 1
    return runs


if opt.get("whisper", "si") == "no":
    for i, (l, c, li) in enumerate(zip(narr["lines"], clips, lines)):
        dur = len(c) / SR
        grupos, cur = [], []
        for g in l["text"].split():
            cur.append(g)
            if re.search(r"[,:;.?!…]$", g):
                grupos.append(cur)
                cur = []
        if cur:
            grupos.append(cur)
        runs = silencios(c)
        P = len(grupos) - 1
        if P > 0 and len(runs) >= P:
            pick = sorted(sorted(runs, key=lambda r: r[0] - r[1])[:P])
            tramos = list(zip([0.0] + [r[1] for r in pick], [r[0] for r in pick] + [dur]))
        else:
            grupos, tramos = [l["text"].split()], [(0.0, dur)]
        for gw, (a0, a1) in zip(grupos, tramos):
            tot = sum(len(norm(g)) for g in gw) or 1
            acc = 0
            for g in gw:
                n = len(norm(g))
                s0, s1 = a0 + (a1 - a0) * acc / tot, a0 + (a1 - a0) * (acc + n) / tot
                acc += n
                words.append({"line": i, "w": g, "start": round(li["start"] + s0, 3), "end": round(li["start"] + max(s1, s0 + 0.03), 3)})
else:
    from faster_whisper import WhisperModel  # noqa: E402
    m = WhisperModel("small", device="cpu", compute_type="int8")
    for i, (l, c, li) in enumerate(zip(narr["lines"], clips, lines)):
        seg, _ = m.transcribe(np.interp(np.arange(0, len(c), SR / 16000), np.arange(len(c)), c).astype(np.float32),
                              language=narr.get("lang", "es"), word_timestamps=True, initial_prompt=l["text"])
        ww = [w for s in seg for w in s.words if norm(w.word)]
        dur = len(c) / SR
        xs, ts, acc = [0.0], [ww[0].start if ww else 0.0], 0
        for w in ww:
            acc += len(norm(w.word))
            xs.append(acc)
            ts.append(min(w.end, dur))
        gw = l["text"].split()
        tot = sum(len(norm(g)) for g in gw) or 1
        scale = (xs[-1] or 1) / tot
        acc = 0
        for g in gw:
            n = len(norm(g))
            s0, s1 = np.interp(acc * scale, xs, ts), np.interp((acc + n) * scale, xs, ts)
            acc += n
            words.append({"line": i, "w": g, "start": round(li["start"] + float(s0), 3), "end": round(li["start"] + max(float(s1), float(s0) + 0.03), 3)})

rel = os.path.relpath(wav, A).replace("\\", "/")
json.dump({"voice_wav": rel, "duration": round(t, 3), "lines": lines, "words": words, "engine": "fish", "voice": voice.get("name"),
           "blocks": len(narr["lines"]), "cache_hits": hits, "chars_sent": sent},
          open(os.path.join(d, "timing.json"), "w", encoding="utf-8"), ensure_ascii=False, indent=1)
gl = os.path.join(d, "fish_generaciones.json")
hist = json.load(open(gl, encoding="utf-8")) if os.path.exists(gl) else []
if log:
    import datetime
    hist.append({"fecha_utc": datetime.datetime.now(datetime.UTC).strftime("%Y-%m-%d %H:%M:%S"), "voz": voice.get("name"),
                 "lineas": log, "caracteres": sent})
    json.dump(hist, open(gl, "w", encoding="utf-8"), ensure_ascii=False, indent=1)
nw = len(words)
print(f"TTS_OK {t:.1f} s · {nw} palabras · {nw / t:.2f} pal/s · caché {hits}/{len(clips)} · {sent} caracteres enviados")
