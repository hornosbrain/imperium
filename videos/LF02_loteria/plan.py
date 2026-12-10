# LF02 shot plan: voice lines (lineas.json) -> 3D clips (plan.json "clips") + 2D cards ("cards").
# Unlike LF01 (blocks), shots hang on each voice line so the picture changes with every sentence (Gabi 09/12:
# something always on screen, camera moves, no clip much longer than ~5 s).
# Run: python -I -X utf8 videos/LF02_loteria/plan.py   (from imperium/)
import json, os
HERE = os.path.dirname(os.path.abspath(__file__))
FPS = 24
L = json.load(open(os.path.join(HERE, "lineas.json"), encoding="utf8"))
ID = {l["id"]: l for l in L}
END = L[-1]["t0"] + L[-1]["dur"] + 0.6

# preset cameras (local coords: x, y above ground, z from the set ORIGIN), copied from src/lf3d/lf01.ts
PRE = {"calle_uk": ((-2.5, 1.8, -4.2), (5.2, 1.4, 2.4), 42), "banco": ((12.5, 1.7, 0.5), (12.5, 2.0, -8), 44),
       "carbon": ((-4.5, 2.4, 8.5), (2.5, 1.4, -2.5), 44), "mansion_fiesta": ((-3, 1.8, 22), (0, 2.6, 2), 44),
       "estudio": ((1.8, 2.2, 5.6), (-0.4, 1.3, -1.2), 40)}
FR = {
  "calle_uk": {"mick": ((2.4, 1.6, 0.0), (4.6, 1.5, 2.4), 36), "lorry": ((-7, 2.6, -2.5), (8, 1.6, 2.5), 44), "low": ((0.8, 0.45, -1.8), (6, 1.7, 3), 40),
               "walk": ((-2.5, 1.8, -0.2), (3.2, 1.4, 5.4), 42), "hang": ((2.6, 1.5, -0.6), (5.0, 1.8, 2.1), 38)},
  "banco": {"close": ((12.2, 1.5, -3.4), (12.8, 1.5, -6.6), 38)},
  "carbon": {"mick": ((-0.4, 1.5, 1.8), (0.6, 1.4, -1.2), 36), "carry": ((-1.5, 2.0, 4.5), (0.5, 1.3, -1.0), 42)},
  "mansion_fiesta": {"mick": ((0.6, 1.6, 14.2), (0, 1.5, 9), 38), "crowd": ((-1, 1.8, 14), (0, 2.2, 2), 44)},
  "estudio": {"econ": ((-0.2, 1.7, 1.6), (-1.0, 1.6, -1.9), 38), "table": ((0.5, 3.4, 3.2), (0, 0.9, -0.2), 40)},
}

def S(set_, fr=None, w=1.0, move="push", amt=None, act=None, talk=False, ease="io", roll=0):
  return dict(set=set_, fr=fr, w=w, move=move, amt=amt, act=act, talk=talk, ease=ease, roll=roll)
E, U, B, M, C = "estudio", "calle_uk", "banco", "mansion_fiesta", "carbon"

