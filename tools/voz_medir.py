"""Mide muestras de voz sin oírlas: tono (grave o no), ritmo y si el acento distingue z/c de s (España).
Uso: python -I -X utf8 tools/voz_medir.py carpeta_frase carpeta_acento
- carpeta_frase: mp3 de una frase normal por voz (tono y duración).
- carpeta_acento: mp3 de «Cinco. Zapato. Cena. Zona. Siete. Sopa. Seda. Sola.» por voz.
  En España las cuatro primeras empiezan con /θ/ (aire suave) y las cuatro últimas con /s/ (silbido fuerte en agudos).
  Si las dos mitades silban igual, la voz sesea (acento latino)."""
import os
import subprocess
import sys

import numpy as np

SR = 22050


def leer(path):
    raw = subprocess.run(["ffmpeg", "-v", "error", "-i", path, "-ac", "1", "-ar", str(SR), "-f", "f32le", "-"],
                         capture_output=True, check=True).stdout
    return np.frombuffer(raw, np.float32)


def tono(x):
    import librosa
    f0, voiced, _ = librosa.pyin(x, fmin=55, fmax=320, sr=SR, frame_length=2048)
    f0 = f0[~np.isnan(f0)]
    return (float(np.median(f0)), float(np.percentile(f0, 10)), float(np.percentile(f0, 90))) if len(f0) else (0, 0, 0)


def trozos(x, min_sil=0.16, umbral_db=-38):
    """Corta por silencios: devuelve (ini, fin) en muestras de cada palabra."""
    hop = int(0.01 * SR)
    rms = np.array([np.sqrt(np.mean(x[i:i + hop] ** 2) + 1e-12) for i in range(0, len(x) - hop, hop)])
    db = 20 * np.log10(rms / (rms.max() + 1e-12))
    act = db > umbral_db
    segs, ini, sil = [], None, 0
    for i, a in enumerate(act):
        if a:
            if ini is None:
                ini = i
            sil = 0
        elif ini is not None:
            sil += 1
            if sil * 0.01 >= min_sil:
                segs.append((ini * hop, (i - sil + 1) * hop))
                ini, sil = None, 0
    if ini is not None:
        segs.append((ini * hop, len(x)))
    return [s for s in segs if (s[1] - s[0]) / SR > 0.12]


def silbido(x):
    """Energía en 4-10 kHz frente al total (dB) y centroide (Hz) del arranque de la palabra."""
    w = x * np.hanning(len(x))
    sp = np.abs(np.fft.rfft(w)) ** 2
    fr = np.fft.rfftfreq(len(w), 1 / SR)
    alto = sp[(fr >= 4000) & (fr <= 10000)].sum()
    tot = sp[fr >= 150].sum() + 1e-12
    return 10 * np.log10(alto / tot + 1e-12), float((fr * sp).sum() / (sp.sum() + 1e-12)), 10 * np.log10(alto + 1e-12)


_modelo = None


def palabras_whisper(path):
    """[(inicio_s, palabra_normalizada)] con faster-whisper small."""
    global _modelo
    import re
    from faster_whisper import WhisperModel
    _modelo = _modelo or WhisperModel("small", device="cpu", compute_type="int8")
    raw = subprocess.run(["ffmpeg", "-v", "error", "-i", path, "-ac", "1", "-ar", "16000", "-f", "f32le", "-"],
                         capture_output=True, check=True).stdout
    seg, _ = _modelo.transcribe(np.frombuffer(raw, np.float32), language="es", word_timestamps=True,
                                initial_prompt="Cinco. Zapato. Cena. Zona. Siete. Sopa. Seda. Sola.")
    return [(w.start, re.sub(r"[^a-záéíóúñ]", "", w.word.lower())) for s in seg for w in s.words]


frase_dir, acento_dir = sys.argv[1], sys.argv[2]
print(f"{'voz':26s} {'tono Hz':>8s} {'p10-p90':>10s} {'dur s':>6s} | {'palabras':>8s} {'agudos θ':>9s} {'agudos s':>9s} {'dif dB':>7s}  acento")
for f in sorted(os.listdir(frase_dir)):
    if not f.endswith(".mp3"):
        continue
    x = leer(os.path.join(frase_dir, f))
    med, p10, p90 = tono(x)
    linea = f"{f[:-4]:26s} {med:8.0f} {p10:4.0f}-{p90:<5.0f} {len(x) / SR:6.1f} | "
    pa = os.path.join(acento_dir, f)
    if os.path.exists(pa):
        y = leer(pa)
        segs = trozos(y)
        if len(segs) == 8:
            n = int(0.10 * SR)
            vals = [silbido(y[a:a + n])[2] for a, b in segs]
            th, ss = float(np.mean(vals[:4])), float(np.mean(vals[4:]))
            dif = ss - th
            veredicto = "ESPAÑA (distingue z/s)" if dif >= 8 else ("dudoso" if dif >= 4 else "sesea (latino)")
            linea += f"{len(segs):8d} {th:9.1f} {ss:9.1f} {dif:7.1f}  {veredicto}"
        else:
            # Plan B: whisper da el arranque de cada palabra.
            esper = ["cinco", "zapato", "cena", "zona", "siete", "sopa", "seda", "sola"]
            ws = palabras_whisper(pa)
            ini, k = [], 0
            for e in esper:
                while k < len(ws) and ws[k][1] != e:
                    k += 1
                if k < len(ws):
                    ini.append(ws[k][0])
                    k += 1
            if len(ini) == 8:
                n = int(0.10 * SR)
                vals = [silbido(y[max(0, int(t * SR) - int(0.01 * SR)):][:n])[2] for t in ini]
                th, ss = float(np.mean(vals[:4])), float(np.mean(vals[4:]))
                dif = ss - th
                veredicto = "ESPAÑA (distingue z/s)" if dif >= 8 else ("dudoso" if dif >= 4 else "sesea (latino)")
                linea += f"{'8w':>8s} {th:9.1f} {ss:9.1f} {dif:7.1f}  {veredicto}"
            else:
                linea += f"{len(ini):8d}  (no pude ubicar las 8 palabras: {' '.join(w for _, w in ws)})"
    print(linea, flush=True)
