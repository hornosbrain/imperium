"""002 · Ley 02: sonido. Lee props.json (los mismos tiempos que la imagen), coloca los efectos con la skill
diseno-sonido, genera la cama de piano y hace el máster (voz + efectos + música) a −14 LUFS.
Uso (desde la carpeta imperium): python -X utf8 videos/002_ganar_no_es_rico/sonido.py"""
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
add(0.25, "pop", x=X(500))                             # «¿HACERSE RICO?»
add(q["lejos"], "transicion")                          # la meta se aleja
add(e[1] + 0.1, "pantalla", x=X(300))                  # círculo 1
add(e[1] + 0.4, "pop", x=X(700))                       # círculo 2
add(q["mismo"] - 0.45, "icono", x=X(500))              # «=»
add(q["noson"] - 0.02, "pop", x=X(500))                # se tacha: ≠
add(e[2] + 0.05, "transicion")                         # cobrar ya
t0 = q["cobrar"] - 0.4
for i in range(3):
    add(t0 + i * 1.45 + 0.43, "pop", x=X(250), paso=i)  # monedas que entran y salen
add(q["hacerse"] - 0.25, "pantalla", x=X(760))         # la máquina
for i in range(4):
    add(q["hacerse"] + 0.85 + i * 0.5, "secuencia", x=X(925), paso=i)  # monedas a la pila
add(e[3] + 0.1, "transicion")                          # el foco
add(q["vez"] - 0.15, "pop", x=X(500))                  # «NO PUEDES CON LOS DOS»
add(q["marcos"] - 0.1, "pop", x=X(130))                # MARCOS
for i in range(7):
    add(lerp(q["marcos"] + 0.6, q["semana"] + 0.2, (i + 0.5) / 7), "secuencia", x=X(423 + i * 80), paso=i)  # días
add(e[5] + 0.05, "pantalla", x=X(600))                 # botones AHORA / LUEGO
for k, c in enumerate(("encargo", "horas", "hoy")):
    add(q[c] - 0.05, "cifra", x=X(560), paso=k)        # +100 €
add(q["nunca"] - 0.1, "pop", x=X(500))                 # «NUNCA LO QUE TODAVÍA NO PAGA»
for k, (c, x) in enumerate((("audiencia", 260), ("producto", 500), ("algo", 740))):
    add(q[c] - 0.2, "icono", x=X(x), paso=k)           # tres cajas grises
add(e[7] + 0.05, "pantalla", x=X(250))                 # calendario
add(q["diez"] + 0.1, "cifra", x=X(250))                # AÑO 10
add(q["tres"] - 1.3, "cifra", x=X(700))                # 3.000 cobros
add(q["trabajado"] + 0.1, "icono", x=X(740))           # gotas de sudor
add(q["lunes"] - 0.25, "transicion")                   # otra vez lunes
add(q["cero"] - 0.15, "icono", x=X(700))               # «DESDE CERO»
add(e[8] + 0.35, "pantalla")                           # gráfico
add(q["unavez"] - 0.4, "pop", x=X(340))                # «PAGA UNA VEZ»
add(q["nada"] - 0.2, "icono", x=X(420))                # «0 € · 0 € · 0 €»
add(q["siempre"] - 0.05, "tension")                   # la curva despega
add(q["siempre"], "revelacion", x=X(700))              # «PAGA SIEMPRE»
add(e[9] + 0.05, "transicion")                         # macetas
add(q["hoy9"] - 0.3, "pop", x=X(760))                  # «HOY»
add(q["crecer"] - 0.6, "icono", x=X(315))              # «LO QUE PODRÍA CRECER»
for i, x in enumerate((250, 500, 750)):
    add(q["facturas"] - 0.85 + i * 0.25, "pop", x=X(x), paso=i)  # facturas
add(q["cobrar10"] + 0.55, "exito", x=X(250))           # alquiler pagado
add(e[11] + 0.1, "pantalla", x=X(640))                 # máquina encendida
add(e[11] + 0.3, "pop", x=X(500))                      # «EL DINERO DE ESTE MES»
for i in range(3):
    add(e[11] + 1.02 + i * 0.34, "secuencia", x=X(905), paso=i)  # monedas a la pila
add(q["robe"], "secuencia", x=X(905), paso=3)
add(q["vida"] + 0.1, "exito", x=X(290))                # corona
tc = e[12]
for i in range(4):
    add(tc + (3 + i * 4 + 9) / 30, "pop", x=X(500 + (i - 1.5) * 110), paso=i)  # columnas del logo
add(tc + 1.6, "transicion")                            # se juntan en la I
add(tc + 3.1, "icono", x=X(500))                       # «LEY 03 · MAÑANA»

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
