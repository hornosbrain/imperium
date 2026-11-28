"""Cama musical original de Imperium: piano de fieltro lento + colchón oscuro, Do menor, 64 BPM.
Hecha con notas de earshot (sonidos/musica/notas) y síntesis propia: sin derechos de terceros.
Uso: python -I -X utf8 tools/cama_piano.py salida.wav duracion_s [--final=62.7] [--semilla=7]
--final = segundo donde cae el último acorde (el logo); después no entran notas nuevas."""
import os
import sys

import numpy as np
import soundfile as sf
from scipy.signal import butter, fftconvolve, sosfilt

SR = 48000
A = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
NOTAS = os.path.join(A, "sonidos", "musica", "notas")
args = [a for a in sys.argv[1:] if not a.startswith("--")]
opt = dict(a[2:].split("=", 1) for a in sys.argv[1:] if a.startswith("--") and "=" in a)
salida, dur = args[0], float(args[1])
final = float(opt.get("final", dur - 3.0))
rng = np.random.default_rng(int(opt.get("semilla", 7)))
BPM = 64.0
BEAT = 60.0 / BPM
N = int((dur + 4.0) * SR)

_cache = {}


def nota(nombre, baja=False):
    """Nota estéreo; baja=True la deja una octava abajo (más lenta y oscura, como cinta)."""
    k = (nombre, baja)
    if k not in _cache:
        x, _ = sf.read(os.path.join(NOTAS, nombre + ".wav"), dtype="float32", always_2d=True)
        if x.shape[1] == 1:
            x = np.repeat(x, 2, axis=1)
        if baja:
            idx = np.arange(0, len(x) - 1, 0.5)
            i0 = idx.astype(int)
            f = (idx - i0)[:, None]
            x = x[i0] * (1 - f) + x[np.minimum(i0 + 1, len(x) - 1)] * f
        _cache[k] = x.astype(np.float32)
    return _cache[k]


def lp(x, hz, orden=2):
    return sosfilt(butter(orden, hz, btype="low", fs=SR, output="sos"), x, axis=0).astype(np.float32)


def hp(x, hz, orden=2):
    return sosfilt(butter(orden, hz, btype="high", fs=SR, output="sos"), x, axis=0).astype(np.float32)


# Progresión de 4 compases: Cm(add9) · La♭maj7 · Mi♭maj7 · Si♭(add9)
COMPASES = [
    dict(bajo="C3", tonos=["G3", "Ds4", "D4", "G4"], pad=[130.81, 155.56, 196.00], sub=65.41),
    dict(bajo="Gs3", tonos=["Ds3", "C4", "G4", "Ds4"], pad=[103.83, 130.81, 155.56], sub=51.91),
    dict(bajo="Ds3", tonos=["As3", "G4", "D4", "F4"], pad=[155.56, 196.00, 233.08], sub=77.78),
    dict(bajo="As3", tonos=["F3", "D4", "C4", "F4"], pad=[116.54, 146.83, 174.61], sub=58.27),
]
PATRONES = [[0, 1, 2, 3], [0, 1.5, 2, 3.5], [0, 1, 2.5, 3], [0.5, 1.5, 2, 3]]

piano = np.zeros((N, 2), np.float32)
pad = np.zeros((N, 2), np.float32)


def poner(buf, x, t, g):
    i0 = int(max(0, t) * SR)
    n = min(len(x), len(buf) - i0)
    if n > 0:
        buf[i0:i0 + n] += x[:n] * g


def tri(f, t, fase):
    """Onda suave (fundamental + 2 armónicos impares bajitos)."""
    w = 2 * np.pi * f * t + fase
    return np.sin(w) + np.sin(3 * w) / 9 + np.sin(5 * w) / 25


n_comp = int(np.ceil(dur / (4 * BEAT))) + 1
for c in range(n_comp):
    t0 = c * 4 * BEAT
    cp = COMPASES[c % 4]
    vuelta = c // 4
    # colchón: dura un compás y se solapa con el siguiente
    largo = int((4 * BEAT + 1.8) * SR)
    tt = np.arange(largo) / SR
    env = np.minimum(1, tt / 1.6) ** 2 * np.minimum(1, (tt[-1] - tt) / 1.8) ** 2
    capa = np.zeros((largo, 2), np.float32)
    for f in cp["pad"]:
        for ch, det in ((0, -3.2), (1, 3.4)):
            capa[:, ch] += tri(f * 2 ** (det / 1200), tt, rng.uniform(0, 6.28)) + 0.6 * tri(f * 2 ** (-det / 1200), tt, rng.uniform(0, 6.28))
    capa *= (env * 0.05)[:, None]
    sub = (np.sin(2 * np.pi * cp["sub"] * tt) * env * 0.16)[:, None]
    if t0 < final + 0.5:
        poner(pad, capa + sub, t0, 1.0)
    # piano
    if t0 > final - 0.2:
        continue
    pat = PATRONES[(c + vuelta) % len(PATRONES)]
    poner(piano, nota(cp["bajo"], baja=True), t0 + rng.normal(0, 0.008), 0.62)
    for tono, b, v in zip(cp["tonos"], pat, (0.5, 0.42, 0.52, 0.38)):
        t = t0 + b * BEAT + rng.normal(0, 0.012)
        if t < final - 0.25:
            poner(piano, nota(tono), t, v * rng.uniform(0.86, 1.1))
    if vuelta % 2 == 1 and c % 4 in (1, 3) and t0 + 3.5 * BEAT < final - 0.25:
        poner(piano, nota("C5" if c % 4 == 1 else "As4"), t0 + 3.5 * BEAT, 0.24)

# acorde final (Do menor) en el logo
for nombre, baja, g in (("C3", True, 0.7), ("G3", False, 0.5), ("Ds4", False, 0.46), ("C5", False, 0.3)):
    poner(piano, nota(nombre, baja), final + rng.normal(0, 0.006), g)

piano = lp(piano, 4200)
seco = piano + lp(pad, 950, 4)

# reverb: respuesta sintética (ruido que decae), 3,2 s
t = np.arange(int(3.4 * SR)) / SR
ir = rng.standard_normal((len(t), 2)).astype(np.float32) * np.exp(-t * 6.9 / 3.2)[:, None]
ir = hp(lp(ir, 5200), 220)
ir[: int(0.022 * SR)] = 0
ir /= np.sqrt((ir ** 2).sum(axis=0, keepdims=True))
moj = np.stack([fftconvolve(seco[:, ch], ir[:, ch])[:N] for ch in (0, 1)], axis=1).astype(np.float32)
mix = seco * 0.8 + moj * 0.55

# textura de vinilo: chasquidos sueltos y un soplo muy bajo
clicks = np.zeros((N, 2), np.float32)
for i in rng.integers(0, N - 10, int(dur * 5)):
    clicks[i, rng.integers(0, 2)] += rng.uniform(0.2, 1.0) * rng.choice((-1, 1))
mix += hp(lp(clicks, 6000), 900) * 0.012
mix += lp(rng.standard_normal((N, 2)).astype(np.float32), 3500) * 0.0009

mix = hp(mix, 35)
n_out = int(dur * SR)
mix = mix[:n_out]
fo = int(2.4 * SR)
mix[-fo:] *= np.linspace(1, 0, fo)[:, None] ** 2
mix *= 0.5 / max(1e-6, float(np.abs(mix).max()))
sf.write(salida, mix, SR, subtype="PCM_24")
print(f"cama: {dur:.1f} s · {n_comp} compases · acorde final en {final:.2f} s · pico {20 * np.log10(np.abs(mix).max()):.1f} dBFS")
