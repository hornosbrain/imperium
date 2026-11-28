"""002 · Ley 02: tiempos de escenas y señales a partir de la voz (timing.json) → props.json.
Uso: python -I -X utf8 videos/002_ganar_no_es_rico/build.py
props.json lo leen las escenas (Remotion, --props) y el diseño de sonido: una sola fuente de tiempos."""
import json
import os
import re

D = os.path.dirname(os.path.abspath(__file__))
T = json.load(open(os.path.join(D, "timing.json"), encoding="utf-8"))
OFFSET = 0.30  # la voz entra 0,3 s después del primer fotograma
FPS = 30
norm = lambda s: re.sub(r"[^\w]", "", s.lower())  # noqa: E731


def w(linea, palabra, n=1):
    """Inicio (s) de la n-ésima vez que aparece `palabra` en la línea."""
    k = 0
    for x in T["words"]:
        if x["line"] == linea and norm(x["w"]) == norm(palabra):
            k += 1
            if k == n:
                return round(x["start"] + OFFSET, 3)
    raise SystemExit(f"no encuentro «{palabra}» ({n}) en la línea {linea + 1}")


L = T["lines"]
escenas = [0.0] + [round(l["start"] + OFFSET - 0.15, 3) for l in L[1:]]
fin_voz = L[-1]["end"] + OFFSET
escenas.append(round(fin_voz + 2.0, 3))  # aquí entra el cierre de logo
total = escenas[-1] + 108 / FPS + 1.1

cues = {
    "lejos": w(0, "lejos"), "rico": w(0, "rico"),
    "mismo": w(1, "mismo"), "noson": w(1, "no"), "dos": w(1, "dos"),
    "cobrar": w(2, "cobrar"), "hacerse": w(2, "hacerse"), "pagando": w(2, "pagando"),
    "dos3": w(3, "dos"), "vez": w(3, "vez"),
    "marcos": w(4, "marcos"), "semana": w(4, "semana"),
    "encargo": w(5, "encargo"), "horas": w(5, "horas"), "hoy": w(5, "hoy"),
    "nunca": w(6, "nunca"), "audiencia": w(6, "audiencia"), "producto": w(6, "producto"), "algo": w(6, "algo"),
    "diez": w(7, "diez"), "tres": w(7, "tres"), "trabajado": w(7, "trabajado"), "lunes": w(7, "lunes"), "cero": w(7, "cero"),
    "unavez": w(8, "vez"), "nada": w(8, "nada"), "hasta": w(8, "hasta"), "siempre": w(8, "siempre"),
    "hoy9": w(9, "hoy"), "crecer": w(9, "crecer"),
    "facturas": w(10, "facturas"), "cobrar10": w(10, "cobrar"),
    "robe": w(11, "robe"), "vida": w(11, "vida"), "fin": round(fin_voz, 3),
}
props = {"escenas": escenas, "cues": cues, "durationInFrames": round(total * FPS), "offset": OFFSET, "fps": FPS}
json.dump(props, open(os.path.join(D, "props.json"), "w", encoding="utf-8"), ensure_ascii=False, indent=1)
print("escenas:", escenas)
print("cues:", cues)
print(f"total {total:.1f} s · {props['durationInFrames']} fotogramas")
