## 2026-12-26 · Identidad oficial de Practiland

- Incorporación de los logotipos entregados por el propietario, iconos PWA, favicon, portada, acceso, menú, Sketch, Player, demos y onboarding; variantes de alto contraste y colores de marca aplicados sin alterar las paletas de práctica.
- Se preservan rutas, almacenamiento, Firebase y comportamiento musical. Evaluadores congelados.

## 2026-12-26 · Nueva identidad Practiland

- Cambio de marca visible de PortGroove a Practiland en la portada, aplicación, acceso, Sketch, Player, onboarding, invitaciones, demos públicas y manifiesto PWA.
- Se mantienen las rutas, el dominio actual, las claves de almacenamiento, Firebase, los formatos de respaldo y la plataforma de evaluadores congelada.
- Renovación de caché PWA y actualización de la guía oficial por separado.

## 2026-12-26 · Cambio de identidad a PortGroove

- Cambio de marca visible en la portada, aplicación, acceso, Sketch, Player, onboarding administrativo, invitaciones y manifiesto PWA. Se conservan las claves de almacenamiento, formatos de copia, rutas, dominios y Firebase existentes.
- Actualización de manual público por separado. La plataforma de evaluadores queda en mantenimiento congelado, fuera de nuevas integraciones; no se elimina ni se modifican sus datos o permisos.
- Renovación de la caché de recursos PWA sin tocar los datos del usuario.

## 2026-12-22 · Demostración de Estudio en la portada

- La portada utiliza una demostración del modo Estudio basada en la paleta Pro y en la partitura de pulsos vigente, con ocho compases de un tema de ejemplo. Desaparece la representación de batería en canvas que no correspondía a la aplicación.
- Metrónomo con el reloj musical compartido, cuenta de entrada, pausa/reanudación, BPM editable, vuelta al tempo original, selección de compases, loop configurable y selección de secciones desde menú flotante. Anotaciones dentro del compás, ocultables por tema, sección o compás.
- La demostración no accede a cuentas, no escribe bibliotecas ni simula herramientas exclusivas de Full. La portada conserva el resto del contenido, las opciones de entrada y los tres ejercicios. Actualización de caché PWA.

## 2026-12-22 · Corrección de Estudio en iPad y anotaciones dentro del compás

- Menú flotante de Estudio con título «Ayudas de estudio» en una línea, ancho adaptativo, posición limitada al área visual disponible y desplazamiento táctil interno. Se abre siempre desde el primer control.
- En Estudio se elimina el botón Nota. El texto completo del compás y los comentarios de pulsos identificados aparecen directamente bajo las figuras musicales, con altura automática y sin paneles flotantes de texto.
- Las miniaturas de imágenes conservan ampliación manual; Sketch SV conserva su funcionamiento y restricciones. El cursor de reproducción permanece sobre los pulsos. Los controles de visibilidad y guardado aprobados anteriormente se mantienen.
- Actualización de caché PWA y pruebas de solapamiento/viewport, renderizado y conservación de datos musicales. Comprobación en iPad físico pendiente.

## 2026-12-22 · Partitura completa y ayudas de Estudio

- Se elimina de todos los diseños el cuadro de sección/compases/extractos y las notas duplicadas. La partitura completa permanece visible y se sigue con el reloj musical cuando el desplazamiento automático está activo.
- En el menú de Estudio, «Ayudas de estudio» permite mostrar u ocultar anotaciones e imágenes y Sketch de forma independiente: tema, sección o compás actual. Las preferencias se guardan dentro de cada canción, sin tocar los datos musicales, los colores de pulso ni los permisos existentes.
- Los Sketch actuales y anticipados respetan cada compás; el minieditor anterior se oculta en Estudio al desactivar Sketch sin borrar su notación en la partitura.
- Caché PWA actualizada. Pruebas automáticas con datos ficticios; lectura en Safari físico y despliegue externo por comprobar.

## 2026-12-22 · Interfaz definitiva de Estudio e Inicio (todos los planes)

