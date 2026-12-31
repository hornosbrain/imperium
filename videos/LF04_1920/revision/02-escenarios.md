# Puerta 2 — Escenarios LF04 (en curso)

Código: `src/lf04/Pension.tsx`. Láminas: `node videos/LF04_1920/hojas.mjs videos/LF04_1920/laminas 3,4,5,6,7`.

- [ ] Tabla lugar → escenario sin huecos (faltan los que dicen «por dibujar»):
  | lugar del guion | escenario | lámina |
  |---|---|---|
  | Pensión: habitación (0:00, 5:22) | `Habitacion` | `laminas/LF04_pension_1_habitacion.png` |
  | Pensión: cocina-comedor (0:54, 2:04, 3:28, 5:22, 6:41, 8:06, 10:34) | `Cocina año=…` | `laminas/LF04_pension_2_cocina.png`, `_3_epocas.png` |
  | Calle Catorce (coche y caballo) | `Calle` + `Coche` + `CarroManzanas` | `laminas/LF04_lugares_1_calle.png` |
  | Mercado de madrugada | por dibujar | — |
  | Oficina de Ponzi, Boston | EN ESPERA: Gabi pidió el 30/12 no rehacer videos ya hechos (LF01 y S01 son de Ponzi) | — |
  | Taller de radios y mostrador | `Taller` (`vendida`) | `laminas/LF04_guion_1_taller.png` |
  | Oficina del corredor de bolsa | `Bolsa` (`crac` = 1929) | `laminas/LF04_lugares_4_bolsa.png` |
  | Casa de Lizzie Magie e imprenta | `CasaLizzie`, `Imprenta` | `laminas/LF04_guion_2_lizzie.png`, `_3_imprenta.png` |
  | Despacho de los bonos, extractos y teléfono (1957-1980) | `Despacho año=…` | `laminas/LF04_guion_4_despacho.png`, `_7_escala_b.png` |
  | Piso de la abuela, 2023 | `Piso` (`caida`) | `laminas/LF04_guion_5_piso.png` |
  | Mesa de la cocina vista desde la silla de Consuelo (contraplano de 1925) | por dibujar | — |
- [x] Fotograma fijo de la pensión: arriba. Escala con personajes: `laminas/LF04_pension_4_escala_habitacion.png`, `_5_escala_cocina.png`.
- [x] Capas y elementos propios:
  - habitación: calle por la ventana / pared y muebles / alfombra y maleta. Puerta, espejo, palanganero, jarra, toalla, ventana con persiana, pancarta 1920, radiador, mesilla, lámpara, despertador, cuenta y moneda, cama, cuadro, colgador (15).
  - cocina: patio por la ventana / pared y muebles / mesa y caja de patatas. Puerta, llavero, cocina económica, olla, tetera, calendario, reloj, lámpara, estante (harina, lata de membrillo, botones, recibos), ventana, fregadero, platos, cubo, aparador (16).
- [x] Escala: 366 u/m, igual que los personajes. Puerta 205 cm, mesa 75 cm, asiento 45 cm, techo 262 cm.
- [x] Continuidad: puerta, ventana y fregadero no se mueven. Agujero 1921-28, remiendo desde 1929, radio 1921-60, marca de la radio en 1961.
- [x] Marca: oro solo en la moneda; sin verde.
- [x] Revisor independiente de la pensión (Sonnet): rechazada en la 1.ª vuelta (marca de la radio, cartel tapado), aprobada en la 2.ª el 29/12/2026.
- [ ] Revisor independiente del resto de escenarios

## Biblioteca de lugares (orden de Gabi, 30/12/2026)
Primero los lugares del video de referencia (EsX3aJU-5hg) y su idea; luego los de sus otros videos. Dibujo propio. Código: `src/lf04/Lugares.tsx`. Láminas 8-16.
- [x] Tanda 1, referencia «1920»: `Calle`, `Tienda` (`crisis` = 1932), `Playa` (`feria` / `solares` = Florida 1925), `Bolsa` (`crac`), `Supermercado`, `Garaje` — dibujados; revisor independiente (Sonnet): rechazados en la 1.ª vuelta (5 bloqueantes), aprobados en la 2.ª el 30/12/2026. OK de Gabi el 30/12/2026.
- [x] Tanda 2, buffet libre (Cxqqwz7iQfA), en `Buffet.tsx`: `Entrada` (`lluvia`), `LineaBuffet` (`vacio`), `Comedor` (`lluvia`), `CocinaBuffet`, `Sushi` — dibujados; revisor independiente (Sonnet): aprobados en la 1.ª vuelta el 30/12/2026, menores corregidos después. OK de Gabi el 30/12/2026.
- [x] Tanda 3, trabajo fingido (o0Jrl6spWtY), en `Trabajo.tsx`: `Restaurante`, `Oficina` (`noche`), `Reuniones`, `Consulta`, `Campo` (de tierra: el verde se reserva a los billetes), `Cabina` (`tormenta`) — dibujados. Revisor independiente (Sonnet): rechazados en la 1.ª vuelta (mandos de la cabina), aprobados en la 2.ª el 30/12/2026. OK de Gabi: 30/12/2026.
- [x] Tanda 4, resto de la referencia «1920», en `Lugares1920.tsx`: `Mercado`, `Banco` (`abierta`), `Barberia`, `CampoPatatas` (ya cosechado: sin verde), `Escuela` — dibujados. Revisor independiente (Sonnet): rechazados en la 1.ª vuelta (escala del campo), aprobados en la 2.ª el 30/12/2026. OK de Gabi: 30/12/2026.
- [x] Tanda 5, lugares del guion V2, en `LugaresGuion.tsx`: `Taller` (`vendida` = silueta de tiza), `CasaLizzie`, `Imprenta`, `Despacho` (`año` 1957/1974/1980, `abierta` = bonos), `Piso` (`caida` = lata en el suelo) — revisor: ronda 1 RECHAZADO (mesas altas, lata que parecía libro), ronda 2 APROBADO. Menores abiertos: sillón algo grande, lata poco volcada. OK de Gabi: 30/12/2026.
