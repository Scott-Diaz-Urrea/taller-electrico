# Cómo dejar otro auto como el Grand i10

El Grand i10 es el modelo a seguir. En cada paso se mide el avance con:

    node conocimiento/medir-auto.mjs <slug> --detalle

Muestra el porcentaje de cada punto y nombra lo que falta. Hay que correrlo por motor y por grupo de años: una lámina de un año no vale para otro.

## 1. Fuentes

- Esquemas eléctricos de ese modelo, motor y años. Sin ellos no se empieza: un color o un pin supuesto hace cortar el cable equivocado.
- Los manuales no se publican ni entran al repositorio. Van en `manuales/`, que git ignora.
- Vista de enchufes (la cara, con el lugar de cada pin) y vista de arneses (dónde va cada enchufe en el auto).

## 2. Circuitos

- Un archivo en `conocimiento/autos/` por auto, y su entrada en `AUTOS` (`conocimiento/autos.js`).
- Cada cable lleva color y pin en las dos puntas. Lo que no sale en la lámina se deja sin dato, no se inventa.
- Cada circuito lleva tres pruebas o más. Cada prueba dice qué se mide, dónde, en qué condición y qué hacer con el resultado. El último dato, `ver`, es el pin exacto: con él se mueven el dibujo y el auto en 3D.
- Si una prueba nombra un pin que no está en el dibujo, se agrega el cable.
- Cada código del escáner lleva a su circuito y a su pieza.
- El armador es `hacerCircuito` (`grand-i10.js`): se le pasan las masas del auto y `lugares`. `accent-rb.js` es el ejemplo a copiar.
- La tabla de fusibles del auto va en `TABLAS` (`herramientas/armar-datos.mjs`) y su asignación a mano en `circuitos-armados.js`.

## 3. Cara de los enchufes

- Un archivo como `grand-i10-enchufes.js`. Solo van los enchufes cuyo número de pin y color calzan con los circuitos.
- Donde no se conoce la forma, la lupa no aparece. El taller puede completarla con una foto desde "Fotos del auto".

## 4. Auto en 3D

- Un archivo como `grand-i10-3d.js`, con tres cosas: la posición de cada enchufe en metros, las piezas sin enchufe propio (`sin`) y las medidas del auto (`medidas`: largo, ancho, alto, distancia entre ejes y del eje delantero a la punta).
- Se registra en `MODELOS_3D` (`conocimiento/autos-3d.js`) y en CORE de `sw.js`. Los botones aparecen solos.
- El molde (`molde-3d.js`) estira la carrocería, el arnés y las vistas. Sirve para hatchback de cinco puertas y, con `cuerpo: 'sedan'`, para sedanes chicos. Un SUV o una camioneta necesita primero su propia carrocería en `js/auto3d.js`.
- Sin código de enchufe en las láminas, el sitio sale del nombre de la pieza: `sin: [[expresión, sitio, circuito]]`; el tercer valor solo hace falta si el mismo nombre está en varios sitios.
- Dos carrocerías del mismo auto: `cuerpos` (ver `sail-3d.js`). El botón para elegir aparece solo.
- Frente y cola propios: un archivo como `js/auto3d-sail.js` y `rostro` en el modelo, con su renglón en `PROPIOS` (`js/auto3d.js`). `js/auto3d-accent.js` es el otro ejemplo. Cada luz necesita su sección (`zona`), o no se ve encendida.
- Interior propio: un archivo como `js/auto3d-sail-cabina.js` o `js/auto3d-accent-cabina.js`. El manual del propietario suele traer el dibujo completo del tablero; de ahí salen las proporciones y el lugar de cada mando.
- Las cajas de fusibles van en un plano por auto, reunidos en `conocimiento/autos/cajas.js`.

## 5. Antes de publicar

- `node conocimiento/verificar.mjs` sin errores.
- En el navegador, a 390 y a 1280: todas las paradas, la práctica y el recorrido de cada circuito, y ninguna etiqueta encima de otra.
- Comparar con un auto real al menos los sistemas de más trabajo: carga, partida, luces y alzavidrios.