- Menús de Estudio y secciones en dos iconos flotantes independientes. Se elimina la barra de posición y se centra el cuadro de compases al reproducir o reanudar; el transporte sigue visible y la partitura conserva su seguimiento al seleccionarla.
- El selector de diseño aparece solo en Inicio para cuentas autorizadas. Administración está dentro de Herramientas; el buscador solo filtra por título.
- Los repertorios de Inicio contienen sus propios controles de organización, orden, incorporación y retirada de canciones. Sin cambios en permisos, planes ni formato de datos.
- Caché offline y tutorial interno actualizados. Suite Node: 236 pruebas superadas, comprobación física en iPad y despliegue pendientes.

## 2026-12-18 · Tres diseños exclusivos de administración

- Studio (navegación lateral), Flow (navegación horizontal) y Pro (panel compacto), seleccionables desde la cabecera y Configuración. Preferencia local por UID de administrador; el resto de las cuentas conserva la interfaz anterior.
- Menú independiente de Administración con Usuarios, Solicitudes y autorizaciones, Estadísticas de uso, Invitaciones y Configuración. Reutiliza las operaciones de Firebase existentes, sin ampliar permisos ni consultar contenido musical ajeno.
- Las herramientas administrativas se habilitan tras verificar la sesión en línea y se cierran y limpian cuando desaparece la autorización. Las consultas asíncronas descartan resultados de una sesión anterior.
- Se actualiza la caché PWA. Se agregan pruebas de regresión; revisión de navegador con datos ficticios y tamaños de tablet y celular. Pendiente de prueba autenticada real y en iPad físico.
- Manual, plataforma de evaluación y reglas de Firestore sin cambios. Las correcciones generales de auditoría que estaban en la rama de revisión no se incluyen en esta integración de interfaz.

## 2026-12-17 · Estudio: controles grandes para ensayo

- Controles del transporte de Estudio con área táctil mínima de 66 px (+50 % frente a 44 px) en ambas apariencias; grupos adaptables a la pantalla.
- Play/Stop visible en la capa bloqueada, con cara de 132 px de alto (3× el control táctil de referencia), estado dinámico y área activa de pantalla completa. Se conservan los gestos. En pantallas horizontales extremadamente bajas, la cara visible se ajusta para no tapar la partitura.
- La PWA conserva identidad y datos, y su nombre de instalación se actualiza a Metriqa. Pruebas reales en iPad pendientes.

## 2026-12-17 · Estudio: control táctil y seguimiento de Estudio

- Candado en el transporte de Estudio: elegir clic, audio disponible o ambos antes de activar una capa modal transparente que impide pulsar controles de la interfaz.
- Toque: reproducir/detener. Mantener 0,7 s: detener y volver al inicio. Mantener el candado 1 s: desbloquear sin cambiar la reproducción. Al detener el clic, conserva el compás y reinicia con una cuenta de preparación según la métrica; el audio pausa y conserva su tiempo independiente.
- Seguimiento por renglón real de la partitura, al 40% del espacio útil, con desplazamiento suave y respeto a la preferencia de movimiento reducido.
- Publicación autorizada el 17/12/2026. Pruebas físicas de iPad/Safari y otros dispositivos pendientes.

## 2026-12-17 · Estudio sin barra de navegación lateral

- Se oculta exclusivamente la barra fija de accesos del extremo izquierdo en Estudio; se recupera su ancho en la apariencia ámbar y clásica, con márgenes simétricos y zonas seguras en pantallas táctiles.
- Inicio y Edición conservan su navegación, y el panel de herramientas desplegable, edición de secciones con clic detenido y transporte superior siguen disponibles.
- Actualización de la caché PWA.

## 2026-12-17 · Estudio: editor de secciones

- Editar, duplicar y eliminar marcas en línea, orden automático y barra proporcional.
- Al cambiar la duración, elegir límites o desplazar marcas posteriores sin mover notas. Aviso y cero cambios si falta espacio; confirmación de superposición.
- Acceso también en Estudio mediante Herramientas, solo con el clic detenido. Guardado local y pruebas de regresión.

## 2026-12-16 · Mejoras prioritarias

