# Estilo · Finanzas premium 2D

**Cómo se ve.** Fondo oscuro con una rejilla de puntos suave, foco de luz y viñeta. Dibujo de líneas finas en el color de texto, con un brillo leve. Un personaje simple (una ficha de ajedrez, el peón) que empuja, sube, cae y al final gana una corona. El color de acento se usa **solo para el dinero y los premios** (monedas, contadores, corona): por eso, cuando aparece, el ojo va directo. Títulos con una letra elegante, cifras y rótulos con una letra limpia en mayúsculas espaciadas.

**Para qué sirve.** Dinero, negocios, mentalidad, psicología, productividad, historia económica: cualquier tema que se explique con una idea fuerte y una mini historia. Corto vertical (60–80 s) y la misma escena en horizontal para YouTube y Facebook.

**Ejemplo incluido.** `plantilla/src/videos/Ejemplo.tsx` (10 s): el peón empuja una moneda cuesta arriba mientras sube el contador; luego la máquina, la corona y el cierre con la marca del usuario.

## Fórmula de guion (65–75 s de voz, 180–230 palabras)
1. **Gancho (0–4 s):** una frase que lleva la contraria a lo que todos creen. «Cuanto más persigues el dinero, más lejos se va.»
2. **La creencia común:** «La mayoría cree que…».
3. **El giro:** «Pero…» y dos cosas que parecen iguales y no lo son (ganar ≠ hacerse rico; ahorrar ≠ invertir).
4. **Mini historia** con nombre y cifras concretas, en 3 golpes: situación, decisión, resultado.
5. **El mecanismo:** «Esto pasa porque…».
6. **(Opcional) la concesión:** «Claro, no se trata de…».
7. **Cierre:** la primera frase vuelve cambiada + una frase de 3–5 palabras en pantalla. En ese momento el peón gana la corona.

Nada de «y adivina qué», moralejas largas ni tríos por costumbre. Cifras con la moneda de `marca.json`.

## Vocabulario de escenas (componentes)
Todo se dibuja en un escenario de 1000×800 que se escala solo a vertical y horizontal; el suelo está en y=640.

| Componente | Archivo | Para qué |
|---|---|---|
| `Fondo` | `src/marca/Fondo.tsx` | fondo de marca (siempre) |
| `Esc` | `src/videos/kit.tsx` | una escena con fundido de entrada y salida: `<Esc t={t - inicio} d={duración}>` |
| `Svg`, `T`, `Pill` | `kit.tsx` | dibujo, rótulos chicos y píldoras de texto |
| `Peon` | `src/marca/Peon.tsx` | el personaje: `brazos` abajo/empuja/arriba, `inclinacion`, `corona`, `color` (gris = los demás) |
| `Moneda`, `Pila` | `Peon.tsx` | monedas y pilas de monedas |
| `Maquina`, `Engranaje`, `Check` | `kit.tsx` | la máquina que trabaja sola, engranajes, tilde animada |
| `CUESTA`, `enCuesta`, `monedaEmpujada` | `kit.tsx` | la cuesta del gancho clásico (empujar la moneda) |
| `Contador`, `Pildora`, `Tesis` | `src/marca/Rotulos.tsx` | cifra grande con la moneda, rótulo, frase final |
| `Cierre` | `src/marca/Cierre.tsx` | logo + nombre del canal + frase de cierre (3,6 s) |
| `seg`, `eo`, `eio`, `back`, `lerp` | `kit.tsx` | tiempos y curvas: `seg(t, a, b)` va de 0 a 1 entre los segundos a y b |

Si el guion pide un objeto que no existe (una hucha, un portátil, una balanza), dibújalo en SVG con el mismo trazo (4 px, color de texto, relleno de fondo) y guárdalo en `src/videos/objetos.tsx` para reutilizarlo.

## Comandos (dentro de `mi-canal/finanzas-2d/`)
1. `node tools/aplicar_marca.mjs ../marca.json` — una vez, y cada vez que cambie la marca.
2. Copia `videos/_modelo/` a `videos/NNN_tema/` y escribe `narration.json` (una línea por escena, `voice_id` y `lang` de `marca.json`).
3. Voz: `python -I -X utf8 tools/voz.py videos/NNN_tema` → `audio/voz.wav` + `timing.json`.
4. Tiempos: ajusta `CUES` en `build.py` y córrelo → `props.json`.
5. Escenas: `src/videos/NNN.tsx` (copia la estructura de `Ejemplo.tsx`: cada escena lee su inicio de `props.escenas` y sus momentos de `props.cues`). Regístralo en `src/Root.tsx` como `NNNV` y `NNNH` con `calculateMetadata` que tome `durationInFrames` de las props.
6. Revisar: `node tools/fotos.mjs NNNV videos/NNN_tema/props.json out/fotos 2,8,15,… 0.5` y une las fotos en una hoja con ffmpeg (`tile`). Corrige todo lo cortado o tapado.
7. Sonido: ajusta los `add(...)` de `sonido.py` a lo que se ve y córrelo → `audio/master.wav` a −14 LUFS.
8. Render: `npx remotion render src/index.ts NNNV out/NNN_V_mudo.mp4 --props=videos/NNN_tema/props.json --muted --concurrency=50%` y une con el audio:
   `ffmpeg -i out/NNN_V_mudo.mp4 -i videos/NNN_tema/audio/master.wav -map 0:v -map 1:a -c:v copy -c:a aac -b:a 256k -shortest out/NNN_V.mp4`.
   Repite con `NNNH` si el canal publica en horizontal.

## Errores típicos
- La transcripción escribe los números en cifras («400» en vez de «cuatrocientos»): si `build.py` no encuentra una palabra, búscala en `timing.json` y usa lo que salga ahí.
- Textos que se cortan en vertical: las frases largas van en dos líneas o en una píldora + texto.
- Un hueco de más de 4 s sin nada nuevo: agrega un gesto (algo que entra, una cifra que cambia) y su efecto.
