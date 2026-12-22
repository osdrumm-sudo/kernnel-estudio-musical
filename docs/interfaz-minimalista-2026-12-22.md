# Interfaz definitiva de Inicio y Estudio — 22 de diciembre de 2026

Alcance autorizado por OSS: todos los planes, dispositivos y diseños ya disponibles. Los diseños Studio, Flow y Pro continúan restringidos a las cuentas autorizadas; no cambia el acceso al panel administrativo ni al piloto Sketch Visual, Player, Firebase, cuotas o pagos.

- En Estudio, menú ☰ para Inicio, Edición, cambiar repertorio, foco de cuadro de compases, partitura, herramientas, bloqueo táctil y pantalla completa. Secciones ▤ en panel flotante independiente; salto y repetición usan el reloj existente. Ambos parten cerrados y se cierran al tocar fuera o pulsar Escape.
- Se retira la barra de posición. Los compases y nombres de sección continúan disponibles dentro del cuadro central; el control BPM, Reproducir, Detener y Loop permanecen visibles.
- Al iniciar o reanudar el metrónomo en el cuadro de compases, se centra en el espacio útil, excluyendo transporte y Player. Si se elige explícitamente Partitura completa desde el menú, se mantiene su seguimiento previo. En extractos más altos que el área útil se centra la fila de compases; no se recorta contenido.
- En Inicio, selector de diseño (si está autorizado) y Administración dentro de Herramientas. Herramientas solo busca canciones por nombre, sin filtros, lista de repertorios ni ordenación.
- Dentro de cada repertorio desplegado, Organizar temas conserva añadir canción existente, cambiar el orden mediante flechas, quitar una canción de ese repertorio sin borrarla y eliminar el repertorio con papelera. Se utiliza el orden persistente existente, sin migración.
- El tutorial interno del buscador y caché offline se actualizan.

## Validación
Suite Node con datos ficticios: 236 pruebas correctas. Nuevos contratos: menús mutuamente excluyentes, Escape y cierre exterior, centrado, foco explícito de partitura, exclusividad del diseño y cambio de orden aislado por repertorio. Browser real e iPad físico pendientes: no está disponible el ejecutable de Chromium en el entorno de trabajo. No se conecta a Firebase ni se modifican datos reales en las pruebas.

## Prueba de aceptación
1. Abrir Inicio con cuenta normal y administrador: filtro de repertorios eliminado del buscador; el acceso Administración solo aparece en Herramientas de la cuenta autorizada; selector de diseño solo en Inicio.
2. Abrir un repertorio y ordenar con flechas dos canciones; reabrir Inicio y verificar persistencia y que otros repertorios quedan intactos.
3. En Estudio con 3 secciones: comprobar pantalla limpia, dos iconos, saltos de sección, repetición, cambio de BPM y stop. Al iniciar o reanudar, comprobar centrado del cuadro con y sin Player y seleccionar Partitura completa para conservar el seguimiento.
4. Abrir y cerrar los menús en iPad horizontal/vertical, móvil y escritorio; probar diferentes diseños y texto largo. Verificar que no cubren bloqueos táctiles ni se salen del viewport.
5. Recargar PWA y comprobar recursos sin conexión; conservar restricciones de funciones avanzadas y acceso administrativo.
