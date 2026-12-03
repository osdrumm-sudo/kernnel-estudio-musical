# Tutoriales de las secciones del menú

Vista funcional privada solicitada por Oss el 3 de diciembre de 2026: «debes incluir el mismo formato de tutorial para cada parte del menú vertical» y señalar con una flecha el botón del tutorial al entrar por primera vez. La petición autoriza preparar esta ampliación para revisión. La incorporación a la aplicación pública y la aceptación del nuevo SHA continúan pendientes.

## Cómo ver la propuesta

En la prueba privada, pulsa **Ver tutoriales del menú**. Si no hay ninguna canción, este botón prepara un ejercicio ficticio de ocho compases para recorrer los controles. Conserva los ejemplos locales anteriores y no carga Firebase. La aplicación pública sigue igual.

Una flecha señala **Tutorial paso a paso** en el menú. Desde ese botón puedes elegir entre seis guías. Al abrir por primera vez una sección, se señala también su propio botón **Tutorial paso a paso**, situado debajo del título. **Ahora no** cierra el aviso sin iniciar la guía. El botón permanece disponible.

| Sección | Indicaciones | Controles principales |
| --- | --- | --- |
| Biblioteca y repertorios | 6 | Buscar, filtrar, seleccionar, nombre de repertorio, Crear y lista de repertorios. |
| Canción y compases | 9 | Métrica, BPM original, botones de compases y sección con nombre, intervalo y color. |
| Metrónomo y audio | 7 | BPM de práctica, sonido, volumen, cuenta previa, acentos, Reproducir y Detener. |
| Práctica y sesiones | Hasta 12 | Intervalo, repetición, seguimiento, zoom, nombre y guardado de sesión, tema y accesibilidad. |
| Respaldos y papelera | 6 | Respaldo completo, recordatorio, importación, exportaciones selectivas y recuperación. |
| Sincronización Google | 6 | Estado, confirmación remota, guardado, comprobación de cambios, historial y cierre de sesión. |

La guía conserva el fondo atenuado, borde y flecha del recorrido inicial. **Continuar** confirma las casillas y las explicaciones; los botones de creación avanzan tras el guardado local confirmado. Reproducir avanza después de la activación real del reloj y audio; Detener completa esa prueba. Los ejemplos de creación de repertorio, sección o sesión son opcionales y solo se ejecutan mediante los controles elegidos por el usuario.

Las operaciones de importar, exportar, quitar compases, recuperar contenido y cerrar sesión se **explican con sus controles protegidos durante la guía**: no se ejecutan al avanzar. Google aparece desactivado en la demostración, sin consultas, credenciales ni acceso a datos reales.

## Estudio y continuidad

En Estudio solo se muestran las guías de Metrónomo y Práctica. Las sesiones guardadas que no pertenecen a ese modo se omiten y los demás tutoriales requieren salir de Estudio. El menú continúa cerrado al iniciar la aplicación; se abre mediante una acción del usuario o al elegir explícitamente una guía.

El aviso visto, el avance de cada sección y sus finalizaciones se recuerdan **por cuenta en el navegador actual**, separados de las canciones. Salir con × conserva la posición; una guía completada vuelve a comenzar desde el primer paso al repetirla. Cerrar o cambiar la cuenta desconecta las guías y su preferencia local no pasa a otra cuenta.

La sincronización de estos nuevos avisos entre dispositivos no está implementada en esta propuesta; la preferencia del recorrido inicial conserva su adaptador anterior. Safari físico, teclado real y aceptación de Firebase siguen pendientes. No se modificaron reglas, roles ni configuración externa.

## Verificaciones

- **144 pruebas automáticas aprobadas**, incluida separación entre cuentas, avisos únicos, retomado, finalización, validaciones y catálogo sin acciones sensibles de respaldo o Google.
- Navegador Chrome: menú con las seis guías, flecha de primera entrada en Canción, omisión y reapertura sin repetición del aviso.
- Biblioteca: creación de repertorio ficticio; Canción: sección ficticia 1–4 con 12 compases conservados; Metrónomo: 85 BPM, reproducción y detención; Práctica: recorrido en Estudio y guardado de sesión ficticia desde Inicio.
- Respaldos y Google: explicación completa usando Continuar, sin exportar, importar, restaurar ni consultar datos.
- Encuadres CSS 375, 768 y 1024 px: acceso al botón, explicación y flecha; control señalado sin superposición ni desborde horizontal. Esto no certifica dispositivos físicos.

## Criterios para la revisión

| Prioridad | Dónde y cómo revisar | Resultado esperado |
| --- | --- | --- |
| P1 | Ver tutoriales del menú; abrir una sección nueva. | Flecha hacia Tutorial paso a paso, sin comenzar automáticamente. |
| P1 | Ahora no; cerrar y volver a abrir la sección. | No insiste; el botón permite iniciar o retomar cuando se quiera. |
| P1 | Recorrer cada guía con sus casillas, botones y omisiones. | Sigue el control correcto; valida nombres/rangos y conserva el contenido al salir. |
| P0 | Respaldos o Google durante su guía. | Botones sensibles protegidos; no se ejecuta ninguna operación. |
| P1 | Entrar a Estudio y abrir el catálogo. | Solo Metrónomo y Práctica; sin guías de datos o biblioteca en ese modo. |
| P1 pendiente | iPhone/iPad físico: abrir teclado, girar y ampliar texto. | Flecha y explicación visibles; controles alcanzables y salida disponible. |
| P0 antes de integrar | Revisar el SHA completo, alcance y guardado con cuentas de QA autorizadas. | Aceptación de Oss registrada; sin confundir CI o despliegue automático con aprobación. |