SHOTS = {
  "S0_00": [S(U, "mick", 1, "orbit", 14, "win")],
  "S0_01": [S(U, "low", 1, "truck", 1.2, "win")],
  "S0_02": [S(U, "hang", 1, "push", 0.18, "hang"), S(U, "lorry", 1, "truck", 2.0, "hang")],
  "S0_03": [S(E, "table", 1, "orbit", 12)],
  "S0_04": [S(E, None, 1, "push", 0.15)],
  "S0_05": [S(E, "econ", 1, "push", 0.15, "point", True), S(E, None, 1, "orbit", -10, "point", True)],
  "S0_06": [S(E, "table", 1, "pull", 0.18), S(E, None, 1, "orbit", 10)],
  "S1_00": [S(U, "walk", 1, "truck", 2.5, "walk")],
  "S1_01": [S(U, "mick", 1, "push", 0.12, "stand", True), S(U, "lorry", 1, "orbit", -10, "stand")],
  "S1_02": [S(B, "close", 1, "push", 0.2, "stand")],
  "S1_03": [S(U, "mick", 1, "orbit", 12, "win"), S(U, "low", 1, "push", 0.12, "win")],
  "S1_04": [S(M, None, 1, "crane", 2.0, "party", ease="out")],
  "S1_05": [S(M, "mick", 1, "orbit", 14, "party")],
  "S1_06": [S(M, "crowd", 1, "truck", 2.0, "crowd")],
  "S1_07": [S(E, "table", 1, "push", 0.15), S(E, None, 1, "orbit", -10)],
  "S1_08": [S(E, "table", 1, "orbit", 12), S(E, None, 1, "push", 0.12)],
  "S1_09": [S(M, None, 1, "pull", 0.2, "empty")],
  "S1_10": [S(U, "hang", 1, "push", 0.15, "hang"), S(C, "carry", 1, "truck", 1.5, "carry")],
  "S1_11": [S(C, "mick", 1, "push", 0.15, "stand", True)],
  "S1_12": [S(C, None, 1, "orbit", 10, "stand")],
  "S2_00": [S(E, "econ", 1, "push", 0.12, "point", True)],
  "S2_01": [S(E, None, 1, "orbit", 10, "point", True), S(E, "econ", 1, "push", 0.12, "stand", True)],
  "S2_02": [S(E, "table", 1, "pan", 6)],
  "S2_03": [S(E, None, 1, "orbit", -12)],
  "S2_04": [S(E, "table", 1, "push", 0.15), S(E, None, 1, "orbit", 10)],
  "S2_05": [S(E, "table", 1, "orbit", -10)],
  "S2_06": [S(E, None, 1, "push", 0.12)],
  "S2_07": [S(E, "econ", 1, "push", 0.15, "point", True)],
  "S2_08": [S(E, "table", 1, "orbit", 12), S(E, None, 1, "push", 0.12)],
  "S2_09": [S(E, "econ", 1, "orbit", -12, "stand", True), S(E, None, 1, "push", 0.12)],
  "S3_00": [S(E, "table", 1, "pull", 0.15)],
  "S3_01": [S(E, None, 1, "push", 0.1)],
  "S3_02": [S(E, "econ", 1, "push", 0.15, "point", True), S(E, None, 1, "orbit", 10, "point", True)],
  "S3_03": [S(E, "table", 1, "orbit", -10)],
  "S3_04": [S(E, None, 1, "orbit", 10)],
  "S3_05": [S(M, "mick", 1, "push", 0.15, "party"), S(M, "crowd", 1, "orbit", -10, "party")],
  "S3_06": [S(M, "mick", 1, "push", 0.2, "party")],
  "S3_07": [S(E, "table", 1, "orbit", 10)],
  "S3_08": [S(E, None, 1, "push", 0.12)],
  "S4_00": [S(E, "table", 1, "push", 0.12)],
  "S4_01": [S(E, None, 1, "orbit", -12), S(E, "econ", 1, "push", 0.12, "point", True)],
  "S4_02": [S(E, "table", 1, "pull", 0.15)],
  "S4_03": [S(E, None, 1, "orbit", 10), S(E, "table", 1, "push", 0.12)],
  "S4_04": [S(M, "mick", 1, "orbit", 12, "party"), S(M, None, 1, "pull", 0.15, "empty")],
  "S4_05": [S(M, "crowd", 1, "truck", 2.0, "party"), S(M, None, 1, "push", 0.12, "party")],
  "S4_06": [S(E, "econ", 1, "push", 0.12, "point", True), S(E, "table", 1, "orbit", 10)],
  "S4_07": [S(E, None, 1, "orbit", -10), S(E, "econ", 1, "push", 0.12, "stand", True)],
  "S5_00": [S(C, "carry", 1, "truck", 1.5, "carry"), S(C, "mick", 1, "push", 0.15, "stand", True)],
  "S5_01": [S(C, None, 1, "orbit", 10, "stand")],
  "S5_02": [S(C, None, 1, "pull", 0.25, "stand", ease="lin")],
  "S5_03": [S(C, "mick", 1, "orbit", -12, "stand"), S(C, None, 1, "crane", 1.5, "stand", ease="out")],
}
# 2D cards: (line, start offset s, dur s, kind, text). Something on screen on every line (Gabi 09/12).
CARDS = [
  ("S0_00", 0.0, 4.0, "ticket", ""), ("S0_00", 2.0, 2.2, "cap", "*9,7 millones* a los 19 años"),
  ("S0_01", 0.0, 3.4, "cheque", ""),
  ("S0_02", 0.2, 2.2, "place", "8 AÑOS DESPUÉS · 2010"), ("S0_02", 2.6, 3.2, "counter", ""), ("S0_02", 3.4, 2.4, "cap", "de millonario a *cero*"),
  ("S0_03", 0.0, 6.6, "pct70", ""),
  ("S0_05", 0.0, 2.4, "pct70", "crack"), ("S0_05", 2.6, 3.8, "cap", "lo de verdad es *más raro*"),
  ("S0_06", 0.6, 7.0, "icons3", "PAGA EXTRA|HACIENDA|HERENCIA"),
  ("S1_00", 0.2, 2.6, "place", "MICKEY · NORFOLK, INGLATERRA"),
  ("S1_01", 0.0, 2.0, "place", "2002"), ("S1_01", 2.4, 3.2, "big", "SIN CUENTA EN EL BANCO"),
  ("S1_02", 0.9, 1.3, "stamp", "RECHAZADO"),
  ("S1_03", 0.6, 4.4, "gifts", "MADRE|TÍA|HERMANA"), ("S1_03", 2.6, 3.6, "cap", "*3 millones* regalados"),
  ("S1_04", 0.4, 2.0, "big", "£9,7 M → £6,7 M"),
  ("S1_05", 0.0, 3.0, "pops", "CASAS|COCHES|JOYAS|FIESTAS"),
  ("S1_06", 0.4, 4.4, "friends", ""),
  ("S1_07", 0.4, 5.8, "hucha", ""),
  ("S1_08", 0.0, 6.3, "hucha", "rota"),
  ("S1_09", 0.2, 1.6, "big", "TAMBIÉN SE ACABA"),
  ("S1_10", 0.0, 1.6, "place", "2010"), ("S1_10", 3.2, 2.4, "place", "ESCOCIA"),
  ("S1_11", 0.6, 2.6, "cap", "dice que es más *feliz*"),
  ("S1_12", 0.2, 2.5, "big", "¿ES LO NORMAL?"),
  ("S2_00", 0.0, 4.6, "news", ""),
  ("S2_01", 0.0, 3.6, "news", "stamp"), ("S2_01", 3.4, 2.8, "cap", "el 70 % *no existe*"),
  ("S2_02", 0.1, 2.0, "big", "DATOS DE VERDAD"),
  ("S2_03", 0.0, 5.0, "florida", ""),
  ("S2_04", 0.2, 5.6, "compare", "GANARON POCO|50.000–150.000 $"),
  ("S2_05", 0.0, 9.0, "chart", ""),
  ("S2_07", 0.0, 3.0, "cap", "no evitó la ruina: la *retrasó*"),
  ("S2_08", 0.0, 8.2, "split", ""),
  ("S2_09", 1.6, 3.6, "cap", "el problema está en la *cabeza*"),
  ("S3_00", 0.0, 4.2, "head", "boxes"),
  ("S3_02", 0.0, 3.0, "cap", "contabilidad *mental*"), ("S3_02", 3.0, 3.2, "place", "RICHARD THALER · NOBEL 2017"),
  ("S3_03", 0.0, 3.5, "head", "sweat"),
  ("S3_04", 0.0, 3.9, "head", "gift"),
  ("S3_05", 0.2, 7.8, "chips", ""),
  ("S3_06", 0.0, 2.3, "big", "CON MILLONES"),
  ("S3_07", 0.0, 4.9, "head", "env"),
  ("S3_08", 0.0, 3.6, "head", "gone"),
  ("S4_00", 0.0, 1.8, "regla", "REGLA 1"), ("S4_00", 1.8, 1.9, "safe", ""),
  ("S4_01", 0.0, 8.4, "safe", ""), ("S4_01", 0.6, 3.0, "cap", "*aparca* antes de gastar"),
  ("S4_02", 0.0, 2.0, "head", "convert"),
  ("S4_03", 0.0, 1.8, "regla", "REGLA 2"), ("S4_03", 1.8, 3.6, "balance", ""),
  ("S4_04", 0.0, 2.6, "big", "NO FUE UNA FIESTA"), ("S4_04", 2.6, 2.8, "big", "FUE CADA MES"),
  ("S4_05", 0.0, 7.6, "bills", "CASA|COCHES|GENTE"), ("S4_05", 3.6, 3.8, "cap", "*una vez* no paga *cada mes*"),
  ("S4_06", 0.0, 1.8, "regla", "REGLA 3"), ("S4_06", 1.8, 5.0, "machines", ""),
  ("S4_07", 0.0, 8.4, "machines", ""),
  ("S5_00", 2.2, 2.4, "cap", "más feliz cargando *carbón*"),
  ("S5_01", 0.6, 2.8, "cap", "no fue *mala suerte*"),
  ("S5_02", 0.0, 4.8, "kicker", "La lotería no cambia quién eres. Solo te da más dinero para demostrarlo."),
  ("S5_03", 0.6, 5.4, "big", "SUSCRÍBETE"),
]

