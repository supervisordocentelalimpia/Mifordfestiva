# Mi Festiva

Bitácora de un Ford Festiva automático de 1993. El sitio estático vive en GitHub Pages, en `main:/docs`. La hoja y los adjuntos reales están en Google Sheets y Drive, con acceso privado. No se versionan datos reales, fotos, VIN, placa, claves ni enlaces a archivos privados.

## Sitio y datos

- **Inicio y ficha:** el modelo 3D original se puede girar desde la portada. La ficha muestra los datos confirmados del vehículo. No se inventa kilometraje o trabajo.
- **Historial:** Google Forms guarda en la hoja privada y envía sus adjuntos a Drive. El formulario requiere los permisos de Google configurados por el propietario. La vista pública muestra la compra confirmada, no los registros privados. Para abrirlos sin exportar, usa el acceso a la hoja en Historial. Para filtrar una copia local dentro de la web, descarga de Sheets la pestaña Historial, Pendientes o Respuestas de formulario 1 como CSV y selecciónala en la página. No se cargan a un servidor ni quedan guardados entre sesiones. Los correos del formulario no se muestran. No hay sincronización directa entre GitHub Pages y Sheets.
- **Garaje:** cámara libre con zoom, comparte con la portada un modelo original de cinco puertas, reconstruido a partir de referencias, no un escaneo y permite abrir un GLB local con recursos incorporados. Las fotos privadas se abren desde el dispositivo.
- **Conducir:** circuito 3D arcade con dirección continua, freno, reversa, vistas de cámara, volante táctil o flechas, pedales y controles de teclado, con ajustes en pantalla. No representa prestaciones ni caminos reales.

## Dependencias y pruebas

- Three.js [MIT](https://github.com/mrdoob/three.js/blob/r170/LICENSE), versión fijada a r170, incluye `TrackballControls`, `GLTFLoader` y `RoundedBoxGeometry`. La copia MIT se sirve desde el mismo GitHub Pages, sin depender de una CDN externa. El modelo se carga en portada, Garaje y Conducir; las páginas de datos no dependen del 3D. No se usan contenidos de Asphalt, Need for Speed o GTA.
- Para probar localmente: `python -m http.server 4173 --directory docs`, luego abrir `http://localhost:4173`.
- `node test-frontend.cjs`: formatos de CSV, entradas de muestra, enlaces y controles de privacidad. `node --check docs/drive.mjs`: sintaxis del módulo 3D. Prueba las rutas en navegadores de escritorio y móvil con información ficticia.
- Los archivos Apps Script en la raíz y en `private-app/` son prototipos **no activos** en la web pública. No se reemplaza el formulario por un servicio anónimo que ejecute con permisos del propietario. Cualquier integración directa debe verificarse con una hoja ficticia y una sesión autenticada antes de apuntar a la base real.
