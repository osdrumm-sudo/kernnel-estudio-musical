# Primeros pasos de Metriqa

Segunda versión funcional en revisión privada, 3 de diciembre de 2026. Oss eligió atenuar el resto de la pantalla, destacar el control exacto con borde y flecha, y usar avance mixto: Continuar después de las casillas y avance automático tras el botón correcto. Basada en `main` a14f7742462c6a8dbd81133bf32fabb0f8e86be0; no incorpora el rediseño ni el avance por pasajes del PR 32. Implementación solicitada por Oss: «Perfecto, realiza una primera version funcional, xfa». Esta solicitud autoriza preparar y probar el recorrido; la aceptación de este commit y su publicación general continúan pendientes.

## Cómo utilizarlo

En una cuenta nueva con biblioteca vacía, una bienvenida permite **Comenzar** o **Ahora no**. Los cuatro pasos usan la aplicación real:

1. En Inicio, escribe un nombre y pulsa **Crear repertorio**. Espera a que se guarde.
2. Pulsa **Ir al control** o **Crear tema** en ese repertorio. Escribe título, compases y métrica; guarda el tema.
3. La guía abre Estudio y los ajustes de Metrónomo. Escribe los **BPM de práctica** en la casilla señalada y pulsa **Continuar**; confirma el guardado local y cierra las herramientas. No es obligatorio cambiar un valor que ya sea correcto.
4. Pulsa **Reproducir** y después **Detener** siguiendo la flecha. Puedes continuar sin probar sonido. Para Loop, la guía señala **Loop**, **Desde compás**, **Hasta compás** y **Activar loop**, por separado; también puedes dejarlo para después. **Finalizar** retira el recorrido junto a la partitura completa.

Cada instrucción señala un único campo o botón real: fondo atenuado, borde dorado y flecha; no se crean controles musicales duplicados. En las casillas se pulsa **Continuar**; las acciones de creación esperan el guardado confirmado y Reproducir espera la activación real del audio. Las casillas vacías y los rangos inválidos no permiten avanzar. La flecha se recoloca al desplazarse, cambiar de tamaño o reducirse el área visible; en ventanas de Loop la explicación continúa junto al campo.

El botón **×** permite salir sin borrar contenido. Para volver, abre **Herramientas → Ayuda → Primeros pasos**. **Volver a recorrer** reinicia solo la explicación; puedes reutilizar un repertorio y una canción existentes. Si los eliminaste, se vuelve al paso donde falta contenido. El menú de herramientas conserva su inicio cerrado; se abre durante la explicación solo tras una acción explícita.

En la demostración privada, **Probar guía paso a paso** repite el recorrido aunque ya lo hayas completado. Comienza vacía, conserva únicamente los ejemplos que escribas en ese dispositivo y ofrece **Restablecer prueba**. No inicia Google ni consulta Firebase. No uses datos personales en esta prueba.

## Guardado por cuenta

La aplicación candidata prepara un documento de preferencias en `users/{uid}/kernnelSnapshots/onboarding-v1/parts/state`, reservado a esta guía y amparado por las reglas versionadas actuales para el propietario. No modifica las reglas. No sobrescribe el perfil visible, el puntero de respaldo `kernnelSaves/latest` ni los fragmentos de canciones. Campos: versión, bienvenida vista, paso confirmado y fecha de actualización; no guarda títulos ni contenidos musicales.

El caché local separa cada UID. Las transacciones combinan el progreso entre equipos sin hacerlo retroceder; errores o desconexión se muestran como sincronización pendiente. La bienvenida automática espera la biblioteca inicial y una lectura confirmada por servidor de las preferencias; a las cuentas con contenido previo solo se les ofrece la guía desde Ayuda. Cerrar sesión o perder autorización desconecta el recorrido y descarta callbacks tardíos.

## Lista para evaluadores

