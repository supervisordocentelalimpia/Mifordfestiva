# Mi Festiva
Bitácora del Ford Festiva 1993 automático y simulador arcade ligero. Maracaibo, Venezuela.

## Una sola arquitectura
GitHub privado guarda el código. Google Apps Script sirve la web y conecta la hoja privada ya existente con Drive. No se necesita GitHub Pages ni otra base. El archivo Index.html abre por separado como demo local con datos de prueba; para el historial real se necesita la aplicación desplegada.

- **Administración:** alta, edición y archivo de registros, fotos y control de enlaces. No compartir la clave de administración.
- **Consulta:** enlace revocable con vencimiento; solo muestra registros y fotos seleccionados explícitamente. La persona que recibe o consigue el enlace puede ver ese contenido hasta que expire o sea revocado. No se requiere correo si la política de Google Workspace permite acceso anónimo.
- **Aportes:** enlace revocable para notas que quedan por revisar. Un aporte nunca se publica solo. No guardar información personal, matrícula, facturas ni ubicación como contenido compartible.
- **Simulador:** recreación estilizada para móvil y teclado, no un gemelo digital ni un diagnóstico del vehículo real.

## Activación controlada
1. En Apps Script crea un único proyecto (por ejemplo, abre la hoja existente y usa **Extensiones → Apps Script**). Copia `Code.gs` y crea el archivo HTML `Index` usando `Index.html`. Si se habilita ver el manifiesto en Configuración, copia también `appsscript.json`.
2. En Configuración del proyecto, añade las propiedades `FESTIVA_SHEET_ID` con el ID de la hoja existente, `FESTIVA_PHOTO_FOLDER` con el ID de una carpeta privada sin invitados y `FESTIVA_ADMIN_KEY` con 32 bytes aleatorios codificados en 64 caracteres hexadecimales (p. ej., `openssl rand -hex 32`); guarda esta última en un gestor de contraseñas, no en GitHub ni en la hoja. No uses credenciales de tu cuenta Google como clave de la app.
3. Ejecuta `setupFestiva_` desde el editor y autoriza el acceso de Apps Script. Conserva las columnas existentes; agrega solo las columnas que usa la app y las pestañas internas Fotos web/Accesos.
4. Antes del lanzamiento usa una copia privada de prueba con datos ficticios. Haz pruebas de consulta, aporte, revocación, recuperación de estado y fotos en escritorio y móvil. Confirma que un enlace revocado o sin permiso no devuelve registros, fotos ni costos. No uses los IDs de producción en pruebas.
5. Para acceso familiar sin correo, despliega como **Aplicación web → Ejecutar como yo → Cualquier persona**, si el dominio lo permite. Todo visitante sin enlace autorizado verá únicamente la demo. No uses el enlace `/dev` para compartir. Prueba el enlace `/exec` en ventana privada y en el Android del destinatario antes de compartir datos. Si el dominio no permite acceso anónimo, no cambies la visibilidad de Drive ni del repo para compensarlo.
6. Para actualizar código, edita la implementación existente y selecciona **Nueva versión** para conservar el enlace. No crees otra base. Revocar en la aplicación corta accesos futuros, no borra copias descargadas previamente.

La web no comparte archivos de Drive directamente. Las fotos se entregan según el permiso de cada enlace. El historial vivo es la hoja del paso 1; las pestañas Repuestos y Pendientes originales quedan como archivo manual y no se editan desde la web.
