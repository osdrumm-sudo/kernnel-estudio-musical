# Metriqa · versión administrativa · 14 de diciembre de 2026
Decisiones aprobadas: C/B/C/A. No publicar en main sin validar.
- Listado de canciones compacto, sin fecha visible; fechas y revisiones internas intactas. Controles táctiles de 44 px y modo accesible de 48 px.
- Reconciliación automática de cambios de una sola versión y de revisiones remotas con idéntico contenido. Para cambios incompatibles, Resolver versiones: seleccionar original o copia; la copia reemplaza el contenido conservando el ID de la original. Se archiva por tombstone con historial de 20 revisiones. No se resuelve sin conexión, cuando falta la original, si la copia está asociada a un repertorio o si las revisiones cambiaron durante la operación. Si falla después de escribir la original, se conserva la copia y se revalida. Las copias idénticas permiten archivar sin elegir.
- Avisos tutoriales: controles visibles, recorte de anclas al viewport y contenedores scroll, recálculo en desplazamiento y orientación, supresión de flechas sin espacio. Revisar recorrido completo en PC y Safari iPad.
- Anotaciones automáticas en zona reservada de la barra de estudio: comentarios de compás y pulso, imágenes adjuntas; compás actual y siguiente, cierre al pasar el compás anotado; muestra ambos si son consecutivos. Respeta loop, sin anticipar fuera de rango. Consulta manual conserva ventana original.
- PWA: nueva versión de caché. Se mantienen exclusiones de Player y Minieditor en celular.
Pruebas: ejecutar node --test tests/*.test.cjs; verificar en PC/iPad tamaño y orientación, tutorial completo (incluidos diálogos), notas consecutivas, imagen+texto, loop, salto, parada, y conflicto con dos equipos reales. No se modifican reglas de Firebase.


### Información de canción bajo demanda (14 de diciembre de 2026)
- Icono ⓘ en cada canción de Inicio: abre un diálogo sin navegar, con fecha y hora de última modificación de la revisión visible o aviso de fecha no disponible. La fecha no vuelve a ocupar una fila permanente.
- Se distingue la revisión sincronizada de cambios locales pendientes mediante el hash existente; no se altera el mecanismo de sincronización ni el formato de datos. Caché PWA actualizada. Validación física en PC/iPad y despliegue pendientes.
