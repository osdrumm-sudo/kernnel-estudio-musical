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

## Mejoras móviles y de continuidad del 1 de diciembre

Autorizadas por el usuario: borradores automáticos en la misma pestaña, lectura y tacto cómodos por defecto, separación de caché, búsqueda y mensajes de guardado. Solo entorno de pruebas.

- Resultado, nota y comentario pendientes se conservan en `sessionStorage`, separados por identificador del evaluador, versión e ítem. Cambiar Full/Inicial y recargar conserva los borradores; el envío a D1 sigue siendo explícito con Guardar este punto. Nuevo evaluador pide confirmación y elimina los borradores de la persona anterior. Cerrar la pestaña no garantiza recuperación.
- Escribir durante una petición conserva la edición nueva aunque llegue la confirmación de una respuesta anterior. Los borradores no incrementan el progreso confirmado. Si el navegador rechaza almacenarlos, se avisa del límite de recuperación y se conservan en memoria mientras la página siga abierta.
- Las peticiones se cancelan en el cliente al superar 20 segundos y permiten reintentar. El mensaje dice que no se pudo confirmar el guardado: una pérdida de respuesta no demuestra que el servidor no recibiera el envío. Cada tarjeta anuncia su estado y error con una región accesible.
- La búsqueda abre los grupos con coincidencias, informa el número de resultados y los casos vacíos, y recupera el estado de los grupos al limpiar la consulta.
- `mobile-usability.css`, compartido con la aplicación y los portales, amplía campos a 16 px, controles frecuentes a 44–46 px y contraste de contornos en pantallas pequeñas o táctiles. La cuadrícula musical usa celdas de 44 × 44 px con desplazamiento localizado. Las figuras del pentagrama mantienen su posición y tamaño para evitar superposiciones; la lista de eventos ofrece la misma acción con controles ampliados.
- La caché versionada de la aplicación solo recupera su documento principal. No intercepta evaluaciones, administración ni API y no usa páginas de otras rutas como sustituto offline. La activación retira únicamente las cachés anteriores de la propia aplicación.

Validación: 138 pruebas automáticas aprobadas, incluidas regresiones de borradores, aislamiento, edición durante guardado, tiempo límite, almacenamiento rechazado, búsqueda y cinco casos de caché. En Chrome, con datos ficticios y API local simulada, se comprobó el formulario, la creación de canción, Estudio y la cuadrícula a 320, 375, 430, 768 y 1024 px CSS: sin desplazamiento horizontal de la página en esos recorridos. Campos a 16 px, botones del formulario de 46 px y reproducción y cuadrícula de 44 px. La cuadrícula conserva desplazamiento horizontal dentro de su panel.

Pendientes de aceptación: Safari/iPhone/iPad y Android físicos, teclado virtual, VoiceOver/TalkBack, interrupciones reales de red y precisión audiovisual. La vista previa visual usa datos ficticios y no sustituye la comprobación de Firebase y D1 reales. El rendimiento y la optimización del metrónomo siguen sujetos a medición; no se modificó el motor musical.
