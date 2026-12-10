# LF02 sound: cues from plan.json -> bank VDLT (elegir.py) + own earshot sfx (audio/sfx_propios) -> ffmpeg mix
# (voz + sfx [+ música ducked]) -> audio/mezcla.wav, master -14 LUFS.
# Run: python -I -X utf8 videos/LF02_loteria/sonido.py [musica]
import json, subprocess, sys, pathlib
D = pathlib.Path(__file__).parent
SK = pathlib.Path.home() / ".claude/skills/sonido"
plan = json.load(open(D / "plan.json", encoding="utf8"))
FPS = plan["fps"]
OWN = D / "audio/sfx_propios"
# own sounds made with earshot (10/12/2026): file -> (peak s, dB)
PEAK = {"lottery_balls": (0.01, -17), "coins": (0.16, -15), "coin_drop": (0.13, -16), "stamp": (0.18, -11), "camera_flash": (0.07, -17),
        "cheer": (1.62, -20), "glass_smash": (0.01, -13), "chips": (0.43, -15), "cash_register": (2.2, -16), "lock": (0.48, -16), "paper_whoosh": (0.49, -17)}
# bank families (skill sonido §4)
DB = {"transicion": -17, "aparece": -21, "peso": -13, "boom": -14, "antes_clave": -18, "revelacion": -15, "pagina": -19,
      "cuenta": -23, "ui_ok": -19, "cierre": -11, "click": -21, "foto": -18, "error": -18, "brillo": -18}
bank, own = [], []
def cue(f, m): bank.append({"t": round(f / FPS, 3), "momento": m})
def mine(f, name): own.append({"t": round(f / FPS, 3), "archivo": name})

prev = None
for c in plan["clips"]:
    if prev is not None and c["set"] != prev: cue(c["f0"], "transicion")  # whoosh only when the place changes
    prev = c["set"]
last = {}
for k in plan["cards"]:
    f, n, kind, txt = k["f0"], k["frames"], k["kind"], k["text"] or ""
    again = kind in ("safe", "machines") and f - last.get(kind, -10**6) < 12 * FPS  # a card continued on the next line: no second hit
    last[kind] = f
    if again: continue
    if kind == "ticket":
        for i in range(6): (mine(f + 5 + i * 4, "lottery_balls") if i % 2 == 0 else cue(f + 5 + i * 4, "aparece"))
        cue(f + 30, "peso"); mine(f + 32, "coins")
    elif kind == "cheque":
        mine(f, "cheer")
        for i, k2 in enumerate([6, 15, 22, 31]): (mine(f + k2, "camera_flash") if i % 2 == 0 else cue(f + k2, "foto"))
    elif kind == "counter":
        for i in range(7): cue(f + 6 + int((n - 16) * (1 - (1 - i / 7) ** 2)), "cuenta")
        cue(f + n - 10, "peso")
    elif kind == "pct70": (cue(f, "boom"), cue(f + 10, "error")) if txt == "crack" else (cue(f, "peso"), cue(f + 20, "aparece"))
    elif kind == "stamp": mine(f + 4, "stamp")
    elif kind == "icons3": mine(f, "paper_whoosh"); [cue(f + 4 + i * 10, "aparece") for i in range(3)]
    elif kind == "gifts": [(mine(f + 10 + i * 12, "coin_drop") if i % 2 == 0 else mine(f + 10 + i * 12, "coins")) for i in range(3)]
    elif kind == "pops": [cue(f + i * round(n / 4 / 1.3), "aparece") for i in range(4)]
    elif kind in ("friends", "compare", "florida", "place"): cue(f + (4 if kind != "place" else 0), "aparece")
    elif kind == "hucha":
        if txt.startswith("rota"): mine(f + 14, "glass_smash"); cue(f + 16, "peso")
        else: mine(f + 12, "coin_drop")
    elif kind == "news": (mine(f + 7, "stamp") if txt == "stamp" else cue(f, "pagina"))
    elif kind == "chart": cue(f + n - 26, "revelacion")
    elif kind == "split": cue(f, "aparece"); mine(f + 26, "coins")
    elif kind == "head":
        if txt == "boxes": [cue(f + 14 + i * 6, "aparece") for i in range(3)]
        elif txt == "sweat": mine(f + 22, "coin_drop"); mine(f + 28, "lock")
        elif txt == "gift": mine(f + 22, "coin_drop")
        elif txt == "env": mine(f + 2, "paper_whoosh")
        elif txt == "gone": cue(f + 4, "transicion")
        elif txt == "convert": mine(f + 46, "lock")
    elif kind == "chips": mine(f + 12, "chips")
    elif kind == "regla": cue(f, "peso")
    elif kind == "safe": mine(f + 14, "coin_drop"); cue(f + 22, "click")
    elif kind == "balance": cue(f + 40, "peso")
    elif kind == "bills": cue(f, "pagina")
    elif kind == "machines": mine(f + 10, "cash_register")
    elif kind == "big": cue(f, "peso" if any(s in txt for s in "£$€%") else "aparece")
    elif kind == "kicker": cue(f, "cierre")
