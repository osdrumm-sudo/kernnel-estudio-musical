/* Catálogo de guías y preferencias locales por cuenta; nunca contiene datos musicales. */
(function(root){
 'use strict';
 const field=(title,text,target,extra={})=>({title,text,target,kind:'field',...extra});
 const explain=(title,text,target)=>({title,text,target,kind:'readonly'});
 const action=(title,text,target,expected)=>({title,text,target,kind:'action',expected});
 const at=(panel,label)=>({panel,label});
 const b=(panel,button)=>({panel,button});
 const h=(panel,heading)=>({panel,heading});
 const courses=[
  {id:'library',details:'menu-library',title:'Biblioteca y repertorios',view:'home',steps:[
   field('Busca una canción','Escribe parte del título en esta casilla. Déjala vacía para ver todas y pulsa Continuar.','#song-search',{event:'input',optionalValue:true}),
   field('Filtra por repertorio','Abre esta lista para mostrar un repertorio o todas las canciones. Después pulsa Continuar.','#repertoire-filter'),
   explain('Selecciona una canción','Estos botones abren tus canciones. En esta explicación puedes continuar sin cambiar de canción.','#song-list'),
   field('Pon nombre a un repertorio','Para practicar su creación, escribe un nombre nuevo. Si no lo necesitas, puedes omitir la creación.','#repertoire-name',{nameLimit:120,skipToEnd:true}),
   action('Pulsa Crear','Toca este botón para guardar el repertorio. La guía avanzará después del guardado.','#create-repertoire button[type="submit"]','repertoire-created'),
   explain('Aquí se organizan los repertorios','Desde esta lista eliges el repertorio y administras sus canciones. Ya puedes finalizar esta guía.','#repertoire-list')
  ]},
  {id:'song',details:'menu-song',title:'Canción y compases',view:'edit',needsSong:true,steps:[
   field('Revisa la métrica','Elige la métrica de la canción. No hace falta cambiarla para continuar.',at('song-editor','Métrica')),
   field('Revisa el BPM original','Esta velocidad es la referencia original de la canción. El tempo de práctica se ajusta en Metrónomo.',at('song-editor','BPM original')),
   explain('Añadir un compás','Este botón añade un compás al final. Aquí solo lo explicamos; pulsa Continuar para conservar la canción.',b('song-editor','Añadir compás al final')),
   explain('Quitar el último compás','Este botón pide confirmación antes de quitar el último compás. Durante la guía no se ejecuta.',b('song-editor','Eliminar último compás')),
   field('Nombra una sección','Escribe un nombre, por ejemplo Entrada. Crear una sección es opcional; puedes omitir el ejemplo.',at('song-editor','Nombre'),{nameLimit:80,skipToEnd:true}),
   field('Indica el compás inicial','Escribe el primer compás de esta sección y pulsa Continuar.',at('song-editor','Compás inicial')),
   field('Indica el compás final','El final debe ser igual o posterior al inicio y estar dentro de la canción.',at('song-editor','Compás final'),{rangeEnd:true}),
   field('Elige el color de la sección','Toca esta casilla de color para identificar visualmente la sección. Después pulsa Continuar.',at('song-editor','Color')),
   action('Pulsa Agregar sección','Este botón guarda el nombre, intervalo y color que elegiste. Puedes omitir el ejemplo para no añadir nada.',b('song-editor','Agregar sección'),'section-created')
  ]},
  {id:'metronome',details:'menu-metronome',title:'Metrónomo y audio',view:'study',needsSong:true,steps:[
   field('Elige los BPM de práctica','Escribe tu velocidad de estudio. Continuar confirma el valor; no modifica el BPM original.','#onboarding-practice-bpm',{practiceTempo:true}),
   field('Elige el sonido del clic','Selecciona Clic clásico, Percusión o Solo visual. Después pulsa Continuar.',at('metro-settings','Sonido')),
   field('Ajusta el volumen','Desliza este control. Es el volumen del clic, independiente del volumen del dispositivo.',at('metro-settings','Volumen independiente'),{event:'input'}),
   field('Elige la cuenta previa','Esta lista indica cuántos compases de preparación se escuchan antes de comenzar.',at('metro-settings','Compases de preparación')),
   explain('Elige los pulsos acentuados','Cada número representa un pulso. Fuera de esta explicación puedes activar varios acentos; durante la guía se conservan.',{selector:'#metro-settings .accent-options'}),
   action('Pulsa Reproducir','El clic empieza únicamente si pulsas este botón. También puedes omitir la prueba de sonido.','#play-button','metro-started'),
   action('Pulsa Detener','Detén la reproducción con este botón para terminar la prueba.','#stop-button','stopped')
  ]},
  {id:'practice',details:'menu-practice',title:'Práctica y sesiones',view:'current',needsSong:true,steps:[
   field('Elige el compás inicial','Aquí comienza el intervalo de práctica. Escribe un compás de la canción.',at('practice-settings','Desde compás')),
   field('Elige el compás final','Aquí termina el intervalo. Mantén un final igual o posterior al inicio.',at('practice-settings','Hasta compás')),
   field('Activa o desactiva la repetición','Esta casilla controla si se repite el intervalo. Puedes conservar su estado y continuar.',at('practice-settings','Repetir este intervalo continuamente')),
   explain('Volver a la canción completa','Este botón recupera el intervalo completo. Aquí solo lo señalamos; no cambiaremos el rango.',b('practice-settings','Usar canción completa')),
   field('Configura el seguimiento','Esta casilla permite que la partitura acompañe el avance de la reproducción.',at('practice-settings','Desplazamiento automático')),
   field('Elige el zoom de la partitura','Selecciona Automático o el tamaño que te resulte cómodo y pulsa Continuar.',at('practice-settings','Zoom de la partitura')),
   field('Pon nombre a una sesión','Una sesión recuerda tus ajustes de práctica. Escribe un nombre o salta este ejemplo.',{selector:'#practice-settings input[placeholder="Ej. Ensayo lento"]'},{nameLimit:90,optionalStep:true,skipToEnd:true,skipLabel:'Continuar con apariencia',skipTarget:'appearance'}),
   {...action('Pulsa Guardar sesión','Este botón conserva los ajustes actuales como una sesión. También puedes continuar sin guardarla.',{selector:'#practice-settings form button[type="submit"]'},'session-created'),optionalStep:true,skipTarget:'appearance'},
   field('Elige el tema visual','Esta lista cambia entre claro, oscuro y el tema del dispositivo.',at('appearance-settings','Tema visual'),{anchor:'appearance'}),
   field('Revisa el alto contraste','Actívalo si necesitas distinguir mejor textos y controles. No es obligatorio cambiarlo.',at('appearance-settings','Alto contraste')),
   field('Revisa el tamaño de los botones','Esta casilla amplía los controles para que sea más fácil tocarlos.',at('appearance-settings','Botones y controles más grandes')),
   field('Pantalla encendida','Puedes solicitar que la pantalla permanezca encendida mientras estudias, si el navegador lo permite.',at('appearance-settings','Mantener pantalla encendida (si es compatible)'))
  ]},
  {id:'data',details:'menu-data',title:'Respaldos y papelera',view:'home',steps:[
   explain('Exportar un respaldo completo','Este botón descarga tus canciones y repertorios en un JSON. En el tutorial está protegido: solo pulsa Continuar.',b('data-settings','Exportar todo')),
   field('Configura el recordatorio','Esta casilla indica cada cuántos días quieres recordar la exportación.',at('data-settings','Recordar exportar cada (días)')),
   explain('Importar un archivo','Este botón permite revisar un JSON antes de incorporarlo. La guía no abre archivos ni importa contenido.',b('data-settings','Importar archivo JSON')),
   explain('Exportar una canción','Esta lista permite elegir una sola canción para exportar. No seleccionaremos ni descargaremos contenido durante la guía.',at('data-settings','Exportar canción individual')),
   explain('Exportar un repertorio','Esta lista permite exportar un repertorio. En la guía se explica sin iniciar una descarga.',at('data-settings','Exportar repertorio completo')),
   explain('Recuperar elementos eliminados','Aquí aparecen los elementos de la papelera y sus botones Restaurar. La guía no restaura ni elimina elementos.',h('data-settings','Papelera de recuperación'))
  ]},
  {id:'cloud',details:'menu-cloud',title:'Sincronización Google',view:'home',steps:[
   explain('Comprueba el estado','Aquí se informa si el acceso y la sincronización están disponibles. En esta demostración no hay conexión con Google.','#cloud-status'),
   explain('Espera la confirmación de guardado','Esta zona muestra la última confirmación del servidor o si hay cambios pendientes. No cierres la aplicación con cambios pendientes.','#cloud-remote'),
   explain('Guardar cambios ahora','Este botón solicita el guardado de los cambios pendientes. En la guía se señala sin ejecutar solicitudes.','#cloud-upload'),
   explain('Comprobar otros dispositivos','Este botón comprueba cambios de otros equipos. Durante el tutorial no se consulta ningún dato.','#cloud-download'),
   explain('Consultar el historial','Desde aquí se revisan versiones anteriores. Recuperar una versión crea una copia adicional; esta guía no abre tus datos.','#sync-history-open'),
   explain('Cerrar la sesión','Este botón cierra el acceso de Google. La guía no lo pulsa ni desconecta tu cuenta.','#cloud-logout')
  ]}
 ];
 const keys=['vertical',...courses.map(c=>c.id)];
 function clean(raw){
  const out={version:1,seen:[],done:[],positions:{}};
  if(raw?.version!==1)return out;
  for(const name of ['seen','done'])out[name]=keys.filter(key=>Array.isArray(raw[name])&&raw[name].includes(key));
  for(const c of courses){const n=raw.positions?.[c.id];if(Number.isInteger(n)&&n>=0&&n<c.steps.length)out.positions[c.id]=n;}
  return out;
 }
 class Profile{
  constructor(cache){this.cache=cache;this.uid=null;this.data=clean(null);this.saved=true;}
  connect(uid){this.uid=uid;this.key='kernnel-menu-tutorials-v1:'+encodeURIComponent(uid);try{this.data=clean(JSON.parse(this.cache.getItem(this.key)||'null'));}catch{this.data=clean(null);}this.saved=true;}
  disconnect(){this.uid=null;this.key=null;this.data=clean(null);}
  hasSeen(id){return this.data.seen.includes(id);}
  write(){if(!this.uid)return false;try{const raw=JSON.stringify(clean(this.data));this.cache.setItem(this.key,raw);return this.saved=this.cache.getItem(this.key)===raw;}catch{return this.saved=false;}}
  seen(id){if(!keys.includes(id)||!this.uid)return;this.data.seen=[...new Set([...this.data.seen,id])];this.write();}
  position(id,n){if(!this.uid||!courses.some(c=>c.id===id&&n>=0&&n<c.steps.length))return;this.data.done=this.data.done.filter(key=>key!==id);this.data.positions[id]=n;this.write();}
  finish(id){if(!this.uid||!courses.some(c=>c.id===id))return;this.data.done=[...new Set([...this.data.done,id])];delete this.data.positions[id];this.write();}
  start(id){return this.data.done.includes(id)?0:this.data.positions[id]||0;}
 }
 function validate(step,value,{min,max,rangeStart=1}={}){
  const text=String(value??'').trim();
  if(step.nameLimit&&(!text||text.length>step.nameLimit))return 'Escribe un nombre de entre 1 y '+step.nameLimit+' caracteres, o utiliza la opción de omitir.';
  if(min!==undefined&&(!text||!Number.isFinite(Number(text))||Number(text)<Number(min)||(max!==undefined&&Number(text)>Number(max))))return 'Escribe un valor entre '+min+' y '+max+'.';
  if(step.rangeEnd&&Number(value)<rangeStart)return 'El compás final debe ser igual o posterior al inicial.';
  return '';
 }
 function protectsPanelControl(course,tag){return (course==='data'&&['BUTTON','SELECT'].includes(tag))||(course==='cloud'&&['BUTTON','SELECT','A'].includes(tag));}
 const api={courses,keys,clean,Profile,validate,protectsPanelControl};if(typeof module!=='undefined')module.exports=api;else root.KernnelMenuTutorialCore=api;
})(typeof window!=='undefined'?window:globalThis);
