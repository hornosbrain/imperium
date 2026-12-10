"""Efectos con el banco de la skill /sonido (CC0, sin créditos): elige sin repetir seguido (elegir.py), clava cada
archivo por su pico_ms, lo nivela por familia y lo panea por su x. Devuelve un WAV estéreo de 48 kHz.
Uso: import sfx_banco; sfx_banco.mezclar([(t, "transicion", {"x": 540}), ...], dur, "sfx.wav")"""
import csv
import subprocess
import sys

import numpy as np

SK = r"C:/Users/Gabi/.claude/skills/sonido"
sys.path.insert(0, SK)
import elegir  # noqa: E402

SR = 48000
# nivel objetivo de cada familia (LUFS del archivo tras la ganancia): pops bajos, golpes y remates más arriba
NIVEL = {"aparece": -31, "click": -31, "cuenta": -32, "tecleo": -32, "transicion": -27, "transicion_lenta": -27,
         "ui_ok": -29, "revelacion": -27, "brillo": -28, "antes_clave": -28, "peso": -24, "boom": -23,
         "error": -28, "digital": -28, "foto": -28, "pagina": -29, "cierre": -22, "fallo_comico": -24}
LUFS = {}
with open(f"{SK}/banco/indice.csv", encoding="utf-8") as f:
    for r in csv.DictReader(f, delimiter=";"):
        LUFS[r["archivo"]] = float(r["loudness_lufs"].replace(",", "."))


def leer(ruta):
    raw = subprocess.run(["ffmpeg", "-v", "error", "-i", ruta, "-f", "f32le", "-ac", "1", "-ar", str(SR), "-"],
                         capture_output=True, check=True).stdout
    return np.frombuffer(raw, dtype=np.float32)


def mezclar(eventos, dur, salida):
    # momento "propio": un archivo hecho con earshot ({"ruta", "pico" s, "nivel" LUFS}); earshot lo deja a −14 LUFS
    cues = [{"t": t, "momento": m, **o} for t, m, o in eventos if m != "propio"]
    elegidos = elegir.elegir(cues, elegir.banco())
    for t, m, o in eventos:
        if m == "propio":
            LUFS[o["ruta"]] = -14.0
            elegidos.append({"t": t, "momento": "propio", "archivo": o["ruta"], **o, "inicio": max(0, t - o.get("pico", 0))})
    elegidos.sort(key=lambda c: c["t"])
    out = np.zeros((int(dur * SR) + SR, 2), dtype=np.float32)
    for c in elegidos:
        x = leer(c["ruta"]) * 10 ** ((c.get("nivel", NIVEL.get(c["momento"], -26)) - LUFS[c["archivo"]] + c.get("db", 0)) / 20)
        p = (c.get("x", 540) / 1080 - 0.5) * 0.7  # pan suave ±0,35
        a = np.pi / 4 * (1 + p)
        i = int(c["inicio"] * SR)
        x = x[:len(out) - i]
        out[i:i + len(x), 0] += x * np.cos(a)
        out[i:i + len(x), 1] += x * np.sin(a)
    out = out[:int(dur * SR)]
    seguidos = [a["archivo"] for a, b in zip(elegidos, elegidos[1:]) if a["archivo"] == b["archivo"]]
    assert not seguidos, f"repite seguido: {seguidos}"
    pcm = (np.clip(out, -1, 1) * 32767).astype(np.int16).tobytes()
    subprocess.run(["ffmpeg", "-v", "error", "-y", "-f", "s16le", "-ar", str(SR), "-ac", "2", "-i", "-", salida],
                   input=pcm, check=True)
    return elegidos
