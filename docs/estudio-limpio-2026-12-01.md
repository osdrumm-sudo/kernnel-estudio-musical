# Estudio limpio y colores de los pulsos · 1 de diciembre de 2026

## Decisiones aprobadas

Oss eligió 1B (colores de los pulsos), 2A (abrir partitura completa al entrar en Estudio), 3B (quitar solo el módulo Estructura del tema). Además pidió quitar los cuadros Compás actual y Pulso/acento, conservar herramientas cerradas al iniciar y desplegar el minieditor únicamente con un botón. Se mantiene Sección actual y sus datos en Edición.

## Resultado y criterios

| Cambio | Dónde y cómo comprobarlo | Resultado esperado | Validación |
|---|---|---|---|
| Colores de pulso | En Edición, pulsar una figura, elegir Rojo/Naranjo/Amarillo/Verde/Azul y Guardar; recargar y entrar en Estudio. | La franja conserva el color elegido en ese pulso y los demás conservan sus datos. Funciona en clásica clara/oscura y ámbar. | Cuatro pruebas de colores y recorrido Chrome con datos ficticios; selección Azul guardada y recuperada tras recarga. |
| Color durante práctica | Reproducir una canción con pulsos coloreados y detenerla. | La señal de color permanece al mostrar la posición de reproducción; no depende solo de un fondo tenue. | Colores calculados de las cinco señales visibles comprobados en Chrome. |
| Partitura prioritaria | Entrar en Estudio, ocultar la partitura y salir/volver. | Abierta al entrar y situada antes de los recursos adicionales. Puede ocultarse temporalmente. | Prueba automática y posiciones visuales comprobadas. |
| Pantalla despejada | Entrar en Estudio. | No existen el módulo Estructura del tema ni los cuadros Compás actual y Pulso/acento. Sección actual se conserva. | DOM y visibilidad comprobados. |
| Minieditor a petición | Abrir Edición o Estudio y pulsar Abrir minieditor; cerrar o salir y volver. | Solo el botón aparece inicialmente. Desplegar/cerrar no cambia notas ni habilita automáticamente notación v2; Estudio conserva lectura. | Dos regresiones nuevas y pruebas BAT; comprobación de apertura desde interfaz. |
| Herramientas | Al cargar, tras cambiar de vista y al recuperar una página de la caché de navegación. Abrir después herramientas en Estudio. | Cerradas por defecto; en Estudio solo Metrónomo y audio y Práctica. Sin biblioteca, edición de canción, respaldos, sincronización, administración ni sesiones guardadas. | Chrome en pantalla pequeña y tablet; nuevos inicios y recarga comprobados. |
| Encuadre | Clásica y ámbar a 320, 375, 768, 820 y 1024 px CSS. | Partitura abierta, editor/herramientas cerrados, cinco señales de color y ausencia de desbordamiento horizontal de la página. | Diez escenarios de Chrome; también ambas vistas QA a 1024 px. |

## Alcance técnico y límites de verificación

La fuente pública parte de main 572f83ee2419b14689d398a9cf65f7d0759b16e3. La versión QA se alinea con esa integración y las mismas correcciones visuales, conservando sus archivos de autenticación, reglas, funciones/API D1, bindings y la restricción administrativa OSS. El reloj y la biblioteca musical mantienen sus contratos. La nueva caché de recursos recoge la hoja study-mode.css.

Pruebas de la candidata: 107 en público y 166 en QA. La prueba de navegador usa autenticación simulada y datos ficticios; estos archivos de vista previa no se publican. La aceptación en Safari/iPad físico, VoiceOver y datos Firebase reales sigue pendiente. No se afirma una certificación de rendimiento o precisión musical por estas pruebas.

## Respaldo

Cada cambio aprobado se incorpora a la cadena de código e integraciones después de verificar recuperación. No se exportan canciones, temas, repertorios, listas, cuentas, bases de datos ni secretos. Los SHA efectivos, CI, despliegues y el recibo del incremento se registran en Control de implementación y pruebas y en la página de respaldo de Metriqa Full.
