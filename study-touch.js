/* Estudio: gestos deliberados sobre un diálogo modal transparente. */
(function(root,factory){
 const api=factory();if(typeof module==='object'&&module.exports)module.exports=api;else root.MetriqaStudyTouch=api;
})(typeof window!=='undefined'?window:globalThis,function(){
 'use strict';
 const HOLD_RESET=700,HOLD_UNLOCK=1000,MOVE_LIMIT=14;
 function gesture(duration,dx,dy,unlock=false){
  if(Math.hypot(dx,dy)>MOVE_LIMIT)return null;
  if(unlock)return duration>=HOLD_UNLOCK?'unlock':null;
  return duration>=HOLD_RESET?'reset':'toggle';
 }
 function selectedSources(mode){return mode==='both'?['click','audio']:mode==='audio'?['audio']:['click']}
 function perform(mode,action,transports){
  const sources=selectedSources(mode).map(key=>transports[key]);
  const method=action==='reset'?'reset':sources.some(s=>s.running())?'stop':'start';
  if(method==='start'&&!sources.every(s=>s.ready()))return false;
  // No await antes de iniciar: ambas llamadas conservan el gesto original del navegador.
  for(const s of sources)s[method]();
  return true;
 }
 function followTarget(rect,top,bottom){
  const center=rect.top+rect.height/2;
  return center-(top+Math.max(0,bottom-top)*.40);
 }
 function mount({dialog,chooser,trigger,activate,choices,info,surface,unlock,status,actionLabel,context,transports}){
  let mode='click',binding=null,pointer=null,interval=null;
  const label={click:'Clic',audio:'Audio',both:'Clic + audio'};
  function valid(){return binding!==null&&context()===binding}
  function refresh(){
   if(!valid()){if(dialog.open)close();return}
   const sources=selectedSources(mode).map(k=>transports[k]);
   const ready=sources.every(s=>s.ready()),playing=sources.some(s=>s.running());
   const next=label[mode]+' · '+(playing?'Reproduciendo':!ready?'No disponible':'Detenido');
   if(status.textContent!==next)status.textContent=next;
   const action=playing?'■ STOP':ready?'▶ PLAY':'No disponible';
   if(actionLabel&&actionLabel.textContent!==action)actionLabel.textContent=action;
   surface.setAttribute('data-running',String(playing));
   surface.setAttribute('aria-label',next+'; '+(playing?'toca para detener':'toca para reproducir')+'; mantener 0,7 segundos para volver al inicio');
  }
  function close(){
   clearInterval(interval);interval=null;pointer=null;binding=null;
   if(dialog.open)dialog.close();
  }
  function configure(){
   if(!context()||dialog.open||chooser.open)return;
   const click=transports.click.ready(),audio=transports.audio.ready();
   for(const choice of choices){
    choice.disabled=choice.value==='both'?!(click&&audio):choice.value==='audio'?!audio:!click;
    choice.checked=false;
   }
   const preferred=[...choices].find(c=>c.value===mode&&!c.disabled)||[...choices].find(c=>!c.disabled);
   if(preferred)preferred.checked=true;
   activate.disabled=!preferred;
   info.textContent=!click&&!audio?'Define los BPM de práctica o asocia un audio para activar el bloqueo.':!audio?'Audio no disponible para este tema o dispositivo.':!click?'Define los BPM para controlar el clic.':'El clic y el audio conservan sus posiciones independientes.';
   chooser.showModal();
  }
  trigger.addEventListener('click',configure);
  activate.addEventListener('click',()=>{
   const selected=[...choices].find(c=>c.checked&&!c.disabled);
   const key=context();if(!selected||!key)return;
   if(!selectedSources(selected.value).every(k=>transports[k].ready())){configureAvailability();return}
   mode=selected.value;binding=key;chooser.close();
   dialog.showModal();surface.focus({preventScroll:true});refresh();interval=setInterval(refresh,200);
  });
  function configureAvailability(){chooser.close();configure()}
  function run(action){
   if(!valid()){close();return}
   if(action==='unlock'){close();return}
   if(!perform(mode,action,transports)){status.textContent='Fuente no disponible';return}
   refresh();
  }
  function cancel(){if(pointer)pointer.cancelled=true}
  dialog.addEventListener('pointerdown',e=>{
   if(pointer){cancel();return}
   if(!e.isPrimary||e.button!==0)return;
   const isUnlock=unlock.contains(e.target);
   pointer={id:e.pointerId,x:e.clientX,y:e.clientY,at:performance.now(),unlock:isUnlock,cancelled:false};
   dialog.setPointerCapture?.(e.pointerId);
   e.preventDefault();e.stopPropagation();
  });
  dialog.addEventListener('pointermove',e=>{
   if(pointer?.id===e.pointerId&&Math.hypot(e.clientX-pointer.x,e.clientY-pointer.y)>MOVE_LIMIT)cancel();
  });
  dialog.addEventListener('pointercancel',e=>{if(pointer?.id===e.pointerId)pointer=null});
  dialog.addEventListener('lostpointercapture',e=>{if(pointer?.id===e.pointerId)pointer=null});
  dialog.addEventListener('pointerup',e=>{
   if(pointer?.id!==e.pointerId)return;
   const p=pointer;pointer=null;
   e.preventDefault();e.stopPropagation();
   if(p.cancelled)return;
   const action=gesture(performance.now()-p.at,e.clientX-p.x,e.clientY-p.y,p.unlock);
   if(action==='unlock'){
    // Dejar la capa activa hasta que termine el clic sintetizado del gesto.
    setTimeout(()=>{if(dialog.open)run('unlock')},80);
   }else if(action)run(action);
  });
  // Un toque nunca se propaga a los controles subyacentes.
  dialog.addEventListener('click',e=>{
   e.preventDefault();e.stopPropagation();
   if(e.detail===0){if(unlock.contains(e.target))run('unlock');else if(surface.contains(e.target))run('toggle')}
  });
  dialog.addEventListener('contextmenu',e=>e.preventDefault());
  dialog.addEventListener('wheel',e=>e.preventDefault(),{passive:false});
  dialog.addEventListener('touchmove',e=>e.preventDefault(),{passive:false});
  dialog.addEventListener('cancel',e=>e.preventDefault());
  dialog.addEventListener('close',()=>{clearInterval(interval);interval=null;pointer=null;binding=null});
  return {close,refresh};
 }
 return {gesture,selectedSources,perform,followTarget,mount};
});
