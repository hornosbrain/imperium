# Puerta 4 — Animación y cámara (LF03)

Perfil: dial 2 narrado (largo), reglas de `REGLAS_LARGOS_3D.md` (siempre algo en pantalla, lo dicho se ve, captions solo en lo clave, sin negros, cámara 3D casi quieta + Cam2D).
Plan: `plan.py` → `plan.json`: **126 tomas 3D + 113 tarjetas 2D**, 12253 fotogramas a 24 fps (8:31 + cierre de 4,5 s = 8:35).
Edición 2D: `src/lf3d/LF03Edit.tsx` (composición `LF03` en `src/lf3d/index.tsx`).

Evidencias en `img/`:
- `tomas_a_1..4.jpg`: primer fotograma de las 126 tomas (hojas 1-2 = 000-062; hojas 3-4 = 063-125, numeradas desde 0).
- `tarjetas_1..4.jpg`: las 113 tarjetas a mitad de su tiempo sobre la foto de su toma (numeración = índice en `plan.json`).
- `tarjetas_inicio.jpg`: las 8 primeras tarjetas en su fotograma 6 (gancho).
- `graficos_arreglados.jpg`, `arreglos.jpg`: arreglos hechos tras mirar las hojas.

## Checklist
- [x] Mínimo 6 fotogramas por escena: 252 fotos de tomas (inicio y final, `out/lf03check`) + 339 de tarjetas (3 tiempos, `out/lf03cards`); hojas arriba.
- [x] Nadie flota ni atraviesa nada (ver puerta 3, aprobada). Encuadre «table» del bar arreglado (cabeza cortada) → `arreglos.jpg`.
- [x] Movimiento: cámara 3D con push/pull suave alterno en cada toma (curva io) y solo 2 órbitas en los picos (S2_01 crecimiento 1→100 M€; S5_05 venta del 94 %), comprobado por assert. Encima, Cam2D alterna acercar/alejar por toma y hace punch-in (+14 %) con big/stamp/counter/regla/zero.
- [x] El inicio frena el scroll: fotograma 0 con la tarjeta «0 $» que sale de un zoom 2,6→1 sobre los bloques ACCIONES + golpe (boom) + caption «impuestos sobre la renta: *0*»; ficha JEFF BEZOS 2007 a los 4 s; cambio de toma antes de 2 s (`tarjetas_inicio.jpg`).
- [x] Ninguna toma pasa de 6,5 s (assert), sin huecos entre tomas (assert) y cada línea de voz tiene tarjeta o cambio de toma.
- [x] Texto legible y en zona segura: captions abajo en blanco con la palabra clave en oro; textos grandes en el tercio superior; gráficos sobre panel oscuro (arreglado: barras de comparación, curvas y líneas se perdían sobre el fondo; etiquetas SVG salían negras → `graficos_arreglados.jpg`).
- [x] Marca: oro y verde solo en dinero (cifras con €/$, billetes, barras de dinero). Rojo solo en alertas (sello LEGAL, ✗, caída, llamada). Sin emojis: tijeras, alerta, teléfono, ✓/✗ y flecha dibujados en SVG.
- [x] Sin negros: no hay tarjeta `black`; el kicker va sobre panel oscuro encima del bar.
- [x] Juez independiente (Opus): ronda 1 RECHAZADA (calculadora «3 %», títulos sobre el cartel del bar, etiqueta del traspaso, tilde); arreglado; ronda 2 APROBADA 11/12/2026 sin fallas.
