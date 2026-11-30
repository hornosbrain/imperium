"""Sonido de videojuego viejo, sintetizado (ondas cuadradas, triangular escalonada y ruido): música y efectos propios,
sin derechos de nadie. Lo usa videos/NNN/sonido.py. Prueba rápida: python -X utf8 tools/chip.py → out/chip_prueba.wav"""
import numpy as np

SR = 48000
rng = np.random.default_rng(3)


def env(n, a=0.003, d=0.15):
    t = np.arange(n) / SR
    return np.minimum(1, t / a) * np.exp(-t / d)


def add(buf, sig, t0, g=1.0):
    i = int(t0 * SR)
    if i >= len(buf) or i < 0:
        return
    sig = sig[:len(buf) - i]
    buf[i:i + len(sig)] += g * sig


def hz(n):
    return 440 * 2 ** ((n - 69) / 12)


def cuad(freq, dur, duty=0.5, d=None):
    n = int(dur * SR); ph = (np.arange(n) * freq / SR) % 1
    return np.where(ph < duty, 1.0, -1.0) * env(n, 0.002, d or dur * 0.6)


def triang(freq, dur):
    n = int(dur * SR); ph = (np.arange(n) * freq / SR) % 1
    x = 4 * np.abs(ph - 0.5) - 1
    return np.round(x * 7) / 7 * env(n, 0.003, dur * 0.7)  # escalonada, como el canal triangular de las consolas


