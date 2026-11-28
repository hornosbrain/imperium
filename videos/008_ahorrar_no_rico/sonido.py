"""008 · Ley 05: sonido. Lee props.json (los mismos tiempos que la imagen), coloca los efectos con la skill
diseno-sonido, genera la cama de piano y hace el máster (voz + efectos + música) a −14 LUFS.
Uso (desde la carpeta imperium): python -X utf8 videos/008_ahorrar_no_rico/sonido.py"""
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


# S1 gancho: hucha, monedas que caen, la bandera RICO se aleja
add(0.0, "pantalla")                                   # primer fotograma
add(0.25, "pop", x=X(500))                             # «¿AHORRAR DINERO?»
for i in range(4):
    add(1.0 + i * 0.95, "secuencia", x=X(360), paso=i)  # moneda en la hucha
add(q["rico"] - 0.2, "transicion", x=X(850))           # la meta se aleja
# S2 guardar ≠ hacerse rico
add(e[1] + 0.1, "pantalla", x=X(300))
add(e[1] + 0.4, "pop", x=X(700))
add(q["bastante"] - 0.5, "icono", x=X(500))            # «=»
add(q["distintas"] - 0.15, "revelacion", x=X(500))     # se tacha
add(q["distintas"] + 0.05, "pop", x=X(500))            # «DOS COSAS DISTINTAS»
# S3 caja fuerte · máquina
add(q["quitarle"] + 0.45, "icono", x=X(250))           # moneda dentro
add(q["quitarle"] + 0.75, "transicion", x=X(250))      # la puerta se cierra
add(q["trabajar"] - 0.85, "pantalla", x=X(740))        # aparece la máquina
add(q["trabajar"] + 0.45, "icono", x=X(720))           # entra en la tolva
add(q["mas"] + 0.25, "secuencia", x=X(900), paso=0)    # salen dos
add(q["mas"] + 0.55, "secuencia", x=X(900), paso=1)
add(q["mas"] + 0.7, "exito", x=X(900))
# S4 Sergio: 12 meses, 12 monedas
add(e[3] + 0.15, "transicion")
add(q["sergio"], "pop", x=X(170))                      # «SERGIO»
add(q["sergio"] + 0.3, "pantalla", x=X(720))           # calendario
a, d4 = q["trescientos"] - 0.4, e[4] - e[3]
for i in range(12):
    add(a + i * (d4 - 0.5 - (a - e[3])) / 12 + 0.38, "secuencia", x=X(330), paso=i % 6)
add(q["trescientos"] + 0.05, "cifra", x=X(720))
# S5 tachados y año 10
for k in ("sale", "viaja", "capricho"):
    add(q[k] + 0.05, "icono", x=X({"sale": 300, "viaja": 500, "capricho": 700}[k]))
add(q["diez"] - 0.1, "transicion", x=X(760))
add(q["diez"] + 0.2, "cifra", x=X(500))                # el contador sube a 36.000
add(q["treinta"] + 0.35, "exito", x=X(420))
# S6 inflación
add(e[5] + 0.1, "pantalla", x=X(600))
add(q["inflacion"] - 0.1, "tension")
add(q["inflacion"] + 0.05, "pop", x=X(600))
# S7 Elena: curso, ordenador, web
add(e[6] + 0.1, "transicion")
add(q["elena"], "pop", x=X(180))
add(q["segundo"] - 0.1, "pantalla", x=X(660))
for i, k in enumerate(("curso", "ordenador", "web")):
    add(q[k] - 0.02, "secuencia", x=X(460 + 200 * i), paso=i)
# S8 gráfico y barras
add(q["servicio"] - 0.1, "pop", x=X(300))
add(q["pierde"] + 0.05, "icono", x=X(160))
add(q["cuatrocientos"] + 0.1, "cifra", x=X(540))
add(q["sergio8"] - 0.4, "transicion", x=X(800))
add(q["sergio8"] + 0.3, "icono", x=X(740))
add(q["entero"] + 0.05, "exito", x=X(880))
# S9 espera · se multiplica
add(e[8] + 0.1, "pantalla", x=X(250))
add(q["esperar"] + 0.5, "pantalla", x=X(720))
for i in range(5):
    add(q["esperar"] + 1.42 + i * 0.64, "secuencia", x=X(915), paso=i)
add(q["multiplicarse"] + 0.1, "exito", x=X(800))
# S10 frase grande
add(e[9] + 0.1, "pop", x=X(500))                       # «LOS RICOS»
add(q["guardan"] - 0.35, "pop", x=X(500))
add(q["gastan"] - 0.25, "revelacion", x=X(500))
# S11-12 colchón y dinero dormido
add(e[10] + 0.1, "transicion")
add(q["colchon"], "pop", x=X(380))
for i in range(3):
    add(q["colchon"] + 0.2 + i * 0.3, "secuencia", x=X(450 + 40 * i), paso=i)
add(e[11] + 0.25, "secuencia", x=X(800), paso=0)        # se empiezan a apilar
add(q["seguridad"] - 0.1, "pop", x=X(800))
add(q["dormido"] - 0.05, "revelacion", x=X(800))
# S13 final: máquina, corona, frase
add(e[12] + 0.1, "pantalla", x=X(640))
add(e[12] + 0.3, "pop", x=X(500))
for i in range(4):
    add(e[12] + 1.02 + i * 1.36, "secuencia", x=X(905), paso=i)
add(q["gastarlo"] - 0.3, "tension")
add(q["gastarlo"] + 0.1, "exito", x=X(290))            # corona
add(q["gastarlo"] + 0.25, "revelacion", x=X(500))      # «GASTA PARA CONSTRUIR.»
# cierre de logo
tc = e[13]
for i in range(4):
    add(tc + (3 + i * 4 + 9) / 30, "pop", x=X(500 + (i - 1.5) * 110), paso=i)  # columnas del logo
add(tc + 1.6, "transicion")                            # se juntan en la I
add(tc + 3.1, "icono", x=X(500))                       # «LEY 06 · MAÑANA»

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
