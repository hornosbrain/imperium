"""Mide tempo y tonalidad aproximada de una pista (para buscar música parecida).
Uso: python -I -X utf8 tools/musica_medir.py pista1.wav [pista2.wav ...]"""
import sys

import librosa
import numpy as np

NOTAS = ["Do", "Do#", "Re", "Re#", "Mi", "Fa", "Fa#", "Sol", "Sol#", "La", "La#", "Si"]
MAYOR = np.array([6.35, 2.23, 3.48, 2.33, 4.38, 4.09, 2.52, 5.19, 2.39, 3.66, 2.29, 2.88])
MENOR = np.array([6.33, 2.68, 3.52, 5.38, 2.60, 3.53, 2.54, 4.75, 3.98, 2.69, 3.34, 3.17])

for p in sys.argv[1:]:
    y, sr = librosa.load(p, sr=22050, mono=True, offset=2.0, duration=58.0)
    tempo, _ = librosa.beat.beat_track(y=y, sr=sr)
    tempo = float(np.atleast_1d(tempo)[0])
    chroma = librosa.feature.chroma_cqt(y=y, sr=sr).mean(axis=1)
    mejor = max(((np.corrcoef(np.roll(perfil, i), chroma)[0, 1], NOTAS[i], modo)
                 for i in range(12) for perfil, modo in ((MAYOR, "mayor"), (MENOR, "menor"))), key=lambda t: t[0])
    cent = float(librosa.feature.spectral_centroid(y=y, sr=sr).mean())
    onset = librosa.onset.onset_strength(y=y, sr=sr)
    print(f"{p.split('/')[-1]}: tempo ~{tempo:.0f} BPM · tonalidad ~{mejor[1]} {mejor[2]} (r={mejor[0]:.2f}) · brillo {cent:.0f} Hz · pulso {float(onset.std() / (onset.mean() + 1e-9)):.2f}", flush=True)
