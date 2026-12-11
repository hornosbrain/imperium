# Puerta 2 — Escenarios LF03

Código: `src/lf3d/sets4.ts` (bar, torre, banco por dentro, notaría) + rama `estudio3` en `src/lf3d/sets.ts`; presets en `src/lf3d/lf01.ts` (bar, torre, bancoin, notaria, estudio3).
Fotos: `img/tomas_a_1.jpg` … `img/tomas_a_4.jpg` = primer fotograma de las 126 tomas (hojas 1-2 numeradas 0-62 = tomas 000-062; hojas 3-4 numeradas 0-62 = tomas 063-125). `img/encuadres_cerca.jpg` = encuadres cercanos.

- [x] Tabla lugar → escenario sin huecos:
  | lugar del guion | preset | tomas de ejemplo (hoja) |
  |---|---|---|
  | Bar de Carlos, Madrid | bar | 003, 004, 012, 020 (hoja 1) |
  | Despacho de Víctor en la torre | torre | 006, 007, 013, 022, 044 (hojas 1-2) |
  | Banco por dentro (ventanillas) | bancoin | 048-051, 063-065 (hojas 2-3) |
  | Notaría (silla vacía, herederos) | notaria | 068-079 (hoja 3, n.º 5-16) |
  | Estudio de cuentas (acciones, calculadora, billetes) | estudio3 | 000-002, 008-011 (hoja 1) |
  | Kicker + cierre | 2D sobre el bar + CierreH | — |
- [x] Una foto de cada escenario: arriba.
- [x] Capas y elementos propios del lugar:
  - bar: suelo damero, azulejos, rótulo CAFETERÍA LA ESQUINA, espejo, cafetera, tazas, caja, botellas, 4 jamones, barra, taburetes, mesas de mármol, ventana a la calle, lámparas, reloj (≥10).
  - torre: pared de cristal con skyline, paneles de nogal, pantalla con gráfico «▲ +9.900 %», mesa, portátil, lámpara, sillón gris, nevera blanca, sofá, mesa de cristal, escultura (≥10).
  - bancoin: suelo de mármol, paredes de piedra, rótulo BANCO CENTRAL DE CRÉDITO, puerta de cámara acorazada, mostrador con cristal y 3 ventanillas, columnas, postes con cordón, reloj, banco (≥9).
  - notaria: tarima gris, papel damasco, zócalo, 2 estanterías, retrato de Víctor, mesa con papeles, pluma y sello, sillón vacío, sillas de visita, ventana con cortinas, lámpara, reloj (≥10).
  - estudio3: bloques ACCIONES en columnas 1/2/4/7, billetes, calculadora gigante «3 %», estanterías, pizarra, lámpara, suelo/paredes grises (≥8).
- [x] Ninguna textura se pisa: se arreglaron la tarima de la notaría (rayas doradas → gris), el retrato tapado por su marco, la pantalla de la torre detrás de su caja, las teclas de la calculadora con z-fighting y tres paredes laterales al revés.
- [x] Marca: B/N + oro solo en el dinero. Verde solo en los billetes (dinero). Se quitaron el fieltro verde y la pantalla verde del móvil.
- [x] Revisor independiente (Sonnet, contexto limpio): APROBADO 11/12/2026, sin fallas.
