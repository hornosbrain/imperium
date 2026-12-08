# LF01 shot plan: storyboard blocks (bloques.json, voice times) -> 3D clips (plan.json "clips") + 2D overlays ("cards").
# Run: python -I -X utf8 videos/LF01_ponzi/plan.py   (from imperium/)
import json, os, sys
HERE = os.path.dirname(os.path.abspath(__file__))
FPS = 24
B = json.load(open(os.path.join(HERE, "bloques.json"), encoding="utf8"))
L = json.load(open(os.path.join(HERE, "lineas.json"), encoding="utf8"))
END = L[-1]["t0"] + L[-1]["dur"] + 0.6

# preset cameras (local coords, y above ground) copied from src/lf3d/lf01.ts
PRE = {
  "calle": ((-1.5, 1.8, -198), (6, 2.2, -206.5), 40), "calle_noche": ((-1.5, 1.8, -198), (6, 2.2, -206.5), 40), "calle_movil": ((-1.5, 1.8, -198), (6, 2.2, -206.5), 40),
  "oficina": ((1.6, 2.3, 6.8), (-0.2, 1.25, -1.2), 42), "hanover": ((1.6, 2.3, 6.8), (-0.2, 1.25, -1.2), 42), "zarossi": ((1.6, 2.3, 6.8), (-0.2, 1.25, -1.2), 42),
  "leccion": ((1.8, 2.9, 5.2), (0, 1.0, -0.6), 40), "puerto": ((-15, 2.6, -15), (0, 5.0, 5), 42), "cocina": ((1.4, 2.0, 6.4), (-0.6, 1.3, -1.5), 42),
  "montreal": ((-9, 1.7, -3.5), (4, 3.2, 6.5), 42), "celda": ((1.3, 1.9, 5.4), (-0.6, 1.3, -1.8), 44), "hospital": ((0.9, 2.0, 5.0), (0, 1.1, -1.5), 44),
  "mansion": ((-12, 1.8, 24), (0, 5.0, -6), 42), "juzgado": ((0.4, 2.9, 6.0), (0, 1.5, -2.5), 48), "redaccion": ((-1.0, 2.2, 7.4), (0.4, 1.5, -1.5), 52),
  "escenario": ((0, 3.2, 9.5), (0, 1.6, -5), 44),
  "leccion_embudo": ((1.6, 3.9, 2.2), (0, 1.9, 0), 40), "leccion_servilleta": ((1.3, 2.6, 1.9), (1.0, 0.93, 0.2), 40), "leccion_puerta": ((1.0, 1.9, 2.8), (0, 1.3, -0.4), 40),
}
# named framings: set -> name -> (pos, look, fov)
FR = {
  "calle": {"ponzi": ((1.6, 1.7, -203.2), (3.3, 1.75, -206.8), 36), "low": ((6, 0.6, -203.5), (14, 1.2, -206.2), 38),
            "high": ((-4, 6, -197), (10, 1.5, -206), 42), "door": ((2.5, 1.6, -201), (5, 1.6, -207.5), 40), "facade": ((2, 1.5, -199), (4, 5, -208), 44),
            "queue": ((9, 1.6, -201.5), (13, 1.5, -206.2), 38)},
  "oficina": {"ponzi": ((0.2, 1.9, 3.2), (-0.4, 1.6, 0.6), 38), "counter": ((1.2, 1.6, 2.8), (0.8, 0.95, 1.6), 40), "drawers": ((2.2, 1.5, -1.2), (3.5, 0.8, -3.3), 42)},
  "leccion": {"map": ((-1.15, 3.2, 1.6), (-1.15, 0.93, -0.1), 40), "balance": ((1.8, 1.7, 2.0), (1.2, 1.4, 0), 40)},
  "puerto": {"ponzi": ((-9, 1.6, -10), (-6, 1.4, -6), 38)},
  "cocina": {"ponzi": ((-0.3, 1.8, 2.4), (-0.8, 1.5, -0.6), 40), "plates": ((-1.6, 1.6, 0.6), (-2.7, 1.2, -1.4), 40)},
  "montreal": {"door": ((-1, 1.6, 1.5), (2, 1.8, 6.6), 40)},
  "zarossi": {"ponzi": ((0.2, 1.9, 3.2), (-0.4, 1.6, 0.6), 38)},
  "celda": {"ponzi": ((-0.2, 1.7, 1.6), (-0.6, 1.6, -1.2), 40)},
  "hospital": {"ponzi": ((1.2, 1.7, 2.4), (1.6, 1.5, -0.4), 40)},
  "mansion": {"ponzi": ((-1.5, 1.5, 9), (0, 1.4, 4), 40)},
  "juzgado": {"ponzi": ((-1.2, 1.6, 3.6), (-2, 1.4, 0.9), 40), "dealer": ((2.4, 1.7, 1.2), (3.6, 1.5, -1.4), 40)},
  "redaccion": {"barron": ((2.2, 1.8, 1.2), (3.5, 1.4, -2.3), 42), "mcm": ((-1.0, 1.7, 4.6), (-1.4, 1.5, 1.6), 40)},
  "escenario": {"low": ((-6, 1.0, 3), (0, 1.0, -4), 40), "top": ((0, 3.6, 0), (0, 3.2, -6), 40)},
}
FR["calle_noche"] = FR["calle_movil"] = FR["calle"]; FR["hanover"] = FR["oficina"]

