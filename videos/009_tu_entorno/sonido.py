"""009 · Ley 06: sonido. Lee props.json (los mismos tiempos que la imagen), coloca los efectos con la skill
diseno-sonido, genera la cama de piano y hace el máster (voz + efectos + música) a −14 LUFS.
Uso (desde la carpeta imperium): python -X utf8 videos/009_tu_entorno/sonido.py"""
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


# S1 techo bajo: salta y se da (cada 1/1.3 s, golpe a ~0.25 del ciclo)
add(0.0, "pantalla")
for i in range(5):
    add(i / 1.3 + 0.27 / 1.3, "icono", x=X(500))      # cabezazo contra el techo
add(q["entorno"] - 0.1, "pop", x=X(500))               # «TU ENTORNO»
# S2 fila de peones; uno se estira
add(e[1] + 0.1, "transicion")
for i in range(5):
    add(e[1] + 0.25 + i * 0.12, "secuencia", x=X(260 + 120 * i), paso=i)
add(q["encima"], "icono", x=X(500))                  # baja el techo
add(q["destacar"] - 0.4, "tension", x=X(500))
add(q["salir"] - 0.1, "pop", x=X(500))
# S3 el mejor sube; la cámara se aleja al sótano
add(q["mejor"] + 0.2, "exito", x=X(500))
add(q["arriba"] - 0.2, "pop", x=X(500))
add(q["sotano"] - 1.6, "transicion")
add(q["sotano"] - 0.1, "revelacion", x=X(500))
# S4 Daniel y los sueldos
add(e[3] + 0.1, "pantalla")
add(q["daniel"], "pop", x=X(500))
for i, x in enumerate((200, 330, 670, 800)):
    add(q["daniel"] + 0.4 + i * 0.15, "secuencia", x=X(x), paso=i)
add(q["dos"] + 0.05, "cifra", x=X(500))
# S5 bocadillos
add(q["futbol"] - 0.05, "pop", x=X(200))
add(q["caro"] - 0.1, "pop", x=X(800))
add(q["propone"], "revelacion", x=X(500))
add(q["otros"] - 0.4, "pop", x=X(670))
add(q["otros"] + 0.1, "tension", x=X(500))            # se apaga la bombilla
# S6 mesa nueva
add(e[5] + 0.1, "transicion")
add(q["semana"] - 0.1, "pop", x=X(300))
add(q["tres"] - 0.2, "pantalla", x=X(640))
add(q["empresa"] - 0.1, "icono", x=X(640))
# S7 precios
add(q["precios"], "pop", x=X(500))
add(q["cinco"], "cifra", x=X(780))
add(q["normal7"] - 0.05, "pop", x=X(640))
# S8 la tarifa se dobla
add(e[7] + 0.1, "pantalla")
add(q["sube"], "cifra", x=X(500))
add(q["doble"] + 0.15, "exito", x=X(500))
add(q["aprendido"] - 0.1, "pop", x=X(300))
add(q["cambiado"] - 0.2, "revelacion", x=X(675))
# S9 las cifras forman el techo
add(e[8] + 0.1, "transicion")
add(q["ves"] - 0.2, "icono", x=X(500))
for i in range(4):
    add(q["cifras"] + 0.4 + (0, 0.4, 1.0, 1.4)[i], "secuencia", x=X(305 + 130 * i), paso=i)
add(q["techo"] - 0.1, "pop", x=X(500))
# S10 cambia de mesa
add(e[9] + 0.1, "pantalla")
add(q["curso"] - 0.2, "icono", x=X(465))
add(q["cambiar"] - 0.5, "transicion", x=X(500))
add(q["cambiar"] + 0.6, "exito", x=X(640))
# S11 amigos y escalera
add(e[10] + 0.1, "transicion")
add(q["sumar"] - 0.2, "pantalla", x=X(750))
for i in range(4):
    add(q["sumar"] + i * 0.12, "secuencia", x=X(600 + 90 * i), paso=i)
add(q["pasos"] - 0.1, "pop", x=X(760))
# S12 final: el techo sube, corona, frase
add(e[11] + 0.1, "pantalla")
add(e[11] + 0.6, "tension")
add(q["talento12"] - 0.1, "pop", x=X(500))
add(q["normal12"] + 0.1, "exito", x=X(500))
add(q["normal12"] + 0.25, "revelacion", x=X(500))
# cierre de logo
tc = e[12]
for i in range(4):
    add(tc + (3 + i * 4 + 9) / 30, "pop", x=X(500 + (i - 1.5) * 110), paso=i)  # columnas del logo
add(tc + 1.6, "transicion")                            # se juntan en la I
add(tc + 3.1, "icono", x=X(500))                       # «LEY 07 · MAÑANA»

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
