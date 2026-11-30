"""Modelo: tiempos de escenas y señales a partir de la voz (timing.json) → props.json.
Copia esta carpeta a videos/NNN_tema/, cambia CUES por las palabras de tu guion y corre:
    python -I -X utf8 videos/NNN_tema/build.py
props.json lo leen las escenas (Remotion, --props) y el sonido: una sola fuente de tiempos."""
import json
import os
import re

D = os.path.dirname(os.path.abspath(__file__))
T = json.load(open(os.path.join(D, "timing.json"), encoding="utf-8"))
OFFSET = 0.30  # la voz entra 0,3 s después del primer fotograma
FPS = 30
CIERRE_S = 3.6  # pantalla de cierre (logo + nombre + frase)
norm = lambda s: re.sub(r"[^\w]", "", s.lower())  # noqa: E731


def w(linea, palabra, n=1):
    """Inicio (s) de la n-ésima vez que aparece `palabra` en la línea `linea` (0 = primera)."""
    k = 0
    for x in T["words"]:
        if x["line"] == linea and norm(x["w"]) == norm(palabra):
            k += 1
            if k == n:
                return round(x["start"] + OFFSET, 3)
    raise SystemExit(f"no encuentro «{palabra}» ({n}) en la línea {linea + 1}: revisa timing.json (los números a veces salen en cifras)")


L = T["lines"]
# Una escena por línea de narración; entra 0,15 s antes de que empiece la frase.
escenas = [0.0] + [round(l["start"] + OFFSET - 0.15, 3) for l in L[1:]]
fin_voz = L[-1]["end"] + OFFSET
escenas.append(round(fin_voz + 2.0, 3))  # aquí entra el cierre de marca
total = escenas[-1] + CIERRE_S + 1.1

# Palabras donde pasa algo en pantalla (aparece un objeto, sube un contador…). Nombre libre → (línea, palabra).
CUES = {
    "gancho": (0, "dinero"),  # cambia por una palabra de tu primera línea
    # "cifra": (3, "euros"),
}
cues = {k: w(*v) for k, v in CUES.items()}
cues["fin"] = round(fin_voz, 3)

# palabras para los subtítulos pixelados del HUD: [inicio, fin, palabra] ya con el desfase
palabras = [[round(x["start"] + OFFSET, 3), round(x["end"] + OFFSET, 3), x["w"]] for x in T["words"]]

props = {"escenas": escenas, "cues": cues, "palabras": palabras, "durationInFrames": round(total * FPS), "offset": OFFSET, "fps": FPS}
json.dump(props, open(os.path.join(D, "props.json"), "w", encoding="utf-8"), ensure_ascii=False, indent=1)
print("escenas:", escenas)
print("cues:", cues)
print(f"total {total:.1f} s · {props['durationInFrames']} fotogramas")
