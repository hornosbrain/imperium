# LF01 sound: cues from plan.json -> elegir.py (banco VDLT) -> ffmpeg mix (voz + sfx [+ música]) -> audio/mezcla.wav
# Run: python -I -X utf8 videos/LF01_ponzi/sonido.py [musica.mp3]
import json, subprocess, sys, pathlib
D = pathlib.Path(__file__).parent
SK = pathlib.Path.home() / ".claude/skills/sonido"
plan = json.load(open(D / "plan.json", encoding="utf8"))
FPS = plan["fps"]

# dB por familia (skill sonido §4: pops −20, whoosh −16, impactos −12, remate −10)
DB = {"transicion": -16, "transicion_lenta": -16, "aparece": -20, "peso": -12, "boom": -13, "antes_clave": -17,
      "revelacion": -14, "pagina": -18, "cuenta": -22, "ui_ok": -18, "cierre": -10, "click": -20}
cues = []
def cue(f, m): cues.append({"t": round(f / FPS, 3), "momento": m})

prev = None
for c in plan["clips"]:
    if c["block"] != prev and c["f0"] > 0:
        cue(c["f0"], "transicion")  # cut between blocks
    prev = c["block"]
for k in plan["cards"]:
    f, n, kind, txt = k["f0"], k["frames"], k["kind"], k["text"] or ""
    if kind == "place": cue(f, "aparece")
    elif kind == "big": cue(f, "peso" if any(s in txt for s in "$%¢") else "aparece")
    elif kind == "flash": cue(f, "revelacion")
    elif kind == "black": cue(f, "boom")
    elif kind == "quote": cue(f, "pagina")
    elif kind == "lesson": cue(f, "peso")
    elif kind in ("lesson1", "tube", "billboard", "cardboard", "compare"): cue(f + 4, "aparece")
    elif kind == "calc":
        cue(f + 48, "antes_clave"); [cue(f + 48 + i * 10, "cuenta") for i in range(8)]; cue(f + 140, "peso")
    elif kind == "months":
        [cue(f + 12 + i * n // 5, "cuenta") for i in range(4)]
    elif kind == "test":
        [cue(f + 30 + i * (n - 60) // 4, "ui_ok") for i in range(4)]
    elif kind == "kicker": cue(f, "cierre")
# no two cues closer than 0.25 s: drop the later one (avoid stacking a whoosh on a card hit)
cues.sort(key=lambda c: c["t"]); keep = []
for c in cues:
    if keep and c["t"] - keep[-1]["t"] < 0.25:
        if keep[-1]["momento"] == "transicion": keep[-1] = c  # the card hit wins over the cut whoosh
        continue
    keep.append(c)
json.dump(keep, open(D / "audio/cues.json", "w", encoding="utf8"), ensure_ascii=False)
subprocess.run([sys.executable, str(SK / "elegir.py"), str(D / "audio/cues.json"), str(D / "audio/sfx.json")], check=True)
sfx = json.load(open(D / "audio/sfx.json", encoding="utf8"))
assert all(a["archivo"] != b["archivo"] for a, b in zip(sfx, sfx[1:])), "mismo sfx seguido"

# mix: sfx bus via adelay+amix, then voice + sfx (+ music ducked under voice), master −14 LUFS
dur = plan["frames"] / FPS + 4.5  # + CierreH
inp = ["-i", str(D / "audio/voz_corrida.wav")]
fl = []
for i, s in enumerate(sfx):
    inp += ["-i", s["ruta"]]
    ms = int(s["inicio"] * 1000)
    fl.append(f"[{i+1}:a]aresample=48000,aformat=channel_layouts=stereo,volume={DB[s['momento']]}dB,adelay={ms}|{ms}[s{i}]")
fl.append("".join(f"[s{i}]" for i in range(len(sfx))) + f"amix=inputs={len(sfx)}:normalize=0[sfx]")
fl.append(f"[0:a]aresample=48000,aformat=channel_layouts=stereo,apad=whole_dur={dur},asplit=2[v][vk]")
mus = sys.argv[1] if len(sys.argv) > 1 else None
if mus:
    inp += ["-stream_loop", "-1", "-i", mus]
    m = len(sfx) + 1
    # music bed ~−26 dB under voice, ducked further while Gabo talks, fade out on the tail
    fl.append(f"[{m}:a]aresample=48000,aformat=channel_layouts=stereo,volume=-10dB,atrim=0:{dur},afade=t=out:st={dur-5}:d=5[mu]")
    fl.append("[mu][vk]sidechaincompress=threshold=0.05:ratio=4:attack=20:release=400[mud]")
    fl.append("[v][sfx][mud]amix=inputs=3:normalize=0,apad,loudnorm=I=-14:TP=-1.5:LRA=11[out]")
else:
    fl.append("[vk]anullsink;[v][sfx]amix=inputs=2:normalize=0,apad,loudnorm=I=-14:TP=-1.5:LRA=11[out]")
(D / "audio/filtro.txt").write_text(";\n".join(fl), encoding="utf8")
out = D / ("audio/mezcla.wav")
subprocess.run(["ffmpeg", "-y", "-v", "error", *inp, "-/filter_complex", str(D / "audio/filtro.txt"),
                "-map", "[out]", "-t", f"{dur}", "-ar", "48000", str(out)], check=True)
print(len(sfx), "sfx ->", out)
