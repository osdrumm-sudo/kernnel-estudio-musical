# Metriqa · Editor de secciones administrativo · 17 de diciembre de 2026

Decisiones aprobadas: 1A, 2B, 3C, 4A, 5A, 6B, 7B. Aclaración: desplazar solo los límites de las secciones sin mover ni borrar notas; avisar si no hay espacio.

- El menú vertical «Canción y compases» conserva sus controles originales de Edición. Incluye editor de marcas en línea, debajo de la sección elegida; en Estudio muestra únicamente este editor dentro de Ajustes/Herramientas, con los controles deshabilitados mientras el metrónomo reproduce, se inicia o está pausado. Es necesario detenerlo.
- Nombre, color, compás inicial y final editables. Los colores sugeridos de las secciones habituales se mantienen; se pueden modificar. Cancelar descarta el borrador.
- Duplicar copia nombre y color, sugiere un intervalo libre de igual duración y crea un identificador independiente. Si no existe intervalo libre, los límites quedan vacíos para elegir. No se duplica música ni se permite reemplazar la sección original por su propia copia.
- Eliminar pide confirmación y retira únicamente la marca. Compases, notas, pulsos, anotaciones, imágenes, marcadores, modelo del Sketch y audio se mantienen intactos.
- Si cambia la duración, se debe elegir «Modificar solo los límites» o «Desplazar las secciones posteriores». El desplazamiento es la diferencia entre el nuevo y el antiguo compás final; conserva duración y espacios de las marcas siguientes. No se modifica el número de compases ni las anotaciones. Si se excede el final, se muestra un error y no se guarda ningún cambio. Si el movimiento causara nuevas colisiones entre otras marcas, se bloquea; la superposición de la marca editada requiere la confirmación de reemplazo aprobada anteriormente.
- La lista se ordena automáticamente por compás inicial. La barra proporcional muestra todas las secciones, huecos y marcas superpuestas heredadas.
- Guardado local confirmado antes de anunciar éxito y notificar al sincronizador; bloqueo de doble escritura y de reproducción durante el breve guardado; rollback de marcas ante fallo sin sobrescribir otros cambios. Las ediciones confirmadas de secciones se incorporan al punto de retorno del editor cuando el rango es válido para ese punto.
- Actualización de la caché PWA. No se modifican Firestore Rules, publicación pública ni el punto 5 pendiente (seguimiento visual/barra lateral).

Validación local: `node --test tests/*.test.cjs` y comprobación de sintaxis. Pruebas interactivas en iPad y confirmación del despliegue de vista previa administrativa pendientes.
