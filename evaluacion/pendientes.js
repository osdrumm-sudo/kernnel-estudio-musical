/* Metriqa QA · catálogo derivado de hoja de ruta y PR abiertos. */
(function(root){'use strict';
const items=[
  {
    "id": "F-M01",
    "version": "full",
    "group": "Motor musical y estructura",
    "priority": "P0",
    "source": "https://github.com/osdrumm-sudo/kernnel-estudio-musical/pull/21",
    "title": "Integridad del modelo musical v2",
    "criteria": "Evitar IDs duplicados, referencias huérfanas y solapamientos incompatibles.",
    "review": {
      "where": "Aplicación Full de pruebas → Edición → Minieditor Musical y copia JSON exportada",
      "preparation": "Requiere al administrador o a una persona técnica con acceso al entorno de pruebas.",
      "steps": [
        "Crea dos fragmentos en una canción ficticia y escribe figuras en ambos; guarda y vuelve a abrir la canción.",
        "La persona técnica revisa la copia JSON: los identificadores son únicos y cada figura apunta a un compás existente. Intenta un solapamiento inválido y comprueba que se rechaza."
      ],
      "kind": "technical",
      "note": ""
    }
  },
  {
    "id": "F-M02",
    "version": "full",
    "group": "Motor musical y estructura",
    "priority": "P0",
    "source": "https://github.com/osdrumm-sudo/kernnel-estudio-musical/pull/21",
    "title": "Integración de correcciones PR #21",
    "criteria": "Revisar diferencias y regresión al fusionar sin romper canciones.",
    "review": {
      "where": "GitHub → repositorio kernnel-estudio-musical → PR #21 y Actions",
      "preparation": "Requiere al administrador o a una persona técnica con acceso al entorno de pruebas.",
      "steps": [
        "El administrador identifica el commit de la aplicación que se está probando y comprueba si contiene las correcciones del PR #21.",
        "Revisa las pruebas de ese mismo commit y abre una copia de una canción anterior. Si el PR aún no está integrado en esa versión, registra el bloqueo."
      ],
      "kind": "technical",
      "note": ""
    }
  },
  {
    "id": "F-M03",
    "version": "full",
    "group": "Motor musical y estructura",
    "priority": "P0",
    "source": "https://github.com/osdrumm-sudo/kernnel-estudio-musical/pull/21",
    "title": "Reloj musical único",
    "criteria": "Metrónomo, cursor y transporte sincronizados; clic audible en celular con sonido y volumen activados.",
    "review": {
      "where": "Full → Estudio → engranaje → Metrónomo y audio; Reproducir, Pausar y Detener",
      "preparation": "Usa la URL de la aplicación de pruebas y una canción ficticia; el formulario no sustituye el acceso a la aplicación.",
      "steps": [
        "En un celular o iPad real elige Clic clásico y volumen mayor que cero; sube el volumen multimedia. Pulsa Reproducir en una canción ficticia a 80 y 120 BPM. Compara clic, acento y pulso visual.",
        "En iPhone repite con silencio lateral activo y desactivado; prueba altavoz y audífonos. Pausa, reanuda y detén: no deben quedar clics ni duplicarse. Si falla el arranque, debe aparecer un aviso y el reloj no debe avanzar.",
        "Cambia de aplicación o bloquea y vuelve. Si el audio fue interrumpido, pulsa Reanudar: debe conservar posición. Registra dispositivo, navegador, sistema y salida de audio."
      ],
      "kind": "app",
      "note": ""
    }
  },
  {
    "id": "F-M04",
    "version": "full",
    "group": "Motor musical y estructura",
    "priority": "P0",
    "source": "https://github.com/osdrumm-sudo/kernnel-estudio-musical/pull/21",
    "title": "Métricas 3/4, 4/4 y 6/8",
    "criteria": "Revisar cambios de métrica, pulso compuesto y acentos.",
    "review": {
      "where": "Aplicación Full de pruebas → Edición → Canción y compases → Métrica",
      "preparation": "Usa una canción ficticia y comprueba primero qué controles aparecen en esta versión.",
      "steps": [
        "Crea tres canciones ficticias, una en 3/4, otra en 4/4 y otra en 6/8, antes de habilitar el minieditor. Reproduce cada una.",
        "Cuenta los clics y revisa los acentos: actualmente el clic de 6/8 corresponde a cada corchea. Si no hay control de cambio de métrica por sección, registra esa parte como bloqueada."
      ],
      "kind": "partial",
      "note": ""
    }
  },
  {
    "id": "F-M05",
    "version": "full",
    "group": "Motor musical y estructura",
    "priority": "P0",
    "source": "https://github.com/osdrumm-sudo/kernnel-estudio-musical/pull/21",
    "title": "BPM original y BPM de práctica",
    "criteria": "La velocidad de práctica no altera la original ni salta tiempos.",
    "review": {
      "where": "Edición → Canción y compases → BPM original; Estudio → Metrónomo y audio → BPM de práctica",
      "preparation": "Usa la URL de la aplicación de pruebas y una canción ficticia; el formulario no sustituye el acceso a la aplicación.",
      "steps": [
        "Establece 120 como BPM original y 80 como BPM de práctica. Reproduce y cambia solo el valor de práctica a 90.",
        "Regresa a Edición y vuelve a abrir la canción: comprueba que el original sigue en 120 y no hubo saltos de posición al ajustar la práctica."
      ],
      "kind": "app",
      "note": ""
    }
  },
  {
    "id": "F-M06",
    "version": "full",
    "group": "Motor musical y estructura",
    "priority": "P0",
    "source": "https://github.com/osdrumm-sudo/kernnel-estudio-musical/pull/21",
    "title": "Pausa, reanudación y búsqueda",
    "criteria": "Sin clics residuales ni pulsos duplicados.",
    "review": {
      "where": "Aplicación Full de pruebas → Estudio → Reproducir/Pausa, Detener e Ir a compás",
      "preparation": "Usa la URL de la aplicación de pruebas y una canción ficticia; el formulario no sustituye el acceso a la aplicación.",
      "steps": [
        "Inicia reproducción, pausa a mitad de un compás y reanuda. Escucha si queda algún clic después de pausar.",
        "Detén, usa Ir a compás para elegir otro y vuelve a reproducir; anota clics dobles, saltos o cambios de posición inesperados."
      ],
      "kind": "app",
      "note": ""
    }
  },
  {
    "id": "F-M07",
    "version": "full",
    "group": "Motor musical y estructura",
    "priority": "P0",
    "source": "https://github.com/osdrumm-sudo/kernnel-estudio-musical/pull/21",
    "title": "Loop exacto por subdivisión",
    "criteria": "Inicio y término rítmicos exactos, incluso tras muchas vueltas.",
    "review": {
      "where": "Aplicación Full de pruebas → Estudio → Loop; Minieditor → Practicar fragmento",
      "preparation": "Usa una canción ficticia y comprueba primero qué controles aparecen en esta versión.",
      "steps": [
        "Comprueba si la versión permite fijar límites dentro del compás por subdivisión; un loop de compases completos no acredita esta parte.",
        "Cuando ese control esté disponible, prepara desde la segunda corchea hasta el final del compás siguiente y escucha diez vueltas. Revisa el primer y último golpe de cada vuelta."
      ],
      "kind": "partial",
      "note": "El motor admite rangos exactos, pero el diálogo Loop actual solo selecciona compases completos; falta el control visual por subdivisión."
    }
  },
  {
    "id": "F-M08",
    "version": "full",
    "group": "Motor musical y estructura",
    "priority": "P0",
    "source": "https://github.com/osdrumm-sudo/kernnel-estudio-musical/pull/21",
    "title": "Mover o eliminar compases",
    "criteria": "Conservar eventos, fragmentos y referencias.",
    "review": {
      "where": "Edición → Canción y compases → Añadir o eliminar compases",
      "preparation": "Usa una canción ficticia y comprueba primero qué controles aparecen en esta versión.",
      "steps": [
        "En una copia sin notación v2, agrega un compás y elimina el último; comprueba notas y secciones.",
        "En una copia con fragmentos intenta editar la estructura. La versión actual debe advertir o bloquear; cuando exista remapeo seguro, revisa que cada figura conserve su compás."
      ],
      "kind": "partial",
      "note": "La reordenación estructural con notación v2 sigue pendiente; un bloqueo preventivo no equivale a esa función terminada."
    }
  },
  {
    "id": "F-M09",
    "version": "full",
    "group": "Motor musical y estructura",
    "priority": "P0",
    "source": "https://github.com/osdrumm-sudo/kernnel-estudio-musical/pull/21",
    "title": "Compatibilidad con canciones antiguas",
    "criteria": "Abrir y guardar canciones previas sin perder su estructura.",
    "review": {
      "where": "Inicio → abrir canción antigua; Respaldos y papelera → Importar archivo JSON",
      "preparation": "Usa la URL de la aplicación de pruebas y una canción ficticia; el formulario no sustituye el acceso a la aplicación.",
      "steps": [
        "Importa como copia un respaldo de pruebas creado antes del minieditor. Anota nombre, compases, secciones y comentarios.",
        "Abre, modifica una anotación, guarda y vuelve a abrir. Compara con el respaldo; el minieditor no debe activarse por el solo hecho de leer."
      ],
      "kind": "app",
      "note": ""
    }
  },
  {
    "id": "F-M10",
    "version": "full",
    "group": "Motor musical y estructura",
    "priority": "P0",
    "source": "https://github.com/osdrumm-sudo/kernnel-estudio-musical/pull/21",
    "title": "Fragmentos musicales independientes",
    "criteria": "Conservar identificadores, voces, rangos y vínculo a la canción.",
    "review": {
      "where": "Aplicación Full de pruebas → Edición → Minieditor Musical → Fragmento musical",
      "preparation": "Usa la URL de la aplicación de pruebas y una canción ficticia; el formulario no sustituye el acceso a la aplicación.",
      "steps": [
        "Crea dos fragmentos distintos, escribe una figura diferente en cada uno y cambia de selección varias veces.",
        "Borra una figura del primero, guarda y reabre. Comprueba que el segundo conserva sus figuras, voz y posición."
      ],
      "kind": "app",
      "note": ""
    }
  },
  {
    "id": "F-E01",
    "version": "full",
    "group": "Minieditor de batería",
    "priority": "P1",
    "source": "https://chatgpt.com/space/page_c1b79e094d208191a272233d60fd01ab",
    "title": "Integrar pentagrama liviano",
    "criteria": "Sustituir editor simplificado dentro de Edición.",
    "review": {
      "where": "Aplicación Full de pruebas → Edición → Minieditor Musical",
      "preparation": "Usa una canción ficticia en la aplicación QA. En Edición pulsa Abrir minieditor y habilita la notación v2 si aún no existe.",
      "steps": [
        "Abre una canción ficticia y habilita el minieditor si lo solicita; selecciona Batería.",
        "Comprueba el pentagrama de batería de cinco líneas integrado en Edición, y que puedas guardar y volver a abrir las notas."
      ],
      "kind": "app",
      "note": "Implementado e integrado; pendiente de aceptación en tu dispositivo. La entrega de código no equivale a una evaluación aprobada."
    }
  },
  {
    "id": "F-E02",
    "version": "full",
    "group": "Minieditor de batería",
    "priority": "P1",
    "source": "https://chatgpt.com/space/page_c1b79e094d208191a272233d60fd01ab",
    "title": "Dos compases sobre cinco líneas",
    "criteria": "Dos compases consecutivos en un mismo pentagrama con barra.",
    "review": {
      "where": "Aplicación Full de pruebas → Edición → Minieditor Musical → fragmento de batería de varios compases",
      "preparation": "Usa una canción ficticia en la aplicación QA. En Edición pulsa Abrir minieditor y habilita la notación v2 si aún no existe.",
      "steps": [
        "Selecciona un fragmento de al menos cuatro compases en la interfaz integrada.",
        "Cuenta cinco líneas continuas y verifica que se ven dos compases consecutivos separados por una barra."
      ],
      "kind": "app",
      "note": "Implementado e integrado; pendiente de aceptación en tu dispositivo. La entrega de código no equivale a una evaluación aprobada."
    }
  },
  {
    "id": "F-E03",
    "version": "full",
    "group": "Minieditor de batería",
    "priority": "P1",
    "source": "https://chatgpt.com/space/page_c1b79e094d208191a272233d60fd01ab",
    "title": "Ventana 1–2, 2–3, 3–4",
    "criteria": "Avanza un compás por paso, sin duplicar ni perder notas.",
    "review": {
      "where": "Aplicación Full de pruebas → Edición → Minieditor Musical → Anterior / Siguiente de la ventana",
      "preparation": "Usa una canción ficticia en la aplicación QA. En Edición pulsa Abrir minieditor y habilita la notación v2 si aún no existe.",
      "steps": [
        "En un fragmento de cuatro compases, anota las figuras del segundo compás y avanza 1–2 → 2–3 → 3–4.",
        "Vuelve hasta 1–2: el compás compartido debe conservar una sola copia de cada figura y la misma posición."
      ],
      "kind": "app",
      "note": "Implementado e integrado; pendiente de aceptación en tu dispositivo. La entrega de código no equivale a una evaluación aprobada."
    }
  },
  {
    "id": "F-E04",
    "version": "full",
    "group": "Minieditor de batería",
    "priority": "P1",
    "source": "https://chatgpt.com/space/page_c1b79e094d208191a272233d60fd01ab",
    "title": "Límites primero y último",
    "criteria": "Evitar índices inválidos al inicio o fin.",
    "review": {
      "where": "Aplicación Full de pruebas → Edición → Minieditor Musical → navegación del fragmento",
      "preparation": "Usa una canción ficticia en la aplicación QA. En Edición pulsa Abrir minieditor y habilita la notación v2 si aún no existe.",
      "steps": [
        "Prueba un fragmento de un compás, otro de dos y otro de cuatro; intenta retroceder al comienzo y avanzar al final.",
        "Comprueba que los controles se detienen en los extremos y que nunca aparece un compás inexistente."
      ],
      "kind": "app",
      "note": "Implementado e integrado; pendiente de aceptación en tu dispositivo. La entrega de código no equivale a una evaluación aprobada."
    }
  },
  {
    "id": "F-E05",
    "version": "full",
    "group": "Minieditor de batería",
    "priority": "P1",
    "source": "https://chatgpt.com/space/page_c1b79e094d208191a272233d60fd01ab",
    "title": "Nombres completos de piezas",
    "criteria": "Crash, Ride, Hi-hat, Tom, Caja, Tom de piso y Bombo.",
    "review": {
      "where": "Aplicación Full de pruebas → Edición → Minieditor Musical → etiquetas junto al pentagrama",
      "preparation": "Usa una canción ficticia en la aplicación QA. En Edición pulsa Abrir minieditor y habilita la notación v2 si aún no existe.",
      "steps": [
        "Abre la nueva vista de batería y localiza las etiquetas de Bombo, Caja, Tom agudo, Tom de piso, Hi-hat, Platillo ride y Platillo crash.",
        "Relaciona cada etiqueta con la posición de una nota de ese instrumento; revisa que los nombres sean legibles en el iPad."
      ],
      "kind": "app",
      "note": "Implementado e integrado; pendiente de aceptación en tu dispositivo. La entrega de código no equivale a una evaluación aprobada."
    }
  },
  {
    "id": "F-E06",
    "version": "full",
    "group": "Minieditor de batería",
    "priority": "P1",
    "source": "https://chatgpt.com/space/page_c1b79e094d208191a272233d60fd01ab",
    "title": "Notación estándar de batería",
    "criteria": "Posiciones, cabezas X/ovaladas y plicas coherentes.",
    "review": {
      "where": "Aplicación Full de pruebas → Edición → Minieditor Musical → pentagrama de batería",
      "preparation": "Usa una canción ficticia en la aplicación QA. En Edición pulsa Abrir minieditor y habilita la notación v2 si aún no existe.",
      "steps": [
        "Escribe un golpe de cada instrumento y observa su posición y tipo de cabeza.",
        "Comprueba cruces para platillos, cabezas ovales para tambores y dirección de plicas según la voz; usa el mapa entregado con la versión de pruebas."
      ],
      "kind": "app",
      "note": "Implementado e integrado; pendiente de aceptación en tu dispositivo. La entrega de código no equivale a una evaluación aprobada."
    }
  },
  {
    "id": "F-E07",
    "version": "full",
    "group": "Minieditor de batería",
    "priority": "P1",
    "source": "https://chatgpt.com/space/page_c1b79e094d208191a272233d60fd01ab",
    "title": "Arrastrar figuras musicales",
    "criteria": "Soltar con mouse o toque en instrumento y tiempo correctos.",
    "review": {
      "where": "Aplicación Full de pruebas → Edición → Minieditor Musical → colocación de figuras",
      "preparation": "El administrador debe entregar la función y su URL de pruebas antes de ejecutarla.",
      "steps": [
        "Cuando exista arrastre, toma una figura y suéltala sobre un instrumento y una posición conocidos.",
        "Repite con ratón y con el dedo; verifica instrumento y tiempo de destino. Si solo existe selección y toque, marca esta función de arrastre como bloqueada."
      ],
      "kind": "planned",
      "note": "Si no se entregó la función o la URL de pruebas, marca Bloqueado / aún no disponible y explica qué falta."
    }
  },
  {
    "id": "F-E08",
    "version": "full",
    "group": "Minieditor de batería",
    "priority": "P1",
    "source": "https://chatgpt.com/space/page_c1b79e094d208191a272233d60fd01ab",
    "title": "Seleccionar figura y tocar",
    "criteria": "Alternativa táctil al arrastre.",
    "review": {
      "where": "Aplicación Full de pruebas → Edición → Minieditor Musical → Figura, Instrumento, Voz y posiciones de escritura",
      "preparation": "Usa la URL de la aplicación de pruebas y una canción ficticia; el formulario no sustituye el acceso a la aplicación.",
      "steps": [
        "Selecciona Corchea, Bombo y Voz 1; toca una posición libre del pentagrama o de la cuadrícula.",
        "Cambia a Caja y toca otra posición: comprueba que aparece el instrumento elegido y que una pulsación no crea dos notas."
      ],
      "kind": "app",
      "note": ""
    }
  },
  {
    "id": "F-E09",
    "version": "full",
    "group": "Minieditor de batería",
    "priority": "P1",
    "source": "https://chatgpt.com/space/page_c1b79e094d208191a272233d60fd01ab",
    "title": "Figuras y silencios",
    "criteria": "Redonda, blanca, negra, corchea, semicorchea, tresillos y silencios.",
    "review": {
      "where": "Aplicación Full de pruebas → Edición → Minieditor Musical → Figura y Escribir",
      "preparation": "Usa una canción ficticia y comprueba primero qué controles aparecen en esta versión.",
      "steps": [
        "Prueba cada duración disponible y alterna Nota/Silencio; coloca figuras al principio y cerca del final del compás.",
        "Comprueba que la duración cabe en el compás. Registra por separado las figuras del requisito que no aparecen en el selector."
      ],
      "kind": "partial",
      "note": "El selector actual incluye negra, corchea, semicorchea y tresillos; redonda y blanca aún no están ofrecidas."
    }
  },
  {
    "id": "F-E10",
    "version": "full",
    "group": "Minieditor de batería",
    "priority": "P1",
    "source": "https://chatgpt.com/space/page_c1b79e094d208191a272233d60fd01ab",
    "title": "Imán de subdivisión",
    "criteria": "Ajuste rítmico sin redondear al compás equivocado.",
    "review": {
      "where": "Aplicación Full de pruebas → Edición → Minieditor Musical → Cuadrícula o Subdivisión",
      "preparation": "Usa la URL de la aplicación de pruebas y una canción ficticia; el formulario no sustituye el acceso a la aplicación.",
      "steps": [
        "Elige Semicorcheas y escribe en una posición; cambia a Tresillos de corchea y vuelve a escribir.",
        "Comprueba que cada posición se ajusta a la subdivisión elegida y que una figura que excede el final del compás se rechaza."
      ],
      "kind": "app",
      "note": ""
    }
  },
  {
    "id": "F-E11",
    "version": "full",
    "group": "Minieditor de batería",
    "priority": "P1",
    "source": "https://chatgpt.com/space/page_c1b79e094d208191a272233d60fd01ab",
    "title": "Golpes simultáneos y voces",
    "criteria": "Bombo y platillo simultáneos sin sobrescritura.",
    "review": {
      "where": "Aplicación Full de pruebas → Edición → Minieditor Musical → Instrumento y Voz",
      "preparation": "Usa la URL de la aplicación de pruebas y una canción ficticia; el formulario no sustituye el acceso a la aplicación.",
      "steps": [
        "En el mismo inicio y duración, escribe Bombo y Hi-hat; comprueba que se conservan ambos.",
        "Añade una Caja en Voz 2, guarda y reabre: revisa que voz e instrumento no se sustituyan entre sí."
      ],
      "kind": "app",
      "note": ""
    }
  },
  {
    "id": "F-E12",
    "version": "full",
    "group": "Minieditor de batería",
    "priority": "P1",
    "source": "https://chatgpt.com/space/page_c1b79e094d208191a272233d60fd01ab",
    "title": "Mover notas entre compases",
    "criteria": "Conservar instrumento, duración y tiempo de cada evento.",
    "review": {
      "where": "Aplicación Full de pruebas → Edición → Minieditor Musical → edición de notas entre compases",
      "preparation": "El administrador debe entregar la función y su URL de pruebas antes de ejecutarla.",
      "steps": [
        "Cuando exista mover notas, selecciona una figura del primer compás y pásala al segundo.",
        "Revisa duración, instrumento, voz y tiempo de destino, y confirma que no quedó una copia en el origen."
      ],
      "kind": "planned",
      "note": "Si no se entregó la función o la URL de pruebas, marca Bloqueado / aún no disponible y explica qué falta."
    }
  },
  {
    "id": "F-E13",
    "version": "full",
    "group": "Minieditor de batería",
    "priority": "P1",
    "source": "https://chatgpt.com/space/page_c1b79e094d208191a272233d60fd01ab",
    "title": "Modificar y borrar notas",
    "criteria": "Cambiar duración e instrumento o quitar figura.",
    "review": {
      "where": "Aplicación Full de pruebas → Edición → Minieditor Musical → figura existente y lista de eventos",
      "preparation": "Usa una canción ficticia y comprueba primero qué controles aparecen en esta versión.",
      "steps": [
        "Crea dos notas y pulsa una para eliminarla; comprueba que la otra permanece.",
        "Busca la edición de duración e instrumento de una nota existente y pruébala si está disponible. Si solo se permite borrar y volver a escribir, registra esa limitación."
      ],
      "kind": "partial",
      "note": ""
    }
  },
  {
    "id": "F-E14",
    "version": "full",
    "group": "Minieditor de batería",
    "priority": "P1",
    "source": "https://chatgpt.com/space/page_c1b79e094d208191a272233d60fd01ab",
    "title": "Deshacer y rehacer",
    "criteria": "Recuperar cambios sin afectar otros fragmentos.",
    "review": {
      "where": "Aplicación Full de pruebas → Edición → Minieditor Musical → Deshacer / Rehacer",
      "preparation": "Usa una canción ficticia y comprueba primero qué controles aparecen en esta versión.",
      "steps": [
        "Escribe y elimina una nota; pulsa Deshacer y comprueba que recupera la figura correcta.",
        "Busca Rehacer y comprueba que vuelve a aplicar la acción sin tocar otro fragmento. Si no hay Rehacer, indica disponibilidad parcial."
      ],
      "kind": "partial",
      "note": "La versión anterior ofrece Deshacer; Rehacer no figura entre sus controles."
    }
  },
  {
    "id": "F-E15",
    "version": "full",
    "group": "Minieditor de batería",
    "priority": "P1",
    "source": "https://chatgpt.com/space/page_c1b79e094d208191a272233d60fd01ab",
    "title": "Limpiar todo el fragmento",
    "criteria": "Confirmación advierte alcance completo, incluso compases no visibles.",
    "review": {
      "where": "Aplicación Full de pruebas → Edición → Minieditor Musical → Limpiar tablatura",
      "preparation": "Usa una canción ficticia en la aplicación QA. En Edición pulsa Abrir minieditor y habilita la notación v2 si aún no existe.",
      "steps": [
        "Prepara un fragmento de cuatro compases con notas dentro y fuera de los dos visibles. Pulsa Limpiar tablatura.",
        "Lee nombre y alcance de la confirmación; confirma y recorre todo el fragmento. Debe quedar vacío y conservarse otro fragmento de prueba."
      ],
      "kind": "app",
      "note": "Implementado e integrado; pendiente de aceptación en tu dispositivo. La entrega de código no equivale a una evaluación aprobada."
    }
  },
  {
    "id": "F-E16",
    "version": "full",
    "group": "Minieditor de batería",
    "priority": "P1",
    "source": "https://chatgpt.com/space/page_c1b79e094d208191a272233d60fd01ab",
    "title": "Cancelar limpieza",
    "criteria": "Cancelar conserva todas las notas.",
    "review": {
      "where": "Aplicación Full de pruebas → Edición → Minieditor Musical → Limpiar tablatura → Cancelar",
      "preparation": "Usa una canción ficticia en la aplicación QA. En Edición pulsa Abrir minieditor y habilita la notación v2 si aún no existe.",
      "steps": [
        "Anota cuántas figuras tiene un fragmento y abre la confirmación de limpieza.",
        "Pulsa Cancelar y recorre también los compases fuera de pantalla: todas las notas deben seguir allí."
      ],
      "kind": "app",
      "note": "Implementado e integrado; pendiente de aceptación en tu dispositivo. La entrega de código no equivale a una evaluación aprobada."
    }
  },
  {
    "id": "F-E17",
    "version": "full",
    "group": "Minieditor de batería",
    "priority": "P1",
    "source": "https://chatgpt.com/space/page_c1b79e094d208191a272233d60fd01ab",
    "title": "Deshacer limpieza",
    "criteria": "Recuperar cada evento del fragmento eliminado.",
    "review": {
      "where": "Aplicación Full de pruebas → Edición → Minieditor Musical → Limpiar tablatura → Deshacer",
      "preparation": "Usa una canción ficticia en la aplicación QA. En Edición pulsa Abrir minieditor y habilita la notación v2 si aún no existe.",
      "steps": [
        "Limpia un fragmento con figuras en varios compases y confirma el borrado.",
        "Pulsa Deshacer, recorre el fragmento y comprueba que se recuperaron instrumentos, voces y posiciones originales."
      ],
      "kind": "app",
      "note": "Implementado e integrado; pendiente de aceptación en tu dispositivo. La entrega de código no equivale a una evaluación aprobada."
    }
  },
  {
    "id": "F-E18",
    "version": "full",
    "group": "Minieditor de batería",
    "priority": "P1",
    "source": "https://chatgpt.com/space/page_c1b79e094d208191a272233d60fd01ab",
    "title": "Guardado del fragmento",
    "criteria": "Reabrir canción sin perder voz, ticks o instrumentos.",
    "review": {
      "where": "Aplicación Full de pruebas → Edición → Minieditor Musical y Edición → Guardar cambios",
      "preparation": "Usa la URL de la aplicación de pruebas y una canción ficticia; el formulario no sustituye el acceso a la aplicación.",
      "steps": [
        "Escribe un patrón con dos instrumentos y dos voces; guarda y espera el indicador de guardado.",
        "Regresa a Inicio y reabre la canción; compara notas, silencios, voces e instrumentos con lo que escribiste."
      ],
      "kind": "app",
      "note": ""
    }
  },
  {
    "id": "F-E19",
    "version": "full",
    "group": "Minieditor de batería",
    "priority": "P1",
    "source": "https://chatgpt.com/space/page_c1b79e094d208191a272233d60fd01ab",
    "title": "Rango multicompás",
    "criteria": "Cambiar límites sin destruir figuras fuera de ventana.",
    "review": {
      "where": "Aplicación Full de pruebas → Edición → Minieditor Musical → rango inicial y final del fragmento",
      "preparation": "Usa una canción ficticia en la aplicación QA. En Edición pulsa Abrir minieditor y habilita la notación v2 si aún no existe.",
      "steps": [
        "Crea un fragmento con notas al principio y al final y amplía sus límites.",
        "Intenta reducirlo excluyendo una nota: debe advertir o bloquear antes de perder figuras. Confirma que ampliar no duplica eventos."
      ],
      "kind": "app",
      "note": "Implementado e integrado; pendiente de aceptación en tu dispositivo. La entrega de código no equivale a una evaluación aprobada."
    }
  },
  {
    "id": "F-E20",
    "version": "full",
    "group": "Minieditor de batería",
    "priority": "P1",
    "source": "https://chatgpt.com/space/page_c1b79e094d208191a272233d60fd01ab",
    "title": "Lectura segura en Estudio",
    "criteria": "Evitar modificaciones accidentales al practicar.",
    "review": {
      "where": "Aplicación Full de pruebas → Estudio → Minieditor Musical",
      "preparation": "Usa la URL de la aplicación de pruebas y una canción ficticia; el formulario no sustituye el acceso a la aplicación.",
      "steps": [
        "Prepara un fragmento en Edición y entra en Estudio. Intenta tocar una nota y cambiar un control de escritura.",
        "Navega por el fragmento y prepara la práctica; comprueba que leer y navegar no alteran sus figuras."
      ],
      "kind": "app",
      "note": ""
    }
  },
  {
    "id": "F-S01",
    "version": "full",
    "group": "Vista Estudio y navegación",
    "priority": "P1",
    "source": "https://chatgpt.com/space/page_c1b79e094d208191a272233d60fd01ab",
    "title": "Vista anticipada",
    "criteria": "Al entrar al compás 6 mostrar también la partitura preparada para el 7.",
    "review": {
      "where": "Aplicación Full de pruebas → Estudio → panel de contenido del compás",
      "preparation": "El administrador debe entregar la función y su URL de pruebas antes de ejecutarla.",
      "steps": [
        "Prepara contenido distinto en los compases 6 y 7 y sitúate en el 6.",
        "Comprueba la anticipación del 7 y luego avanza: el contenido debe corresponder al compás indicado, sin mostrarse como si perteneciera al 6."
      ],
      "kind": "planned",
      "note": "El seguimiento contextual y la anticipación integrada siguen pendientes de aceptación; la vista actual muestra contenido del compás seleccionado."
    }
  },
  {
    "id": "F-S02",
    "version": "full",
    "group": "Vista Estudio y navegación",
    "priority": "P1",
    "source": "https://chatgpt.com/space/page_c1b79e094d208191a272233d60fd01ab",
    "title": "Adjuntos y contenido anticipado",
    "criteria": "Mostrar imagen o minieditor del próximo compás en su panel.",
    "review": {
      "where": "Edición → anotación de pulso → Imagen adjunta; Estudio → contenido",
      "preparation": "Usa una canción ficticia y comprueba primero qué controles aparecen en esta versión.",
      "steps": [
        "Adjunta una imagen propia al compás 7 y deja el 6 sin imagen; prepara también un fragmento en el 7 si la versión lo permite.",
        "Desde Estudio pasa 6 → 7: comprueba origen, anticipación y ampliación de la imagen. Registra las partes aún no disponibles."
      ],
      "kind": "partial",
      "note": ""
    }
  },
  {
    "id": "F-S03",
    "version": "full",
    "group": "Vista Estudio y navegación",
    "priority": "P1",
    "source": "https://chatgpt.com/space/page_c1b79e094d208191a272233d60fd01ab",
    "title": "Barra estructural con una sección",
    "criteria": "Ocultar la barra redundante si solo existe una sección.",
    "review": {
      "where": "Aplicación Full de pruebas → Estudio → barra de secciones",
      "preparation": "Usa la URL de la aplicación de pruebas y una canción ficticia; el formulario no sustituye el acceso a la aplicación.",
      "steps": [
        "Crea una canción con una sola sección que cubra todos los compases y abre Estudio.",
        "Revisa si se oculta la barra redundante de Tema completo; si sigue visible, registra captura y tamaño de pantalla."
      ],
      "kind": "app",
      "note": ""
    },
    "retired": true,
    "retiredReason": "Sustituido por la pantalla de Estudio limpio aprobada por Oss el 1 de diciembre de 2026. Las respuestas previas permanecen en el historial."
  },
  {
    "id": "F-S04",
    "version": "full",
    "group": "Vista Estudio y navegación",
    "priority": "P1",
    "source": "https://chatgpt.com/space/page_c1b79e094d208191a272233d60fd01ab",
    "title": "Estructura con varias secciones",
    "criteria": "Mostrar barra compacta dividida proporcionalmente.",
    "review": {
      "where": "Edición → Canción y compases → Secciones; Estudio → barra de secciones",
      "preparation": "Usa la URL de la aplicación de pruebas y una canción ficticia; el formulario no sustituye el acceso a la aplicación.",
      "steps": [
        "Crea Intro de 2 compases, Verso de 4 y Coro de 2, con colores diferentes.",
        "Abre Estudio y revisa nombres, límites, proporciones y altura de la barra; comprueba que no tapa el contenido."
      ],
      "kind": "app",
      "note": ""
    },
    "retired": true,
    "retiredReason": "Sustituido por la pantalla de Estudio limpio aprobada por Oss el 1 de diciembre de 2026. Las respuestas previas permanecen en el historial."
  },
  {
    "id": "F-S05",
    "version": "full",
    "group": "Vista Estudio y navegación",
    "priority": "P1",
    "source": "https://chatgpt.com/space/page_c1b79e094d208191a272233d60fd01ab",
    "title": "Sección actual y loop de práctica",
    "criteria": "Conservar el nombre de la sección actual y repetir el intervalo elegido sin necesitar la estructura completa.",
    "review": {
      "where": "Estudio → Sección actual y Metrónomo / Práctica → rango de loop",
      "preparation": "Usa la URL de la aplicación de pruebas y una canción ficticia; el formulario no sustituye el acceso a la aplicación.",
      "steps": [
        "Prepara Intro 1–2 y Verso 3–6. Desde la partitura o el control de posición pasa del compás 2 al 3 y comprueba el nombre de Sección actual.",
        "Abre Herramientas → Práctica, define un loop 3–6 y comprueba tres repeticiones. La pantalla no debe recuperar el módulo Estructura del tema."
      ],
      "kind": "app",
      "note": ""
    }
  },
  {
    "id": "F-S06",
    "version": "full",
    "group": "Vista Estudio y navegación",
    "priority": "P1",
    "source": "https://chatgpt.com/space/page_c1b79e094d208191a272233d60fd01ab",
    "title": "Contador y pulso compactos",
    "criteria": "Reducir ambas tarjetas sin perder legibilidad.",
    "review": {
      "where": "Aplicación Full de pruebas → Estudio → contador de compás y pulsos",
      "preparation": "Usa la URL de la aplicación de pruebas y una canción ficticia; el formulario no sustituye el acceso a la aplicación.",
      "steps": [
        "Abre Estudio en escritorio y en el iPad, con una canción de varios compases.",
        "Revisa que contador y pulsos sean compactos y legibles sin tapar la partitura; anota dispositivo y orientación."
      ],
      "kind": "app",
      "note": ""
    },
    "retired": true,
    "retiredReason": "Sustituido por la pantalla de Estudio limpio aprobada por Oss el 1 de diciembre de 2026. Las respuestas previas permanecen en el historial."
  },
  {
    "id": "F-S07",
    "version": "full",
    "group": "Vista Estudio y navegación",
    "priority": "P1",
    "source": "https://chatgpt.com/space/page_c1b79e094d208191a272233d60fd01ab",
    "title": "Herramientas en lateral izquierdo",
    "criteria": "El menú comienza cerrado en cada inicio y solo aparece por acción del usuario.",
    "review": {
      "where": "Barra superior → Herramientas e instrucciones",
      "preparation": "Usa la URL de la aplicación de pruebas y una canción ficticia; el formulario no sustituye el acceso a la aplicación.",
      "steps": [
        "Abre la aplicación, despliega Herramientas y vuelve a cargarla: debe empezar cerrada. Repite al salir y entrar en Estudio.",
        "Abre el menú con su botón y ciérralo. Gira el iPad y repite en móvil; comprueba que la partitura siga accesible."
      ],
      "kind": "app",
      "note": ""
    }
  },
  {
    "id": "F-S08",
    "version": "full",
    "group": "Vista Estudio y navegación",
    "priority": "P1",
    "source": "https://chatgpt.com/space/page_c1b79e094d208191a272233d60fd01ab",
    "title": "Regresar a repertorio",
    "criteria": "Mantener canción y cambios guardados al salir de Estudio.",
    "review": {
      "where": "Aplicación Full de pruebas → Estudio → Repertorios o Inicio",
      "preparation": "Usa la URL de la aplicación de pruebas y una canción ficticia; el formulario no sustituye el acceso a la aplicación.",
      "steps": [
        "Anota el tema y repertorio elegidos, cambia un ajuste de práctica y regresa al repertorio.",
        "Reabre el tema y comprueba el contenido; si sales desde Edición con cambios pendientes, verifica el aviso para guardar o cancelar."
      ],
      "kind": "app",
      "note": ""
    }
  },
  {
    "id": "F-S09",
    "version": "full",
    "group": "Vista Estudio y navegación",
    "priority": "P1",
    "source": "https://chatgpt.com/space/page_c1b79e094d208191a272233d60fd01ab",
    "title": "Comentarios por pulso",
    "criteria": "Consultar anotaciones e imágenes asociadas al compás correcto.",
    "review": {
      "where": "Edición → tocar un pulso → Comentario / Imagen adjunta; Estudio → Comentarios",
      "preparation": "Usa la URL de la aplicación de pruebas y una canción ficticia; el formulario no sustituye el acceso a la aplicación.",
      "steps": [
        "Escribe una indicación en el pulso 2 del compás 3 y otra distinta en el compás 4; guarda.",
        "En Estudio visita ambos compases y comprueba que cada comentario e imagen aparece con su compás y pulso correctos."
      ],
      "kind": "app",
      "note": ""
    }
  },
  {
    "id": "F-S10",
    "version": "full",
    "group": "Vista Estudio y navegación",
    "priority": "P1",
    "source": "https://chatgpt.com/space/page_c1b79e094d208191a272233d60fd01ab",
    "title": "Loop del fragmento",
    "criteria": "Sincronía de cursor, BPM y metrónomo.",
    "review": {
      "where": "Aplicación Full de pruebas → Edición → Minieditor Musical → Practicar fragmento; Estudio → Reproducir",
      "preparation": "Usa la URL de la aplicación de pruebas y una canción ficticia; el formulario no sustituye el acceso a la aplicación.",
      "steps": [
        "Selecciona un fragmento y pulsa Practicar fragmento; verifica que prepara el rango sin arrancar automáticamente el audio.",
        "En Estudio pulsa Reproducir y observa tres vueltas; revisa cursor, metrónomo y velocidad de práctica."
      ],
      "kind": "app",
      "note": ""
    }
  },
  {
    "id": "F-R01",
    "version": "full",
    "group": "Inicio y repertorios",
    "priority": "P1",
    "source": "https://github.com/osdrumm-sudo/kernnel-estudio-musical/pull/26",
    "title": "Crear repertorio",
    "criteria": "Repertorio nuevo disponible desde Inicio.",
    "review": {
      "where": "Aplicación Full de pruebas → Inicio → repertorio de prueba → Crear repertorio",
      "preparation": "Usa la URL de la aplicación de pruebas y una canción ficticia; el formulario no sustituye el acceso a la aplicación.",
      "steps": [
        "Crea un repertorio llamado QA Repertorio y regresa a Inicio.",
        "Comprueba que tiene su propia tarjeta y que puedes abrirlo sin modificar los repertorios anteriores."
      ],
      "kind": "app",
      "note": ""
    }
  },
  {
    "id": "F-R02",
    "version": "full",
    "group": "Inicio y repertorios",
    "priority": "P1",
    "source": "https://github.com/osdrumm-sudo/kernnel-estudio-musical/pull/26",
    "title": "Crear tema desde una tarjeta",
    "criteria": "Botón contextual abre formulario existente con destino obligatorio.",
    "review": {
      "where": "Aplicación Full de pruebas → Inicio → repertorio de prueba → Crear tema",
      "preparation": "Usa la URL de la aplicación de pruebas y una canción ficticia; el formulario no sustituye el acceso a la aplicación.",
      "steps": [
        "Abre una tarjeta de repertorio y pulsa Crear tema dentro de ella.",
        "Completa nombre, compases y métrica del tema de prueba y comprueba que el destino es ese repertorio."
      ],
      "kind": "app",
      "note": ""
    }
  },
  {
    "id": "F-R03",
    "version": "full",
    "group": "Inicio y repertorios",
    "priority": "P1",
    "source": "https://github.com/osdrumm-sudo/kernnel-estudio-musical/pull/26",
    "title": "Retorno tras guardar tema",
    "criteria": "La canción aparece en la tarjeta del repertorio de origen.",
    "review": {
      "where": "Aplicación Full de pruebas → Inicio → repertorio de prueba → Crear tema → Guardar",
      "preparation": "Usa la URL de la aplicación de pruebas y una canción ficticia; el formulario no sustituye el acceso a la aplicación.",
      "steps": [
        "Crea un tema desde una tarjeta de repertorio y guárdalo.",
        "Regresa a Inicio y abre esa misma tarjeta; el tema debe aparecer en el repertorio desde el que lo creaste."
      ],
      "kind": "app",
      "note": ""
    }
  },
  {
    "id": "F-R04",
    "version": "full",
    "group": "Inicio y repertorios",
    "priority": "P1",
    "source": "https://github.com/osdrumm-sudo/kernnel-estudio-musical/pull/26",
    "title": "Varios repertorios por canción",
    "criteria": "Asociación adicional sin perder el repertorio original.",
    "review": {
      "where": "Herramientas e instrucciones → Biblioteca y repertorios → Canciones del repertorio",
      "preparation": "Usa la URL de la aplicación de pruebas y una canción ficticia; el formulario no sustituye el acceso a la aplicación.",
      "steps": [
        "Crea dos repertorios de prueba y una canción en el primero; agrega esa canción existente al segundo.",
        "Abre ambos repertorios y comprueba que conservan su vínculo a la misma canción, sin crear una copia musical innecesaria."
      ],
      "kind": "app",
      "note": ""
    }
  },
  {
    "id": "F-R05",
    "version": "full",
    "group": "Inicio y repertorios",
    "priority": "P1",
    "source": "https://github.com/osdrumm-sudo/kernnel-estudio-musical/pull/26",
    "title": "Papelera y restauración",
    "criteria": "Recuperar canción con contenido y pertenencias.",
    "review": {
      "where": "Aplicación Full de pruebas → Inicio → repertorio de prueba → Eliminar; Respaldos y papelera → Papelera de recuperación",
      "preparation": "Usa la URL de la aplicación de pruebas y una canción ficticia; el formulario no sustituye el acceso a la aplicación.",
      "steps": [
        "Elimina una canción ficticia que pertenezca a dos repertorios y abre la papelera.",
        "Pulsa Restaurar y comprueba que vuelve con su contenido y pertenencia a ambos repertorios."
      ],
      "kind": "app",
      "note": ""
    }
  },
  {
    "id": "F-R06",
    "version": "full",
    "group": "Inicio y repertorios",
    "priority": "P1",
    "source": "https://github.com/osdrumm-sudo/kernnel-estudio-musical/pull/26",
    "title": "Duplicados por conflicto",
    "criteria": "Preservar ambas versiones y mostrar fechas e identificador.",
    "review": {
      "where": "Aplicación Full de pruebas → Herramientas e instrucciones → Sincronización Google → Historial de versiones / aviso de duplicados",
      "preparation": "Requiere al administrador o a una persona técnica con acceso al entorno de pruebas.",
      "steps": [
        "Con dos dispositivos y una cuenta exclusiva de pruebas, cambia la misma canción sin conexión en ambos; reconecta uno y luego el otro.",
        "Comprueba que se conserva cada versión y que el duplicado se distingue por fecha o nombre. Anota el orden de reconexión."
      ],
      "kind": "technical",
      "note": ""
    }
  },
  {
    "id": "F-R07",
    "version": "full",
    "group": "Inicio y repertorios",
    "priority": "P1",
    "source": "https://github.com/osdrumm-sudo/kernnel-estudio-musical/pull/26",
    "title": "Comparación de conflictos",
    "criteria": "Revisar diferencias antes de eliminar o fusionar.",
    "review": {
      "where": "Aplicación Full de pruebas → Herramientas e instrucciones → Sincronización Google → conflicto detectado; Inicio → versiones de la canción",
      "preparation": "Usa una canción ficticia y comprueba primero qué controles aparecen en esta versión.",
      "steps": [
        "Genera o usa un conflicto ficticio preparado por el administrador y busca una opción para comparar versiones.",
        "Compara notas y fechas antes de elegir una. Si solo hay copias separadas y no existe comparador, registra esa parte como bloqueada."
      ],
      "kind": "partial",
      "note": ""
    }
  },
  {
    "id": "F-D01",
    "version": "full",
    "group": "Datos, Firebase y offline",
    "priority": "P0",
    "source": "https://github.com/osdrumm-sudo/kernnel-estudio-musical/blob/main/docs/validacion-prepublicacion.md",
    "title": "Firebase con usuarios reales",
    "criteria": "Guardar y abrir con cuentas de prueba autorizadas.",
    "review": {
      "where": "Aplicación Full de pruebas → Herramientas e instrucciones → Sincronización Google",
      "preparation": "Requiere al administrador o a una persona técnica con acceso al entorno de pruebas.",
      "steps": [
        "Entra en la aplicación con una cuenta Google de prueba autorizada, crea un tema y espera Guardado en la nube.",
        "Abre con la misma cuenta en otro navegador autorizado y comprueba que reaparece el tema completo."
      ],
      "kind": "technical",
      "note": ""
    }
  },
  {
    "id": "F-D02",
    "version": "full",
    "group": "Datos, Firebase y offline",
    "priority": "P0",
    "source": "https://github.com/osdrumm-sudo/kernnel-estudio-musical/blob/main/docs/validacion-prepublicacion.md",
    "title": "Aislamiento de bibliotecas",
    "criteria": "Dos cuentas no pueden leer canciones ni reportes ajenos.",
    "review": {
      "where": "Aplicación de pruebas → ingreso con cuentas A y B; panel de resultados",
      "preparation": "Requiere al administrador o a una persona técnica con acceso al entorno de pruebas.",
      "steps": [
        "El administrador prepara dos cuentas distintas: A crea un tema identificable y cierra sesión; B entra y revisa su biblioteca.",
        "Comprueba que B no ve ni modifica el tema de A. Para informes del enlace compartido, comprueba además que un evaluador no recibe las respuestas de otro."
      ],
      "kind": "technical",
      "note": ""
    }
  },
  {
    "id": "F-D03",
    "version": "full",
    "group": "Datos, Firebase y offline",
    "priority": "P0",
    "source": "https://github.com/osdrumm-sudo/kernnel-estudio-musical/blob/main/docs/validacion-prepublicacion.md",
    "title": "Google y revocación",
    "criteria": "Comprobar autorización, cierre de sesión y revocación.",
    "review": {
      "where": "Ingreso Google de la aplicación; Sincronización Google → Cerrar sesión; administración de accesos",
      "preparation": "Requiere al administrador o a una persona técnica con acceso al entorno de pruebas.",
      "steps": [
        "Con una cuenta de prueba autorizada, entra, guarda y cierra sesión; vuelve a entrar.",
        "El administrador revoca esa cuenta y verifica tras reconectar que no puede guardar datos protegidos. Conserva una cuenta administrativa para restaurar el permiso."
      ],
      "kind": "technical",
      "note": ""
    }
  },
  {
    "id": "F-D04",
    "version": "full",
    "group": "Datos, Firebase y offline",
    "priority": "P0",
    "source": "https://github.com/osdrumm-sudo/kernnel-estudio-musical/blob/main/docs/validacion-prepublicacion.md",
    "title": "Guardado sin conexión",
    "criteria": "Mostrar aviso y conservar trabajo en equipo de origen.",
    "review": {
      "where": "Aplicación Full de pruebas → Herramientas e instrucciones → Sincronización Google y estado de conexión",
      "preparation": "Usa la URL de la aplicación de pruebas y una canción ficticia; el formulario no sustituye el acceso a la aplicación.",
      "steps": [
        "En una cuenta de prueba ya abierta, desactiva la red y modifica una anotación ficticia.",
        "Comprueba el aviso de trabajo local y recarga en ese mismo equipo; la edición debe conservarse aunque no se haya sincronizado."
      ],
      "kind": "app",
      "note": ""
    }
  },
  {
    "id": "F-D05",
    "version": "full",
    "group": "Datos, Firebase y offline",
    "priority": "P0",
    "source": "https://github.com/osdrumm-sudo/kernnel-estudio-musical/blob/main/docs/validacion-prepublicacion.md",
    "title": "Reconexion y sincronización",
    "criteria": "Sin pérdida ni duplicación de cambios locales.",
    "review": {
      "where": "Aplicación Full de pruebas → Herramientas e instrucciones → Sincronización Google → Guardar cambios ahora / Comprobar cambios",
      "preparation": "Usa la URL de la aplicación de pruebas y una canción ficticia; el formulario no sustituye el acceso a la aplicación.",
      "steps": [
        "Modifica una canción ficticia sin conexión y restablece la red en el mismo equipo.",
        "Espera la confirmación de nube y abre en un segundo dispositivo; comprueba que el cambio llegó una vez y sin perder los datos previos."
      ],
      "kind": "app",
      "note": ""
    }
  },
  {
    "id": "F-D06",
    "version": "full",
    "group": "Datos, Firebase y offline",
    "priority": "P0",
    "source": "https://github.com/osdrumm-sudo/kernnel-estudio-musical/blob/main/docs/validacion-prepublicacion.md",
    "title": "Conflictos entre equipos",
    "criteria": "Evitar sobrescritura silenciosa y conservar versiones.",
    "review": {
      "where": "Aplicación Full de pruebas → Herramientas e instrucciones → Sincronización Google → dos dispositivos de prueba",
      "preparation": "Requiere al administrador o a una persona técnica con acceso al entorno de pruebas.",
      "steps": [
        "Edita un dato distinto de la misma canción en dos equipos desconectados y reconecta en un orden anotado.",
        "Revisa advertencias, versiones conservadas y resultado final. No apruebes si una edición desaparece sin aviso."
      ],
      "kind": "technical",
      "note": ""
    }
  },
  {
    "id": "F-D07",
    "version": "full",
    "group": "Datos, Firebase y offline",
    "priority": "P0",
    "source": "https://github.com/osdrumm-sudo/kernnel-estudio-musical/blob/main/docs/validacion-prepublicacion.md",
    "title": "Respaldo JSON externo",
    "criteria": "Exportar e importar canciones y repertorios íntegros.",
    "review": {
      "where": "Aplicación Full de pruebas → Herramientas e instrucciones → Respaldos y papelera → Exportar todo (JSON) / Importar archivo JSON",
      "preparation": "Usa la URL de la aplicación de pruebas y una canción ficticia; el formulario no sustituye el acceso a la aplicación.",
      "steps": [
        "Crea un repertorio con dos canciones ficticias, exporta el respaldo y comprueba que el archivo se descargó.",
        "Importa en un perfil de pruebas vacío usando Agregar sin sobrescribir y compara canciones, compases y repertorios."
      ],
      "kind": "app",
      "note": ""
    }
  },
  {
    "id": "F-D08",
    "version": "full",
    "group": "Datos, Firebase y offline",
    "priority": "P0",
    "source": "https://github.com/osdrumm-sudo/kernnel-estudio-musical/blob/main/docs/validacion-prepublicacion.md",
    "title": "Restauración efectiva",
    "criteria": "Recuperar código y datos desde copia con procedimiento probado.",
    "review": {
      "where": "Aplicación Full de pruebas → Herramientas e instrucciones → Respaldos y papelera y GitHub → copia de código",
      "preparation": "Requiere al administrador o a una persona técnica con acceso al entorno de pruebas.",
      "steps": [
        "El administrador prepara un entorno aislado, una copia JSON y la referencia exacta del código respaldado.",
        "Restaura ambos allí, abre una canción y verifica contenido y funcionamiento; registra pasos, versión y evidencia de recuperación."
      ],
      "kind": "technical",
      "note": ""
    }
  },
  {
    "id": "F-D09",
    "version": "full",
    "group": "Datos, Firebase y offline",
    "priority": "P0",
    "source": "https://github.com/osdrumm-sudo/kernnel-estudio-musical/blob/main/docs/validacion-prepublicacion.md",
    "title": "PWA y caché versionada",
    "criteria": "Actualizar recursos y validar arranque offline.",
    "review": {
      "where": "Navegador → aplicación instalada o acceso directo; nueva versión de pruebas",
      "preparation": "Usa la URL de la aplicación de pruebas y una canción ficticia; el formulario no sustituye el acceso a la aplicación.",
      "steps": [
        "Abre la versión indicada por el administrador con red y comprueba que muestra el cambio esperado; vuelve a cargar para actualizar recursos.",
        "Desconecta y abre de nuevo en ese dispositivo: comprueba arranque y datos locales. Anota si el navegador sirve una interfaz antigua."
      ],
      "kind": "app",
      "note": ""
    }
  },
  {
    "id": "F-D10",
    "version": "full",
    "group": "Datos, Firebase y offline",
    "priority": "P0",
    "source": "https://github.com/osdrumm-sudo/kernnel-estudio-musical/blob/main/docs/validacion-prepublicacion.md",
    "title": "Límites de almacenamiento",
    "criteria": "Advertir y recuperarse cuando falla guardado local.",
    "review": {
      "where": "Entorno aislado de pruebas → guardado local de la aplicación",
      "preparation": "Requiere al administrador o a una persona técnica con acceso al entorno de pruebas.",
      "steps": [
        "La persona técnica simula que el almacenamiento del navegador rechaza una escritura, sin llenar ni borrar el perfil de uso habitual.",
        "Intenta guardar un cambio ficticio y comprueba que se informa el fallo y se mantiene una vía para recuperar o exportar el trabajo."
      ],
      "kind": "technical",
      "note": ""
    }
  },
  {
    "id": "F-L01",
    "version": "full",
    "group": "Privacidad y cumplimiento",
    "priority": "P0",
    "source": "https://chatgpt.com/space/page_c1b79e094d208191a272233d60fd01ab",
    "title": "Términos y condiciones",
    "criteria": "Mostrar texto versionado y registrar aceptación.",
    "review": {
      "where": "Ruta prevista: primer ingreso → Términos y condiciones",
      "preparation": "El administrador debe entregar la función y su URL de pruebas antes de ejecutarla.",
      "steps": [
        "En un perfil de pruebas nuevo, comprueba si se presentan términos identificados por versión antes de aceptar.",
        "Si está implementado, revisa que aceptar queda registrado y que una recarga no pierde la decisión; si falta el formulario, marca Bloqueado."
      ],
      "kind": "planned",
      "note": "Si no se entregó la función o la URL de pruebas, marca Bloqueado / aún no disponible y explica qué falta."
    }
  },
  {
    "id": "F-L02",
    "version": "full",
    "group": "Privacidad y cumplimiento",
    "priority": "P0",
    "source": "https://chatgpt.com/space/page_c1b79e094d208191a272233d60fd01ab",
    "title": "Política de privacidad",
    "criteria": "Finalidad, conservación, destinatarios y derechos claros.",
    "review": {
      "where": "Ruta prevista: acceso inicial o ayuda → Política de privacidad",
      "preparation": "El administrador debe entregar la función y su URL de pruebas antes de ejecutarla.",
      "steps": [
        "Busca el enlace y lee si explica qué datos se guardan, para qué, durante cuánto tiempo y cómo solicitar su eliminación.",
        "Comprueba que el contacto y los enlaces funcionan; registra textos ausentes o contradictorios sin dar por aprobada una revisión legal."
      ],
      "kind": "planned",
      "note": "Si no se entregó la función o la URL de pruebas, marca Bloqueado / aún no disponible y explica qué falta."
    }
  },
  {
    "id": "F-L03",
    "version": "full",
    "group": "Privacidad y cumplimiento",
    "priority": "P0",
    "source": "https://chatgpt.com/space/page_c1b79e094d208191a272233d60fd01ab",
    "title": "Eliminar cuenta",
    "criteria": "Proceso verificable de borrado según obligaciones aplicables.",
    "review": {
      "where": "Ruta prevista: Perfil o cuenta → Eliminar cuenta",
      "preparation": "El administrador debe entregar la función y su URL de pruebas antes de ejecutarla.",
      "steps": [
        "Usa una cuenta desechable creada por el administrador y revisa las confirmaciones y el alcance del borrado.",
        "Ejecuta el procedimiento solo en esa cuenta de pruebas y verifica el resultado con el administrador. Si no existe la opción o no hay cuenta desechable, marca Bloqueado."
      ],
      "kind": "planned",
      "note": "Si no se entregó la función o la URL de pruebas, marca Bloqueado / aún no disponible y explica qué falta."
    }
  },
  {
    "id": "F-L04",
    "version": "full",
    "group": "Privacidad y cumplimiento",
    "priority": "P0",
    "source": "https://chatgpt.com/space/page_c1b79e094d208191a272233d60fd01ab",
    "title": "Eliminar datos musicales",
    "criteria": "Diferenciar papelera, borrado definitivo y retención histórica.",
    "review": {
      "where": "Aplicación Full de pruebas → Herramientas e instrucciones → Respaldos y papelera y procedimiento previsto de eliminación definitiva",
      "preparation": "Requiere al administrador o a una persona técnica con acceso al entorno de pruebas.",
      "steps": [
        "En una copia de prueba, elimina y restaura una canción para comprobar la papelera.",
        "Revisa con el administrador si existe un procedimiento diferente para borrado definitivo y retención de copias. No confundas mover a papelera con eliminar de todos los respaldos."
      ],
      "kind": "technical",
      "note": ""
    }
  },
  {
    "id": "F-L05",
    "version": "full",
    "group": "Privacidad y cumplimiento",
    "priority": "P0",
    "source": "https://chatgpt.com/space/page_c1b79e094d208191a272233d60fd01ab",
    "title": "Selección de país",
    "criteria": "Aplicar restricciones reales, sin falsa promesa de residencia.",
    "review": {
      "where": "Ruta prevista: primer ingreso → selección de país",
      "preparation": "El administrador debe entregar la función y su URL de pruebas antes de ejecutarla.",
      "steps": [
        "En un perfil de pruebas nuevo, busca la selección de país.",
        "Si existe, cambia entre dos países y revisa qué avisos o restricciones cambian realmente; registra si solo cambia una etiqueta."
      ],
      "kind": "planned",
      "note": "Si no se entregó la función o la URL de pruebas, marca Bloqueado / aún no disponible y explica qué falta."
    }
  },
  {
    "id": "F-L06",
    "version": "full",
    "group": "Privacidad y cumplimiento",
    "priority": "P0",
    "source": "https://chatgpt.com/space/page_c1b79e094d208191a272233d60fd01ab",
    "title": "Transferencia internacional",
    "criteria": "Revisar proveedores, regiones y garantías.",
    "review": {
      "where": "Documentación de privacidad y configuración de proveedores de pruebas",
      "preparation": "Requiere al administrador o a una persona técnica con acceso al entorno de pruebas.",
      "steps": [
        "El administrador identifica qué proveedor guarda los datos de aplicación y cuáles guardan las evaluaciones.",
        "Contrasta esa configuración con el aviso de privacidad entregado; registra diferencias o documentación pendiente, sin deducir residencia de datos por el país del usuario."
      ],
      "kind": "technical",
      "note": ""
    }
  },
  {
    "id": "F-L07",
    "version": "full",
    "group": "Privacidad y cumplimiento",
    "priority": "P0",
    "source": "https://chatgpt.com/space/page_c1b79e094d208191a272233d60fd01ab",
    "title": "Incidentes de seguridad",
    "criteria": "Responsables, avisos y respuesta documentados.",
    "review": {
      "where": "Documentación operativa → procedimiento y contacto de incidentes",
      "preparation": "Requiere al administrador o a una persona técnica con acceso al entorno de pruebas.",
      "steps": [
        "Solicita al administrador el procedimiento de respuesta y el contacto para reportar una incidencia de seguridad.",
        "Simula un aviso ficticio y revisa a quién se deriva, cómo se registra y cómo se comunica el estado; no provoques un incidente real."
      ],
      "kind": "technical",
      "note": ""
    }
  },
  {
    "id": "F-L08",
    "version": "full",
    "group": "Privacidad y cumplimiento",
    "priority": "P0",
    "source": "https://chatgpt.com/space/page_c1b79e094d208191a272233d60fd01ab",
    "title": "Derechos de autor",
    "criteria": "No distribuir partituras protegidas sin permiso.",
    "review": {
      "where": "Edición → adjuntos; cualquier opción de publicación o de compartir",
      "preparation": "Usa la URL de la aplicación de pruebas y una canción ficticia; el formulario no sustituye el acceso a la aplicación.",
      "steps": [
        "Utiliza únicamente una imagen o partitura de tu autoría y revisa los avisos sobre materiales permitidos.",
        "Comprueba que el formulario de evaluación no publica esos archivos y registra cualquier opción que sugiera compartir material sin autorización."
      ],
      "kind": "app",
      "note": ""
    }
  },
  {
    "id": "F-L09",
    "version": "full",
    "group": "Privacidad y cumplimiento",
    "priority": "P0",
    "source": "https://chatgpt.com/space/page_c1b79e094d208191a272233d60fd01ab",
    "title": "Licencias de gráficos y sonidos",
    "criteria": "Comprobar licencias de símbolos, fuentes y muestras.",
    "review": {
      "where": "Repositorio y documentación de recursos gráficos, fuentes y sonidos",
      "preparation": "Requiere al administrador o a una persona técnica con acceso al entorno de pruebas.",
      "steps": [
        "La persona técnica enumera las fuentes, símbolos y sonidos incluidos en el despliegue de prueba.",
        "Localiza sus licencias y comprueba que la atribución o condiciones necesarias estén documentadas; marca Bloqueado si falta evidencia."
      ],
      "kind": "technical",
      "note": ""
    }
  },
  {
    "id": "F-L10",
    "version": "full",
    "group": "Privacidad y cumplimiento",
    "priority": "P0",
    "source": "https://chatgpt.com/space/page_c1b79e094d208191a272233d60fd01ab",
    "title": "Accesibilidad WCAG 2.2 AA",
    "criteria": "Teclado, contraste, lectores y control táctil.",
    "review": {
      "where": "Aplicación y formulario → navegación por teclado, contraste y controles táctiles",
      "preparation": "Usa la URL de la aplicación de pruebas y una canción ficticia; el formulario no sustituye el acceso a la aplicación.",
      "steps": [
        "Recorre menús, formularios y diálogos con Tab, Enter y Escape; verifica foco visible y etiquetas comprensibles.",
        "Repite con zoom y en iPad; anota controles ilegibles o inaccesibles. La certificación completa de accesibilidad requiere la revisión técnica correspondiente."
      ],
      "kind": "app",
      "note": ""
    }
  },
  {
    "id": "F-T01",
    "version": "full",
    "group": "Pruebas y publicación",
    "priority": "P0",
    "source": "https://chatgpt.com/space/page_c1b79e094d208191a272233d60fd01ab",
    "title": "CI de la versión candidata",
    "criteria": "Todas las pruebas automatizadas pasan.",
    "review": {
      "where": "GitHub → Actions → ejecución correspondiente a la versión candidata",
      "preparation": "Requiere al administrador o a una persona técnica con acceso al entorno de pruebas.",
      "steps": [
        "El administrador identifica el commit desplegado y abre su ejecución de pruebas, no una de una versión anterior.",
        "Comprueba resultado, pruebas fallidas o omitidas y enlaza la evidencia en el comentario."
      ],
      "kind": "technical",
      "note": ""
    }
  },
  {
    "id": "F-T02",
    "version": "full",
    "group": "Pruebas y publicación",
    "priority": "P0",
    "source": "https://chatgpt.com/space/page_c1b79e094d208191a272233d60fd01ab",
    "title": "Windows Chrome y Firefox",
    "criteria": "Navegación, teclado, datos y metrónomo.",
    "review": {
      "where": "Windows → Chrome y Firefox → URL de pruebas",
      "preparation": "Usa la URL de la aplicación de pruebas y una canción ficticia; el formulario no sustituye el acceso a la aplicación.",
      "steps": [
        "En cada navegador, crea un tema ficticio, escribe una nota, guarda y vuelve a abrir.",
        "Reproduce, pausa, configura un loop y navega con teclado; anota navegador y versión para cualquier fallo."
      ],
      "kind": "app",
      "note": ""
    }
  },
  {
    "id": "F-T03",
    "version": "full",
    "group": "Pruebas y publicación",
    "priority": "P0",
    "source": "https://chatgpt.com/space/page_c1b79e094d208191a272233d60fd01ab",
    "title": "iPad Safari real",
    "criteria": "Arrastre, toque, suspensión, reanudación y audio.",
    "review": {
      "where": "iPad → Safari → URL de pruebas",
      "preparation": "Usa la URL de la aplicación de pruebas y una canción ficticia; el formulario no sustituye el acceso a la aplicación.",
      "steps": [
        "Prueba selección y toque, desplazamiento y controles de audio con una canción ficticia. Prueba arrastre solo si la versión ya lo ofrece.",
        "Bloquea y desbloquea el iPad, regresa a Safari y comprueba recuperación de posición y audio; anota orientación y versión de iPadOS."
      ],
      "kind": "app",
      "note": ""
    }
  },
  {
    "id": "F-T04",
    "version": "full",
    "group": "Pruebas y publicación",
    "priority": "P0",
    "source": "https://chatgpt.com/space/page_c1b79e094d208191a272233d60fd01ab",
    "title": "Vista móvil",
    "criteria": "Orientación, scroll y botones legibles.",
    "review": {
      "where": "Teléfono → URL de pruebas → vertical y horizontal",
      "preparation": "Usa la URL de la aplicación de pruebas y una canción ficticia; el formulario no sustituye el acceso a la aplicación.",
      "steps": [
        "Abre Inicio, Edición, Estudio y este formulario en ambas orientaciones.",
        "Comprueba que puedes leer, desplazarte, cerrar diálogos y pulsar Guardar sin que otro elemento tape los controles."
      ],
      "kind": "app",
      "note": ""
    }
  },
  {
    "id": "F-T05",
    "version": "full",
    "group": "Pruebas y publicación",
    "priority": "P0",
    "source": "https://chatgpt.com/space/page_c1b79e094d208191a272233d60fd01ab",
    "title": "Reglas Firebase reales",
    "criteria": "Acceso permitido y denegación indebida verificables.",
    "review": {
      "where": "Firebase de pruebas → emulador o cuentas autorizadas A y B",
      "preparation": "Requiere al administrador o a una persona técnica con acceso al entorno de pruebas.",
      "steps": [
        "La persona técnica ejecuta casos de acceso permitido y denegado para datos propios, ajenos y administración.",
        "Contrasta el archivo de reglas probado con las reglas activas del proyecto y registra proyecto, versión y resultados."
      ],
      "kind": "technical",
      "note": ""
    }
  },
  {
    "id": "F-T06",
    "version": "full",
    "group": "Pruebas y publicación",
    "priority": "P0",
    "source": "https://chatgpt.com/space/page_c1b79e094d208191a272233d60fd01ab",
    "title": "Prueba de rollback",
    "criteria": "Recuperación documentada sin pérdida de datos.",
    "review": {
      "where": "Entorno aislado → procedimiento de rollback",
      "preparation": "Requiere al administrador o a una persona técnica con acceso al entorno de pruebas.",
      "steps": [
        "El administrador prepara respaldo de datos y una versión de código conocida antes del ensayo.",
        "Vuelve a esa versión en pruebas y recupera una canción de ejemplo; documenta que código y datos se pueden usar juntos."
      ],
      "kind": "technical",
      "note": ""
    }
  },
  {
    "id": "F-T07",
    "version": "full",
    "group": "Pruebas y publicación",
    "priority": "P0",
    "source": "https://chatgpt.com/space/page_c1b79e094d208191a272233d60fd01ab",
    "title": "Smoke test de producción",
    "criteria": "HTTPS, rutas, carga, sesión, datos.",
    "review": {
      "where": "URL pública de producción, después de autorización de publicación",
      "preparation": "Requiere al administrador o a una persona técnica con acceso al entorno de pruebas.",
      "steps": [
        "Tras una publicación autorizada, abre el dominio y comprueba HTTPS, carga de recursos y enlaces básicos.",
        "Con una cuenta exclusiva de pruebas verifica inicio de sesión y reapertura de un tema. Mientras no exista autorización o despliegue público de esa versión, marca Bloqueado."
      ],
      "kind": "technical",
      "note": ""
    }
  },
  {
    "id": "F-T08",
    "version": "full",
    "group": "Pruebas y publicación",
    "priority": "P0",
    "source": "https://chatgpt.com/space/page_c1b79e094d208191a272233d60fd01ab",
    "title": "Sin incidencias críticas",
    "criteria": "Bloqueos y defectos graves resueltos antes de publicar.",
    "review": {
      "where": "Panel de resultados → incidencias de la versión candidata",
      "preparation": "Requiere al administrador o a una persona técnica con acceso al entorno de pruebas.",
      "steps": [
        "El administrador reúne las incidencias de esta misma versión y localiza bloqueos de acceso, pérdida de datos y fallos graves.",
        "Repite los casos corregidos y adjunta evidencia; un conjunto de pruebas aprobadas no cierra por sí solo una incidencia real."
      ],
      "kind": "technical",
      "note": ""
    }
  },
  {
    "id": "F-A01",
    "version": "full",
    "group": "Funciones avanzadas futuras",
    "priority": "P2",
    "source": "https://chatgpt.com/space/page_c1b79e094d208191a272233d60fd01ab",
    "title": "Síntesis opcional de las notas",
    "criteria": "Audio de notas no interfiere con click.",
    "review": {
      "where": "Ruta prevista: Minieditor → reproducción de notas sintetizadas",
      "preparation": "El administrador debe entregar la función y su URL de pruebas antes de ejecutarla.",
      "steps": [
        "Cuando esté disponible, activa y desactiva el sonido de las notas escritas mientras mantienes el metrónomo.",
        "Comprueba que suena el patrón correcto y que cambiar esta opción no modifica el clic ni el BPM."
      ],
      "kind": "planned",
      "note": "Si no se entregó la función o la URL de pruebas, marca Bloqueado / aún no disponible y explica qué falta."
    }
  },
  {
    "id": "F-A02",
    "version": "full",
    "group": "Funciones avanzadas futuras",
    "priority": "P2",
    "source": "https://chatgpt.com/space/page_c1b79e094d208191a272233d60fd01ab",
    "title": "MusicXML editable",
    "criteria": "Importar, validar y reexportar partitura.",
    "review": {
      "where": "Ruta prevista: Minieditor → Importar / Exportar MusicXML",
      "preparation": "El administrador debe entregar la función y su URL de pruebas antes de ejecutarla.",
      "steps": [
        "Importa un MusicXML propio con figuras y métricas conocidas y modifica una nota.",
        "Exporta y vuelve a importar el archivo; compara duración, instrumentos y compases."
      ],
      "kind": "planned",
      "note": "Si no se entregó la función o la URL de pruebas, marca Bloqueado / aún no disponible y explica qué falta."
    }
  },
  {
    "id": "F-A03",
    "version": "full",
    "group": "Funciones avanzadas futuras",
    "priority": "P2",
    "source": "https://chatgpt.com/space/page_c1b79e094d208191a272233d60fd01ab",
    "title": "Exportar PNG y PDF",
    "criteria": "Salida correcta y legítima de material propio.",
    "review": {
      "where": "Ruta prevista: Minieditor → Exportar PNG / PDF",
      "preparation": "El administrador debe entregar la función y su URL de pruebas antes de ejecutarla.",
      "steps": [
        "Prepara un fragmento propio de varios compases y exporta ambos formatos cuando estén disponibles.",
        "Abre los archivos descargados y comprueba que no faltan notas, nombres, márgenes o compases."
      ],
      "kind": "planned",
      "note": "Si no se entregó la función o la URL de pruebas, marca Bloqueado / aún no disponible y explica qué falta."
    }
  },
  {
    "id": "F-A04",
    "version": "full",
    "group": "Funciones avanzadas futuras",
    "priority": "P2",
    "source": "https://chatgpt.com/space/page_c1b79e094d208191a272233d60fd01ab",
    "title": "Compartir archivos",
    "criteria": "Permisos explícitos para archivos compartidos.",
    "review": {
      "where": "Ruta prevista: Minieditor → exportar y compartir archivos",
      "preparation": "El administrador debe entregar la función y su URL de pruebas antes de ejecutarla.",
      "steps": [
        "Exporta un fragmento propio y comprueba qué archivo se entrega y si se pide elegir expresamente el destino.",
        "Comparte solo con otra cuenta de pruebas y verifica que el archivo recibido abre correctamente; no uses material ajeno."
      ],
      "kind": "planned",
      "note": "Si no se entregó la función o la URL de pruebas, marca Bloqueado / aún no disponible y explica qué falta."
    }
  },
  {
    "id": "F-A05",
    "version": "full",
    "group": "Funciones avanzadas futuras",
    "priority": "P2",
    "source": "https://chatgpt.com/space/page_c1b79e094d208191a272233d60fd01ab",
    "title": "Reproductor musical personal",
    "criteria": "Evaluar audio propio, almacenamiento y loop A/B.",
    "review": {
      "where": "Ruta futura: reproductor musical personal",
      "preparation": "El administrador debe entregar la función y su URL de pruebas antes de ejecutarla.",
      "steps": [
        "Cuando se retome y esté disponible el módulo, carga audio propio y prueba reproducir y pausar.",
        "Marca un intervalo A/B y comprueba repetición y almacenamiento según lo que se haya anunciado para esa entrega."
      ],
      "kind": "planned",
      "note": "El reproductor personal está estudiado como función futura, independiente del metrónomo y de la síntesis del minieditor."
    }
  },
  {
    "id": "F-A06",
    "version": "full",
    "group": "Funciones avanzadas futuras",
    "priority": "P2",
    "source": "https://chatgpt.com/space/page_c1b79e094d208191a272233d60fd01ab",
    "title": "Salas compartidas y progreso",
    "criteria": "Validar aislamiento y colaboración antes de retomar PR #12.",
    "review": {
      "where": "Ruta futura: salas compartidas y progreso de estudio",
      "preparation": "El administrador debe entregar la función y su URL de pruebas antes de ejecutarla.",
      "steps": [
        "El administrador prepara una sala y dos cuentas de pruebas con permisos diferentes.",
        "Comprueba invitación, acceso y progreso, y que una cuenta ajena a la sala no puede leer su contenido."
      ],
      "kind": "planned",
      "note": "Si no se entregó la función o la URL de pruebas, marca Bloqueado / aún no disponible y explica qué falta."
    }
  },
  {
    "id": "I-A01",
    "version": "initial",
    "group": "Acceso y experiencia Inicial",
    "priority": "P0",
    "source": "https://github.com/osdrumm-sudo/kernnel-estudio-musical/pull/24",
    "title": "Google y acceso autorizado",
    "criteria": "Ingreso y cierre sin mezclas entre usuarios.",
    "review": {
      "where": "Aplicación Inicial de pruebas → Ingreso / Salir",
      "preparation": "Necesitas la URL independiente de Inicial y una cuenta de pruebas; seleccionar Inicial en el formulario no abre esa aplicación.",
      "steps": [
        "Entra con una cuenta de prueba autorizada y crea un tema identificable.",
        "Cierra sesión y entra con una segunda cuenta; comprueba que no se muestra la biblioteca de la primera."
      ],
      "kind": "planned",
      "note": "Si no se entregó la función o la URL de pruebas, marca Bloqueado / aún no disponible y explica qué falta."
    }
  },
  {
    "id": "I-A02",
    "version": "initial",
    "group": "Acceso y experiencia Inicial",
    "priority": "P0",
    "source": "https://github.com/osdrumm-sudo/kernnel-estudio-musical/pull/24",
    "title": "Selector de versión",
    "criteria": "Elegir Full e Inicial con estado inequívoco.",
    "review": {
      "where": "Este formulario de evaluación por enlace compartido → tarjetas Full / Inicial",
      "preparation": "Usa este formulario y respuestas ficticias.",
      "steps": [
        "Pulsa Inicial y comprueba el nombre de la versión y los ítems I- visibles.",
        "Pasa a Full si tu enlace lo permite y vuelve a Inicial; cada versión debe conservar sus respuestas propias."
      ],
      "kind": "portal",
      "note": ""
    }
  },
  {
    "id": "I-A03",
    "version": "initial",
    "group": "Acceso y experiencia Inicial",
    "priority": "P0",
    "source": "https://github.com/osdrumm-sudo/kernnel-estudio-musical/pull/24",
    "title": "Interfaz Inicial diferenciada",
    "criteria": "No presentar herramientas Full como disponibles.",
    "review": {
      "where": "Aplicación Inicial de pruebas → Inicio, Edición y Estudio",
      "preparation": "Necesitas la URL independiente de Inicial y una cuenta de pruebas; seleccionar Inicial en el formulario no abre esa aplicación.",
      "steps": [
        "Recorre las herramientas que se hayan anunciado para Inicial.",
        "Comprueba que las funciones exclusivas de Full no aparecen como utilizables; registra controles que lleven a funciones inexistentes."
      ],
      "kind": "planned",
      "note": "Si no se entregó la función o la URL de pruebas, marca Bloqueado / aún no disponible y explica qué falta."
    }
  },
  {
    "id": "I-A04",
    "version": "initial",
    "group": "Acceso y experiencia Inicial",
    "priority": "P0",
    "source": "https://github.com/osdrumm-sudo/kernnel-estudio-musical/pull/24",
    "title": "Primer repertorio",
    "criteria": "Creación intuitiva desde Inicio.",
    "review": {
      "where": "Aplicación Inicial de pruebas → Inicio → Crear repertorio",
      "preparation": "Necesitas la URL independiente de Inicial y una cuenta de pruebas; seleccionar Inicial en el formulario no abre esa aplicación.",
      "steps": [
        "En una cuenta vacía de pruebas, crea el primer repertorio con un nombre reconocible.",
        "Vuelve a Inicio, ábrelo y comprueba que puedes comenzar a agregar temas."
      ],
      "kind": "planned",
      "note": "Si no se entregó la función o la URL de pruebas, marca Bloqueado / aún no disponible y explica qué falta."
    }
  },
  {
    "id": "I-A05",
    "version": "initial",
    "group": "Acceso y experiencia Inicial",
    "priority": "P0",
    "source": "https://github.com/osdrumm-sudo/kernnel-estudio-musical/pull/24",
    "title": "Nuevo tema en repertorio",
    "criteria": "Formularios contextuales y destino confirmado.",
    "review": {
      "where": "Aplicación Inicial de pruebas → Inicio → repertorio → Crear tema",
      "preparation": "Necesitas la URL independiente de Inicial y una cuenta de pruebas; seleccionar Inicial en el formulario no abre esa aplicación.",
      "steps": [
        "Abre un repertorio, crea un tema ficticio y revisa el destino que muestra el formulario.",
        "Guarda y vuelve al repertorio: el tema debe aparecer allí."
      ],
      "kind": "planned",
      "note": "Si no se entregó la función o la URL de pruebas, marca Bloqueado / aún no disponible y explica qué falta."
    }
  },
  {
    "id": "I-A06",
    "version": "initial",
    "group": "Acceso y experiencia Inicial",
    "priority": "P0",
    "source": "https://github.com/osdrumm-sudo/kernnel-estudio-musical/pull/24",
    "title": "Contenido previo preservado",
    "criteria": "No truncar anotaciones históricas.",
    "review": {
      "where": "Aplicación Inicial de pruebas → Importar copia anterior y abrir anotaciones",
      "preparation": "Necesitas la URL independiente de Inicial y una cuenta de pruebas; seleccionar Inicial en el formulario no abre esa aplicación.",
      "steps": [
        "Importa una copia ficticia con anotaciones que superen el límite nuevo.",
        "Abre y vuelve a guardar sin editar el texto; comprueba que no se ha truncado el contenido histórico."
      ],
      "kind": "planned",
      "note": "Si no se entregó la función o la URL de pruebas, marca Bloqueado / aún no disponible y explica qué falta."
    }
  },
  {
    "id": "I-A07",
    "version": "initial",
    "group": "Acceso y experiencia Inicial",
    "priority": "P0",
    "source": "https://github.com/osdrumm-sudo/kernnel-estudio-musical/pull/24",
    "title": "Accesibilidad móvil",
    "criteria": "Táctil, foco y tamaños en pantalla pequeña.",
    "review": {
      "where": "Aplicación Inicial de pruebas → Interfaz en teléfono e iPad",
      "preparation": "Necesitas la URL independiente de Inicial y una cuenta de pruebas; seleccionar Inicial en el formulario no abre esa aplicación.",
      "steps": [
        "Recorre Inicio, formularios y Estudio con el dedo, en vertical y horizontal.",
        "Comprueba foco, tamaños, desplazamiento y acceso a los botones sin recortes."
      ],
      "kind": "planned",
      "note": "Si no se entregó la función o la URL de pruebas, marca Bloqueado / aún no disponible y explica qué falta."
    }
  },
  {
    "id": "I-A08",
    "version": "initial",
    "group": "Acceso y experiencia Inicial",
    "priority": "P0",
    "source": "https://github.com/osdrumm-sudo/kernnel-estudio-musical/pull/24",
    "title": "Disponibilidad real visible",
    "criteria": "No afirmar que Inicial se publicó si está en desarrollo.",
    "review": {
      "where": "Este formulario de evaluación por enlace compartido → selector Inicial y aviso de disponibilidad",
      "preparation": "Usa este formulario y respuestas ficticias.",
      "steps": [
        "Selecciona Inicial y lee el aviso sobre si su aplicación está disponible.",
        "Comprueba que evaluar el checklist no se presenta como prueba de que Inicial ya está publicada; si falta su URL, registra ese bloqueo."
      ],
      "kind": "portal",
      "note": ""
    }
  },
  {
    "id": "I-C01",
    "version": "initial",
    "group": "Cuotas e incentivo de Free",
    "priority": "P1",
    "source": "https://github.com/osdrumm-sudo/kernnel-estudio-musical/pull/24",
    "title": "Máximo 2 repertorios",
    "criteria": "Se aplica límite Inicial de dos repertorios.",
    "review": {
      "where": "Aplicación Inicial de pruebas → Inicio → Crear repertorio",
      "preparation": "Necesitas la URL independiente de Inicial y una cuenta de pruebas; seleccionar Inicial en el formulario no abre esa aplicación.",
      "steps": [
        "En una cuenta nueva, crea dos repertorios de pruebas.",
        "Intenta crear el tercero: comprueba el aviso de límite y que no se creó un repertorio adicional por otra ruta."
      ],
      "kind": "planned",
      "note": "Si no se entregó la función o la URL de pruebas, marca Bloqueado / aún no disponible y explica qué falta."
    }
  },
  {
    "id": "I-C02",
    "version": "initial",
    "group": "Cuotas e incentivo de Free",
    "priority": "P1",
    "source": "https://github.com/osdrumm-sudo/kernnel-estudio-musical/pull/24",
    "title": "Máximo 4 canciones",
    "criteria": "Se admiten cuatro por repertorio.",
    "review": {
      "where": "Aplicación Inicial de pruebas → Un repertorio → Crear tema",
      "preparation": "Necesitas la URL independiente de Inicial y una cuenta de pruebas; seleccionar Inicial en el formulario no abre esa aplicación.",
      "steps": [
        "Agrega cuatro canciones ficticias al mismo repertorio.",
        "Intenta una quinta y revisa el aviso; comprueba que las cuatro anteriores siguen disponibles."
      ],
      "kind": "planned",
      "note": "Si no se entregó la función o la URL de pruebas, marca Bloqueado / aún no disponible y explica qué falta."
    }
  },
  {
    "id": "I-C03",
    "version": "initial",
    "group": "Cuotas e incentivo de Free",
    "priority": "P1",
    "source": "https://github.com/osdrumm-sudo/kernnel-estudio-musical/pull/24",
    "title": "Límite de texto 50",
    "criteria": "Validar longitud en campo acordado.",
    "review": {
      "where": "Aplicación Inicial de pruebas → Campo de anotación con límite de texto",
      "preparation": "Necesitas la URL independiente de Inicial y una cuenta de pruebas; seleccionar Inicial en el formulario no abre esa aplicación.",
      "steps": [
        "Escribe exactamente 50 letras y después intenta agregar una más. Prueba también espacios y signos.",
        "Comprueba que el contador y la validación aplican la regla acordada, sin contar espacios ni signos como letras."
      ],
      "kind": "planned",
      "note": "Si no se entregó la función o la URL de pruebas, marca Bloqueado / aún no disponible y explica qué falta."
    }
  },
  {
    "id": "I-C04",
    "version": "initial",
    "group": "Cuotas e incentivo de Free",
    "priority": "P1",
    "source": "https://github.com/osdrumm-sudo/kernnel-estudio-musical/pull/24",
    "title": "Conteo Unicode seguro",
    "criteria": "No cortar caracteres combinados.",
    "review": {
      "where": "Aplicación Inicial de pruebas → Campo de anotación y contador",
      "preparation": "Necesitas la URL independiente de Inicial y una cuenta de pruebas; seleccionar Inicial en el formulario no abre esa aplicación.",
      "steps": [
        "Escribe acentos, ñ y letras con acento combinado cerca del límite.",
        "Guarda y reabre; comprueba que no quedan caracteres partidos y que el conteo es consistente."
      ],
      "kind": "planned",
      "note": "Si no se entregó la función o la URL de pruebas, marca Bloqueado / aún no disponible y explica qué falta."
    }
  },
  {
    "id": "I-C05",
    "version": "initial",
    "group": "Cuotas e incentivo de Free",
    "priority": "P1",
    "source": "https://github.com/osdrumm-sudo/kernnel-estudio-musical/pull/24",
    "title": "Contador de cupos",
    "criteria": "Mostrar límites y consumo actual.",
    "review": {
      "where": "Aplicación Inicial de pruebas → Tarjeta de repertorio y campos limitados",
      "preparation": "Necesitas la URL independiente de Inicial y una cuenta de pruebas; seleccionar Inicial en el formulario no abre esa aplicación.",
      "steps": [
        "Crea y elimina contenido de prueba dentro de los límites.",
        "Revisa que los contadores reflejan los cupos ocupados y libres, también después de recargar."
      ],
      "kind": "planned",
      "note": "Si no se entregó la función o la URL de pruebas, marca Bloqueado / aún no disponible y explica qué falta."
    }
  },
  {
    "id": "I-C06",
    "version": "initial",
    "group": "Cuotas e incentivo de Free",
    "priority": "P1",
    "source": "https://github.com/osdrumm-sudo/kernnel-estudio-musical/pull/24",
    "title": "Validación de cupos en servidor",
    "criteria": "No basta esconder controles en HTML.",
    "review": {
      "where": "Aplicación Inicial de pruebas → Validación de cuotas del servidor",
      "preparation": "Necesitas la URL independiente de Inicial y una cuenta de pruebas; seleccionar Inicial en el formulario no abre esa aplicación.",
      "steps": [
        "La persona técnica intenta desde el entorno de pruebas guardar una operación que exceda el cupo.",
        "Comprueba que el servidor la rechaza aunque no se utilice el formulario habitual y que las cuotas de otras cuentas no cambian."
      ],
      "kind": "technical",
      "note": ""
    }
  },
  {
    "id": "I-C07",
    "version": "initial",
    "group": "Cuotas e incentivo de Free",
    "priority": "P1",
    "source": "https://github.com/osdrumm-sudo/kernnel-estudio-musical/pull/24",
    "title": "Tres encuentros distintos",
    "criteria": "No se cuentan encuentros repetidos.",
    "review": {
      "where": "Aplicación Inicial de pruebas → Avisos al alcanzar límites",
      "preparation": "Necesitas la URL independiente de Inicial y una cuenta de pruebas; seleccionar Inicial en el formulario no abre esa aplicación.",
      "steps": [
        "Con datos ficticios, provoca tres encuentros distintos con el límite según la regla de la versión.",
        "Repite pulsaciones dentro del mismo aviso y revisa que no se cuenten como encuentros nuevos."
      ],
      "kind": "planned",
      "note": "Si no se entregó la función o la URL de pruebas, marca Bloqueado / aún no disponible y explica qué falta."
    }
  },
  {
    "id": "I-C08",
    "version": "initial",
    "group": "Cuotas e incentivo de Free",
    "priority": "P1",
    "source": "https://github.com/osdrumm-sudo/kernnel-estudio-musical/pull/24",
    "title": "Activación explícita del beneficio",
    "criteria": "Aceptación una sola vez.",
    "review": {
      "where": "Aplicación Inicial de pruebas → Aviso de ampliación de capacidad",
      "preparation": "Necesitas la URL independiente de Inicial y una cuenta de pruebas; seleccionar Inicial en el formulario no abre esa aplicación.",
      "steps": [
        "Al cumplir las condiciones de pruebas para el beneficio, abre el aviso y cancela una vez.",
        "Vuelve a abrir y acepta: comprueba que la activación requiere esa elección y ocurre una sola vez."
      ],
      "kind": "planned",
      "note": "Si no se entregó la función o la URL de pruebas, marca Bloqueado / aún no disponible y explica qué falta."
    }
  },
  {
    "id": "I-C09",
    "version": "initial",
    "group": "Cuotas e incentivo de Free",
    "priority": "P1",
    "source": "https://github.com/osdrumm-sudo/kernnel-estudio-musical/pull/24",
    "title": "Ampliar a 3 repertorios y 5 canciones",
    "criteria": "Beneficio permanente y correcto.",
    "review": {
      "where": "Aplicación Inicial de pruebas → Contadores y creación tras activar el beneficio",
      "preparation": "Necesitas la URL independiente de Inicial y una cuenta de pruebas; seleccionar Inicial en el formulario no abre esa aplicación.",
      "steps": [
        "Activa el beneficio con la cuenta de pruebas preparada por el administrador.",
        "Comprueba los cupos anunciados de tres repertorios y cinco canciones por repertorio; intenta superar cada nuevo límite."
      ],
      "kind": "planned",
      "note": "Si no se entregó la función o la URL de pruebas, marca Bloqueado / aún no disponible y explica qué falta."
    }
  },
  {
    "id": "I-C10",
    "version": "initial",
    "group": "Cuotas e incentivo de Free",
    "priority": "P1",
    "source": "https://github.com/osdrumm-sudo/kernnel-estudio-musical/pull/24",
    "title": "Ampliación de texto a 55",
    "criteria": "Ampliar límite sin perder contenido.",
    "review": {
      "where": "Aplicación Inicial de pruebas → Anotación después de activar el beneficio",
      "preparation": "Necesitas la URL independiente de Inicial y una cuenta de pruebas; seleccionar Inicial en el formulario no abre esa aplicación.",
      "steps": [
        "Tras activar la ampliación, prueba un texto de 55 letras y luego agrega una más.",
        "Comprueba el nuevo límite y que no desaparecieron anotaciones guardadas antes del beneficio."
      ],
      "kind": "planned",
      "note": "Si no se entregó la función o la URL de pruebas, marca Bloqueado / aún no disponible y explica qué falta."
    }
  },
  {
    "id": "I-C11",
    "version": "initial",
    "group": "Cuotas e incentivo de Free",
    "priority": "P1",
    "source": "https://github.com/osdrumm-sudo/kernnel-estudio-musical/pull/24",
    "title": "Incentivo por identidad",
    "criteria": "Se conserva al cambiar de dispositivo.",
    "review": {
      "where": "Aplicación Inicial de pruebas → Cuenta con beneficio en un segundo dispositivo",
      "preparation": "Necesitas la URL independiente de Inicial y una cuenta de pruebas; seleccionar Inicial en el formulario no abre esa aplicación.",
      "steps": [
        "Activa el beneficio, sincroniza y cierra la sesión de prueba.",
        "Entra con esa misma cuenta en otro dispositivo autorizado y verifica sus cupos ampliados."
      ],
      "kind": "planned",
      "note": "Si no se entregó la función o la URL de pruebas, marca Bloqueado / aún no disponible y explica qué falta."
    }
  },
  {
    "id": "I-C12",
    "version": "initial",
    "group": "Cuotas e incentivo de Free",
    "priority": "P1",
    "source": "https://github.com/osdrumm-sudo/kernnel-estudio-musical/pull/24",
    "title": "No eliminar datos por reducción",
    "criteria": "Canciones y notas no se pierden al cambiar cupo.",
    "review": {
      "where": "Aplicación Inicial de pruebas → Biblioteca con cupos reducidos en entorno de prueba",
      "preparation": "Necesitas la URL independiente de Inicial y una cuenta de pruebas; seleccionar Inicial en el formulario no abre esa aplicación.",
      "steps": [
        "El administrador prepara una cuenta ficticia con contenido superior a una cuota que luego se reduce.",
        "Abre la biblioteca y comprueba que el contenido existente permanece; registra qué operaciones nuevas quedan limitadas."
      ],
      "kind": "technical",
      "note": ""
    }
  },
  {
    "id": "I-C13",
    "version": "initial",
    "group": "Cuotas e incentivo de Free",
    "priority": "P1",
    "source": "https://github.com/osdrumm-sudo/kernnel-estudio-musical/pull/24",
    "title": "No duplicar beneficios",
    "criteria": "Reintentos no entregan créditos repetidos.",
    "review": {
      "where": "Aplicación Inicial de pruebas → Activación del beneficio con reintentos",
      "preparation": "Necesitas la URL independiente de Inicial y una cuenta de pruebas; seleccionar Inicial en el formulario no abre esa aplicación.",
      "steps": [
        "La persona técnica repite la solicitud de activación o simula la repetición tras un corte de red.",
        "Comprueba que se concede una sola ampliación y que no crecen los cupos con cada reintento."
      ],
      "kind": "technical",
      "note": ""
    }
  },
  {
    "id": "I-C14",
    "version": "initial",
    "group": "Cuotas e incentivo de Free",
    "priority": "P1",
    "source": "https://github.com/osdrumm-sudo/kernnel-estudio-musical/pull/24",
    "title": "Avisos de límite",
    "criteria": "Mensajes claros en intentos excedidos.",
    "review": {
      "where": "Aplicación Inicial de pruebas → Avisos de límite en creación y anotaciones",
      "preparation": "Necesitas la URL independiente de Inicial y una cuenta de pruebas; seleccionar Inicial en el formulario no abre esa aplicación.",
      "steps": [
        "Intenta superar el cupo de repertorios, canciones y texto con datos ficticios.",
        "Lee cada mensaje: debe indicar el límite afectado y permitir volver sin perder lo que ya estaba guardado."
      ],
      "kind": "planned",
      "note": "Si no se entregó la función o la URL de pruebas, marca Bloqueado / aún no disponible y explica qué falta."
    }
  },
  {
    "id": "I-O01",
    "version": "initial",
    "group": "Trabajo sin conexión y dispositivo",
    "priority": "P0",
    "source": "https://github.com/osdrumm-sudo/kernnel-estudio-musical/pull/25",
    "title": "Aviso offline",
    "criteria": "Informar dónde queda trabajo guardado.",
    "review": {
      "where": "Aplicación Inicial de pruebas → Estado de conexión",
      "preparation": "Necesitas la URL independiente de Inicial y una cuenta de pruebas; seleccionar Inicial en el formulario no abre esa aplicación.",
      "steps": [
        "Con la cuenta de prueba ya abierta, corta la red y comienza una edición.",
        "Comprueba que el aviso indica que el trabajo queda en ese dispositivo y que debe continuarse allí al reconectar."
      ],
      "kind": "planned",
      "note": "Si no se entregó la función o la URL de pruebas, marca Bloqueado / aún no disponible y explica qué falta."
    }
  },
  {
    "id": "I-O02",
    "version": "initial",
    "group": "Trabajo sin conexión y dispositivo",
    "priority": "P0",
    "source": "https://github.com/osdrumm-sudo/kernnel-estudio-musical/pull/25",
    "title": "Continuar en mismo equipo",
    "criteria": "Reanudar y reconectar donde se inició offline.",
    "review": {
      "where": "Aplicación Inicial de pruebas → Edición offline y reconexión",
      "preparation": "Necesitas la URL independiente de Inicial y una cuenta de pruebas; seleccionar Inicial en el formulario no abre esa aplicación.",
      "steps": [
        "Escribe una anotación sin conexión y deja abierto ese mismo equipo.",
        "Restablece la red, espera la confirmación de sincronización y revisa que se conservó la anotación."
      ],
      "kind": "planned",
      "note": "Si no se entregó la función o la URL de pruebas, marca Bloqueado / aún no disponible y explica qué falta."
    }
  },
  {
    "id": "I-O03",
    "version": "initial",
    "group": "Trabajo sin conexión y dispositivo",
    "priority": "P0",
    "source": "https://github.com/osdrumm-sudo/kernnel-estudio-musical/pull/25",
    "title": "Borrador local persistente",
    "criteria": "Recarga no pierde ediciones.",
    "review": {
      "where": "Aplicación Inicial de pruebas → Edición sin red → recargar",
      "preparation": "Necesitas la URL independiente de Inicial y una cuenta de pruebas; seleccionar Inicial en el formulario no abre esa aplicación.",
      "steps": [
        "Desconecta y modifica una canción ficticia.",
        "Recarga en el mismo navegador y comprueba que el borrador sigue disponible antes de reconectar."
      ],
      "kind": "planned",
      "note": "Si no se entregó la función o la URL de pruebas, marca Bloqueado / aún no disponible y explica qué falta."
    }
  },
  {
    "id": "I-O04",
    "version": "initial",
    "group": "Trabajo sin conexión y dispositivo",
    "priority": "P0",
    "source": "https://github.com/osdrumm-sudo/kernnel-estudio-musical/pull/25",
    "title": "Reserva de dispositivo",
    "criteria": "Evitar doble sincronización activa.",
    "review": {
      "where": "Aplicación Inicial de pruebas → Misma cuenta en dos equipos",
      "preparation": "Necesitas la URL independiente de Inicial y una cuenta de pruebas; seleccionar Inicial en el formulario no abre esa aplicación.",
      "steps": [
        "El administrador prepara dos dispositivos y abre una edición en el primero.",
        "Intenta editar desde el segundo y comprueba el aviso o bloqueo que evite dos guardados simultáneos."
      ],
      "kind": "technical",
      "note": ""
    }
  },
  {
    "id": "I-O05",
    "version": "initial",
    "group": "Trabajo sin conexión y dispositivo",
    "priority": "P0",
    "source": "https://github.com/osdrumm-sudo/kernnel-estudio-musical/pull/25",
    "title": "Liberación tras guardado",
    "criteria": "Reserva se libera solo después de confirmar.",
    "review": {
      "where": "Aplicación Inicial de pruebas → Guardar y liberar el dispositivo de edición",
      "preparation": "Necesitas la URL independiente de Inicial y una cuenta de pruebas; seleccionar Inicial en el formulario no abre esa aplicación.",
      "steps": [
        "Con una edición de prueba reservada en un equipo, corta la red antes de terminar el guardado.",
        "Comprueba desde el segundo equipo que la reserva no se libera antes de confirmar el guardado; después reconecta y verifica la liberación."
      ],
      "kind": "technical",
      "note": ""
    }
  },
  {
    "id": "I-O06",
    "version": "initial",
    "group": "Trabajo sin conexión y dispositivo",
    "priority": "P0",
    "source": "https://github.com/osdrumm-sudo/kernnel-estudio-musical/pull/25",
    "title": "Cambios concurrentes",
    "criteria": "Bloquear sobrescritura destructiva.",
    "review": {
      "where": "Aplicación Inicial de pruebas → Edición concurrente en dos equipos",
      "preparation": "Necesitas la URL independiente de Inicial y una cuenta de pruebas; seleccionar Inicial en el formulario no abre esa aplicación.",
      "steps": [
        "Prepara dos cambios diferentes de un mismo tema y simula su envío concurrente en el entorno de pruebas.",
        "Comprueba que no se sobrescribe silenciosamente una versión y que se ofrece la resolución prevista."
      ],
      "kind": "technical",
      "note": ""
    }
  },
  {
    "id": "I-O07",
    "version": "initial",
    "group": "Trabajo sin conexión y dispositivo",
    "priority": "P0",
    "source": "https://github.com/osdrumm-sudo/kernnel-estudio-musical/pull/25",
    "title": "Recuperar reserva caducada",
    "criteria": "Cierre inesperado no bloquea para siempre.",
    "review": {
      "where": "Aplicación Inicial de pruebas → Reapertura tras cierre inesperado",
      "preparation": "Necesitas la URL independiente de Inicial y una cuenta de pruebas; seleccionar Inicial en el formulario no abre esa aplicación.",
      "steps": [
        "Con una cuenta de pruebas, deja una edición reservada y simula un cierre inesperado del navegador.",
        "Tras el plazo que indique la versión, intenta recuperar desde otro equipo y comprueba que la reserva no bloquea indefinidamente."
      ],
      "kind": "technical",
      "note": ""
    }
  },
  {
    "id": "I-O08",
    "version": "initial",
    "group": "Trabajo sin conexión y dispositivo",
    "priority": "P0",
    "source": "https://github.com/osdrumm-sudo/kernnel-estudio-musical/pull/25",
    "title": "Resolver borradores",
    "criteria": "Conservar y comparar tras reconexión.",
    "review": {
      "where": "Aplicación Inicial de pruebas → Aviso de conflicto de borradores al reconectar",
      "preparation": "Necesitas la URL independiente de Inicial y una cuenta de pruebas; seleccionar Inicial en el formulario no abre esa aplicación.",
      "steps": [
        "El administrador entrega un caso con un borrador local y otro cambio remoto.",
        "Abre la resolución, compara ambos y conserva el elegido; comprueba que cancelar no borra ninguno."
      ],
      "kind": "technical",
      "note": ""
    }
  },
  {
    "id": "I-O09",
    "version": "initial",
    "group": "Trabajo sin conexión y dispositivo",
    "priority": "P0",
    "source": "https://github.com/osdrumm-sudo/kernnel-estudio-musical/pull/25",
    "title": "Pruebas Firebase Emulator",
    "criteria": "Reglas y transacciones con usuarios ficticios.",
    "review": {
      "where": "Aplicación Inicial de pruebas → Pruebas de reglas en Firebase Emulator",
      "preparation": "Necesitas la URL independiente de Inicial y una cuenta de pruebas; seleccionar Inicial en el formulario no abre esa aplicación.",
      "steps": [
        "La persona técnica ejecuta los casos de cuotas, permisos y concurrencia con usuarios ficticios.",
        "Revisa resultados permitidos y denegados, salida del proceso y versión del archivo de reglas probado."
      ],
      "kind": "technical",
      "note": ""
    }
  },
  {
    "id": "I-O10",
    "version": "initial",
    "group": "Trabajo sin conexión y dispositivo",
    "priority": "P0",
    "source": "https://github.com/osdrumm-sudo/kernnel-estudio-musical/pull/25",
    "title": "Prueba en dispositivos reales",
    "criteria": "Windows, iPad y Android con desconexión.",
    "review": {
      "where": "Aplicación Inicial de pruebas → Windows, iPad y Android → red/offline",
      "preparation": "Necesitas la URL independiente de Inicial y una cuenta de pruebas; seleccionar Inicial en el formulario no abre esa aplicación.",
      "steps": [
        "Repite crear, editar, desconectar, recargar y reconectar en cada dispositivo disponible.",
        "Compara guardado local y nube, y anota sistema, navegador y pasos exactos de cualquier pérdida o duplicado."
      ],
      "kind": "planned",
      "note": "Si no se entregó la función o la URL de pruebas, marca Bloqueado / aún no disponible y explica qué falta."
    }
  },
  {
    "id": "I-L01",
    "version": "initial",
    "group": "Privacidad y salida Inicial",
    "priority": "P0",
    "source": "https://chatgpt.com/space/page_c1b79e094d208191a272233d60fd01ab",
    "title": "Aceptación de términos",
    "criteria": "Términos y privacidad de versión Inicial.",
    "review": {
      "where": "Aplicación Inicial de pruebas → Primer ingreso → términos y privacidad",
      "preparation": "Necesitas la URL independiente de Inicial y una cuenta de pruebas; seleccionar Inicial en el formulario no abre esa aplicación.",
      "steps": [
        "En un perfil nuevo, abre ambos textos y revisa que identifican la versión Inicial.",
        "Acepta en la cuenta de pruebas y comprueba que la elección se recuerda con la versión de los textos."
      ],
      "kind": "planned",
      "note": "Si no se entregó la función o la URL de pruebas, marca Bloqueado / aún no disponible y explica qué falta."
    }
  },
  {
    "id": "I-L02",
    "version": "initial",
    "group": "Privacidad y salida Inicial",
    "priority": "P0",
    "source": "https://chatgpt.com/space/page_c1b79e094d208191a272233d60fd01ab",
    "title": "Eliminación de cuenta y datos",
    "criteria": "Procedimiento probado antes de lanzamiento.",
    "review": {
      "where": "Aplicación Inicial de pruebas → Cuenta → eliminación de cuenta y datos",
      "preparation": "Necesitas la URL independiente de Inicial y una cuenta de pruebas; seleccionar Inicial en el formulario no abre esa aplicación.",
      "steps": [
        "El administrador entrega una cuenta desechable y explica qué elementos se borrarán.",
        "Ejecuta solo con esa cuenta y verifica el resultado en el entorno de pruebas; si falta el procedimiento, marca Bloqueado."
      ],
      "kind": "planned",
      "note": "Si no se entregó la función o la URL de pruebas, marca Bloqueado / aún no disponible y explica qué falta."
    }
  },
  {
    "id": "I-L03",
    "version": "initial",
    "group": "Privacidad y salida Inicial",
    "priority": "P0",
    "source": "https://chatgpt.com/space/page_c1b79e094d208191a272233d60fd01ab",
    "title": "País y procesamiento",
    "criteria": "Requisitos por región y transferencias.",
    "review": {
      "where": "Aplicación Inicial de pruebas → Selección de país y aviso de privacidad",
      "preparation": "Necesitas la URL independiente de Inicial y una cuenta de pruebas; seleccionar Inicial en el formulario no abre esa aplicación.",
      "steps": [
        "En un perfil nuevo, revisa cómo se informa país, proveedores y procesamiento de datos.",
        "Contrasta los avisos con la documentación entregada; registra opciones que prometan una restricción que no puede comprobarse."
      ],
      "kind": "planned",
      "note": "Si no se entregó la función o la URL de pruebas, marca Bloqueado / aún no disponible y explica qué falta."
    }
  },
  {
    "id": "I-L04",
    "version": "initial",
    "group": "Privacidad y salida Inicial",
    "priority": "P0",
    "source": "https://chatgpt.com/space/page_c1b79e094d208191a272233d60fd01ab",
    "title": "Protección de derechos de autor",
    "criteria": "Sin distribución no autorizada de partituras.",
    "review": {
      "where": "Aplicación Inicial de pruebas → Adjuntos, exportación y avisos de uso",
      "preparation": "Necesitas la URL independiente de Inicial y una cuenta de pruebas; seleccionar Inicial en el formulario no abre esa aplicación.",
      "steps": [
        "Usa únicamente una imagen o fragmento de tu autoría para recorrer las opciones disponibles.",
        "Comprueba que se informa el uso permitido y que no se presenta una colección de partituras ajenas como material libre."
      ],
      "kind": "planned",
      "note": "Si no se entregó la función o la URL de pruebas, marca Bloqueado / aún no disponible y explica qué falta."
    }
  },
  {
    "id": "I-L05",
    "version": "initial",
    "group": "Privacidad y salida Inicial",
    "priority": "P0",
    "source": "https://chatgpt.com/space/page_c1b79e094d208191a272233d60fd01ab",
    "title": "Cuotas y reglas de acceso",
    "criteria": "No elevar rol ni cuotas desde el navegador.",
    "review": {
      "where": "Aplicación Inicial de pruebas → Permisos y cuotas en el servidor",
      "preparation": "Necesitas la URL independiente de Inicial y una cuenta de pruebas; seleccionar Inicial en el formulario no abre esa aplicación.",
      "steps": [
        "La persona técnica prueba con una cuenta sin privilegios los intentos de cambiar rol o cupos.",
        "Comprueba que se rechazan y que una operación permitida dentro de su cuota sí funciona."
      ],
      "kind": "technical",
      "note": ""
    }
  },
  {
    "id": "I-L06",
    "version": "initial",
    "group": "Privacidad y salida Inicial",
    "priority": "P0",
    "source": "https://chatgpt.com/space/page_c1b79e094d208191a272233d60fd01ab",
    "title": "Revocación y expiración",
    "criteria": "Sesiones revocadas pierden acceso.",
    "review": {
      "where": "Aplicación Inicial de pruebas → Cuenta de prueba revocada o caducada",
      "preparation": "Necesitas la URL independiente de Inicial y una cuenta de pruebas; seleccionar Inicial en el formulario no abre esa aplicación.",
      "steps": [
        "El administrador desactiva temporalmente el permiso de una cuenta de pruebas o prepara su vencimiento.",
        "Tras reconectar intenta leer y guardar operaciones protegidas; debe aplicarse la revocación o caducidad."
      ],
      "kind": "technical",
      "note": ""
    }
  },
  {
    "id": "I-L07",
    "version": "initial",
    "group": "Privacidad y salida Inicial",
    "priority": "P0",
    "source": "https://chatgpt.com/space/page_c1b79e094d208191a272233d60fd01ab",
    "title": "QA, backup y rollback",
    "criteria": "Pruebas antes de publicar Inicial.",
    "review": {
      "where": "Aplicación Inicial de pruebas → Entorno de QA Inicial → respaldo y rollback",
      "preparation": "Necesitas la URL independiente de Inicial y una cuenta de pruebas; seleccionar Inicial en el formulario no abre esa aplicación.",
      "steps": [
        "Antes del lanzamiento, el administrador identifica versión candidata, copia de datos y resultados de pruebas.",
        "Ensaya la recuperación en un entorno separado y comprueba que el respaldo se abre con la versión restaurada."
      ],
      "kind": "technical",
      "note": ""
    }
  },
  {
    "id": "I-L08",
    "version": "initial",
    "group": "Privacidad y salida Inicial",
    "priority": "P0",
    "source": "https://chatgpt.com/space/page_c1b79e094d208191a272233d60fd01ab",
    "title": "Dominio de versión Inicial",
    "criteria": "URL, HTTPS y separación aprobados.",
    "review": {
      "where": "Aplicación Inicial de pruebas → URL independiente de Inicial y HTTPS",
      "preparation": "Necesitas la URL independiente de Inicial y una cuenta de pruebas; seleccionar Inicial en el formulario no abre esa aplicación.",
      "steps": [
        "Cuando el administrador entregue el dominio aprobado de Inicial, ábrelo y revisa su identidad y certificado HTTPS.",
        "Comprueba que no redirige a Full ni usa datos de otra versión sin que se haya acordado; si no hay dominio aprobado, marca Bloqueado."
      ],
      "kind": "planned",
      "note": "Si no se entregó la función o la URL de pruebas, marca Bloqueado / aún no disponible y explica qué falta."
    }
  },
  {
    "id": "Q-01",
    "version": "both",
    "group": "Portal de evaluación",
    "priority": "P0",
    "source": "https://github.com/osdrumm-sudo/kernnel-estudio-musical",
    "title": "Acceso con permiso válido",
    "criteria": "Un acceso sin permiso no puede leer ni guardar evaluaciones.",
    "review": {
      "where": "Este formulario de evaluación por enlace compartido → pantalla de iniciales y acceso",
      "preparation": "Usa este formulario y respuestas ficticias.",
      "steps": [
        "Abre el formulario sin el código del enlace en una ventana privada y comprueba que no puedes entrar a las respuestas.",
        "Abre el enlace válido del grupo e ingresa iniciales; comprueba que puedes evaluar, sin recibir respuestas de otra persona."
      ],
      "kind": "portal",
      "note": "En el modelo compartido el permiso lo otorga el enlace; no se exige una cuenta Google al evaluador."
    }
  },
  {
    "id": "Q-02",
    "version": "both",
    "group": "Portal de evaluación",
    "priority": "P0",
    "source": "https://github.com/osdrumm-sudo/kernnel-estudio-musical",
    "title": "Selector Full / Inicial",
    "criteria": "Solo versiones autorizadas por rol.",
    "review": {
      "where": "Este formulario de evaluación por enlace compartido → tarjetas Full / Inicial",
      "preparation": "Usa este formulario y respuestas ficticias.",
      "steps": [
        "Entra con el enlace asignado y pulsa cada versión que permita.",
        "Comprueba que la lista cambia a los ítems de esa versión y que no puedes guardar un ítem de una versión no autorizada."
      ],
      "kind": "portal",
      "note": ""
    }
  },
  {
    "id": "Q-03",
    "version": "both",
    "group": "Portal de evaluación",
    "priority": "P0",
    "source": "https://github.com/osdrumm-sudo/kernnel-estudio-musical",
    "title": "Guardar respuestas por evaluador",
    "criteria": "Persistir respuestas por identidad del evaluador y versión, sin mezclar personas.",
    "review": {
      "where": "Este formulario de evaluación por enlace compartido → cualquier ítem → Guardar este punto",
      "preparation": "Usa este formulario y respuestas ficticias.",
      "steps": [
        "En Full, elige un resultado, nota y comentario ficticio y pulsa Guardar este punto.",
        "Recarga en la misma pestaña, vuelve a entrar con las mismas iniciales y comprueba que reaparece tu respuesta. Repite en Inicial sin mezclar ambas versiones."
      ],
      "kind": "portal",
      "note": ""
    }
  },
  {
    "id": "Q-04",
    "version": "both",
    "group": "Portal de evaluación",
    "priority": "P0",
    "source": "https://github.com/osdrumm-sudo/kernnel-estudio-musical",
    "title": "Separación y recuperación de evaluaciones",
    "criteria": "Cada evaluador conserva sus respuestas al continuar; no se mezclan por usar iguales iniciales.",
    "review": {
      "where": "Este formulario de evaluación por enlace compartido → dos navegadores o Nuevo evaluador",
      "preparation": "Usa este formulario y respuestas ficticias.",
      "steps": [
        "Con el mismo enlace abre dos evaluaciones, incluso con iguales iniciales, y guarda notas distintas en el mismo ítem.",
        "Recarga cada una en su propia pestaña: cada persona debe recuperar lo suyo. En otra persona que use el mismo dispositivo utiliza Nuevo evaluador."
      ],
      "kind": "portal",
      "note": "Este control se aplica a la identidad interna de cada evaluador; las iniciales iguales no deben unir respuestas."
    }
  },
  {
    "id": "Q-05",
    "version": "both",
    "group": "Portal de evaluación",
    "priority": "P0",
    "source": "https://github.com/osdrumm-sudo/kernnel-estudio-musical",
    "title": "Revocar permiso de evaluación",
    "criteria": "Bloquear nuevos guardados cuando se retira el permiso de acceso.",
    "review": {
      "where": "Administración de evaluaciones → enlaces activos → Revocar enlace",
      "preparation": "Requiere al administrador o a una persona técnica con acceso al entorno de pruebas.",
      "steps": [
        "El administrador crea un enlace desechable de pruebas y una persona entra y guarda una respuesta.",
        "El administrador revoca ese enlace; la persona intenta guardar otra respuesta y abrir de nuevo. Debe rechazarse sin borrar las respuestas ya registradas."
      ],
      "kind": "technical",
      "note": "Utiliza un enlace desechable; revocar el enlace del grupo dejaría sin acceso a todos sus integrantes."
    }
  },
  {
    "id": "Q-06",
    "version": "both",
    "group": "Portal de evaluación",
    "priority": "P0",
    "source": "https://github.com/osdrumm-sudo/kernnel-estudio-musical",
    "title": "Resumen de administración",
    "criteria": "Consultar evaluadores, progreso, fechas y respuestas sin mezclar identidades ni acceder a bibliotecas musicales.",
    "review": {
      "where": "En sesión OSS → Administración OSS → Usuarios, Avances y Evaluaciones (cuenta Google administradora)",
      "preparation": "Requiere al administrador o a una persona técnica con acceso al entorno de pruebas.",
      "steps": [
        "Abre Administración OSS con la cuenta Google administradora. Busca dos evaluadores, incluso con iguales iniciales, y una persona sin respuestas. Comprueba que se muestran por separado.",
        "Revisa sus puntos pendientes, incidencias, calificaciones y fechas. Abre Avances: distingue incorporación a pruebas, publicación y aceptación física pendiente. Un enlace o las iniciales OSS por sí solos no deben permitir leer el panel."
      ],
      "kind": "technical",
      "note": ""
    }
  },
  {
    "id": "F-S11",
    "version": "full",
    "group": "Estudio limpio · revisión actual",
    "priority": "P0",
    "source": "https://chatgpt.com/space/page_48ae07d1233081918534589e13f4f22c",
    "title": "Partitura completa al entrar",
    "criteria": "La partitura aparece abierta al entrar o volver a Estudio y ocupa el espacio principal. En ámbar, Partitura es un control compacto con nombre accesible.",
    "review": {
      "where": "Aplicación Full QA → Estudio (repetir en clásica y ámbar)",
      "preparation": "Usa una canción ficticia. En iPad comprueba vertical y horizontal; repite en móvil y computador.",
      "steps": [
        "Entra a Estudio desde una canción de varios compases. Comprueba que ves la partitura completa antes de los recursos secundarios.",
        "En ámbar pulsa el botón pequeño Partitura para ocultarla y mostrarla. Sal y vuelve a Estudio: debe abrir otra vez. Revisa vertical/horizontal y que el nombre de la canción siga visible en clásica y ámbar."
      ],
      "kind": "app",
      "note": "Cambios entregados para revisión. Registra tu resultado después de comprobarlo; las pruebas automáticas no aprueban tu evaluación."
    }
  },
  {
    "id": "F-S12",
    "version": "full",
    "group": "Estudio limpio · revisión actual",
    "priority": "P0",
    "source": "https://chatgpt.com/space/page_48ae07d1233081918534589e13f4f22c",
    "title": "Minieditor solo bajo botón",
    "criteria": "El minieditor comienza cerrado y solo se despliega al pulsar Abrir minieditor.",
    "review": {
      "where": "Aplicación Full QA → Estudio (repetir en clásica y ámbar)",
      "preparation": "Usa una canción ficticia. En iPad comprueba vertical y horizontal; repite en móvil y computador.",
      "steps": [
        "Entra a Edición y a Estudio: el cuerpo del minieditor debe estar oculto. Pulsa Abrir minieditor para mostrarlo.",
        "Ciérralo y cambia de canción o de vista. Debe volver a comenzar cerrado. En Estudio no debe permitir modificar figuras."
      ],
      "kind": "app",
      "note": "Cambios entregados para revisión. Registra tu resultado después de comprobarlo; las pruebas automáticas no aprueban tu evaluación."
    }
  },
  {
    "id": "F-S13",
    "version": "full",
    "group": "Estudio limpio · revisión actual",
    "priority": "P0",
    "source": "https://chatgpt.com/space/page_48ae07d1233081918534589e13f4f22c",
    "title": "Herramientas de práctica sin distracciones",
    "criteria": "En Estudio solo se muestran Metrónomo y audio y Práctica; las demás opciones requieren salir.",
    "review": {
      "where": "Aplicación Full QA → Estudio (repetir en clásica y ámbar)",
      "preparation": "Usa una canción ficticia. En iPad comprueba vertical y horizontal; repite en móvil y computador.",
      "steps": [
        "Entra con las herramientas cerradas. En ámbar abre el engranaje pequeño: solo aparecen Metrónomo y audio y Práctica, sin edición, repertorios, respaldos, nube ni administración.",
        "Sal de Estudio y abre Herramientas para comprobar las otras opciones. Al volver a Estudio el menú debe estar cerrado."
      ],
      "kind": "app",
      "note": "Cambios entregados para revisión. Registra tu resultado después de comprobarlo; las pruebas automáticas no aprueban tu evaluación."
    }
  },
  {
    "id": "F-S14",
    "version": "full",
    "group": "Estudio limpio · revisión actual",
    "priority": "P0",
    "source": "https://chatgpt.com/space/page_48ae07d1233081918534589e13f4f22c",
    "title": "Pantalla de Estudio despejada",
    "criteria": "No aparecen Estructura del tema, Compás actual ni Pulso y acento; Sección actual permanece. La cabecera y las opciones son compactas; la reproducción está antes de la partitura y no se superpone a sus compases.",
    "review": {
      "where": "Aplicación Full QA → Estudio (repetir en clásica y ámbar)",
      "preparation": "Usa una canción ficticia. En iPad comprueba vertical y horizontal; repite en móvil y computador.",
      "steps": [
        "Abre Estudio con una canción de una sección y luego otra con varias. Busca los tres módulos retirados: no deben aparecer.",
        "Revisa los controles compactos de Reproducir, Detener, Ir, Loop y BPM; deben medir al menos 44 px de alto y quedar antes de la partitura, sin una barra flotante encima. Cambia de sección y comprueba el nombre actual."
      ],
      "kind": "app",
      "note": "Cambios entregados para revisión. Registra tu resultado después de comprobarlo; las pruebas automáticas no aprueban tu evaluación."
    }
  },
  {
    "id": "F-S15",
    "version": "full",
    "group": "Estudio limpio · revisión actual",
    "priority": "P0",
    "source": "https://chatgpt.com/space/page_48ae07d1233081918534589e13f4f22c",
    "title": "Identificador de color de los pulsos",
    "criteria": "El color elegido queda visible, se guarda y reaparece al recargar en clásica y ámbar.",
    "review": {
      "where": "Aplicación Full QA → Estudio (repetir en clásica y ámbar)",
      "preparation": "Usa una canción ficticia. En iPad comprueba vertical y horizontal; repite en móvil y computador.",
      "steps": [
        "En Edición abre la anotación de un pulso, elige rojo, naranja, amarillo, verde y azul en pulsos distintos y guarda la canción ficticia.",
        "Entra a Estudio y reproduce: el identificador debe seguir visible. Recarga, cambia entre clásica y ámbar y comprueba los mismos cinco colores."
      ],
      "kind": "app",
      "note": "Cambios entregados para revisión. Registra tu resultado después de comprobarlo; las pruebas automáticas no aprueban tu evaluación."
    }
  },
  {
    "id": "Q-07",
    "version": "both",
    "group": "Portal de evaluación",
    "priority": "P0",
    "source": "https://chatgpt.com/space/page_48ae07d1233081918534589e13f4f22c",
    "title": "Usuarios y avance por evaluador",
    "criteria": "Se muestran también las sesiones sin respuestas; las iniciales iguales no unen personas.",
    "review": {
      "where": "Administración OSS → Usuarios y Evaluaciones",
      "preparation": "Requiere iniciar sesión con la cuenta Google administradora. Usa identidades y respuestas ficticias.",
      "steps": [
        "Con un enlace desechable inicia dos sesiones con las mismas iniciales y otra sin guardar respuestas. Guarda resultados diferentes en las dos primeras.",
        "En Administración OSS → Usuarios busca el grupo: compara el identificador de sesión, fecha de inicio, última evaluación y progreso. Abre cada evaluación y comprueba que corresponde a la persona elegida."
      ],
      "kind": "technical",
      "note": "Cambios entregados para revisión. Registra tu resultado después de comprobarlo; las pruebas automáticas no aprueban tu evaluación."
    }
  }
];
items.push(...[
  {
    "id": "F-U01",
    "version": "full",
    "group": "Inicio, edición y estudio",
    "priority": "P1",
    "source": "https://kernnel.app/",
    "title": "Tutorial en cada sesión",
    "criteria": "El botón sigue disponible al regresar y la guía señala el control indicado.",
    "review": {
      "where": "Metriqa pública → Inicio",
      "preparation": "Usa una canción ficticia de prueba.",
      "steps": [
        "Pulsa Tutorial paso a paso y abre Primeros pasos",
        "Cierra la guía, sal y vuelve a entrar."
      ],
      "kind": "functional",
      "note": ""
    }
  },
  {
    "id": "F-U02",
    "version": "full",
    "group": "Inicio, edición y estudio",
    "priority": "P0",
    "source": "https://kernnel.app/",
    "title": "Crear secciones",
    "criteria": "Se conservan los tres nombres, colores e intervalos.",
    "review": {
      "where": "Metriqa pública → Edición → Estructura de la canción",
      "preparation": "Usa una canción ficticia de prueba.",
      "steps": [
        "Crea Intro, Verso y Coro con colores y rangos distintos",
        "Recarga y vuelve a Edición."
      ],
      "kind": "functional",
      "note": ""
    }
  },
  {
    "id": "F-U03",
    "version": "full",
    "group": "Inicio, edición y estudio",
    "priority": "P0",
    "source": "https://kernnel.app/",
    "title": "Cambiar cantidad de compases",
    "criteria": "La ampliación persiste. Cancelar conserva el total y confirmar deja una copia completa en la papelera.",
    "review": {
      "where": "Metriqa pública → Edición → Cantidad de compases",
      "preparation": "Usa una canción ficticia de prueba.",
      "steps": [
        "Amplía un tema ficticio y vuelve a abrirlo",
        "Reduce el total, cancela y después repite confirmando."
      ],
      "kind": "functional",
      "note": ""
    }
  },
  {
    "id": "F-U04",
    "version": "full",
    "group": "Inicio, edición y estudio",
    "priority": "P0",
    "source": "https://kernnel.app/",
    "title": "Controles en iPad",
    "criteria": "El transporte permanece visible y la última línea se puede leer en ambas orientaciones.",
    "review": {
      "where": "Metriqa pública → Estudio → Partitura completa",
      "preparation": "Usa una canción ficticia de prueba.",
      "steps": [
        "Pulsa Reproducir y desplázate hasta la última línea",
        "Gira el iPad y repite."
      ],
      "kind": "functional",
      "note": ""
    }
  },
  {
    "id": "F-U05",
    "version": "full",
    "group": "Inicio, edición y estudio",
    "priority": "P1",
    "source": "https://kernnel.app/",
    "title": "Volver al primer compás",
    "criteria": "La primera pulsación detiene. La segunda sale del loop y la reproducción vuelve a comenzar desde el compás 1.",
    "review": {
      "where": "Metriqa pública → Estudio → Metrónomo",
      "preparation": "Usa una canción ficticia de prueba.",
      "steps": [
        "Prepara un loop posterior al primer compás, reproduce y pulsa Detener dos veces",
        "Vuelve a reproducir."
      ],
      "kind": "functional",
      "note": ""
    }
  },
  {
    "id": "F-U06",
    "version": "full",
    "group": "Inicio, edición y estudio",
    "priority": "P1",
    "source": "https://kernnel.app/",
    "title": "Manual e identidad visual",
    "criteria": "El nombre Metriqa, los colores, las tarjetas y los botones son coherentes con la aplicación. La búsqueda y el contraste funcionan.",
    "review": {
      "where": "Metriqa pública → Inicio → Manual",
      "preparation": "Usa una canción ficticia de prueba.",
      "steps": [
        "Abre el manual, cambia el tema y activa alto contraste",
        "Prueba el buscador y regresa a la aplicación."
      ],
      "kind": "functional",
      "note": ""
    }
  }
]);
items.forEach((item,i)=>{items[i]=Object.freeze({...item,review:Object.freeze({...item.review,steps:Object.freeze(item.review.steps)})});});
// Las iniciales solo seleccionan las pruebas visibles; no conceden permisos de administración.
const seesAdministrativeReviews=initials=>typeof initials==='string'&&initials.trim().toLocaleUpperCase('es').replace(/[.\s-]/g,'')==='OSS';
const allForVersion=v=>items.filter(x=>x.version===v||x.version==='both');
const forVersion=v=>allForVersion(v).filter(x=>!x.retired);
const api=Object.freeze({versionNames:Object.freeze({full:'Metriqa Full',initial:'Metriqa Inicial / Free'}),versions:Object.freeze(['full','initial']),items:Object.freeze(items),forVersion,allForVersion,revision:'2026-12-04-inicio',
 forEvaluator(v,initials){return forVersion(v).filter(x=>x.review.kind!=='technical'||seesAdministrativeReviews(initials));},
 get(id){return items.find(x=>x.id===id)||null;}});
root.KernnelEvalCatalog=api;if(typeof module!=='undefined'&&module.exports)module.exports=api;
})(typeof globalThis==='undefined'?window:globalThis);

