/* Player Full V0.2: prueba administrativa en la aplicación publicada.
   El audio y sus ajustes se guardan solo en IndexedDB, por cuenta y canción. */
(function(){
 let allowedAccount=null,frame=null,binding=null,expanded=false,epoch=0,closing=Promise.resolve(),pending=false;
 const host=()=>document.getElementById('metriqa-player-host');
 const slot=()=>document.getElementById('metriqa-player-slot');
 const button=()=>document.getElementById('metriqa-player-expand');
 function context(){
   const t=current();
   if(!allowedAccount||!loadedStorage||KEY!=='compases-v1:'+allowedAccount||!t||!['edit','study'].includes(ui.view)||document.body.classList.contains('auth-locked'))return null;
   return {account:allowedAccount,song:t.id,name:t.nombre};
 }
 function active(w){const c=context();return !!(c&&binding&&frame?.contentWindow===w&&c.account===binding.account&&c.song===binding.song)}
 function compactHeight(h){return Math.max(130,Math.min(290,Math.ceil(h)+5))}
 function spacing(){const h=host();if(h)document.body.style.setProperty('--metriqa-player-height',h.hidden?'0px':Math.ceil(h.getBoundingClientRect().height)+'px')}
 function collapse(on){expanded=!!on;if(button()){button().textContent=expanded?'⌄ Plegar Player':'⌃ Audio y marcadores';button().setAttribute('aria-expanded',String(expanded))}
   if(frame){frame.style.height=expanded?'min(72dvh, 730px)':'195px';frame.contentWindow?.MetriqaPlayerView?.expand(expanded)}
   spacing();
 }
 function reset(){
   epoch++;pending=false;const old=frame;frame=null;binding=null;expanded=false;
   if(host())host().hidden=true;document.body.classList.remove('metriqa-player-active');spacing();
   if(old){old.hidden=true;let finish;try{finish=old.contentWindow?.MetriqaPlayerView?.shutdown()}catch(e){}closing=Promise.allSettled([closing,Promise.resolve(finish)]).then(()=>old.remove())}
 }
 async function render(){
   const c=context(),h=host();if(!h)return;
   if(!c){if(frame||pending)reset();return}
   if(binding?.account===c.account&&binding?.song===c.song&&(frame||pending)){frame?.contentWindow?.MetriqaPlayerView?.rename(c.name);return}
   reset();binding=c;pending=true;const token=epoch;
   try{await closing;if(token!==epoch)return;const r=await fetch('./metriqa-player-v02.html');if(!r.ok)throw Error('HTTP '+r.status);const html=await r.text();if(token!==epoch)return;const f=document.createElement('iframe');f.title='Metriqa Player Full V0.2';f.style.cssText='display:block;width:100%;height:195px;border:0';frame=f;slot().replaceChildren(f);f.srcdoc=html;pending=false;h.hidden=false;document.body.classList.add('metriqa-player-active');collapse(false);f.addEventListener('load',()=>{if(frame===f){f.contentWindow?.MetriqaPlayerView?.expand(expanded);spacing()}},{once:true})}
   catch(e){if(token!==epoch)return;pending=false;binding=null;h.hidden=true;document.body.classList.remove('metriqa-player-active');spacing();console.warn('Metriqa Player no disponible',e)}
 }
 window.MetriqaPlayerBridge=Object.freeze({read(w){return active(w)?context():null},resize(w,h){if(active(w)&&!expanded&&Number.isFinite(h)){frame.style.height=compactHeight(h)+'px';spacing()}}});
 window.MetriqaPlayer=Object.freeze({
   authorize(uid,isAdmin){const next=isAdmin&&typeof uid==='string'&&uid?uid:null;if(next!==allowedAccount){reset();allowedAccount=next}render()},
   revoke(){allowedAccount=null;reset()},
   render
 });
 button()?.addEventListener('click',()=>collapse(!expanded));
 window.addEventListener('resize',spacing);
})();
