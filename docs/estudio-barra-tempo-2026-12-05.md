# Controles superiores y tempo · 5 de diciembre de 2026

Autorización: publicar ambos cambios en la aplicación pública. La barra de Estudio se mantiene arriba en reposo, reproducción y pausa en las apariencias clásica y ámbar. Los controles de tacto conservan 44 px y el área de práctica continúa desplazándose. En pantallas horizontales bajas se compacta la barra; los pulsos siguen visibles en la partitura.

Al modificar el BPM original se inicializa también el BPM de práctica al valor nuevo. El usuario puede cambiarlo posteriormente en Estudio o cargar una sesión. Se preservan los BPM ya almacenados para no sobrescribir ajustes deliberados: si una canción antigua conserva 120 BPM por error, usar «Usar BPM original» en los ajustes del metrónomo.

Validación de aceptación: recorrer una canción larga en escritorio, iPad y teléfono, ambas orientaciones y apariencias; iniciar, pausar, detener y reanudar; verificar que la barra permanece visible y no tapa los compases al navegar. Editar BPM a 86, guardar, abrir Estudio, confirmar 86 en pantalla y clic; cambiar a 95, repetir, probar loop y cuenta previa, cambiar de canción y reabrir. Comprobar la actualización PWA sin red. La comprobación en dispositivos físicos queda diferenciada de las pruebas automatizadas.

## Opción C aprobada

Al reabrir Estudio se mantiene el último BPM de práctica guardado por canción. El nuevo botón ↺ con el valor original está junto al ajuste de tempo y se deshabilita si ambos valores coinciden. Restaurar usa el mismo motor que los controles +/−, conserva la posición musical y el loop durante reproducción estable, y guarda el tempo resultante. No modifica el original ni otras canciones. Si se edita explícitamente el BPM original en Edición, se conserva el comportamiento de sincronización aprobado en la entrega anterior.

## Edición directa aprobada

El número de BPM abre un diálogo compacto, con el valor actual seleccionado y teclado numérico compatible. Aplicar utiliza setPracticeBpm; Cancelar o Escape no alteran los datos. Valores fuera de 30–300 BPM se rechazan sin modificar el reloj. Se admiten decimales, como en la configuración existente. Si cambia la cuenta o canción mientras el diálogo está abierto, no se aplica a otra canción. Prueba física pendiente: teclado móvil, giro, edición en reproducción y loop.
