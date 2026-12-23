/* Presentación común de Estudio: no cambia planes, datos ni el reloj musical. */
(function(){
 'use strict';
 const el=id=>document.getElementById(id);
 const menus=[['study-menu-toggle','study-menu-panel'],['study-sections-toggle','study-sections-panel']];
 let lastView=null,lastSong=null;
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
  if(opening){if(panelId==='study-menu-panel')window.MetriqaStudyAids?.open();panel.hidden=false;trigger.setAttribute('aria-expanded','true');positionPanel(trigger,panel)}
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
 function refresh(){
  const song=ui.study?current()?.id:null;
  if(lastView!==ui.view||lastSong!==song){
   lastView=ui.view;lastSong=song;close();
  }
  if(!ui.study||el('study-sections').hidden) {
   el('study-sections-panel').hidden=true;
   el('study-sections-toggle').setAttribute('aria-expanded','false');
  }
 }
 function onStart(){if(ui.study)close()}
 window.addEventListener('scroll',reposition,{passive:true});
 window.addEventListener('resize',reposition);
 window.addEventListener('pageshow',event=>{if(event.persisted)close()});
 window.MetriqaMinimalInterface=Object.freeze({refresh,close,onStart});
})();
