"""006 · Novato vs Pro (SIN VOZ): sonido. La música lleva el ritmo (más presente que en los de voz); efectos con la skill
diseno-sonido en los momentos que se ven (mismos tiempos que Nvp001.tsx) y máster a −14 LUFS.
Uso (desde la carpeta imperium): python -X utf8 videos/006_novato_vs_pro/sonido.py"""
import json
import os
import subprocess
import sys

D = os.path.dirname(os.path.abspath(__file__))
A = os.path.dirname(os.path.dirname(D))
os.chdir(A)  # la skill busca ./sonidos
sys.path.insert(0, os.path.join(A, "tools"))
import sfx_banco  # noqa: E402  (banco CC0 de la skill /sonido)

P = json.load(open(os.path.join(D, "props.json"), encoding="utf-8"))
e = P["escenas"]
dur = P["durationInFrames"] / P["fps"]
AUD = os.path.join(D, "audio")
os.makedirs(AUD, exist_ok=True)
FF = ["ffmpeg", "-v", "error", "-y"]
X = lambda x: x * 1.08  # noqa: E731  (x del escenario 0-1000 → 0-1080 para el estéreo)

ev = []


# papel viejo (diseno-sonido) -> momento de /sonido
MOMENTO = {"pantalla": "peso", "revelacion": "revelacion", "secuencia": "cuenta", "transicion": "transicion",
           "icono": "aparece", "exito": "ui_ok", "pop": "aparece", "tension": "antes_clave", "cifra": "peso"}


def add(t, papel, **o):
    o.pop("paso", None)
    ev.append((round(t, 3), MOMENTO.get(papel, papel), o))

XN, XP = 300, 780  # novato a la izquierda, pro a la derecha (en V quedan arriba/abajo: el estéreo es suave)

# Gancho: los dos cavan
add(0.0, "pantalla")
add(1.0, "revelacion")                                # «Solo uno llega»
for i in range(4):  # picos contra la roca (earshot, receta sonidos/earshot/pico.recipe.json), 4 tomas que rotan
    add(0.7 + i * 0.95, "propio", ruta=os.path.join(A, 'sonidos', 'earshot', f'pico_{i}.wav'), pico=0.05, nivel=-24, x=XN if i % 2 else XP)

# Bloques 01-05: número, frases, acción y sellos ✗ / ✓
for b in range(1, 6):
    bt = e[b]
    add(bt + 0.05, "transicion")
    add(bt + 0.15, "icono", x=540)
    add(bt + 8.0, "icono", x=XN)                       # ✗
    add(bt + 8.5, "exito", x=XP)                       # ✓
b1, b2, b3, b4, b5, b6, b7 = e[1:8]
# 01 la idea
for i in range(3):
    add(b1 + 1.2 + i * 1.9, "pop", x=XN + 60, paso=i)  # libros
for i in range(5):
    add(b1 + 2.2 + i * 1.0, "secuencia", x=XP + 60, paso=i)  # 20 personas
# 02 el producto
add(b2 + 1.0, "tension")
for i in range(5):
    add(b2 + 2.6 + i * 0.9, "secuencia", x=XP + 80, paso=i)  # reservas
# 03 la marca
add(b3 + 0.9, "revelacion", x=XN)
add(b3 + 1.75, "cifra", x=XN)                          # −300 €
add(b3 + 2.0, "pop", x=XP)
add(b3 + 4.2, "transicion", x=XP)                      # sigue
# 04 el precio
for i, a in enumerate([0.9, 2.8, 4.6]):
    add(b4 + a, "pop", x=XN, paso=2 - i)
for i, a in enumerate([2.0, 3.0, 4.0, 5.0]):
    add(b4 + a + 0.1, "secuencia", x=XP, paso=i)
add(b4 + 5.3, "tension", x=XP + 100)                   # «NO»
add(b4 + 6.4, "pop", x=XP)
add(b4 + 7.0, "propio", ruta=os.path.join(A, "sonidos", "earshot", "moneda_1.wav"), pico=0.0, nivel=-26, x=XP)  # 745 €
# 05 el primer no
add(b5 + 1.1, "pop", x=XN + 100)
add(b5 + 3.0, "pantalla", x=XN)                        # CERRADO
add(b5 + 4.4, "transicion", x=XN - 100)
add(b5 + 2.0, "pop", x=XP + 100)
add(b5 + 3.0, "pop", x=XP - 60)
add(b5 + 4.2, "pop", x=XP + 100)
add(b5 + 5.4, "revelacion", x=XP)                      # + GARANTÍA
add(b5 + 6.6, "exito", x=XP + 100)                     # SÍ
# Día 90
add(b6 + 0.05, "transicion")
add(b6 + 0.15, "icono", x=540)
add(b6 + 0.9, "icono", x=XN)                           # 0 €
add(b6 + 1.9, "cifra", x=XP)
for i in range(5):
    add(b6 + 2.0 + i * 0.3, "secuencia", x=XP + i * 30, paso=i)
add(b6 + 3.6, "exito", x=XP)
add(b6 + 6.0, "tension")
# Final: el pro llega al oro
add(b7 + 0.05, "transicion")
add(b7 + 0.3, "revelacion")
add(b7 + 1.8, "exito", x=XP + 120)
add(b7 + 2.0, "propio", ruta=os.path.join(A, "sonidos", "earshot", "monedas.wav"), pico=0.16, nivel=-24, x=XP + 80)  # oro
# cierre de logo
tc = e[8]
for i in range(4):
    add(tc + (3 + i * 4 + 9) / 30, "pop", x=X(500 + (i - 1.5) * 110), paso=i)
add(tc + 1.6, "transicion")
add(tc + 3.1, "cierre", x=X(500))                       # «¿NOVATO O PRO?»

sfx = os.path.join(AUD, "sfx.wav")
sfx_banco.mezclar(ev, dur, sfx)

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
# versión sin música (Gabi le pone la canción viral desde la app)
lsm = lufs(sfx)[0]
subprocess.run(FF + ["-i", sfx, "-af", f"atrim=0:{dur:.3f},volume={-16.0 - lsm:.2f}dB,alimiter=limit=0.84:level=false", "-c:a", "pcm_s24le",
                     os.path.join(AUD, "master_sin_musica.wav")], check=True)
print(f"[sin música] efectos solos a −16 LUFS · {len(ev)} efectos")
