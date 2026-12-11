# LF03 sound: cues from plan.json -> bank VDLT (elegir.py) + own earshot sfx (audio/sfx_propios) -> ffmpeg mix
# (voz + sfx [+ música ducked]) -> audio/mezcla.wav, master -14 LUFS.
# Run: python -I -X utf8 videos/LF03_impuestos/sonido.py   (music bed built from sonidos/musica_jazz)
import json, subprocess, sys, pathlib
D = pathlib.Path(__file__).parent
SK = pathlib.Path.home() / ".claude/skills/sonido"
plan = json.load(open(D / "plan.json", encoding="utf8"))
FPS = plan["fps"]
OWN = D / "audio/sfx_propios"
# own sounds made with earshot (10-11/12/2026): file -> (peak s, dB)
PEAK = {"coins": (0.16, -15), "coin_drop": (0.13, -16), "stamp": (0.18, -11), "cash_register": (2.2, -16), "lock": (0.48, -16),
        "paper_whoosh": (0.49, -17), "scissors": (1.04, -14), "phone": (0.10, -17), "door": (1.27, -14)}
# bank families (skill sonido §4)
DB = {"transicion": -17, "aparece": -21, "peso": -13, "boom": -14, "antes_clave": -18, "revelacion": -15, "pagina": -19,
      "cuenta": -23, "transicion_lenta": -18, "ui_ok": -19, "cierre": -11, "click": -21, "foto": -18, "error": -18, "brillo": -18}
bank, own = [], []
def cue(f, m): bank.append({"t": round(f / FPS, 3), "momento": m})
def mine(f, name): own.append({"t": round(f / FPS, 3), "archivo": name})

prev, lastw = None, -10**6
for c in plan["clips"]:
    if prev is not None and c["set"] != prev and c["f0"] - lastw > 8 * FPS: cue(c["f0"], "transicion"); lastw = c["f0"]  # whoosh on a place change, at most one per 8 s
    prev = c["set"]
for k in plan["cards"]:
    f, n, kind, txt = k["f0"], k["frames"], k["kind"], k["text"] or ""
    if kind == "zero": cue(f, "boom")
    elif kind == "ficha": cue(f, "aparece"); (cue(f + 8, "peso") if len(txt.split("|")) > 2 else None)
    elif kind == "nomina": cue(f, "pagina"); mine(f + 30, "scissors")  # the cut (peak) on f+30
    elif kind == "cols": cue(f + 6, "aparece"); cue(f + n - 16, "peso")
    elif kind == "stamp": mine(f + 4, "stamp")
    elif kind == "cards3":
        if txt == "alert": cue(f + 6, "error")
        else: [cue(f + 4 + i * 9, "pagina") for i in range(int(txt))]
    elif kind == "counter":
        for i in range(4): cue(f + 4 + int((n - 18) * (1 - (1 - i / 4) ** 2)), "cuenta")
        cue(f + n - 14, "peso")
    elif kind == "pops": [cue(f + i * 7, "aparece") for i in range(len(txt.split("|")))]
    elif kind == "growth":
        [mine(f + 6 + i * 8, "coin_drop" if i % 2 == 0 else "coins") for i in range(4)]
        if txt.endswith("erase"): cue(f + int(n * 0.45), "error")
    elif kind == "flow": cue(f, "aparece")
    elif kind == "curves": cue(f + n - 18, "revelacion")
    elif kind == "icon":
        t = txt.split("|")[0]
        if t == "telefono": mine(f, "phone")
        elif t == "lupa": cue(f, "aparece")
        elif t == "bola": cue(f, "transicion_lenta")
        elif t == "planta": mine(f + 10, "coins")
    elif kind == "calc": [cue(f + int(i * max(10, (n - 20) / len(txt.split("|")))), "click") for i in range(len(txt.split("|")))]; mine(f + n - 10, "cash_register")
    elif kind == "cycle": cue(f, "aparece")
    elif kind == "ledger": (cue(f + 10, "error") if txt.endswith("tacha") else cue(f, "pagina"))
    elif kind == "crash": cue(f + int(n * 0.67), "boom")
    elif kind == "versus": cue(f, "error"); cue(f + 10, "ui_ok")
    elif kind == "lines67": cue(f + int((n - 14) * 0.66), "peso")
    elif kind == "regla": cue(f, "peso")
    elif kind == "big": cue(f, "peso" if any(s in txt for s in "£$€%") else "aparece")
    elif kind == "kicker": cue(f, "cierre")
for c in plan["clips"]:  # the empty chair: a heavy door shuts on "Víctor se muere"
    if c["line"] == "S4_00": mine(c["f0"] + 6, "door"); break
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
J = D.parent.parent / "sonidos/musica_jazz"
mus = str(D / "audio/musica.wav")
subprocess.run(["ffmpeg", "-y", "-v", "error", "-i", str(J / "Covert_Affair.mp3"), "-i", str(J / "Night_on_the_Docks_Sax.mp3"), "-filter_complex",
    "[0:a]asplit=2[c1][c2];[c1]atrim=0:189.5,asetpts=N/SR/TB[a];[c2]atrim=28:183.5,asetpts=N/SR/TB[b];"
    "[a][b]acrossfade=d=2[ab];[ab][1:a]acrossfade=d=2,aresample=48000[m]", "-map", "[m]", mus], check=True)
if mus:
    inp += ["-i", mus]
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
