# Imperium · libro de estilo

Marca faceless. Español de España primero; portugués de Brasil 1–2 semanas después.
Negocio: monetizar TikTok (videos de más de 60 s) y vender por «link en bio»: PDF gratis desde el día 1, después ebook, después kit de animaciones.
Público elegido por Gabi: emprendedores.

## Marca

- **Paleta:** negro `#0B0B0C`, blanco hueso `#F2EFE6`, gris `#8F8C85`. **Oro `#D9A93A` solo para el dinero** (monedas, contador, corona).
- **Letras:** Cinzel (logo, títulos, frase final) y Sora (números y rótulos en mayúsculas espaciadas).
- **Fondo:** negro con rejilla de puntos suave, foco de luz y viñeta. Brillo suave en lo blanco.
- **Logo:** 4 columnas que suben como un gráfico; la más alta con capitel de oro. `src/marca/Columna.tsx`.
- **Cierre (3,6 s):** las columnas suben, se juntan en una, esa columna es la «I» y de detrás salen las letras IMPERIUM, regla de oro y lema «DINERO · PODER · MENTE». `src/marca/Cierre.tsx` (composiciones `CierreV` y `CierreH`).
- **Personaje:** un peón (cabeza + cuerpo de campana). **Empieza sin corona y la gana en la frase final: ahí es el Rey.** Los demás peones van en gris. `src/marca/Peon.tsx`.
- **No usar:** águilas, cerebro con corona, «Imperivm» con V.

## Formatos

- Cada video se hace una vez y sale en dos composiciones: **horizontal 16:9** (TikTok largo, Facebook) y **vertical 9:16** (Instagram, Facebook Reels). cryothum hace lo mismo: mismo guion y escenas, recompuestas (comprobado: su «first $10K» horizontal de TikTok y su reel vertical son el mismo video).
- YouTube Shorts: pendiente de decidir.
- Unidad de medida en el código: `u = min(ancho, alto) / 1080`, para que todo escale igual en los dos formatos.

## Fórmula de guion (medida en 6 videos de cryothum)

64–73 s de voz, 165–195 palabras en inglés (~2,7 palabras/s), voz masculina calmada, sin subtítulos: solo rótulos chicos.

1. **Gancho (0–4 s):** aforismo que lleva la contraria. «Cuanto más intentas ganar dinero, más difícil es hacerte rico.»
2. **«La mayoría cree que…»** (la creencia común). Está en los 6 videos, siempre como segunda frase.
3. **«Pero…»**: dos cosas que parecen iguales y no lo son (ganar dinero ≠ hacerse rico; ahorrar ≠ crear riqueza; escuela ≠ mundo real).
4. **«Imagina a alguien que…»**: mini historia concreta en 3 golpes.
5. **«Esto pasa porque…»**: el mecanismo.
6. (A veces) concesión: «Claro, todo el mundo tiene facturas…».
7. **Cierre:** «Porque X no va de A. Va de B.» + frase de 3–5 palabras en pantalla.

Temas que ya funcionaron: primeros 10K = construir la máquina · dejar de perseguir dinero (lo que paga una vez vs lo que sigue pagando) · ahorrar no te hace rico (gastar para crear) · el que más falla gana (escuela vs mundo real) · tu entorno (dos millonarios y serás el tercero) · el dinero se mueve cuando hay una razón para pagar.
Transcripciones completas: `referencia/transcripciones_cryothum.txt`.

Reglas propias: nada de «Y adivina qué», tríos por costumbre ni moralejas largas; la primera frase vuelve al final; cifras en euros con punto de miles.

## Plan de prueba (semanas 1–2)

- **Largo:** unos 80 s por video (guion 220–240 palabras a voz normal).
- **Mezcla semanal:** 4 finanzas 2D (estilo cryothum) + 1 fábula/parábola + 1 comparación arriba/abajo (novato vs pro) + 1 carrusel de psicología oscura (truco + contraataque).
- **Voz:** 3 con voz y 3 sin voz, repartidos entre los tipos.
- **Formato:** cada video en horizontal y vertical.
- Después se mide qué tipo rinde más y se ajusta la mezcla.

## Serie «Leyes» (a prueba unas semanas)

Cada video = «LEY NN» + frase final. Si funciona, el ebook junta todas las leyes.

## Voz, música y sonido

- Voz Fish, español de España, grave. Candidatas medidas (distinguen z/s, tono grave): Marcus español `93dc4e3a1a494d58ad0f50f712b8b152`, motivación tipo española `93c71b0d43f44a36b54ead20404e8bca`, Valentino (Calm) `72e7f0bdb02e47eb9cb41e4617e0de9c`. Falta que Gabi elija.
- Prueba acordada: 3 videos con voz y 3 sin voz, y se mide.
- **Ritmo:** voz a velocidad normal (`tempo` 1.0, `max_gap` 0,35). Nunca frenarla para alargar: el largo sale del guion (pedido de Gabi tras el 001, que salió a 0,94 y se sintió lento).
- Para medir una voz nueva: `tools/fish_voces.py` (buscar), `tools/fish_probar.py` (frase corta), `tools/voz_medir.py` (tono y acento).
- Música y efectos con ElevenLabs por el conector (MCP). Antes de generar, buscar en `C:\Claude's Plan\_sonidos_eleven\CATALOGO.md`; guardar ahí lo nuevo aprobado. /sonido decide qué suena y cuándo; earshot revisa. (Orden de Gabi, 24-27/12/2026.)
- Música de referencia: ver `referencia/musica.md`.

## Flujo

1. Guion + storyboard en `guiones/NNN_tema.md` → OK de Gabi.
2. Voz, escenas y render en H y V → OK de Gabi.
3. Copiar el final con su copy a `H:\Mi unidad\Videos finales`; Gabi lo publica a mano (Metricool ya no se usa). Después, versión en portugués con las mismas escenas.