- Creación con BPM original opcional; valor indicado inicializa tempo de práctica.
- Colores sugeridos por tipo de sección y nombre personalizado; confirmación de reemplazo ante superposición.
- Selección directa de compás detenido y reinicio al pulsar Reproducir, con cuenta de preparación según métrica.
- Pantalla completa nativa o ampliación reversible; se retira «Ir a compás».
- Integradas en la publicación autorizada del 17/12/2026.

## 2026-12-07 · Herramientas y resumen de estudio en Inicio

- Herramientas: icono y etiqueta compactos; en Edición el mismo botón pasa al transporte y vuelve a la navegación al salir de Edición.
- Inicio: con repertorios creados, Crear repertorio queda debajo de las listas y encima de Crear canción; Novedades al final. Sin repertorios se mantiene el formulario de creación arriba.
- Cada canción muestra BPM original, compases, métrica base y número de reproducciones completas en Estudio. Se cuenta cada vuelta completa de la partitura, no fragmentos ni paradas anticipadas; no hay reconstrucción histórica. Persiste en los datos existentes de la canción y se sincroniza por el mecanismo habitual.
- Nueva caché PWA y pruebas de regresión. Pendiente de comprobación visual autenticada en dispositivos.

## 2026-12-06 · Navegación principal y herramientas

- Herramientas pasa a la cuarta posición de la navegación principal, conserva el panel existente y su estado accesible. En móviles y tablets se muestran iconos y etiquetas; en anchos mínimos o con controles grandes, la navegación se distribuye en dos columnas. Repertorios conserva su acceso en Edición y Estudio.
- Vista clásica queda oculta y la interfaz ámbar permanece activa incluso si existía una preferencia clásica guardada. Se conserva el código para reactivación futura. Nueva versión de caché offline; no se modifican los datos de canciones ni el transporte de Estudio.
- Pendiente de comprobación visual en dispositivos físicos y de verificación del despliegue público.

## 2026-12-05 · Edición directa del BPM

- Pulsa el número de BPM en el transporte para introducir el tempo de práctica directamente con teclado numérico. Aplicar actualiza el mismo reloj musical y guarda el valor por canción; Cancelar no modifica nada. Rango 30–300 BPM, admite decimales. Conserva los botones +/− y restaurar original.

## 2026-12-05 · Recuperación del tempo de práctica (opción C)

- Cada canción conserva su último BPM de práctica al volver a Estudio. La barra muestra un botón ↺ con el BPM original; una pulsación restaura ese valor y lo guarda como nuevo tempo de práctica sin modificar el BPM original. El ajuste reutiliza el reloj musical incluso en loop.

## 2026-12-05 · Controles superiores y tempo de Estudio

- El transporte permanece arriba durante la práctica en móvil, tablet y escritorio, en ambas apariencias; no cambia de posición al reproducir, pausar o detener.
- Cambiar el BPM original en Edición actualiza también el BPM de práctica. Los ajustes de práctica y las sesiones guardadas conservan su función independiente. No se modifican automáticamente los tempos de canciones existentes.
- Reproducir toma el BPM de práctica guardado para la cuenta de entrada y el reloj del clic. Se actualiza la caché offline y se incorporan pruebas de regresión.

## 2026-12-03 · Secciones, compases y transporte de estudio

- En Edición → Estructura de la canción, escribe de 1 a 256 compases y pulsa Aplicar. Reducir requiere confirmación y conserva una copia completa en la papelera. Si un fragmento musical ocupa los compases que quieres quitar, mueve o elimina primero ese fragmento.
- El formulario de secciones conserva el borrador durante las actualizaciones y confirma el guardado local. Incluye pruebas de sincronización con Intro, Verso y Coro.
- En Estudio para tablet, Reproducir muestra una barra flotante con espacio reservado debajo de la partitura. Detener para el metrónomo y una segunda pulsación vuelve al compás 1 y sale del loop.

## 2026-12-03 · Tutoriales del menú en revisión privada

- Botón Tutorial paso a paso en las seis secciones del menú y catálogo general.
- Flecha de primera entrada, Ahora no, salida y repetición; avisos y avance locales por cuenta.
- Solo guías de Estudio en ese modo; operaciones sensibles explicadas con controles protegidos.
- [Uso, alcance y pruebas](docs/tutoriales-menu-2026-12-03.md); 144 pruebas automáticas aprobadas.

