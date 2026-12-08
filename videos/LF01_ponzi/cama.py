# LF01 music bed -> audio/cama.wav. Kevin MacLeod (incompetech.com), CC BY 4.0: credit in the YouTube description.
# Investigations (intro → carta de España) · Hot Swing (sections 4-5, the boom) · Investigations (la cuenta → final).
# Run: python -I -X utf8 videos/LF01_ponzi/cama.py   then   sonido.py audio/cama.wav
import subprocess, pathlib
D = pathlib.Path(__file__).parent / "audio"
INV, HOT = D / "musica/investigations.mp3", D / "musica/hot_swing.mp3"
CUTS = [279.6, 519.6]  # block 17 and block 31 starts (bloques.json)
import json
P = json.load(open(D.parent / "plan.json", encoding="utf8"))
END, X = P["frames"] / P["fps"] + 6, 2.0  # bed length (+ CierreH), crossfade seconds
a, b = CUTS[0] + X, CUTS[1] - CUTS[0] + X
c = END - CUTS[1] + X
f = (f"[0:a]aresample=48000,aformat=channel_layouts=stereo,atrim=0:{a}[A];"
     f"[1:a]aresample=48000,aformat=channel_layouts=stereo,atrim=1.6:47.8,asetpts=N/SR/TB,aloop=loop=-1:size={int(46.2*48000)},atrim=0:{b},volume=-2dB[B];"
     f"[2:a]aresample=48000,aformat=channel_layouts=stereo,atrim=0:{c}[C];"
     f"[A][B]acrossfade=d={X}[AB];[AB][C]acrossfade=d={X}[out]")
subprocess.run(["ffmpeg", "-y", "-v", "error", "-stream_loop", "-1", "-i", str(INV), "-i", str(HOT), "-stream_loop", "-1", "-i", str(INV),
                "-filter_complex", f, "-map", "[out]", str(D / "cama.wav")], check=True)
print("cama ->", D / "cama.wav")
