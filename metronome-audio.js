/* Activación de audio por una pulsación del usuario, sin medios ni servicios externos. */
(function(root,factory){
 'use strict';
 const api=factory();
 if(typeof module==='object'&&module.exports)module.exports=api;
 else root.MetriqaMetronomeAudio=api;
})(typeof globalThis!=='undefined'?globalThis:this,function(){
 'use strict';
 function configureSession(navigatorObject){
  // Safari/iOS trata Web Audio como ambiente si no se declara su uso musical.
  try{if(navigatorObject?.audioSession)navigatorObject.audioSession.type='playback'}catch(_){}
 }
 async function activate(context,{timeoutMs=4000}={}){
  if(!context||context.state==='closed')throw Error('El audio no está disponible.');
  if(context.state==='running')return context;
  let timer;
  try{
   // resume se invoca antes del primer await para conservar la activación táctil.
   const resumed=context.resume();
   await Promise.race([resumed,new Promise((_,reject)=>{
    timer=setTimeout(()=>reject(Error('El navegador no activó el audio.')),timeoutMs);
   })]);
   if(context.state!=='running')throw Error('El audio sigue interrumpido.');
   return context;
  }finally{clearTimeout(timer)}
 }
 return Object.freeze({configureSession,activate});
});
