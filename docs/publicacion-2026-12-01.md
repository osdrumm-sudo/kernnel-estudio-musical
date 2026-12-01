# Integración pública · 1 de diciembre de 2026

## Autorización y procedencia

Oss autorizó publicar todos los cambios con pruebas satisfactorias después de completar el respaldo incremental y pidió corregir el título vertical y mantener el menú izquierdo comprimido salvo apertura del usuario. Se conserva la restricción de evaluaciones administrativas solo para iniciales OSS en el portal de pruebas.

Base: main `654ee4ba993c84ddcb825f00fca6a45a7d1d3fb0`. Cambios musicales de integration/minieditor-p0-p1 `2de7488353925d5b91dbf58fd473a166c952a226` y del hito BAT `08104f1db517deb2acffd42f22aa1cefb84a9ef3`. Adaptaciones de tacto y caché procedentes de la candidata QA `804962da2b9f84ca14b1c50c66ae677ffc7362d1`. La integración conserva la creación de tema desde repertorio de main.

## Cambios incorporados

| Área | Comportamiento | Verificación |
|---|---|---|
| Inicio | Nombre de canción en fila propia; botones debajo. Repertorios en una columna cuando el panel abierto reduce el ancho de tablet. | Nombre largo sin espacios en seis anchos, con panel cerrado y abierto. |
| Panel izquierdo | Cerrado al cargar y al entrar en Inicio, Edición o Estudio. El usuario puede abrirlo mediante herramientas o ajustes. | Creación, navegación, apertura explícita en Inicio y Estudio, regreso y recarga. |
| Tacto y lectura | Campos y controles más cómodos en celulares y tablets. | CSS en 320, 375, 430, 768, 820 y 1024 px; Chrome, sin certificar hardware táctil. |
| Reloj y modelo P0 | Las consultas del reloj no migran canciones ni agregan referencias; validación de IDs, métrica y solapamientos. | Suite automática de compatibilidad y bucles. |
| Minieditor P1A | Crear y ajustar fragmentos de varios compases sin eliminar notas al reducir un rango inválido. | Suite automática y creación desde interfaz. |
| Batería BAT 01–03 | Dos compases continuos, navegación 1–2, 2–3 y 3–4, mapa de instrumentos y limpieza con confirmación/Deshacer. | Pruebas de motor y DOM; navegador: escribir en compás 2, avanzar a 2–3, cancelar limpieza, confirmar y deshacer. |
| PWA | Caché nueva; las rutas ajenas a la aplicación no sustituyen el documento offline. | Cinco pruebas del manejador real de Service Worker. |

La candidata integrada pasa 101 pruebas (`node --test tests/*.test.cjs`). La comprobación en Chrome utiliza un entorno de vista previa con autenticación simulada y datos ficticios; no usa cuentas ni bibliotecas reales. Las fuentes publicables mantienen cloud.js, firebase-config.js y firestore.rules iguales a main. Los archivos de la vista previa simulada no forman parte de la publicación.

## Pendientes y criterio para incorporarlos

| Pendiente | Motivo | Siguiente comprobación |
|---|---|---|
| Portal de evaluadores en el dominio público | El dominio principal usa GitHub Pages; las API D1 del portal requieren Cloudflare. Copiar HTML dejaría el guardado sin su API. | Mantener el enlace funcional de Cloudflare y definir una ruta de alojamiento compatible antes de trasladar el portal. |
| Google y reglas QA de Firebase | Falta lectura y aceptación verificable de reglas activas con cuentas reales. | Emulator y prueba de administrador, autorizado, no autorizado y revocado; comprobar aislamiento y sincronización. |
| Inicial/Free independiente | Motor de cuotas e incentivos aislado; no hay aplicación completa ni cuotas autoritativas integradas. | Integrar UI, persistencia, cuotas de servidor, offline y recuperación de sesiones; prueba completa antes de publicar. |
| Salas, notas avanzadas y progreso compartido | PR #12 conserva dependencias y permisos reales pendientes. | Validación de Firebase, usuarios y sincronización de la sala. |
| Minieditor avanzado | Síntesis opcional, ligaduras complejas, flams/drags, anacrusas completas, exportación e importación musical y tempo progresivo siguen pendientes. | Entregas separadas con sus criterios; no presentar la Fase 1 como terminada. |
| Dispositivos físicos y rendimiento | Chrome a anchos CSS no certifica Safari, iPad/iPhone ni Android, teclado o lector de pantalla. | Probar teclado y giro, VoiceOver/TalkBack, red real y precisión del metrónomo en una sesión prolongada; medir LCP, INP y CLS. |

## Respaldo y publicación

El respaldo es exclusivo de código y configuración técnica, sin canciones, repertorios, listas, cuentas, bases de datos ni secretos. La base verificada y el índice están registrados en el espacio Metriqa Full. Tras publicar, se conserva un incremento con el SHA efectivo y se registra el resultado del despliegue en Control de implementación y pruebas. El sitio público conserva su autenticación Google y su integración actual; esta entrega no despliega reglas Firebase ni traslada datos.
