'use strict';
const test=require('node:test'),assert=require('node:assert/strict');
const {DatabaseSync}=require('node:sqlite');
const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm');
const root=path.resolve(__dirname,'..'),read=p=>fs.readFileSync(path.join(root,p),'utf8');
const Catalog=require('../evaluacion/pendientes.js');
const uuid=()=>crypto.randomUUID();
const load=async()=>({api:await import('../functions/api/evaluacion/[action].js'),qa:await import('../functions/_lib/qa.mjs')});
async function fixture(t){
 const {api,qa}=await load(),sql=new DatabaseSync(':memory:');t.after(()=>sql.close());
 for(const file of ['0001_invitaciones.sql','0002_sesiones_compartidas.sql'])sql.exec(read('evaluacion/d1/'+file));
 const db={prepare(query){const stmt=sql.prepare(query);return {bind(...args){return {async first(){return stmt.get(...args)||null},async all(){return {results:stmt.all(...args)}},async run(){return {meta:{changes:Number(stmt.run(...args).changes)}}}}},async all(){return {results:stmt.all()}}}},
  async batch(commands){sql.exec('BEGIN');try{const out=[];for(const c of commands)out.push(await c.run());sql.exec('COMMIT');return out}catch(e){sql.exec('ROLLBACK');throw e}}};
 const id=uuid(),token=qa.randomToken(),expires=new Date(Date.now()+86400000).toISOString();
 sql.prepare('INSERT INTO qa_invites(id,token_hash,label,versions,created_at,expires_at,active) VALUES(?,?,?,?,?,?,1)').run(id,await qa.hashToken(token),'Grupo de prueba','["full"]',new Date().toISOString(),expires);
 const call=(action,method='GET',body,bearerToken=token)=>api.onRequest({request:new Request('https://qa.test/api/evaluacion/'+action,{method,headers:{Authorization:'Bearer '+bearerToken,'Content-Type':'application/json'},...(body===undefined?{}:{body:JSON.stringify(body)})}),params:{action},env:{QA_DB:db}});
 const start=async(initials='OD',link=token,extra={})=>{const response=await call('shared-start','POST',{initials,...extra},link);assert.equal(response.status,200,await response.clone().text());return response.json()};
 const review=(session,extra={})=>call('shared-review','PUT',{initials:session.initials,version:'full',itemId:'F-E03',result:'passed',rating:5,comment:'Prueba',...extra},session.sessionToken);
 return {api,qa,sql,db,id,token,call,start,review};
}
test('enlace compartido: dos evaluadores con iguales iniciales conservan respuestas independientes',async t=>{
 const f=await fixture(t),a=await f.start(),b=await f.start();assert.notEqual(a.sessionId,b.sessionId);assert.notEqual(a.sessionToken,b.sessionToken);
 assert.equal((await f.review(a)).status,200);assert.equal((await f.review(b,{rating:2,comment:'Se retrasa'})).status,200);
 const ar=await (await f.call('shared-session','GET',undefined,a.sessionToken)).json();const br=await (await f.call('shared-session','GET',undefined,b.sessionToken)).json();
 assert.equal(ar.reviews[0].rating,5);assert.equal(br.reviews[0].rating,2);assert.equal(ar.reviews.length,1);assert.equal(br.reviews.length,1);
 assert.equal(f.sql.prepare('SELECT initials FROM qa_invites').get().initials,null);
 assert.equal(f.sql.prepare('SELECT count(*) AS n FROM qa_session_review_events').get().n,2);
 for(const row of f.sql.prepare('SELECT token_hash FROM qa_evaluator_sessions').all()){assert.equal(row.token_hash.length,64);assert.notEqual(row.token_hash,a.sessionToken)}
});
test('recuperar evaluación exige su credencial, enlace e iniciales correspondientes',async t=>{
 const f=await fixture(t),a=await f.start('OS');await f.review(a);
 const resumed=await f.start('OS',f.token,{sessionToken:a.sessionToken});assert.equal(resumed.sessionId,a.sessionId);assert.equal(resumed.reviews.length,1);
 assert.equal(f.sql.prepare('SELECT count(*) AS n FROM qa_evaluator_sessions').get().n,1);
 assert.equal((await f.call('shared-start','POST',{initials:'AB',sessionToken:a.sessionToken})).status,403);
 assert.equal((await f.call('shared-start','POST',{initials:'OS',sessionToken:'x'})).status,401);
 const otherToken=f.qa.randomToken();f.sql.prepare('INSERT INTO qa_invites VALUES(?,?,?,?,?,?,?,?,?)').run(uuid(),await f.qa.hashToken(otherToken),'Otro',null,'["full"]',new Date().toISOString(),'2099-01-01T00:00:00Z',1,null);
 assert.equal((await f.call('shared-start','POST',{initials:'OS',sessionToken:a.sessionToken},otherToken)).status,403);
});
test('credencial del grupo, identificadores e iniciales no permiten leer la evaluación de otra persona',async t=>{
 const f=await fixture(t),a=await f.start(),b=await f.start();
 assert.equal((await f.call('shared-session','GET')).status,403);
 assert.equal((await f.call('shared-session','GET',undefined,'bad')).status,401);
 assert.equal((await f.call('shared-session','GET',undefined,b.sessionId)).status,401);
 assert.equal((await f.review(a,{sessionId:b.sessionId,inviteId:f.id})).status,200);
 assert.equal(f.sql.prepare('SELECT session_id FROM qa_session_reviews').get().session_id,a.sessionId);
 assert.equal((await f.review(a,{initials:'AB'})).status,403);
});
test('revocación y vencimiento bloquean nuevas entradas, lecturas y escrituras',async t=>{
 const f=await fixture(t),a=await f.start();f.sql.prepare('UPDATE qa_invites SET active=0 WHERE id=?').run(f.id);
 for(const response of [await f.call('shared-start','POST',{initials:'OD'}),await f.call('shared-session','GET',undefined,a.sessionToken),await f.review(a)])assert.equal(response.status,403);
 f.sql.prepare('UPDATE qa_invites SET active=1,expires_at=? WHERE id=?').run('2000-01-01T00:00:00Z',f.id);
 assert.equal((await f.review(a)).status,403);assert.equal((await f.call('shared-start','POST',{initials:'OD'})).status,403);
});
test('revocación entre validación y guardado no inserta respuesta ni auditoría',async t=>{
 const f=await fixture(t),a=await f.start(),batch=f.db.batch;
 f.db.batch=async commands=>{f.sql.prepare('UPDATE qa_invites SET active=0 WHERE id=?').run(f.id);return batch(commands)};
 assert.equal((await f.review(a)).status,403);assert.equal(f.sql.prepare('SELECT count(*) AS n FROM qa_session_reviews').get().n,0);assert.equal(f.sql.prepare('SELECT count(*) AS n FROM qa_session_review_events').get().n,0);
});
test('actualizar respuesta conserva historial y no modifica las de otros evaluadores',async t=>{
 const f=await fixture(t),a=await f.start(),b=await f.start();await f.review(a);await f.review(b,{rating:3});await f.review(a,{rating:4,comment:'Actualizado'});
 assert.equal(f.sql.prepare('SELECT count(*) AS n FROM qa_session_reviews').get().n,2);assert.equal(f.sql.prepare('SELECT count(*) AS n FROM qa_session_review_events').get().n,3);
 assert.equal(f.sql.prepare('SELECT rating FROM qa_session_reviews WHERE session_id=?').get(a.sessionId).rating,4);assert.equal(f.sql.prepare('SELECT rating FROM qa_session_reviews WHERE session_id=?').get(b.sessionId).rating,3);
});
test('API valida iniciales, versiones, catálogo, nota y comentario antes de escribir',async t=>{
 const f=await fixture(t),a=await f.start();
 for(const initials of ['', 'A','012','ABCDEFG'])assert.equal((await f.call('shared-start','POST',{initials})).status,400);
 for(const invalid of [{version:'initial',itemId:'I-C01'},{itemId:'X-invalid'},{rating:0},{rating:6},{rating:'5'},{comment:'x'.repeat(1001)},{result:'anything'}])assert.equal((await f.review(a,invalid)).status,400);
 assert.equal(f.sql.prepare('SELECT count(*) AS n FROM qa_session_reviews').get().n,0);
});
test('SQLite verifica integridad y migración aditiva repetible sobre las siete tablas',async t=>{
 const f=await fixture(t),before=f.sql.prepare('SELECT count(*) AS n FROM qa_invites').get().n;
 f.sql.exec(read('evaluacion/d1/0002_sesiones_compartidas.sql'));
 assert.equal(f.sql.prepare("SELECT count(*) AS n FROM sqlite_master WHERE type='table' AND name LIKE 'qa_%'").get().n,7);assert.equal(f.sql.prepare('SELECT count(*) AS n FROM qa_invites').get().n,before);
 assert.deepEqual(f.sql.prepare('PRAGMA foreign_key_check').all(),[]);
 assert.throws(()=>f.sql.prepare('INSERT INTO qa_evaluator_sessions VALUES(?,?,?,?,?)').run(uuid(),'missing','hash','OD','2026-12-01'),/FOREIGN KEY/);
});
let adminKeys;
async function adminToken(overrides={}){
 if(!adminKeys)adminKeys=await crypto.subtle.generateKey({name:'RSASSA-PKCS1-v1_5',modulusLength:2048,publicExponent:new Uint8Array([1,0,1]),hash:'SHA-256'},true,['sign','verify']);
 const encode=obj=>Buffer.from(JSON.stringify(obj)).toString('base64url'),now=Math.floor(Date.now()/1000);
 const header=encode({alg:'RS256',kid:'qa-test-key'}),payload=encode({sub:'qa-admin',aud:'kernnel-studio',iss:'https://securetoken.google.com/kernnel-studio',iat:now,exp:now+3600,email:'ols.bds@gmail.com',email_verified:true,firebase:{sign_in_provider:'google.com'},...overrides});
 const signature=await crypto.subtle.sign('RSASSA-PKCS1-v1_5',adminKeys.privateKey,new TextEncoder().encode(header+'.'+payload));return header+'.'+payload+'.'+Buffer.from(signature).toString('base64url');
}
test('administración autenticada compara personas con iguales iniciales y revoca el grupo',async t=>{
 const f=await fixture(t),a=await f.start(),b=await f.start();await f.review(a);await f.review(b,{rating:3});
 const token=await adminToken(),jwk=await crypto.subtle.exportKey('jwk',adminKeys.publicKey),realFetch=global.fetch;
 global.fetch=async url=>{assert.match(String(url),/www.googleapis.com\/service_accounts/);return Response.json({keys:[{...jwk,kid:'qa-test-key'}]})};t.after(()=>{global.fetch=realFetch});
 assert.equal((await f.call('admin-overview')).status,401);
 const overview=await (await f.call('admin-overview','GET',undefined,token)).json();assert.equal(overview.reviews.length,2);assert.equal(new Set(overview.reviews.map(r=>r.sessionId)).size,2);
 const invites=await (await f.call('admin-invites','GET',undefined,token)).json();assert.equal(invites.invitations[0].participants,2);assert.equal(invites.invitations[0].token_hash,undefined);
 const forbidden=await adminToken({email:'other@example.test'});assert.equal((await f.call('admin-overview','GET',undefined,forbidden)).status,403);
 assert.equal((await f.call('admin-revoke','POST',{id:f.id},token)).status,200);assert.equal((await f.review(a)).status,403);
});
test('health confirma esquema compartido sin datos ni credenciales y falla sin D1',async t=>{
 const f=await fixture(t),response=await f.call('health');assert.equal(response.status,200);assert.deepEqual(await response.json(),{ok:true,model:'shared-link-v1'});assert.match(response.headers.get('cache-control'),/no-store/);
 const without=await f.api.onRequest({request:new Request('https://qa.test/api/evaluacion/health'),params:{action:'health'},env:{}});assert.equal(without.status,503);
});
class El{
 constructor(tag='div'){this.tagName=tag;this.children=[];this.listeners={};this.dataset={};this._text='';this.value='';this.hidden=false;this.disabled=false}
 append(...es){this.children.push(...es)}replaceChildren(...es){this.children=es;this._text=''}
 set textContent(s){this._text=String(s);this.children=[]}get textContent(){return this._text+this.children.map(e=>e.textContent).join('')}
 setAttribute(k,v){this[k]=String(v)}addEventListener(k,fn){(this.listeners[k]??=[]).push(fn)}focus(){}
 async click(){if(this.disabled)return;for(const fn of this.listeners.click||[])await fn({target:this});await this.onclick?.()}
 async emit(type){for(const fn of this.listeners[type]||[])await fn({target:this})}
 querySelectorAll(selector){return this.children.flatMap(e=>[...(selector==='.'+e.className?[e]:[]),...e.querySelectorAll(selector)])}
}
function guest(f,{storage=new Map(),hash='#invite='+f.token,fetcher,timers,failDraftStorage=false}={}){
 const ids=[...read('evaluacion/invitado.html').matchAll(/id="([^"]+)"/g)].map(m=>m[1]),nodes=Object.fromEntries(ids.map(id=>[id,new El()]));nodes['guest-portal'].hidden=true;
 const location={hash,pathname:'/evaluacion/invitado',search:''};
 const network=(url,options)=>f.api.onRequest({request:new Request('https://qa.test'+url,options),params:{action:url.split('/').at(-1)},env:{QA_DB:f.db}});
 const context={window:{KernnelEvalCatalog:Catalog,KernnelEvalReviewUI:require('../evaluacion/review-ui.js')},document:{getElementById:id=>nodes[id],createElement:tag=>new El(tag)},location,history:{replaceState(){location.hash=''}},URLSearchParams,AbortController,setTimeout:timers?.setTimeout||setTimeout,clearTimeout:timers?.clearTimeout||clearTimeout,confirm:()=>true,
  sessionStorage:{getItem:k=>storage.get(k)||null,setItem:(k,v)=>{if(failDraftStorage&&k==='metriqa-qa-drafts-v1')throw Error('Quota');storage.set(k,v)},removeItem:k=>storage.delete(k)},
  fetch:(url,options)=>fetcher?fetcher(url,options,()=>network(url,options)):network(url,options)};
 vm.runInNewContext(read('evaluacion/invitado.js'),context,{filename:'invitado.js'});return {nodes,storage};
}
test('interfaz: dos personas usan mismo enlace, guardan distinto y cada recarga recupera lo propio',async t=>{
 const f=await fixture(t),a=guest(f),b=guest(f);
 for(const x of [a,b]){x.nodes.initials.value='OD';await x.nodes.enter.click();assert.equal(x.nodes['guest-portal'].hidden,false)}
 const save=async(x,rating)=>{const article=x.nodes['guest-tasks'].querySelectorAll('.task')[0],fields=article.children[2];fields.children[0].children[0].value='passed';fields.children[1].children[0].value=String(rating);await article.children[3].click()};
 await save(a,5);await save(b,2);
 const restored=guest(f,{storage:a.storage,hash:''});assert.equal(restored.nodes.initials.value,'OD');await restored.nodes.enter.click();
 const first=restored.nodes['guest-tasks'].querySelectorAll('.task')[0];assert.equal(first.children[2].children[1].children[0].value,'5');
 const bRestored=guest(f,{storage:b.storage,hash:''});await bRestored.nodes.enter.click();assert.equal(bRestored.nodes['guest-tasks'].querySelectorAll('.task')[0].children[2].children[1].children[0].value,'2');
 assert.equal(f.sql.prepare('SELECT count(*) AS n FROM qa_evaluator_sessions').get().n,2);
});
test('interfaz: Nuevo evaluador conserva respuestas guardadas y crea identidad diferente',async t=>{
 const f=await fixture(t),h=guest(f);h.nodes.initials.value='OD';await h.nodes.enter.click();
 const first=JSON.parse(h.storage.get('metriqa-qa-evaluator-v1')).token;
 await h.nodes['new-evaluator'].click();assert.equal(h.nodes['guest-portal'].hidden,true);assert.equal(h.nodes.initials.value,'');
 h.nodes.initials.value='OD';await h.nodes.enter.click();assert.notEqual(JSON.parse(h.storage.get('metriqa-qa-evaluator-v1')).token,first);
 assert.equal(f.sql.prepare('SELECT count(*) AS n FROM qa_evaluator_sessions').get().n,2);
});

