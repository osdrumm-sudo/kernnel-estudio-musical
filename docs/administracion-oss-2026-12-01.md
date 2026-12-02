# Administración OSS y pendientes de evaluación

Solicitud de Oss del 1 de diciembre de 2026: actualizar los pendientes del portal y añadir, en su sesión, administración de usuarios, avances, fechas de avances y evaluaciones. Alcance de entrega: Cloudflare QA en la rama `feature/evaluadores-enlaces-iniciales-20261130`. El portal sigue separado de la aplicación pública de GitHub Pages.

## Acceso y uso

En una sesión del formulario con iniciales OSS aparece **Administración OSS**. También se puede abrir `evaluacion/admin-enlaces.html`. El panel requiere la cuenta Google administradora ya configurada; escribir OSS o disponer del enlace compartido no concede acceso. Las revisiones técnicas continúan visibles únicamente para iniciales OSS. El panel verifica el ID token firmado en el servidor mediante el verificador existente, sin ampliar cuentas ni permisos.

- **Usuarios:** sesiones independientes, incluidas las que no tienen respuestas; búsqueda por iniciales o grupo y filtros de versión y vigencia del enlace. Muestra fecha de creación, vencimiento, última evaluación y desglose de progreso. Las iniciales iguales no unen sesiones. Los usuarios Google anteriores mantienen su administración existente en el portal legado.
- **Evaluaciones:** abrir desde Ver evaluación en una persona; filtros de versión, resultado y comentario. Incluye puntos sin responder, notas de 1 a 5, comentarios, fecha del último guardado y auditoría paginada. Las respuestas de ítems retirados siguen en el apartado histórico. Revisado incluye incidencias, bloqueos y no aplica, y se distingue de Aprobado.
- **Avances y fechas:** entregas comprobadas en el control, incorporación a pruebas y publicación por separado, pendientes actuales y avances adicionales registrados por OSS. Fechas y horas mostradas en America/Santiago. Registrar una fecha no despliega código.
- **Enlaces:** se conserva creación y revocación de invitaciones. Revocar enlace del grupo bloquea a todo el grupo; la confirmación lo explica y se conservan las evaluaciones. No se ofrece suspensión individual de una persona en el modelo actual de enlace de confianza.
- **Registrar avance:** descripción, versión, ítem, referencia técnica, URL y fechas reales, con validación en servidor. Los avances guardados aparecen también en Avances y fechas.

## Catálogo vigente

Se conservan todos los IDs históricos. F-S03, F-S04 y F-S06 dejan la lista activa porque pedían una estructura y unos contadores retirados por Oss. Sus respuestas permanecen en D1 y en los reportes anteriores de Firebase. Los controles nuevos F-S11–F-S15 cubren partitura abierta, minieditor bajo botón, herramientas de práctica, pantalla despejada y colores de pulso. Cada uno tiene ubicación, preparación, pasos, prioridad y resultado esperado. Q-07 comprueba usuarios y progreso y está reservado a OSS.

Las funciones BAT ya integradas se marcan como disponibles para revisar; su integración no convierte una evaluación pendiente en aprobada. Permanecen pendientes Safari/iPad físico, Firebase real, rendimiento medido, Inicial/Free independiente y funciones avanzadas de la hoja de ruta. Hay 90 puntos Full y 47 Inicial para OSS; otras iniciales ven 69 y 32, respectivamente.

## Verificación

175 pruebas automatizadas con datos ficticios. La API nueva se verificó con SQLite en memoria y tokens RSA de prueba: acceso rechazado sin credencial o con otra cuenta; cero respuestas visibles como usuario; personas con iguales iniciales separadas; filtros de acceso y versión; paginación de más de 40 personas y movimientos; resultados históricos conservados; ningún cambio de esquema ni pérdida de registros al consultar. También se verifica que una petición tardía tras cerrar la sesión no restaure datos en pantalla.

Chrome local con datos ficticios y autenticación simulada verificó navegación de Usuarios a Evaluaciones, filtros, comentarios, notas, apertura del histórico y avances. Usuarios, Avances y Evaluaciones se comprobaron a 320, 375, 768 y 1024 px CSS sin desbordamiento horizontal; los botones visibles de Usuarios tienen al menos 44 px de alto. Esto no certifica Safari físico ni un inicio de sesión Google real. El código de la vista simulada no se incluye en la entrega.

## Integraciones y datos

Se reutilizan las siete tablas D1 existentes. No se ejecutan migraciones ni consultas de datos reales durante esta tarea. Las rutas nuevas `admin-users` y `admin-user` son lecturas protegidas. No devuelven hashes de tokens ni credenciales; las listas son paginadas y los detalles se consultan por sesión. Se conservan Firebase, sus reglas, los bindings Cloudflare y el resto de la aplicación. Los recursos del portal actualizado llevan revisión en sus URL para recibirlos al recargar; el service worker sigue dejando fuera evaluaciones y API.

Reversión: restaurar la rama QA al contenido anterior de `85557a7c1bd234be70f4787c79f9924337e58b93` mediante un cambio nuevo revisado. Como no cambian esquema ni datos, la reversión de código no requiere restaurar bases de datos.
