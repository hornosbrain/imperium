"""001 · Ley 01: sonido. Lee props.json (los mismos tiempos que la imagen), coloca los efectos con la skill
diseno-sonido, genera la cama de piano y hace el máster (voz + efectos + música) a −14 LUFS.
Uso (desde la carpeta imperium): python -X utf8 videos/001_primeros_10000/sonido.py"""
import json
import os
import subprocess
import sys

D = os.path.dirname(os.path.abspath(__file__))
A = os.path.dirname(os.path.dirname(D))
os.chdir(A)  # la skill busca ./sonidos
sys.path.insert(0, r"C:/Users/Gabi/.claude/skills/diseno-sonido/scripts")
import diseno  # noqa: E402

P = json.load(open(os.path.join(D, "props.json"), encoding="utf-8"))
e, q, off = P["escenas"], P["cues"], P["offset"]
dur = P["durationInFrames"] / P["fps"]
AUD = os.path.join(D, "audio")
FF = ["ffmpeg", "-v", "error", "-y"]
X = lambda x: x * 1.08  # noqa: E731  (x del escenario 0-1000 → 0-1080 para el estéreo)
lerp = lambda a, b, k: a + (b - a) * k  # noqa: E731

# 1) voz con su desfase inicial, 48 kHz
voz = os.path.join(AUD, "voz_off.wav")
subprocess.run(FF + ["-i", os.path.join(AUD, "voz.wav"), "-af", f"adelay={int(off * 1000)}:all=1,apad=whole_dur={dur:.3f}",
                     "-ar", "48000", "-ac", "1", voz], check=True)

# 2) momentos que se ven → efectos
ev = []


def add(t, papel, **o):
    ev.append((round(t, 3), papel, o))


add(0.0, "pantalla")                                   # primer fotograma
add(0.25, "pop", x=X(500))                             # píldora del título
add(2.4, "cifra", x=X(500))                            # el contador sube
add(e[1] + 0.2, "pantalla", x=X(600))                  # aparece el gráfico
add(q["diez"] + 0.6, "icono", x=X(390))                # punto «1 año»
add(q["cien"] + 1.2, "cifra", x=X(920))                # «100.000 €»
add(e[2] + 0.12, "pop", x=X(750))                      # calculadora
add(max(e[2] + 0.55, q["rinde"] - 0.75) + 0.05, "icono", x=X(750))  # «10 AÑOS»
add(e[3] + 0.75, "transicion")                         # la recta se dobla
add(e[4] + 0.2, "pantalla", x=X(190))                  # a oscuras
add(q["ciegas"], "pop", x=X(190))                      # «A CIEGAS»
for k, (c, x) in enumerate((("que", 440), ("quien", 650), ("pagar", 860))):
    add(q[c], "icono", x=X(x), paso=k)                 # las tres preguntas
add(e[5] + 0.15, "pop", x=X(275))                      # móvil
add(q["lanzas"], "pop", x=X(700))                      # botón LANZAR
for k in range(6):
    add(q["seis"] + 0.34 + k * 0.13, "secuencia", x=X(590 + k * 44), paso=k)  # seis monedas
add(q["noloes"] + 0.02, "exito", x=X(384))             # «NO LO ES»
for k, (c, x) in enumerate((("que8", 290), ("quien8", 500), ("pagan8", 710))):
    add(q[c] + 0.05, "icono", x=X(x), paso=k)          # tres vistos
t_sube = (e[8] + 0.35, q["diezmil"] + 0.1)
for i in range(6):
    add(lerp(t_sube[0], t_sube[1], (i + 1) / 6), "pop", x=X(275 + i * 90), paso=i)  # escalones
add(q["maquina"] - 0.05, "tension")                    # sube hasta la revelación
add(q["maquina"], "revelacion", x=X(500))              # «ERA UNA MÁQUINA»
for i in range(10):
    add(e[9] + lerp(0.55, (q["diezveces"] - e[9]) + 0.3, i / 9), "secuencia", x=X(486 + (i % 5) * 108), paso=i)  # ×1…×10
add(e[10] + 0.25, "pop", x=X(500))                     # «NO VA DE DINERO»
add(e[11] + 0.55, "icono", x=X(300))                   # el peón suelta la piedra
add(q["construir"] - 0.05, "pantalla", x=X(770))       # se enciende la máquina
add(q["construir"] + 1.2, "transicion")                # la piedra se va sola
add(q["fin"] + 0.1, "exito", x=X(300))                 # corona
tc = e[12]
for i in range(4):
    add(tc + (3 + i * 4 + 9) / 30, "pop", x=X(500 + (i - 1.5) * 110), paso=i)  # columnas del logo
add(tc + 1.6, "transicion")                            # se juntan en la I
add(tc + 3.1, "icono", x=X(500))                       # «LEY 02 · MAÑANA»

sfx = os.path.join(AUD, "sfx.wav")
informe = diseno.mezclar(ev, dur=dur, salida=sfx, voz=voz)
capa = os.path.join(AUD, "sfx.capa.wav")

# 3) cama de piano; el último acorde cae cuando salen las letras del logo
cama = os.path.join(AUD, "cama.wav")
subprocess.run([sys.executable, "-I", "-X", "utf8", os.path.join(A, "tools", "cama_piano.py"), cama, f"{dur:.3f}", f"--final={tc + 1.95:.3f}"], check=True)


def lufs(path):
    o = subprocess.run(["ffmpeg", "-hide_banner", "-nostats", "-i", path, "-af", "loudnorm=print_format=json", "-f", "null", "-"],
                       capture_output=True, text=True).stderr
    j = json.loads(o[o.rindex("{"):o.rindex("}") + 1])
    return float(j["input_i"]), float(j["input_tp"])


# 4) mezcla: música 13 LU por debajo de la voz y agachada un poco cuando hablan
lv, lm = lufs(voz)[0], lufs(cama)[0]
gm = (lv - 13.0) - lm
pre = os.path.join(AUD, "premaster.wav")
subprocess.run(FF + ["-i", voz, "-i", capa, "-i", cama, "-filter_complex",
                     "[0:a]aresample=48000,pan=stereo|c0=c0|c1=c0,asplit=2[v][sc];"
                     f"[2:a]volume={gm:.2f}dB[m0];"
                     "[m0][sc]sidechaincompress=threshold=0.035:ratio=2.5:attack=30:release=500[m];"
                     "[v][1:a][m]amix=inputs=3:normalize=0:duration=first[a]",
                     "-map", "[a]", "-c:a", "pcm_s24le", pre], check=True)
medido = lufs(pre)[0]
master = os.path.join(AUD, "master.wav")
subprocess.run(FF + ["-i", pre, "-af", f"atrim=0:{dur:.3f},volume={-14.0 - medido:.2f}dB,aresample=192000,"
                     "alimiter=limit=0.84:attack=1:release=60:level=false,aresample=48000", "-c:a", "pcm_s24le", master], check=True)
os.remove(pre)
li, tp = lufs(master)
print(f"[mezcla] voz {lv:.1f} LUFS · música {lm:.1f} → {gm:+.1f} dB · máster {li:.1f} LUFS · pico {tp:.1f} dBTP · {dur:.1f} s")
print("[avisos efectos]", informe.get("avisos"))