def shot(set_, fr=None, w=1.0, move="push", amt=None, roll=0, ease="io", props=None):
  return dict(set=set_, fr=fr, w=w, move=move, amt=amt, roll=roll, ease=ease, props=props or {})
S = shot
E = {"full": False}  # office 1919: empty

# block -> shots (weights split the block time). Lesson graphics the 3D can't do are 2D cards over the lesson room.
P = {
  0: [S("calle", "low", 1.2, "truck", 3), S("calle", "high", 1, "push", 0.12)],
  1: [S("calle", "door", 1, "crane", 1.2), S("calle", "ponzi", 1, "push", 0.1)],
  2: [S("calle", "queue", 1, "orbit", -8), S("calle", None, 1, "push", 0.08), S("calle", "door", 1, "push", 0.12)],
  3: [S("calle", "ponzi", 1.2, "push", 0.15), S("calle", "high", 1, "push", 0.1)],
  4: [S("puerto", None, 1.2, "push", 0.12), S("puerto", "ponzi", 1, "push", 0.1)],
  5: [S("puerto", "ponzi", 1, "zoom", 0.15)],
  6: [S("cocina", "plates", 1, "pan", -6), S("cocina", None, 1, "push", 0.1), S("cocina", "ponzi", 1, "push", 0.12)],
  7: [S("leccion", None, 1, "orbit", 10), S("leccion", "map", 1, "pull", 0.2)],
  8: [S("montreal", None, 1.2, "truck", 2), S("zarossi", None, 1, "push", 0.12), S("montreal", "door", 1, "push", 0.1)],
  9: [S("zarossi", "ponzi", 1, "push", 0.12)],
  10: [S("leccion", "balance", 1, "push", 0.15), S("leccion", "balance", 0.8, "orbit", -10)],
  11: [S("zarossi", None, 1, "pull", 0.15), S("montreal", "door", 1, "truck", 1.5, roll=6)],
  12: [S("celda", None, 1.2, "push", 0.12), S("celda", "ponzi", 1, "push", 0.15)],
  13: [S("oficina", None, 1, "push", 0.1, props=E), S("oficina", "ponzi", 1, "push", 0.12, props=E)],
  14: [S("leccion", "map", 1, "truck", 0.8)],
  15: [S("leccion", "map", 1, "zoom", 0.2)],
  16: [S("leccion_embudo", None, 1, "push", 0.12), S("leccion_embudo", None, 1, "orbit", 12)],
  17: [S("calle", "door", 1, "crane", 1.2), S("calle", "queue", 1, "push", 0.12)],
  18: [S("leccion", None, 1, "push", 0.1)],  # + 2D calculator card
  19: [S("calle", "queue", 1, "push", 0.15)],
  20: [S("calle", "queue", 1, "pull", 0.3), S("calle", None, 1, "pull", 0.3), S("calle", "high", 1, "push", 0.15)],
  21: [S("leccion", None, 1, "orbit", -10)],  # + 2D tube card
  22: [S("calle", "queue", 1, "pull", 0.3)],  # + 2D billboard card
  23: [S("calle", "high", 1, "truck", 4), S("calle", "door", 1, "truck", 1.5), S("calle", "queue", 1, "truck", 2)],
  24: [S("calle", "door", 1, "push", 0.1), S("calle", "queue", 1, "push", 0.15)],
  25: [S("mansion", None, 1.2, "crane", -2.5), S("mansion", "ponzi", 1, "push", 0.12)],
  26: [S("oficina", "counter", 1, "push", 0.15), S("oficina", "ponzi", 1, "push", 0.12), S("oficina", None, 1, "pull", 0.1)],
  27: [S("hanover", None, 1, "push", 0.1), S("hanover", "ponzi", 1, "push", 0.12)],
  28: [S("mansion", None, 1, "pull", 0.2)],  # + 2D cardboard-set card
  29: [S("juzgado", None, 1, "push", 0.1), S("juzgado", "dealer", 1, "push", 0.12, roll=6), S("juzgado", "ponzi", 1, "push", 0.12)],
  30: [S("calle", None, 1, "push", 0.12), S("calle", "ponzi", 1, "push", 0.15)],
  31: [S("redaccion", None, 1, "push", 0.15)],
  32: [S("redaccion", "barron", 1, "orbit", 10)],
  33: [S("redaccion", "barron", 1, "push", 0.15)],
  34: [S("leccion_servilleta", None, 1, "push", 0.12), S("redaccion", "barron", 0.7, "push", 0.1), S("calle", "queue", 0.8, "pull", 0.15)],
  35: [S("calle_noche", "queue", 1, "truck", 1.5, roll=8)],
  36: [S("calle_noche", "door", 1, "push", 0.1)],
  37: [S("calle_noche", "queue", 1, "orbit", 8), S("calle_noche", None, 1, "push", 0.08)],
  38: [S("leccion_puerta", None, 1, "push", 0.15), S("leccion_puerta", None, 1, "orbit", -10)],
  39: [S("redaccion", "mcm", 1, "push", 0.15)],
  40: [S("calle_noche", "high", 1, "push", 0.15), S("calle_noche", None, 1, "push", 0.1)],
  41: [S("celda", None, 1, "push", 0.15)],
  42: [S("hospital", None, 1.2, "push", 0.1), S("hospital", "ponzi", 1, "push", 0.08)],
  43: [S("calle", "high", 1, "crane", 4, ease="lin")],
  44: [S("calle_movil", None, 1, "push", 0.1), S("calle_movil", "queue", 1, "push", 0.15)],
  45: [S("calle_movil", "ponzi", 1, "push", 0.15)],
  46: [S("leccion", None, 1, "push", 0.08)],  # + 2D TEST card
  47: [S("oficina", "counter", 1, "push", 0.12), S("calle", "ponzi", 1, "push", 0.12)],
  48: [S("escenario", "low", 1, "truck", 1.5)],
  49: [S("escenario", None, 1, "push", 0.15)],
  50: [S("escenario", "top", 1, "push", 0.1)],
}
# 2D overlays on the block timeline: (block, start offset s, dur s, kind, text)
CARDS = [
  (0, 4.5, 2.5, "place", "BOSTON, 1920"), (1, 6.0, 3.5, "big", "50 % EN 45 DÍAS"), (3, 5.2, 0.25, "black", ""),
  (4, 0.0, 0.3, "flash", ""), (4, 6.0, 2.5, "place", "NOV. 1903"), (5, 0.0, 0.1, "flash", ""), (5, 2.0, 6, "quote", "«Llegué con 2,50 $ en efectivo y un millón en esperanzas»"),
  (7, 0.0, 1.6, "lesson", "LECCIÓN 1"), (7, 1.6, 12, "lesson1", ""),
  (8, 1.5, 2.5, "place", "MONTREAL, 1907"),
  (10, 0.0, 1.6, "lesson", "LECCIÓN 2"), (13, 0.5, 2.5, "place", "BOSTON, 1919"), (15, 6.0, 3.0, "big", "+400 %"),
  (16, 0.0, 1.6, "lesson", "LECCIÓN 3"), (17, 4.0, 4.0, "compare", "50 % / 45 DÍAS|5 % / AÑO"),
  (18, 0.0, 1.6, "lesson", "LECCIÓN 4"), (18, 1.6, 30, "calc", "50 % / 45 DÍAS|+2.500 % AL AÑO"),
  (19, 3.0, 4.0, "big", "100 $ → 150 $"), (20, 2.0, 15, "months", "FEB · 5.000 $|MAR · 25.000 $|MAY · +400.000 $"),
  (21, 0.0, 17, "tube", ""), (22, 0.0, 1.6, "lesson", "LECCIÓN 5"), (22, 1.6, 6, "billboard", ""),
  (23, 10.0, 4.0, "big", "10 ¢ POR CADA $"), (26, 0.0, 0.1, "flash", ""),
  (28, 0.0, 1.6, "lesson", "LECCIÓN 6"), (28, 1.6, 14, "cardboard", ""),
  (30, 8.0, 4.0, "big", "Y LE TRAE MÁS CLIENTES"), (33, 1.0, 12, "compare", "160.000.000|27.000"),
  (34, 0.0, 1.6, "lesson", "LECCIÓN 7"), (38, 0.0, 1.6, "lesson", "LECCIÓN 8"), (39, 5.0, 3.0, "place", "2 DE AGOSTO"),
  (40, 2.0, 3.0, "place", "12 AGOSTO 1920"), (40, 8.0, 4.0, "big", "−20.000.000 $"), (41, 3.0, 3.0, "place", "1934"),
  (42, 6.0, 3.0, "big", "75 $"), (43, 5.0, 5.0, "big", "MADOFF 2008 · 65.000 M$"),
  (44, 5.0, 3.0, "big", "1 % DIARIO"), (44, 9.0, 3.0, "big", "«GESTOR» DE INSTAGRAM"), (44, 13.0, 3.0, "big", "GANA RECLUTANDO"),
  (46, 0.0, 1.6, "lesson", "TEST"), (46, 1.6, 26, "test", "¿Lo pasas a un año?|¿De dónde sale el dinero?|¿Está registrado? (CNMV)|Sacar dinero no prueba nada"),
  (47, 4.0, 2.0, "big", "¿Y?"), (47, 9.2, 4.0, "big", "FICHA GRATIS · EN LA DESCRIPCIÓN"), (50, 0.0, 4.0, "kicker", "Si no sabes de dónde sale el dinero, el dinero eres tú."),
  (50, 4.4, 3.5, "big", "SUSCRÍBETE"),
]

