/* Invitado: sin Google y sin escrituras anónimas a Firestore.
   El enlace compartido emite un identificador independiente por evaluador. */
(()=>{
 'use strict';
 const C=window.KernnelEvalCatalog;
 const $=id=>document.getElementById(id);
 const state={token:null,sessionToken:null,sessionId:null,saving:0,entering:false,initials:null,versions:[],version:null,reviews:new Map(),changes:[]};
 const node=(tag,cls,txt)=>{
  const el=document.createElement(tag);
  if(cls)el.className=cls;
  if(txt!==undefined)el.textContent=txt;
  return el;
 };
 const identify=()=>{
  const fragment=new URLSearchParams(location.hash.replace(/^#/,''));
  const token=fragment.get('invite');
  if(token){
   try{sessionStorage.setItem('metriqa-qa-invitation',token);}catch{}
   history.replaceState(null,'',location.pathname+location.search); // El token no queda en historial ni Referer.
   return token;
  }
  try{return sessionStorage.getItem('metriqa-qa-invitation');}catch{return null;}
 };
 function status(id,value){$(id).textContent=value;}
 async function api(action,method,body){
  const response=await fetch('/api/evaluacion/'+action,{
   method,cache:'no-store',credentials:'omit',referrerPolicy:'no-referrer',
   headers:{'Authorization':'Bearer '+(action==='shared-start'?state.token:state.sessionToken),'Content-Type':'application/json'},
   body:JSON.stringify(body)
  });
  const data=await response.json().catch(()=>({error:'Servidor no disponible'}));
  if(!response.ok)throw Error(data.error||'No se pudo guardar');
  return data;
 }
 const key=(version,id)=>version+'_'+id;
 function safeInput(value){return String(value||'').trim();}
 async function enter(){
  if(state.entering)return;
  const initials=$('initials').value.trim().toLocaleUpperCase('es').replace(/[.\s-]/g,'');
  if(!/^[A-ZÁÉÍÓÚÜÑ]{2,5}$/.test(initials)){
   status('invite-status','Indica entre 2 y 5 letras correspondientes a tus iniciales.');return;
  }
  if(!state.token){status('invite-status','Falta el código de invitación. Abre el enlace compartido recibido.');return;}
  const button=$('enter');button.disabled=true;state.entering=true;$('new-evaluator').disabled=true;
  status('invite-status','Validando tu enlace y registrando las iniciales…');
  try{
   const body={initials};
   if(state.sessionToken)body.sessionToken=state.sessionToken;
   const data=await api('shared-start','POST',body);
   state.sessionToken=data.sessionToken;state.sessionId=data.sessionId;
   try{sessionStorage.setItem('metriqa-qa-evaluator-v1',JSON.stringify({invitation:state.token,token:data.sessionToken,initials:data.initials}));}catch{}
   state.initials=data.initials;state.versions=data.versions;state.changes=data.changes||[];
   state.reviews=new Map((data.reviews||[]).map(x=>[key(x.version,x.itemId),x]));
   status('guest-identity','Evaluador '+data.initials);
   status('guest-description','Grupo: '+data.label+' · Iniciales: '+data.initials+
    ' · Vencimiento: '+new Date(data.expiresAt).toLocaleDateString('es-CL'));
   $('invite-gate').hidden=true;$('guest-portal').hidden=false;
   renderVersions();selectVersion(data.versions[0]);
  }catch(error){status('invite-status',error.message);}
  finally{button.disabled=false;state.entering=false;$('new-evaluator').disabled=state.saving>0;}
 }
 function renderVersions(){
  const root=$('guest-versions');root.replaceChildren();
  for(const v of state.versions){
   const b=node('button','version-card');
   b.type='button';b.dataset.version=v;
   b.append(node('span','version-type','VERSIÓN AUTORIZADA'),node('strong','',C.versionNames[v]),
    node('small','',v==='initial'?'Versión Inicial / Free en desarrollo: algunos puntos pueden estar bloqueados.':'Metriqa Full · funciones y cambios en pruebas.'));
   b.onclick=()=>selectVersion(v);root.append(b);
  }
 }
 function selectVersion(version){
  if(!state.versions.includes(version))return;
  state.version=version;
  for(const b of $('guest-versions').children)b.setAttribute('aria-pressed',String(b.dataset.version===version));
  status('guest-review-title',C.versionNames[version]);
  renderTasks();
 }
 const RESULTS=[['pending','Sin evaluar'],['passed','Aprobado'],['issue','Con incidencia'],['blocked','Bloqueado / aún no disponible'],['na','No aplica']];
 function renderTasks(){
  const root=$('guest-tasks');root.replaceChildren();const groups=new Map();
  const items=C.forVersion(state.version);
  for(const item of items){if(!groups.has(item.group))groups.set(item.group,[]);groups.get(item.group).push(item);}
  let n=0;
  for(const [groupName,rows] of groups){
   const group=node('details','group');group.open=n++<2;
   group.append(node('summary','',groupName+' · '+rows.length));
   const box=node('div','items');group.append(box);
   for(const item of rows){
    const prev=state.reviews.get(key(state.version,item.id));
    const article=node('article','task');article.dataset.search=(item.id+' '+item.title+' '+item.criteria+' '+item.group+' '+item.priority).toLocaleLowerCase('es');
    article.append(node('strong','',item.id+' · '+item.priority+' · '+item.title),node('p','criteria',item.criteria));
    const fields=node('div','guest-fields');
    const resultLabel=node('label','', 'Resultado');const result=node('select');
    for(const [value,text] of RESULTS){const option=node('option','',text);option.value=value;result.append(option);}
    result.value=prev?.result||'pending';resultLabel.append(result);fields.append(resultLabel);
    const ratingLabel=node('label','', 'Nota (1 a 5, opcional)');const rating=node('select');
    const none=node('option','','Sin nota');none.value='';rating.append(none);
    for(let i=1;i<=5;i++){const option=node('option','',i+' / 5');option.value=String(i);rating.append(option);}
    rating.value=prev?.rating===null||prev?.rating===undefined?'':String(prev.rating);ratingLabel.append(rating);fields.append(ratingLabel);
    const commentLabel=node('label','', 'Comentarios / observaciones');const comment=node('textarea');
    comment.rows=2;comment.maxLength=1000;comment.value=prev?.comment||'';comment.placeholder='Qué funcionó o qué habría que corregir';
    commentLabel.append(comment);fields.append(commentLabel);
    article.append(fields);
    const statusEl=node('p','hint',prev?'Guardado por '+state.initials+' · '+new Date(prev.updatedAt).toLocaleString('es-CL'):'Aún no evaluado');
    const save=node('button','primary','Guardar este punto');save.type='button';
    save.onclick=async()=>{
     save.disabled=true;state.saving++;$('new-evaluator').disabled=true;statusEl.textContent='Guardando…';
     try{
      const record={initials:state.initials,version:state.version,itemId:item.id,result:result.value,
       rating:rating.value?Number(rating.value):null,comment:safeInput(comment.value)};
      const output=await api('shared-review','PUT',record);
      state.reviews.set(key(record.version,record.itemId),{...record,updatedAt:output.updatedAt});
      statusEl.textContent='✓ Guardado por '+output.initials+' · '+new Date(output.updatedAt).toLocaleString('es-CL');
      updateProgress();
     }catch(e){statusEl.textContent='No guardado: '+e.message;}
     finally{save.disabled=false;state.saving--;$('new-evaluator').disabled=state.saving>0;}
    };
    article.append(save,statusEl);
    const changes=state.changes.filter(x=>x.itemId===item.id&&x.version===state.version);
    if(changes.length){
     const history=node('details','item-changes');history.append(node('summary','','Cambios incluidos en pruebas: '+changes.length));
     for(const change of changes){
      const entry=node('p','',change.description+' · Incorporación a pruebas: '+(change.testAt||'pendiente')+
       ' · Publicación: '+(change.publicAt||'pendiente'));
      history.append(entry);
     }article.append(history);
    }
    box.append(article);
   }
   root.append(group);
  }
  filterTasks();updateProgress();
 }
 function filterTasks(){
  const search=$('guest-search').value.trim().toLocaleLowerCase('es');
  for(const group of $('guest-tasks').children){
   let visible=0;
   for(const article of group.querySelectorAll('.task')){
    article.hidden=!article.dataset.search.includes(search);
    if(!article.hidden)visible++;
   }
   group.hidden=visible===0;
  }
 }
 function updateProgress(){
  const total=C.forVersion(state.version).length;
  const count=C.forVersion(state.version).filter(x=>(state.reviews.get(key(state.version,x.id))?.result||'pending')!=='pending').length;
  status('guest-progress',count+' de '+total+' puntos evaluados. Solo se guardan los puntos que confirmas individualmente.');
 }
 function newEvaluator(){
  if(state.saving||state.entering)return;
  if(state.initials&&!confirm('¿Comenzar una evaluación de otra persona? Las respuestas guardadas se conservarán. Las modificaciones sin guardar se descartarán.'))return;
  try{sessionStorage.removeItem('metriqa-qa-evaluator-v1');}catch{}
  state.sessionToken=null;state.sessionId=null;state.initials=null;state.reviews=new Map();state.changes=[];
  $('guest-portal').hidden=true;$('invite-gate').hidden=false;$('initials').value='';
  status('guest-identity','');status('invite-status','Ingresa las iniciales de la persona que evaluará ahora.');$('initials').focus();
 }
 state.token=identify();
 try{
  const saved=JSON.parse(sessionStorage.getItem('metriqa-qa-evaluator-v1')||'null');
  if(saved?.invitation===state.token&&/^[A-Za-z0-9_-]{43}$/.test(saved.token)){
   state.sessionToken=saved.token;$('initials').value=saved.initials;
   status('invite-status','Puedes continuar tu evaluación en esta pestaña o elegir Nuevo evaluador.');
  }
 }catch{}
 $('new-evaluator').addEventListener('click',newEvaluator);
 if(!state.token)status('invite-status','No se recibió una invitación. Solicita el enlace compartido al administrador.');
 $('enter').addEventListener('click',enter);
 $('initials').addEventListener('keydown',e=>{if(e.key==='Enter'){e.preventDefault();enter();}});
 $('guest-search').addEventListener('input',filterTasks);
})();
