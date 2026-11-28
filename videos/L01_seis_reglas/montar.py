"""L01 · recopilación larga de YouTube (16:9). Junta los 6 videos ya renderizados (sin su cierre de logo)
con gancho nuevo, tarjetas de capítulo, voz nueva en los capítulos que eran mudos y un final con pantalla final.
Uso (desde imperium, con voz.py ya pasado):
  python -X utf8 videos/L01_seis_reglas/montar.py plan    -> linea_tiempo.json + props de cada pieza (render/*.json)
  (renders de Remotion: LargoTitulo, LargoCapitulo x6, LargoFinal, uno detrás de otro)
  python -X utf8 videos/L01_seis_reglas/montar.py audio   -> audio/largo_master.wav (−14 LUFS)
  python -X utf8 videos/L01_seis_reglas/montar.py video   -> out/largo01_H.mp4 + capitulos.txt"""
import json
import os
import runpy
import subprocess
import sys

import numpy as np

D = os.path.dirname(os.path.abspath(__file__))
A = os.path.dirname(os.path.dirname(D))
OUT = os.path.join(A, "out")
AUD = os.path.join(D, "audio")
REN = os.path.join(D, "render")
os.makedirs(REN, exist_ok=True)
G = json.load(open(os.path.join(D, "guion.json"), encoding="utf-8"))
VD = json.load(open(os.path.join(D, "voz.json"), encoding="utf-8"))
FPS, SR = 30, 48000
FF = ["ffmpeg", "-v", "error", "-y"]
fr = lambda s: int(round(s * FPS))  # noqa: E731
CIERRE_FRAMES = 108
VIDEOS = {"001": "videos/001_primeros_10000", "002": "videos/002_ganar_no_es_rico", "003": "videos/003_el_que_mas_falla",
          "004": "videos/004_cinco_perros", "005": "videos/005_pagan_por_el_problema", "006": "videos/006_novato_vs_pro"}
CARPETA = {c["n"]: os.path.dirname(c["props"]) for c in G["capitulos"]}


def plan():
    """Línea de tiempo: segmentos con su fuente de imagen, inicio en la fuente y fotogramas."""
    segs = []
    for g in G["gancho"]:
        if g.get("titulo"):
            n = fr(VD[g["id"]] + 1.1)
            segs.append({"tipo": "titulo", "src": "render/titulo.mp4", "ss": 0, "frames": n, "voz": [[g["id"], 0.3]]})
            json.dump({"durationInFrames": n}, open(os.path.join(REN, "titulo.json"), "w"))
        else:
            segs.append({"tipo": "clip", "src": g["clip"][0], "ss": g["clip"][1], "frames": fr(VD[g["id"]] + 0.5), "voz": [[g["id"], 0.15]]})
    for c in G["capitulos"]:
        k = f"K{c['n']}"
        n = fr(VD[k] + 1.3)
        segs.append({"tipo": "tarjeta", "n": c["n"], "src": f"render/cap{c['n']}.mp4", "ss": 0, "frames": n, "voz": [[k, 0.35]]})
        json.dump({"n": c["n"], "total": len(G["capitulos"]), "titulo": c["titulo"], "durationInFrames": n},
                  open(os.path.join(REN, f"cap{c['n']}.json"), "w", encoding="utf-8"), ensure_ascii=False)
        e = json.load(open(os.path.join(A, c["props"]), encoding="utf-8"))["escenas"]
        voz = []
        for i, _ in enumerate(c.get("lineas", [])):
            lid = f"C{c['n']}_{i:02d}"
            voz.append([lid, e[i] + (0.05 if lid == "C3_16" else 0.15)])
        segs.append({"tipo": "capitulo", "n": c["n"], "src": c["video"], "ss": 0, "frames": fr(e[-1]), "voz": voz,
                     "propia": c["voz"] == "propia", "props": c["props"]})
    f1, f2 = VD["F1"], VD["F2"]
    nf = CIERRE_FRAMES + 30 + 450
    segs.append({"tipo": "final", "src": "render/final.mp4", "ss": 0, "frames": nf, "voz": [["F1", 0.5], ["F2", 0.5 + f1 + 0.5]]})
    json.dump({"durationInFrames": nf}, open(os.path.join(REN, "final.json"), "w"))
    t = 0
    for s in segs:
        s["t"] = t
        t += s["frames"]
    json.dump(segs, open(os.path.join(D, "linea_tiempo.json"), "w", encoding="utf-8"), ensure_ascii=False, indent=1)
    print(f"{len(segs)} segmentos · {t / FPS:.1f} s ({int(t / FPS // 60)}:{int(t / FPS % 60):02d})")


