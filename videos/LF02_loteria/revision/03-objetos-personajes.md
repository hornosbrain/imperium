# Puerta 3 — Objetos y personajes LF02

Código: vestuarios en `src/lf3d/toon.ts` (MICKEY, MICKEY_RICH con cadena de oro, MICKEY_COAL, ECONOMIST, FRIENDS; campos nuevos `chain` y `stripes`); acciones en `src/lf3d/cast.ts` (sección LF02: hang, walk, win, crowd, empty, carry, point y `talk` para mover la boca).

- [x] Partes obligatorias por objeto:
  - Camión de basura: caja con rótulo, cabina con cristal, 6 ruedas, tolva trasera con nervios, estribo amarillo.
  - Coche: carrocería, techo, cristales, 4 ruedas, faros.
  - Cubo con ruedas: cuerpo y tapa.
  - Saco de carbón: bolsa, cuello atado, carbón asomando.
  - Leña: troncos con cara de corte.
  - Personajes: cabeza, cara (ojos, cejas, boca), torso, 2 brazos, 2 piernas, pies, gorra o pelo. Mickey de basurero lleva franjas reflectantes; el rico, cadena de oro; el economista, gafas.
- [x] Fotos de cada uno en el ángulo que se usa: uk_hang_30 (Mickey en el estribo), uk_walk_60 (Mickey caminando de perfil), banco_12 (Mickey y el portero), fiesta_30 (Mickey rico y los amigos), estudio2_30 (el economista señalando), coal3_30 (Mickey carbonero), coalcarry2_30 (con el saco) y fix_v3 (sacos).
- [x] Ningún objeto tiene partes faltantes: comparados contra la lista en las fotos.
- [x] Proporciones: Mickey (~1,75 m) llega a la mitad de la caja del camión (3,4 m). El cubo le llega a la cadera y la puerta del banco es más alta que él. En la mesa del estudio, el economista está detrás de la mesa (z −1,9; la mesa va de −1,3 a 1,3) y no la atraviesa (estudio2_30).
- [x] Puntos de apoyo: los pies en el suelo, con mancha de contacto; en la acera, a y = 0,14. En el estribo, y = 0,75 sobre el escalón amarillo. Los invitados saltan desde el suelo y vuelven a él.
- [x] Guardados: los objetos están en el código del proyecto (`sets3.ts`, `toon.ts`) y las fotos en `revision/img/`. Son modelos de código, no archivos sueltos.
- [x] Revisor independiente: APROBADO en la ronda 2 (10/12/2026). Ronda 1 rechazada: el economista atravesaba la mesa y faltaba la foto de Mickey carbonero; se corrigió. Además se añadió el saco que el revisor echó en falta.
