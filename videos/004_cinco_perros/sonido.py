"""004 · Fábula 01 · Los cinco perros: sonido. Lee props.json (los mismos tiempos que la imagen), coloca los efectos con
la skill diseno-sonido, genera la cama de piano y hace el máster (voz + efectos + música) a −14 LUFS.
Uso (desde la carpeta imperium): python -X utf8 videos/004_cinco_perros/sonido.py"""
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

# 1) voz con su desfase inicial, 48 kHz
voz = os.path.join(AUD, "voz_off.wav")
subprocess.run(FF + ["-i", os.path.join(AUD, "voz.wav"), "-af", f"adelay={int(off * 1000)}:all=1,apad=whole_dur={dur:.3f}",
                     "-ar", "48000", "-ac", "1", voz], check=True)

# 2) momentos que se ven → efectos (mismos tiempos que Fab001.tsx)
ev = []


def add(t, papel, **o):
    ev.append((round(t, 3), papel, o))


add(0.0, "pantalla")                                   # primer fotograma: perros y valla
add(q["valla"] - 0.3, "transicion")                    # zoom a la valla
add(q["nunca"] - 0.1, "pop", x=X(500))                 # «NUNCA LO HICIERON»
add(e[1] + 0.05, "transicion")                         # entra el granjero
for i in range(5):
    add(q["cinco"] - 0.3 + i * 0.12 + 0.1, "secuencia", x=X(250 + i * 110), paso=i)  # los cinco perros
add(q["juntos"] - 0.1, "pop", x=X(500))                # «JUNTOS: VALLA ROTA»
add(q["derribado"] + 0.45, "revelacion", x=X(870))     # la valla cae
add(q["sabia"] - 0.9, "transicion")                    # vuelve atrás
add(q["sabia"] - 0.4, "pop", x=X(500))                 # «EL GRANJERO LO SABÍA»
add(q["nunca3"] - 0.15, "pop", x=X(500))               # «NUNCA JUNTOS»
add(q["juntos3"] - 0.1, "transicion")                  # los cuencos se separan
add(q["hueso"] + 0.3, "icono", x=X(208))               # cae el hueso
add(q["mejor"] - 0.8, "exito", x=X(155))               # la corona
add(q["segundo"], "transicion", x=X(340))              # la corona pasa
add(q["fuego"] - 0.15, "pop", x=X(410))                # el fuego
add(q["tercero"], "transicion", x=X(520))              # la corona pasa
add(q["caricia"] - 0.1, "icono", x=X(540))             # la caricia
add(q["demas"] - 0.2, "pop", x=X(780))                 # los otros se giran
for i in range(5):
    add(q["favorito"] - 0.3 + i * 0.1, "secuencia", x=X([500, 738, 647, 353, 262][i]), paso=i)  # una corona a cada uno
add(q["vigilar"] - 0.2, "tension")                     # líneas de vigilancia
add(q["cuatro"] - 0.2, "pop", x=X(500))                # «CADA UNO VIGILA A 4»
add(e[5] + 0.05, "pantalla", x=X(330))                 # la pelea
add(q["sobras"] - 0.2, "pop", x=X(330))                # salta el hueso
add(q["ninguno"] - 0.1, "icono", x=X(828))             # «NADIE MIRA LA VALLA»
add(e[6] + 0.05, "transicion")                         # pasan los años
for i in range(6):
    add(q["anos"] - 0.3 + (q["vieja"] - 0.2 - q["anos"] + 0.3) * (i + 1) / 6, "cifra", x=X(250), paso=i)  # AÑO 2…7
add(q["pie"] - 0.15, "pop", x=X(755))                  # «SIGUE EN PIE»
add(e[7] + 0.05, "transicion")                         # la fábula se vuelve tarjeta
add(q["real"] - 0.15, "pop", x=X(500))                 # «LA JUGADA ES REAL»
add(q["divide"] - 0.15, "tension")
add(q["divide"] + 0.05, "revelacion", x=X(500))        # la tarjeta se parte: DIVIDE Y VENCERÁS
tb0 = q["controlarte"] - 0.25
for i in range(4):
    add(tb0 + i * 0.75 + 0.42, "pop", x=X(230 + i * 180), paso=i)  # cada barra que pone la mano
add(q["compitas"] - 0.1, "pop", x=X(500))              # VS
add(q["tuyos"] - 0.2, "pop", x=X(500))                 # «CONTRA LOS TUYOS»
for k, (c, x) in enumerate((("empresas", 220), ("amigos", 500), ("familias", 780))):
    add(q[c] - 0.1, "icono", x=X(x), paso=k)
add(q["especial"] - 0.1, "exito", x=X(500))            # la corona prestada
add(q["enfrenta"] - 0.1, "transicion")                 # miradas a los demás
add(q["premiando"] - 0.5, "tension")                   # sube la sombra del granjero
add(q["premiando"] - 0.1, "pop", x=X(500))             # «NO ES UN PREMIO»
add(q["vigilar12"] - 0.1, "icono", x=X(500))           # «VIGILAS LA VALLA POR ÉL»
add(e[10] + 0.05, "pantalla")                          # vuelve la noche
add(q["pregunta"] - 0.15, "pop", x=X(500))             # «¿QUIÉN ES EL FAVORITO?»
add(q["favorito13"] + 0.15, "transicion")              # caen las coronas
add(q["romperiais"] - 0.5, "tension")                  # se giran hacia la valla
add(q["romperiais"] - 0.1, "revelacion", x=X(500))     # ¿QUÉ ROMPERÍAIS JUNTOS?
add(q["pelear"] - 0.2, "transicion", x=X(700))         # avanzan juntos hacia la valla, que tiembla
tc = e[11]
for i in range(4):
    add(tc + (3 + i * 4 + 9) / 30, "pop", x=X(500 + (i - 1.5) * 110), paso=i)  # columnas del logo
add(tc + 1.6, "transicion")                            # se juntan en la I
add(tc + 3.1, "icono", x=X(500))                       # «LEY 04 · MAÑANA»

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
