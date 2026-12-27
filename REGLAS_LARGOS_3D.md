# Reglas de los largos 3D de Imperium (desde LF02)

Notas de Gabi sobre LF01 Ponzi (09/12/2026). LF01 queda como está: estas reglas son para los próximos.
Skills de cada video: `/storytelling-largos` (guion y hook) · `/edicion-dinamica` (dial 2, y más vivo al inicio) ·
ElevenLabs por MCP (sfx y música) + `/sonido` (ubicarlos) + earshot (revisar) · `/copy-youtube` (copy).

## 1. Duración
- **Más de 8 min** por video desde LF03 (orden de Gabi, 11/12/2026). LF01-LF02 fueron de 4–5 min para probar el nicho.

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
- Desde LF03 (orden del 11/12): **la cámara 3D casi quieta** (push lento, amt pequeño; órbita solo 1-2 veces por video, en los
  picos). El movimiento lo da la capa 2D del montaje (`Cam2D` en LF02Edit): push-in / pull-out alternado por toma y
  punch-in con resorte en cada cartel fuerte (big, stamp, counter, regla). Más cortes y zooms (/edicion-dinamica), menos
  vuelo de cámara: los barridos 3D cansan y hacen parpadear a los personajes.
- Antes (LF01-LF02) la cámara 3D orbitaba si un plano pasaba de ~5 s; ya no es la regla.
- El fondo también se mueve: objetos, gente, tranvía, luces.

## 6. Captions
- Subtítulos en las partes más importantes, no en todo el video, para no saturar el nicho.
- Letra blanca medio elegante; la palabra importante en **amarillo** (oro de marca).
- Van en la capa 2D del montaje (Remotion), así que no suben el render 3D.

## 7. Sonido y música
- Mejores efectos: más específicos de cada escena, no solo whoosh y pop.
- **Música y efectos con ElevenLabs por el conector (MCP). Antes de generar, buscar en `C:\Claude's Plan\_sonidos_eleven\CATALOGO.md`; guardar ahí lo nuevo aprobado. /sonido decide qué suena y cuándo; earshot revisa.** (Orden de Gabi, 24-27/12/2026.)
- Música de LF03, ya mezclada (11/12): **jazz oscuro**. Base: «Covert Affair» — Kevin MacLeod (incompetech.com), CC BY 4.0, en
  `sonidos/musica_jazz/` (3:14; earshot: jazz noir z +5,8). Crédito obligatorio en la descripción de YT. Segunda pista:
  «Night on the Docks - Sax» — Kevin MacLeod, CC BY 4.0 (2:54; jazz noir z +4,1, más triste). Juntas dan 6:08: Covert
  Affair primero y Night on the Docks en el cambio de tono (la ruina / la lección), empalme en un final de frase. «Hidden Agenda» descartada: es orquestal, no jazz.

## 8. Errores a evitar
- **Nada de cortes en negro.** El «parpadeo negro» de LF01 era el corte negro de 6 fotogramas en el 0:42 (cartel `black`).
  Ya no se usa: para un golpe, flash blanco corto o un corte seco.
- Antes de entregar, pasar `blackdetect` de ffmpeg por el render: el único negro permitido es el cierre.

## 9. Flujo
- Ningún render sin el OK de Gabi; él a veces usa la PC para otros renders.
- Siempre: guion → audio mezclado → OK de Gabi → render.

## 9. Estética de marca (desde 11/12/2026)
- **B/N + oro + verde, icónico y con mucho contraste.** El mundo en negro y hueso; solo el dinero tiene color:
  oro (monedas, premio) y verde (billetes). Lo hace el etalonaje de marca (`gradeBrand` en grade.ts, encendido por defecto;
  `brand:false` lo apaga). No pintar nada más de dorado o verde saturado, o se cuela como si fuera dinero.
- Billetes: fajos verdes con faja dorada, en columnas ordenadas, nunca amarillos (parecían lingotes y chocaban).

## 10. Caras (errores del LF02)
- Al hablar solo se mueve la boca: los pares de `talkE` comparten ojos y cejas (relief_open/relief, neutral_open/neutral).
- Una expresión fija por toma; nada de cambiar de cara varias veces por segundo.
- Parpadeo cada 3-5 s (antes 0,5-2 s: en grupos se veía como un temblor).
- Objetos planos encima de la mesa separados ≥ 4 mm y nunca debajo de otro objeto (si no, parpadean).

