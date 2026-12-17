# Metriqa · bloqueo táctil y seguimiento en Estudio

Decisiones aprobadas por Oss, 17-12-2026: fuentes seleccionables (clic, audio o ambos), toque corto Play/Stop, mantener 0,7 s para volver al inicio, reanudar desde compás detenido con preparación, mantener candado 1 s para desbloquear y desplazamiento suave por renglón ligeramente encima del centro.

## Comportamiento
- Candado en el transporte, exclusivamente en Estudio. La capa modal es transparente y bloquea navegación, edición, ajuste de BPM, reproductor, gestos de arrastre y clics subyacentes. Conserva el seguimiento automático si está activado. El candado de desbloqueo tiene alternativa de teclado accesible.
- El selector deshabilita las fuentes no disponibles: clic requiere BPM; audio requiere Player autorizado, tema con fichero local preparado y dispositivo compatible. En teléfonos se mantiene la política sin Player.
- Un toque inicia o detiene las fuentes elegidas. Si se eligen ambas y una está reproduciendo, se detienen ambas. La selección de fuente no afecta a la otra. No se sincronizan la música y el metrónomo.
- Al detener el clic se selecciona el compás activo (o el compás de partida en la preparación); al reiniciar se oye un compás preparatorio (cuatro pulsos en 4/4). El audio conserva su segundo exacto. Mantener restablece el compás 1 y/o el segundo cero; en caso de loop, vuelve al tema completo para el clic y desactiva el loop del audio si impide volver a cero. La selección de un compás desde un fragmento preciso deja el modo de fragmento.
- El seguimiento apunta al 40% del área entre el transporte y la barra del Player, con desplazamiento suave solo al cambiar de renglón real; si falta recorrido vertical, reserva espacio al final. Respeta la opción de desplazamiento automático y movimiento reducido.
- Actualización de caché para uso offline sin cambiar el formato de datos. No se publica en main.

## Pruebas de aceptación manual (pendientes)
1. En iPad Safari, abrir tema 4/4 con BPM y al menos 32 compases; activar clic. Tocar sobre un control visible: debe iniciar el clic, sin activar el control. Detener en un compás posterior; tocar de nuevo: cuatro pulsos de preparación y reinicio en ese compás.
2. Con reproducción activa, mantener 0,7 s: detener y seleccionar compás 1; tocar: preparación y compás 1. Arrastrar: no reproducir. Toque breve en candado: no desbloquear; mantener 1 s: desbloquear sin cambiar el estado de reproducción.
3. Adjuntar un archivo propio en Player Full; con audio solo, iniciar/detener/reiniciar: conservar posición temporal, no modificar clic. Mantener: segundo cero. Con ambos: activar y detener ambos; comprobar que no hay sincronización implícita.
4. Probar fuente no disponible, teléfono, navegación por teclado, cambio de cuenta, zoom, orientación y pantalla completa.
5. Durante reproducción, el renglón activo debe permanecer ligeramente por encima del centro si seguimiento está habilitado. No desplazar cada pulso. Comprobar renglón que se divide en dos en móvil y último renglón.
6. Sin conexión, recargar tras instalar PWA y repetir clic y gestos.

Validación de código: pruebas Node, sintaxis, contrato modal/Player y caché. El ejecutable Chromium disponible no tenía binario funcional en el entorno de desarrollo; no se ha realizado prueba visual ni de audio real.
