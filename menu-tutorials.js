/* Guías opcionales del menú: controles reales, sin operaciones automáticas sobre contenido. */
(function(){
 'use strict';
 const core=window.KernnelMenuTutorialCore,el=id=>document.getElementById(id);
 const profile=new core.Profile({getItem:k=>localStorage.getItem(k),setItem:(k,v)=>localStorage.setItem(k,v)});
 let active=null,intro=null,index=0,pending=null,scheduled=0,busy=false,lastReadonlyValue=null,returnFocus=null,hint=null;
 const card=document.createElement('section');card.id='menu-tutorial-card';card.className='onboarding-panel';card.hidden=true;card.tabIndex=-1;card.setAttribute('role','region');card.setAttribute('aria-labelledby','menu-tutorial-title');
 card.innerHTML='<header><div><p class="onboarding-eyebrow" id="menu-tutorial-count" role="status" aria-live="polite"></p><h2 id="menu-tutorial-title"></h2></div><button type="button" id="menu-tutorial-exit" aria-label="Salir del tutorial">×</button></header><div class="onboarding-body"><p id="menu-tutorial-instruction"></p><p id="menu-tutorial-error" role="alert" hidden></p></div><div class="onboarding-actions" id="menu-tutorial-actions"></div>';
 const spot=new window.KernnelOnboardingSpotlight(card,{instructionId:'menu-tutorial-instruction',errorId:'menu-tutorial-error'});
 const catalog=document.createElement('dialog');catalog.id='menu-tutorial-catalog';catalog.className='onboarding-dialog';catalog.setAttribute('aria-labelledby','menu-catalog-title');
 catalog.innerHTML='<h2 id="menu-catalog-title">Tutoriales paso a paso</h2><p>Elige una sección. Una flecha te mostrará sus casillas y botones.</p><div id="menu-tutorial-list" class="menu-tutorial-list"></div><div class="dialog-actions"><button type="button" id="menu-catalog-close">Cerrar</button></div>';
 document.body.append(catalog);
 const hub=document.createElement('button');hub.type='button';hub.id='menu-tutorial-hub';hub.className='menu-tutorial-button';hub.textContent='Tutorial paso a paso';hub.disabled=true;hub.setAttribute('aria-haspopup','dialog');el('onboarding-help').after(hub);
 const findCourse=id=>core.courses.find(c=>c.id===id);
 const visible=e=>window.KernnelOnboardingSpotlight.visibleTarget(e);
 const inline=document.createElement('aside');inline.className='menu-tutorial-hint';inline.hidden=true;inline.setAttribute('role','note');
 function clearHint(){hint=null;inline.hidden=true;inline.remove();}
 function button(text,fn,primary=false){const b=document.createElement('button');b.type='button';b.textContent=text;b.className=primary?'primary':'';b.onclick=fn;return b;}
 function launch(id){return el('tutorial-'+id);}
 function install(){
  for(const c of core.courses){
   const details=el(c.details);if(!details||launch(c.id))continue;
   const row=document.createElement('div');row.className='menu-tutorial-launch';
   const b=button('Tutorial paso a paso',()=>start(c.id));b.id='tutorial-'+c.id;b.classList.add('menu-tutorial-button');b.setAttribute('aria-label','Tutorial paso a paso de '+c.title);row.append(b);details.querySelector('summary').after(row);
  }
 }
 function resolve(target){
  if(typeof target==='string')return document.querySelector(target);
  if(target?.selector)return document.querySelector(target.selector);
  const parent=el(target?.panel);if(!parent)return null;
  if(target.label){const label=[...parent.querySelectorAll('label')].find(e=>[...e.children].some(ch=>ch.tagName==='SPAN'&&ch.textContent.trim()===target.label));return label?.querySelector('input,select,textarea');}
  if(target.button)return [...parent.querySelectorAll('button')].find(e=>e.textContent.includes(target.button));
  if(target.heading)return [...parent.querySelectorAll('h3,h4')].find(e=>e.textContent===target.heading);
  return null;
 }
 function currentStep(){return active?.steps[index];}
 function target(){return intro?intro==='prerequisite'?el('nav-home'):intro==='vertical'?hub:launch(intro):currentStep()?resolve(currentStep().target):null;}
 function error(text){el('menu-tutorial-error').hidden=!text;el('menu-tutorial-error').textContent=text;spot.schedule();}
 function close(){active=null;intro=null;pending=null;clearHint();spot.hide();catalog.close();returnFocus?.focus?.({preventScroll:true});}
 function stopOthers(){window.KernnelOnboarding?.stop?.();close();}
 function anotherGuide(){return [...document.querySelectorAll('.onboarding-layer:not([hidden])')].some(layer=>layer!==spot.layer)||!!document.querySelector('dialog[open],.onboarding-inline:not([hidden])');}
 function introduce(id,force=false){
  const t=id==='vertical'?hub:launch(id);
  // Los avisos espontáneos viven en Inicio, dentro de Herramientas. Nunca tapan
  // la partitura, el transporte, otro diálogo ni desplazan el foco.
  if(!profile.uid||ui.view!=='home'||!ui.homeSidebarOpen||active||intro||anotherGuide()||!window.KernnelOnboardingSpotlight.rendered(t)||(!force&&profile.hasSeen(id)))return;
  clearHint();hint=id;
  const message=document.createElement('p');
  message.textContent=id==='vertical'?'Elige Tutorial paso a paso para aprender a usar las herramientas.':'Puedes aprender esta sección paso a paso con su tutorial.';
  const dismiss=button('Ahora no',clearHint);dismiss.setAttribute('aria-label','Ocultar aviso del tutorial');
  inline.replaceChildren(message,dismiss);t.after(inline);inline.hidden=false;profile.seen(id);
 }
 function catalogOpen(){
  stopOthers();returnFocus=hub;const list=el('menu-tutorial-list');list.replaceChildren();
  const inStudy=ui.view==='study';
  for(const c of core.courses){
   if(inStudy&&!['metronome','practice'].includes(c.id))continue;
   const b=button(c.title,()=>{catalog.close();start(c.id);});const small=document.createElement('span');small.textContent=profile.data.done.includes(c.id)?'Volver a recorrer':profile.data.positions[c.id]?'Retomar tutorial':'Ver tutorial';b.append(small);list.append(b);
  }
  if(inStudy){const p=document.createElement('p');p.textContent='Para ver los demás tutoriales, sal del modo Estudio.';list.append(p);}
  catalog.showModal();
 }
 function prepare(c){
  if(!profile.uid)return;
  const song=current();
  if(c.needsSong&&!song){
   active=null;intro='prerequisite';el('menu-tutorial-count').textContent=c.title;el('menu-tutorial-title').textContent='Primero selecciona una canción';
   el('menu-tutorial-instruction').textContent='Esta sección necesita una canción. Vuelve a Inicio y crea una con Primeros pasos o elige una que ya tengas.';error('');
   el('menu-tutorial-actions').replaceChildren(button('Abrir Primeros pasos',()=>{close();window.KernnelOnboarding.start(true);},true),button('Cerrar',close));
   spot.show(el('nav-home'),{focus:true});return false;
  }
  busy=true;
  try{
   if(c.view==='home'&&ui.view!=='home')setViewV2('home');
   if(c.view==='edit'&&ui.view!=='edit')chooseSongV2(song.id,'edit',ui.originRep);
   if(c.view==='study'&&ui.view!=='study')chooseSongV2(song.id,'study',ui.originRep);
   // In Edición only the song structure belongs in tools. Other requested modules open from Inicio.
   if(c.view==='current'&&ui.view==='edit')setViewV2('home');
   if(ui.view==='home')ui.homeSidebarOpen=true;else if(ui.study)ui.studyMenu=true;else ui.sidebarCollapsed=false;
   applyPrefs();el(c.details).open=true;
  }finally{busy=false;}
  return true;
 }
 function start(id){
  const c=findCourse(id);if(!c||!profile.uid)return;
  stopOthers();returnFocus=launch(id)||hub;const uid=profile.uid;
  confirmLeaveEditV2(()=>{
   if(profile.uid!==uid||!prepare(c))return;
   active=c;intro=null;profile.seen(id);index=profile.start(id);draw();show(true);
  });
 }
 function advance(){
  if(!active)return;
  if(index>=active.steps.length-1){finish();return;}
  index++;profile.position(active.id,index);draw();show(true);
 }
 function finish(){const c=active;if(!c)return;profile.finish(c.id);const saved=profile.saved;close();toast(saved?'Tutorial completado: '+c.title+'. Puedes repetirlo desde su botón.':'Tutorial finalizado. No se pudo recordar el avance en este equipo.');}
 function skip(){
  const s=currentStep();
  if(active?.id==='metronome'&&s.expected==='metro-started'){finish();return;}
  if(s.skipTarget||active?.id==='practice'){
   const next=active.steps.findIndex(step=>step.anchor==='appearance');if(next>index){index=next;profile.position(active.id,index);draw();show(true);return;}
  }
  finish();
 }
 function continueField(){
  const s=currentStep(),t=target();if(!s||!t)return;
  const value=t.type==='checkbox'?String(t.checked):t.value;
  const rangeStart=active.id==='song'?Number(resolve({panel:'song-editor',label:'Compás inicial'})?.value||1):1;
  const message=core.validate(s,value,{min:t.type==='number'?t.min:undefined,max:t.type==='number'?t.max:undefined,rangeStart});
  if(message){error(message);t.focus();return;}
  if(s.practiceTempo)setPracticeBpm(Number(value));else t.dispatchEvent(new Event(s.event||'change',{bubbles:true}));
  t.blur();advance();
 }
 function draw(){
  if(!active)return;
  while(index<active.steps.length-1&&currentStep().optionalStep&&!resolve(currentStep().target))index++;
  const s=currentStep(),t=target();
  el('menu-tutorial-count').textContent=active.title+' · '+(index+1)+' de '+active.steps.length;
  el('menu-tutorial-title').textContent=s.title;el('menu-tutorial-instruction').textContent=s.text;error('');
  const actions=el('menu-tutorial-actions');actions.replaceChildren();
  if(s.kind==='field')actions.append(button('Continuar',continueField,true));
  else if(s.kind==='readonly')actions.append(button(index===active.steps.length-1?'Finalizar':'Continuar',advance,true));
  if(s.kind==='action'||s.skipToEnd)actions.append(button(s.skipLabel||(active.id==='metronome'?'Omitir sonido':'Omitir ejemplo'),skip));
  if(s.kind==='action')actions.append(button('Mostrar control',()=>show(true)));
  if(!t){error('Este control todavía no está disponible. Puedes salir y abrir la sección de nuevo.');}
  lastReadonlyValue=s.kind==='readonly'&&t&&'value' in t?t.value:null;
 }
 function show(focus=false){
  if(!profile.uid||(!active&&!intro))return;
  const t=target();if(active&&(!el(active.details).open||(t&&!t.closest('dialog[open]')&&!window.KernnelOnboardingSpotlight.rendered(t)))){close();return;}
  if(intro&&intro!=='prerequisite'&&!visible(t)){close();return;}
  spot.show(t,{focus});
 }
 function refresh(){
  if(!profile.uid||busy||scheduled)return;
  scheduled=requestAnimationFrame(()=>{
   scheduled=0;install();
   if(active||intro){clearHint();show();return;}
   if(ui.view!=='home'||!ui.homeSidebarOpen||anotherGuide()){clearHint();pending=null;return;}
   if(hint){const t=hint==='vertical'?hub:launch(hint);if(!window.KernnelOnboardingSpotlight.rendered(t))clearHint();else return;}
   if(!profile.hasSeen('vertical')&&window.KernnelOnboardingSpotlight.rendered(hub)){introduce('vertical');return;}
   if(pending){const id=pending;pending=null;if(el(findCourse(id).details).open)introduce(id);}
  });
 }
 function onAction(kind,data){
  const s=currentStep();if(!active||!s||s.kind!=='action'||s.expected!==kind||data.accountKey!=='compases-v1:'+profile.uid)return;
  if(active.needsSong&&data.songId!==current()?.id)return;
  advance();
 }
 function protectedEvent(event){
  if(!active)return false;
  const t=target(),control=event.target.closest?.('button,select,input,a');
  const sensitivePanel=active.id==='data'?'data-settings':active.id==='cloud'?'cloud-panel':null;
  const protectedPanel=!!sensitivePanel&&el(sensitivePanel)?.contains(control)&&core.protectsPanelControl(active.id,control?.tagName);
  const currentReadonly=currentStep()?.kind==='readonly'&&t?.contains(event.target);
  if(!protectedPanel&&!currentReadonly)return false;
  event.preventDefault();event.stopImmediatePropagation();
  if(protectedPanel&&control?.tagName==='SELECT')control.value='';
  else if(lastReadonlyValue!==null&&t&&'value' in t)t.value=lastReadonlyValue;
  error('Durante esta explicación el control está protegido. Usa Continuar para seguir sin ejecutar la operación.');return true;
 }
 document.addEventListener('click',event=>{
  if(protectedEvent(event))return;
  const summary=event.target.closest?.('.sidebar details.accordion > summary');
  if(summary){const c=core.courses.find(c=>c.details===summary.parentElement.id);if(c)pending=c.id;}
  const s=currentStep(),t=target(),uid=profile.uid;
  if(active&&s?.expected==='stopped'&&t?.contains(event.target))requestAnimationFrame(()=>{if(profile.uid===uid&&currentStep()===s&&!clock.playing&&!clock.starting)advance();});
  refresh();
 },true);
 document.addEventListener('change',protectedEvent,true);
 el('sidebar')?.addEventListener('transitionend',refresh);
 document.addEventListener('keydown',event=>{
  if(active&&['Enter',' ','ArrowDown','ArrowUp','ArrowLeft','ArrowRight'].includes(event.key))protectedEvent(event);
  if((active||intro)&&event.key==='Escape'&&!document.querySelector('dialog[open]')){event.preventDefault();close();}
 });
 for(const c of core.courses)el(c.details)?.addEventListener('toggle',()=>{if(active?.id===c.id&&!el(c.details).open)close();refresh();});
 hub.onclick=catalogOpen;el('menu-catalog-close').onclick=()=>catalog.close();el('menu-tutorial-exit').onclick=close;
 install();
 window.KernnelMenuTutorials=Object.freeze({
  connect:uid=>{close();profile.connect(uid);hub.disabled=false;refresh();},
  disconnect:()=>{close();profile.disconnect();hub.disabled=true;},
  action:onAction,refresh,stop:close,start,
  preview:()=>{const uid=profile.uid;confirmLeaveEditV2(()=>{if(profile.uid!==uid)return;stopOthers();setViewV2('home');ui.homeSidebarOpen=true;applyPrefs();install();hub.scrollIntoView({block:'nearest',inline:'nearest'});requestAnimationFrame(()=>introduce('vertical',true));});},
  resetHint:()=>{if(profile.uid){profile.data.seen=[];profile.write();}}
 });
})();
