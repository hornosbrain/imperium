# Short del LF01: une líneas ya grabadas del largo -> audio/voz.wav + lineas.json (t0/dur nuevos + palabras de whisper)
import json, pathlib, wave
import numpy as np
D = pathlib.Path(__file__).parent; L = D.parent / "LF01_ponzi"
GAP = 0.2
# id, silencio después (s)
IDS = [("S0_01", .15), ("S0_03", .3), ("S0_04", .3), ("S0_05", .2), ("S0_06", .45), ("S0_07", .3), ("S0_09", .5),
       ("S4_22", .2), ("S4_23", .3), ("S4_24", .35), ("S4_25", .2), ("S4_26", .2), ("S4_27", .45),
       ("S4_29", .25), ("S4_30", .6), ("S10_06", 1.6)]
txt = {x["id"]: x["text"] for x in json.load(open(L / "lineas.json", encoding="utf8"))}
buf, out, t, sr = [], [], 0.0, None
for i, gap in IDS:
    w = wave.open(str(L / f"audio/lineas/{i}.wav")); sr = sr or w.getframerate()
    assert (w.getframerate(), w.getnchannels(), w.getsampwidth()) == (sr, 1, 2), i
    a = np.frombuffer(w.readframes(w.getnframes()), np.int16)
    k = np.flatnonzero(np.abs(a) > 300); a = a[max(0, k[0] - sr // 50): k[-1] + sr // 12]  # recorta silencio de los bordes
    out.append({"id": i, "text": txt[i], "t0": round(t, 3), "dur": round(len(a) / sr, 3)})
    buf += [a, np.zeros(int(gap * sr), np.int16)]; t += len(a) / sr + int(gap * sr) / sr
v = np.concatenate(buf); w = wave.open(str(D / "audio/voz.wav"), "wb"); w.setnchannels(1); w.setsampwidth(2); w.setframerate(sr); w.writeframes(v.tobytes()); w.close()
from faster_whisper import WhisperModel
f = v.astype(np.float32) / 32768; n = int(len(f) * 16000 / sr); f16 = np.interp(np.arange(n) * sr / 16000, np.arange(len(f)), f).astype(np.float32)
ws = [x for s in WhisperModel("small", compute_type="int8").transcribe(f16, language="es", word_timestamps=True)[0] for x in s.words]
for o in out: o["words"] = [[x.word.strip(), round(x.start, 2)] for x in ws if o["t0"] - .1 <= (x.start + x.end) / 2 < o["t0"] + o["dur"] + .1]
json.dump({"dur": round(t, 3), "lines": out}, open(D / "lineas.json", "w", encoding="utf8"), ensure_ascii=False, indent=0)
print("dur", round(t, 2)); [print(o["id"], o["t0"], o["dur"], o["words"]) for o in out]
