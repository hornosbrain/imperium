"""005 · Ley 04 (SIN VOZ): sonido. La música lleva el ritmo (más presente que en los de voz); efectos con la skill
diseno-sonido en los momentos que se ven (mismos tiempos que Ley004.tsx) y máster a −14 LUFS.
Uso (desde la carpeta imperium): python -X utf8 videos/005_pagan_por_el_problema/sonido.py"""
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
e = P["escenas"]
dur = P["durationInFrames"] / P["fps"]
AUD = os.path.join(D, "audio")
os.makedirs(AUD, exist_ok=True)
FF = ["ffmpeg", "-v", "error", "-y"]
X = lambda x: x * 1.08  # noqa: E731  (x del escenario 0-1000 → 0-1080 para el estéreo)

ev = []


def add(t, papel, **o):
    ev.append((round(t, 3), papel, o))


# P1 balanza: golpe en el fotograma 0, se da la vuelta, cae la moneda en el plato del problema
add(0.0, "pantalla")
add(0.9, "transicion")
add(1.3, "revelacion", x=X(500))
add(2.5, "icono", x=X(780))
# P2 Pablo: pastilla y el calendario pasando meses
add(e[1] + 0.2, "pop", x=X(230))
for k in range(5):
    add(e[1] + 0.4 + 2.8 * (k + 1) / 5, "secuencia", x=X(850), paso=k)
# P3 la lista se llena
for i in range(5):
    add(e[2] + 0.2 + i * 0.55, "secuencia", x=X(270 + i * 125), paso=i)
add(e[2] + 3.0, "pop", x=X(500))                       # «40 FUNCIONES»
# P4 la lanza: 0 clientes
add(e[3] + 0.15, "pantalla", x=X(590))
add(e[3] + 0.6, "pop", x=X(725))                       # LANZADA
add(e[3] + 1.4, "transicion", x=X(700))                # pasa la bola de paja
add(e[3] + 2.0, "tension")                             # Pablo agacha la cabeza
# P5 Ana: reloj de una tarde y la hoja
add(e[4] + 0.2, "pop", x=X(220))
add(e[4] + 0.4, "cifra", x=X(480))
for i in range(3):
    add(e[4] + 0.7 + i * 0.6, "secuencia", x=X(730), paso=i)
# P6 salen 5 relojes del restaurante
add(e[5] + 0.1, "pantalla", x=X(300))
for i in range(5):
    add(e[5] + 0.95 + i * 0.35, "secuencia", x=X(470 + i * 100), paso=i)
add(e[5] + 2.6, "pop", x=X(670))                       # «−5 HORAS / SEMANA»
# P7 la etiqueta de 49 €
add(e[6] + 0.1, "transicion")
add(e[6] + 0.45, "exito", x=X(690))
# P8 30 restaurantes y el dinero que sube
add(e[7] + 0.3, "cifra", x=X(500))
for i in range(5):
    add(e[7] + 0.35 + i * 0.6, "secuencia", x=X(230 + i * 108), paso=i)
add(e[7] + 3.6, "pop", x=X(500))                       # 1.470 €/MES
# P9 pantalla partida
add(e[8] + 0.15, "pop", x=X(250))
add(e[8] + 0.45, "secuencia", x=X(300), paso=0)        # barras de esfuerzo
add(e[8] + 0.75, "secuencia", x=X(700), paso=1)
add(e[8] + 1.5, "exito", x=X(810))                     # la barra de oro de Ana
add(e[8] + 2.4, "icono", x=X(410))                     # «0 €»
# P10 engranaje tachado
add(e[9] + 0.1, "pantalla")
add(e[9] + 1.4, "revelacion", x=X(400))
add(e[9] + 1.75, "icono", x=X(600))
# P11 el cliente sonríe, la etiqueta sube
add(e[10] + 0.1, "transicion")
add(e[10] + 0.9, "pop", x=X(300))
add(e[10] + 1.0, "tension")
add(e[10] + 1.1, "cifra", x=X(735))
add(e[10] + 3.6, "exito", x=X(735))
# P12-P14 tiempo · dolor de cabeza · tranquilidad
for i in range(3):
    add(e[11 + i] + 0.15, "icono", x=X(250 + i * 250), paso=i)
    add(e[11 + i] + 2.3, "transicion", x=X(250 + i * 250))
# P15-P16 burbujas; una se enciende en oro
add(e[14] + 0.1, "pantalla")
for i in range(10):
    add(e[14] + 0.4 + i * 0.14, "secuencia", x=X(200 + (i % 5) * 150), paso=i % 5)
add(e[15] - 0.3, "tension")
add(e[15] + 0.35, "revelacion", x=X(534))
add(e[15] + 0.9, "exito", x=X(534))
add(e[15] + 2.8, "transicion")
# P17 Ana con corona
add(e[16] + 0.2, "pantalla")
add(e[16] + 0.95, "exito", x=X(440))
add(e[16] + 1.0, "cifra", x=X(650))
# cierre de logo
tc = e[17]
for i in range(4):
    add(tc + (3 + i * 4 + 9) / 30, "pop", x=X(500 + (i - 1.5) * 110), paso=i)
add(tc + 1.6, "transicion")
add(tc + 3.1, "icono", x=X(500))                       # «LEY 05 · MAÑANA»

sfx = os.path.join(AUD, "sfx.wav")
informe = diseno.mezclar(ev, dur=dur, salida=sfx, voz=None)

cama = os.path.join(AUD, "cama.wav")
subprocess.run([sys.executable, "-I", "-X", "utf8", os.path.join(A, "tools", "cama_piano.py"), cama, f"{dur:.3f}", f"--final={tc + 1.95:.3f}"], check=True)


def lufs(path):
    o = subprocess.run(["ffmpeg", "-hide_banner", "-nostats", "-i", path, "-af", "loudnorm=print_format=json", "-f", "null", "-"],
                       capture_output=True, text=True).stderr
    j = json.loads(o[o.rindex("{"):o.rindex("}") + 1])
    return float(j["input_i"]), float(j["input_tp"])


# Sin voz: la música va 1 LU por encima de los efectos (lleva el ritmo), sin agacharse.
ls_, lm = lufs(sfx)[0], lufs(cama)[0]
gm = (ls_ + 1.0) - lm
pre = os.path.join(AUD, "premaster.wav")
subprocess.run(FF + ["-i", sfx, "-i", cama, "-filter_complex",
                     f"[1:a]volume={gm:.2f}dB[m];[0:a][m]amix=inputs=2:normalize=0:duration=first[a]",
                     "-map", "[a]", "-c:a", "pcm_s24le", pre], check=True)
medido = lufs(pre)[0]
master = os.path.join(AUD, "master.wav")
subprocess.run(FF + ["-i", pre, "-af", f"atrim=0:{dur:.3f},volume={-14.0 - medido:.2f}dB,aresample=192000,"
                     "alimiter=limit=0.84:attack=1:release=60:level=false,aresample=48000", "-c:a", "pcm_s24le", master], check=True)
os.remove(pre)
li, tp = lufs(master)
print(f"[mezcla] efectos {ls_:.1f} LUFS · música {lm:.1f} → {gm:+.1f} dB · máster {li:.1f} LUFS · pico {tp:.1f} dBTP · {dur:.1f} s")
print("[avisos efectos]", informe.get("avisos"))
