# Portal de evaluadores · Metriqa Full e Inicial

> **Cambio de modelo en rama separada (30/11/2026):** se implementó evaluación mediante enlaces individuales sin iniciar sesión, con iniciales obligatorias, calificación 1–5, comentarios y revocación. Consultar [ENLACES_SIN_LOGIN.md](./ENLACES_SIN_LOGIN.md). El modelo antiguo con Google se mantiene solo por compatibilidad mientras se verifica Cloudflare D1 y seguridad. No está publicado para invitados.

**Estado:** rama de revisión, sin despliegue ni cambios de datos reales. No fusionar con main hasta validar reglas Firebase, autenticación y cuentas reales.

## Acceso y arquitectura
- Ruta prevista /evaluacion/, integrada a la navegación de Metriqa. El enlace solo se muestra al administrador principal o cuando evaluationRoles registra el UID con permisos efectivos. Esto no reemplaza las reglas de Firestore.
- Google Authentication y configuración pública actual de Firebase (firebase-config.js); jamás se guardan credenciales en el repositorio.
- El administrador se reconoce mediante el correo de administración ya existente en cloud.js y firestore.rules, no por un selector manipulable. Las reglas vuelven a comprobarlo en el servidor.
- Administrador ve **Full** e **Inicial / Free**, puede marcar evaluadores en ambas o limitar por versión. Un evaluador ve solo las versiones asignadas. La selección no altera su cuenta comercial ni habilita un plan real.
- **Inicial / Free NO está publicada.** El checklist sirve para registrar pendientes y marcar «Bloqueado» hasta que exista una versión evaluable. No se inventa enlace a ella.

## Colecciones nuevas, aisladas de canciones
1. evaluationProfiles/{uid}: UID, correo autenticado, nombre y última visita al portal. Solo el propietario actualiza su perfil; el administrador puede listar perfiles.
2. evaluationRoles/{uid}: correo, active, versions=[full,initial], updatedAt. Solo la administración crea, modifica y revoca.
3. evaluationReports/{uid}_{version}: evaluaciones separadas por cuenta y versión, con dictamen por ítem, nota, revisión y sello de tiempo. El propietario autorizado escribe; administración puede leer los informes, **no** bibliotecas musicales.
4. La lista de usuarios ya logueados se completa también desde usageSessions, ya existente y accesible solo por el administrador. Un usuario sin actividad registrada puede necesitar entrar al portal para aparecer.

## Formulario
- 127 entradas de seguimiento, basadas en hoja de ruta 27/11, decisiones BAT-01/02/03 y PR #21/#22/#24/#25/#26. Incluye 81 de Full, 40 de Inicial y 6 controles compartidos.
- Resultados: Sin evaluar / Aprobado / Incidencia / Bloqueado o aún no disponible / No aplica.
- Cada ítem tiene casilla de verificación, criterio de aceptación, prioridad, referencia y observación.
- Filtros por texto, prioridad y resultado, progreso y resumen administrativo de informes.
- Borrador local por UID/versión, exportación JSON, guardado explícito con transacción Firestore y revisión optimista. Si otro dispositivo cambió el informe, hay que resolverlo antes de guardar.
- No se modifica ninguna canción, repertorio, minieditor ni archivo privado con este portal.

## Registro cronológico de cambios por pendiente (29/11/2026)

Cada ítem de las listas Full e Inicial contiene un **historial compartido de cambios**. Un registro corresponde a un cambio individual y queda asociado a un ID de checklist; no altera las respuestas del evaluador. Solo el administrador puede incorporarlo, aportar el commit o PR, la URL de pruebas y la fecha exacta de incorporación.

- `Sin fecha de pruebas`: cambio planificado o en desarrollo, todavía no se anuncia como desplegado.
- `Fecha de pruebas`: se agrega únicamente después de comprobar que la versión está efectivamente disponible en un entorno de prueba. Es obligatoria una referencia técnica y una URL HTTPS de ese entorno.
- `Fecha pública`: se agrega **después** de pruebas y una vez verificada la publicación en producción. Se bloquean fechas anteriores a pruebas y fechas futuras.
- Las fechas confirmadas no pueden borrarse o alterarse; si hay una corrección se crea un registro adicional. Nunca se usa automáticamente la fecha de un commit como fecha de incorporación a pruebas.
- Los evaluadores autorizados pueden leer los cambios de su versión; no pueden crear, publicar o borrar registros.
- Los registros se almacenan en `evaluationChanges/{id}`; no se almacenan dentro de documentos de canciones ni de listas privadas de otro usuario.
- Es imprescindible desplegar y probar las **reglas propuestas de Firestore** antes de activar esta función. GitHub Actions comprueba sintaxis de JS y reglas estáticas, pero **no** reemplaza una sesión real ni la validación con Firebase Emulator.
- **Aún no existe un enlace operativo del portal de pruebas**: la rama GitHub y su PR son para revisión de código. No anunciar disponibilidad hasta desplegar un entorno autenticado real.

## Reconciliación de reglas recibidas (27/11/2026)
Se integró en `firestore.rules` el bloque QA sobre el texto completo proporcionado por el administrador (239 líneas), en lugar de sustituir las reglas vigentes por la versión del repositorio. Se conservaron **sin cambios** los permisos de `studyNotes`, `studyProgress`, `studyRooms`, invitaciones, partituras por partes, reloj de salas, biblioteca incremental, acceso Google y estadísticas. Se añadió solamente el bloque de `evaluationProfiles`, `evaluationRoles` y `evaluationReports` antes del cierre denegatorio.

