/* Invitado: sin Google y sin escrituras anónimas a Firestore.
   El enlace compartido emite un identificador independiente por evaluador. */
(()=>{
 'use strict';
 const C=window.KernnelEvalCatalog,ReviewUI=window.KernnelEvalReviewUI;
 const $=id=>document.getElementById(id);
 const DRAFT_KEY='metriqa-qa-drafts-v1';
 const state={token:null,sessionToken:null,sessionId:null,saving:0,entering:false,initials:null,versions:[],version:null,
  reviews:new Map(),drafts:new Map(),cards:new Map(),pending:new Set(),errors:new Map(),draftStorageAvailable:true,changes:[]};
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
  const controller=new AbortController();
  const timer=setTimeout(()=>controller.abort(),20000);
  try{
   const response=await fetch('/api/evaluacion/'+action,{
    method,cache:'no-store',credentials:'omit',referrerPolicy:'no-referrer',signal:controller.signal,
    headers:{'Authorization':'Bearer '+(action==='shared-start'?state.token:state.sessionToken),'Content-Type':'application/json'},
    body:JSON.stringify(body)
   });
   const data=await response.json();
   if(!response.ok)throw Error(data.error||'No se pudo confirmar la operación');
   return data;
  }catch(error){
   if(controller.signal.aborted)throw Error('El servidor tardó más de 20 segundos en responder. Vuelve a intentarlo.');
   if(error instanceof TypeError)throw Error('No se pudo conectar. Revisa Internet y vuelve a intentarlo.');
   if(error instanceof SyntaxError)throw Error('La respuesta del servidor no se pudo leer. Vuelve a intentarlo.');
   throw error;
  }finally{clearTimeout(timer);}
 }
 const key=(version,id)=>version+'_'+id;
 function safeInput(value){return String(value||'').trim();}
 function sameAnswer(a,b){return Boolean(a&&b&&a.result===b.result&&a.rating===b.rating&&a.comment===b.comment);}
 function persistDrafts(){
  if(!state.sessionId)return;
  try{
   sessionStorage.setItem(DRAFT_KEY,JSON.stringify({sessionId:state.sessionId,version:state.version,drafts:[...state.drafts.values()]}));
   state.draftStorageAvailable=true;
  }catch{
   state.draftStorageAvailable=false;
   status('guest-status','El navegador no permite conservar los borradores al recargar. Se mantienen mientras esta página siga abierta; confirma cada punto antes de salir.');
  }
 }
 function restoreDrafts(){
  state.drafts=new Map();state.errors=new Map();state.draftStorageAvailable=true;
  try{
   const saved=JSON.parse(sessionStorage.getItem(DRAFT_KEY)||'null');
   if(saved?.sessionId!==state.sessionId||!Array.isArray(saved.drafts))return null;
   for(const draft of saved.drafts.slice(0,200)){
    if(!draft||!state.versions.includes(draft.version)||!C.forEvaluator(draft.version,state.initials).some(x=>x.id===draft.itemId))continue;
    if(!RESULTS.some(x=>x[0]===draft.result)||(draft.rating!==null&&(!Number.isInteger(draft.rating)||draft.rating<1||draft.rating>5))||typeof draft.comment!=='string'||draft.comment.length>1000)continue;
    const k=key(draft.version,draft.itemId);
    if(!sameAnswer(draft,state.reviews.get(k)))state.drafts.set(k,{version:draft.version,itemId:draft.itemId,result:draft.result,rating:draft.rating,comment:draft.comment});
   }
   return state.versions.includes(saved.version)?saved.version:null;
  }catch{return null;}
 }
 function refreshCard(k){
  const card=state.cards.get(k);if(!card)return;
  let message;
  if(state.pending.has(k))message='Guardando… Puedes seguir escribiendo.';
  else if(state.errors.has(k))message='No se pudo confirmar el guardado: '+state.errors.get(k)+' Tu borrador se conserva; pulsa Guardar este punto para reintentar.';
  else if(state.drafts.has(k))message=state.draftStorageAvailable?'Borrador guardado en esta pestaña · Pulsa Guardar este punto para enviarlo.':'Borrador conservado mientras esta página siga abierta · Pulsa Guardar este punto para enviarlo.';
  else{
   const review=state.reviews.get(k);
   message=review?'✓ Guardado por '+state.initials+' · '+new Date(review.updatedAt).toLocaleString('es-CL'):'Aún no evaluado';
  }
  if(card.status.textContent!==message)card.status.textContent=message;
  card.save.disabled=state.pending.has(k);
 }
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
   const restoredVersion=restoreDrafts();
   status('guest-identity','Evaluador '+data.initials);
   $('oss-admin-link').hidden=data.initials!=='OSS';
   status('guest-description','Grupo: '+data.label+' · Iniciales: '+data.initials+
    ' · Vencimiento: '+new Date(data.expiresAt).toLocaleDateString('es-CL'));
   $('invite-gate').hidden=true;$('guest-portal').hidden=false;
   renderVersions();selectVersion(restoredVersion||data.versions[0]);
   $('guest-review-title').setAttribute('tabindex','-1');$('guest-review-title').focus();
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
  renderTasks();persistDrafts();
 }
 const RESULTS=[['pending','Sin evaluar'],['passed','Aprobado'],['issue','Con incidencia'],['blocked','Bloqueado / aún no disponible'],['na','No aplica']];
 function renderTasks(){
  const root=$('guest-tasks');root.replaceChildren();state.cards=new Map();const groups=new Map(),version=state.version;
  const items=C.forEvaluator(version,state.initials);
  for(const item of items){if(!groups.has(item.group))groups.set(item.group,[]);groups.get(item.group).push(item);}
  let n=0;
  for(const [groupName,rows] of groups){
   const group=node('details','group');group.open=n++<2;
   group.append(node('summary','',groupName+' · '+rows.length));
   const box=node('div','items');group.append(box);
   for(const item of rows){
    const k=key(version,item.id),prev=state.drafts.get(k)||state.reviews.get(k);
    const article=node('article','task');article.dataset.search=ReviewUI.searchText(item);
    article.append(node('strong','',item.id+' · '+item.priority+' · '+item.title),ReviewUI.render(item,document));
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
    const statusEl=node('p','hint');statusEl.setAttribute('role','status');statusEl.setAttribute('aria-live','polite');statusEl.setAttribute('aria-atomic','true');
    const save=node('button','primary','Guardar este punto');save.type='button';
    const snapshot=()=>({version,itemId:item.id,result:result.value,rating:rating.value?Number(rating.value):null,comment:comment.value});
    const trackDraft=()=>{
     const draft=snapshot(),saved=state.reviews.get(k)||{result:'pending',rating:null,comment:''};
     if(!state.pending.has(k)&&sameAnswer(draft,saved))state.drafts.delete(k);else state.drafts.set(k,draft);
     state.errors.delete(k);persistDrafts();refreshCard(k);
    };
    for(const field of [result,rating,comment]){field.addEventListener('input',trackDraft);field.addEventListener('change',trackDraft);}
    save.onclick=async()=>{
     if(state.pending.has(k))return;
     const submitted=snapshot();
     // Capturar también antes de enviar, por autocompletado o controles que no emitieron input.
     state.drafts.set(k,submitted);persistDrafts();state.errors.delete(k);
     state.pending.add(k);state.saving++;$('new-evaluator').disabled=true;refreshCard(k);
     try{
      const record={...submitted,initials:state.initials,comment:safeInput(submitted.comment)};
      const output=await api('shared-review','PUT',record);
      state.reviews.set(k,{...record,updatedAt:output.updatedAt});
      // Una confirmación anterior no borra lo escrito mientras estaba en curso.
      if(sameAnswer(state.drafts.get(k),submitted))state.drafts.delete(k);
      persistDrafts();
      updateProgress();
     }catch(e){state.errors.set(k,e.message);}
     finally{state.pending.delete(k);save.disabled=false;state.saving--;$('new-evaluator').disabled=state.saving>0;refreshCard(k);}
    };
    article.append(save,statusEl);
    state.cards.set(k,{status:statusEl,save});refreshCard(k);
    const changes=state.changes.filter(x=>x.itemId===item.id&&x.version===version);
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
  let matches=0;
  for(const group of $('guest-tasks').children){
   if(search&&!group.dataset.searching){group.dataset.wasOpen=String(group.open);group.dataset.searching='true';}
   let visible=0;
   for(const article of group.querySelectorAll('.task')){
    article.hidden=!article.dataset.search.includes(search);
    if(!article.hidden)visible++;
   }
   group.hidden=visible===0;
   if(search)group.open=visible>0;
   else if(group.dataset.searching){group.open=group.dataset.wasOpen==='true';delete group.dataset.searching;delete group.dataset.wasOpen;}
   matches+=visible;
  }
  status('guest-search-status',search?(matches?matches+(matches===1?' punto encontrado.':' puntos encontrados.')+' Los grupos con coincidencias están abiertos.':'No se encontraron puntos. Prueba otra palabra o borra la búsqueda.'):'');
 }
 function updateProgress(){
  const items=C.forEvaluator(state.version,state.initials),total=items.length;
  const count=items.filter(x=>(state.reviews.get(key(state.version,x.id))?.result||'pending')!=='pending').length;
  status('guest-progress',count+' de '+total+' puntos evaluados. Solo se guardan los puntos que confirmas individualmente.');
 }
 function newEvaluator(){
  if(state.saving||state.entering)return;
  if(state.initials&&!confirm('¿Comenzar una evaluación de otra persona? Las respuestas guardadas se conservarán. Las modificaciones sin guardar se descartarán.'))return;
  try{sessionStorage.removeItem('metriqa-qa-evaluator-v1');sessionStorage.removeItem(DRAFT_KEY);}catch{}
  state.sessionToken=null;state.sessionId=null;state.initials=null;state.version=null;state.reviews=new Map();state.drafts=new Map();state.cards=new Map();state.errors=new Map();state.changes=[];
  $('guest-tasks').replaceChildren();$('guest-search').value='';status('guest-search-status','');status('guest-status','');
  $('guest-portal').hidden=true;$('invite-gate').hidden=false;$('initials').value='';
  $('oss-admin-link').hidden=true;status('guest-identity','');status('invite-status','Ingresa las iniciales de la persona que evaluará ahora.');$('initials').focus();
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
