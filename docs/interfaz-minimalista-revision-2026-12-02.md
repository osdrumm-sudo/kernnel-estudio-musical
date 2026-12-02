# Interfaz minimalista y avance por canción en revisión

Propuesta preparada a partir de las respuestas de Oss 1A (bienvenida, Inicio y Estudio), 2A (captura real en portada) y 3C (avance por canción), y su indicación de continuar. La bienvenida se conserva en su sitio privado independiente. Esta rama de la aplicación es una candidata para revisión; no sustituye la aplicación pública.

## Uso propuesto

En Inicio, **Crear repertorio** comienza cerrado y las canciones conservan sus acciones Estudiar, Editar y Eliminar. Las novedades quedan al final. La cabecera de celular y tablet usa controles compactos y las herramientas permanecen cerradas hasta que se abren.

Cada canción tiene un botón **Avance**. En Estudio aparece después de la partitura y los recursos secundarios, para mantener la partitura como prioridad. El músico elige Pendiente, En práctica o Lista para ensayo y pulsa Guardar avance. Cancelar conserva el estado anterior. Estos tres estados son una propuesta pendiente de aceptación; no representan una calificación automática ni certifican la interpretación.

El avance se guarda dentro de la misma canción (`estudio.avance`) y usa el guardado local y la sincronización existentes. No crea cuentas, colecciones, reglas, bindings ni consultas nuevas. Las canciones antiguas se muestran pendientes sin reescribirlas por abrir una pantalla. La prueba privada usa solamente un ejercicio ficticio y no conecta con Firebase.

## Verificación realizada

Pasan 127 pruebas automáticas, incluidas conservación de datos musicales, validación de estados, detección del cambio para la sincronización, reversión ante fallo de guardado local y protección ante cambio de cuenta. Chrome local con datos ficticios confirmó guardado y recarga de En práctica, cancelación sin cambios, herramientas y creación cerradas, y ausencia de desbordamiento horizontal a 375, 768 y 1024 px de ancho de contenedor. Es una comprobación de diseño en Chrome, no una prueba física de Safari/iPad.

## Pruebas de aceptación

| Prioridad | Dónde encontrarlo y cómo revisarlo | Resultado esperado y criterio de aprobación |
|---|---|---|
| P0 | Prueba privada, Inicio → repertorio Práctica de banda → Avance. Elegir cada estado, guardar y recargar. | El estado elegido permanece en Inicio y Estudio; no cambia el BPM, las notas, los colores ni los compases. |
| P0 | Mismo diálogo: cambiar el selector y pulsar Cancelar; abrir de nuevo. | El estado anterior permanece y no se guarda el cambio cancelado. |
| P0 | Pruebas automáticas de guardado fallido y cambio de cuenta. | No se informa Guardado ni se notifica sincronización si falla el guardado local; una cuenta no recibe el avance de otra. |
| P1 | Inicio a 375, 768 y 1024 px; abrir repertorio, crear canción ficticia y volver. | Títulos legibles, herramientas y creación cerradas al inicio, controles táctiles de al menos 44 px; ninguna barra horizontal de página. |
| P1 | Estudio, entrar desde una canción ficticia y volver. | Partitura completa abierta, minieditor cerrado, colores conservados y avance como opción secundaria. |
| P0 antes de integrar | Entorno QA autorizado, cuentas ficticias de prueba: guardar avance, esperar confirmación de nube y abrir desde otro dispositivo. | El estado pertenece a su canción y cuenta; se recupera sin perder otros datos. Pendiente, sin acceso a datos reales en esta tarea. |
| P1 antes de publicar | iPhone/iPad físico, vertical y horizontal, incluido teclado. | Lectura y navegación claras; el diálogo permite guardar y cancelar, conserva el foco y no tapa los controles. Pendiente de Oss. |

La plataforma pública de evaluadores mantiene su catálogo vigente. Antes de integrar esta candidata se deben incorporar allí estos casos e indicar la versión exacta de prueba, conservando los IDs y respuestas existentes. No se marca como publicado un cambio de esta rama.