**No se ha desplegado en Firebase**. Las reglas aportadas son una copia suministrada por el usuario; no equivalen a una lectura verificada de la configuración desplegada. Pendiente validación de compilación y pruebas de reglas con Firebase Emulator, diferenciando administrador, evaluador asignado, usuario sin rol y revocado. El CI de GitHub solo verifica código, pruebas estáticas y detección de regresiones.

## Despliegue privado de Cloudflare Pages — control antes de invitar a evaluadores (30/11/2026)

**Estado por confirmar en el panel de Cloudflare**: proyecto `metriqa-evaluadores-test`, origen `osdrumm-sudo/kernnel-estudio-musical`, rama de producción del **proyecto de pruebas** `feature/portal-evaluadores-full-inicial-20261127`, sitio estático sin compilación (salida `.`). La rama principal del repositorio continúa independiente: no fusionar el PR #27 hasta autorizarlo. No asumir que el proyecto Pages existe ni que su implementación terminó por el mero hecho de estar configurado en el asistente.

**Advertencia de seguridad comprobada en documentación oficial de Cloudflare**: «Enable access policy» en Pages protege por defecto solamente los despliegues de *preview*. **NO protege automáticamente el hostname de producción `metriqa-evaluadores-test.pages.dev`**, aunque la rama seleccionada se llame `feature/...`. Como esta rama es la rama de *producción del proyecto Pages de pruebas*, el hostname principal requiere una política Access propia. Ver:
- https://developers.cloudflare.com/pages/configuration/preview-deployments/
- https://developers.cloudflare.com/pages/platform/known-issues/#enable-access-on-your-pagesdev-domain

### Verificaciones obligatorias antes de habilitar accesos
1. Confirmar en Workers & Pages si el proyecto fue creado/desplegado, la rama y el SHA efectivo del último despliegue. No cambiar `kernnel.app` ni el proyecto `app-studio-26`.
2. Proteger **`metriqa-evaluadores-test.pages.dev`** mediante una aplicación Cloudflare Access *Self-hosted* con política que incluya solo correos autorizados. Aplicar además protección a `*.metriqa-evaluadores-test.pages.dev` si hay previews. Comprobar ambos tipos de enlaces con una sesión anónima: deben exigir Access; no basta proteger solo previews.
3. Revisar en Firebase Authentication que `metriqa-evaluadores-test.pages.dev` sea un dominio autorizado para el ingreso Google. Nunca divulgar claves privadas ni copiar credenciales entre proyectos.
4. Confirmar en la consola Firebase que las reglas activas correspondan al paquete validado con Emulator Suite (13/13 pruebas comunicadas por el administrador). La ausencia de errores sintácticos no reemplaza pruebas de permisos.
5. Probar secuencialmente con administración, evaluador Full, evaluador Inicial y usuario no designado; registrar revocación, cambios por ítem, fechas de pruebas y de público, lectura exclusiva y guardado de informes.
6. Validar escritorio y Safari/iPad, los enlaces del portal, la salida `/evaluacion/` y el regreso a Metriqa. Comprobar que versión Inicial siga marcada como «En desarrollo» hasta contar con despliegue propio.
7. No anunciar «portal privado habilitado» ni asignar evaluadores hasta corroborar autenticación de Cloudflare **y** de Firebase. Las reglas de Firestore protegen los datos, pero por sí solas no restringen la descarga del HTML.

## Procedimiento obligatorio de puesta en marcha
1. Revisar y conservar una copia de firestore.rules actual de **la consola de Firebase** (las reglas reales podrían diferir del repositorio).
2. Integrar las reglas de QA de esta rama mediante una revisión **no destructiva** de todas las reglas actuales. Validar sintaxis y permisos en Firebase Emulator con una identidad administradora, un evaluador autorizado, otro usuario y una cuenta revocada. Confirmar que los accesos actuales a canciones permanecen intactos.
3. Desplegar reglas en Firebase con autorización explícita del responsable y registrar la versión desplegada.
4. Verificar que el dominio de prueba esté autorizado en Authentication y que se pueda cargar /evaluacion/ por HTTPS. Una rama GitHub **no** publica automáticamente el subdirectorio en kernnel.app. Una URL de producción requiere fusión/despliegue o un entorno de preview independiente.
5. Probar inicio con un usuario previamente registrado en usageSessions, asignarle permisos, verificar acceso Full/Inicial y revocarlos.
6. Guardar informe en Full, guardar otro en Inicial, cambiar cuenta, revisar aislamiento y conflictos entre dos dispositivos.
7. Comprobar ruta al portal desde la sesión de Metriqa y ausencia del enlace para un usuario sin rol.
8. Ejecutar node --test tests/*.test.cjs; probar Chrome/Windows, Safari/iPad y una cuenta de QA real.
9. Solo después de aprobar lo anterior y respaldar, solicitar publicación controlada.

## Alcance pendiente
- Reglas Firebase **aún no desplegadas**.
- Sin prueba real de Firebase/Google, QA móvil, Firebase Emulator ni despliegue público.
- No hay versión Inicial navegable independiente; sus pruebas pueden permanecer bloqueadas hasta que se publique.
- No se asignó ningún evaluador real ni se consultaron informes personales.
- La lista de pendientes es un corte a fecha 27 de noviembre de 2026; su contenido se actualiza en evaluacion/pendientes.js, pero las respuestas de cada usuario se conservan mediante IDs de ítem estables.