# ---------------- audio ----------------
def leer(path):
    raw = subprocess.run(["ffmpeg", "-v", "error", "-i", path, "-ac", "2", "-ar", str(SR), "-f", "f32le", "-"], capture_output=True, check=True).stdout
    return np.frombuffer(raw, np.float32).reshape(-1, 2).copy()


def escribir(path, x, ch=2):
    subprocess.run(FF + ["-f", "f32le", "-ar", str(SR), "-ac", str(ch), "-i", "-", "-c:a", "pcm_s24le", path],
                   input=np.ascontiguousarray(x, np.float32).tobytes(), check=True)


def lufs(path):
    o = subprocess.run(["ffmpeg", "-hide_banner", "-nostats", "-i", path, "-af", "loudnorm=print_format=json", "-f", "null", "-"],
                       capture_output=True, text=True).stderr
    j = json.loads(o[o.rindex("{"):o.rindex("}") + 1])
    return float(j["input_i"]), float(j["input_tp"])


def pista_voz(seg, dur, path):
    """Voz mono con cada línea en su sitio."""
    x = np.zeros(int(round(dur * SR)), np.float32)
    for lid, t in seg["voz"]:
        c = leer(os.path.join(AUD, "lineas", f"{lid}.wav"))[:, 0]
        i = int(round(t * SR))
        n = min(len(c), len(x) - i)
        x[i:i + n] += c[:n]
    escribir(path, x, ch=1)


def eventos_de(script):
    """Saca la lista de efectos de un sonido.py ya hecho sin volver a mezclar (corta en diseno.mezclar)."""
    sys.path.insert(0, r"C:/Users/Gabi/.claude/skills/diseno-sonido/scripts")
    import diseno

    class Cogido(Exception):
        pass

    orig = diseno.mezclar

    def coger(ev, **_):
        raise Cogido(ev)

    diseno.mezclar = coger
    try:
        runpy.run_path(script, run_name="__main__")
    except Cogido as c:
        return c.args[0]
    finally:
        diseno.mezclar = orig
        os.chdir(A)
    raise SystemExit("no saqué eventos de " + script)


def master(voz, sfx, cama, dur, salida, cama_db=None):
    """voz + efectos + música (13 LU por debajo de la voz, agachada al hablar) -> −14 LUFS."""
    pre = salida + ".pre.wav"
    lv, lm = lufs(voz)[0], lufs(cama)[0]
    gm = (lv - 13.0) - lm if cama_db is None else cama_db
    subprocess.run(FF + ["-i", voz, "-i", sfx, "-i", cama, "-filter_complex",
                         "[0:a]aresample=48000,pan=stereo|c0=c0|c1=c0,asplit=2[v][sc];"
                         f"[2:a]aresample=48000,volume={gm:.2f}dB[m0];"
                         "[m0][sc]sidechaincompress=threshold=0.035:ratio=2.5:attack=30:release=500[m];"
                         "[v][1:a]amix=inputs=2:normalize=0:duration=first[vs];[vs][m]amix=inputs=2:normalize=0:duration=first[a]",
                         "-map", "[a]", "-c:a", "pcm_s24le", pre], check=True)
    medido = lufs(pre)[0]
    subprocess.run(FF + ["-i", pre, "-af", f"atrim=0:{dur:.3f},volume={-14.0 - medido:.2f}dB,aresample=192000,"
                         "alimiter=limit=0.84:attack=1:release=60:level=false,aresample=48000", "-ac", "2", "-c:a", "pcm_s24le", salida], check=True)
    os.remove(pre)


