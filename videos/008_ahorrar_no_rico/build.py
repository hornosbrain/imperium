"""008 · Ley 05: tiempos de escenas y señales a partir de la voz (timing.json) → props.json.
Uso: python -I -X utf8 videos/008_ahorrar_no_rico/build.py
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
    "pobre": w(0, "pobre"), "rico": w(0, "rico"),
    "mayoria": w(1, "mayoría"), "bastante": w(1, "bastante"), "guardar": w(1, "guardar"), "distintas": w(1, "distintas"),
    "quitarle": w(2, "quitarle"), "trabajar": w(2, "trabajar"), "mas": w(2, "más"),
    "sergio": w(3, "sergio"), "mil": w(3, "mil"), "trescientos": w(3, "trescientos"), "fallar": w(3, "fallar"),
    "sale": w(4, "sale"), "viaja": w(4, "viaja"), "capricho": w(4, "capricho"), "diez": w(4, "diez"), "treinta": w(4, "treinta"),
    "inflacion": w(5, "inflación"), "quitado": w(5, "quitado"),
    "elena": w(6, "elena"), "segundo": w(6, "segundo"), "curso": w(6, "curso"), "ordenador": w(6, "ordenador"), "web": w(6, "web"),
    "servicio": w(7, "servicio"), "pierde": w(7, "pierde"), "tercero": w(7, "tercero"), "cuatrocientos": w(7, "cuatrocientos"),
    "sergio8": w(7, "sergio"), "entero": w(7, "entero"),
    "esperar": w(8, "esperar"), "multiplicarse": w(8, "multiplicarse"),
    "guardan": w(9, "guardan"), "gastan": w(9, "gastan"),
    "colchon": w(10, "colchón"), "dormir": w(10, "dormir"),
    "seguridad": w(11, "seguridad"), "dormido": w(11, "dormido"),
    "rico13": w(12, "rico"), "gastarlo": w(12, "gastarlo"), "fin": round(fin_voz, 3),
}
# línea 8: el alineado se descuadra con «cuatrocientos» (whisper oye «400»); tiempos medidos a mano con whisper small
cues.update({k: round(v + OFFSET, 3) for k, v in {"servicio": 46.6, "pierde": 48.6, "tercero": 50.1, "cuatrocientos": 51.1,
                                                    "sergio8": 53.6, "entero": 54.9}.items()})
props = {"escenas": escenas, "cues": cues, "durationInFrames": round(total * FPS), "offset": OFFSET, "fps": FPS}
json.dump(props, open(os.path.join(D, "props.json"), "w", encoding="utf-8"), ensure_ascii=False, indent=1)
print("escenas:", escenas)
print("cues:", cues)
print(f"total {total:.1f} s · {props['durationInFrames']} fotogramas")
