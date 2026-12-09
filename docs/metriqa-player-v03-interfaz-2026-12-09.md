# Metriqa Player V0.3 — interfaz minimalista administrativa

Fecha de incorporación al repositorio: 2026-12-09. Alcance: únicamente presentación y navegación del reproductor integrado, sin modificar la autorización administrativa ni el modelo de datos.

- Barra inferior compacta adaptable: canción, progreso, reproducción/pausa, detener, ±5 segundos y accesos directos a velocidad, loop A/B, marcadores, archivo y Más.
- Panel contextual desplegable: controles originales reutilizados, sin duplicar elementos ni alterar sus manejadores; almacenamiento y respaldos agrupados en Archivo.
- Se conserva la base IndexedDB `metriqa-player-full-v02:<UID>` y las claves por canción. No hay migración de datos ni modificación de Firebase. El metrónomo sigue siendo independiente.
- Se conserva la vista entre Edición y Estudio y se detiene/cierra al cambiar canción o cuenta. La caché PWA se actualiza a V0.3; esto no borra IndexedDB.
- Pruebas pendientes en dispositivo real: altura y ajuste a móvil/iPad, paneles, selección de archivo, recuperación de audio anterior y uso simultáneo del metrónomo. No eliminar datos del sitio para actualizar.

## V0.4 — plegado manual completo (2026-12-09)

- Al entrar a Edición/Estudio o cambiar de canción, el reproductor administrativo inicia plegado, con un encabezado de 44 px y el estado de audio asociado o no asociado.
- El usuario despliega o retrae todo el módulo mediante ese encabezado; las herramientas contextuales conservan sus controles originales. Plegar no elimina el iframe ni llama a shutdown, por lo que no se ordena detener el audio ni se pierden ajustes.
- La autorización administrativa, el esquema IndexedDB por cuenta/canción y el metrónomo permanecen intactos. Se versiona la caché a V0.4.
- Verificación requerida en iOS/iPadOS y escritorio: entrar con/sin archivo; desplegar; reproducir y plegar; reabrir manteniendo posición, velocidad y loop; navegar entre Edición y Estudio; comprobar que no se muestra para Free. No borrar datos del sitio.
