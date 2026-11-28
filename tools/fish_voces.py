"""Busca voces en la biblioteca de Fish Audio (no gasta créditos).
Uso: python -I -X utf8 tools/fish_voces.py [palabra] [--lang=es] [--n=30] [--sort=task_count]
La clave se lee de C:\\Users\\Gabi\\fish.txt y nunca se imprime."""
import json
import sys
import urllib.parse
import urllib.request

KEY = open(r"C:\Users\Gabi\fish.txt", encoding="utf-8-sig").read().strip()
args = [a for a in sys.argv[1:] if not a.startswith("--")]
opt = dict(a[2:].split("=", 1) for a in sys.argv[1:] if a.startswith("--") and "=" in a)
q = {"page_size": int(opt.get("n", 30)), "page_number": 1, "language": opt.get("lang", "es"),
     "sort_by": opt.get("sort", "task_count")}
if args:
    q["title"] = args[0]
req = urllib.request.Request("https://api.fish.audio/model?" + urllib.parse.urlencode(q),
                             headers={"Authorization": "Bearer " + KEY})
data = json.load(urllib.request.urlopen(req, timeout=60))
print("total:", data.get("total"))
for v in data.get("items", []):
    desc = (v.get("description") or "").replace("\n", " ")[:110]
    print(v.get("_id"), "|", v.get("title"), "|", ",".join(v.get("languages") or []), "|",
          "usos", v.get("task_count"), "likes", v.get("like_count"), "|", ",".join(v.get("tags") or [])[:80], "|", desc)