def sub(a, b): return [round(a[i] - b[i], 3) for i in range(3)]
clips, t = [], 0.0
for blk in B:
  n = blk["n"]; t1 = END if n == len(B) - 1 else B[n + 1]["t0"]
  shots = P[n]; W = sum(s["w"] for s in shots); tb = blk["t0"] if n else 0.0
  for i, s in enumerate(shots):
    dur = (t1 - tb) * s["w"] / W
    f0, f1 = round(t * FPS), round((t + dur) * FPS); t += dur
    seg = {"frames": f1 - f0, "move": s["move"], "ease": s["ease"]}
    if s["amt"] is not None: seg["amt"] = s["amt"]
    if s["roll"]: seg["roll"] = s["roll"]
    if s["fr"]:
      pos, look, fov = FR[s["set"]][s["fr"]]; ppos, plook, pfov = PRE[s["set"]]
      seg["dp"], seg["dl"], seg["fov"] = sub(pos, ppos), sub(look, plook), fov
    clips.append({"id": f"{len(clips):03d}", "block": n, "f0": f0, "set": s["set"], "seg": seg, **s["props"]})
  assert abs(t - t1) < 1e-6, (n, t, t1)
cards = [{"block": b, "f0": round((B[b]["t0"] + o) * FPS), "frames": round(d * FPS), "kind": k, "text": x} for b, o, d, k, x in CARDS]
total = round(END * FPS)
json.dump({"fps": FPS, "frames": total, "clips": clips, "cards": cards}, open(os.path.join(HERE, "plan.json"), "w", encoding="utf8"), ensure_ascii=False, indent=1)
print(len(clips), "clips,", len(cards), "cards,", total, "frames =", round(END / 60, 2), "min")
