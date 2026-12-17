# Metriqa · Estudio sin barra fija izquierda · 17 de diciembre de 2026

Aprobación de Oss: ocultar en Estudio el rectángulo vertical de navegación del extremo izquierdo (Inicio, Edición, Estudio, ajustes), en todos los dispositivos. Distinguirlo del panel de herramientas desplegable.

- Reglas CSS limitadas a `body.app.study` para la navegación fija `.design-rail`. Sin cambios en Inicio ni Edición: al salir de Estudio se retira la clase y se recuperan las reglas anteriores.
- Márgenes horizontales simétricos en tamaños grandes y compactos, apariencia ámbar y clásica, contemplando áreas seguras de pantallas con muesca y orientación horizontal; la vista ampliada mantiene márgenes nulos. No se oculta `.sidebar` ni se alteran los controles superiores o la partitura.
- Navegación superior, herramientas y edición de secciones con clic detenido conservadas.
- Caché y URL de CSS actualizadas; no cambia el reloj musical ni los datos.
- Gestos táctiles y nuevo seguimiento del compás se mantienen por definir. Los controles Play/Detener y doble Detener del transporte conservan su comportamiento hasta aprobar las nuevas interacciones.

Validación automatizada: `node --test tests/*.test.cjs`. Validación de diseño en PC, iPad y teléfono físicos pendiente. Integración solo en rama administrativa.
