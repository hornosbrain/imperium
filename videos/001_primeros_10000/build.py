"""001 · Ley 01: saca los tiempos de escenas y señales a partir de la voz (timing.json) y escribe props.json.
Uso: python -I -X utf8 videos/001_primeros_10000/build.py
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
    "recta": w(1, "línea"), "diez": w(1, "si"), "cien": w(1, "cien"),
    "rinde": w(2, "rinde"),
    "ciegas": w(4, "ciegas"), "que": w(4, "qué"), "quien": w(4, "quién"), "pagar": w(4, "alguien"),
    "nada": w(5, "nada"), "lanzas": w(5, "lanzas"), "seis": w(5, "seis"),
    "noloes": w(6, "no"),
    "que8": w(7, "qué"), "quien8": w(7, "quién"), "pagan8": w(7, "pagan"),
    "abajo": w(8, "abajo"), "diezmil": w(8, "diez"), "maquina": w(8, "máquina"),
    "misma": w(9, "misma"), "diezveces": w(9, "diez"),
    "construir": w(11, "construir"), "fin": round(fin_voz, 3),
}
props = {"escenas": escenas, "cues": cues, "durationInFrames": round(total * FPS), "offset": OFFSET, "fps": FPS}
json.dump(props, open(os.path.join(D, "props.json"), "w", encoding="utf-8"), ensure_ascii=False, indent=1)
print("escenas:", escenas)
print("cues:", cues)
print(f"total {total:.1f} s · {props['durationInFrames']} fotogramas")
