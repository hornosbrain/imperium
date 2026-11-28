"""Genera una frase corta con varias voces de Fish Audio para compararlas.
Uso: python -I -X utf8 tools/fish_probar.py "texto" carpeta_salida id1=nombre1 id2=nombre2 ...
La clave se lee de C:\\Users\\Gabi\\fish.txt y nunca se imprime. Probar siempre con frases cortas."""
import json
import os
import sys
import urllib.request

KEY = open(r"C:\Users\Gabi\fish.txt", encoding="utf-8-sig").read().strip()
texto, salida, voces = sys.argv[1], sys.argv[2], sys.argv[3:]
os.makedirs(salida, exist_ok=True)
for par in voces:
    vid, nombre = par.split("=", 1)
    body = json.dumps({"text": texto, "reference_id": vid, "format": "mp3", "normalize": True}).encode()
    req = urllib.request.Request("https://api.fish.audio/v1/tts", data=body, headers={
        "Authorization": "Bearer " + KEY, "Content-Type": "application/json", "model": "s1"})
    try:
        data = urllib.request.urlopen(req, timeout=120).read()
        with open(os.path.join(salida, nombre + ".mp3"), "wb") as f:
            f.write(data)
        print("OK ", nombre, len(data), flush=True)
    except Exception as e:  # noqa: BLE001
        print("ERR", nombre, e, flush=True)
