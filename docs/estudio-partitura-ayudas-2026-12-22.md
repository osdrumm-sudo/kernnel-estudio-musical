# Metriqa · Partitura completa y ayudas de Estudio

Cambio definitivo autorizado por OSS el 22 de diciembre de 2026 para todos los diseños y cuentas activas en la aplicación compartida.

## Uso
1. Abre una canción en Estudio. Debajo del transporte permanece la partitura completa.
2. Abre el icono del menú de Estudio. En **Ayudas de estudio** elige Tema completo, la sección actual (si existe) o el compás actual. La sección y el compás se identifican al abrir el menú para no cambiar el destino mientras corre el metrónomo.
3. Marca/desmarca **Mostrar anotaciones e imágenes** o **Mostrar Metriqa Sketch** (solo en dispositivos y cuentas con módulos Sketch disponibles). La casilla mixta indica que parte del alcance está visible y parte oculta.
4. Vuelve a marcar la opción para recuperar el contenido. Mostrar/ocultar tema completo reemplaza excepciones anteriores de esa ayuda; elegir sección aplica al rango de compases de la sección en ese momento.

La regla por compás se almacena en `estudio.studyAids`, se incluye en el mecanismo existente de guardado/sincronización y no borra datos. Las canciones antiguas muestran todas las ayudas por defecto. La notación musical, métrica, nombres, marcas, colores de pulso, cursor, reproducción y loops conservan su comportamiento. Edición conserva todas las notas y recursos incluso aunque no se muestren en Estudio. Esta entrega no amplía el piloto Sketch Visual administrativo ni habilita módulos avanzados en teléfonos.

## Verificación
- Pruebas Node de preferencias, independencia por canción, alcances, recuperación, persistencia JSON, ausencia del módulo redundante, permisos, Sketch actual/anticipado, navegación, reloj y caché.
- La comprobación visual real en Safari/iPad y Cloudflare queda pendiente (el binario Chromium local no está instalado).

## Ajuste aprobado tras la evaluación en iPad (22/12/2026)
- Menú de Estudio: título continuo, área desplazable sin recortes y posición dentro del viewport visual.
- Anotaciones: desaparece el botón «Nota». Mostrar las ayudas despliega el texto íntegro debajo de los pulsos del compás de origen; los comentarios de pulsos llevan su número. El compás crece según el contenido, sin truncar texto. Ocultar la ayuda no borra datos y sigue aplicando el alcance guardado anteriormente.
- Se conserva SV, el acceso a la ampliación manual de imágenes, el cursor musical (limitado ahora a las figuras cuando no hay pentagrama), el metrónomo y los loops. El texto ya no aparece como ventana flotante automática.