## 2026-12-03 · Guía visual campo por campo en revisión

- Fondo atenuado, borde y flecha hacia el control real; una acción por instrucción.
- Continuar valida cada casilla; los botones avanzan tras su acción correcta. Incluye los campos del diálogo Loop.
- Explicación adaptable al espacio visible y salida libre. Prueba privada con ejemplos ficticios; 134 pruebas automáticas aprobadas.
- [Manual y verificaciones](docs/primeros-pasos-2026-12-03.md). Pendientes Safari físico, sincronización real y aceptación del SHA.

## 2026-12-03 · Primeros pasos en prueba privada

- Bienvenida opcional y recorrido con creación real de repertorio/canción, revisión de compases y tempo y entrada a Estudio.
- Ahora no, salida libre y Herramientas → Ayuda → Primeros pasos; recuperación del progreso y repetición sin borrar contenido.
- Preferencia por cuenta separada de la biblioteca, preparada para sincronización; pendiente de prueba con dos sesiones autorizadas.
- [Manual de esta primera versión y lista de pruebas](docs/primeros-pasos-2026-12-03.md). No publicada en la aplicación principal.

## 2026-12-02 · Estudio móvil compacto y clic

- Partitura y ajustes compactos; cabecera móvil/tablet reducida y controles de al menos 44 px.
- Reproducción dentro del flujo, antes de la partitura, sin barra flotante superpuesta.
- Audio musical en iPhone/iPad, activación comprobada y pausa ante interrupciones.
- [Uso, alcance y pruebas físicas pendientes](docs/estudio-movil-2026-12-02.md).

# Historial de actualizaciones · Kernnel / Metriqa

## 2026-12-01 · Estudio limpio y colores de pulsos

- Partitura completa abierta por defecto y situada antes de los recursos secundarios de Estudio.
- Eliminados Estructura del tema, Compás actual y Pulso/acento; se conserva la sección actual.
- Minieditor bajo un botón, cerrado al entrar/cambiar de vista y sin modificar notas al desplegarlo.
- Colores de pulso con señal visible permanente y selector accesible de 44 px; guardado por pulso conservado en todas las vistas activas.
- Herramientas cerradas al iniciar y al volver desde caché de navegación; en Estudio solo metrónomo/acentos, intervalo/loop y visualización de práctica.
- [Pruebas y alcance](docs/estudio-limpio-2026-12-01.md): 107 pruebas públicas, 166 QA y Chrome con datos ficticios; Safari/iPad físico y Firebase real pendientes.


## 2026-12-01 · Integración musical, adaptación táctil y panel lateral

- Panel de herramientas cerrado al iniciar y al cambiar entre Inicio, Edición y Estudio; apertura mediante acción del usuario.
- Los títulos de canciones ocupan una fila completa sobre sus acciones. Con el panel abierto en tablets, los repertorios usan una columna para evitar títulos comprimidos o recortados.
- Tamaños táctiles y de lectura ampliados en celulares y tablets; caché de aplicación aislada de otras rutas y renovada.
- Integración P0 y P1A: consulta del reloj sin mutaciones, validación de referencias, fragmentos multicompás y protección al reducir rangos con notas.
- Batería BAT 01–03: pentagrama continuo de dos compases, avance de uno en uno, nombres de instrumentos y limpieza del fragmento con confirmación y Deshacer.
- Validación: 101 pruebas automáticas; navegador Chrome con datos ficticios, seis anchos CSS entre 320 y 1024, panel abierto/cerrado, creación y edición, navegación de compases y limpieza reversible. No equivale a una prueba física de Safari/iPad, Android o sincronización Firebase.
- [Alcance y pendientes](docs/publicacion-2026-12-01.md). El portal D1 de evaluadores permanece en Cloudflare; la versión Inicial independiente y las salas no se incorporan a esta entrega.


El contenido de esta página describe **funcionalidades publicadas en la rama `main`**. Las propuestas y prototipos experimentales se enumeran por separado y **no están activados** en la aplicación principal.

