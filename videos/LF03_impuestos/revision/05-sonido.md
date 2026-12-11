# Puerta 5 — Sonido (LF03)

Mezcla: `sonido.py` → `audio/mezcla.wav` (y `audio/LF03_mezcla.mp3` para escucharla). Skill /sonido (banco VDLT, CC0) + earshot (efectos propios en `audio/sfx_propios/`: tijeras, teléfono, puerta, sello, monedas, caja registradora…, hechos con `earshot make`, todos «clean»).

## Checklist
- [x] Efectos por familia de /sonido, entre −23 y −11 dB bajo la voz (`audio/sfx_final.json`, campo `db`). 187 efectos en 8:35 (uno cada ~2,7 s, como LF02); whoosh de cambio de lugar como máximo uno cada 8 s. Ningún archivo se repite dos veces seguidas (assert en `sonido.py`).
- [x] Cada acción visual importante tiene su sonido (`audio/sfx_final.json`, sacado de las tarjetas de `plan.json`):
  - «0 $» del gancho: boom
  - nómina: papel y tijeras en el corte
  - sello LEGAL: sello
  - cartas COMPRA / PIDE PRESTADO / MUERE: una página por carta; la alerta: error
  - contadores (401.000 M$, 3,4 %, 94 %, 80.000 €): ticks y golpe
  - barras que crecen: monedas; la ganancia que se borra: error
  - cuentas: clics y caja registradora
  - silla vacía («Víctor se muere»): puerta pesada que se cierra
  - LLAMADA DE MARGEN y «nunca al límite»: teléfono
  - caída de la bolsa: boom
  - reglas 1-3: impacto; kicker: remate
- [x] La música va por debajo de la voz: jazz a −26,3 LUFS frente a la voz a −16,0 LUFS (10 LU menos) y además baja con sidechain mientras habla Gabo; se apaga en 5 s al final.
  - «Covert Affair» 0:00–3:09, empalme cruzado (2 s) con «Covert Affair» desde 0:28 en «paso dos» (3:07); «Night on the Docks - Sax» entra con cruce de 2 s en 5:41, justo en la llamada de margen (cambio de tono a la ruina y la lección) y cubre hasta el final (8:35). Ambas Kevin MacLeod, CC BY 4.0: crédito en `youtube.md`.
- [x] Master −13,9 LUFS integrado, pico −1,5 dBFS. Sin clipping.
- [x] `earshot timeline audio/mezcla.wav`: narración reconocida en todas las secciones, música jazz de fondo, −13,9 LUFS, LRA 3,1; los huecos son pausas de voz de 0,3-0,4 s (la pista de jazz tiene silencios cortos); cola final de 5 s que se apaga.
- [x] Duración de la mezcla = vídeo + cierre (515 s).

Pendiente (no bloquea el zip, orden de Gabi 11/12): Gabi escucha `audio/LF03_mezcla.mp3` antes de lanzar la nube. Si pide cambios, se rehace solo la mezcla con `sonido.py`.
