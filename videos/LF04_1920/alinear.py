"""LF04 · compara cada bloque grabado con el guion (whisper) y guarda audio/bN.json: línea -> inicio y fin.
Uso: python -I -X utf8 alinear.py 0 1 2 ..."""
import difflib, json, os, re, subprocess, sys
import numpy as np
from faster_whisper import WhisperModel
D = os.path.dirname(os.path.abspath(__file__))
B = json.load(open(os.path.join(D, "bloques.json"), encoding="utf-8"))
REPETIDAS = [l for l in B[3] if l.startswith("«Si tuviera") or l.startswith("«Sin pensarlo")]
assert len(REPETIDAS) == 2
M = WhisperModel("small", device="cpu", compute_type="int8", cpu_threads=2)
n = lambda t: re.sub(r"\W", "", t.lower())
for k in map(int, sys.argv[1:]):
    L = [l for l in B[k] if k != 9 or l not in REPETIDAS]  # en el final se reusa el audio de la Nochevieja
    x = np.frombuffer(subprocess.run(["ffmpeg", "-v", "error", "-i", f"{D}/audio/b{k}.mp3", "-ac", "1", "-ar", "16000", "-f", "f32le", "-"], capture_output=True, check=True).stdout, np.float32).copy()
    h = [w for s in M.transcribe(x, language="es", word_timestamps=True, beam_size=2)[0] for w in s.words]
    W = [(i, w) for i, l in enumerate(L) for w in l.split() if n(w)]
    a, b, T, dif = [n(w) for _, w in W], [n(w.word) for w in h], [None] * len(W), []
    for o, i, j, p, q in difflib.SequenceMatcher(None, a, b, autojunk=False).get_opcodes():
        if o == "equal":
            for r in range(j - i): T[i + r] = (h[p + r].start, h[p + r].end)
        else:
            dif.append(f"{' '.join(a[i:j])} -> {' '.join(b[p:q])} @{h[min(p, len(h)-1)].start:.1f}")
            if j > i and q > p:
                s, e = h[p].start, h[q - 1].end
                for r in range(j - i): T[i + r] = (s + (e - s) * r / (j - i), s + (e - s) * (r + 1) / (j - i))
    out = []
    for i, l in enumerate(L):
        t = [T[r] for r, (z, _) in enumerate(W) if z == i and T[r]]
        out.append({"text": l, "a": round(float(t[0][0]), 3) if t else None, "b": round(float(t[-1][1]), 3) if t else None})
    json.dump(out, open(f"{D}/audio/b{k}.json", "w", encoding="utf-8"), ensure_ascii=False, indent=1)
    print(f"== b{k} {len(x)/16000:.1f}s sin tiempo: {[o['text'] for o in out if o['a'] is None]}\n  " + "\n  ".join(dif), flush=True)
