"""L01 · recopilación larga: voz Fish de cada línea (gancho, tarjetas, capítulos sin voz y final).
Una petición por línea, con caché por texto+voz (si cambias una línea, solo se paga esa).
Escribe audio/lineas/<id>.wav (recortadas, 48 kHz mono) y voz.json con la duración de cada una.
Avisa si una línea de capítulo no cabe en su pantalla. La clave nunca se imprime.
Uso (desde imperium): python -I -X utf8 videos/L01_seis_reglas/voz.py"""
import hashlib
import json
import os
import subprocess
import urllib.request

import numpy as np

D = os.path.dirname(os.path.abspath(__file__))
A = os.path.dirname(os.path.dirname(D))
G = json.load(open(os.path.join(D, "guion.json"), encoding="utf-8"))
V = G["voice"]
CACHE = os.path.join(D, "voice_cache")
LIN = os.path.join(D, "audio", "lineas")
os.makedirs(CACHE, exist_ok=True)
os.makedirs(LIN, exist_ok=True)
SR = 48000
KEY = None


def fish(text, path):
    global KEY
    KEY = KEY or open(r"C:\Users\Gabi\fish.txt", encoding="utf-8-sig").read().strip()
    body = {"text": text, "reference_id": V["voice_id"], "format": "wav", "sample_rate": 44100, "normalize": True,
            "temperature": V["temperature"], "top_p": V["top_p"]}
    req = urllib.request.Request("https://api.fish.audio/v1/tts", data=json.dumps(body).encode(), headers={
        "Authorization": "Bearer " + KEY, "Content-Type": "application/json", "model": V["model"]})
    open(path, "wb").write(urllib.request.urlopen(req, timeout=180).read())


def linea(lid, text):
    h = hashlib.sha1(json.dumps([text, V["voice_id"], V["model"], V["temperature"], V["top_p"]], ensure_ascii=False).encode()).hexdigest()[:16]
    p = os.path.join(CACHE, f"{lid}_{h}.wav")
    if not os.path.exists(p):
        fish(text, p)
        print("fish", lid, len(text), "caracteres", flush=True)
    out = os.path.join(LIN, f"{lid}.wav")
    af = ("silenceremove=start_periods=1:start_threshold=-45dB:start_silence=0.02,areverse,"
          "silenceremove=start_periods=1:start_threshold=-45dB:start_silence=0.06,areverse")
    subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", p, "-af", af, "-ac", "1", "-ar", str(SR), "-c:a", "pcm_s16le", out], check=True)
    raw = subprocess.run(["ffmpeg", "-v", "error", "-i", out, "-f", "f32le", "-"], capture_output=True, check=True).stdout
    return round(len(np.frombuffer(raw, np.float32)) / SR, 3)


dur = {}
for g in G["gancho"]:
    dur[g["id"]] = linea(g["id"], g["text"])
for c in G["capitulos"]:
    dur[f"K{c['n']}"] = linea(f"K{c['n']}", c["text"])
    for i, t in enumerate(c.get("lineas", [])):
        dur[f"C{c['n']}_{i:02d}"] = linea(f"C{c['n']}_{i:02d}", t)
for f in G["final"]:
    dur[f["id"]] = linea(f["id"], f["text"])
json.dump(dur, open(os.path.join(D, "voz.json"), "w", encoding="utf-8"), indent=1)

# ¿cabe cada línea en su pantalla? (entra 0,15 s después del corte y deja 0,15 s antes del siguiente)
LEAD = 0.15
for c in G["capitulos"]:
    if not c.get("lineas"):
        continue
    e = json.load(open(os.path.join(A, c["props"]), encoding="utf-8"))["escenas"]
    if c["n"] == 6:  # 006: una línea por bloque (gancho, 5 bloques, día 90, final)
        ini = e[:8]
        fin = e[1:9]
    else:
        ini = e[:len(c["lineas"])]
        fin = e[1:len(c["lineas"]) + 1]
    for i, (a, b) in enumerate(zip(ini, fin)):
        d = dur[f"C{c['n']}_{i:02d}"]
        hueco = b - a - LEAD - 0.15
        flag = "  <-- NO CABE" if d > hueco else ""
        print(f"C{c['n']}_{i:02d} {d:5.2f} s / {hueco:5.2f}{flag}")
print("total voz", round(sum(dur.values()), 1), "s")
