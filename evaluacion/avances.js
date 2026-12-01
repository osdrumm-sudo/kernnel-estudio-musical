/* Hitos comprobados en la página de control; no son evaluaciones de usuarios. */
(function(root){'use strict';
const source='https://chatgpt.com/space/page_48ae07d1233081918534589e13f4f22c';
const releases=[
 {id:'estudio-limpio',title:'Estudio limpio y colores de pulso',version:'full',testAt:'2026-12-01',publicAt:'2026-12-01',reference:'31a84998b4b4abf76691896cebec03dce762ea8d',qaReference:'85557a7c1bd234be70f4787c79f9924337e58b93',description:'Partitura completa abierta, minieditor bajo botón, herramientas cerradas y de práctica; retirados tres módulos. Colores visibles en clásica y ámbar.',verification:'107 pruebas públicas y 166 QA. Chrome de 320 a 1024 px con datos ficticios. Pendiente aceptación física en Safari/iPad.',items:['F-S07','F-S11','F-S12','F-S13','F-S14','F-S15'],source},
 {id:'publicacion-integrada',title:'Integración musical y encuadre de repertorios',version:'full',testAt:'2026-12-01',publicAt:'2026-12-01',reference:'572f83ee2419b14689d398a9cf65f7d0759b16e3',description:'Motor musical y minieditor de batería integrados; corrección del título vertical y herramientas cerradas.',verification:'Publicación PR #29 y respaldo incremental 0002 comprobados; la aceptación de cada punto sigue siendo independiente.',items:['F-E01','F-E02','F-E03','F-E04','F-E05','F-E06','F-E15','F-E16','F-E17','F-E19'],source},
 {id:'portal-movil',title:'Formulario de evaluadores en celulares y tablets',version:'both',testAt:'2026-12-01',publicAt:null,reference:'804962da2b9f84ca14b1c50c66ae677ffc7362d1',description:'Borradores por sesión, controles accesibles, búsqueda y límite de espera al guardar. Revisiones administrativas solo para OSS.',verification:'138 pruebas en esa entrega. Permanece en Cloudflare QA; portal sin fusión a main.',items:['Q-03','Q-04','Q-05','Q-06'],source}
];
const pending=[
 {priority:'P0',title:'Dispositivos reales',where:'Full → Estudio, Edición y minieditor',next:'Validar Safari/iPad, iPhone y Android: giro, teclado, botones y lector de pantalla.',items:['F-T02','F-T03','F-T04','F-L10']},
 {priority:'P0',title:'Firebase real y conflictos',where:'Administración → Firebase de pruebas',next:'Contrastar reglas y probar aislamiento, revocación, reconexión y conflicto con cuentas de QA.',items:['F-D01','F-D02','F-D03','F-D06','F-T05']},
 {priority:'P0',title:'Acceso y guardado del portal',where:'Cloudflare QA → enlace compartido',next:'Dos personas guardan y recuperan respuestas independientes; OSS revisa resultados y revocación.',items:['Q-01','Q-03','Q-04','Q-05','Q-06','Q-07']},
 {priority:'P1',title:'Rendimiento y precisión',where:'Full → canción ficticia de 200 compases',next:'Medir carga e interacción, y una sesión prolongada de metrónomo en dispositivos reales.',items:['F-M03','F-T03','F-T04']},
 {priority:'P1',title:'Inicial / Free independiente',where:'Selector Inicial → funciones aún no entregadas',next:'Integrar límites, incentivo y reserva de dispositivo; comprobar cuotas del servidor y reconexión.',items:['I-A03','I-C01','I-C02','I-C06','I-O04']},
 {priority:'P2',title:'Minieditor avanzado y salas',where:'Hoja de ruta y PR #12',next:'Síntesis, intercambio musical, anticipación y salas con permisos comprobados antes de incorporar.',items:['F-S01','F-A01','F-A02','F-A03','F-A06']}
];
const api=Object.freeze({source,revision:'2026-12-01-oss',releases:Object.freeze(releases),pending:Object.freeze(pending)});
root.KernnelEvalReleases=api;if(typeof module!=='undefined'&&module.exports)module.exports=api;
})(typeof globalThis==='undefined'?window:globalThis);
