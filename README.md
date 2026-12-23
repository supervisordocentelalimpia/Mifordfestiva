# Mi Festiva

Garaje e historial de un Ford Festiva automático de 1993. El sitio estático vive en GitHub Pages, en `main:/docs`. La hoja y los adjuntos reales están en Google Sheets y Drive, con acceso privado. No se versionan datos reales, fotos, VIN, placa, claves ni enlaces a archivos privados.

## Sitio y datos

- **Inicio y ficha:** la portada prioriza odómetro, historial y pendientes. Se puede anotar y corregir la lectura, abrir, editar, cerrar y reabrir pendientes, y elegir una foto privada del vehículo que se redimensiona en el navegador; no se sube y no se incluye en el respaldo JSON. No se inventa kilometraje ni trabajos.
- **Historial:** Google Forms guarda en la hoja privada y envía sus adjuntos a Drive. El formulario requiere los permisos de Google configurados por el propietario. La vista pública muestra la compra confirmada, no los registros privados. Para abrirlos sin exportar, usa el acceso a la hoja en Historial. Para filtrar una copia local dentro de la web, descarga de Sheets la pestaña Historial, Pendientes o Respuestas de formulario 1 como CSV y selecciónala en la página. No se cargan a un servidor ni quedan guardados entre sesiones. Los correos del formulario no se muestran. No hay sincronización directa entre GitHub Pages y Sheets.
- **Garaje:** cámara libre con zoom, comparte con las guías de revisión un modelo original de cinco puertas, reconstruido a partir de referencias, no un escaneo y permite abrir un GLB local con recursos incorporados. Las fotos privadas se abren desde el dispositivo.
- **Conducir:** circuito 3D arcade con dirección continua, freno, reversa, vistas de cámara, volante táctil o flechas, pedales y controles de teclado, con ajustes en pantalla, dirección sensible a la velocidad, pista seca o mojada y tiempos separados. No representa prestaciones ni caminos reales.

## Dependencias y pruebas

- Three.js [MIT](https://github.com/mrdoob/three.js/blob/r170/LICENSE), versión fijada a r170, incluye `TrackballControls`, `GLTFLoader` y `RoundedBoxGeometry`. La copia MIT se sirve desde el mismo GitHub Pages, sin depender de una CDN externa. El modelo se carga a pedido en las guías, Garaje y Conducir; las páginas de datos no dependen del 3D. No se usan contenidos de Asphalt, Need for Speed o GTA.
- Para probar localmente: `python -m http.server 4173 --directory docs`, luego abrir `http://localhost:4173`.
- `node test-frontend.cjs`: formatos de CSV, entradas de muestra, enlaces y controles de privacidad. `node --check docs/drive.mjs`: sintaxis del módulo 3D. Prueba las rutas en navegadores de escritorio y móvil con información ficticia.
- Los archivos Apps Script en la raíz y en `private-app/` son prototipos **no activos** en la web pública. No se reemplaza el formulario por un servicio anónimo que ejecute con permisos del propietario. Cualquier integración directa debe verificarse con una hoja ficticia y una sesión autenticada antes de apuntar a la base real.

## Referencias y límites de esta versión

- [Folleto Ford Festiva 1993](https://xr793.com/wp-content/uploads/2019/03/1993-Ford-Festiva.pdf): referencia de época para la cabina y los tipos de componentes. No identifica el motor, caja, frenos ni intervalos exactos de un vehículo en otro mercado.
- [MASHINA](https://github.com/kosavan/mashina) y [LubeLogger](https://lubelogger.com/): referencias para historial, respaldos e inspecciones. No se copiaron sus bases ni servicios. El historial local y el checklist guardan localmente; exportan y restauran respaldos JSON, pero no sincronizan con Sheets. La hoja y el registro en Google siguen separados y privados. Los respaldos de la web incluyen trabajos, estado de la revisión, odómetro manual y pendientes locales. Los datos de revisiones anteriores no se sobrescriben al abrir la versión nueva.
- [drive-game](https://github.com/esc5221/drive-game) y [SpeedRacer](https://github.com/rahil-algobear/SpeedRacer): referencias técnicas. No se reutilizaron sus coches, texturas ni escenarios. En cualquier reutilización futura, revisar el permiso de los recursos por separado.
- La cabina es una reconstrucción de época y no pretende representar el estado exacto de la unidad. El manejo es arcade y no pretende representar la mecánica o rendimiento del vehículo de Ernesto.

- El título del circuito usa una adaptación local del efecto holográfico: líneas, color cian y revelado con modo de movimiento reducido. No cargan React ni otro contexto 3D.
- [CarCareKiosk](https://www.carcarekiosk.com/videos/Ford) no tiene el Festiva 1993. Sus guías de mantenimiento general se enlazan solo donde ayudan a observar una pieza; los videos de Fiesta u otros modelos no se usan como tutoriales del Festiva. Se añadieron controles de vuelta exterior y de equipo a partir de una lista anterior del propietario sin publicar sus datos ni copiar sus resultados.
