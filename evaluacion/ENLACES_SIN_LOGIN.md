# Evaluación mediante un enlace compartido

Cambio solicitado el 1 de diciembre de 2026: un mismo enlace para un grupo de confianza, sin cuentas de evaluadores. Cada persona escribe iniciales y recibe un identificador interno independiente. Coincidir en las iniciales no combina ni sobrescribe respuestas. El administrador conserva su acceso Google verificado en servidor.

## Flujo

1. Administración abre `evaluacion/admin-enlaces.html`, inicia sesión con Google y genera un enlace de grupo con versiones autorizadas y vencimiento.
2. Comparte ese mismo enlace entre las personas invitadas. El secreto de 256 bits viaja en el fragmento `#invite=...`; se retira de la barra y se conserva en `sessionStorage`.
3. Cada evaluador ingresa 2 a 5 iniciales. El servidor genera una credencial independiente y guarda solo su hash en `qa_evaluator_sessions`.
4. Para cada punto guarda resultado, nota opcional 1–5 y comentario de hasta 1000 caracteres. Sus respuestas y auditoría usan su identificador, no las iniciales ni el identificador de grupo como llave.
5. Una recarga en la misma pestaña recupera su credencial y sus respuestas. «Nuevo evaluador» inicia una identidad diferente, incluso con iguales iniciales. Al cerrar la pestaña no se garantiza recuperar esa identidad; las respuestas ya guardadas permanecen en D1. No existe recuperación por iniciales solamente.
6. Administración compara evaluaciones independientes y puede desactivar el enlace de grupo: todas sus credenciales dejan de leer o guardar. Vencimiento y permisos se revalidan en cada operación y al guardar.

El enlace funciona como llave para el grupo, y las iniciales son una identidad declarada. Quien reciba el enlace podrá comenzar su propia evaluación. El formulario no da acceso a bibliotecas musicales ni a datos de otros evaluadores.

## Base y configuración

- Ejecutar `evaluacion/d1/0001_invitaciones.sql` y `0002_sesiones_compartidas.sql` en la base separada `metriqa-qa-test`.
- Las siete tablas QA son `qa_invites`, `qa_reviews`, `qa_review_events`, `qa_changes`, `qa_evaluator_sessions`, `qa_session_reviews` y `qa_session_review_events`. Las tres nuevas son aditivas; no borran respuestas del modelo anterior.
- El usuario mostró las siete tablas y la vinculación `QA_DB → metriqa-qa-test` en Cloudflare el 1 de diciembre. Comprobar el entorno de la vinculación y hacer un nuevo despliegue de preview para aplicarla.
- `wrangler.json` declara `QA_DB` explícitamente en `env.preview`, con el identificador mostrado por el usuario para `metriqa-qa-test`. A partir del despliegue que incluye ese archivo, la configuración de la vista previa se gestiona en el repositorio. Se conserva fecha de compatibilidad 2026-11-29 y salida raíz. La configuración base no vincula bases de producción. No promover ni copiar esta configuración al sitio público sin revisión.
- `GET /api/evaluacion/health` responde `{ok:true,model:"shared-link-v1"}` cuando están disponibles las tablas nuevas; no entrega datos de personas.
- Autorizar en Firebase el hostname exacto del panel de administración si se necesita iniciar sesión allí. Los evaluadores no usan Firebase Authentication.
- No imponer una pantalla de login Cloudflare Access al recorrido del invitado: ya exige el enlace y una credencial válida de evaluación. Mantener administración protegida por Firebase. Revisar cualquier política adicional antes de cambiarla.
- No modificar `main`, el dominio `kernnel.app` ni las reglas Firestore para habilitar este formulario.

## API

- `POST shared-start`: credencial del enlace en Authorization; iniciales en JSON; devuelve credencial y datos solo del evaluador creado o recuperado. Recuperar exige además su credencial anterior.
- `GET shared-session`: credencial del evaluador; devuelve solo sus respuestas.
- `PUT shared-review`: credencial del evaluador; guarda su respuesta y auditoría en una transacción con condición de enlace activo.
- Las rutas administrativas siguen verificando firma, proyecto, proveedor Google y cuenta administradora de Firebase. Nunca aceptan la credencial del enlace o del evaluador como administrador.
- Las rutas anteriores `invite` y `review` se conservan para compatibilidad con invitaciones anteriores; la interfaz compartida utiliza únicamente las rutas nuevas. Los informes incluyen ambas fuentes sin mezclarlas por iniciales.

## Validación

Pruebas locales con SQLite real, adaptador de D1 e interfaz ejecutada en DOM simulado: dos evaluadores con iguales iniciales, recarga, credencial incorrecta, cruce entre enlaces, catálogo y permisos, nota/comentario inválidos, vencimiento, revocación antes y durante el guardado, auditoría y administración con JWT firmado de prueba. No sustituyen la aceptación del runtime Cloudflare, Google real ni Safari/iPad.

Pendiente: comprobar health en el nuevo despliegue, generar enlace de grupo, probar con dos navegadores, ver resultados en administración y probar revocación. Registrar la fecha real de incorporación a pruebas por ítem antes de publicación pública; no inferirla del commit.

## Instrucciones por ítem de evaluación

Los 127 ítems del catálogo incluyen ruta o ubicación, preparación, pasos y resultado esperado. El mismo componente presenta las guías en el formulario compartido y en el portal anterior. La búsqueda incluye ubicaciones e instrucciones. Se conservan los IDs y las respuestas existentes.

La guía distingue prueba funcional, función parcial, pendiente de entregar, revisión técnica y controles del formulario. La aplicación Inicial y las funciones no integradas no se presentan como disponibles. Para probar funciones musicales se necesita una URL de aplicación y una cuenta de pruebas autorizada; el enlace del formulario no concede acceso a bibliotecas musicales. Las pruebas destructivas o de concurrencia requieren datos ficticios y un entorno preparado por administración.

Las rutas se contrastaron con los controles del código incluido en esta rama; el minieditor BAT 01–03 sigue fuera de este despliegue. Al incorporar una función debe actualizarse su guía y registrarse su fecha real de disponibilidad en pruebas.

## Validaciones administrativas: iniciales OSS

Las 32 validaciones clasificadas como revisión técnica o administrativa solo aparecen al ingresar las iniciales OSS. Se normalizan mayúsculas y separadores igual que en el ingreso: `oss` y `O.S.S.` corresponden a OSS. Otras iniciales ven 67 puntos Full y 32 Inicial; OSS ve 87 Full y 46 Inicial, incluidos los comunes. La búsqueda y el progreso usan únicamente los puntos visibles. Las respuestas anteriores se conservan en D1, aunque una respuesta administrativa quede oculta a su evaluador original.

La API aplica la selección con las iniciales almacenadas de la sesión: filtra respuestas y cambios, y rechaza guardar validaciones administrativas desde otra evaluación. No basta enviar OSS en el cuerpo de una respuesta. El portal anterior con Google, que no recoge iniciales, oculta estas validaciones en su checklist; la administración autenticada conserva los informes completos.

OSS es una identidad declarada para organizar la revisión, no una contraseña ni un rol. Escribir OSS no permite administrar invitaciones, consultar a otras personas, cambiar Firebase ni publicar. Las operaciones administrativas conservan su comprobación de Google en servidor.
