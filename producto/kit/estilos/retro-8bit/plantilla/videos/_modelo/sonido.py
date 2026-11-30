"""Modelo: sonido del video retro. Lee props.json (los mismos tiempos que la imagen), pone la música 8-bit y los efectos
de videojuego (tools/chip.py) y hace el máster (voz + música + efectos) a −14 LUFS.
Uso (desde la carpeta de la plantilla): python -X utf8 videos/NNN_tema/sonido.py [--animo=alegre|tension|epica] [--sin-musica]"""
import json
import os
import subprocess
import sys

import numpy as np

D = os.path.dirname(os.path.abspath(__file__))
A = os.path.dirname(os.path.dirname(D))
sys.path.insert(0, os.path.join(A, "tools"))
import chip  # noqa: E402

opt = dict((a[2:].split("=", 1) + [""])[:2] for a in sys.argv[1:] if a.startswith("--"))
P = json.load(open(os.path.join(D, "props.json"), encoding="utf-8"))
e, q, off = P["escenas"], P["cues"], P["offset"]
dur = P["durationInFrames"] / P["fps"]
AUD = os.path.join(D, "audio")
FF = ["ffmpeg", "-v", "error", "-y"]

# 1) efectos: uno por cosa que pasa en pantalla, en su segundo exacto (los mismos cues que usa la escena).
#    Efectos: blip, moneda, salto, nivel, gameover, dano, alarma, inicio, poder, explosion (tools/chip.py).
EVENTOS = [
    (0.0, "inicio"),                 # primer fotograma: siempre suena algo en los 2 primeros segundos
    # (q["moneda1"], "moneda"),      # ejemplo: el protagonista agarra una moneda
    # (q["golpe"], "dano"),
    (e[-1] + 0.2, "nivel"),          # entra la pantalla de cierre
]
capa = np.zeros(int(dur * chip.SR))
for t, nombre in EVENTOS:
    chip.add(capa, chip.EFECTOS[nombre](), t, 0.7)
ruta_sfx = os.path.join(AUD, "sfx.wav")
chip.guardar(ruta_sfx, capa * 0.8)

# 2) música 8-bit (propia), del largo del video
ruta_mus = os.path.join(AUD, "musica.wav")
chip.guardar(ruta_mus, chip.musica(dur, opt.get("animo") or "alegre") * 0.8)


def lufs(path):
    o = subprocess.run(["ffmpeg", "-hide_banner", "-nostats", "-i", path, "-af", "loudnorm=print_format=json", "-f", "null", "-"],
                       capture_output=True, text=True).stderr
    j = json.loads(o[o.rindex("{"):o.rindex("}") + 1])
    return float(j["input_i"]), float(j["input_tp"])


# 3) voz con su desfase; música 14 LU por debajo y agachada cuando hablan; efectos 6 LU por debajo
voz = os.path.join(AUD, "voz_off.wav")
subprocess.run(FF + ["-i", os.path.join(AUD, "voz.wav"), "-af", f"adelay={int(off * 1000)}:all=1,apad=whole_dur={dur:.3f}",
                     "-ar", "48000", "-ac", "1", voz], check=True)
lv = lufs(voz)[0]
gm = (lv - 14.0) - lufs(ruta_mus)[0]
gs = (lv - 6.0) - lufs(ruta_sfx)[0]
pre = os.path.join(AUD, "premaster.wav")
musica = "" if "sin-musica" in opt else f"[2:a]volume={gm:.2f}dB[m0];[m0][sc]sidechaincompress=threshold=0.035:ratio=2.5:attack=30:release=500[m];"
subprocess.run(FF + ["-i", voz, "-i", ruta_sfx, "-i", ruta_mus, "-filter_complex",
                     ("[0:a]asplit=2[v][sc];" if musica else "[0:a]anull[v];") + musica + f"[1:a]volume={gs:.2f}dB[s];"
                     + ("[v][s][m]amix=inputs=3" if musica else "[v][s]amix=inputs=2") + ":normalize=0:duration=first[a]",
                     "-map", "[a]", "-c:a", "pcm_s24le", pre], check=True)
medido = lufs(pre)[0]
master = os.path.join(AUD, "master.wav")
subprocess.run(FF + ["-i", pre, "-af", f"atrim=0:{dur:.3f},volume={-14.0 - medido:.2f}dB,aresample=192000,"
                     "alimiter=limit=0.84:attack=1:release=60:level=false,aresample=48000", "-ac", "2", "-c:a", "pcm_s24le", master], check=True)
os.remove(pre)
li, tp = lufs(master)
print(f"[mezcla] máster {li:.1f} LUFS · pico {tp:.1f} dBTP · {dur:.1f} s · {len(EVENTOS)} efectos")
