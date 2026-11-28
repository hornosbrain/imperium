"""004 · Fábula 01 · Los cinco perros: tiempos de escenas y señales a partir de la voz (timing.json) → props.json.
Uso: python -I -X utf8 videos/004_cinco_perros/build.py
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
# escenas: 1 → L1 · 2 → L2-3 · 3 → L4 · 4 → L5-6 · 5 → L7 · 6 → L8 · 7 → L9 · 8 → L10 · 9 → L11-12 · 10 → L13 · 11 → L14-15
escenas = [0.0] + [round(L[i]["start"] + OFFSET - 0.15, 3) for i in (1, 3, 4, 6, 7, 8, 9, 10, 12, 13)]
fin_voz = L[-1]["end"] + OFFSET
escenas.append(round(fin_voz + 2.0, 3))  # aquí entra el cierre de logo
total = escenas[-1] + 108 / FPS + 1.1

cues = {
    "valla": w(0, "valla"), "noche": w(0, "noche"), "nunca": w(0, "nunca"),
    "granjero": w(1, "granjero"), "cinco": w(1, "cinco"),
    "juntos": w(2, "juntos"), "derribado": w(2, "derribado"), "sabia": w(2, "sabía"),
    "nunca3": w(3, "nunca"), "juntos3": w(3, "juntos"),
    "primero": w(4, "primero"), "hueso": w(4, "hueso"), "mejor": w(4, "mejor"),
    "segundo": w(5, "segundo"), "fuego": w(5, "fuego"), "tercero": w(5, "tercero"), "caricia": w(5, "caricia"), "demas": w(5, "demás"),
    "favorito": w(6, "favorito"), "vigilar": w(6, "vigilar"), "cuatro": w(6, "cuatro"),
    "ladraban": w(7, "ladraban"), "sobras": w(7, "sobras"), "ninguno": w(7, "ninguno"), "valla7": w(7, "valla"),
    "anos": w(8, "años"), "vieja": w(8, "vieja"), "pie": w(8, "pie"),
    "fabula": w(9, "fábula"), "real": w(9, "real"), "divide": w(9, "divide"),
    "controlarte": w(10, "controlarte"), "ganarte": w(10, "ganarte"), "compitas": w(10, "compitas"), "tuyos": w(10, "tuyos"),
    "empresas": w(11, "empresas"), "amigos": w(11, "amigos"), "familias": w(11, "familias"),
    "especial": w(12, "especial"), "enfrenta": w(12, "enfrenta"), "premiando": w(12, "premiando"), "vigilar12": w(12, "vigilar"), "valla12": w(12, "valla"),
    "pregunta": w(13, "pregunta"), "favorito13": w(13, "favorito"),
    "romperiais": w(14, "romperíais"), "pelear": w(14, "pelear"), "vosotros": w(14, "vosotros"),
    "fin": round(fin_voz, 3),
}
props = {"escenas": escenas, "cues": cues, "durationInFrames": round(total * FPS), "offset": OFFSET, "fps": FPS}
json.dump(props, open(os.path.join(D, "props.json"), "w", encoding="utf-8"), ensure_ascii=False, indent=1)
print("escenas:", escenas)
print("cues:", json.dumps(cues, ensure_ascii=False))
print(f"total {total:.1f} s · {props['durationInFrames']} fotogramas")