test('cada tarjeta Full e Inicial muestra una guía visible sin perder controles de evaluación',async t=>{
 const f=await fixture(t);f.sql.prepare('UPDATE qa_invites SET versions=? WHERE id=?').run('["full","initial"]',f.id);
 const h=guest(f);h.nodes.initials.value='oss';await h.nodes.enter.click();
 for(const [version,total] of [['full',96],['initial',47]]){
  await h.nodes['guest-versions'].children.find(e=>e.dataset.version===version).click();
  const cards=h.nodes['guest-tasks'].querySelectorAll('.task');assert.equal(cards.length,total);
  for(const card of cards){
   const guide=card.querySelectorAll('.review-guide');assert.equal(guide.length,1);assert.equal(guide[0].hidden,false);
   for(const label of ['Dónde encontrarlo','Antes de empezar','Cómo revisarlo','Resultado esperado'])assert.ok(guide[0].textContent.includes(label));
   assert.ok(guide[0].querySelectorAll('.review-steps')[0].children.length>=2);
   assert.ok(card.querySelectorAll('.guest-fields').length===1);
  }
 }
});
test('la búsqueda encuentra instrucciones y ubicación aunque no estén en el título del ítem',async t=>{
 const f=await fixture(t),h=guest(f);h.nodes.initials.value='OD';await h.nodes.enter.click();
 h.nodes['guest-search'].value='restablece la red';
 for(const fn of h.nodes['guest-search'].listeners.input)fn({target:h.nodes['guest-search']});
 const visible=h.nodes['guest-tasks'].querySelectorAll('.task').filter(e=>!e.hidden);
 assert.ok(visible.some(e=>e.textContent.includes('F-D05')));
 assert.ok(visible.length<96);
});

