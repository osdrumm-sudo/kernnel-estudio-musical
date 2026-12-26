/* Laboratorio administrativo. Estado efímero sin conexión con la biblioteca musical. */
(function(){
 'use strict';
 const tools=['Practiland Sketch','Practiland Player','Estadísticas avanzadas','Metrónomo avanzado','Plantillas'];
 const modes={free:'Free',full:'Full',new:'Prueba · 7 días',existing:'Prueba · 60 días',expired:'Full vencido',gift:'Cortesía'};
 const names=['Repertorios','Temas por repertorio','Temas totales','Letras y números por nota'];
 function fresh(){return {mode:'free',day:0,end:null,checked:0,offline:false,limits:{free:[2,4,8,50],full:[0,0,0,0]},used:tools.map(()=>0),demo:-1,selected:[],draft:[],next:0,hits:0,bonus:false}}
 function switchPlan(s,mode,days){
  if(!Object.hasOwn(modes,mode))return;
  s.mode=mode;s.demo=-1;s.checked=s.day;s.offline=false;
  s.end=mode==='new'?s.day+7:mode==='existing'?s.day+60:mode==='gift'?s.day+days:null;
  s.selected=[];s.draft=[];s.next=0;
 }
 function state(s){
  const expired=s.mode==='expired'||(s.end!==null&&s.day>=s.end);
  const verify=!expired&&s.mode!=='free'&&s.offline&&s.day-s.checked>=15;
  const full=!expired&&!verify&&s.mode!=='free';
  const limits=full?s.limits.full:s.limits.free.map((n,i)=>s.bonus&&i!==2?Math.ceil(n*11/10):n);
  return {expired,verify,full,limits};
 }
 function act(s,key,n){
  const a=state(s);
  if(key==='advance'&&Number.isInteger(n)&&n>0){
   s.day+=n;if(!s.offline)s.checked=s.day;
   if(state(s).expired&&!a.expired)s.demo=-1;
  }else if(key==='network'){s.offline=!s.offline;if(!s.offline)s.checked=s.day}
  else if(key==='gift'&&Number.isInteger(n)&&n>0&&n<=3650){switchPlan(s,'gift',n)}
  else if(key==='renew')switchPlan(s,'full');
  else if(key==='choose'&&a.expired&&s.day>=s.next&&Number.isInteger(n)&&n>=1&&n<=12){
   if(s.draft.includes(n))s.draft=s.draft.filter(x=>x!==n);
   else if(s.draft.length<5)s.draft.push(n);
   else return 'Puedes elegir hasta cinco canciones.';
  }else if(key==='save'&&a.expired&&s.day>=s.next&&s.draft.length){
   s.selected=[...s.draft];s.next=s.day+30;return 'Selección confirmada por 30 días simulados.';
  }else if(key==='demo'&&!a.full&&!a.verify&&s.demo===-1&&s.used[n]<3){
   s.used[n]++;s.demo=n;return 'Demostración simulada sin límite de tiempo. Cierra para descartar el borrador.';
  }else if(key==='end')s.demo=-1;
  else if(key==='hit'&&!a.full&&!a.verify&&!s.bonus)s.hits=Math.min(3,s.hits+1);
  else if(key==='bonus'&&s.hits===3&&!s.bonus&&!a.full&&!a.verify)s.bonus=true;
  return '';
 }
 if(typeof module==='object'&&module.exports){module.exports={fresh,switchPlan,state,act};return}
 const host=document.getElementById('admin-page-plans');
 let valid=null,s=null;
 const allowed=()=>!!s&&valid?.()===true;
 function revoke(){valid=null;s=null;host.replaceChildren()}
 function authorize(uid,check){revoke();if(uid&&typeof check==='function'&&check()===true){valid=check;s=fresh()}}
 const button=(key,title,n='',disabled=false,extra='')=>'<button type="button" data-plan="'+key+'" data-value="'+n+'" '+(disabled?'disabled':'')+' '+extra+'>'+title+'</button>';
 function show(message=''){
  if(!allowed()){revoke();return}
  const a=state(s),lock=s.day<s.next;
  const status=a.expired?'Free · Full vencido':a.verify?'Revalidación pendiente':modes[s.mode];
  const btn=(k,l,n)=>button(k,l,n);
  const html=[
   '<h3>Planes y suscripciones</h3><p>Simulación de sesión · Sin cobros ni cambios en cuentas reales.</p>',
   '<label>Escenario de prueba<select data-scenario>'+Object.entries(modes).filter(([k])=>k!=='gift'||s.mode==='gift').map(([k,v])=>'<option value="'+k+'" '+(s.mode===k?'selected':'')+'>'+v+'</option>').join('')+'</select></label>',
   '<div class="plan-summary" data-brand-plan="'+(a.full?'full':'free')+'"><strong>'+status+'</strong> · Día '+s.day+
   (s.end!==null&&!a.expired?' · Quedan '+(s.end-s.day)+' días':'')+
   '<p>'+(a.verify?'Conecta para revalidar Full. Tu biblioteca se conserva.':a.full?'Bloqueo táctil con clic y audio en dispositivos compatibles.':'Bloqueo táctil con metrónomo.')+'</p>'+
   (a.full&&s.offline?'<p>Revalidación en '+(15-s.day+s.checked)+' días.</p>':'')+'</div>',
   '<div class="plan-row">'+[1,7,15,30,60].map(n=>btn('advance','+ '+n+(n===1?' día':' días'),n)).join('')+'</div>',
   '<div class="plan-row">'+btn('network',s.offline?'Reconectar y validar':'Probar sin conexión')+btn('expired','Simular vencimiento')+btn('renew','Renovar Full')+'</div>',
   '<p role="status">'+message+'</p>'
  ];
  if(a.expired){
   html.push('<div class="plan-box"><h4>Biblioteca de prueba · 12 canciones</h4><p>Elige hasta 5 para editar. Las demás siguen en consulta.</p><p>'+s.draft.length+' de 5 elegidas'+(lock?' · Podrás cambiarlas en '+(s.next-s.day)+' días.':'')+'</p><div class="plan-grid">'+Array.from({length:12},(_,i)=>button('choose','Tema '+(i+1)+(s.selected.includes(i+1)?' · Editable':' · Consulta'),i+1,lock,'aria-pressed="'+s.draft.includes(i+1)+'"')).join('')+'</div><div class="plan-row">'+button('save','Confirmar selección','',lock||!s.draft.length)+'</div></div>');
  }
  html.push('<div class="plan-box"><h4>Capacidad de prueba</h4><div class="plan-grid">'+names.map((name,i)=>'<div><b>'+(a.limits[i]||'Sin límite')+'</b><p>'+name+'</p></div>').join('')+'</div>');
  if(!a.full&&!a.verify)html.push(s.bonus?'<p>Ampliación aplicada una vez.</p>':s.hits===3?btn('bonus','Aceptar ampliación gratuita'):btn('hit','Simular otro límite alcanzado · '+s.hits+'/3'));
  html.push('<form data-note><label>Probar una anotación<input type="text" required maxlength="10000" placeholder="Solo se cuentan letras y números"></label><button>Comprobar límite</button><p data-feedback role="status"></p></form></div><div class="plan-box"><h4>Demostraciones por herramienta</h4>');
  if(!a.full&&!a.verify)html.push(btn('offer','Conocer Full'));
  tools.forEach((name,i)=>html.push('<div class="plan-demo"><div>'+name+'<small>'+s.used[i]+' usadas · '+(3-s.used[i])+' disponibles</small></div>'+button('demo',a.full?'Incluida':a.verify?'Revalidar':s.used[i]===3?'Agotadas':'Simular uso',i,a.full||a.verify||s.demo!==-1||s.used[i]===3)+'</div>'));
  if(s.demo>=0)html.push('<label>'+tools[s.demo]+' · Borrador de prueba<textarea data-draft placeholder="Los cambios se descartan al cerrar"></textarea></label>'+btn('end','Cerrar demostración'));
  html.push('</div><form data-gift class="plan-box"><label>Días de cortesía<input type="number" min="1" max="3650" required value="7"></label><div class="plan-row"><button>Simular cortesía</button>'+button('expired','Finalizar cortesía','',s.mode!=='gift'||a.expired)+'</div></form>',
   '<details class="plan-box"><summary>Configurar límites de prueba</summary><form data-limits><p>En Full, 0 significa sin cuota comercial.</p>'+['free','full'].map(k=>'<h4>'+modes[k]+'</h4><div class="plan-grid">'+names.map((name,i)=>'<label>'+name+'<input type="number" min="'+(k==='full'?0:1)+'" max="100000" required value="'+s.limits[k][i]+'"></label>').join('')+'</div>').join('')+'<button>Aplicar límites</button></form></details>',btn('reset','Reiniciar simulación'));
  host.innerHTML=html.join('');
 }
 function update(fn){
  if(!allowed()){revoke();return}
  const draft=host.querySelector('[data-draft]')?.value,previous=s.demo;
  const message=fn();show(message||'');
  if(s&&previous>=0&&previous===s.demo&&draft)host.querySelector('[data-draft]').value=draft;
 }
 host.addEventListener('change',e=>{if(e.target.matches('[data-scenario]'))update(()=>switchPlan(s,e.target.value,7))});
 host.addEventListener('click',e=>{
  const b=e.target.closest('[data-plan]');if(!b||b.disabled)return;
  const {plan:key,value}=b.dataset;
  if(key==='offer'&&allowed()){host.querySelector('[role=status]').textContent='Full incluye todas las herramientas, sin cuotas comerciales. Plan mensual o anual. Sin compra en esta simulación.';host.querySelector('[role=status]').scrollIntoView({block:'nearest'});return}
  update(()=>{if(key==='reset'){s=fresh();return}if(key==='expired')return switchPlan(s,'expired');return act(s,key,Number(value))});
  if(key==='demo')host.querySelector('[data-draft]')?.focus();
  else host.querySelector('[data-plan="'+key+'"][data-value="'+value+'"]')?.focus({preventScroll:true});
 });
 host.addEventListener('submit',e=>{
  e.preventDefault();const form=e.target;if(!form.reportValidity())return;
  if(!allowed()){revoke();return}
  if(form.hasAttribute('data-note')){
   const count=(form.querySelector('input').value.normalize('NFC').match(/[\p{L}\p{N}]/gu)||[]).length;
   const limit=state(s).limits[3];
   form.querySelector('[data-feedback]').textContent=count+' caracteres computables · '+(limit&&count>limit?'Supera el límite':'Permitida');
   return;
  }
  const inputs=[...form.querySelectorAll('input')].map(x=>Number(x.value));
  update(()=>{if(form.hasAttribute('data-gift'))return act(s,'gift',inputs[0]);
   if(form.hasAttribute('data-limits')){s.limits={free:inputs.slice(0,4),full:inputs.slice(4)};return 'Límites aplicados a esta simulación.'}});
 });
 window.MetriqaPlans=Object.freeze({authorize,revoke,show:()=>update(()=>{})});
})();
