# Puerta 4 — Animación y cámara (LF02)

Perfil: **dinámico (largo)**, ver `ajustes.md`. Plan en `plan.py` → `plan.json`: 73 tomas 3D + 63 tarjetas 2D, 6108 fotogramas a 24 fps (4:14 + cierre).
Las reglas de Gabi del 09/12 están en `REGLAS_LARGOS_3D.md`: siempre algo en pantalla, gráficos desde el segundo 0, la cámara orbita, captions solo en lo clave, sin negros.

Herramientas:
- `tools/lf01-check.mjs` (con `LF=LF02_loteria`): primer y último fotograma de cada toma, en `out/lf02check`.
- `tools/lf02-cards.mjs`: cada tarjeta 2D a 3 tiempos sobre la foto de su toma, en `out/lf02cards`.

## Checklist
- [x] Mínimo 6 fotogramas por escena:
  - `img/tomas_a_000.jpg`, `tomas_a_025.jpg` y `tomas_a_050.jpg`: primer fotograma de las 73 tomas, numeradas.
  - `img/tomas_b_*.jpg`: último fotograma de cada toma.
  - `img/graficos_00.jpg`, `graficos_25.jpg` y `graficos_50.jpg`: las 63 tarjetas a mitad de su tiempo.
  - `img/graficos_inicio.jpg`: las 10 primeras tarjetas en su fotograma 6.
- [x] Nadie flota ni tiene los pies hundidos. Mickey está en la acera o en el estribo del camión (tomas 000–003, 011, 014) y en el suelo de la carbonería (025–027, 066–072). Los amigos de la fiesta están en el césped o la grava (016–018, 048, 049). El economista está detrás de la mesa (004–009, 028–047).
- [x] Nada atraviesa nada: el economista está detrás de la mesa (z −1,9). El boleto gigante de la mesa está a la derecha del economista y no lo tapa (toma 006). Los sacos y el carbón están apoyados en el suelo.
- [x] Nada sale del encuadre sin querer. En la toma 010 (Mickey entra caminando) y en la 025 (Mickey entra con el saco), Mickey entra desde el borde a propósito, y en el fotograma final ya está dentro (`tomas_b_000.jpg` y `tomas_b_025.jpg`).
- [x] Cada toma tiene su movimiento de cámara, definido en `plan.py`: push, pull, orbit, truck, crane o pan, todos con curva (io por defecto; crane y pan con out). No hay ninguna toma estática. Los encuadres rotan entre el preset, "mick", "econ", "table", "lorry", "low" y "crowd".
- [x] El inicio frena el scroll:
  - Fotograma 0: Mickey entero con el chaleco naranja en el centro, delante del camión, mientras la cámara orbita.
  - Desde el fotograma 0, el boleto ganador va en el tercio izquierdo y no le tapa la cara.
  - Las bolas se encienden y £9.700.000 cae en oro (`graficos_inicio.jpg`).
  - A los 2 s: caption «*9,7 millones* a los 19 años».
  - A los 4,3 s: cheque con flashes.
  - A los 7,8 s: contador que baja a cero.
- [x] Ninguna escena quieta más de 3 s. Ninguna toma pasa de 6,5 s (lo comprueba un assert de `plan.py`). Toda toma se mueve y cada línea de voz tiene una tarjeta o un cambio de toma.
- [x] Texto legible y en zona segura. Las captions van abajo (padding 120 px) en blanco con la palabra clave en oro y más grande. Se arregló un fallo: la palabra clave escalada se comía los espacios («DE MILLONARIO ACERO»). Ahora el tamaño va en el layout (`graficos_00.jpg`, tarjetas 1, 4 y 15). El oro va solo en el dinero y en las palabras clave de las captions.
- [x] Revisor independiente: APROBADO el 10/12/2026, solo con notas menores. Se corrigieron: los textos grandes tapaban caras (ahora van en el tercio superior, ver `img/tomas_070_y_big.jpg`) y faltaban las tomas 70-72 en la hoja (están en la misma imagen). Quedan como aceptadas: el cheque y el sello FALSO del gancho tapan una cara a propósito (flash).

## Arreglos hechos en esta fase
- Estudio vacío y economista chico: se puso el premio en la mesa (billetes, boletos, hucha, cartel LOTERÍA) y se acercó la cámara del preset (`lf01.ts`, `sets.ts`).
- Boleto del gancho tapando la cara de Mickey: ahora va en el tercio izquierdo.
- Espacios de las captions.
