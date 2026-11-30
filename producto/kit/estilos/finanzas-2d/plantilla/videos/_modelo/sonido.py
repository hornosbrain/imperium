"""Modelo: sonido del video. Lee props.json (los mismos tiempos que la imagen), coloca los efectos con la skill
diseno-sonido y hace el máster (voz + efectos [+ música]) a −14 LUFS.
Uso (desde la carpeta de la plantilla): python -X utf8 videos/NNN_tema/sonido.py [--musica=pista.wav]
Música: si no pasas --musica, sale sin música (en TikTok/Reels se agrega la canción desde la app)."""
import json
import os
import subprocess
import sys

D = os.path.dirname(os.path.abspath(__file__))
A = os.path.dirname(os.path.dirname(D))
os.chdir(A)  # la skill busca ./sonidos
sys.path.insert(0, os.path.join(os.path.expanduser("~"), ".claude", "skills", "diseno-sonido", "scripts"))
import diseno  # noqa: E402

opt = dict(a[2:].split("=", 1) for a in sys.argv[1:] if a.startswith("--") and "=" in a)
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

# 2) momentos que se ven → efectos. Uno por cosa que aparece en pantalla, en su fotograma exacto.
ev = []


def add(t, papel, **o):
    ev.append((round(t, 3), papel, o))


add(0.0, "pantalla")                       # primer fotograma: siempre suena algo en los 2 primeros segundos
add(q["gancho"] - 0.05, "cifra", x=X(500))  # ejemplo: el contador empieza a subir
for i in range(1, len(e) - 1):
    add(e[i] + 0.1, "transicion")          # cambio de escena (quita los que sobren: no todos los cortes suenan)
tc = e[-1]
add(tc + 0.15, "pop", x=X(500))            # sale el logo del cierre
add(tc + 1.6, "revelacion", x=X(500))      # nombre del canal

sfx = os.path.join(AUD, "sfx.wav")
informe = diseno.mezclar(ev, dur=dur, salida=sfx, voz=voz)
capa = os.path.join(AUD, "sfx.capa.wav")


def lufs(path):
    o = subprocess.run(["ffmpeg", "-hide_banner", "-nostats", "-i", path, "-af", "loudnorm=print_format=json", "-f", "null", "-"],
                       capture_output=True, text=True).stderr
    j = json.loads(o[o.rindex("{"):o.rindex("}") + 1])
    return float(j["input_i"]), float(j["input_tp"])


# 3) mezcla: música (opcional) 13 LU por debajo de la voz y agachada cuando hablan
pre = os.path.join(AUD, "premaster.wav")
if opt.get("musica"):
    lv, lm = lufs(voz)[0], lufs(opt["musica"])[0]
    gm = (lv - 13.0) - lm
    subprocess.run(FF + ["-i", voz, "-i", capa, "-stream_loop", "-1", "-i", opt["musica"], "-filter_complex",
                         "[0:a]aresample=48000,pan=stereo|c0=c0|c1=c0,asplit=2[v][sc];"
                         f"[2:a]aresample=48000,volume={gm:.2f}dB[m0];"
                         "[m0][sc]sidechaincompress=threshold=0.035:ratio=2.5:attack=30:release=500[m];"
                         "[v][1:a][m]amix=inputs=3:normalize=0:duration=first[a]",
                         "-map", "[a]", "-c:a", "pcm_s24le", pre], check=True)
else:
    subprocess.run(FF + ["-i", voz, "-i", capa, "-filter_complex",
                         "[0:a]aresample=48000,pan=stereo|c0=c0|c1=c0[v];[v][1:a]amix=inputs=2:normalize=0:duration=first[a]",
                         "-map", "[a]", "-c:a", "pcm_s24le", pre], check=True)
medido = lufs(pre)[0]
master = os.path.join(AUD, "master.wav")
subprocess.run(FF + ["-i", pre, "-af", f"atrim=0:{dur:.3f},volume={-14.0 - medido:.2f}dB,aresample=192000,"
                     "alimiter=limit=0.84:attack=1:release=60:level=false,aresample=48000", "-c:a", "pcm_s24le", master], check=True)
os.remove(pre)
li, tp = lufs(master)
print(f"[mezcla] máster {li:.1f} LUFS · pico {tp:.1f} dBTP · {dur:.1f} s")
print("[avisos efectos]", informe.get("avisos"))