def audio():
    sys.path.insert(0, r"C:/Users/Gabi/.claude/skills/diseno-sonido/scripts")
    import diseno
    os.chdir(A)
    segs = json.load(open(os.path.join(D, "linea_tiempo.json"), encoding="utf-8"))
    tmp = os.path.join(AUD, "seg")
    os.makedirs(tmp, exist_ok=True)
    piezas, avisos = [], {}

    # 1) gancho (clips + título) como un solo tramo con su cama
    gan = [s for s in segs if s["tipo"] in ("clip", "titulo")]
    dg = sum(s["frames"] for s in gan) / FPS
    voz = {"voz": []}
    ev = [(0.0, "pantalla", {})]
    for s in gan:
        t0 = s["t"] / FPS
        voz["voz"] += [[lid, t0 + t] for lid, t in s["voz"]]
        if t0 > 0:
            ev.append((round(t0 - 0.12, 3), "transicion", {}))
        if s["tipo"] == "titulo":
            ev.append((round(t0 + 0.05, 3), "revelacion", {"x": 540}))
            for i in range(6):
                ev.append((round(t0 + 1.2 + i * 0.16, 3), "secuencia", {"x": 540 + (i - 2.5) * 100, "paso": i}))
            ev.append((round(t0 + 2.25, 3), "exito", {"x": 860}))
    pv = os.path.join(tmp, "gancho_voz.wav")
    pista_voz(voz, dg, pv)
    sfx = os.path.join(tmp, "gancho_sfx.wav")
    avisos["gancho"] = diseno.mezclar(ev, dur=dg, salida=sfx, voz=pv).get("avisos")
    cama = os.path.join(tmp, "gancho_cama.wav")
    subprocess.run([sys.executable, "-I", "-X", "utf8", os.path.join(A, "tools", "cama_piano.py"), cama, f"{dg:.3f}", f"--final={dg - 1.2:.3f}"], check=True)
    master(pv, sfx, cama, dg, os.path.join(tmp, "gancho.wav"))
    piezas.append(os.path.join(tmp, "gancho.wav"))

    for s in segs:
        d = s["frames"] / FPS
        nom = f"{s['tipo']}{s.get('n', '')}"
        if s["tipo"] in ("clip", "titulo"):
            continue
        if s["tipo"] == "tarjeta":
            pv = os.path.join(tmp, nom + "_voz.wav")
            pista_voz(s, d, pv)
            i = s["n"] - 1
            ev = [(0.0, "transicion", {}), (0.1, "pantalla", {"x": 540}),
                  (round(0.7 + i * 0.05, 3), "secuencia", {"x": 400 + i * 56, "paso": i})]
            sfx = os.path.join(tmp, nom + "_sfx.wav")
            avisos[nom] = diseno.mezclar(ev, dur=d, salida=sfx, voz=pv).get("avisos")
            # sin cama: voz y golpe sobre silencio, luego entra la música del capítulo
            pre = os.path.join(tmp, nom + "_pre.wav")
            subprocess.run(FF + ["-i", pv, "-i", sfx, "-filter_complex", "[0:a]aresample=48000,pan=stereo|c0=c0|c1=c0[v];[v][1:a]amix=inputs=2:normalize=0:duration=first[a]",
                                 "-map", "[a]", "-c:a", "pcm_s24le", pre], check=True)
            medido = lufs(pre)[0]
            out = os.path.join(tmp, nom + ".wav")
            subprocess.run(FF + ["-i", pre, "-af", f"atrim=0:{d:.3f},volume={-15.0 - medido:.2f}dB,alimiter=limit=0.84:level=false", "-ac", "2",
                                 "-c:a", "pcm_s24le", out], check=True)
            os.remove(pre)
            piezas.append(out)
        elif s["tipo"] == "capitulo":
            carpeta = os.path.join(A, os.path.dirname(s["props"]))
            out = os.path.join(tmp, nom + ".wav")
            if s["propia"]:
                subprocess.run(FF + ["-i", os.path.join(carpeta, "audio", "master.wav"), "-af",
                                     f"atrim=0:{d:.3f},afade=t=out:st={d - 0.7:.3f}:d=0.7", "-ac", "2", "-ar", str(SR), "-c:a", "pcm_s24le", out], check=True)
            else:
                pv = os.path.join(tmp, nom + "_voz.wav")
                pista_voz(s, d, pv)
                ev = [x for x in eventos_de(os.path.join(carpeta, "sonido.py")) if x[0] < d - 0.3]
                if s["n"] == 6:  # con voz sobra el golpe del número de bloque (ya suena la transición)
                    e6 = json.load(open(os.path.join(A, s["props"]), encoding="utf-8"))["escenas"]
                    ev = [x for x in ev if not (x[1] == "icono" and any(abs(x[0] - (e6[k] + 0.15)) < 0.02 for k in range(1, 6)))]
                sfx = os.path.join(tmp, nom + "_sfx.wav")
                avisos[nom] = diseno.mezclar(ev, dur=d, salida=sfx, voz=pv).get("avisos")
                cama = os.path.join(tmp, nom + "_cama.wav")
                subprocess.run(FF + ["-i", os.path.join(carpeta, "audio", "cama.wav"), "-af",
                                     f"atrim=0:{d:.3f},afade=t=out:st={d - 1.0:.3f}:d=1.0", "-ac", "2", "-ar", str(SR), "-c:a", "pcm_s24le", cama], check=True)
                master(pv, sfx, cama, d, out)
            piezas.append(out)
        elif s["tipo"] == "final":
            pv = os.path.join(tmp, "final_voz.wav")
            pista_voz(s, d, pv)
            ev = [(round((3 + i * 4 + 9) / 30, 3), "pop", {"x": 540 + (i - 1.5) * 110, "paso": i}) for i in range(4)]
            ev += [(1.6, "transicion", {}), (round((CIERRE_FRAMES + 18) / 30, 3), "transicion", {}), (round((CIERRE_FRAMES + 30) / 30, 3), "icono", {"x": 540})]
            sfx = os.path.join(tmp, "final_sfx.wav")
            avisos["final"] = diseno.mezclar(ev, dur=d, salida=sfx, voz=pv).get("avisos")
            cama = os.path.join(tmp, "final_cama.wav")
            subprocess.run([sys.executable, "-I", "-X", "utf8", os.path.join(A, "tools", "cama_piano.py"), cama, f"{d:.3f}", "--final=1.95"], check=True)
            master(pv, sfx, cama, d, os.path.join(tmp, "final.wav"))
            piezas.append(os.path.join(tmp, "final.wav"))

    # 2) pegar todo y medir (micro fundido de 8 ms en cada unión para que no chasquee)
    total = sum(s["frames"] for s in segs)
    todo = np.zeros((int(round(total / FPS * SR)), 2), np.float32)
    orden = [("gancho", gan[0]["t"], sum(s["frames"] for s in gan))] + [(None, s["t"], s["frames"]) for s in segs if s["tipo"] not in ("clip", "titulo")]
    rampa = int(0.008 * SR)
    for p, (_, t, n) in zip(piezas, orden):
        x = leer(p)
        m = int(round(n / FPS * SR))
        x = x[:m]
        w = np.ones(len(x), np.float32)
        w[:rampa] = np.linspace(0, 1, rampa)
        w[-rampa:] = np.linspace(1, 0, rampa)
        i = int(round(t / FPS * SR))
        todo[i:i + len(x)] += x * w[:, None]
    pre = os.path.join(AUD, "largo_pre.wav")
    escribir(pre, todo)
    li = lufs(pre)[0]
    mas = os.path.join(AUD, "largo_master.wav")
    subprocess.run(FF + ["-i", pre, "-af", f"volume={-14.0 - li:.2f}dB,aresample=192000,alimiter=limit=0.84:attack=1:release=60:level=false,aresample=48000",
                         "-c:a", "pcm_s24le", mas], check=True)
    os.remove(pre)
    li, tp = lufs(mas)
    print(f"[largo] {total / FPS:.1f} s · {li:.1f} LUFS · pico {tp:.1f} dBTP")
    print("[avisos]", {k: v for k, v in avisos.items() if v})