test('la selección de revisiones administrativas coincide en cliente y servidor para ambas versiones',async()=>{
 const {ADMIN_TASK_IDS,canReviewItem}=await import('../functions/_lib/qa-items.mjs');
 assert.deepEqual([...ADMIN_TASK_IDS].sort(),Catalog.items.filter(x=>x.review.kind==='technical').map(x=>x.id).sort());
 for(const version of Catalog.versions){
  for(const initials of ['OSS','oss','oSs',' O.S.S. ','OD','OS','OSSA','',undefined]){
   const visible=new Set(Catalog.forEvaluator(version,initials).map(x=>x.id));
   const expectedAll=['OSS','oss','oSs',' O.S.S. '].includes(initials);
   for(const item of Catalog.forVersion(version)){
    assert.equal(visible.has(item.id),expectedAll||item.review.kind!=='technical');
    assert.equal(canReviewItem(version,item.id,initials),visible.has(item.id));
   }
  }
 }
 assert.equal(canReviewItem('initial','F-M01','OSS'),false);
 assert.equal(canReviewItem('full','missing','OSS'),false);
});
test('otras iniciales ocultan revisiones administrativas en listas, búsqueda, progreso y recarga',async t=>{
 const f=await fixture(t);f.sql.prepare('UPDATE qa_invites SET versions=? WHERE id=?').run('["full","initial"]',f.id);
 const h=guest(f);h.nodes.initials.value='OD';await h.nodes.enter.click();
 for(const [version,total] of [['full',75],['initial',32]]){
  await h.nodes['guest-versions'].children.find(e=>e.dataset.version===version).click();
  const cards=h.nodes['guest-tasks'].querySelectorAll('.task');assert.equal(cards.length,total);
  assert.match(h.nodes['guest-progress'].textContent,new RegExp('0 de '+total+' puntos'));
  for(const card of cards){const id=card.children[0].textContent.split(' · ')[0];assert.notEqual(Catalog.get(id).review.kind,'technical');}
  h.nodes['guest-search'].value='Q-06';
  for(const fn of h.nodes['guest-search'].listeners.input)fn();
  assert.equal(cards.filter(x=>!x.hidden).length,0);
  h.nodes['guest-search'].value='';
 }
 const restored=guest(f,{storage:h.storage,hash:''});await restored.nodes.enter.click();
 assert.equal(restored.nodes['guest-tasks'].querySelectorAll('.task').length,32);
 assert.equal(restored.nodes['guest-review-title'].textContent,'Metriqa Inicial / Free');
});
test('Nuevo evaluador cambia OSS por otras iniciales sin heredar tarjetas ni borrar respuestas',async t=>{
 const f=await fixture(t),h=guest(f);h.nodes.initials.value='oss';await h.nodes.enter.click();
 assert.equal(h.nodes['guest-tasks'].querySelectorAll('.task').length,96);
 assert.match(h.nodes['guest-progress'].textContent,/0 de 96 puntos/);
 const first=h.nodes['guest-tasks'].querySelectorAll('.task')[0];assert.match(first.textContent,/F-M01/);
 first.children[2].children[0].children[0].value='passed';await first.children[3].click();
 assert.match(h.nodes['guest-progress'].textContent,/1 de 96 puntos/);
 const savedStorage=new Map(h.storage);
 await h.nodes['new-evaluator'].click();h.nodes.initials.value='OD';await h.nodes.enter.click();
 assert.equal(h.nodes['guest-tasks'].querySelectorAll('.task').length,75);
 assert.match(h.nodes['guest-progress'].textContent,/0 de 75 puntos/);
 const restored=guest(f,{storage:savedStorage,hash:''});await restored.nodes.enter.click();
 assert.equal(restored.nodes['guest-tasks'].querySelectorAll('.task')[0].children[2].children[0].children[0].value,'passed');
 assert.equal(f.sql.prepare('SELECT count(*) AS n FROM qa_session_reviews').get().n,1);
});
test('API permite validaciones técnicas solo a la sesión OSS sin darle acceso a administración',async t=>{
 const f=await fixture(t);f.sql.prepare('UPDATE qa_invites SET versions=? WHERE id=?').run('["full","initial"]',f.id);
 const ordinary=await f.start('OD'),oss=await f.start('oss');assert.equal(oss.initials,'OSS');
 for(const item of Catalog.items.filter(x=>x.review.kind==='technical')){
  for(const version of item.version==='both'?Catalog.versions:[item.version]){
   const answer={itemId:item.id,version};
   assert.equal((await f.review(ordinary,answer)).status,403);
   assert.equal((await f.review(ordinary,{...answer,initials:'OSS'})).status,403);
   assert.equal((await f.review(oss,answer)).status,200);
  }
 }
 assert.equal(f.sql.prepare('SELECT count(*) AS n FROM qa_session_reviews WHERE session_id=?').get(ordinary.sessionId).n,0);
 for(const action of ['admin-overview','admin-invites','admin-changes'])assert.equal((await f.call(action,'GET',undefined,oss.sessionToken)).status,401);
 assert.equal((await f.call('admin-revoke','POST',{id:f.id},oss.sessionToken)).status,401);
});
test('respuestas y cambios administrativos se ocultan sin eliminar el historial anterior',async t=>{
 const f=await fixture(t),ordinary=await f.start('OD'),oss=await f.start('OSS'),now=new Date().toISOString();
 for(const session of [ordinary,oss]){
  for(const itemId of ['F-M01','F-E03'])f.sql.prepare('INSERT INTO qa_session_reviews VALUES(?,?,?,?,?,?,?)').run(session.sessionId,'full',itemId,'passed',5,'Histórico',now);
 }
 for(const itemId of ['F-M01','F-E03'])f.sql.prepare('INSERT INTO qa_changes VALUES(?,?,?,?,?,?,?,?,?)').run(uuid(),itemId,'full','Cambio de prueba','commit','',null,null,now);
 for(const session of [ordinary,oss]){
  const expected=session.initials==='OSS'?['F-E03','F-M01']:['F-E03'];
  for(const data of [await (await f.call('shared-session','GET',undefined,session.sessionToken)).json(),await f.start(session.initials,f.token,{sessionToken:session.sessionToken})]){
   assert.deepEqual(data.reviews.map(x=>x.itemId).sort(),expected);assert.deepEqual(data.changes.map(x=>x.itemId).sort(),expected);
  }
 }
 assert.equal(f.sql.prepare('SELECT count(*) AS n FROM qa_session_reviews').get().n,4);
});
test('invitaciones anteriores también filtran y bloquean validaciones administrativas ajenas a OSS',async t=>{
 const f=await fixture(t),now=new Date().toISOString();
 f.sql.prepare('UPDATE qa_invites SET initials=? WHERE id=?').run('OD',f.id);
 for(const itemId of ['F-M01','F-E03'])f.sql.prepare('INSERT INTO qa_reviews VALUES(?,?,?,?,?,?,?)').run(f.id,'full',itemId,'passed',5,'Histórico',now);
 const payload={initials:'OD',version:'full',itemId:'F-M01',result:'passed',rating:5,comment:'Revisión'};
 const entry=await (await f.call('invite','POST',{initials:'OD'})).json();assert.deepEqual(entry.reviews.map(x=>x.itemId),['F-E03']);
 assert.equal((await f.call('review','PUT',payload)).status,403);
 assert.equal((await f.call('review','PUT',{...payload,initials:'OSS'})).status,403);
 f.sql.prepare('UPDATE qa_invites SET initials=? WHERE id=?').run('OSS',f.id);
 assert.equal((await f.call('review','PUT',{...payload,initials:'oss'})).status,200);
 assert.equal(f.sql.prepare('SELECT count(*) AS n FROM qa_reviews').get().n,2);
});

