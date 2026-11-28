"""003 · Ley 03 (SIN VOZ): sonido. La música lleva el ritmo (más presente que en los de voz); efectos con la skill
diseno-sonido en los momentos que se ven (mismos tiempos que Ley003.tsx) y máster a −14 LUFS.
Uso (desde la carpeta imperium): python -X utf8 videos/003_el_que_mas_falla/sonido.py"""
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


# P1 gancho: golpe en el fotograma 0 y el contador que sube
add(0.0, "pantalla")
add(0.05, "cifra", x=X(500))
add(1.0, "icono", x=X(575))                            # las tres F
add(3.3, "pop", x=X(500))                              # 289.431 €
# P2 el más listo
add(e[1] + 0.2, "pop", x=X(600))                       # boletín
add(e[1] + 1.25, "icono", x=X(360))                    # «0 €»
# P3 escalones
for i in range(3):
    add(e[2] + 0.25 + i * 0.22, "secuencia", x=X(365 + i * 130), paso=i)
for i in range(3):
    add(e[2] + 1.85 + i * 0.5, "pop", x=X(365 + i * 130), paso=i)  # saltos
add(e[2] + 3.0, "exito", x=X(790))                     # llega a la moneda
# P4 boletín: cada X baja la nota
add(e[3] + 0.1, "pantalla", x=X(500))
for i, a in enumerate((0.9, 1.7, 2.5)):
    add(e[3] + a, "icono", x=X(450), paso=i)
# P5 esconde el papel
add(e[4] + 1.15, "pop", x=X(610))                      # lo arruga
add(e[4] + 1.75, "transicion")                         # a la espalda
# P6 el cartel da la vuelta
add(e[5] + 1.1, "transicion")
add(e[5] + 1.6, "pop", x=X(500))
# P7 marcador doble
add(e[6] + 0.1, "pantalla")
add(e[6] + 1.8, "icono", x=X(725))                     # se enciende
for i, a in enumerate((2.3, 3.0, 3.7)):
    add(e[6] + a, "secuencia", x=X(725), paso=i)
# P8 Lucía y su tienda
add(e[7] + 0.2, "pop", x=X(250))
add(e[7] + 0.35, "pantalla", x=X(640))
# P9-P11 productos
add(e[8] + 0.2, "pop", x=X(250))
add(e[8] + 0.75, "icono", x=X(250))
add(e[9] + 0.2, "pop", x=X(500))
add(e[10] + 0.2, "pop", x=X(750))
add(e[10] + 0.35, "cifra", x=X(750))                   # el 4 en oro
add(e[10] + 1.8, "icono", x=X(810))                    # «?»
# P12 puzle
for j in range(3):
    add(e[11] + 0.75 + j * 0.8, "secuencia", x=X(320 + j * 160), paso=j)
add(e[11] + 2.5, "pop", x=X(500))                      # «3 DE 8»
# P13 velocímetro
add(e[12] + 0.6, "cifra", x=X(500))
add(e[12] + 3.2, "icono", x=X(500))                    # llega a 0 €
# P14 cinta
add(e[13] + 0.1, "pantalla", x=X(500))
for i in range(4):
    add(e[13] + 1.3 + i * 0.7 + 0.1, "pop", x=X(700), paso=i)  # salen lecciones
# P15 bombillas
for i in range(10):
    add(e[14] + 0.5 + i * 0.22, "secuencia", x=X(260 + (i % 5) * 120), paso=i)
# P16 expediente perfecto
add(e[15] + 0.15, "pantalla", x=X(400))
add(e[15] + 1.0, "pop", x=X(690))                      # «0 LECCIONES»
# P17 la puerta
add(e[16] + 0.2, "pantalla", x=X(500))
add(e[16] + 2.2, "tension")
add(e[16] + 3.0, "revelacion", x=X(500))               # se abre: MUNDO REAL
add(e[16] + 3.7, "transicion")                         # entra
# P18 corona
add(e[17] + 0.2, "pantalla")
add(e[17] + 0.95, "exito", x=X(440))
add(e[17] + 1.2, "cifra", x=X(650))
# cierre de logo
tc = e[18]
for i in range(4):
    add(tc + (3 + i * 4 + 9) / 30, "pop", x=X(500 + (i - 1.5) * 110), paso=i)
add(tc + 1.6, "transicion")
add(tc + 3.1, "icono", x=X(500))                       # «LEY 04 · MAÑANA»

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