| ID | Prioridad | Dónde y cómo revisar | Resultado y aprobación |
| --- | --- | --- | --- |
| PP01 | P1 | Prueba privada vacía: abrir y pulsar Comenzar | Bienvenida accesible; aparece paso 1 sin crear datos automáticamente. Verificado en navegador. |
| PP02 | P1 | Inicio → Crear repertorio; después Crear tema con 12 compases ficticios | Pasos 1 y 2 avanzan tras guardado confirmado; canción queda en el repertorio correcto. Verificado. |
| PP03 | P1 | Etapa Tempo: escribir 80 en BPM de práctica y pulsar Continuar | Conserva 12 compases y 80 BPM; cierra ajustes y señala Reproducir. Verificado. |
| PP04 | P1 | Paso 4 → Finalizar; recargar | Desaparece la guía y no reaparece sola. La partitura sigue disponible. Verificado. |
| PP05 | P1 | Restablecer prueba → Ahora no; recargar | No vuelve a aparecer automáticamente; no crea contenido. Verificado. |
| PP06 | P1 | Probar guía paso a paso o Herramientas → Ayuda → Volver a recorrer | Puede repetir y reutilizar contenido; no duplica repertorios/canciones. Verificado. |
| PP07 | P1 | Tamaños CSS 375, 768 y 1024 px; abrir Ayuda y seguir campos, botones y casillas del diálogo Loop | Controles accesibles, sin desborde horizontal; la explicación no cubre el control señalado. Verificado en Chrome mediante encuadres; Safari/iPad físico pendiente. |
| PP08 | P0 | Pruebas automáticas de fallo de guardado al crear repertorio o canción | No marca pasos completados si falla el guardado. Aprobado automáticamente. |
| PP09 | P0 | Pruebas automáticas de cambio de UID, callback tardío, revocación y transacción | Otra cuenta no hereda la guía y una transacción revocada no escribe. Aprobado con adaptadores ficticios. |
| PP10 | P1 | Pruebas automáticas offline y guardados concurrentes | Conserva avance local, comunica pendiente y reintenta al reconectar; no retrocede. Aprobado automáticamente. |
| PP11 | P0 | QA autorizado posterior: misma cuenta de prueba en dos dispositivos | Omitir/completar en uno y abrir el otro conserva el progreso con confirmación del servidor; otra cuenta permanece aislada. Pendiente, bloquea publicación general. |
| PP12 | P1 | Safari en iPhone e iPad físico: teclado, zoom de texto, Escape/salida, retomado | Todos los controles utilizables y salida sin perder ediciones. Pendiente. |

Verificación realizada: **134 pruebas Node aprobadas**, comprobación de sintaxis y flujo completo en navegador con biblioteca ficticia. La guía añade aproximadamente 31,3 kB de fuente (10,0 kB comprimidos en conjunto), sin dependencias ni recursos multimedia. No hubo lecturas o exportaciones de datos de producción ni cambios en Firebase, DNS, permisos, ramas de origen o despliegues de la aplicación principal.

## Comprobación de la guía visual

Se completaron las indicaciones separadas para nombre y creación del repertorio, Crear tema, título, compases, métrica, creación de la canción, BPM de práctica, Reproducir, Detener, Loop, inicio, final, Activar loop y Finalizar. El error de título vacío conserva el campo; la salida retira flecha, oscurecimiento y atributos temporales.

En Chrome se revisaron tamaños CSS de 375, 768 y 1024 px; el diálogo Loop también a 400 px de alto para comprobar el área reducida. Esto no certifica el teclado de Safari físico. El avance persiste por etapa, como en la primera versión; al retomar una etapa se repasan sus campos. No se borran preferencias anteriores.

## Condiciones para incorporar a la plataforma

Oss revisa esta primera versión y aprueba el SHA y alcance concreto. Antes de publicar para usuarios generales se deben superar PP11 y PP12 y registrar su aceptación; la CI y la publicación de la demostración no son aprobación humana. El respaldo incremental solo incorpora el commit tras cumplir la evidencia de aprobación exigida; crear una rama o un PR no la sustituye.
