# ORDENES — Imperium LF03 «Por qué los ricos casi no pagan impuestos»

> **YA HECHO en la nube (11/12/2026).** No volver a renderizar sin preguntarle a Gabi. Queda como modelo para otros largos.

Lee esto entero antes de tocar nada. **No rehagas lo aprobado** (guion, voz, escenarios, personajes, plan, audio).

## 1. Qué es
- Canal **Imperium** (YouTube, español de España, dinero / psicología del dinero).
- Largo horizontal **1920×1080, 24 fps, ~8:35** (12253 fotogramas + 108 de cierre).
- Estilo: personajes 2D planos (cabeza de frijol, tinta negra) dentro de un mundo 3D pintado (three.js dentro de Remotion), con una capa de gráficos 2D encima (tarjetas, cifras, captions blancas con la palabra clave en oro).
- Guion: `_extra/LF03_impuestos_ricos.md`. Voz ya hecha: `audio/voz_corrida.wav`. Mezcla final: `audio/mezcla.wav` (voz + efectos + música jazz, −14 LUFS).

## 2. Estado de las puertas (`estado.json`, evidencias en `revision/`)
| # | Fase | Estado |
|---|---|---|
| 1 | Guion | APROBADA (Gabi, 11/12) |
| 2 | Escenarios | APROBADA (revisor independiente) |
| 3 | Objetos y personajes | APROBADA (revisor independiente) |
| 4 | Animación y cámara | APROBADA (juez independiente, ronda 2): `plan.json` (126 tomas, 113 tarjetas), fotos en `revision/img/` |
| 5 | Sonido | Revisada por el autopiloto (mezcla −13,9 LUFS). **Falta el OK de Gabi al audio**: si al lanzarte no te confirmó que la escuchó, pregúntale antes del render. |
| 6 | Render final | **LO HACES TÚ** |

## 3. Montar el proyecto
El zip trae la carpeta del video y, en `_extra/`, el motor. Recompón el repo así:
```bash
mkdir -p imperium/videos && cd imperium
cp -r ../LF03_impuestos/_extra/src ../LF03_impuestos/_extra/tools .
cp ../LF03_impuestos/_extra/package.json ../LF03_impuestos/_extra/package-lock.json ../LF03_impuestos/_extra/tsconfig.json .
cp -r ../LF03_impuestos videos/LF03_impuestos
npm ci                       # Node 20+; instala remotion 4, three 0.187
npx remotion browser ensure  # Chrome Headless Shell de Remotion
npx tsc --noEmit -p .        # debe salir sin errores
```
- Todos los comandos se corren desde `imperium/`.
- En Linux los scripts usan el Chrome de Remotion (`BROWSER` sin poner) y WebGL `angle-egl`. Si el 3D sale negro o da error de WebGL, prueba `GL=swangle` (más lento, pero funciona sin GPU).
- `REMOTION_TMP` = una carpeta con espacio (≥15 GB libres), p. ej. `/tmp/rtmp`.

## 4. Qué hacer, paso a paso
1. **Prueba de 5 s antes de nada:**
   ```bash
   LF=LF03_impuestos REMOTION_TMP=/tmp/rtmp node tools/lf01-segs.mjs 000-002 1
   ```
   Mira `videos/LF03_impuestos/segs/000.mp4`. Tiene que verse el estudio gris con los bloques «ACCIONES» y la calculadora, igual que `revision/img/` (hoja de la toma 000). Si sale negro o vacío, arregla GL antes de seguir.
2. **Las 126 tomas 3D** (lo más largo: en la PC de Gabi era ~1 min por toma; parte el rango si hay varias máquinas):
   ```bash
   LF=LF03_impuestos REMOTION_TMP=/tmp/rtmp node tools/lf01-segs.mjs 000-125 1
   ```
   El script se salta las tomas que ya existen, así que se puede reanudar.
3. **Montaje final** (tomas + tarjetas 2D + mezcla):
   ```bash
   LF=LF03_impuestos REMOTION_TMP=/tmp/rtmp node tools/lf01-edit.mjs 120   # prueba: 5 s
   LF=LF03_impuestos REMOTION_TMP=/tmp/rtmp node tools/lf01-edit.mjs       # completo -> out/LF03_impuestos.mp4
   ```
   - Si `fs.symlinkSync(..., "junction")` falla en Linux, cambia `"junction"` por `"dir"`.
   - Si `fs.linkSync` falla entre discos, cambia `linkSync` por `copyFileSync`.
4. **Control de calidad** (sección 5).
5. **Copia liviana** (<30 MB):
   ```bash
   ffmpeg -i out/LF03_impuestos.mp4 -vf scale=1280:-2 -c:v libx264 -crf 30 -preset slow -c:a aac -b:a 96k out/LF03_impuestos_liviana.mp4
   ```

## 5. Checklist del render (todo con evidencia)
- [ ] Duración ≈ 8:35 (12361 fotogramas a 24 fps): `ffprobe out/LF03_impuestos.mp4`
- [ ] 1920×1080, 24 fps, h264 + aac
- [ ] **Sin negros:** `ffmpeg -hide_banner -i out/LF03_impuestos.mp4 -vf blackdetect=d=0.05:pix_th=0.10 -an -f null - 2>&1 | grep black_` debe salir vacío. No uses `-v error`, que oculta el resultado. Gabi odia los parpadeos negros.
- [ ] Audio sincronizado: en 0:00 la tarjeta «0 $» con su golpe; en ~0:24 el sello LEGAL; en ~5:39 suena el teléfono de la LLAMADA DE MARGEN.
- [ ] Sonoridad −14 LUFS ±1: `ffmpeg -i out/LF03_impuestos.mp4 -af ebur128 -f null - 2>&1 | grep "I:"`
- [ ] Hoja de fotogramas cada 10 s para mirar: `ffmpeg -i out/LF03_impuestos.mp4 -vf "fps=1/10,scale=480:-1,tile=6x5" hoja.jpg`. Busca personajes flotando o atravesando objetos, tarjetas cortadas, texto con cuadrados (falta de fuente) y tomas vacías.
- [ ] Liviana < 30 MB.

## 6. Reglas del canal (copiadas aquí)
- El oro va solo en el dinero (cifras con € o $, monedas, billetes). El resto, en blanco o en colores neutros.
- Nunca pantallas en negro. El cierre va sobre un panel oscuro, no sobre negro.
- Siempre pasa algo en pantalla, y lo que se dice se ve. No quites tarjetas ni tomas.
- Las captions solo en lo clave: blanco elegante con la palabra clave en oro.
- No cambies el guion, la voz ni la mezcla. Si algo del audio suena mal, avisa en vez de rehacerlo.
- Sin emojis en pantalla.

## 7. Qué devolver
- `out/LF03_impuestos.mp4` (HQ) y `out/LF03_impuestos_liviana.mp4`.
- La salida de cada punto de la sección 5.
- El copy ya está en `youtube.md` (no lo cambies). Pega la línea de crédito de la música según lo que diga ahí.
- Si el HQ no se puede pasar por el chat, devuelve un link de descarga (Drive o similar).

## 8. Claves
No hace falta ninguna: la voz y la mezcla ya están hechas. Si por algo hubiera que regenerar voz: `ELEVENLABS_API_KEY`, y esa clave te la pasa Gabi aparte. No está en el zip.
