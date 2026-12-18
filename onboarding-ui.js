/* Recorrido opcional: una casilla o botón real por instrucción. */
(function(){
 'use strict';
 const core=window.KernnelOnboardingCore,el=id=>document.getElementById(id);
 let active=false,phase='rep-name',repId=null,songId=null,last=null,uid=null,returnFocus=null,navigating=false;
 const panel=document.createElement('section');panel.id='onboarding-panel';panel.className='onboarding-panel';panel.hidden=true;panel.setAttribute('role','region');panel.setAttribute('aria-labelledby','onboarding-step-title');
 panel.innerHTML='<header><div><p class="onboarding-eyebrow" id="onboarding-count" role="status" aria-live="polite"></p><h2 id="onboarding-step-title"></h2></div><button type="button" id="onboarding-exit" aria-label="Salir del recorrido" title="Salir del recorrido">×</button></header><div class="onboarding-body"><p id="onboarding-instruction"></p><p id="onboarding-error" role="alert" hidden></p></div><div class="onboarding-actions" id="onboarding-actions"></div><p class="sr-only" id="onboarding-status" role="status"></p>';
 const spotlight=new window.KernnelOnboardingSpotlight(panel);
 const dialog=document.createElement('dialog');dialog.id='onboarding-welcome';dialog.className='onboarding-dialog';dialog.setAttribute('aria-labelledby','onboarding-welcome-title');
 dialog.innerHTML='<p class="onboarding-eyebrow">Metriqa · Primeros pasos</p><h2 id="onboarding-welcome-title">Te acompañamos paso a paso</h2><p>Una flecha te mostrará la casilla o el botón exacto. Completa una acción a la vez.</p><ol><li>Crea un repertorio.</li><li>Añade una canción y sus compases.</li><li>Elige tu tempo.</li><li>Prueba Estudio y conoce Loop.</li></ol><div class="dialog-actions"><button type="button" id="onboarding-start" class="primary">Comenzar</button><button type="button" id="onboarding-skip">Ahora no</button></div><p class="onboarding-status" id="onboarding-welcome-status" role="status"></p>';
 document.body.append(dialog);
 const help=document.createElement('dialog');help.id='onboarding-help-dialog';help.className='onboarding-dialog';help.setAttribute('aria-labelledby','onboarding-help-title');
 help.innerHTML='<h2 id="onboarding-help-title">Ayuda</h2><p id="onboarding-help-progress"></p><div class="onboarding-actions"><button type="button" id="onboarding-resume" class="primary">Primeros pasos</button><button type="button" id="onboarding-replay">Volver a recorrer</button></div><div class="dialog-actions"><button type="button" id="onboarding-help-close">Cerrar</button></div>';
 document.body.append(help);
 const helpButton=document.createElement('button');helpButton.type='button';helpButton.id='onboarding-help';helpButton.textContent='Ayuda';helpButton.disabled=true;el('mobile-menu').after(helpButton);
 const account=new core.Account({cache:{getItem:key=>localStorage.getItem(key),setItem:(key,value)=>localStorage.setItem(key,value)},online:()=>navigator.onLine,changed});
 const repButton=()=>[...document.querySelectorAll('.home-rep-create-song')].find(b=>b.closest('[data-repertoire-id]')?.dataset.repertoireId===repId);
 const definitions={
  'rep-name':{stage:1,title:'Escribe el nombre del repertorio',text:'Toca esta casilla y escribe el nombre de tu grupo o repertorio. Después pulsa Continuar.',target:()=>el('home-repertoire-name'),field:'name',next:'rep-create'},
  'rep-create':{stage:1,title:'Pulsa Crear repertorio',text:'Ahora toca este botón. La guía avanzará cuando el repertorio se haya guardado.',target:()=>el('home-create-repertoire').querySelector('button[type="submit"]')},
  'song-open':{stage:2,title:'Pulsa Crear tema',text:'Este botón añade una canción al repertorio que acabas de elegir.',target:repButton},
  'song-title':{stage:2,title:'Escribe el título de la canción',text:'Toca esta casilla, escribe el título y pulsa Continuar.',target:()=>el('song-new-title'),field:'title',next:'song-count'},
  'song-count':{stage:2,title:'Indica la cantidad de compases',text:'Escribe cuántos compases tendrá la canción. Puedes empezar con 8 y cambiarlos después.',target:()=>el('song-new-count'),field:'count',next:'song-meter'},
  'song-meter':{stage:2,title:'Elige la métrica',text:'Abre esta lista y elige la métrica. Si la canción está en cuatro tiempos, usa 4/4.',target:()=>el('song-new-meter'),field:'meter',next:'song-create'},
  'song-create':{stage:2,title:'Guarda la nueva canción',text:'Toca este botón. La canción quedará dentro de tu repertorio; espera a que termine el guardado.',target:()=>el('new-song-submit')},
  'tempo':{stage:3,title:'Elige el tempo de práctica',text:'Escribe aquí la velocidad en BPM. Para estudiar despacio puedes usar 80. Después pulsa Continuar.',target:()=>el('onboarding-practice-bpm'),field:'tempo',next:'play'},
  'play':{stage:4,title:'Pulsa Reproducir',text:'Este botón inicia el clic y el seguimiento. El sonido solo comienza cuando tú lo pulsas.',target:()=>el('play-button')},
  'stop':{stage:4,title:'Pulsa Detener',text:'Detén la reproducción con este botón antes de preparar una repetición.',target:()=>el('stop-button')},
  'loop':{stage:4,title:'Pulsa Loop',text:'Este botón permite repetir un grupo de compases para practicar un pasaje.',target:()=>el('loop-button')},
  'loop-start':{stage:4,title:'Elige dónde comienza el loop',text:'Escribe aquí el primer compás que quieres repetir y pulsa Continuar.',target:()=>el('loop-start'),field:'loop-start',next:'loop-end'},
  'loop-end':{stage:4,title:'Elige dónde termina el loop',text:'Escribe el último compás del pasaje. Debe ser igual o posterior al inicial.',target:()=>el('loop-end'),field:'loop-end',next:'loop-apply'},
  'loop-apply':{stage:4,title:'Pulsa Activar loop',text:'Toca este botón para dejar preparado el rango. Después puedes iniciar la práctica con Reproducir.',target:()=>el('loop-form').querySelector('button[type="submit"]')},
  'finish':{stage:4,title:'Tu partitura es la protagonista',text:'Aquí ves la partitura completa. En Edición puedes preparar colores y anotaciones. Ya puedes finalizar la guía.',target:()=>document.querySelector('.study-score-label')||el('score-title')}
 };
 function library(){return window.KernnelBridge.snapshot();}
 function status(){
  if(!last)return '';
  if(!last.localOK)return 'No se pudo guardar el recorrido en este dispositivo. Vuelve a intentarlo.';
  if(last.localOnly)return 'Recorrido guardado en este dispositivo de prueba.';
  if(last.status==='saved')return 'Recorrido guardado en tu cuenta.';
  return last.status==='saving'?'Guardando el recorrido…':'Recorrido guardado en este equipo. Pendiente de sincronizar con tu cuenta.';
 }
 function changed(value){
  last=value;if(!value)return;
  el('onboarding-status').textContent=status();el('onboarding-welcome-status').textContent=status();
  if(core.shouldWelcome({...value,library:library()})&&!active&&ui.view==='home'&&!document.querySelector('dialog[open],.onboarding-layer:not([hidden]),.onboarding-inline:not([hidden])')){
   returnFocus=document.activeElement;dialog.showModal();account.update({seen:true});
  }else if(value.verified&&value.dataReady&&!value.state.seen&&(library().temas.length||library().repertorios.length))account.update({seen:true});
 }
 function close(){active=false;spotlight.hide();dialog.close();help.close();returnFocus?.focus?.();}
 function pick(){
  const data=library();let rep=data.repertorios.find(r=>r.id===repId);
  if(!rep)rep=data.repertorios.find(r=>r.songs.some(id=>data.temas.some(s=>s.id===id)))||data.repertorios[0];
  repId=rep?.id||null;
  if(!data.temas.some(s=>s.id===songId)&&rep)songId=rep.songs.find(id=>data.temas.some(s=>s.id===id))||null;
  if(songId&&!rep?.songs.includes(songId))songId=rep?.songs.find(id=>data.temas.some(s=>s.id===id))||null;
 }
 function begin(replay=false){
  window.KernnelMenuTutorials?.stop();
  if(!uid)return;dialog.close();help.close();pick();active=true;account.update({seen:true});
  const stage=replay?1:core.firstStep(account.state,library());
  confirmLeaveEditV2(()=>go(({1:'rep-name',2:'song-open',3:'tempo',4:'play'})[stage],true));
 }
 function btn(text,fn,primary=false){const b=document.createElement('button');b.type='button';b.textContent=text;b.className=primary?'primary':'';b.onclick=fn;return b;}
 function error(message){el('onboarding-error').hidden=!message;el('onboarding-error').textContent=message;spotlight.schedule();}
 function reuse(stage){const key='compases-v1:'+uid;save(false,saved=>{if(!uid||key!=='compases-v1:'+uid)return;if(saved){account.update({seen:true,step:stage});go(stage===1?'song-open':'tempo',true);}else error('No se pudo guardar. Inténtalo nuevamente.');});}
 function continueField(){
  const def=definitions[phase],target=def.target();if(!target)return locate();
  const message=core.inputError(def.field,target.value,{count:current()?.notas.length||256,start:Number(el('loop-start').value),meters:METERS});
  if(message){error(message);target.focus({preventScroll:true});return;}
  if(phase==='tempo')setPracticeBpm(Number(target.value));
  target.blur();
  if(phase==='tempo'){const key='compases-v1:'+uid;save(false,saved=>{if(!active||phase!=='tempo'||key!=='compases-v1:'+uid)return;if(saved){account.update({seen:true,step:3});go('play',true);}else error('No se pudo guardar el tempo. Inténtalo nuevamente.');});return;}
  go(def.next);
 }
 function draw(){
  if(!active||!uid)return;
  const def=definitions[phase];
  const stageNames=['Repertorio','Canción','Tempo','Estudio'];
  el('onboarding-count').textContent=stageNames[def.stage-1]+' · Etapa '+def.stage+' de 4';
  el('onboarding-step-title').textContent=def.title;el('onboarding-instruction').textContent=def.text;error('');
  const actions=el('onboarding-actions');actions.replaceChildren();
  if(def.field)actions.append(btn('Continuar',continueField,true));
  if(phase==='rep-name'&&repId)actions.append(btn('Usar repertorio existente',()=>reuse(1)));
  if(phase==='song-title'&&songId)actions.append(btn('Usar canción existente',()=>reuse(2)));
  if(phase==='play')actions.append(btn('Continuar sin probar sonido',()=>go('loop')));
  if(phase==='loop')actions.append(btn('Dejar Loop para después',()=>go('finish')));
  if(phase==='finish')actions.append(btn('Finalizar',()=>{account.update({seen:true,step:4});close();toast('¡Listo para practicar! Puedes volver desde Ayuda → Primeros pasos.');},true));
  if(!def.field&&phase!=='finish')actions.append(btn('Mostrar control',locate));
  el('onboarding-status').textContent=status();
 }
 function show(focus=false){if(!active)return;spotlight.show(definitions[phase].target(),{focus});}
 function go(next,prepare=false){
  phase=next;pick();
  if(definitions[phase].stage>1&&!repId)phase='rep-name';else if(definitions[phase].stage>2&&!songId)phase='song-open';
  draw();if(prepare)prepareView();requestAnimationFrame(()=>show(true));
 }
 function prepareView(){
  if(!active||navigating)return;navigating=true;
  try{
   if(phase==='rep-name'||phase==='rep-create')setViewV2('home');
   if(phase==='song-open'){
    setViewV2('home');ui.homeOpenReps=[repId];renderHomeV2();
   }
   if(phase==='tempo'){
    chooseSongV2(songId,'study',repId);ui.studyMenu=true;ui.sidebarCollapsed=false;ui.mobileMenu=true;ui.homeSidebarOpen=true;applyPrefs();
    el('sidebar').classList.add('show-mobile');el('mobile-menu').setAttribute('aria-expanded','true');el('menu-metronome').open=true;
   }
   if(phase==='play')chooseSongV2(songId,'study',repId);
  }finally{navigating=false;}
 }
 function locate(){
  const def=definitions[phase],target=def.target();
  if(!target?.getClientRects().length){prepareView();if(phase.startsWith('song-')&&phase!=='song-open'&&repId){setViewV2('home');openCreateSongFromRepertoireV2(repId);}}
  requestAnimationFrame(()=>show(true));
 }
 function action(kind,data){
  window.KernnelMenuTutorials?.action(kind,data);
  if(!active||data.accountKey!=='compases-v1:'+uid)return;
  if(definitions[phase].stage===1&&kind==='repertoire-created'){repId=data.repId;account.update({seen:true,step:1});go('song-open',true);}
  else if(definitions[phase].stage===2&&kind==='song-created'&&data.repIds.includes(repId)){songId=data.songId;account.update({seen:true,step:2});go('tempo',true);}
  else if(phase==='loop-apply'&&kind==='loop-configured'&&data.songId===songId&&clock.loop)go('finish');
  else if(phase==='play'&&kind==='metro-started'&&data.songId===songId&&clock.playing)go('stop');
 }
 // Observe the real control after its own handler has succeeded; no simulated clicks.
 document.addEventListener('click',event=>{
  if(!active)return;const currentPhase=phase,target=definitions[phase].target(),accountUid=uid;
  if(!target||!target.contains(event.target))return;
  requestAnimationFrame(()=>{
   if(!active||phase!==currentPhase||uid!==accountUid)return;
   if(phase==='song-open'&&el('home-create').open&&ui.createFromRep===repId)go('song-title');
   else if(phase==='stop'&&!clock.playing&&!clock.starting)go('loop');
   else if(phase==='loop'&&el('loop-dialog').open)go('loop-start');
  });
 },true);
 document.addEventListener('submit',event=>{
  if(!active||phase!=='loop-apply'||event.target!==el('loop-form'))return;
  const accountUid=uid;
  requestAnimationFrame(()=>{if(active&&uid===accountUid&&phase==='loop-apply'&&!el('loop-dialog').open&&clock.loop)go('finish');});
 },true);
 el('loop-dialog').addEventListener('close',()=>{
  if(active&&['loop-start','loop-end','loop-apply'].includes(phase))queueMicrotask(()=>{
   if(active&&['loop-start','loop-end','loop-apply'].includes(phase)&&!el('loop-dialog').open)go('loop');
  });
 });
 document.addEventListener('keydown',event=>{if(active&&event.key==='Escape'&&!document.querySelector('dialog[open]')){event.preventDefault();close();}});
 el('onboarding-start').onclick=()=>begin();el('onboarding-skip').onclick=()=>{account.update({seen:true});close();};
 dialog.addEventListener('cancel',()=>account.update({seen:true}));el('onboarding-exit').onclick=close;
 helpButton.onclick=()=>{returnFocus=helpButton;el('onboarding-help-progress').textContent=account.state.step===4?'Ya completaste el recorrido. Puedes repetirlo sin borrar tus canciones.':'Puedes retomar la etapa donde lo dejaste.';el('onboarding-resume').textContent=account.state.step?'Retomar primeros pasos':'Primeros pasos';help.showModal();};
 el('onboarding-resume').onclick=()=>begin();el('onboarding-replay').onclick=()=>begin(true);el('onboarding-help-close').onclick=()=>help.close();
 window.addEventListener('online',()=>account.flush());window.addEventListener('focus',()=>{if(account.dirty)account.flush();});
 window.KernnelOnboarding=Object.freeze({
  connect:(id,store)=>{close();uid=id;repId=songId=null;helpButton.disabled=false;account.connect(id,store);window.KernnelMenuTutorials?.connect(id);},
  disconnect:()=>{close();uid=null;repId=songId=null;helpButton.disabled=true;account.disconnect();last=null;window.KernnelMenuTutorials?.disconnect();},
  dataReady:()=>account.ready(),action,start:begin,stop:close,
  refresh:()=>{window.KernnelMenuTutorials?.refresh();if(active&&!navigating)requestAnimationFrame(()=>show());else if(!active&&last)changed(last);}
 });
})();
