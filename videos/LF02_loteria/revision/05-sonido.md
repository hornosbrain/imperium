# Puerta 5 — Sonido (LF02)

Mezcla: `sonido.py` → `audio/mezcla.wav` (y `audio/LF02_audio_mezcla_v1.mp3` para escucharla). Hecha con la skill /sonido (banco VDLT, CC0) y con earshot (25 efectos propios en `audio/sfx_propios/`, hechos con `earshot make`).

## Checklist
- [x] Efectos por familia de /sonido, entre −23 y −11 dB bajo la voz (`audio/sfx_final.json`, campo `db`): los pops a −21, las transiciones a −17, los impactos a −13 y el cierre a −11. Son 87 efectos y ningún archivo se repite dos veces seguidas (lo comprueba un assert).
- [x] Cada acción visual importante tiene su sonido. La lista de acción, sonido y tiempo está en `audio/sfx_final.json`, sacada de las tarjetas de `plan.json`:
  - boleto: bolas y monedas
  - cheque: aplausos y flashes
  - contador: ticks y golpe
  - RECHAZADO: sello
  - hucha: moneda, y al romperse, cristal
  - noticia SIN FUENTE: sello
  - fichas: fichas de casino
  - caja fuerte: moneda y clic
  - máquinas: caja registradora
  - cierre: remate
- [x] Ningún efecto tapa la voz. `earshot timeline audio/mezcla.wav` reconoce la narración en todas las secciones; los acentos fuertes son golpes cortos (≤150 ms).
- [x] La música va por debajo de la voz: «Investigations» a −28,9 LUFS frente a la voz a −16,1 LUFS, es decir, unos 13 LU menos. Además baja con sidechain mientras habla Gabo y se apaga en 5 s al final.
- [x] Master a −14,0 LUFS integrado, pico −1,5 dBTP y LRA 3,3. Sin clipping.
- [x] Sin cortes bruscos. Los huecos que marca earshot son pausas de voz de 0,3 a 0,9 s, siempre con música y tarjeta en pantalla.
- [x] OK de Gabi al audio v1: «Bien» (10/12/2026).
