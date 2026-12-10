# Puerta 2 — Escenarios LF02

Código: `src/lf3d/sets3.ts` (calle inglesa + banco + camión, carbonería, fiesta de la mansión), presets en `src/lf3d/lf01.ts` (calle_uk, banco, carbon, mansion_fiesta, estudio).
Fotos en `revision/img/`. Ronda 2 tras el rechazo del revisor: fotos viejas borradas (calle_uk_12 y coal_30 eran anteriores a los arreglos).

- [x] Tabla lugar → escenario sin huecos:
  | lugar del guion | escenario (preset) | foto |
  |---|---|---|
  | Calle inglesa 2002 | calle_uk | uk2_12.jpg, uk_hang_30.jpg, uk_walk_60.jpg |
  | Banco elegante | banco (misma calle, fachada de piedra con letrero PRIVATE BANK) | banco_12.jpg |
  | Mansión + fiesta | mansion_fiesta (mansión LF01 + coches, guirnaldas de luces, noche) | mansion_fiesta_12.jpg, fiesta_30.jpg |
  | Estudio de datos | estudio (sala de LF01 con la mesa verde vacía; los gráficos van en 2D encima) | estudio2_30.jpg (economista detrás de la mesa) |
  | Escocia, carbonería | carbon | coal3_30.jpg (plano abierto: cobertizo con tejado, leña, tocón, valla, colinas con niebla, luz fría), coalcarry2_30.jpg |
  | Frase final + cierre | 2D (fondo negro + CierreH ya existente) | — |
- [x] Una foto fija de cada escenario: la de arriba.
- [x] Capas de profundidad y elementos propios del lugar:
  - calle_uk, 3 capas (calzada / acera con cubos / fachadas con tejados y chimeneas). Elementos: camión de basura con rótulo REFUSE, cubos verdes y negros, casas adosadas de ladrillo, ventanas, puertas de colores, farolas, coches aparcados, líneas de la calzada, chimeneas. Son 9.
  - banco, 3 capas (acera / cubo / fachadas). Elementos: letrero PRIVATE BANK, fachada de piedra, puerta, ventanas con contraventanas, cubo, casas vecinas de ladrillo, acera de losas, portero. Son 8.
  - mansion_fiesta, 3 capas (gente / coches y césped / casa y árboles). Elementos: casa blanca con columnas, guirnaldas de luces, 3 coches, árboles, setos, camino, invitados, cielo de noche. Son 8.
  - estudio, 3 capas (mesa / personaje / estanterías y pizarra). Elementos: estanterías con libros, pizarra, lámpara, mesa de fieltro, suelo de madera, paredes verdes, sombras, economista. Son 8.
  - carbon, 3 capas (suelo con carbón / sacos y cobertizo / colinas con niebla). Elementos: sacos atados con carbón, montón de carbón suelto, cobertizo de tablas, postes, tejado, montón de leña, tocón, valla, colinas, coche. Son 10.
- [x] Ninguna textura se pisa con otra: revisado en las fotos. Se arregló la cara del camión, que se veía del revés (`fix_v3`), y se quitaron los postes delanteros de la carbonería, que tapaban la escena.
- [x] Coherencia de estilo: los cinco usan el mismo motor de LF01 (tinta, desenfoque, gradación de color). Paleta: gris nublado en Inglaterra, noche cálida en la fiesta y niebla fría en Escocia.
- [x] Revisor independiente: APROBADO en la ronda 2 (10/12/2026). Ronda 1 rechazada: carbonería pobre y fotos viejas; las dos cosas se corrigieron.