# ---------------- vídeo ----------------
def video():
    segs = json.load(open(os.path.join(D, "linea_tiempo.json"), encoding="utf-8"))
    args, cad = [], ""
    for i, s in enumerate(segs):
        src = os.path.join(D, s["src"]) if s["src"].startswith("render/") else os.path.join(OUT, s["src"])
        args += ["-ss", f"{s['ss']:.3f}", "-t", f"{s['frames'] / FPS + 0.2:.3f}", "-i", src]
        cad += f"[{i}:v]trim=end_frame={s['frames']},setpts=PTS-STARTPTS,fps=30,scale=1920:1080,setsar=1,format=yuv420p[v{i}];"
    cad += "".join(f"[v{i}]" for i in range(len(segs))) + f"concat=n={len(segs)}:v=1:a=0[v]"
    n = len(segs)
    mas = os.path.join(AUD, "largo_master.wav")
    salida = os.path.join(OUT, "largo01_H.mp4")
    subprocess.run(FF + args + ["-i", mas, "-filter_complex", cad, "-map", "[v]", "-map", f"{n}:a", "-c:v", "libx264", "-preset", "medium",
                                "-crf", "19", "-tune", "animation", "-pix_fmt", "yuv420p", "-c:a", "aac", "-b:a", "256k", "-shortest",
                                "-movflags", "+faststart", salida], check=True)
    # capítulos para la descripción de YouTube
    lin = ["0:00 Las 6 reglas"]
    for s in segs:
        if s["tipo"] == "tarjeta":
            t = int(s["t"] / FPS)
            c = next(c for c in G["capitulos"] if c["n"] == s["n"])
            lin.append(f"{t // 60}:{t % 60:02d} {s['n']}. {c['titulo'].capitalize()}")
    fin = next(s for s in segs if s["tipo"] == "final")
    t = int(fin["t"] / FPS)
    lin.append(f"{t // 60}:{t % 60:02d} Cierre")
    open(os.path.join(D, "capitulos.txt"), "w", encoding="utf-8").write("\n".join(lin) + "\n")
    print("\n".join(lin))


if __name__ == "__main__":
    {"plan": plan, "audio": audio, "video": video}[sys.argv[1]]()
