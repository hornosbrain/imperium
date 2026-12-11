# LF03 shot plan: voice lines (lineas.json) -> 3D clips (plan.json "clips") + 2D cards ("cards"), as LF02.
# From LF03 (Gabi 11/12): the 3D camera stays almost still (small push/pull, orbit only in 2 peaks); movement comes
# from Cam2D in LF03Edit (alternating push/pull per clip + punch-in on strong cards) and from the cards themselves.
# Run: python -I -X utf8 videos/LF03_impuestos/plan.py   (from imperium/)
import json, os
HERE = os.path.dirname(os.path.abspath(__file__))
FPS = 24
L = json.load(open(os.path.join(HERE, "lineas.json"), encoding="utf8"))
ID = {l["id"]: l for l in L}
END = L[-1]["t0"] + L[-1]["dur"] + 0.6

# preset cameras (local: x, y above ground, z from the set ORIGIN), copied from src/lf3d/lf01.ts
PRE = {"bar": ((1.2, 1.9, 5.6), (-0.4, 1.3, -1.6), 44), "torre": ((1.4, 2.0, 6.2), (-0.2, 1.4, -2.0), 44),
       "bancoin": ((1.0, 1.9, 6.2), (-1.4, 1.6, -1.6), 46), "notaria": ((0.8, 1.9, 5.4), (0, 1.4, -1.8), 44),
       "estudio3": ((1.4, 2.0, 4.3), (-0.4, 1.3, -1.2), 40)}
FR = {
  "bar": {"carlos": ((0.2, 1.75, 1.8), (-0.5, 1.6, -2.1), 38), "table": ((-2.6, 1.6, 4.6), (-3.9, 1.1, 1.6), 40)},
  "torre": {"victor": ((0.6, 1.7, 1.6), (0, 1.4, -2.25), 38), "fridge": ((2.6, 1.6, 0.8), (4.25, 1.2, -3.2), 40), "chart": ((2.0, 1.8, 1.2), (5.9, 1.9, -1.6), 40)},
  "bancoin": {"counter": ((-1.0, 1.7, 2.6), (-2.6, 1.4, -1.2), 40), "banker": ((-1.6, 1.6, 0.9), (-2.0, 1.5, -2.2), 36)},
  "notaria": {"chair": ((0, 1.5, 1.6), (0, 1.3, -2.6), 38), "photo": ((0, 2.2, 0.8), (0, 2.4, -4), 32)},
  "estudio3": {"table": ((0.6, 2.9, 2.6), (0, 1.0, -0.4), 42), "blocks": ((-0.8, 1.6, 2.0), (-1.4, 1.3, 0.2), 38), "calc": ((1.2, 1.6, 1.4), (0.55, 1.4, -0.55), 36)},
}

def S(set_, fr=None, act=None, move="push", amt=0.05, talk=False, ease="io", w=1.0):
  return dict(set=set_, fr=fr, w=w, move=move, amt=amt, act=act, talk=talk, ease=ease)
B, T, K, N, E = "bar", "torre", "bancoin", "notaria", "estudio3"
def P(*a, **k): return S(*a, **{"move": "pull", **k})

