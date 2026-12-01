/* Administración por Google Firebase: Google inicia sesión sólo aquí, no en invitados. */
const $=id=>document.getElementById(id),Catalog=window.KernnelEvalCatalog;
const state={sdk:null,auth:null,user:null};
function node(tag,cls,txt){const el=document.createElement(tag);if(cls)el.className=cls;if(txt!==undefined)el.textContent=txt;return el;}
function text(id,value){$(id).textContent=value;}
async function request(action,method='GET',body){
 if(!state.user)throw Error('Inicia sesión como administrador');
 const token=await state.user.getIdToken(true);
 const response=await fetch('/api/evaluacion/'+action,{
  method,credentials:'omit',cache:'no-store',referrerPolicy:'no-referrer',
  headers:{Authorization:'Bearer '+token,'Content-Type':'application/json'},
  ...(body?{body:JSON.stringify(body)}:{})
 });
 const data=await response.json().catch(()=>({error:'No se pudo contactar al servidor'}));
 if(!response.ok)throw Error(data.error||'Operación rechazada');
 return data;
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
   state.user=user;
   $('logout').hidden=!user;
   if(!user){$('admin-login').hidden=false;$('admin-panel').hidden=true;text('login-status','Ingresa como administrador.');return;}
   try{
    const r=await request('admin-invites');
    $('admin-login').hidden=true;$('admin-panel').hidden=false;
    renderInvitations(r.invitations);updateChangeItems();await Promise.all([refreshReviews(),refreshChanges()]);
   }catch(e){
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
async function refreshReviews(){
 const root=$('reviews-list');root.replaceChildren();
 try{
  const data=await request('admin-overview');
  if(!data.reviews.length){root.append(node('p','hint','No se han recibido evaluaciones.'));return;}
  const grouped=new Map();
  for(const row of data.reviews){
   const key=row.sessionId||('legacy:'+row.inviteId);
   if(!grouped.has(key))grouped.set(key,[]);
   grouped.get(key).push(row);
  }
  let evaluatorNumber=0;
  for(const rows of grouped.values()){
   const wrap=node('details','summary-row');
   wrap.append(node('summary','',rows[0].initials+' · '+rows[0].label+' · Evaluación '+(++evaluatorNumber)+' · '+rows.length+' respuestas'));
   const panel=node('div','');
   for(const x of rows){
    panel.append(node('p','',
     x.version.toUpperCase()+' · '+x.itemId+' · '+x.result+' · Nota: '+(x.rating??'sin nota')+
     (x.comment?' · '+x.comment:'')+' · '+new Date(x.updatedAt).toLocaleString('es-CL')));
   }
   wrap.append(panel);root.append(wrap);
  }
  const audit=node('details','summary-row');
  audit.append(node('summary','','Auditoría de cambios de respuestas · últimos '+data.events.length+' movimientos'));
  for(const event of data.events){
   audit.append(node('p','',event.label+' · '+event.initials+' · '+event.itemId+
    ' · '+event.result+' · '+(event.rating??'sin nota')+
    ' · '+new Date(event.recordedAt).toLocaleString('es-CL')));
  }
  root.append(audit);
 }catch(e){root.append(node('p','hint','No se pudo leer resultados: '+e.message));}
}
async function refreshChanges(){
 const root=$('admin-change-list');root.replaceChildren();
 try{
  const data=await request('admin-changes');
  if(!data.changes.length){root.append(node('p','hint','No hay cambios registrados por el nuevo sistema de enlaces.'));return;}
  for(const change of data.changes){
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
 }catch(e){root.append(node('p','hint','No se puede leer el historial: '+e.message));}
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
$('change-version').addEventListener('change',updateChangeItems);
$('save-change').addEventListener('click',saveChange);
$('copy-link').addEventListener('click',async()=>{
 try{await navigator.clipboard.writeText($('invite-url').value);text('invite-admin-status','Enlace copiado.');}
 catch{ $('invite-url').select();text('invite-admin-status','Selecciona y copia manualmente el enlace.');}
});
start();

