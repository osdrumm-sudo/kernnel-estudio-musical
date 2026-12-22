/* Presentación común de Estudio: no cambia planes, datos ni el reloj musical. */
(function(){
 'use strict';
 const el=id=>document.getElementById(id);
 const menus=[['study-menu-toggle','study-menu-panel'],['study-sections-toggle','study-sections-panel']];
 let mode='measures',lastMeasure=null,lastView=null,lastSong=null,pendingFrame=0;
 function close(restoreFocus=false){
  for(const [triggerId,panelId] of menus){
   const trigger=el(triggerId),panel=el(panelId),wasOpen=!panel.hidden;
   panel.hidden=true;trigger.setAttribute('aria-expanded','false');
   if(wasOpen&&restoreFocus)trigger.focus({preventScroll:true});
  }
 }
 function positionPanel(trigger,panel){
  const rect=trigger.getBoundingClientRect(),width=Math.min(290,innerWidth-24),below=innerHeight-rect.bottom-12,above=rect.top-12;
  const height=Math.min(440,Math.max(64,below>=150||below>=above?below:above));
  panel.style.width=width+'px';panel.style.maxHeight=height+'px';
  panel.style.left=Math.max(12,Math.min(innerWidth-width-12,rect.right-width))+'px';
  panel.style.top=(below>=150||below>=above?rect.bottom+8:Math.max(8,rect.top-Math.min(height,panel.scrollHeight)-8))+'px';
 }
 function reposition(){for(const [t,p] of menus)if(!el(p).hidden)positionPanel(el(t),el(p))}
 function toggle(triggerId,panelId){
  const trigger=el(triggerId),panel=el(panelId),opening=panel.hidden;
  close();
  if(opening){panel.hidden=false;trigger.setAttribute('aria-expanded','true');positionPanel(trigger,panel)}
 }
 for(const [trigger,panel] of menus)el(trigger).addEventListener('click',()=>toggle(trigger,panel));
 document.addEventListener('click',event=>{
  if(!menus.some(([trigger,panel])=>el(trigger).contains(event.target)||el(panel).contains(event.target)))close();
 });
 document.addEventListener('keydown',event=>{
  if(event.key==='Escape'&&menus.some(([,panel])=>!el(panel).hidden)){
   event.preventDefault();close(true);
  }
 });
 // Los controles siguen usando los manejadores originales (incluidos permisos y confirmaciones).
 el('study-menu-panel').addEventListener('click',event=>{if(event.target.closest('button'))close(true)});
 el('study-other-repertoire').addEventListener('click',()=>el('nav-repertoires').click());
 el('study-fullscreen').addEventListener('click',()=>el('fullscreen-button').click());
 el('study-measure-focus').addEventListener('click',()=>setFocus('measures'));
 el('study-score-focus').addEventListener('click',()=>{
  window.MetriqaPalette?.showScore?.();setFocus('score');
 });
 function followsMeasures(){return ui.study&&mode==='measures'}
 function centerDelta(rect,top,bottom){return rect.top+rect.height/2-(top+bottom)/2}
 function centerMeasures(){
  if(!followsMeasures()||ui.studyMenu)return;
  const card=document.querySelector('.mq-center'),strip=el('mq-measure-strip'),transport=document.querySelector('.transport');
  if(!card||!strip||!transport||!card.getBoundingClientRect().height)return;
  const transportRect=transport.getBoundingClientRect();
  const top=Math.max(0,parseFloat(getComputedStyle(transport).top)||0)+transportRect.height;
  const player=el('metriqa-player-host');
  const bottom=player&&!player.hidden?Math.min(innerHeight,player.getBoundingClientRect().top):innerHeight;
  if(bottom<=top+24)return;
  // Los extractos extensos no deben desplazar los números de los compases fuera de la pantalla.
  const cardRect=card.getBoundingClientRect();
  const rect=cardRect.height<=bottom-top?cardRect:strip.getBoundingClientRect();
  const delta=centerDelta(rect,top,bottom);
  if(Math.abs(delta)<=3)return;
  const work=card.closest('.work'),root=document.scrollingElement;
  const missing=root?window.scrollY+delta-(root.scrollHeight-innerHeight):0;
  if(work&&missing>0){
   const old=parseFloat(work.style.getPropertyValue('--study-follow-tail'))||0;
   work.style.setProperty('--study-follow-tail',Math.ceil(old+missing+4)+'px');
  }
  window.scrollBy({top:delta,behavior:'auto'});
 }
 function queueCenter(){
  if(pendingFrame)cancelAnimationFrame(pendingFrame);
  pendingFrame=requestAnimationFrame(()=>{pendingFrame=0;centerMeasures()});
 }
 function setFocus(value){
  mode=value==='score'?'score':'measures';
  document.body.classList.toggle('study-measures-focus',followsMeasures());
  lastMeasure=null;
  if(mode==='measures')queueCenter();
  else requestAnimationFrame(()=>document.querySelector('.scorebox')?.scrollIntoView({block:'start',behavior:'auto'}));
 }
 function refresh(){
  const song=ui.study?current()?.id:null;
  if(lastView!==ui.view||lastSong!==song){
   lastView=ui.view;lastSong=song;close();
   mode='measures';lastMeasure=null;
  }
  document.body.classList.toggle('study-measures-focus',followsMeasures());
  if(!ui.study||el('study-sections').hidden) {
   el('study-sections-panel').hidden=true;
   el('study-sections-toggle').setAttribute('aria-expanded','false');
  }
 }
 function onStart(){
  if(!ui.study)return;
  close();lastMeasure=null;
  if(followsMeasures())queueCenter();
 }
 function onMeasure(n){
  if(n===lastMeasure)return;
  lastMeasure=n;
  // Centrar sólo al cambiar de compás: no interfiere con cada pulso del reloj.
  if(followsMeasures())queueCenter();
 }
 window.addEventListener('scroll',reposition,{passive:true});
 window.addEventListener('resize',()=>{reposition();if(followsMeasures()&&clock.playing)queueCenter()});
 window.addEventListener('pageshow',event=>{if(event.persisted)close()});
 window.MetriqaMinimalInterface=Object.freeze({refresh,close,setFocus,followsMeasures,onStart,onMeasure,centerDelta});
})();