SHOTS = {
  "S0_00": [S(E, "table"), P(E, "blocks")],
  "S0_01": [S(E, None)],
  "S0_02": [S(B, "carlos", "serve"), P(B, None, "stand")],
  "S0_03": [S(B, "carlos", "talk", talk=True)],
  "S0_04": [P(T, "victor", "smug")],
  "S0_05": [S(T, "victor", "smug")],
  "S0_06": [P(E, "table"), S(E, "blocks")],
  "S0_07": [P(E, None), S(E, "calc")],
  "S0_08": [S(B, "carlos", "look")],
  "S1_00": [S(T, None, "walk", move="static"), S(T, "victor", "stand")],
  "S1_01": [P(T, "victor", "talk", talk=True)],
  "S1_02": [S(T, "victor", "laugh"), P(E, "blocks")],
  "S1_03": [S(B, "carlos", "serve"), P(E, "calc")],
  "S1_04": [S(B, None, "serve")],
  "S1_05": [P(B, "carlos", "serve")],
  "S1_06": [S(T, "chart", "stand"), P(T, "victor", "smug")],
  "S1_07": [S(E, "blocks")],
  "S1_08": [P(E, "table"), S(E, None)],
  "S1_09": [P(E, "blocks")],
  "S1_10": [S(E, "calc")],
  "S1_11": [P(E, "table")],
  "S1_12": [S(T, "victor", "smug")],
  "S1_13": [P(E, "table")],
  "S2_00": [S(E, "blocks"), P(T, "victor", "smug")],
  "S2_01": [S(E, "blocks", move="orbit", amt=10), P(T, "victor", "smug")],  # peak 1: the 1 -> 100 M growth, the only orbit of the first half
  "S2_02": [P(E, "calc", "inspector")],
  "S2_03": [S(E, "table")],
  "S2_04": [P(E, "blocks")],
  "S2_05": [S(B, "carlos", "serve"), P(T, "victor", "smug")],
  "S2_06": [S(E, "table"), P(E, "blocks")],
  "S2_07": [S(E, None)],
  "S2_08": [S(T, "fridge", "fridge")],
  "S2_09": [P(T, "fridge", "fridge")],
  "S2_10": [S(T, "victor", "talk", talk=True)],
  "S2_11": [P(E, "table")],
  "S3_00": [S(K, "counter", "greet")],
  "S3_01": [P(K, "counter", "greet")],
  "S3_02": [S(K, "banker", "deal"), P(K, "counter", "deal")],
  "S3_03": [S(E, "table")],
  "S3_04": [P(E, "calc", "inspector")],
  "S3_05": [S(K, "counter", "deal"), P(E, "calc", "inspector")],
  "S3_06": [S(E, "calc")],
  "S3_07": [P(E, "calc")],
  "S3_08": [S(E, "calc")],
  "S3_09": [P(E, "blocks"), S(T, "victor", "smug")],
  "S3_10": [S(T, "victor", "laugh"), P(E, None)],
  "S3_11": [S(K, "counter", "deal")],
  "S3_12": [P(K, "banker", "deal")],
  "S3_13": [S(K, "banker", "deal")],
  "S3_14": [P(T, "victor", "talk", talk=True)],
  "S3_15": [S(E, "table")],
  "S4_00": [S(N, "chair", "empty", amt=0.08)],
  "S4_01": [P(N, None, "heirs")],
  "S4_02": [S(E, "blocks"), P(E, "table")],
  "S4_03": [S(N, None, "heirs"), P(N, "chair", "empty"), S(E, "table")],
  "S4_04": [S(N, None, "debt"), P(N, None, "heirs")],
  "S4_05": [S(N, "photo", "empty"), P(N, None, "heirs"), S(N, "chair", "empty")],
  "S4_06": [P(E, "table"), S(E, None)],
  "S4_07": [S(N, "photo", "empty")],
  "S4_08": [P(E, "table")],
  "S5_00": [S(E, "blocks")],
  "S5_01": [P(K, "banker", "serious")],
  "S5_02": [S(T, "victor", "phone"), P(K, "banker", "call"), S(K, "counter", "call")],
  "S5_03": [P(E, None)],
  "S5_04": [S(E, "blocks"), P(K, "banker", "serious")],
  "S5_05": [P(E, "table", move="orbit", amt=-10), S(K, "banker", "serious")],  # peak 2: the 94 % fire sale
  "S5_06": [P(K, "counter", "serious")],
  "S5_07": [S(E, "table")],
  "S5_08": [P(K, "banker", "serious"), S(E, None)],
  "S5_09": [P(B, "carlos", "look"), S(B, "table", "table")],
  "S6_00": [S(B, "table", "table"), P(B, "carlos", "talk", talk=True)],
  "S6_01": [S(B, "table", "table")],
  "S6_02": [P(B, "table", "table"), S(E, "table"), P(E, "blocks")],
  "S6_03": [S(E, "calc"), P(E, "blocks")],
  "S6_04": [S(B, "table", "table")],
  "S6_05": [P(T, "victor", "smug")],
  "S6_06": [S(B, "table", "table")],
  "S6_07": [P(B, "table", "table"), S(E, "table")],
  "S6_08": [P(E, "blocks"), S(B, "carlos", "serve")],
  "S6_09": [P(B, "table", "table"), S(B, None, "serve")],
  "S6_10": [S(T, "victor", "smug"), P(B, "carlos", "serve")],
  "S6_11": [S(B, "table", "table"), P(B, "carlos", "serve")],
  "S7_00": [P(B, "carlos", "split")],
  "S7_01": [S(B, "carlos", "serve"), P(T, "victor", "smug")],
  "S7_02": [S(B, "table", "table")],
  "S7_03": [P(B, None, "serve", amt=0.1)],
}
# 2D cards: (line, start offset s, dur s, kind, text). Something on screen on every line.
CARDS = [
  ("S0_00", 0.0, 4.0, "zero", "0 $|2007"), ("S0_00", 1.2, 2.6, "cap", "impuestos sobre la renta: *0*"), ("S0_00", 4.0, 3.0, "ficha", "JEFF BEZOS|2007|0 $"),
  ("S0_01", 0.0, 2.2, "ficha", "JEFF BEZOS|2011|0 $"),
  ("S0_02", 0.8, 5.6, "nomina", "IRPF + SEG. SOCIAL"),
  ("S0_03", 0.0, 4.2, "cols", "CARLOS|paga cada mes|BEZOS|0 $"),
  ("S0_04", 0.2, 1.5, "big", "Y LO MÁS RARO…"),
  ("S0_05", 0.3, 1.6, "stamp", "LEGAL"), ("S0_05", 0.4, 1.6, "cap", "y es *legal*"),
  ("S0_06", 0.0, 8.9, "cards3", "3"),
  ("S0_07", 0.0, 3.6, "cards3", "alert"), ("S0_07", 3.8, 3.0, "big", "LA TRAMPA"),
  ("S0_08", 0.3, 2.0, "big", "¿Y YO?"), ("S0_08", 2.4, 2.6, "cap", "lo que *sí* puedes copiar"),
  ("S1_00", 1.0, 4.0, "ficha", "VÍCTOR|multimillonario (inventado)"),
  ("S1_01", 0.4, 2.6, "big", "CASI NO COBRA SUELDO"),
  ("S1_02", 1.0, 4.0, "ficha", "JEFF BEZOS|sueldo en Amazon|81.840 $"), ("S1_02", 5.2, 4.2, "ficha", "SU FORTUNA|en acciones|miles de millones $"),
  ("S1_03", 1.2, 3.4, "flow", "SUELDO>HASTA EL 47 %@impuestos"), ("S1_03", 4.8, 3.6, "cap", "el sueldo es lo que *más* paga"),
  ("S1_04", 0.4, 2.8, "big", "AL MOMENTO"),
  ("S1_05", 0.0, 4.5, "nomina", "CADA HORA PASA POR LA TIJERA"),
  ("S1_06", 2.8, 2.8, "big", "DUEÑO DE COSAS"),
  ("S1_07", 0.0, 3.6, "pops", "ACCIONES|EDIFICIOS|EMPRESAS"),
  ("S1_08", 0.5, 6.8, "ficha", "PROPUBLICA · 2021|declaraciones de los 25 más ricos de EE. UU."),
  ("S1_09", 0.3, 5.6, "counter", "0|401000|+| M$"),
  ("S1_10", 0.2, 4.6, "counter", "0|3.4||%|1"), ("S1_10", 2.2, 2.7, "cap", "pagaron un *3,4 %*"),
  ("S1_11", 0.0, 3.9, "cols", "FAMILIA NORMAL|~14 %|LOS 25 MÁS RICOS|3,4 %"),
  ("S1_12", 0.4, 3.4, "big", "¿CÓMO?"),
  ("S1_13", 0.0, 0.9, "cards3", "1"),
  ("S2_00", 0.0, 2.2, "cards3", "1"), ("S2_00", 2.4, 3.0, "cap", "paso 1: *compra*"),
  ("S2_01", 0.4, 6.4, "growth", "1 M€|10 M€|50 M€|100 M€"),
  ("S2_02", 0.0, 3.0, "icon", "lupa|¿99 M€?"), ("S2_02", 3.1, 1.4, "big", "NADA"),
  ("S2_03", 0.2, 5.2, "flow", "GANANCIA EN PAPEL>0 € DE IMPUESTOS"), ("S2_03", 2.6, 2.8, "cap", "si no vendes, *no pagas*"),
  ("S2_04", 0.0, 2.3, "flow", "VENDES>PAGAS"),
  ("S2_05", 0.4, 7.6, "cols", "VÍCTOR|paga cuando quiere|CARLOS|paga cuando gana"),
  ("S2_06", 0.3, 4.4, "icon", "bola|"), ("S2_06", 4.8, 5.4, "curves", ""),
  ("S2_07", 0.0, 2.6, "cap", "esa diferencia es *enorme*"),
  ("S2_09", 1.4, 2.7, "big", "¿DE QUÉ COME?"),
  ("S2_10", 0.0, 3.1, "pops", "YATE|CASA|AVIÓN"),
  ("S2_11", 0.0, 1.5, "cards3", "2"),
  ("S3_00", 0.4, 3.4, "cap", "paso 2: *pide prestado*"),
  ("S3_01", 0.4, 2.4, "big", "100 M€ EN ACCIONES"), ("S3_01", 3.0, 2.7, "big", "«PRÉSTAME 2 M€»"),
  ("S3_02", 1.0, 4.8, "ficha", "PRÉSTAMO|con las acciones de garantía|interés ~3 %"),
  ("S3_03", 0.0, 3.2, "flow", "PRÉSTAMO>~INGRESO"), ("S3_03", 3.2, 3.0, "cap", "un préstamo *no es renta*"),
  ("S3_04", 0.2, 3.0, "big", "DEUDA = 0 € DE IMPUESTO"),
  ("S3_05", 0.6, 3.2, "big", "+2 M€ PARA VIVIR"), ("S3_05", 3.8, 2.5, "icon", "lupa|ni un euro"),
  ("S3_06", 0.0, 1.2, "big", "LAS CUENTAS"),
  ("S3_07", 0.0, 5.3, "calc", "100 M€ en acciones|suben un 7 % al año|= +7 M€ al año"),
  ("S3_08", 0.0, 5.1, "calc", "préstamo: 2 M€|al 3 %|= −60.000 € al año"),
  ("S3_09", 0.0, 6.6, "calc", "+7.000.000 €|−60.000 €|= +6.940.000 €"),
  ("S3_10", 0.8, 5.0, "ficha", "JEFF BEZOS · 2011|pidió la deducción por hijos|4.000 $"), ("S3_10", 6.4, 3.2, "cap", "en el papel, *ganaba poco*"),
  ("S3_11", 0.0, 9.3, "cycle", "LAS ACCIONES SUBEN|PIDE UN PRÉSTAMO|VIVE DE ÉL|OTRO PRÉSTAMO PAGA EL PRIMERO"),
  ("S3_13", 0.3, 3.0, "ledger", "40 M€"),
  ("S3_14", 0.3, 2.4, "big", "¿Y CUÁNDO LA DEVUELVE?"),
  ("S3_15", 0.0, 2.5, "cards3", "3"),
  ("S4_00", 0.0, 2.9, "cap", "paso 3: *muere*"),
  ("S4_02", 0.0, 8.1, "growth", "1 M€|10 M€|50 M€|100 M€|erase"), ("S4_02", 5.0, 3.0, "cap", "la ganancia *se borra*"),
  ("S4_03", 0.5, 5.2, "flow", "PRECIO PARA EL HIJO>EL VALOR DEL DÍA DE LA HERENCIA"), ("S4_03", 6.6, 4.0, "big", "LA GANANCIA YA NO CUENTA"),
  ("S4_04", 1.0, 4.4, "ledger", "40 M€|tacha"),
  ("S4_05", 0.5, 5.6, "ficha", "EN ESPAÑA|la ganancia del fallecido no paga IRPF"), ("S4_05", 6.8, 6.6, "ficha", "PERO|los herederos pagan Sucesiones|según la comunidad"),
  ("S4_06", 0.0, 4.4, "cards3", "3"), ("S4_06", 4.6, 2.4, "big", "BUY, BORROW, DIE"),
  ("S4_07", 0.3, 1.9, "big", "ESPERA"),
  ("S4_08", 0.0, 3.9, "cards3", "alert"),
  ("S5_00", 0.0, 8.4, "crash", ""), ("S5_00", 1.8, 2.2, "cap", "¿y si las acciones *caen*?"),
  ("S5_02", 0.0, 4.6, "icon", "telefono|LLAMADA DE MARGEN"), ("S5_02", 5.0, 2.9, "big", "O PONES MÁS DINERO…"), ("S5_02", 8.0, 3.4, "big", "…O VENDEN TUS ACCIONES"),
  ("S5_03", 0.5, 5.0, "ficha", "AUBREY McCLENDON|fundador de Chesapeake Energy · 2008"),
  ("S5_04", 0.8, 5.8, "crash", "2008"),
  ("S5_05", 0.4, 4.4, "counter", "0|94||%"), ("S5_05", 2.0, 2.8, "cap", "tuvo que vender el *94 %*"), ("S5_05", 5.8, 4.2, "big", "+500 M$ VENDIDOS"),
  ("S5_06", 0.3, 3.0, "big", "EN UNA SEMANA"),
  ("S5_07", 0.2, 5.6, "flow", "DEUDA + CAÍDA>VENDER EN EL PEOR MOMENTO"),
  ("S5_08", 0.4, 3.4, "cap", "la deuda *no perdona*"),
  ("S5_09", 0.3, 2.2, "big", "¿Y CARLOS?"), ("S5_09", 2.8, 3.0, "cap", "sí puede, pero *otra* parte"),
  ("S6_00", 3.6, 3.8, "big", "3 IDEAS QUE SÍ FUNCIONAN"),
  ("S6_01", 0.0, 3.2, "regla", "REGLA 1"),
  ("S6_02", 0.5, 6.4, "lines67", ""), ("S6_02", 8.0, 4.6, "pops", "FONDO INDEXADO|CARTERA|NEGOCIO"),
  ("S6_03", 0.2, 7.2, "calc", "100 € al mes · 25 años · 7 %|pones: 30.000 €|tienes: ≈ 80.000 €"), ("S6_03", 7.6, 4.6, "counter", "30000|80000|| €"),
  ("S6_04", 0.3, 5.2, "icon", "planta|+50.000 €"),
  ("S6_05", 0.4, 3.6, "cap", "rico por lo que *tiene*"),
  ("S6_06", 0.0, 4.4, "regla", "REGLA 2"),
  ("S6_07", 2.4, 6.6, "flow", "FONDO A>FONDO B@traspaso: 0 €"),
  ("S6_08", 0.4, 4.6, "icon", "bola|"), ("S6_08", 5.8, 4.4, "cap", "pagas cuando *sacas*, no cuando mueves"),
  ("S6_09", 0.0, 3.0, "regla", "REGLA 3"), ("S6_09", 3.2, 4.4, "versus", "TARJETA AL 20 % → UN MÓVIL|PISO · FORMACIÓN · FONDO"),
  ("S6_10", 0.3, 5.0, "cols", "VÍCTOR|pide al 3 %, gana el 7 %|TÚ|tarjeta al 20 %"), ("S6_10", 5.6, 3.5, "big", "JUSTO LO CONTRARIO"),
  ("S6_11", 0.5, 5.2, "icon", "telefono|NUNCA AL LÍMITE"),
  ("S7_00", 0.4, 3.0, "cap", "no es solo *cuánto* ganan"),
  ("S7_01", 0.3, 4.0, "flow", "COBRA POR SU TIEMPO>TIENE COSAS QUE TRABAJAN"),
  ("S7_02", 0.2, 2.3, "cap", "Hacienda pasa por tu *nómina*"),
  ("S7_03", 0.2, 3.6, "kicker", "Tu dinero no es tu nómina. Es lo que *tienes*."),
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
    if s["amt"]: seg["amt"] = s["amt"]
    if s["act"]: seg["act"] = s["act"]
    if s["talk"]: seg["talk"] = True
    if s["fr"]:
      pos, look, fov = FR[s["set"]][s["fr"]]; ppos, plook, pfov = PRE[s["set"]]
      seg["dp"], seg["dl"], seg["fov"] = sub(pos, ppos), sub(look, plook), fov
    clips.append({"id": f"{len(clips):03d}", "line": l["id"], "f0": f0, "set": s["set"], "seg": seg})
  assert abs(t - t1) < 1e-6, (l["id"], t, t1)
assert set(SHOTS) == set(ID), set(ID) ^ set(SHOTS)
cards = [{"line": li, "f0": round((ID[li]["t0"] + o) * FPS), "frames": round(d * FPS), "kind": k, "text": x} for li, o, d, k, x in CARDS]
total = round(END * FPS)
# self-checks: no clip over 6.5 s, no gap between clips, orbits only in the 2 peaks, every caption has a gold keyword
print([(c["line"], c["seg"]["frames"]) for c in clips if c["seg"]["frames"] > 6.5 * FPS]); assert all(c["seg"]["frames"] <= 6.5 * FPS for c in clips), [(c["id"], c["seg"]["frames"]) for c in clips if c["seg"]["frames"] > 6.5 * FPS]
assert all(a["f0"] + a["seg"]["frames"] == b["f0"] for a, b in zip(clips, clips[1:]))
assert sum(c["seg"]["move"] == "orbit" for c in clips) <= 2
assert all("*" in c["text"] for c in cards if c["kind"] == "cap")
json.dump({"fps": FPS, "frames": total, "clips": clips, "cards": cards}, open(os.path.join(HERE, "plan.json"), "w", encoding="utf8"), ensure_ascii=False, indent=1)
print(len(clips), "clips,", len(cards), "cards,", total, "frames =", round(END / 60, 2), "min")
