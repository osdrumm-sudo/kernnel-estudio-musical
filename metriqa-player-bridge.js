/* Player Full V0.4: prueba administrativa en la aplicación publicada.
   El audio y sus ajustes se guardan solo en IndexedDB, por cuenta y canción. */
(function(){
 if(window.MetriqaDevice?.phone)return;
 let allowedAccount=null,frame=null,binding=null,opened=false,expanded=false,barHeight=54,lastView=null,epoch=0,closing=Promise.resolve(),pending=false;
 const host=()=>document.getElementById('metriqa-player-host');
 const slot=()=>document.getElementById('metriqa-player-slot');
 const button=()=>document.getElementById('metriqa-player-expand');
 function context(){
   const t=current();
   if(!allowedAccount||!loadedStorage||KEY!=='compases-v1:'+allowedAccount||!t||!['edit','study'].includes(ui.view)||document.body.classList.contains('auth-locked'))return null;
   return {account:allowedAccount,song:t.id,name:t.nombre};
 }
 function active(w){const c=context();return !!(c&&binding&&frame?.contentWindow===w&&c.account===binding.account&&c.song===binding.song)}
 function compactHeight(h){return Math.max(48,Math.min(280,Math.ceil(h)+2))}
 function spacing(){const h=host();if(h)document.body.style.setProperty('--metriqa-player-height',h.hidden?'0px':barHeight+'px')}
 function sizeFrame(){if(frame)frame.style.height=expanded?'min(78dvh, 640px)':barHeight+'px';spacing()}
 function collapse(on){expanded=opened&&!!on;sizeFrame();frame?.contentWindow?.MetriqaPlayerView?.expand(expanded)}
 function setOpen(on){opened=!!on;expanded=false;barHeight=opened?180:54;
   if(button()){button().textContent=opened?'⌄ Plegar Player':'⌃ Audio y marcadores';button().setAttribute('aria-expanded',String(opened))}
   sizeFrame();const view=frame?.contentWindow?.MetriqaPlayerView;view?.expand(false);view?.setOpen?.(opened);sizeFrame();
 }
 function reset(){
   epoch++;pending=false;const old=frame;frame=null;binding=null;opened=false;expanded=false;barHeight=54;lastView=null;
   if(host())host().hidden=true;document.body.classList.remove('metriqa-player-active');spacing();
   if(old){old.hidden=true;let finish;try{finish=old.contentWindow?.MetriqaPlayerView?.shutdown()}catch(e){}closing=Promise.allSettled([closing,Promise.resolve(finish)]).then(()=>old.remove())}
 }
 async function render(){
   const c=context(),h=host();if(!h)return;
   if(!c){if(frame||pending)reset();return}
   if(binding?.account===c.account&&binding?.song===c.song&&(frame||pending)){if(lastView!==ui.view){lastView=ui.view;setOpen(false)}frame?.contentWindow?.MetriqaPlayerView?.rename(c.name);return}
   reset();binding=c;lastView=ui.view;pending=true;const token=epoch;
   try{await closing;if(token!==epoch)return;const r=await fetch('./metriqa-player-v02.html');if(!r.ok)throw Error('HTTP '+r.status);const html=await r.text();if(token!==epoch)return;const f=document.createElement('iframe');f.title='PortGroove Player Full V0.4';f.style.cssText='display:block;width:100%;height:54px;border:0;background:transparent';frame=f;slot().replaceChildren(f);f.srcdoc=html;pending=false;h.hidden=false;document.body.classList.add('metriqa-player-active');setOpen(false);f.addEventListener('load',()=>{if(frame===f){const v=f.contentWindow?.MetriqaPlayerView;v?.setOpen?.(opened);v?.expand(expanded);sizeFrame()}},{once:true})}
   catch(e){if(token!==epoch)return;pending=false;binding=null;h.hidden=true;document.body.classList.remove('metriqa-player-active');spacing();console.warn('PortGroove Player no disponible',e)}
 }
 window.MetriqaPlayerBridge=Object.freeze({read(w){return active(w)?context():null},resize(w,h){if(active(w)&&Number.isFinite(h)){barHeight=compactHeight(h);if(!expanded)frame.style.height=barHeight+'px';spacing()}},setExpanded(w,on){if(!active(w)||!opened)return false;collapse(!!on);return true},setOpen(w,on){if(!active(w))return false;setOpen(!!on);return true}});
 window.MetriqaPlayer=Object.freeze({
   authorize(uid,isAdmin){const next=isAdmin&&typeof uid==='string'&&uid?uid:null;if(next!==allowedAccount){reset();allowedAccount=next}render()},
   revoke(){allowedAccount=null;reset()},
   touchState(){return active(frame?.contentWindow)?frame.contentWindow.MetriqaPlayerView?.touchState?.()||{ready:false,playing:false}:{ready:false,playing:false}},
   touchCommand(action){if(active(frame?.contentWindow))return frame.contentWindow.MetriqaPlayerView?.touchCommand?.(action)},
   render
 });
 button()?.addEventListener('click',()=>setOpen(!opened));
 window.addEventListener('resize',spacing);
})();
