# Mi Festiva

[Garaje y simulador](https://supervisordocentelalimpia.github.io/Mifordfestiva/) · Ford Festiva automático de 1993.

El sitio público de GitHub Pages sirve **solo** `docs/`. Lo que se guarda allí en modo demo se queda en el navegador. No subas datos reales en esa vista.

## Bitácora privada

`private-app/` contiene la versión de Google Apps Script. Se ejecuta y se comparte **solo con el propietario**; verifica la identidad de Google también en el servidor y no ofrece una API pública. Nunca incluyas correo, IDs de archivos, fotos o claves en GitHub. La hoja y la carpeta de fotos permanecen restringidas en Drive.

- Instalar `Code.gs`, `Index.html` (archivo HTML llamado Index) y el manifiesto en Apps Script.
- Para QA ejecutar `prepararPrueba` una sola vez. Crea una hoja con un registro ficticio y una carpeta privada, separadas de las reales.
- Publicar como aplicación web con **Execute as: Me / Who has access: Only myself**.
- Antes de apuntar a la hoja y a Fotos reales, comprobar inicio de sesión, carga, guardado, recarga, fotos y ausencia de acceso fuera de la cuenta propietaria en móvil y escritorio. Si hay varias cuentas de Google, probar en una ventana aislada con solo la cuenta propietaria, según la guía de Apps Script. No abrir permisos para resolver un 404.
- `Code.gs` de la raíz es el prototipo anterior y **no está desplegado**. No uses su API para el historial real.

## Pruebas de código

`node test-frontend.cjs` · Garaje, pintura, simulador y conexión simulada.  
`node test.cjs` · Modelo de datos y validaciones del prototipo con datos ficticios.