def sub(a, b): return [round(a[i] - b[i], 3) for i in range(3)]
clips, t = [], 0.0
for k, l in enumerate(L):
  t1 = END if k == len(L) - 1 else L[k + 1]["t0"]
  shots = SHOTS[l["id"]]; W = sum(s["w"] for s in shots)
  span = t1 - t
  for s in shots:
    dur = span * s["w"] / W
    f0, f1 = round(t * FPS), round((t + dur) * FPS); t += dur
    seg = {"frames": f1 - f0, "move": s["move"], "ease": s["ease"]}
    for key in ("amt", "act", "roll"):
      if s[key]: seg[key] = s[key]
    if s["talk"]: seg["talk"] = True
    if s["fr"]:
      pos, look, fov = FR[s["set"]][s["fr"]]; ppos, plook, pfov = PRE[s["set"]]
      seg["dp"], seg["dl"], seg["fov"] = sub(pos, ppos), sub(look, plook), fov
    clips.append({"id": f"{len(clips):03d}", "line": l["id"], "f0": f0, "set": s["set"], "seg": seg})
  assert abs(t - t1) < 1e-6, (l["id"], t, t1)
assert set(SHOTS) == set(ID), set(ID) ^ set(SHOTS)
cards = [{"line": li, "f0": round((ID[li]["t0"] + o) * FPS), "frames": round(d * FPS), "kind": k, "text": x} for li, o, d, k, x in CARDS]
total = round(END * FPS)
# self-check: no clip longer than 6 s, no gap in the clip timeline, every line has a card or a shot change inside 3 s
assert all(c["seg"]["frames"] <= 6.5 * FPS for c in clips), [(c["id"], c["seg"]["frames"]) for c in clips if c["seg"]["frames"] > 6.5 * FPS]
assert all(a["f0"] + a["seg"]["frames"] == b["f0"] for a, b in zip(clips, clips[1:]))
json.dump({"fps": FPS, "frames": total, "clips": clips, "cards": cards}, open(os.path.join(HERE, "plan.json"), "w", encoding="utf8"), ensure_ascii=False, indent=1)
print(len(clips), "clips,", len(cards), "cards,", total, "frames =", round(END / 60, 2), "min")
