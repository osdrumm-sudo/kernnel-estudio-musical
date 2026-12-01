/* Administración por Google Firebase: Google inicia sesión sólo aquí, no en invitados. */
const $=id=>document.getElementById(id),Catalog=window.KernnelEvalCatalog;
const UI=window.KernnelAdminCore,Releases=window.KernnelEvalReleases;
const state={sdk:null,auth:null,user:null,epoch:0,usersEpoch:0,detailEpoch:0,usersPage:1,userFilter:{search:'',version:'all',status:'all'},selected:null,detail:null,eventsPage:1};
function node(tag,cls,txt){const el=document.createElement(tag);if(cls)el.className=cls;if(txt!==undefined)el.textContent=txt;return el;}
function text(id,value){$(id).textContent=value;}
async function request(action,method='GET',body){
 const user=state.user,epoch=state.epoch;
 if(!user)throw Error('Inicia sesión como administrador');
 const controller=new AbortController(),timer=setTimeout(()=>controller.abort(),20000);
 try{
  const token=await user.getIdToken();
  if(epoch!==state.epoch)throw Error('La sesión cambió');
  const response=await fetch('/api/evaluacion/'+action,{
   method,credentials:'omit',cache:'no-store',referrerPolicy:'no-referrer',signal:controller.signal,
   headers:{Authorization:'Bearer '+token,'Content-Type':'application/json'},...(body?{body:JSON.stringify(body)}:{})
  });
  const data=await response.json().catch(()=>({error:'No se pudo contactar al servidor'}));
  if(epoch!==state.epoch)throw Error('La sesión cambió');
  if(!response.ok)throw Error(data.error||'Operación rechazada');return data;
 }catch(e){if(controller.signal.aborted)throw Error('El servidor tardó más de 20 segundos. Vuelve a intentarlo.');throw e;}
 finally{clearTimeout(timer);}
}
function clearPrivate(){
 state.selected=null;state.detail=null;state.usersPage=1;state.eventsPage=1;state.usersEpoch++;state.detailEpoch++;
 for(const id of ['evaluators-list','reviews-list','review-events','archived-list','invites-list','admin-change-list','release-change-list'])$(id).replaceChildren();
 $('new-link').hidden=true;$('invite-url').value='';text('review-person','Selecciona Ver evaluación en Usuarios para revisar una persona.');
 text('users-status','');text('reviews-status','');$('users-prev').disabled=$('users-next').disabled=$('events-prev').disabled=$('events-next').disabled=true;
}
async function start(){
 if(!window.KERNNEL_FIREBASE_CONFIG){text('login-status','Falta configuración Firebase');return;}
 try{
  const [app,auth]=await Promise.all([
   import('https://www.gstatic.com/firebasejs/12.11.0/firebase-app.js'),
   import('https://www.gstatic.com/firebasejs/12.11.0/firebase-auth.js')
  ]);
  const instance=app.getApps().length?app.getApp():app.initializeApp(window.KERNNEL_FIREBASE_CONFIG);
  state.auth=auth.getAuth(instance);state.sdk=auth;
  await auth.setPersistence(state.auth,auth.browserLocalPersistence);
  auth.onAuthStateChanged(state.auth,async user=>{
   const epoch=++state.epoch;clearPrivate();state.user=user;
   $('admin-panel').hidden=true;$('admin-login').hidden=false;
   $('logout').hidden=!user;
   if(!user){$('admin-login').hidden=false;$('admin-panel').hidden=true;text('login-status','Ingresa como administrador.');return;}
   try{
    const r=await request('admin-invites');
    if(epoch!==state.epoch)return;
    $('admin-login').hidden=true;$('admin-panel').hidden=false;
    renderInvitations(r.invitations);updateChangeItems();renderReleases();showPanel('users');await Promise.all([refreshUsers(),refreshChanges()]);
   }catch(e){
    if(epoch!==state.epoch)return;
    $('admin-login').hidden=false;$('admin-panel').hidden=true;
    text('login-status','La sesión no tiene acceso administrativo: '+e.message);
   }
  });
 }catch(e){text('login-status',e.message);}
}
async function login(){
 if(!state.auth)return;
 try{
  const provider=new state.sdk.GoogleAuthProvider();
  provider.setCustomParameters({prompt:'select_account'});
  await state.sdk.signInWithPopup(state.auth,provider);
 }catch(e){text('login-status','No se pudo ingresar: '+e.message);}
}
async function createInvite(){
 const label=$('invite-label').value.trim(),versions=[];
 if($('invite-full').checked)versions.push('full');
 if($('invite-initial').checked)versions.push('initial');
 if(label.length<2||label.length>80||!versions.length){text('invite-admin-status','Indica un alias y al menos una versión.');return;}
 const button=$('create-invite');button.disabled=true;
 try{
  const data=await request('admin-invites','POST',{label,versions,days:Number($('invite-days').value)});
  $('new-link').hidden=false;$('invite-url').value=data.url;
  text('invite-admin-status','Enlace creado. Copia el vínculo y entrégalo a tu grupo de confianza; no se podrá recuperar su código después.');
  await refreshInvitations();
 }catch(e){text('invite-admin-status',e.message);}finally{button.disabled=false;}
}
function renderInvitations(rows){
 const root=$('invites-list');root.replaceChildren();
 if(!rows.length){root.append(node('p','hint','Todavía no hay invitaciones.'));return;}
 for(const x of rows){
  const row=node('div','user-row'),data=node('div');
  data.append(node('strong','',x.label+' · '+(x.participants||0)+' evaluadores'));
  data.append(node('small','',x.versions.join(' + ')+' · Vence: '+new Date(x.expiresAt).toLocaleDateString('es-CL')+' · '+(x.active?'Activo':'Revocado')));
  const controls=node('div','permissions');
  if(x.active){
   const revoke=node('button','','Revocar enlace');revoke.type='button';
   revoke.onclick=async()=>{
    if(!confirm('¿Revocar inmediatamente la invitación de '+x.label+'? No se borrarán sus evaluaciones ya registradas.'))return;
    revoke.disabled=true;
    try{await request('admin-revoke','POST',{id:x.id});await refreshInvitations();}
    catch(e){alert('No se revocó: '+e.message);revoke.disabled=false;}
   };
   controls.append(revoke);
  }
  row.append(data,controls);root.append(row);
 }
}
async function refreshInvitations(){
 try{const x=await request('admin-invites');renderInvitations(x.invitations);}
 catch(e){text('invite-admin-status',e.message);}
}
function showPanel(name){
 for(const key of ['users','releases','reviews','links','changes'])$('panel-'+key).hidden=key!==name;
 for(const button of document.querySelectorAll('[data-panel]'))button.setAttribute('aria-pressed',String(button.dataset.panel===name));
}
function accessText(value){return {active:'Enlace activo',expired:'Enlace vencido',revoked:'Enlace revocado'}[value]||'Sin estado';}
async function refreshUsers(){
 const serial=++state.usersEpoch;const page=state.usersPage,filter={...state.userFilter};
 text('users-status','Consultando evaluadores…');$('users-prev').disabled=$('users-next').disabled=true;
 try{
  const query=new URLSearchParams({page:String(page),...filter});
  const data=await request('admin-users?'+query);
  if(serial!==state.usersEpoch)return;
  const root=$('evaluators-list');root.replaceChildren();
  if(!data.users.length)root.append(node('p','admin-empty','No hay evaluadores para estos filtros.'));
  for(const user of data.users){
   const row=node('article','user-row'),info=node('div'),actions=node('div','admin-user-actions');
   info.append(node('strong','',user.initials+' · '+user.label),node('small','',accessText(user.status)+' · '+(user.kind==='legacy'?'Invitación anterior':'Sesión independiente')+' · '+user.id));
   info.append(node('small','','Ingreso: '+UI.date(user.createdAt)+' · Última evaluación: '+UI.date(user.lastReviewAt)),node('small','','Vence: '+UI.date(user.expiresAt)));
   const summary=node('div','admin-progress'),bar=node('progress');bar.max=user.progress.total;bar.value=user.progress.reviewed;bar.setAttribute('aria-label','Puntos revisados por '+user.initials);
   summary.append(node('p','',UI.progressText(user.progress)),bar);info.append(summary);
   const open=node('button','primary','Ver evaluación');open.type='button';open.onclick=()=>openUser(user);actions.append(open);
   if(user.status==='active'){
    const revoke=node('button','','Revocar enlace del grupo');revoke.type='button';
    revoke.onclick=async()=>{
     if(!confirm('¿Revocar el enlace de '+user.label+'? Se bloqueará a TODO el grupo, no solo a esta persona. Las evaluaciones se conservarán.'))return;
     revoke.disabled=true;
     try{await request('admin-revoke','POST',{id:user.inviteId});await Promise.all([refreshUsers(),refreshInvitations()]);}
     catch(e){text('users-status',e.message);revoke.disabled=false;}
    };actions.append(revoke);
   }
   row.append(info,actions);root.append(row);
  }
  text('users-status',data.total+' sesiones de evaluadores encontradas · Actualizado: '+UI.date(data.asOf));
  text('users-page','Página '+data.page+' de '+Math.max(1,Math.ceil(data.total/data.pageSize)));
  $('users-prev').disabled=data.page<=1;$('users-next').disabled=!data.hasMore;
 }catch(e){if(serial!==state.usersEpoch)return;$('evaluators-list').replaceChildren();text('users-status','No se pudieron consultar los usuarios: '+e.message);}
}
async function openUser(user){state.selected={id:user.id,kind:user.kind};state.eventsPage=1;state.detail=null;showPanel('reviews');await refreshReviews();$('reviews-title').focus();}
async function refreshReviews(){
 if(!state.selected){text('reviews-status','Primero selecciona una persona en Usuarios.');return;}
 const serial=++state.detailEpoch;
 text('reviews-status','Consultando evaluación…');$('events-prev').disabled=$('events-next').disabled=true;
 try{
  const data=await request('admin-user?'+new URLSearchParams({...state.selected,page:String(state.eventsPage)}));
  if(serial!==state.detailEpoch)return;state.detail=data;
  const select=$('reviews-version'),current=select.value;select.replaceChildren();
  for(const v of data.user.versions){const option=node('option','',Catalog.versionNames[v]);option.value=v;select.append(option);}
  select.value=data.user.versions.includes(current)?current:data.user.versions[0];
  text('review-person',data.user.initials+' · '+data.user.label+' · '+data.user.id+' · '+accessText(data.user.status)+' · Ingreso: '+UI.date(data.user.createdAt));
  renderReviews();
  const root=$('review-events');root.replaceChildren();
  for(const event of data.events){
   const entry=node('article','summary-row');entry.append(node('strong','',event.itemId+' · '+event.version.toUpperCase()+' · '+(UI.resultNames[event.result]||event.result)),node('p','','Nota: '+(event.rating??'sin nota')+(event.comment?' · '+event.comment:'')),node('small','',UI.date(event.recordedAt)));root.append(entry);
  }
  if(!data.events.length)root.append(node('p','admin-empty','No hay movimientos en esta página.'));
  text('events-page','Historial · página '+data.page);$('events-prev').disabled=data.page<=1;$('events-next').disabled=!data.hasMore;
 }catch(e){if(serial!==state.detailEpoch)return;state.detail=null;$('reviews-list').replaceChildren();$('review-events').replaceChildren();$('archived-list').replaceChildren();text('reviews-status','No se pudo consultar: '+e.message);}
}
function answerNode(item,answer){
 const entry=node('article','summary-row');entry.append(node('strong','',item.id+' · '+item.title),node('span','admin-result admin-result-'+answer.result,UI.resultNames[answer.result]||answer.result));
 entry.append(node('p','', 'Nota: '+(answer.rating??'sin nota')),node('p','review-comment',answer.comment||'Sin comentario'),node('small','','Último guardado: '+UI.date(answer.updatedAt)));return entry;
}
function renderReviews(){
 if(!state.detail)return;
 const data=state.detail,version=$('reviews-version').value,root=$('reviews-list');root.replaceChildren();
 const rows=UI.currentRows(data.reviews,Catalog,version,data.user.initials,$('reviews-result').value,$('reviews-search').value);
 for(const x of rows)root.append(answerNode(x.item,x.answer));
 if(!rows.length)root.append(node('p','admin-empty','No hay puntos para estos filtros.'));
 text('reviews-status',rows.length+(rows.length===1?' punto mostrado. ':' puntos mostrados. ')+UI.progressText(data.user.progress)+'. Revisado incluye incidencias, bloqueos y no aplica; no equivale a aprobado.');
 const archived=$('archived-list');archived.replaceChildren();
 const old=data.reviews.filter(r=>{const item=Catalog.get(r.itemId);return !item||item.retired;});
 for(const answer of old)archived.append(answerNode(Catalog.get(answer.itemId)||{id:answer.itemId,title:'Ítem histórico'},answer));
 if(!old.length)archived.append(node('p','hint','No hay respuestas de ítems retirados.'));
}
function renderReleases(){
 const root=$('release-list');root.replaceChildren();
 for(const r of Releases.releases){
  const box=node('article','summary-row');box.append(node('strong','',r.title),node('p','',r.description),node('p','','Pruebas: '+UI.date(r.testAt)+' · Público: '+(r.publicAt?UI.date(r.publicAt):'Sin publicar')),node('p','hint',r.verification),node('p','review-ref','SHA: '+r.reference+(r.qaReference?' · QA: '+r.qaReference:'')));
  const source=node('a','','Ver evidencia en el control');source.href=r.source;source.target='_blank';source.rel='noopener noreferrer';box.append(source);root.append(box);
 }
 const pending=$('pending-list');pending.replaceChildren();
 for(const x of Releases.pending){const box=node('article','summary-row');box.append(node('strong','',x.priority+' · '+x.title),node('p','',x.next),node('p','hint','Dónde: '+x.where+' · Ítems: '+x.items.join(', ')));pending.append(box);}
}
async function refreshChanges(){
 const root=$('admin-change-list');root.replaceChildren();
 try{
  const data=await request('admin-changes');
  const advances=$('release-change-list');advances.replaceChildren();
  if(!data.changes.length){root.append(node('p','hint','No hay cambios registrados por el nuevo sistema de enlaces.'));advances.append(node('p','hint','Sin registros adicionales de OSS. Las entregas comprobadas se muestran arriba.'));return;}
  for(const change of data.changes){
   const advance=node('article','summary-row');advance.append(node('strong','',change.itemId+' · '+change.version.toUpperCase()),node('p','',change.description),node('p','hint','Pruebas: '+(change.testAt?UI.date(change.testAt):'Pendiente')+' · Público: '+(change.publicAt?UI.date(change.publicAt):'Sin publicar')),node('small','','Registro de OSS: '+UI.date(change.recordedAt)));advances.append(advance);
   const entry=node('div','summary-row');
   entry.append(node('strong','',change.itemId+' · '+change.version.toUpperCase()+' · '+change.description));
   entry.append(node('small','', 'Pruebas: '+(change.testAt||'Pendiente')+
    ' · Público: '+(change.publicAt||'Sin publicar')));
   if(change.testAt&&!change.publicAt){
    const publish=node('button','','Registrar fecha pública');
    publish.type='button';
    publish.onclick=async()=>{
     const value=prompt('Indica la fecha REAL en que se publicó (AAAA-MM-DD):');
     if(value===null)return;
     if(!/^\d{4}-\d{2}-\d{2}$/.test(value)||value<change.testAt||value>new Date().toISOString().slice(0,10)){
      alert('La fecha pública debe ser válida y no anterior a pruebas.');return;
     }
     if(!confirm('¿Registrar publicación efectiva de '+change.itemId+' el '+value+'?'))return;
     publish.disabled=true;
     try{await request('admin-publish','POST',{id:change.id,publicAt:value});await refreshChanges();}
     catch(e){alert('No se guardó fecha pública: '+e.message);publish.disabled=false;}
    };
    entry.append(publish);
   }
   root.append(entry);
  }
 }catch(e){root.append(node('p','hint','No se puede leer el historial: '+e.message));$('release-change-list').replaceChildren(node('p','hint','No se pudo consultar el historial adicional: '+e.message));}
}
function updateChangeItems(){
 const version=$('change-version').value,select=$('change-item');select.replaceChildren();
 for(const item of Catalog.forVersion(version)){
  const option=node('option','',item.id+' · '+item.title);option.value=item.id;select.append(option);
 }
}
async function saveChange(){
 const body={version:$('change-version').value,itemId:$('change-item').value,
  description:$('change-description').value.trim(),reference:$('change-ref').value.trim(),
  testUrl:$('change-url').value.trim(),testAt:$('change-test').value||null,
  publicAt:$('change-public').value||null};
 if(body.description.length<8){text('change-admin-status','Describe el cambio antes de registrar.');return;}
 if(body.testAt&&(!body.reference||!body.testUrl)){text('change-admin-status','Indica URL de prueba y referencia técnica para confirmar incorporación.');return;}
 if(body.publicAt&&!body.testAt){text('change-admin-status','No puede haber fecha pública sin una incorporación previa a pruebas.');return;}
 if(!confirm('¿Confirmas que los datos y fechas de implementación son correctos?'))return;
 const button=$('save-change');button.disabled=true;
 try{
  await request('admin-change','POST',body);
  text('change-admin-status','Cambio registrado en '+body.itemId+'.');
  await refreshChanges();
  $('change-description').value='';$('change-ref').value='';$('change-url').value='';
  $('change-test').value='';$('change-public').value='';
 }catch(e){text('change-admin-status',e.message);}finally{button.disabled=false;}
}
$('login').addEventListener('click',login);
$('logout').addEventListener('click',()=>state.sdk?.signOut(state.auth));
$('create-invite').addEventListener('click',createInvite);
$('refresh-invites').addEventListener('click',refreshInvitations);
$('refresh-reviews').addEventListener('click',refreshReviews);
$('refresh-users').addEventListener('click',refreshUsers);
$('users-filter').addEventListener('submit',event=>{event.preventDefault();state.userFilter={search:$('users-search').value.trim(),version:$('users-version').value,status:$('users-access').value};state.usersPage=1;refreshUsers();});
$('users-prev').addEventListener('click',()=>{if(state.usersPage>1){state.usersPage--;refreshUsers();}});
$('users-next').addEventListener('click',()=>{state.usersPage++;refreshUsers();});
$('events-prev').addEventListener('click',()=>{if(state.eventsPage>1){state.eventsPage--;refreshReviews();}});
$('events-next').addEventListener('click',()=>{state.eventsPage++;refreshReviews();});
for(const id of ['reviews-version','reviews-result'])$(id).addEventListener('change',renderReviews);
$('reviews-search').addEventListener('input',renderReviews);
for(const button of document.querySelectorAll('[data-panel]'))button.addEventListener('click',()=>showPanel(button.dataset.panel));
$('change-version').addEventListener('change',updateChangeItems);
$('save-change').addEventListener('click',saveChange);
$('copy-link').addEventListener('click',async()=>{
 try{await navigator.clipboard.writeText($('invite-url').value);text('invite-admin-status','Enlace copiado.');}
 catch{ $('invite-url').select();text('invite-admin-status','Selecciona y copia manualmente el enlace.');}
});
start();

