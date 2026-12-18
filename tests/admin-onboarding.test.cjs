'use strict';
const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm');
const html=fs.readFileSync('index.html','utf8'),source=fs.readFileSync('admin-onboarding.js','utf8'),child=fs.readFileSync('admin-onboarding/index.html','utf8'),cloud=fs.readFileSync('cloud.js','utf8'),panel=fs.readFileSync('admin-panel.js','utf8');
const prefix='metriqa-admin-onboarding-lab-v2:',protocol='metriqa-admin-onboarding-v2';
function harness(){
 const elements=new Map(),events=new Map(),storage=new Map(),sent=[],removed=[],frames=[];
 const elem=id=>{if(!elements.has(id))elements.set(id,{id,open:false,disabled:false,textContent:'',children:[],events:new Map(),attrs:{},addEventListener(n,f){this.events.set(n,f)},setAttribute(n,v){this.attrs[n]=v},replaceChildren(){this.children=[]},append(x){this.children.push(x)},close(){this.open=false},showModal(){this.open=true},focus(){}});return elements.get(id)};
 const document={getElementById:elem,createElement(tag){assert.equal(tag,'iframe');const f={attrs:{},contentWindow:{postMessage(m,o){sent.push([m,o])}},setAttribute(n,v){this.attrs[n]=v},remove(){removed.push(this)}};frames.push(f);return f}};
 let nonce=0,goBack=0;
 const clock={playing:false,starting:false};
 const window={addEventListener(n,f){events.set(n,f)},MetriqaAdminPanel:{open(){goBack++;return true;}}};
 const ctx=vm.createContext({document,window,clock,crypto:{randomUUID:()=>String(++nonce)},localStorage:{getItem:k=>storage.get(k)||null,setItem:(k,v)=>storage.set(k,v)}});
 vm.runInContext(source,ctx);
 const api=window.MetriqaAdminOnboarding;
 const send=(f,data,origin='null',source=f.contentWindow)=>events.get('message')({source,origin,data:{protocol,...data}});
 return{api,elem,storage,frames,sent,removed,send,clock,back:()=>goBack};
}
const snapshot={model:'C',profiles:{A:{},B:{},C:{main:'Batería'}}};
test('admin tab is contained in the hidden administrative menu and not normal navigation',()=>{
 assert.match(html,/<dialog id="access-admin"/);
 assert.match(html,/data-admin-tab="onboarding"/);
 assert.match(html,/id="admin-page-onboarding"[^>]*hidden/);
 assert.match(html,/id="admin-onboarding-open"[^>]*disabled/);
 assert.match(html,/<dialog id="admin-onboarding-dialog"/);
 assert.match(cloud,/MetriqaAdminPanel\?\.authorize\(user\.uid,adminSession\(\)\)/);
 assert.match(panel,/MetriqaAdminOnboarding\?\.revoke\(\)/);
 assert.match(panel,/MetriqaAdminOnboarding\?\.authorize\(uid,valid\)/);
 const menu=html.match(/<nav class="view-nav"[\s\S]*?<\/nav>/)[0];assert.doesNotMatch(menu,/onboarding/);
});
test('only verified active authorization permits mounting the sandboxed lab',()=>{
 const h=harness();assert.equal(h.api.open(),false);assert.equal(h.frames.length,0);
 assert.equal(h.api.authorize('u',()=>false),false);assert.equal(h.api.open(),false);
 assert.equal(h.api.authorize('u',()=>true),true);h.clock.playing=true;
 assert.equal(h.api.open(),false);assert.match(h.elem('admin-onboarding-status').textContent,/Detén/);
 h.clock.playing=false;assert.equal(h.api.open(),true);
 const frame=h.frames[0];assert.equal(frame.attrs.sandbox,'allow-scripts');assert.match(frame.src,/admin-onboarding\/index\.html/);
 assert.equal(h.elem('admin-onboarding-dialog').open,true);
});
test('frame messages are scoped to the active epoch, source, opaque origin and channel',()=>{
 const h=harness();let allowed=true;
 h.api.authorize('u1',()=>allowed);h.api.open();const f=h.frames[0];
 h.send(f,{type:'ready'},'https://invalid.test');h.send(f,{type:'ready'},'null',{});assert.equal(h.sent.length,0);
 h.send(f,{type:'ready'});assert.equal(h.sent.length,1);const init=h.sent[0][0];assert.equal(init.type,'init');assert.equal(init.saved,null);
 h.send(f,{type:'save',channel:'wrong',data:snapshot});assert.equal(h.storage.size,0);
 h.send(f,{type:'save',channel:init.channel,data:snapshot});assert.deepEqual(JSON.parse(h.storage.get(prefix+'u1')),snapshot);
 allowed=false;h.send(f,{type:'save',channel:init.channel,data:{...snapshot,model:'B'}});assert.equal(h.elem('admin-onboarding-dialog').open,false);assert.equal(h.removed.length,1);assert.equal(JSON.parse(h.storage.get(prefix+'u1')).model,'C');
});
test('new session never receives previous administrator trial data; return unmounts the sandbox',()=>{
 const h=harness();h.api.authorize('u1',()=>true);h.api.open();const a=h.frames[0];h.send(a,{type:'ready'});h.send(a,{type:'save',channel:h.sent[0][0].channel,data:snapshot});
 h.api.authorize('u2',()=>true);h.api.open();const b=h.frames[1];h.send(b,{type:'ready'});assert.equal(h.sent.at(-1)[0].saved,null);
 h.send(a,{type:'save',channel:h.sent[0][0].channel,data:{...snapshot,model:'B'}});assert.equal(JSON.parse(h.storage.get(prefix+'u1')).model,'C');assert.equal(h.storage.has(prefix+'u2'),false);
 h.elem('admin-onboarding-close').events.get('click')();assert.equal(h.elem('admin-onboarding-dialog').open,false);assert.equal(h.back(),1);assert.ok(h.removed.includes(b));
});
test('child has a direct-entry gate and no connection to real library or local storage',()=>{
 assert.match(child,/id="lab-shell" hidden/);
 assert.match(child,/window\.parent===window\|\|event\.source!==window\.parent\|\|event\.origin!==location\.origin/);
 assert.match(child,/if\(window\.parent!==window\)parent\.postMessage/);
 assert.doesNotMatch(child,/localStorage\.|firebase|KernnelBridge|KernnelUsage/);
 assert.match(child,/parent\.postMessage\(\{protocol,type:"save",channel:bridgeChannel/);
 const script=child.match(/<script>([\s\S]*?)<\/script>/)[1];assert.doesNotThrow(()=>new vm.Script(script));
});