const firstCard=h=>h.nodes['guest-tasks'].querySelectorAll('.task')[0];
const switchVersion=async(h,version)=>h.nodes['guest-versions'].children.find(e=>e.dataset.version===version).click();
const editCard=async(card,comment,result='issue',rating='3')=>{
 const fields=card.children[2];fields.children[0].children[0].value=result;fields.children[1].children[0].value=rating;
 fields.children[2].children[0].value=comment;await fields.children[2].children[0].emit('input');
};
test('borradores sobreviven a Full/Inicial y recarga sin enviar respuestas hasta confirmar',async t=>{
 const f=await fixture(t);f.sql.prepare('UPDATE qa_invites SET versions=? WHERE id=?').run('["full","initial"]',f.id);
 const h=guest(f);h.nodes.initials.value='OD';await h.nodes.enter.click();
 await editCard(firstCard(h),'Borrador Full', 'issue','2');await switchVersion(h,'initial');await editCard(firstCard(h),'Borrador Inicial','blocked','');
 await switchVersion(h,'full');assert.equal(firstCard(h).children[2].children[2].children[0].value,'Borrador Full');
 const resumed=guest(f,{storage:h.storage,hash:''});await resumed.nodes.enter.click();
 assert.equal(firstCard(resumed).children[2].children[2].children[0].value,'Borrador Full');
 assert.equal(firstCard(resumed).children[2].children[1].children[0].value,'2');assert.match(firstCard(resumed).children[4].textContent,/Borrador/);
 assert.equal(f.sql.prepare('SELECT count(*) AS n FROM qa_session_reviews').get().n,0);
 await firstCard(resumed).children[3].click();assert.equal(f.sql.prepare('SELECT count(*) AS n FROM qa_session_reviews').get().n,1);
 assert.equal(JSON.parse(h.storage.get('metriqa-qa-drafts-v1')).drafts.length,1);
 await switchVersion(resumed,'initial');assert.equal(firstCard(resumed).children[2].children[2].children[0].value,'Borrador Inicial');
 assert.equal(f.sql.prepare('SELECT count(*) AS n FROM qa_evaluator_sessions').get().n,1);
});
test('confirmar un envío anterior conserva una edición nueva incluso al volver de otra versión',async t=>{
 const f=await fixture(t);f.sql.prepare('UPDATE qa_invites SET versions=? WHERE id=?').run('["full","initial"]',f.id);
 let defer=false,release;
 const h=guest(f,{fetcher:(url,options,next)=>defer&&url.endsWith('shared-review')?new Promise(resolve=>{release=()=>resolve(next())}):next()});
 h.nodes.initials.value='OD';await h.nodes.enter.click();await editCard(firstCard(h),'A');await firstCard(h).children[3].click();
 await editCard(firstCard(h),'B');defer=true;const saving=firstCard(h).children[3].click();
 await switchVersion(h,'initial');await switchVersion(h,'full');assert.equal(firstCard(h).children[3].disabled,true);
 await editCard(firstCard(h),'A');release();await saving;
 assert.equal(f.sql.prepare('SELECT comment FROM qa_session_reviews').get().comment,'B');
 assert.equal(firstCard(h).children[2].children[2].children[0].value,'A');assert.match(firstCard(h).children[4].textContent,/Borrador/);
 const resumed=guest(f,{storage:h.storage,hash:''});await resumed.nodes.enter.click();assert.equal(firstCard(resumed).children[2].children[2].children[0].value,'A');
 assert.equal(firstCard(h).children[3].disabled,false);
});
test('una petición que excede 20 segundos permite reintentar y conserva el borrador',async t=>{
 const f=await fixture(t),callbacks=new Map();let timerId=0,block=false;
 const timers={setTimeout(fn,ms){assert.equal(ms,20000);const id=++timerId;callbacks.set(id,fn);return id},clearTimeout(id){callbacks.delete(id)}};
 const h=guest(f,{timers,fetcher:(url,options,next)=>block&&url.endsWith('shared-review')?new Promise((resolve,reject)=>options.signal.addEventListener('abort',()=>reject(Error('Abortado')))):next()});
 h.nodes.initials.value='OD';await h.nodes.enter.click();assert.equal(callbacks.size,0);
 const card=firstCard(h);await editCard(card,'Recuperable después del corte');block=true;const saving=card.children[3].click();
 assert.equal(h.nodes['new-evaluator'].disabled,true);assert.equal(callbacks.size,1);
 [...callbacks.values()][0]();await saving;
 assert.equal(card.children[3].disabled,false);assert.equal(h.nodes['new-evaluator'].disabled,false);assert.equal(callbacks.size,0);
 assert.match(card.children[4].textContent,/No se pudo confirmar.*20 segundos/);assert.equal(card.children[4].role,'status');assert.equal(card.children[4]['aria-live'],'polite');
 assert.equal(card.children[2].children[2].children[0].value,'Recuperable después del corte');
 block=false;await card.children[3].click();assert.match(card.children[4].textContent,/✓ Guardado/);
 assert.equal(f.sql.prepare('SELECT count(*) AS n FROM qa_session_reviews').get().n,1);assert.deepEqual(JSON.parse(h.storage.get('metriqa-qa-drafts-v1')).drafts,[]);
});
test('Nuevo evaluador limpia borradores y búsqueda aunque se repitan las iniciales',async t=>{
 const f=await fixture(t),h=guest(f);h.nodes.initials.value='OD';await h.nodes.enter.click();await editCard(firstCard(h),'Solo de la primera persona');
 h.nodes['guest-search'].value='metrónomo';await h.nodes['guest-search'].emit('input');await h.nodes['new-evaluator'].click();
 assert.equal(h.nodes['guest-search'].value,'');assert.equal(h.nodes['guest-tasks'].children.length,0);
 h.nodes.initials.value='OD';await h.nodes.enter.click();assert.equal(firstCard(h).children[2].children[2].children[0].value,'');
 assert.deepEqual(JSON.parse(h.storage.get('metriqa-qa-drafts-v1')).drafts,[]);
});
test('un borrador de otra sesión o un ítem administrativo inyectado no aparece a OD',async t=>{
 const f=await fixture(t),h=guest(f);h.nodes.initials.value='OD';await h.nodes.enter.click();
 const sessionId=JSON.parse(h.storage.get('metriqa-qa-drafts-v1')).sessionId;
 const itemId=Catalog.forEvaluator('full','OD')[0].id;
 h.storage.set('metriqa-qa-drafts-v1',JSON.stringify({sessionId:'otra-persona',version:'full',drafts:[{version:'full',itemId,result:'issue',rating:3,comment:'Ajeno'}]}));
 const restored=guest(f,{storage:h.storage,hash:''});await restored.nodes.enter.click();assert.equal(firstCard(restored).children[2].children[2].children[0].value,'');
 h.storage.set('metriqa-qa-drafts-v1',JSON.stringify({sessionId,version:'full',drafts:[{version:'full',itemId:'F-M01',result:'issue',rating:3,comment:'Oculto'},{version:'full',itemId,result:'invalid',rating:3,comment:'Inválido'}]}));
 const another=guest(f,{storage:h.storage,hash:''});await another.nodes.enter.click();assert.equal(another.nodes['guest-tasks'].querySelectorAll('.task').length,75);assert.equal(firstCard(another).children[2].children[2].children[0].value,'');
});
test('si el navegador rechaza almacenar borradores se avisa y el cambio de versión los conserva en memoria',async t=>{
 const f=await fixture(t);f.sql.prepare('UPDATE qa_invites SET versions=? WHERE id=?').run('["full","initial"]',f.id);
 const h=guest(f,{failDraftStorage:true});h.nodes.initials.value='OD';await h.nodes.enter.click();await editCard(firstCard(h),'Borrador en memoria');
 assert.match(h.nodes['guest-status'].textContent,/no permite conservar los borradores al recargar/);
 await switchVersion(h,'initial');await switchVersion(h,'full');assert.equal(firstCard(h).children[2].children[2].children[0].value,'Borrador en memoria');
 assert.match(firstCard(h).children[4].textContent,/mientras esta página siga abierta/);
});
test('buscar abre coincidencias, anuncia vacíos y restaura los grupos al limpiar sin perder campos',async t=>{
 const f=await fixture(t),h=guest(f);h.nodes.initials.value='OD';await h.nodes.enter.click();await editCard(firstCard(h),'No debe perderse al buscar');
 const group=h.nodes['guest-tasks'].children.find(g=>g.textContent.includes('F-D04'));assert.equal(group.open,false);
 h.nodes['guest-search'].value='F-D04';await h.nodes['guest-search'].emit('input');assert.equal(group.open,true);assert.equal(group.hidden,false);assert.match(h.nodes['guest-search-status'].textContent,/1 punto encontrado/);
 h.nodes['guest-search'].value='zzzz-inexistente';await h.nodes['guest-search'].emit('input');assert.match(h.nodes['guest-search-status'].textContent,/No se encontraron/);
 h.nodes['guest-search'].value='';await h.nodes['guest-search'].emit('input');assert.equal(group.open,false);assert.equal(firstCard(h).children[2].children[2].children[0].value,'No debe perderse al buscar');
});
