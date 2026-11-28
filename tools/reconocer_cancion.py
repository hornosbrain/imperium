"""Intenta reconocer la música de un video con Shazam (librería shazamio).
Uso: python -I -X utf8 tools/reconocer_cancion.py video1.mp4 [video2.mp4 ...]
Corta varios tramos de 12 s de cada video y pregunta por cada uno. Solo se manda la huella del audio."""
import asyncio
import os
import subprocess
import sys
import tempfile

from shazamio import Shazam

TRAMOS = [0, 13, 26, 39, 52, 62]


async def main():
    shazam = Shazam()
    tmp = tempfile.mkdtemp(prefix="shz_")
    for video in sys.argv[1:]:
        nombre = os.path.basename(video)
        vistos = {}
        for t in TRAMOS:
            corte = os.path.join(tmp, f"{nombre}_{t}.mp3")
            r = subprocess.run(["ffmpeg", "-v", "error", "-y", "-ss", str(t), "-t", "12", "-i", video, "-vn", "-ac", "1", "-ar", "44100", corte])
            if r.returncode != 0 or not os.path.exists(corte) or os.path.getsize(corte) < 20000:
                continue
            try:
                out = await shazam.recognize(corte)
            except Exception as e:  # noqa: BLE001
                print(f"{nombre} @{t}s: error {e}", flush=True)
                continue
            tr = (out or {}).get("track")
            if tr:
                clave = f"{tr.get('title')} — {tr.get('subtitle')}"
                vistos[clave] = vistos.get(clave, 0) + 1
                print(f"{nombre} @{t}s: {clave} | {tr.get('url', '')}", flush=True)
            else:
                print(f"{nombre} @{t}s: sin coincidencia", flush=True)
        print(f"== {nombre}: {vistos if vistos else 'nada reconocido'}", flush=True)


asyncio.run(main())
