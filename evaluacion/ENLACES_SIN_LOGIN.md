# Evaluadores mediante enlaces individuales · implementación aislada

**Estado:** implementación desarrollada en la rama `feature/evaluadores-enlaces-iniciales-20261130`. No fusionada, no activa para personas reales y sin acceso a los datos de la aplicación musical. El proyecto Pages actualmente tiene como rama de producción `feature/portal-evaluadores-full-inicial-20261127`; cambiarla solo tras validación y autorización.

## Modelo aprobado
- Administrador general inicia sesión con Google Firebase. El servidor valida criptográficamente el ID token de Firebase y exige la cuenta administrativa.
- El administrador crea una **invitación individual** con alias, versiones Full y/o Inicial, y vigencia de 1 a 90 días. El servidor genera un token aleatorio de 256 bits.
- La URL lleva el token **solamente en el fragmento** `#invite=...` (no en ruta ni query). El navegador lo guarda en `sessionStorage` y retira el fragmento de la barra; el API recibe el token en `Authorization: Bearer ...`.
- En D1 se conserva solo el hash SHA-256 del token. **No es recuperable**: si se pierde el enlace debe crearse otro. Revocación inmediata del enlace.
- Al entrar, el invitado escribe **2–5 letras como iniciales** (por ejemplo, ODR). Se registran en su invitación la primera vez; no se pueden sustituir sin emitir una nueva invitación. Las iniciales identifican el autor declarado de cada calificación o comentario, pero **no verifican legalmente su identidad**. Cualquiera que tenga el enlace podría ingresar primero o usarlo en otro dispositivo: no debe divulgarse.
- Cada pendiente admite resultado, calificación opcional de **1 a 5** y observación de hasta 1000 caracteres, con botón de guardado explícito. Los cambios se guardan en D1 y también en una tabla de auditoría con fecha e iniciales.
- Las fechas de incorporación a pruebas y publicación pública se asocian al ítem. No se infieren de la fecha del commit. La fecha pública solo puede añadirse después de una fecha válida de pruebas. El administrador registra, los invitados solo consultan.
- Los comentarios, iniciales y calificaciones están aislados de `users/*`, `kernnelSaves`, `studyNotes` y `syncItems`. **No se modifica el esquema de Firestore**. El antiguo portal con roles Google se conserva temporalmente para compatibilidad.

## Archivos nuevos
- `evaluacion/invitado.html`, `evaluacion/invitado.js`, `evaluacion/invitado.css`: interfaz sin autenticación de evaluador.
- `evaluacion/admin-enlaces.html`, `evaluacion/admin-enlaces.js`: administración Google.
- `functions/api/evaluacion/[action].js`, `functions/_lib/qa*.mjs`: API Cloudflare Pages Functions con token validado y JWT administrador verificado en servidor.
- `evaluacion/d1/0001_invitaciones.sql`: esquema SQL D1 de solo evaluaciones.
- `tests/evaluadores-enlaces.test.cjs`: pruebas automatizadas.

## Configuración pendiente en Cloudflare (NO realizada)
1. En **Workers & Pages → metriqa-evaluadores-test**, verificar configuración y despliegue de la rama actual. Por ahora no cambiar `kernnel.app` ni la rama principal del repositorio.
2. En Cloudflare **D1**, crear base de datos separada `metriqa-qa-test`. **No usar bases D1 de otros proyectos**.
3. En la consola de esa base D1, ejecutar el contenido de `evaluacion/d1/0001_invitaciones.sql`. Comprobar que existen las cuatro tablas `qa_invites`, `qa_reviews`, `qa_review_events`, `qa_changes`.
4. En el proyecto Pages `metriqa-evaluadores-test`, ir a **Settings → Bindings**, crear vinculación D1 llamada **exactamente `QA_DB`** a `metriqa-qa-test`. Verificar el binding también en el entorno de vista previa si corresponde. Desplegar de nuevo para activar bindings.
5. En **Firebase → Authentication → Authorized domains**, agregar el hostname exacto donde se use **el panel de administrador** (p. ej., `metriqa-evaluadores-test.pages.dev` o hostname de preview). No hace falta autorizar un dominio Firebase para el invitado.
6. Cambiar la rama de despliegue del proyecto de pruebas o aprobar un despliegue de preview **solo tras** configurar el binding y realizar pruebas. **No fusionar a `main`**, no modificar `kernnel.app`.
7. Probar invitación generada por administrador, iniciales, ambas versiones, guardado con nota/comentario, lectura solo con invitación, token inválido, caducado, otra inicial, revocación, auditoría y publicación posterior a pruebas. Probar Safari/iPad.
8. **Importante Cloudflare Access:** una política que obligue a iniciar sesión para TODO el hostname impediría entrar por un enlace sin cuenta. El enlace funciona como llave para API; `admin-enlaces.html` sigue protegido a nivel servidor por Firebase. Si se usa Cloudflare Access adicional, debe diseñarse una excepción controlada para el recorrido del invitado y mantener el área de administración restringida. No considerar que `pages.dev` queda privado solo por habilitar Access en previews.

## Seguridad pendiente de aceptación
- Probar ejecutando Cloudflare Pages Functions y D1 reales en un ambiente de prueba, no solo CI JS.
- Establecer controles de abuso/rate limiting en Cloudflare, políticas de retención y eliminación de datos de evaluadores, y aviso breve de privacidad para personas invitadas. Cada enlace es una credencial portadora; pérdida o difusión requiere revocación.
- Corregir y confirmar cualquier diferencia entre reglas activas y fuente histórica de Firebase, independientemente del modelo nuevo.
- Migración de evaluaciones antiguas desde Firestore a D1 **no automática**. El nuevo sistema comienza sin informes previos; las respuestas existentes en Firestore quedan intactas.

## Resultado esperado
El administrador genera un enlace, el invitado abre `/evaluacion/invitado.html#invite=...`, ingresa iniciales, elige Full o Inicial según su permiso, escribe calificación y comentarios de cada pendiente y guarda. Administración consulta quién (alias + iniciales declaradas) evaluó cada cambio y cuándo, y puede revocar el vínculo.
