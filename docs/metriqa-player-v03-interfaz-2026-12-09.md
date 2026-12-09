# Metriqa Player V0.3 — interfaz minimalista administrativa

Fecha de incorporación al repositorio: 2026-12-09. Alcance: únicamente presentación y navegación del reproductor integrado, sin modificar la autorización administrativa ni el modelo de datos.

- Barra inferior compacta adaptable: canción, progreso, reproducción/pausa, detener, ±5 segundos y accesos directos a velocidad, loop A/B, marcadores, archivo y Más.
- Panel contextual desplegable: controles originales reutilizados, sin duplicar elementos ni alterar sus manejadores; almacenamiento y respaldos agrupados en Archivo.
- Se conserva la base IndexedDB `metriqa-player-full-v02:<UID>` y las claves por canción. No hay migración de datos ni modificación de Firebase. El metrónomo sigue siendo independiente.
- Se conserva la vista entre Edición y Estudio y se detiene/cierra al cambiar canción o cuenta. La caché PWA se actualiza a V0.3; esto no borra IndexedDB.
- Pruebas pendientes en dispositivo real: altura y ajuste a móvil/iPad, paneles, selección de archivo, recuperación de audio anterior y uso simultáneo del metrónomo. No eliminar datos del sitio para actualizar.
