'use strict';
const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),vm=require('node:vm');
const {DatabaseSync}=require('node:sqlite');
const C=require('../evaluacion/pendientes.js'),UI=require('../evaluacion/admin-core.js'),Core=require('../evaluacion/core.js');
const read=p=>fs.readFileSync(path.join(__dirname,'..',p),'utf8');
let keys;
async function token(overrides={}){
 keys??=await crypto.subtle.generateKey({name:'RSASSA-PKCS1-v1_5',modulusLength:2048,publicExponent:new Uint8Array([1,0,1]),hash:'SHA-256'},true,['sign','verify']);
 const now=Math.floor(Date.now()/1000),encode=x=>Buffer.from(JSON.stringify(x)).toString('base64url');
 const body=encode({alg:'RS256',kid:'oss-dashboard-test'})+'.'+encode({sub:'oss-test',aud:'kernnel-studio',iss:'https://securetoken.google.com/kernnel-studio',iat:now,exp:now+3600,email:'ols.bds@gmail.com',email_verified:true,firebase:{sign_in_provider:'google.com'},...overrides});
 const sig=await crypto.subtle.sign('RSASSA-PKCS1-v1_5',keys.privateKey,new TextEncoder().encode(body));return body+'.'+Buffer.from(sig).toString('base64url');
}
async function fixture(t){
 const {onRequest}=await import('../functions/api/evaluacion/[action].js'),qa=await import('../functions/_lib/qa.mjs');
 const sql=new DatabaseSync(':memory:');t.after(()=>sql.close());
 for(const f of ['0001_invitaciones.sql','0002_sesiones_compartidas.sql'])sql.exec(read('evaluacion/d1/'+f));
 const db={prepare(q){const s=sql.prepare(q);return {bind(...args){return {async first(){return s.get(...args)||null},async all(){return {results:s.all(...args)}},async run(){return {meta:{changes:Number(s.run(...args).changes)}}}}},async all(){return {results:s.all()}}}}};
 const jwt=await token(),jwk=await crypto.subtle.exportKey('jwk',keys.publicKey),original=global.fetch;
 global.fetch=async url=>{assert.match(String(url),/^https:\/\/www.googleapis.com\/service_accounts/);return Response.json({keys:[{...jwk,kid:'oss-dashboard-test'}]})};t.after(()=>{global.fetch=original});
 const call=(action,auth=jwt,method='GET')=>onRequest({request:new Request('https://qa.test/api/evaluacion/'+action,{method,headers:auth?{Authorization:'Bearer '+auth}:{}}),params:{action:action.split('?')[0]},env:{QA_DB:db}});
 const addInvite=(extra={})=>{const i={id:crypto.randomUUID(),label:'Grupo ficticio',initials:null,versions:'["full"]',createdAt:'2026-12-01T20:00:00Z',expiresAt:'2099-01-01T00:00:00Z',active:1,...extra};sql.prepare('INSERT INTO qa_invites VALUES(?,?,?,?,?,?,?,?,?)').run(i.id,'hash-'+i.id,i.label,i.initials,i.versions,i.createdAt,i.expiresAt,i.active,null);return i;};
 const addUser=(invite,initials='OD')=>{const id=crypto.randomUUID();sql.prepare('INSERT INTO qa_evaluator_sessions VALUES(?,?,?,?,?)').run(id,invite.id,'hash-'+id,initials,'2026-12-01T20:01:00Z');return id};
 const review=(id,itemId='F-S15',result='passed')=>sql.prepare('INSERT OR REPLACE INTO qa_session_reviews VALUES(?,?,?,?,?,?,?)').run(id,'full',itemId,result,4,'Respuesta ficticia','2026-12-01T20:10:00Z');
 return {sql,call,jwt,addInvite,addUser,review};
}
test('panel OSS rechaza invitaciones, iniciales OSS y JWT de otra cuenta antes de consultar datos',async t=>{
 const f=await fixture(t);
 for(const action of ['admin-users','admin-user?id='+crypto.randomUUID()+'&kind=shared']){
  assert.equal((await f.call(action,null)).status,401);
  assert.equal((await f.call(action,'OSS')).status,401);
  assert.equal((await f.call(action,await token({email:'otro@example.test'}))).status,403);
  assert.equal((await f.call(action,await token({exp:1}))).status,403);
 }
});
test('usuarios incluye cero respuestas y separa iguales iniciales; progreso no confunde bloqueado con aprobado',async t=>{
 const f=await fixture(t),i=f.addInvite(),a=f.addUser(i),b=f.addUser(i),c=f.addUser(i);
 f.review(a);f.review(b,'F-S15','blocked');
 const r=await f.call('admin-users'),data=await r.json();assert.equal(r.status,200);assert.equal(data.total,3);
 assert.equal(data.users.find(x=>x.id===a).progress.passed,1);assert.equal(data.users.find(x=>x.id===b).progress.blocked,1);assert.equal(data.users.find(x=>x.id===b).progress.passed,0);
 assert.equal(data.users.find(x=>x.id===c).progress.reviewed,0);assert.equal(data.users.find(x=>x.id===c).lastReviewAt,null);
 assert.equal(data.users.find(x=>x.id===a).progress.total,C.forEvaluator('full','OD').length);
 assert.ok(!JSON.stringify(data).includes('token_hash'));assert.ok(!JSON.stringify(data).includes('Respuesta ficticia'));assert.match(r.headers.get('cache-control'),/no-store/);
});
test('filtros, vencimiento, paginación completa y consulta legacy usan tablas existentes sin migración',async t=>{
 const f=await fixture(t),i=f.addInvite();for(let n=0;n<43;n++)f.addUser(i);
 f.addUser(f.addInvite({label:'Vencido',expiresAt:'2000-01-01T00:00:00Z'}));f.addUser(f.addInvite({label:'Revocado',active:0}));
 const legacy=f.addInvite({initials:'AB',label:'Legado',versions:'["initial"]'});
 const first=await (await f.call('admin-users?status=active&version=full')).json();const second=await (await f.call('admin-users?status=active&version=full&page=2')).json();
 assert.equal(first.total,43);assert.equal(first.users.length,40);assert.equal(first.hasMore,true);assert.equal(second.users.length,3);assert.equal(second.hasMore,false);assert.equal(new Set([...first.users,...second.users].map(x=>x.id)).size,43);
 for(const status of ['expired','revoked'])assert.equal((await (await f.call('admin-users?status='+status)).json()).total,1);
 const old=await (await f.call('admin-users?version=initial')).json();assert.equal(old.total,1);assert.equal(old.users[0].kind,'legacy');assert.equal(old.users[0].id,legacy.id);
 assert.equal((await (await f.call('admin-users?search=%25')).json()).total,0);
 assert.equal(f.sql.prepare("SELECT COUNT(*) AS n FROM sqlite_master WHERE name LIKE 'qa_%' AND type='table'").get().n,7);
});
test('detalle conserva respuestas históricas y pagina auditoría de una sola persona',async t=>{
 const f=await fixture(t),i=f.addInvite(),a=f.addUser(i,'OSS'),b=f.addUser(i,'OSS');f.review(a);f.review(a,'F-S03');f.review(b,'F-S15','issue');
 const insert=f.sql.prepare('INSERT INTO qa_session_review_events(session_id,initials,version,item_id,result,rating,comment,recorded_at) VALUES(?,?,?,?,?,?,?,?)');
 for(let n=0;n<43;n++)insert.run(a,'OSS','full','F-S15','passed',4,'Cambio '+n,'2026-12-01T20:10:00Z');insert.run(b,'OSS','full','F-S15','issue',2,'Ajeno','2026-12-01T20:10:00Z');
 const data=await (await f.call('admin-user?kind=shared&id='+a)).json();assert.equal(data.reviews.length,2);assert.ok(data.reviews.some(x=>x.itemId==='F-S03'));assert.equal(data.user.progress.reviewed,1);assert.equal(data.events.length,40);assert.equal(data.hasMore,true);assert.ok(!JSON.stringify(data).includes('Ajeno'));
 const next=await (await f.call('admin-user?kind=shared&id='+a+'&page=2')).json();assert.equal(next.events.length,3);assert.equal(next.hasMore,false);
 assert.equal((await f.call('admin-user?kind=shared&id='+crypto.randomUUID())).status,404);
});
test('filtros y métodos inválidos se rechazan; leer el panel no altera respuestas',async t=>{
 const f=await fixture(t),i=f.addInvite(),id=f.addUser(i);f.review(id);const before=f.sql.prepare('SELECT * FROM qa_session_reviews').all();
 for(const action of ['admin-users?page=0','admin-users?version=bad','admin-users?status=other','admin-users?search='+('a'.repeat(81)),'admin-user?kind=shared&id=bad','admin-user?kind=other&id='+id])assert.equal((await f.call(action)).status,400);
 assert.equal((await f.call('admin-users',f.jwt,'POST')).status,405);assert.deepEqual(f.sql.prepare('SELECT * FROM qa_session_reviews').all(),before);
});
test('retirar requisitos conserva historial; nuevas pruebas se guían y solo OSS ve administración',()=>{
 const report=Core.normalise({ownerUid:'u',version:'full',answers:{'F-S03':{result:'passed',note:'Histórico'}}},'u','full',C);
 assert.equal(report.answers['F-S03'].note,'Histórico');assert.equal(Core.progress(report,C).reviewed,0);
 for(const id of ['F-S03','F-S04','F-S06']){assert.equal(C.get(id).retired,true);assert.ok(!C.forVersion('full').some(x=>x.id===id));}
 for(const id of ['F-S11','F-S12','F-S13','F-S14','F-S15']){const item=C.get(id);assert.ok(item.review.steps.length>=2);assert.ok(item.review.where);assert.ok(item.criteria);}
 assert.ok(C.forEvaluator('full','OSS').some(x=>x.id==='Q-07'));assert.ok(!C.forEvaluator('full','OD').some(x=>x.id==='Q-07'));
});
test('detalle muestra pendientes sin respuesta, notas y filtros separados por versión; fechas usan Santiago',()=>{
 const reviews=[{version:'full',itemId:'F-S15',result:'issue',rating:2,comment:'Color ficticio'}];
 assert.equal(UI.currentRows(reviews,C,'full','OD','issue','Color ficticio').length,1);
 assert.ok(UI.currentRows(reviews,C,'full','OD','pending').every(x=>x.answer.updatedAt===null));
 assert.equal(UI.currentRows(reviews,C,'initial','OD','issue').length,0);
 assert.match(UI.date('2026-12-02T01:30:00Z'),/01[-/]12[-/]2026/);
 assert.equal(UI.date(null),'Sin fecha');
});
class El{
 constructor(tag='div'){this.tagName=tag;this.children=[];this.listeners={};this.dataset={};this._text='';this.value='';this.hidden=false;this.disabled=false;this.attrs={};}
 append(...items){this.children.push(...items);}replaceChildren(...items){this.children=items;this._text='';}
 set textContent(v){this._text=String(v);this.children=[];}get textContent(){return this._text+this.children.map(x=>x.textContent).join('');}
 setAttribute(k,v){this.attrs[k]=String(v);}addEventListener(k,fn){(this.listeners[k]??=[]).push(fn);}focus(){this.focused=true;}
}
function dashboard(fetcher){
 const ids=[...read('evaluacion/admin-enlaces.html').matchAll(/id="([^"]+)"/g)].map(x=>x[1]),nodes=Object.fromEntries(ids.map(x=>[x,new El()]));
 nodes['reviews-result'].value='all';
 const panels=['users','releases','reviews','links','changes'].map(x=>{const b=new El('button');b.dataset.panel=x;return b});
 const context={window:{KernnelEvalCatalog:C,KernnelAdminCore:UI,KernnelEvalReleases:require('../evaluacion/avances.js')},document:{getElementById:id=>nodes[id],createElement:tag=>new El(tag),querySelectorAll:()=>panels},AbortController,setTimeout,clearTimeout,URLSearchParams,fetch:fetcher,confirm:()=>true,console};
 vm.runInNewContext(read('evaluacion/admin-enlaces.js').replace(/start\(\);\s*$/,`state.user={getIdToken:async()=> 'fixture-admin'};globalThis.testUI={refreshUsers,openUser,renderReviews,clearPrivate,state};`),context);
 return {api:context.testUI,nodes};
}
test('interfaz OSS abre usuarios sin respuestas, muestra pendientes y conserva histórico como lectura',async()=>{
 const user={id:'session-ficticia',kind:'shared',initials:'OD',label:'Grupo de prueba',versions:['full'],status:'active',createdAt:'2026-12-01T20:00:00Z',lastReviewAt:null,expiresAt:'2099-01-01T00:00:00Z',progress:{total:69,reviewed:0,pending:69,passed:0,issue:0,blocked:0,na:0}};
 const h=dashboard(async url=>Response.json(String(url).includes('admin-users')?{users:[user],total:1,page:1,pageSize:40,hasMore:false,asOf:'2026-12-01T20:20:00Z'}:{user,reviews:[{version:'full',itemId:'F-S03',result:'passed',rating:5,comment:'Histórico',updatedAt:'2026-11-30T20:00:00Z'}],events:[],page:1,hasMore:false}));
 await h.api.refreshUsers();assert.match(h.nodes['evaluators-list'].textContent,/0 de 69 revisados/);assert.match(h.nodes['evaluators-list'].textContent,/Sin fecha/);
 await h.api.openUser(user);assert.equal(h.nodes['panel-reviews'].hidden,false);assert.match(h.nodes['archived-list'].textContent,/Histórico/);assert.ok(!h.nodes['reviews-list'].textContent.includes('F-S03'));
 assert.match(h.nodes['reviews-list'].textContent,/F-S15/);assert.match(h.nodes['reviews-list'].textContent,/Sin evaluar/);
 h.api.clearPrivate();assert.equal(h.nodes['reviews-list'].textContent,'');assert.equal(h.nodes['archived-list'].textContent,'');
});
test('una respuesta tardía tras salir de sesión no vuelve a mostrar datos de otro usuario',async()=>{
 let release;const h=dashboard(()=>new Promise(resolve=>{release=()=>resolve(Response.json({users:[{initials:'Privado'}]}))}));
 const pending=h.api.refreshUsers();await new Promise(resolve=>setImmediate(resolve));h.api.state.epoch++;h.api.state.user=null;h.api.clearPrivate();release();await pending;
 assert.equal(h.nodes['evaluators-list'].textContent,'');assert.equal(h.nodes['users-status'].textContent,'');
});
