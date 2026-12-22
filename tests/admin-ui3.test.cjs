'use strict';
const {test}=require('node:test'),assert=require('node:assert/strict'),vm=require('node:vm'),fs=require('node:fs');
const html=fs.readFileSync('index.html','utf8'),cloud=fs.readFileSync('cloud.js','utf8');
function harness(){
 const elements=new Map(),calls=[],events=new Map(),storage=new Map(),classes=new Set(['auth-locked']);
 function elem(id){
  if(!elements.has(id))elements.set(id,{hidden:false,textContent:'',value:'',disabled:false,open:false,children:[],dataset:{},close(){this.open=false},showModal(){this.open=true},replaceChildren(...nodes){this.children=nodes;this.textContent=''},append(...nodes){this.children.push(...nodes)},querySelector(){return {disabled:false}}});
  return elements.get(id);
 }
 const ctx=vm.createContext({console,Blob,confirm:()=>true,navigator:{onLine:false},document:{getElementById:elem,createElement:()=>elem(Symbol()),body:{classList:{add:x=>classes.add(x),remove:x=>classes.delete(x)}}},localStorage:{getItem:k=>storage.get(k)||null,setItem:(k,v)=>storage.set(k,v),removeItem:k=>storage.delete(k)},window:{addEventListener(n,fn){events.set(n,fn)},KernnelBridge:{pause(){},selectAccount:async uid=>calls.push(['account',uid]),ready:()=>true},MetriqaLayout:{authorize:uid=>calls.push(['layout',uid]),revoke:()=>calls.push(['layout-revoke'])},MetriqaAdminPanel:{authorize:()=>calls.push(['panel']),revoke:()=>calls.push(['panel-revoke']),open:()=>{elem('access-admin').showModal();return true;}}},setTimeout});
 vm.runInContext(cloud,ctx);
 const run=s=>vm.runInContext(s,ctx);
 async function login(email,uid='u1',{authorized=true,provider='google.com',verified=true}={}){
  run(`state.user={uid:${JSON.stringify(uid)},email:${JSON.stringify(email)},getIdTokenResult:async()=>({signInProvider:${JSON.stringify(provider)},claims:{email_verified:${verified}}})};navigator.onLine=true;state.db={};state.sdk={doc:(...p)=>p.join('/'),getDocFromServer:async p=>({exists:()=>p.includes('authorizedEmails')&&${authorized},data:()=>({active:${authorized}})})};`);
  await run('checkAccess()');
 }
 return {ctx,elem,run,login,calls,events,storage,classes};
}
test('exclusive menu and new designs are hidden in the HTML before authorization',()=>{
 for(const id of ['access-admin-open','ui3-layout-control','ui3-overview'])assert.match(html,new RegExp('<[^>]+id="'+id+'"[^>]*\\bhidden\\b'));
 const menu=html.match(/<nav class="admin-nav"[^>]*>[\s\S]*?<\/nav>/)[0];
 for(const section of ['users','requests','stats','invitations','settings'])assert.match(menu,new RegExp('data-admin-tab="'+section+'"'));
 assert.equal((html.match(/id="access-admin-open"/g)||[]).length,1);
 assert.ok(!html.match(/<div class="menu-unit menu-cloud">[\s\S]*?<\/aside>/)[0].includes('access-admin-open'));
});
test('regular Google user cannot enable UI3 or open administration',async()=>{
 const h=harness();await h.login('regular@example.com');
 assert.equal(h.elem('access-admin-open').hidden,true);assert.equal(h.run('canAdmin()'),false);
 assert.equal(h.calls.some(x=>x[0]==='layout'||x[0]==='panel'),false);
 await h.elem('access-admin-open').onclick();assert.equal(h.elem('access-admin').open,false);
 await assert.rejects(h.run("authorize('blocked@example.com',true)"),/Sin acceso/);
});
test('verified administrator receives UI3 and admin menu; change account removes both',async()=>{
 const h=harness();await h.login('ols.bds@gmail.com','admin');
 assert.equal(h.elem('access-admin-open').hidden,false);assert.equal(h.run('canAdmin()'),true);
 assert.ok(h.calls.some(x=>x[0]==='layout'&&x[1]==='admin'));assert.ok(h.calls.some(x=>x[0]==='panel'));
 await h.login('regular@example.com','regular');
 assert.equal(h.elem('access-admin-open').hidden,true);assert.equal(h.run('state.adminUid'),null);
 assert.deepEqual(h.calls.slice(-2),[['layout-revoke'],['panel-revoke']]);
});
test('unverified and offline receipts never activate admin-only UI',async()=>{
 const h=harness();await h.login('ols.bds@gmail.com','admin',{verified:false});assert.equal(h.run('canAdmin()'),false);
 assert.ok(!h.calls.some(x=>x[0]==='layout'));
 const a=harness();await a.login('ols.bds@gmail.com','admin');a.calls.length=0;
 a.run('navigator.onLine=false');await a.run('checkAccess()');
 assert.equal(a.run('canAdmin()'),false);assert.equal(a.elem('access-admin-open').hidden,true);assert.ok(!a.calls.some(x=>x[0]==='layout'));
});
test('after losing connectivity the admin panel is hidden and operations are denied',async()=>{
 const h=harness();await h.login('ols.bds@gmail.com','admin');h.run('navigator.onLine=false');h.events.get('offline')();
 assert.equal(h.elem('access-admin-open').hidden,true);assert.equal(h.run('canAdmin()'),false);
 await assert.rejects(h.run('loadAdmin()'),/Sin acceso/);
});
test('admin request in flight cannot inject private records after account change',async()=>{
 const h=harness();await h.login('ols.bds@gmail.com','admin');
 h.run(`state.sdk.collection=(...p)=>p.join('/');globalThis.pending=[];state.sdk.getDocsFromServer=()=>new Promise(resolve=>pending.push(resolve));`);
 const waiting=h.run('loadAdmin()');assert.equal(h.run('pending.length'),2);
 await h.login('regular@example.com','regular');
 h.run(`for(const resolve of pending)resolve({empty:false,forEach(){throw Error('must not render stale records')}})`);
 await waiting;assert.equal(h.elem('admin-users').children.length,0);assert.equal(h.elem('admin-requests').children.length,0);
});
test('UI3 controller ignores stored preference until authorized and revokes on exit',()=>{
 const elements=new Map(),storage=new Map([['metriqa-admin-ui3-v1:u','pro']]),root={dataset:{},style:{setProperty(){},removeProperty(){}}};
 const el=id=>{if(!elements.has(id))elements.set(id,{hidden:false,value:'',children:[],addEventListener(){},replaceChildren(...c){this.children=c},getBoundingClientRect(){return {height:66}}});return elements.get(id)};
 const ctx=vm.createContext({document:{getElementById:el,documentElement:root,querySelector:()=>el('bar')},window:{addEventListener(){}},localStorage:{getItem:k=>storage.get(k)||null,setItem:(k,v)=>storage.set(k,v)},current:()=>null,D:{temas:[],repertorios:[]},mk:(...a)=>a,button:(...a)=>a});
 vm.runInContext(fs.readFileSync('ui3-layout.js','utf8'),ctx);const api=ctx.window.MetriqaLayout;
 assert.equal(api.enabled(),false);assert.equal(root.dataset.ui3,undefined);assert.equal(api.setLayout('flow'),false);
 api.authorize('u');assert.equal(root.dataset.ui3,'pro');assert.equal(el('ui3-layout-control').hidden,false);
 api.setLayout('flow');assert.equal(storage.get('metriqa-admin-ui3-v1:u'),'flow');assert.equal(el('ui3-layout').value,'flow');
 ctx.ui={view:'study'};api.refreshControl();assert.equal(el('ui3-layout-control').hidden,true);assert.equal(api.setLayout('studio'),false);assert.equal(root.dataset.ui3,'flow');
 ctx.ui.view='home';api.refreshControl();assert.equal(el('ui3-layout-control').hidden,false);
 api.revoke();assert.equal(root.dataset.ui3,undefined);assert.equal(el('ui3-overview').hidden,true);assert.equal(el('ui3-overview').children.length,0);assert.equal(api.setLayout('studio'),false);
});
