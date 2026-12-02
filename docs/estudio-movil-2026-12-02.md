# Estudio móvil compacto y activación del clic

Cambio autorizado por Oss el 2 de diciembre de 2026: «ok, aplica los cambios», tras confirmar Partitura y Ajustes pequeños, revisión del clic en celulares y pantalla de Estudio minimalista. Se aplica a la aplicación publicada y a su copia QA; el portal administrativo mantiene su acceso y despliegue independientes.

## Uso

La partitura se abre al entrar en Estudio. En la vista ámbar, **Partitura** la oculta o muestra; el botón de engranaje abre los ajustes de metrónomo y acentos. Las herramientas comienzan cerradas. La cabecera de celular y tablet es compacta y los controles conservan al menos 44 px de altura táctil. El título de la canción se conserva en ambas vistas.

**Reproducir**, **Detener**, **Ir**, **Loop** y BPM aparecen antes de la partitura dentro del flujo de la página. Ya no hay una barra fija que se superponga a los compases. El minieditor sigue cerrado hasta pulsar su botón.

## Audio

En una pulsación explícita de Reproducir se configura `navigator.audioSession.type = 'playback'` cuando está disponible. El contexto se activa mediante `resume`, con espera máxima de cuatro segundos y comprobación de su estado real. Un bloqueo muestra un aviso y no inicia el reloj; una interrupción pausa y solicita Reanudar. Se admite `webkitAudioContext` y se recrea un contexto cerrado. El silencio elegido en ajustes se conserva; no se agrega reproducción automática ni grabación.

El uso de `playback` responde a la diferencia documentada por WebKit entre audio ambiente y musical en iPhone/iPad: https://bugs.webkit.org/show_bug.cgi?id=237322 . La API está descrita en el borrador W3C https://www.w3.org/TR/audio-session/ y se detecta antes de usarla. Esto corrige el tratamiento del audio, sin certificar la salida física de un teléfono remoto ni anular su volumen multimedia o su salida Bluetooth.

## Pruebas de aceptación

| Prioridad | Dónde y cómo revisar | Resultado esperado |
|---|---|---|
| P0 | Celular/iPad, Estudio, clásica y ámbar, vertical y horizontal; entrar y volver. | Partitura abierta y legible, título conservado, minieditor y herramientas cerrados; sin desplazamiento horizontal de la página. |
| P0 | Ámbar, botones Partitura y engranaje; abrir y cerrar con toque y teclado. | Controles compactos de al menos 44 px; Partitura cambia visibilidad y nombre accesible; ajustes solo bajo demanda. |
| P0 | Celular, Ajustes → Sonido Clic clásico, volumen mayor que cero; subir volumen multimedia y pulsar Reproducir. Repetir iPhone con selector de silencio activo y desactivado, altavoz y audífonos. | Clic audible con acentos; pausa/detención sin clics residuales. Si el navegador bloquea la activación, se informa y el reloj no avanza. |
| P0 | Durante la reproducción, cambiar de app/bloquear y regresar. Reanudar mediante botón. | Si se interrumpe el contexto, la práctica queda pausada; se recupera la posición sin clics dobles. |
| P1 | Estudio, recorrer y reproducir una canción ficticia larga; abrir Loop y cambiar BPM. | Los controles no cubren la partitura y se conservan navegación, repetición y cambio de tempo. |
| P1 | Tras actualizar, recargar y repetir sin red después de la instalación PWA. | CSS y scripts de la misma versión, incluido el activador de audio, disponibles en la caché nueva. |

Validación automática: 116 pruebas en la aplicación pública; la variante QA añade sus pruebas de portal. Nueve regresiones nuevas cubren activación inmediata, estado bloqueado, rechazo, demora, interrupción, cancelación, contexto cerrado y navegadores alternativos. La prueba de caché verifica los recursos con versión y las rutas que deben quedar fuera.

Validación visual local en Chrome con datos y autenticación ficticios: seis anchos de 320 a 1024 px en clásica y ámbar, controles, partitura y ajustes. No utiliza cuentas, canciones o bases de datos reales. La escucha y aceptación física en iPhone/iPad, Android y Bluetooth queda pendiente de Oss/evaluadores.