def ruido8(dur, d, paso=6):
    n = int(dur * SR); nz = np.repeat(rng.uniform(-1, 1, n // paso + 1), paso)[:n]
    return nz * env(n, 0.001, d)


# ---------- efectos ----------
def blip(): return cuad(660, 0.05, 0.5, 0.03) * 0.6


def moneda():
    out = np.zeros(int(0.5 * SR)); add(out, cuad(988, 0.08, 0.5, 0.06), 0, 0.5); add(out, cuad(1319, 0.38, 0.5, 0.16), 0.08, 0.5); return out


def salto():
    n = int(0.18 * SR); f = np.linspace(280, 900, n); ph = np.cumsum(f) / SR
    return np.where(ph % 1 < 0.5, 1.0, -1.0) * env(n, 0.002, 0.12) * 0.5


def nivel():  # arpegio que sube
    out = np.zeros(int(0.9 * SR))
    for k, m in enumerate([72, 76, 79, 84, 79, 84]):
        add(out, cuad(hz(m), 0.11 if k < 5 else 0.35, 0.25, 0.09 if k < 5 else 0.2), k * 0.085, 0.5)
    return out


def gameover():  # notas tristes que bajan
    out = np.zeros(int(1.7 * SR))
    for k, m in enumerate([67, 66, 63, 60, 55]):
        add(out, cuad(hz(m), 0.3 if k < 4 else 0.6, 0.5, 0.22 if k < 4 else 0.4), k * 0.26, 0.5); add(out, triang(hz(m - 12), 0.3), k * 0.26, 0.4)
    return out


def dano():  # golpe: cuadrada que cae + ruido
    n = int(0.25 * SR); f = np.linspace(400, 70, n); ph = np.cumsum(f) / SR
    return (np.where(ph % 1 < 0.5, 1.0, -1.0) * 0.5 + ruido8(0.25, 0.08, 8)[:n] * 0.6) * env(n, 0.001, 0.1)


def alarma():  # jefe final: dos tonos que alternan
    out = np.zeros(int(1.1 * SR))
    for k in range(6):
        add(out, cuad(520 if k % 2 else 392, 0.16, 0.5, 0.2), k * 0.17, 0.45)
    return out


def inicio():  # «press start»
    out = np.zeros(int(0.7 * SR))
    for k, m in enumerate([76, 79, 88]):
        add(out, cuad(hz(m), 0.1 if k < 2 else 0.4, 0.25, 0.08 if k < 2 else 0.2), k * 0.09, 0.5)
    return out


def poder():  # power-up: barrido que sube con trino
    n = int(0.6 * SR); t = np.arange(n) / SR; f = 300 * 2 ** (t * 4) * (1 + 0.04 * np.sign(np.sin(2 * np.pi * 30 * t)))
    return np.where((np.cumsum(f) / SR) % 1 < 0.25, 1.0, -1.0) * env(n, 0.002, 0.35) * 0.45


def explosion():
    return ruido8(0.9, 0.3, 14) * 0.9


EFECTOS = {f.__name__: f for f in (blip, moneda, salto, nivel, gameover, dano, alarma, inicio, poder, explosion)}

# ---------- música: 4 compases que se repiten (bajo triangular, batería de ruido, melodía cuadrada y arpegio rápido) ----------
ACORDES = {
    "alegre": [(48, [64, 67, 72]), (45, [64, 69, 72]), (53, [65, 69, 72]), (55, [67, 71, 74])],   # Do La- Fa Sol
    "tension": [(45, [60, 64, 69]), (41, [60, 65, 69]), (43, [62, 67, 71]), (40, [59, 64, 68])],  # La- Fa Sol Mi
    "epica": [(50, [62, 65, 69]), (46, [62, 65, 70]), (48, [64, 67, 72]), (45, [61, 64, 69])],    # Re- Sib Do La
}
RIFF = [[2, 1, 0, 1, 2, 2, 1, 0], [0, 1, 2, 1, 0, 2, 1, 2], [2, 2, 1, 0, 1, 2, 1, 0], [0, 2, 1, 2, 0, 1, 2, 2]]


def musica(dur, animo="alegre", bpm=138):
    beat = 60 / bpm; mus = np.zeros(int((dur + 2) * SR)); t = 0.0; bar = 0; acordes = ACORDES[animo]
    while t < dur + 1:
        root, arp = acordes[bar % 4]
        for b in range(4):
            tb = t + b * beat
            add(mus, triang(hz(root - 12 if b in (0, 2) else root - 5), beat * 0.45), tb, 0.55)
            add(mus, triang(hz(root - 12), beat * 0.2), tb + beat * 0.5, 0.4)
            if b in (0, 2):
                n = int(0.12 * SR); tt = np.arange(n) / SR
                add(mus, np.sign(np.sin(2 * np.pi * np.cumsum(150 * np.exp(-tt * 30) + 50) / SR)) * env(n, 0.001, 0.05), tb, 0.35)  # bombo
            if b in (1, 3):
                add(mus, ruido8(0.12, 0.04, 4), tb, 0.3)  # caja
            for s8 in range(2):
                add(mus, ruido8(0.03, 0.008, 2), tb + s8 * beat / 2, 0.12)  # charles
                add(mus, cuad(hz(arp[RIFF[bar % 4][b * 2 + s8]] + 12), beat * 0.42, 0.25), tb + s8 * beat / 2, 0.22)  # melodía
            for s16 in range(4):
                add(mus, cuad(hz(arp[s16 % 3]), beat * 0.2, 0.125), tb + s16 * beat / 4, 0.07)  # arpegio de fondo
        t += 4 * beat; bar += 1
    mus = mus[:int(dur * SR)]; fade = int(1.5 * SR); mus[-fade:] *= np.linspace(1, 0, fade)
    return mus / (np.abs(mus).max() + 1e-9)


def guardar(path, x):
    import wave
    x = np.clip(x, -1, 1)
    with wave.open(path, "w") as w:
        w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR); w.writeframes((x * 32767).astype(np.int16).tobytes())


if __name__ == "__main__":
    import os
    os.makedirs("out", exist_ok=True)
    x = musica(8.0) * 0.4
    for i, n in enumerate(EFECTOS):
        add(x, EFECTOS[n](), 0.3 + i * 0.75, 0.6)
    assert np.abs(x).max() > 0.1 and len(x) == 8 * SR
    guardar("out/chip_prueba.wav", x / np.abs(x).max() * 0.9)
    print("out/chip_prueba.wav:", ", ".join(EFECTOS))
