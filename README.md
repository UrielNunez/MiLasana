# Mi lasaña 🌿

Sitio: https://UrielNunez.github.io/MiLasana/

Diseño oscuro con animaciones de interacción y adaptación a movimiento reducido.

Una lista de compras en español, diseñada para el teléfono. Sitio estático sin compilación ni dependencias de ejecución.

- 26 ingredientes consolidados de las notas originales, organizados por preparación.
- Selector independiente en cada ingrediente: «Me falta», «En mi alacena» o «Comprado». Alacena no suma al gasto ni a pendientes; solo «Comprado» suma al gasto. Puedes cambiar entre los tres estados directamente.
- Precio total por ingrediente, cantidad editable, ingredientes personalizados y notas.
- Búsqueda sin distinción de acentos y filtros por estado o preparación.
- Listas independientes por año, historial y estimaciones de lo que falta.
- Guardado local y exportación/importación de todos los años en JSON.

## Datos y precios

La lista actual empieza sin precios ni compras. Los importes no son cotizaciones actuales: los introduces tú. Se usa MXN.

2020 incluye **solo la primera lista explícita de precios** de las notas, como referencia, sin compras confirmadas. Los bloques posteriores no tienen año identificable y no se les inventó una fecha. Las cantidades de la receta se consolidaron de las distintas versiones y pueden editarse. Los precios de referencia de 2020 no corresponden necesariamente a esas cantidades consolidadas; deben revisarse antes de presupuestar (por ejemplo, la salsa pasó de uno a dos frascos).

«Gastado» suma los precios totales de los ingredientes en estado «Comprado». «Por comprar» suma únicamente los pendientes con precio; si faltan precios, indica que es parcial. Los ingredientes opcionales también se incluyen en la lista y los totales. Cada año representa una preparación/lista; no un registro de varias compras del mismo producto.

Los datos se guardan en localStorage en cada navegador y origen. **No hay sincronización automática ni cuentas.** Para moverlos al teléfono usa «Mis datos → Descargar respaldo» e importa ese archivo desde el teléfono. Eliminar los datos del navegador elimina sus listas; conserva un respaldo.

## Ejecutar localmente

Abre `index.html` o sirve la carpeta:

```sh
python3 -m http.server 8080
```

Visita http://localhost:8080. Las fuentes de Google Fonts y la foto de Unsplash requieren conexión. Los ingredientes usan ilustraciones emoji y la lista funciona con las fuentes de respaldo si no hay conexión a esos servicios. La página no incluye modo sin conexión para abrirla por primera vez.

## GitHub Pages

1. Sube estos archivos a la raíz de un repositorio público llamado `MiLasana`, en `main`.
2. En **Settings → Pages → Build and deployment → Source**, elige **GitHub Actions**.
3. Ejecuta el flujo **Publicar Mi lasaña**, o sube un cambio a `main`.
4. La URL será `https://UrielNunez.github.io/MiLasana/`.

También puedes seleccionar **Deploy from a branch → main → /(root)** para servir directamente los archivos estáticos. El flujo está preparado para la opción GitHub Actions.

## Créditos

Fotografía de lasaña servida por [Unsplash](https://unsplash.com/photos/1574894709920-11b28e7367e3). Tipografías Lora y DM Sans, de Google Fonts. Icono SVG original del proyecto.
