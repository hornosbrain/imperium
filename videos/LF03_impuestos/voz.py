"""LF03 Impuestos de los ricos · voz ElevenLabs «Gabo» (eleven_v3, elegida por Gabi el 07/12) de cada línea narrada de guiones/LF03_impuestos_ricos.md.
Lee el guion tal cual: salta títulos, (VISUAL: …) y notas; quita marcas [ … ]. Una petición por línea, con caché por
texto+voz (si cambias una línea, solo se paga esa). Escribe audio/lineas/<id>.wav (recortadas, 48 kHz mono),
lineas.json (id, sección, texto, duración) y una pista corrida audio/voz_corrida.wav para escuchar.
Uso (desde imperium): python -I -X utf8 videos/LF03_impuestos/voz.py"""
import hashlib
import json
import os
import re
import subprocess
import urllib.request

import numpy as np

D = os.path.dirname(os.path.abspath(__file__))
A = os.path.dirname(os.path.dirname(D))
V = {"voice_id": "o0SveC0zgHFuCsEO3vHR", "model": "eleven_v3", "stability": 0.5, "similarity_boost": 0.75}  # Gabo (España, grave)
CACHE = os.path.join(D, "voice_cache")
LIN = os.path.join(D, "audio", "lineas")
os.makedirs(CACHE, exist_ok=True)
os.makedirs(LIN, exist_ok=True)
SR = 48000
GAP, GAP_SEC = 0.3, 0.9  # silencio entre líneas / entre secciones en la pista corrida (voz a tempo 1.0)


def lineas_del_guion():
    md = open(os.path.join(A, "guiones", "LF03_impuestos_ricos.md"), encoding="utf-8").read()
    md = md.split("## Guion", 1)[1].split("## Notas", 1)[0]
    out, sec, n = [], -1, 0
    for raw in md.splitlines():
        t = raw.strip()
        if t.startswith("### "):
            sec, n = sec + 1, 0
            continue
        if not t or t.startswith("(") or t.startswith("#"):
            continue
        t = re.sub(r"\s*\[[^\]]*\]", "", t).strip()
        if t:
            out.append({"id": f"S{sec}_{n:02d}", "sec": sec, "text": t})
            n += 1
    return out


KEY = None


def tts(text, path):
    global KEY
    KEY = KEY or open(r"C:\Users\Gabi\elevenlabs.txt", encoding="utf-8-sig").read().strip()
    body = {"text": text, "model_id": V["model"], "voice_settings": {"stability": V["stability"], "similarity_boost": V["similarity_boost"]}}
    req = urllib.request.Request(f"https://api.elevenlabs.io/v1/text-to-speech/{V['voice_id']}?output_format=mp3_44100_128",
                                 data=json.dumps(body).encode(), headers={"xi-api-key": KEY, "Content-Type": "application/json"})
    open(path, "wb").write(urllib.request.urlopen(req, timeout=180).read())


def pcm(path):
    raw = subprocess.run(["ffmpeg", "-v", "error", "-i", path, "-f", "f32le", "-"], capture_output=True, check=True).stdout
    return np.frombuffer(raw, np.float32)


def linea(lid, text):
    h = hashlib.sha1(json.dumps([text, V], ensure_ascii=False, sort_keys=True).encode()).hexdigest()[:16]
    p = os.path.join(CACHE, f"{lid}_{h}.mp3")
    if not os.path.exists(p):
        tts(text, p)
        print("el", lid, len(text), "caracteres", flush=True)
    out = os.path.join(LIN, f"{lid}.wav")
    af = ("silenceremove=start_periods=1:start_threshold=-45dB:start_silence=0.02,areverse,"
          "silenceremove=start_periods=1:start_threshold=-45dB:start_silence=0.06,areverse")
    subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", p, "-af", af, "-ac", "1", "-ar", str(SR), "-c:a", "pcm_s16le", out], check=True)
    return out


if __name__ == "__main__":
    L = lineas_del_guion()
    assert L and L[0]["text"].startswith("En el año 2007"), "el guion no se leyó bien"
    pista, t, prev = [], 0.0, None
    for l in L:
        x = pcm(linea(l["id"], l["text"]))
        if prev is not None:
            g = GAP_SEC if l["sec"] != prev else GAP
            pista.append(np.zeros(int(g * SR), np.float32)); t += g
        l["t0"], l["dur"] = round(t, 3), round(len(x) / SR, 3)
        pista.append(x); t += len(x) / SR; prev = l["sec"]
    json.dump(L, open(os.path.join(D, "lineas.json"), "w", encoding="utf-8"), ensure_ascii=False, indent=1)
    y = np.concatenate(pista)
    subprocess.run(["ffmpeg", "-v", "error", "-y", "-f", "f32le", "-ar", str(SR), "-ac", "1", "-i", "-", "-c:a", "pcm_s16le",
                    os.path.join(D, "audio", "voz_corrida.wav")], input=y.tobytes(), check=True)
    print(len(L), "líneas · total", round(t / 60, 2), "min")
