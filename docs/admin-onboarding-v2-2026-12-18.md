# Metriqa · Laboratorio de Inicio y encuesta V2
Aprobación de Oss: 18/12/2026, implementar el módulo aprobado exclusivamente en la sesión de administrador.

## Acceso y recorrido
Administración → Inicio y encuesta → Abrir laboratorio. Los modelos A (personalización rápida), B (práctica inmediata) y C (híbrido) se mantienen navegables, con C seleccionado inicialmente. Se cierra con «Volver a Administración». No reemplaza el Inicio ni el tutorial existente, ni obliga a responder la encuesta.

## Separación y seguridad
El controlador sólo habilita el laboratorio cuando cloud.js proporciona UID y guardia de sesión administrativa verificada. El documento de prueba se monta bajo demanda en iframe de origen opaco (sandbox allow-scripts, sin allow-same-origin), pide inicio al padre y conserva un perfil de prueba por modelo y UID mediante mensajes con origen, ventana y canal comprobados. No recibe el UID ni datos musicales reales, no usa Firebase ni el motor de sincronización y no se precarga sin conexión. El acceso directo al documento presenta un aviso, no el recorrido; como aplicación estática, el código no es información confidencial. Si cambia la sesión o se corta la conexión, el iframe se desmonta. No se inicia la demostración si el transporte real está reproduciendo. No se cambian reglas ni permisos Firebase.

## Pruebas
- Cuenta normal y recepción offline: menú oculto; no se crea el iframe.
- Administrador validado: los tres modelos, evaluación de conocimientos voluntaria, perfil editable, metrónomo, secciones y loop de 12 compases originales.
- Cambio de cuenta/fin de sesión: se cierra módulo y se descartan mensajes tardíos.
- Volver a Administración: desmonta iframe y detiene el audio de prueba.
- iPad/Safari: comprobar navegación, orientación, sonido y ausencia de superposición en el dispositivo real.
- PR 53 (corrección de avisos) no forma parte de esta integración.
