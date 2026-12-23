# Mi Festiva

Bitácora de un Ford Festiva automático de 1993. El sitio estático vive en GitHub Pages, en `main:/docs`. La hoja y los adjuntos reales están en Google Sheets y Drive, con acceso privado. No se versionan datos reales, fotos, VIN, placa, claves ni enlaces a archivos privados.

## Sitio y datos

- **Inicio y ficha:** los datos básicos del carro y las últimas lecturas que el usuario haya abierto en la pestaña. No se inventa kilometraje o trabajo.
- **Historial:** Google Forms guarda en la hoja privada y envía sus adjuntos a Drive. El formulario requiere los permisos de Google configurados por el propietario. Para ver registros dentro de la web, descarga de Sheets la pestaña Historial, Pendientes o Respuestas de formulario 1 como CSV y selecciónala en la página. No se cargan a un servidor ni quedan guardados entre sesiones. Los correos del formulario no se muestran. No hay sincronización directa entre GitHub Pages y Sheets.
- **Garaje:** cámara libre con zoom, muestra un prototipo ilustrativo y permite abrir un GLB local con recursos incorporados. Las fotos privadas se abren desde el dispositivo.
- **Conducir:** circuito 3D arcade con dirección continua, freno, reversa, tres vistas y controles táctiles o teclado. No representa prestaciones ni caminos reales.

## Dependencias y pruebas

- Three.js [MIT](https://github.com/mrdoob/three.js/blob/r170/LICENSE), versión fijada a r170, incluye `TrackballControls`, `GLTFLoader` y `RoundedBoxGeometry`. Se carga solo al abrir Garaje o Conducir. No se usan contenidos de Asphalt, Need for Speed o GTA.
- Para probar localmente: `python -m http.server 4173 --directory docs`, luego abrir `http://localhost:4173`.
- `node test-frontend.cjs`: formatos de CSV, entradas de muestra, enlaces y controles de privacidad. `node --check docs/drive.mjs`: sintaxis del módulo 3D. Prueba las rutas en navegadores de escritorio y móvil con información ficticia.
- Los archivos Apps Script en la raíz y en `private-app/` son prototipos **no activos** en la web pública. No se reemplaza el formulario por un servicio anónimo que ejecute con permisos del propietario. Cualquier integración directa debe verificarse con una hoja ficticia y una sesión autenticada antes de apuntar a la base real.
