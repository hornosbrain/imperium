"""LF04 · saca del guion solo lo que se narra -> bloques.json (una lista de líneas por sección)."""
import json, os, re
D = os.path.dirname(os.path.abspath(__file__))
md = open(os.path.join(D, "..", "..", "guiones", "LF04_1920_veinte_dolares.md"), encoding="utf-8").read()
md = md.split("\n## Guion\n", 1)[1].split("\n## Dirección de montaje", 1)[0]
B = []
for t in map(str.strip, md.splitlines()):
    if t.startswith("### "): B.append([])
    elif t and not t.startswith(("(", "#")): B[-1].append(re.sub(r"\bRCA\b", "erre, ce, a", t))
assert len(B) == 10 and B[0][0].startswith("Despiertas") and B[9][-1].endswith("engañarla.")
json.dump(B, open(os.path.join(D, "bloques.json"), "w", encoding="utf-8"), ensure_ascii=False, indent=1)
print([sum(map(len, b)) for b in B], sum(len(b) for b in B), "líneas", sum(len(l.split()) for b in B for l in b), "palabras")
