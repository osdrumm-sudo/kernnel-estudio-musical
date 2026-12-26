/* PortGroove · Laboratorio de onboarding: aislado de la sesión musical y de Firebase.
   La autorización la proporciona cloud.js tras verificar el acceso administrativo. */
(function(){
 'use strict';
 const $=id=>document.getElementById(id), dialog=$('admin-onboarding-dialog'), host=$('admin-onboarding-host'), enter=$('admin-onboarding-open'), status=$('admin-onboarding-status'), closeButton=$('admin-onboarding-close');
 const prefix='metriqa-admin-onboarding-lab-v2:', version='metriqa-admin-onboarding-v2';
 let session=null, frame=null, channel=null;
 function valid(){return !!session&&session.valid()===true;}
 function clearFrame(){
  if(frame){frame.remove();frame=null;}
  host.replaceChildren();channel=null;
 }
 function close({back=false}={}){
  clearFrame();
  if(dialog.open)dialog.close();
  if(back&&valid())window.MetriqaAdminPanel?.open();
 }
 function revoke(){
  session=null;close();enter.disabled=true;status.textContent='';
 }
 function authorize(uid,check){
  revoke();
  if(typeof uid!=='string'||!uid||typeof check!=='function'||check()!==true)return false;
  session={uid,valid:check};enter.disabled=false;return true;
 }
 function isTransportActive(){
  return (typeof clock!=='undefined'&&(clock.playing||clock.starting))||!!window.MetriqaPlayer?.touchState?.().playing;
 }
 function open(){
  if(!valid()){revoke();return false;}
  if(isTransportActive()){status.textContent='Detén la reproducción de Estudio antes de abrir la práctica de prueba.';return false;}
  close();
  try{channel=crypto.randomUUID();}catch{channel=Array.from(crypto.getRandomValues(new Uint32Array(4)),x=>x.toString(16)).join('-');}
  frame=document.createElement('iframe');
  frame.title='PortGroove · Inicio y encuesta (modelos A, B y C)';
  frame.setAttribute('sandbox','allow-scripts');
  frame.setAttribute('allow','autoplay');
  frame.src='./admin-onboarding/index.html?v=20261218-onboarding';
  host.append(frame);
  status.textContent='';
  $('access-admin').close();
  dialog.showModal();closeButton.focus();return true;
 }
 // All messages must come from the current opaque sandbox, the current
 // authenticated administrative epoch and, after init, the random channel.
 function receive(event){
  if(!frame||event.source!==frame.contentWindow||event.origin!=='null')return;
  if(!valid()){revoke();return;}
  const m=event.data;
  if(!m||typeof m!=='object'||m.protocol!==version)return;
  if(m.type==='ready'){
   let saved=null;
   try{const raw=localStorage.getItem(prefix+session.uid);if(raw&&raw.length<=48000)saved=JSON.parse(raw)}catch{}
   frame.contentWindow.postMessage({protocol:version,type:'init',channel,saved},'*');
  }else if(m.type==='save'&&m.channel===channel){
   try{
    const data=m.data;
    if(!data||!['A','B','C'].includes(data.model)||!data.profiles||!['A','B','C'].every(k=>data.profiles[k]&&typeof data.profiles[k]==='object'&&!Array.isArray(data.profiles[k])))return;
    const json=JSON.stringify(data);
    if(json.length>48000)return;
    localStorage.setItem(prefix+session.uid,json);
   }catch{}
  }
 }
 enter.addEventListener('click',open);
 closeButton.addEventListener('click',()=>close({back:true}));
 dialog.addEventListener('cancel',e=>{e.preventDefault();close({back:true})});
 dialog.addEventListener('close',()=>{if(!dialog.open)clearFrame()});
 window.addEventListener('message',receive);
 revoke();
 window.MetriqaAdminOnboarding=Object.freeze({authorize,revoke,open});
})();
