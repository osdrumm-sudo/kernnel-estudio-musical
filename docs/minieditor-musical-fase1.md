# Metriqa Full — Minieditor Musical · Fase 1 (primera entrega)

**Estado:** segunda entrega de la Fase 1: escritura, persistencia y reloj musical compartido integrados; la Fase 1 aún no está completa. La rama de respaldo es respaldo/metriqa-publico-2026-11-24 (commit 623c0fb).

## Incluido en esta entrega

- Núcleo de notación estructurada versión 2, 960 ticks por negra.
- Compases con identificadores estables, métrica heredada y capacidad de representar cambios por secciones.
- Creación explícita de fragmentos rítmicos, melódicos y percusivos, de uno o varios compases, con ajuste de rango sin pérdida de figuras.
- Inserción táctil de notas y silencios con figuras normales y tresillos, dos voces, alturas MIDI y algunos instrumentos de batería.
- Batería: pentagrama tradicional liviano con ventana continua de dos compases. Ritmo y Melodía conservan pentagrama simplificado y cuadrícula sobre los mismos eventos.
- Eliminación de eventos y deshacer de acciones durante la sesión.
- Persistencia dentro de la canción mediante los respaldos JSON y sincronización existentes, sin modificar reglas de Firebase.
- Caché PWA de los nuevos recursos.
- Reloj musical único (`music-clock.js`) para eventos Web Audio, pulsos y cursor: 960 ticks por negra, métrica por compás cuando existe en el modelo y cuenta de entrada que no se repite dentro de loops.
- Programación de clics anticipada con `AudioContext.currentTime`, posición visual interpolada mediante `requestAnimationFrame`, y salto de eventos atrasados después de suspensiones, evitando doble conteo.
- Loop exacto por ticks en el motor; acción «Practicar fragmento» que prepara el intervalo sin iniciar automáticamente el audio.
- Cursor continuo sobre la vista simplificada de fragmento y resaltado simultáneo de figuras activas (sin reproducción sintetizada de notas).
- Pruebas de continuidad 4/4 → 6/8, tresillos, bucles, cuenta de entrada, acentos y 1000 vueltas sin deriva acumulada.
- Cambiar BPM durante reproducción o pausa recalcula el reloj manteniendo la posición musical, sin reiniciar el ejercicio.
- Se bloquea temporalmente agregar o quitar compases en canciones que ya usan música v2, hasta contar con remapeo estructural seguro.
- Protección básica ante la eliminación de un compás con fragmentos enlazados.
- La canción se conserva en formato antiguo hasta que el usuario pulsa «Habilitar Minieditor».

## Deliberadamente no incluido aún

- La reproducción sintetizada de figuras no está incluida (se mantiene como función futura).
- Anacrusas completas, tempo progresivo y edición visual de loops con subdivisiones arbitrarias aún no están incluidos. El motor sí acepta límites exactos y «Practicar fragmento» los utiliza.
- Escritura que atraviese compases, ligaduras, flams, drags y edición compleja.
- Cambios de métrica editables con previsualización desde la interfaz.
- Visor MusicXML, PDF y exportación musical.
- Autorización comercial Free/Full.

**Advertencia:** no interpretar este primer corte como Fase 1 terminada. La visualización del pentagrama es inicial, no produce todavía partitura grabada ni exportable. No se ha desplegado ninguna estructura nueva de Firebase.

## Reglas de compatibilidad

- No migrar automáticamente canciones preexistentes.
- No transformar comentarios antiguos en figuras.
- Mantener temas, repertorios y el protocolo de sincronización actual.
- Almacenamiento musical en tema.musica con schemaVersion 2.
- La sincronización sigue considerando la canción completa como unidad de conflicto.
- Descartar la suposición de que una PWA actualizada equivale a respaldo de datos privados.
- Antes de publicación: ejecutar pruebas, comprobación sintáctica y revisión de los cambios.

## Siguientes entregas de la Fase 1

1. Selección editable de límites de práctica por subdivisión desde la interfaz; los fragmentos de varios compases ya están implementados.
2. Edición estructural segura de compases, validaciones y pruebas de recuperación.
3. Integración visual de dos compases de anticipación y panel fijo de Estudio.
4. Pruebas reales de Safari/iPad, dispositivos Windows y sincronización con cuentas de prueba.

La publicación en main debe hacerse únicamente tras verificar CI. Las pruebas automatizadas no sustituyen a las pruebas en dispositivos reales.


## Entrega BAT 01 a BAT 03 del 30 de noviembre de 2026

Implementada sobre `integration/minieditor-p0-p1` (`2de7488`), sin publicar. No cambia Firebase ni el portal de evaluadores. La aceptación visual en dispositivos reales y la sincronización real siguen pendientes.

- **BAT 01:** dos compases en un solo pentagrama continuo de cinco líneas; Anterior/Siguiente desplazan uno (1–2, 2–3, 3–4). Al final se conserva el último par; un fragmento de un compás muestra solo ese compás. La ventana se limita al fragmento seleccionado. No se duplican ni trasladan eventos al navegar. Los cambios métricos conservan la duración real de cada compás.
- **BAT 02:** «Limpiar tablatura» confirma nombre, número de figuras y compases afectados. Limpia todos los eventos del fragmento, incluidos los no visibles, conserva su identidad/límites/metadatos y los otros fragmentos. Cancelar no guarda; Deshacer restaura usando el historial de sesión existente. Se usa `saveSoon` y el protocolo de guardado vigente; no se certifica Firebase por una prueba JSON.
- **BAT 03:** mapa fijo documentado abajo, sin personalización en esta entrega. Instrumento/figura/voz se seleccionan en los controles; tocar una posición escribe en cualquiera de los dos compases. Tocar una nota o su entrada en la lista la elimina. Platillos usan cruz y tambores cabeza oval, con plicas por voz y banderas según duración; tresillos se identifican con 3. No es todavía grabado editorial completo ni exportación musical.
- Estudio mantiene lectura, navegación y loop; cursor y resaltado leen el reloj central. No se añade otro metrónomo.
- La caché PWA cambia de versión para servir el editor actualizado en un futuro despliegue autorizado.

### Mapa instrumental fijo

Se numera cada media separación entre líneas desde la línea superior (paso 0); las cinco líneas son pasos 0, 2, 4, 6 y 8. Es la convención elegida para esta entrega, no un mapa configurable por canción.

| Instrumento | ID existente | Paso | Posición | Cabeza |
|---|---|---|---|---|
| Platillo crash | crash | -2 | Línea adicional sobre el pentagrama | Cruz |
| Hi-hat | hihat | -1 | Espacio sobre la línea superior | Cruz |
| Platillo ride | ride | 0 | Línea superior | Cruz |
| Tom agudo | rack-tom | 2 | Segunda línea desde arriba | Oval |
| Caja | snare | 3 | Espacio entre segunda y tercera línea | Oval |
| Tom de piso | floor-tom | 6 | Cuarta línea desde arriba | Oval |
| Bombo | kick | 7 | Espacio entre cuarta y quinta línea | Oval |

Pruebas automatizadas: navegación y extremos, métricas mixtas y rangos parciales, aislamiento de fragmentos al limpiar, persistencia JSON, cancelación/confirmación/Deshacer mediante los controladores reales, cursor y bloqueo de escritura en Estudio, conservación de Ritmo y Melodía. Las pruebas DOM usan un entorno simulado y no sustituyen Safari/iPad, Windows ni Firebase real.
