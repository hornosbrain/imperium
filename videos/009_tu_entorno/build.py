"""009 · Ley 06: tiempos de escenas y señales a partir de la voz (timing.json) → props.json.
Uso: python -I -X utf8 videos/009_tu_entorno/build.py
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
    "talento": w(0, "talento"), "entorno": w(0, "entorno"),
    "mayoria": w(1, "mayoría"), "encima": w(1, "encima"), "destacar": w(1, "destacar"), "salir": w(1, "salir"),
    "mejor": w(2, "mejor"), "arriba": w(2, "arriba"), "sotano": w(2, "sótano"),
    "daniel": w(3, "daniel"), "dos": w(3, "dos"),
    "futbol": w(4, "fútbol"), "caro": w(4, "caro"), "propone": w(4, "propone"), "otros": w(4, "otros"),
    "semana": w(5, "semana"), "tres": w(5, "tres"), "empresa": w(5, "empresa"),
    "precios": w(6, "precios"), "hora": w(6, "hora"), "cinco": w(6, "cinco"), "normal7": w(6, "normal"),
    "sube": w(7, "sube"), "doble": w(7, "doble"), "aprendido": w(7, "aprendido"), "cambiado": w(7, "cambiado"),
    "copias": w(8, "copias"), "ves": w(8, "ves"), "cifras": w(8, "cifras"), "techo": w(8, "techo"),
    "curso": w(9, "curso"), "cambiar": w(9, "cambiar"),
    "abandonar": w(10, "abandonar"), "sumar": w(10, "sumar"), "pasos": w(10, "pasos"),
    "talento12": w(11, "talento"), "normal12": w(11, "normal"), "fin": round(fin_voz, 3),
}
props = {"escenas": escenas, "cues": cues, "durationInFrames": round(total * FPS), "offset": OFFSET, "fps": FPS}
json.dump(props, open(os.path.join(D, "props.json"), "w", encoding="utf-8"), ensure_ascii=False, indent=1)
print("escenas:", escenas)
print("cues:", cues)
print(f"total {total:.1f} s · {props['durationInFrames']} fotogramas")
