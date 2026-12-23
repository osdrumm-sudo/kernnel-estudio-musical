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
  const rect=trigger.getBoundingClientRect(),viewport=window.visualViewport;
  const x=viewport?.offsetLeft||0,y=viewport?.offsetTop||0,w=viewport?.width||innerWidth,h=viewport?.height||innerHeight;
  const margin=Math.min(12,Math.max(0,h/8),Math.max(0,w/8)),gap=8;
  const left=x+margin,right=x+w-margin,top=y+margin,bottom=y+h-margin;
  const width=Math.max(1,Math.min(panel.id==='study-menu-panel'?350:290,right-left));
  const below=Math.max(0,bottom-rect.bottom-gap),above=Math.max(0,rect.top-gap-top);
  panel.style.width=width+'px';
  panel.style.maxHeight=Math.max(1,bottom-top)+'px';
  const contentHeight=Math.min(panel.scrollHeight+2,bottom-top);
  // En horizontal, si no cabe a ningún lado, ocupar el área útil con scroll.
  const side=below>=contentHeight?'below':above>=contentHeight?'above':below>=200&&below>=above?'below':above>=200?'above':'overlay';
  const maxHeight=Math.max(1,side==='below'?below:side==='above'?above:bottom-top);
  const height=Math.min(contentHeight,maxHeight);
  panel.style.maxHeight=maxHeight+'px';
  panel.style.left=Math.max(left,Math.min(right-width,rect.right-width))+'px';
  panel.style.top=Math.max(top,Math.min(bottom-height,side==='below'?rect.bottom+gap:side==='above'?rect.top-gap-height:top))+'px';
 }
 function reposition(){for(const [t,p] of menus)if(!el(p).hidden)positionPanel(el(t),el(p))}
 function toggle(triggerId,panelId){
  const trigger=el(triggerId),panel=el(panelId),opening=panel.hidden;
  close();
  if(opening){if(panelId==='study-menu-panel')window.MetriqaStudyAids?.open();panel.hidden=false;panel.scrollTop=0;trigger.setAttribute('aria-expanded','true');positionPanel(trigger,panel)}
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
 window.visualViewport?.addEventListener('resize',reposition);
 window.visualViewport?.addEventListener('scroll',reposition);
 window.addEventListener('pageshow',event=>{if(event.persisted)close()});
 window.MetriqaMinimalInterface=Object.freeze({refresh,close,onStart});
})();
