# Estilo · Retro 8-bit (videojuego viejo)

**Cómo se ve.** Un mundo 3D de caricatura dibujado como una consola de los 90: imagen chica (360×640) agrandada con píxeles duros, vértices que tiemblan, pocos colores con tramado y un HUD de videojuego encima: el nombre del canal como «1P», puntos, corazones de vida, «NIVEL 2», «LEVEL UP!», «¡AUCH!». Los subtítulos salen palabra por palabra en letra pixelada, con las palabras clave en el color de acento. El protagonista lleva la camiseta del color de la marca. Cierra con el logo, el nombre del canal, la frase de cierre y «PRESS START» parpadeando.

**Para qué sirve.** Cualquier historia que se cuente como una partida: «¿Y si fueras…?», retos, curiosidades, vida diaria, animales, historia, finanzas («subiste de nivel»). Funciona muy bien en TikTok y Reels porque se reconoce en el primer segundo. Vertical (60–80 s) y la misma escena en horizontal.

**Ejemplo incluido.** `plantilla/src/videos/ejemplo.escena.js` (10 s + cierre): el protagonista junta 4 monedas, un barril le quita una vida, salta el segundo, sube de nivel con el trofeo y sale la pantalla de cierre con la marca.

## Fórmula de guion (60–75 s de voz, 170–220 palabras)
1. **Gancho como pantalla de inicio (0–3 s):** la premisa en segunda persona y en presente. «Amaneciste dentro de un videojuego y tienes tres vidas.»
2. **Nivel 1 — el problema:** la regla del juego o el dato que complica todo.
3. **Nivel 2 y 3 — escalada:** cada nivel es más difícil; cada dato real es una moneda o un golpe. Cuenta vidas y puntos en voz para que el HUD tenga sentido.
4. **Jefe final:** el momento de más tensión (suena la alarma, la pantalla se pone roja).
5. **Remate:** ganas (LEVEL UP) o pierdes (GAME OVER) con una frase corta y graciosa.
6. **Cierre:** la frase de la marca. Nada de «comenta» ni «sígueme».

Frases cortas, de juego: «Nivel uno.», «Pierdes una vida.», «Jefe final.». Datos reales y comprobados.

## Vocabulario de escenas
La escena de cada video es un archivo `src/videos/NNN.escena.js` que exporta una función `crearNNN()` y devuelve:

| Parte | Para qué |
|---|---|
| `init(K, sc, cam, ctx)` | arma el mundo una vez: personajes, objetos, decorado. `ctx.props` trae `escenas`, `cues` y `palabras`; `ctx.marca` la marca. |
| `frame(t)` | coloca todo en el segundo `t` (posiciones, cámara). Todo sale de `t`: nada se acumula entre fotogramas. |
| `hud(h, t)` | dibuja el HUD (ver ayudas abajo). |
| `post(t)` | filtros: `{rojo}` golpe, `{gris}` recuerdo o muerte, `{oscuro}` noche o cierre. |
| `cielo(t)` | tres colores del cielo `[arriba, medio, abajo]` (atardecer, noche…). |

**Piezas 3D (`K.` en `src/retro/lib3d.js`):** `mundo` (granja de fondo, ya puesta), `persona` (con `piel`, `camisa`, `pant`, `gorra`, `sombrero`, `bigote`, `panza`; devuelve `r`, `piernas`, `brazos`, `cab`, `boca`), animales `burro`, `perro`, `cabra`, `toro` (`vaca:true`), `gallo` (`hen:true`), `cotorra`, `avestruz`, `cerdo`, `rata`, `mono`, `serpiente`, `zorro`, `perezoso`, `pulpo`, `pavo`; objetos `corazon`, `signo`, `cartel(padre, [[texto, color, tamaño]])`; piezas sueltas `K.p(padre, K.G.caja|esf|cil|cono(...), color, pos, rot, esc)`; `grupo`; vida `vida(B, t)` (parpadeo) y `camVida(cam, t)`; tiempos `tramo(t, a, b)`, `clamp`, `lerp`, `osc`. Los animales miran hacia −x y las personas hacia +z (está escrito en cada función).

**Ayudas del HUD (`h.`, en píxeles de 360×640):** `barraSup(puntos, 'NIVEL 1')`, `corazon(x, y, lleno, escala)`, `t(texto, x, y, {tam, color, alin, borde})`, `caja`, `barra(x, y, w, h, 0..1)` (vida del jefe), `luz(t, hz)` (parpadeo), `subs(t, y, ['palabras', 'clave'])`, `cierre(k, t)`. Colores de la marca en `h.marca.paleta`.

Para objetos que no existan (una hucha, un portátil, un coche), ármalos con `K.p` y cajas/esferas/cilindros del mismo estilo y guárdalos en `src/videos/objetos.js` para reutilizarlos.

## Comandos (dentro de `mi-canal/retro-8bit/`)
1. `node tools/aplicar_marca.mjs ../marca.json` — una vez, y cada vez que cambie la marca.
2. Copia `videos/_modelo/` a `videos/NNN_tema/` y escribe `narration.json` (una línea por plano; `voice_id` de `marca.json`).
3. Voz: `python -I -X utf8 tools/voz.py videos/NNN_tema` → `audio/voz.wav` + `timing.json`.
4. Tiempos: pon en `CUES` de `build.py` las palabras donde pasa algo (moneda, golpe, nivel) y córrelo → `props.json` (con las `palabras` de los subtítulos).
5. Escena: copia `src/videos/ejemplo.escena.js` a `src/videos/NNN.escena.js` y `Ejemplo.tsx` a `NNN.tsx`; lee los tiempos de `ctx.props.cues`. Regístralo en `src/Root.tsx` como `NNNV` y `NNNH` con `durationInFrames` de las props.
6. Revisar: `node tools/fotos.mjs NNNV videos/NNN_tema/props.json out/fotos 1,5,12,… 0.5` y une las fotos en una hoja con ffmpeg (`tile`). Nada cortado; los subtítulos no tapan caras.
7. Sonido: en `sonido.py` pon un efecto por cosa que pasa (`moneda`, `dano`, `salto`, `nivel`, `poder`, `alarma`, `gameover`, `explosion`, `blip`, `inicio`) con los mismos `cues`, y córrelo: `python -X utf8 videos/NNN_tema/sonido.py --animo=alegre` (o `tension`, `epica`). Música 8-bit propia, sin derechos.
8. Render (uno por vez): `npx remotion render src/index.ts NNNV out/NNN_V_mudo.mp4 --props=videos/NNN_tema/props.json --muted --concurrency=50% --gl=angle` y une con el audio:
   `ffmpeg -i out/NNN_V_mudo.mp4 -i videos/NNN_tema/audio/master.wav -map 0:v -map 1:a -c:v copy -c:a aac -b:a 256k -shortest out/NNN_V.mp4`.

## Errores típicos
- **Sale todo negro:** falta `--gl=angle` (ya está en `remotion.config.ts` y en `fotos.mjs`).
- **Letras con tilde:** la letra pixelada no las trae; el HUD las quita solo (la Ñ se queda).
- **El personaje salta de un lado a otro:** en `frame(t)` todo tiene que calcularse desde `t`, nunca sumando al fotograma anterior (Remotion dibuja los fotogramas en desorden).
- **Subtítulos muy largos:** salen de a 3 palabras y se achican solos; si una palabra sola no entra, cámbiala en el guion.
