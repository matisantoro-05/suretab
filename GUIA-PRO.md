# SureTab Pro: cómo funciona y cómo publicarlo (versión 0.2.0, con Gumroad)

## Cómo funciona
- **Compra:** el botón "Comprar Pro" abre la página del producto en Gumroad. Gumroad cobra, maneja los impuestos (es el *merchant of record*) y le manda al comprador una clave de licencia.
- **Activar Pro:** el usuario pega la clave → SureTab pide permiso para conectarse con `api.gumroad.com` → comprueba la clave contra **tu producto** (`GUMROAD_PRODUCT_ID`) y cuenta una activación. Máximo **3 activaciones** por clave (`MAX_ACTIVATIONS` en `lib/config.js`).
- **Revisión diaria:** una vez por día (y al abrir ⭐ Pro, si pasó más de una hora) SureTab revisa la clave **sin contar una activación**. Si la compra fue **reembolsada, tuvo un contracargo o una disputa**, o si desactivaste la clave en Gumroad, Pro se apaga **solo**. Si no hay internet, nunca se le saca Pro a nadie.
- **Gumroad no puede "devolver" una activación:** "Desactivar Pro en esta computadora" solo lo quita de esa compu. Si alguien se queda sin activaciones (por ejemplo, cambió de computadora), te escribe y le reiniciás el contador (ver abajo).
- **Backup en Drive:** carpeta **SureTab** en el Drive del usuario, permiso `drive.file` (solo ve sus propios archivos), copias diarias durante 30 días, "Recuperar desde Drive" en otra computadora.

## Reembolsos y soporte
- **Reembolso:** en Gumroad → **Sales** → la venta → **Refund**. La clave deja de servir sola al día siguiente.
- **Desactivar una clave** (abuso, clave compartida): en la venta, opción para deshabilitar la licencia.
- **Reiniciar las activaciones** de un cliente: no conozco un botón para eso en el panel de Gumroad. Se puede hacer con su API (generar una clave nueva para esa venta, "rotate") usando un token de acceso; cuando pase, lo hacemos juntos.

## Antes de publicar la 0.2.0
- [ ] `lib/config.js`: `GUMROAD_PRODUCT_ID` y `CHECKOUT_URL` cargados.
- [ ] `docs/index.html`: el botón "Get SureTab Pro" apunta al link del producto.
- [ ] Compra de prueba (ver abajo).
- [ ] Subir el repo a GitHub (web + PRIVACY.md actualizados).
- [ ] Chrome Web Store → **Prácticas de privacidad**: actualizar el texto del permiso de host (ver abajo).
- [ ] Subir `suretab-0.2.0-store.zip` → Enviar a revisión.

## Compra de prueba
Gumroad no tiene modo de prueba como Lemon Squeezy. Opciones:
1. Creá un **código de descuento del 100%** (Checkout → Discounts), comprá con él y vas a recibir una clave real sin pagar. Después borrá el código.
2. Pegá la clave en SureTab → ⭐ Pro → Activar → Permitir. Tiene que decir "✓ SureTab Pro está activo".
3. Probá una clave inventada → "Esa clave no es válida".

## Textos para Prácticas de privacidad (Chrome Web Store)
- **alarms:** `Schedules the automatic Google Drive backup a minute after the saved list changes, and a daily license check for SureTab Pro.`
- **identity** (opcional): `Lets SureTab Pro users sign in with Google to back up their saved tabs to their own Google Drive. Only requested when the user clicks "Connect Google Drive".`
- **Permisos de host (api.gumroad.com, www.googleapis.com, opcionales):** `api.gumroad.com is used to check the SureTab Pro license key. www.googleapis.com is used to save the user's backup file to their own Google Drive. Both are requested only when the user uses those Pro features.`
- **Uso de datos:** marcá **"Historial web"** (las URLs guardadas se suben al Google Drive *del propio usuario* cuando activa el backup); nunca llegan al desarrollador.
