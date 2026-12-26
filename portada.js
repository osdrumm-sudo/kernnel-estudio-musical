(()=>{
 const box=document.getElementById('omitir'),notice=document.getElementById('aviso');
 const key='metriqa.skipWelcome.v1';
 function unavailable(){
  box.disabled=true;box.checked=false;
  notice.textContent='Este navegador no permite guardar la preferencia. Puedes entrar igualmente.';
 }
 function read(){try{box.checked=localStorage.getItem(key)==='1';notice.textContent=''}catch{unavailable()}}
 read();
 window.addEventListener('pageshow',read);
 window.addEventListener('storage',e=>{if(!e.key||e.key===key)read()});
 box.addEventListener('change',()=>{
  try{
   if(box.checked)localStorage.setItem(key,'1');else localStorage.removeItem(key);
   notice.textContent=box.checked?'Puedes volver a activarla desde Perfil.':'La portada aparecerá al abrir PortGroove.';
  }catch{unavailable()}
 });
 if('serviceWorker' in navigator)navigator.serviceWorker.register('./sw.js',{scope:'./',updateViaCache:'none'}).catch(()=>{});
})();
