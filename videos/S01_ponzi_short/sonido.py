# S01: voz.wav + música del LF01 (aprobada) + efectos leídos de plan.json -> audio/mezcla.wav (−14 LUFS, dos pasadas)
import json, pathlib, re, subprocess, sys
D = pathlib.Path(__file__).parent; R = D.parents[1]; SK = pathlib.Path.home() / ".claude/skills/sonido"
sys.path.insert(0, str(SK)); import elegir
P = json.load(open(D / "plan.json", encoding="utf8")); dur = P["dur"]
DB = {"peso": -10, "boom": -9, "aparece": -16, "transicion": -15, "antes_clave": -15, "cierre": -12, "moneda": -13, "monedas": -14}
cues = [{"t": c["t"], "momento": c["sfx"]} for c in P["texts"] if c["sfx"] in elegir.FAMILIAS]
golpes = [c["t"] for c in P["texts"] if c["sfx"]]
cues += [{"t": s["t"], "momento": "transicion"} for s in P["shots"][1:] if min(abs(s["t"] - g) for g in golpes) > .3 and s["t"] < 48]
cues += [{"t": 48.95, "momento": "antes_clave"}, {"t": 52.5, "momento": "boom"}]
sfx = [(e["ruta"], e["inicio"], DB[e["momento"]]) for e in elegir.elegir(cues, elegir.banco())]
n = 0
for c in P["texts"]:
    if c["sfx"] == "moneda": n += 1; sfx.append((str(R / f"sonidos/earshot/moneda_{n}.wav"), c["t"], DB["moneda"]))
    if c["sfx"] == "monedas": sfx.append((str(R / "sonidos/earshot/monedas.wav"), c["t"], DB["monedas"]))
inp = ["-i", str(D / "audio/voz.wav"), "-i", str(D.parent / "LF01_ponzi/audio/musica/investigations.mp3")]; fl = []
for i, (r, t, db) in enumerate(sfx):
    inp += ["-i", r]; fl.append(f"[{i+2}:a]aresample=48000,aformat=channel_layouts=stereo,volume={db+6}dB,adelay={int(t*1000)}:all=1[s{i}]")
fl += ["".join(f"[s{i}]" for i in range(len(sfx))) + f"amix=inputs={len(sfx)}:normalize=0[sfx]",
       f"[0:a]aresample=48000,aformat=channel_layouts=stereo,apad=whole_dur={dur},asplit=2[v][vk]",
       f"[1:a]aresample=48000,aformat=channel_layouts=stereo,volume=-5dB,atrim=0:{dur},afade=t=out:st={dur-1.2}:d=1.2[mu]",
       "[mu][vk]sidechaincompress=threshold=0.05:ratio=2:attack=20:release=300[mud]",
       f"[v][sfx][mud]amix=inputs=3:normalize=0,atrim=0:{dur}[out]"]
tmp = D / "audio/_pre.wav"
subprocess.run(["ffmpeg", "-y", "-v", "error", *inp, "-filter_complex", ";".join(fl), "-map", "[out]", "-ar", "48000", "-c:a", "pcm_f32le", str(tmp)], check=True)
ln = "loudnorm=I=-14:TP=-1.5:LRA=11"
m = json.loads(re.findall(r"\{[^{}]*\}", subprocess.run(["ffmpeg", "-i", str(tmp), "-af", ln + ":print_format=json", "-f", "null", "-"], capture_output=True, text=True, encoding="utf8").stderr)[-1])
subprocess.run(["ffmpeg", "-y", "-v", "error", "-i", str(tmp), "-af", f"{ln}:measured_I={m['input_i']}:measured_TP={m['input_tp']}:measured_LRA={m['input_lra']}:measured_thresh={m['input_thresh']}:offset={m['target_offset']}:linear=true",
                "-ar", "48000", str(D / "audio/mezcla.wav")], check=True)
tmp.unlink(); print(len(sfx), "efectos")