## 23 de noviembre de 2026 · Vista Full, propuesta 4 (grafito y ámbar)
- Nueva interfaz de Estudio de bajo contraste, basada en la paleta 4 aprobada, con opción **Vista clásica** para alternar sin cambiar canciones.
- Secciones reales navegables, vista de posición por compases, selección de canción, indicadores de pulso y acento.
- Comentarios/notas por compás, imágenes de extractos adjuntas y apertura de la partitura completa existente.
- Acceso visible a Metrónomo y audio en escritorio y móvil, sin activar el reproductor de audio futuro.
- Preferencia visual guardada localmente; sin cambios en Firebase, modelo de canciones ni derechos de acceso.
- [Pruebas y limitaciones de la propuesta](docs/propuesta-4-ambar-prueba.md).

## 23 de noviembre de 2026 · Repertorios, navegación y clic acentuado
- Formulario **Crear repertorio** directamente en Inicio y panel lateral desplegado en esa pantalla; Edición y Estudio comienzan con las herramientas contraídas.
- Nuevo acceso superior **Repertorios** en Edición y Estudio, con selector de listas y retorno al repertorio elegido.
- Al abandonar Edición, aviso con tres opciones: Guardar y salir, Salir sin guardar, Cancelar.
- Botón **Eliminar** en cada canción de un repertorio expandido; confirmación y recuperación desde la papelera, conservando referencias a sus repertorios.
- Metrónomo con **acentos configurables por pulso** y guardados por canción, compatible con canciones ya existentes.
- [Evaluación futura del reproductor musical](docs/propuesta-reproductor-musical-futuro.md), **sin implementación**.

## 23 de noviembre de 2026 · Mantenimiento y legibilidad
- Nuevo panel desplegable «Novedades de la plataforma» en Inicio, con acceso al manual y a este historial.
- Diferenciación cromática de los módulos de herramientas en temas claro y oscuro; se conserva el alto contraste.
- Comprobaciones automáticas de sintaxis JavaScript, acceso, sincronización y respaldos ficticios mediante GitHub Actions, sin publicar ni tocar datos reales.
- Documento de validación para PC, iPad, permisos, respaldos, dominio y caché.
- Actualización de la documentación y de la versión de caché de la PWA para entregar los recursos de interfaz actualizados.

## 19 de noviembre de 2026 · Perfil e interfaz
- [PR #11](https://github.com/osdrumm-sudo/kernnel-estudio-musical/pull/11): corrección del guardado del nombre para mostrar, con mecanismo local de respaldo.
- [PR #10](https://github.com/osdrumm-sudo/kernnel-estudio-musical/pull/10): mejoras en Inicio, Edición y Estudio; controles de reproducción, loop y anotaciones con imágenes.

## 12–13 de noviembre de 2026 · Cuentas y sincronización
- [PR #7](https://github.com/osdrumm-sudo/kernnel-estudio-musical/pull/7): acceso obligatorio con Google, invitaciones y gestión administrativa de permisos.
- [PR #8](https://github.com/osdrumm-sudo/kernnel-estudio-musical/pull/8): sincronización incremental de canciones y repertorios; historial y manejo de conflictos.

## En evaluación y sin integrar en la aplicación principal
- [PR #12](https://github.com/osdrumm-sudo/kernnel-estudio-musical/pull/12): notas, progreso, salas privadas y sincronización de estudio. **Congelado**, pendiente de verificación real en Firebase y dispositivos.
- [Issue #13](https://github.com/osdrumm-sudo/kernnel-estudio-musical/issues/13): Metriqa híbrida, métricas variables, metrónomo adaptativo, capas de instrumento y visor MusicXML/PDF. **Congelado**.
- [Prototipos de práctica](https://github.com/osdrumm-sudo/kernnel-estudio-musical/tree/prototipos/metriqa-practica-3-4/prototipos/practica-3-4): Instrument Hub y Timeline. Las demostraciones HTML están aisladas; **no forman parte del motor oficial**.

> Nota: los cambios de código no demuestran por sí mismos que la configuración remota de Firebase esté actualizada ni que las pruebas en dispositivos físicos se hayan superado. Consulta [validación de publicación](docs/validacion-prepublicacion.md).
