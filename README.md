# Mi Festiva

Bitácora privada de un Ford Festiva automático de 1993. La aplicación incluye historial, pendientes, fotos, un garaje 3D estilizado y un circuito arcade para teclado o pantalla táctil.

## Qué va en cada servicio

- **GitHub Pages:** aloja solo `docs/` (HTML, JavaScript y arte original). No subas fotos reales, facturas, placas, claves ni IDs privados. `docs/config.js` debe contener únicamente la dirección pública `/exec` del Apps Script, o una cadena vacía para modo local de prueba.
- **Google Sheets:** conserva el historial en la hoja privada existente. La app utiliza Historial, Fotos web y Accesos. Las pestañas Pendientes y Repuestos históricas conservan su uso manual.
- **Google Apps Script:** revisa el permiso de cada solicitud y lee o escribe en la hoja en nombre del propietario. No aloja la interfaz.
- **Google Drive:** conserva fotos comprimidas sin abrir acceso directo a los archivos. El usuario marca expresamente qué copias seguras se comparten.

## Activación y prueba

1. En Settings → Pages del repositorio, elige **Deploy from a branch → main → /docs**. Comprueba si el plan de GitHub lo permite con el repositorio privado. Si no lo permite, no cambies su visibilidad: pide autorización para un repositorio que contenga solo los archivos estáticos de `docs/`.
2. Para probar, usa una hoja y carpeta **privadas, ficticias y separadas**. Desde esa hoja, abre Extensiones → Apps Script. Copia `Code.gs`, y en Configuración habilita y copia `appsscript.json`. El archivo HTML no se copia a Google.
3. Agrega las propiedades del script `FESTIVA_SHEET_ID` y `FESTIVA_PHOTO_FOLDER` con los identificadores de prueba, `FESTIVA_SITE_URL` con la URL verificada de GitHub Pages (incluida la barra final) y `FESTIVA_ADMIN_KEY` con una clave aleatoria de 32 bytes en hexadecimal, guardada solo en un gestor de contraseñas y las propiedades del script. Nunca uses tu contraseña de Google.
4. Ejecuta `setupFestiva_` desde el editor, concede permisos y despliega como aplicación web: **Ejecutar como yo** y **Cualquier persona**, solo si el dominio lo permite. Que la URL sea accesible no concede acceso a la hoja: el servicio verifica la clave para cada operación. No publiques la hoja para resolver problemas de acceso.
5. Confirma que `/exec` devuelve el indicador de servicio. Prueba desde GitHub Pages la ida y vuelta con solicitudes de texto JSON y las redirecciones de Content Service. Confirma el acceso de administrador, consulta revocable, aporte pendiente, fotos, cierre de sesión, pérdida de conexión sin dar un falso éxito, y revocación, en un escritorio y en un móvil. Si el navegador bloquea el acceso web entre ambos servicios, no actives la hoja real. No cambies a JSONP ni a solicitudes sin respuesta verificable.
6. Con la prueba aprobada, configura el servicio de producción con la hoja existente y una carpeta privada de fotos. Usa una clave distinta a la de prueba. Publica la URL `/exec` en `docs/config.js`. Si actualizas el script, usa una versión nueva de la misma implementación para conservar su URL. Abre sin sesión y verifica que no se muestren registros reales sin acceso.

**Tu papá:** enlace de solo consulta, sin correo si el dominio lo permite. **Taller:** enlace de consulta y aporte sujeto a revisión. Ambos enlaces caducan y se pueden revocar. Un enlace reenviado permite consultar los elementos compartidos mientras siga activo; revocarlo no borra copias descargadas. Comparte solo apuntes y fotos que hayas revisado.

## Uso del historial

Registra sistema, síntoma o trabajo, fecha (exacta o aproximada), lectura del odómetro y su unidad, diagnóstico confirmado, costo y resultado posterior. No inventes una lectura ni una fecha exacta. Marca qué debe verificarse y archiva errores sin borrarlos en seco.

`node test.cjs` ejecuta las pruebas de servidor con datos ficticios. Para abrir la demo local: `python -m http.server 4173 --directory docs`. El circuito no representa las prestaciones del carro real.
