/* Recorrido opcional: acciones reales, sin reproducir sonido ni crear contenido de ejemplo. */
(function(){
 'use strict';
 const core=window.KernnelOnboardingCore,el=id=>document.getElementById(id);
 let active=false,step=1,repId=null,songId=null,last=null,uid=null,returnFocus=null,busy=false;
 const panel=document.createElement('section');panel.id='onboarding-panel';panel.className='onboarding-panel';panel.hidden=true;panel.setAttribute('aria-labelledby','onboarding-step-title');
 panel.innerHTML='<header><div><p class="onboarding-eyebrow" id="onboarding-count"></p><h2 id="onboarding-step-title"></h2></div><button type="button" id="onboarding-exit" aria-label="Salir del recorrido" title="Salir del recorrido">×</button></header><p id="onboarding-instruction"></p><div class="onboarding-actions" id="onboarding-actions"></div><p class="onboarding-status" id="onboarding-status" role="status" aria-live="polite"></p>';
 document.querySelector('.work').prepend(panel);
 const dialog=document.createElement('dialog');dialog.id='onboarding-welcome';dialog.className='onboarding-dialog';dialog.setAttribute('aria-labelledby','onboarding-welcome-title');
 dialog.innerHTML='<p class="onboarding-eyebrow">Metriqa · Primeros pasos</p><h2 id="onboarding-welcome-title">Prepara tu primera práctica</h2><p>Te acompañamos con cuatro pasos. Puedes salir cuando quieras.</p><ol><li>Crea un repertorio.</li><li>Añade una canción y sus compases.</li><li>Revisa el tempo de práctica.</li><li>Entra a Estudio y conoce los controles.</li></ol><div class="dialog-actions"><button type="button" id="onboarding-start" class="primary">Comenzar</button><button type="button" id="onboarding-skip">Ahora no</button></div><p class="onboarding-status" id="onboarding-welcome-status" role="status"></p>';
 document.body.append(dialog);
 const help=document.createElement('dialog');help.id='onboarding-help-dialog';help.className='onboarding-dialog';help.setAttribute('aria-labelledby','onboarding-help-title');
 help.innerHTML='<h2 id="onboarding-help-title">Ayuda</h2><p id="onboarding-help-progress"></p><div class="onboarding-actions"><button type="button" id="onboarding-resume" class="primary">Primeros pasos</button><button type="button" id="onboarding-replay">Volver a recorrer</button></div><div class="dialog-actions"><button type="button" id="onboarding-help-close">Cerrar</button></div>';
 document.body.append(help);
 const helpButton=document.createElement('button');helpButton.type='button';helpButton.id='onboarding-help';helpButton.textContent='Ayuda';helpButton.disabled=true;
 el('mobile-menu').after(helpButton);
 const account=new core.Account({cache:{getItem:key=>localStorage.getItem(key),setItem:(key,value)=>localStorage.setItem(key,value)},online:()=>navigator.onLine,changed:changed});
 function library(){return window.KernnelBridge.snapshot();}
 function status(){
  if(!last)return '';
  if(!last.localOK)return 'No se pudo guardar el recorrido en este dispositivo. Mantén esta ventana abierta y vuelve a intentarlo.';
  if(last.localOnly)return 'Recorrido guardado en este dispositivo de prueba.';
  if(last.status==='saved')return 'Recorrido guardado en tu cuenta.';
  return last.status==='saving'?'Guardando el recorrido…':'Recorrido guardado en este equipo. Pendiente de sincronizar con tu cuenta.';
 }
 function changed(value){
  last=value;if(!value)return;
  el('onboarding-status').textContent=status();el('onboarding-welcome-status').textContent=status();
  if(core.shouldWelcome({...value,library:library()})&&!active&&!document.querySelector('dialog[open]')){
   returnFocus=document.activeElement;dialog.showModal();account.update({seen:true});
  }else if(value.verified&&value.dataReady&&!value.state.seen&&(library().temas.length||library().repertorios.length))account.update({seen:true});
 }
 function clearTarget(){document.querySelectorAll('.onboarding-target').forEach(node=>node.classList.remove('onboarding-target'));}
 function close(){active=false;panel.hidden=true;clearTarget();dialog.close();help.close();returnFocus?.focus?.();}
 function pick(){
  const data=library();let rep=data.repertorios.find(r=>r.id===repId);
  if(!rep)rep=data.repertorios.find(r=>r.songs.some(id=>data.temas.some(s=>s.id===id)))||data.repertorios[0];
  repId=rep?.id||null;
  if(!data.temas.some(s=>s.id===songId)&&rep)songId=rep.songs.find(id=>data.temas.some(s=>s.id===id))||null;
  if(songId&&!rep?.songs.includes(songId))songId=rep?.songs.find(id=>data.temas.some(s=>s.id===id))||null;
 }
 function begin(replay=false){
  if(!uid)return;dialog.close();help.close();pick();
  step=replay?1:core.firstStep(account.state,library());active=true;account.update({seen:true});draw();
  confirmLeaveEditV2(()=>locate());
 }
 function btn(text,fn,primary=false){const node=document.createElement('button');node.type='button';node.textContent=text;node.className=primary?'primary':'';node.onclick=fn;return node;}
 function reuse(done){const accountKey='compases-v1:'+uid;save(false,saved=>{if(!uid||accountKey!=='compases-v1:'+uid)return;if(saved){advance(done);locate();}else toast('No se pudo guardar. Inténtalo de nuevo antes de continuar.');});}
 function advance(done){account.update({seen:true,step:done});step=done+1;draw();}
 function draw(){
  if(!active||!uid)return;pick();panel.hidden=false;clearTarget();
  if(step>1&&!repId)step=1;else if(step>2&&!songId)step=2;
  const titles=['Crea tu repertorio','Añade tu primera canción','Revisa compases y tempo','Tu espacio de estudio'];
  const descriptions=[
   'En Inicio, escribe un nombre para tu repertorio y pulsa Crear repertorio. Agrupará tus canciones para ensayos o estudio.',
   'En tu repertorio, pulsa Crear tema. Escribe el título, la cantidad de compases y la métrica; después guarda el tema.',
   'Los compases se definieron al crear la canción. En Edición puedes añadir o quitar compases; ajusta el BPM de práctica con −/+ y pulsa Guardar para continuar.',
   'Reproducir inicia el clic y el seguimiento visual. Loop repite un rango de compases. Las anotaciones y los colores se preparan en Edición y se consultan aquí. El sonido comienza solo si pulsas Reproducir.'
  ];
  el('onboarding-count').textContent='Paso '+step+' de 4';el('onboarding-step-title').textContent=titles[step-1];el('onboarding-instruction').textContent=descriptions[step-1];
  const actions=el('onboarding-actions');actions.replaceChildren(btn(step===4?'Ver controles de Estudio':'Ir al control',()=>confirmLeaveEditV2(()=>locate()),true));
  if(step===1&&repId)actions.append(btn('Usar un repertorio existente',()=>{reuse(1);}));
  if(step===2&&songId)actions.append(btn('Usar una canción existente',()=>{reuse(2);}));
  if(step===4)actions.append(btn('Finalizar',()=>{
   if(ui.view!=='study'||current()?.id!==songId){confirmLeaveEditV2(()=>locate());return;}
   account.update({seen:true,step:4});close();toast('¡Listo para practicar! Puedes volver desde Ayuda → Primeros pasos.');
  }));
  el('onboarding-status').textContent=status();
 }
 function focusTarget(target){
  requestAnimationFrame(()=>{if(!active)return;clearTarget();target?.classList.add('onboarding-target');target?.scrollIntoView({block:'center',behavior:'auto'});const control=target?.matches('input,button')?target:target?.querySelector('input,button,summary');control?.focus({preventScroll:true});});
 }
 function locate(){
  if(!active||busy)return;busy=true;
  try{
   pick();
   if(step===1){setViewV2('home');focusTarget(el('home-create-repertoire'));}
   if(step===2){if(!repId){step=1;draw();return locate();}setViewV2('home');openCreateSongFromRepertoireV2(repId);focusTarget(el('create-song'));}
   if(step===3){
    chooseSongV2(songId,'edit',repId);
    // Opening tools is an explicit action inside the optional guide, not a startup default.
    ui.sidebarCollapsed=false;ui.mobileMenu=true;ui.homeSidebarOpen=true;applyPrefs();
    el('sidebar').classList.add('show-mobile');el('mobile-menu').setAttribute('aria-expanded','true');
    el('menu-song').open=true;focusTarget(el('song-editor'));
   }
   if(step===4){chooseSongV2(songId,'study',repId);focusTarget(el('play-button'));}
  }finally{busy=false;}
 }
 function action(kind,data){
  if(!active||data.accountKey!=='compases-v1:'+uid)return;
  if(step===1&&kind==='repertoire-created'){repId=data.repId;advance(1);}
  else if(step===2&&kind==='song-created'&&data.repIds.includes(repId)){songId=data.songId;advance(2);}
  else if(step===3&&kind==='song-reviewed'&&data.songId===songId){advance(3);locate();}
 }
 el('onboarding-start').onclick=()=>begin();el('onboarding-skip').onclick=()=>{account.update({seen:true});close();};
 dialog.addEventListener('cancel',()=>account.update({seen:true}));
 el('onboarding-exit').onclick=close;
 helpButton.onclick=()=>{returnFocus=helpButton;el('onboarding-help-progress').textContent=account.state.step===4?'Ya completaste el recorrido. Puedes repetirlo con tus propios controles.':'Puedes retomar el recorrido donde lo dejaste.';el('onboarding-resume').textContent=account.state.step?'Retomar primeros pasos':'Primeros pasos';help.showModal();};
 el('onboarding-resume').onclick=()=>begin();el('onboarding-replay').onclick=()=>begin(true);el('onboarding-help-close').onclick=()=>help.close();
 window.addEventListener('online',()=>account.flush());
 window.addEventListener('focus',()=>{if(account.dirty)account.flush();});
 window.KernnelOnboarding=Object.freeze({
  connect:(id,store)=>{close();uid=id;repId=songId=null;helpButton.disabled=false;account.connect(id,store);},
  disconnect:()=>{close();uid=null;repId=songId=null;helpButton.disabled=true;account.disconnect();last=null;},
  dataReady:()=>account.ready(),action,
  refresh:()=>{if(active&&!busy)draw();else if(last)changed(last);}
 });
})();
