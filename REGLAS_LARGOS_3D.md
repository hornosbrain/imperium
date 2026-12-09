# Reglas de los largos 3D de Imperium (desde LF02)

Notas de Gabi sobre LF01 Ponzi (09/12/2026). LF01 queda como está: estas reglas son para los próximos.
Skills de cada video: `/storytelling-largos` (guion y hook) · `/edicion-dinamica` (dial 2, y más vivo al inicio) ·
`/sonido` + earshot (sfx) · `/copy-youtube` (copy).

## 1. Duración
- **4–5 min** por video mientras probamos el nicho: menos render, más videos, se mejora en cada uno.
- Volver a ≥8 min solo cuando el canal monetice y Gabi lo diga.

## 2. Hook: reafirmar el clic
- Quien toca el video tiene que sentir enseguida que **entró al video correcto**. Los primeros segundos confirman la promesa
  del título y la miniatura: no hace falta repetir el título, pero sí su concepto, a la vista y en la voz.
  Ej.: el título dice «por esto no generas dinero» → lo primero que se ve y se oye es exactamente ese problema.
- El inicio es lo que más hay que pulir: el gráfico, el texto y el movimiento van desde el fotograma 0, no a partir del minuto 6.

## 3. Siempre pasa algo en pantalla
- **Lo que se dice, se muestra.** Si la voz nombra una cosa (dinero, cupón, banco, cifra, idea), se ve esa cosa, no la cara de un personaje:
  imagen o gráfico 2D encima, objeto 3D, animación, diagrama, metáfora visual. No hace falta que sea pesado.
- Nada de personajes quietos mirando a cámara con zoom a la cara, salvo que la escena hable justo de ellos.
- **Carteles, porcentajes y esquemas explicativos todo el video, desde el inicio.** Fue lo que más gustó de LF01
  (el +1524 %, el «NO INVIERTE: TRASPASA», el test). Que haya muchos: diagramas, metáforas, diseños apareciendo todo el rato.

## 4. Personajes vivos
- Se mueven, gesticulan y hacen animaciones. Si hablan, **hablan** (boca animada). Si tienen que interactuar entre sí, interactúan.
  Si hace falta, se fuerza una animación.

## 5. Cámara: que se note 2D sobre 3D
- Movimiento siempre: zoom in, zoom out, desplazamientos.
- Si un plano se queda en el mismo sujeto más de ~5 s, la cámara **orbita** o se desplaza en horizontal alrededor del personaje
  hacia otro ángulo. Así el fondo 3D se mueve con parallax y desenfoque, y se nota el contraste con el personaje 2D.
- El fondo también se mueve: objetos, gente, tranvía, luces.

## 6. Captions
- Subtítulos en las partes más importantes, no en todo el video, para no saturar el nicho.
- Letra blanca medio elegante; la palabra importante en **amarillo** (oro de marca).
- Van en la capa 2D del montaje (Remotion), así que no suben el render 3D.

## 7. Sonido y música
- Mejores efectos: más específicos de cada escena (earshot), no solo whoosh y pop.
- Música: Gabi va a buscar una canción mejor. Mientras tanto, evitar camas cortas que se repiten en bucle.

## 8. Errores a evitar
- **Nada de cortes en negro.** El «parpadeo negro» de LF01 era el corte negro de 6 fotogramas en el 0:42 (cartel `black`).
  Ya no se usa: para un golpe, flash blanco corto o un corte seco.
- Antes de entregar, pasar `blackdetect` de ffmpeg por el render: el único negro permitido es el cierre.

## 9. Flujo
- Ningún render sin el OK de Gabi; él a veces usa la PC para otros renders.
- Siempre: guion → audio mezclado → OK de Gabi → render.