for c in plan["clips"]:  # party: a cheer when we first land in the party
    if c["seg"].get("act") == "crowd": mine(c["f0"], "cheer")
# no two cues closer than 0.12 s: own sounds win over the bank, card hits over the cut whoosh
allc = sorted([dict(c, own=False) for c in bank] + [dict(c, own=True) for c in own], key=lambda c: c["t"]); keep = []
for c in allc:
    if keep and c["t"] - keep[-1]["t"] < 0.12:
        if keep[-1].get("momento") == "transicion" or (c["own"] and not keep[-1]["own"]): keep[-1] = c
        continue
    keep.append(c)
bank = [{"t": c["t"], "momento": c["momento"]} for c in keep if not c["own"]]
json.dump(bank, open(D / "audio/cues.json", "w", encoding="utf8"), ensure_ascii=False)
subprocess.run([sys.executable, str(SK / "elegir.py"), str(D / "audio/cues.json"), str(D / "audio/sfx.json")], check=True)
sfx = [dict(s, db=DB[s["momento"]]) for s in json.load(open(D / "audio/sfx.json", encoding="utf8"))]
sfx += [{"t": c["t"], "archivo": c["archivo"], "ruta": str(OWN / f"{c['archivo']}.wav"), "inicio": max(0, c["t"] - PEAK[c["archivo"]][0]), "db": PEAK[c["archivo"]][1]} for c in keep if c["own"]]
sfx.sort(key=lambda s: s["t"])
bad = [(a["t"], a["archivo"]) for a, b in zip(sfx, sfx[1:]) if a["archivo"] == b["archivo"] and a["archivo"] not in ("coin_drop",)]
assert not bad, ("mismo sfx seguido", bad)
json.dump(sfx, open(D / "audio/sfx_final.json", "w", encoding="utf8"), ensure_ascii=False, indent=1)

dur = plan["frames"] / FPS + 4.5  # + CierreH
inp, fl = ["-i", str(D / "audio/voz_corrida.wav")], []
for i, s in enumerate(sfx):
    inp += ["-i", s["ruta"]]
    ms = int(s["inicio"] * 1000)
    fl.append(f"[{i+1}:a]aresample=48000,aformat=channel_layouts=stereo,volume={s['db']}dB,adelay={ms}|{ms}[s{i}]")
fl.append("".join(f"[s{i}]" for i in range(len(sfx))) + f"amix=inputs={len(sfx)}:normalize=0[sfx]")
fl.append(f"[0:a]aresample=48000,aformat=channel_layouts=stereo,apad=whole_dur={dur},asplit=2[v][vk]")
mus = sys.argv[1] if len(sys.argv) > 1 else None
if mus:
    inp += ["-stream_loop", "-1", "-i", mus]
    m = len(sfx) + 1
    fl.append(f"[{m}:a]aresample=48000,aformat=channel_layouts=stereo,volume=-10dB,atrim=0:{dur},afade=t=out:st={dur-5}:d=5[mu]")
    fl.append("[mu][vk]sidechaincompress=threshold=0.05:ratio=4:attack=20:release=400[mud]")
    fl.append("[v][sfx][mud]amix=inputs=3:normalize=0,apad,loudnorm=I=-14:TP=-1.5:LRA=11[out]")
else:
    fl.append("[vk]anullsink;[v][sfx]amix=inputs=2:normalize=0,apad,loudnorm=I=-14:TP=-1.5:LRA=11[out]")
(D / "audio/filtro.txt").write_text(";\n".join(fl), encoding="utf8")
out = D / "audio/mezcla.wav"
subprocess.run(["ffmpeg", "-y", "-v", "error", *inp, "-/filter_complex", str(D / "audio/filtro.txt"), "-map", "[out]", "-t", f"{dur}", "-ar", "48000", str(out)], check=True)
print(len(sfx), "sfx (", sum(1 for s in sfx if "momento" not in s), "propios ) ->", out)
