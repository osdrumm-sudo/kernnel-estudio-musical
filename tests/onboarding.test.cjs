'use strict';
const {test}=require('node:test');const assert=require('node:assert/strict');
const core=require('../onboarding-core.js'),Store=require('../onboarding-store.js');
const empty={temas:[],repertorios:[]};const value=(step,seen=true,at=10)=>({version:1,seen,step,updatedAt:at});
const tick=()=>new Promise(resolve=>setImmediate(resolve));
function harness(){
 const data=new Map(),listeners=[],writes=[],changes=[];let online=true;
 const cache={getItem:k=>data.get(k),setItem:(k,v)=>data.set(k,v)};
 const account=new core.Account({cache,online:()=>online,changed:v=>changes.push(v),now:()=>100});
 const store={watch(next,error){listeners.push({next,error});return ()=>{};},save:async v=>{writes.push(v);return v;}};
 return {account,store,data,listeners,writes,changes,setOnline:v=>online=v};
}
test('invalid or future guide flags cannot mark a guide completed',()=>{
 assert.equal(core.clean({version:2,seen:true,step:4}).step,0);
 for(const step of [-1,5,2.5,'4',null])assert.equal(core.clean(value(step)).step,0);
 assert.equal(core.clean({version:1,seen:'true',updatedAt:Infinity}).seen,false);
});
test('cross-device merge is monotonic and commutative',()=>{
 const a=value(4,true,10),b=value(1,false,20);
 assert.deepEqual(core.merge(a,b),core.merge(b,a));assert.deepEqual(core.merge(a,b),value(4,true,20));
});
test('automatic welcome waits for server preferences and library, and only empty first use',()=>{
 const input={verified:true,dataReady:true,state:core.clean(null),library:empty};assert.equal(core.shouldWelcome(input),true);
 for(const patch of [{verified:false},{dataReady:false},{state:value(0)},{state:value(4)},{library:{temas:[{id:'s'}],repertorios:[]}},{library:{temas:[],repertorios:[{id:'r'}]}}])assert.equal(core.shouldWelcome({...input,...patch}),false);
});
test('resume detects deleted repertoire/song instead of pointing to missing controls',()=>{
 assert.equal(core.firstStep(value(3),empty),1);
 assert.equal(core.firstStep(value(3),{temas:[],repertorios:[{id:'r',songs:['missing']}]}),2);
 assert.equal(core.firstStep(value(2),{temas:[{id:'s'}],repertorios:[{id:'r',songs:['s']}]}),3);
});
test('skip survives reload and account caches stay separate',async()=>{
 const h=harness();h.account.connect('a',h.store);h.listeners[0].next(null,true);h.account.update({seen:true});await tick();
 assert.equal(JSON.parse(h.data.get('kernnel-onboarding-v1:a')).seen,true);
 h.account.connect('b',h.store);assert.equal(h.account.state.seen,false);
 h.account.connect('a',h.store);assert.equal(h.account.state.seen,true);
});
test('late callbacks and saves from a previous account do not alter current account',async()=>{
 const h=harness();let resolve;const pending={...h.store,save:()=>new Promise(r=>resolve=r)};
 h.account.connect('a',pending);const old=h.listeners[0];h.account.update({step:4});h.account.connect('b',h.store);
 old.next(value(4),true);resolve(value(4));await tick();assert.equal(h.account.uid,'b');assert.equal(h.account.state.step,0);assert.equal(h.account.verified,false);
});
test('offline changes persist locally and flush on reconnect',async()=>{
 const h=harness();h.setOnline(false);h.account.connect('a',h.store);h.account.update({seen:true,step:2});await tick();
 assert.equal(h.writes.length,0);assert.equal(h.account.status,'pending');assert.equal(JSON.parse(h.data.get('kernnel-onboarding-v1:a')).step,2);
 h.setOnline(true);await h.account.flush();assert.equal(h.writes.length,1);assert.equal(h.account.status,'saved');
});
test('failed cloud save remains pending and explicit retry recovers',async()=>{
 const h=harness();let fails=true;h.store.save=async v=>{if(fails)throw Error('network');return v;};
 h.account.connect('a',h.store);h.account.update({step:1});await tick();assert.equal(h.account.status,'pending');assert.equal(h.account.dirty,true);
 fails=false;await h.account.flush();assert.equal(h.account.status,'saved');assert.equal(h.account.dirty,false);
});
test('progress made during an in-flight save is not lost',async()=>{
 const h=harness();let resolve;let first=true;h.store.save=v=>{h.writes.push(v);if(first){first=false;return new Promise(r=>resolve=r);}return Promise.resolve(v);};
 h.account.connect('a',h.store);h.account.update({step:1});h.account.update({step:3});resolve(value(1,true,100));await tick();
 assert.equal(h.account.state.step,3);assert.equal(h.writes.length,2);assert.equal(h.account.dirty,false);
});
test('storage failure is reported without crashing the guide',()=>{
 const account=new core.Account({cache:{getItem(){throw Error();},setItem(){throw Error();}},online:()=>false});
 account.connect('a',{watch:()=>()=>{}});account.update({seen:true});assert.equal(account.localOK,false);
});
test('Firebase adapter accesses only the reserved account preference snapshot',async()=>{
 const paths=[],docs=new Map([['users/a/kernnelSaves/latest',{snapshotId:'music'}],['users/a/profile/display',{displayName:'Ficticio'}]]);
 let callback,valid=true;const sdk={doc:(db,...p)=>{const path=p.join('/');paths.push(path);return path;},onSnapshot:(ref,opts,next)=>{callback=next;return ()=>{};},runTransaction:async(db,fn)=>fn({get:async path=>({exists:()=>docs.has(path),data:()=>docs.get(path)}),set:(path,v)=>docs.set(path,v)})};
 const store=new Store(sdk,{},'a',()=>valid);let seen;store.watch((v,server)=>seen={v,server},()=>{});
 callback({exists:()=>false,metadata:{fromCache:true,hasPendingWrites:false}});assert.equal(seen.server,false);
 callback({exists:()=>false,metadata:{fromCache:false,hasPendingWrites:false}});assert.equal(seen.server,true);
 await store.save(value(4));await store.save(value(1,false,20));assert.equal(docs.get(paths[0]).step,4);
 assert.deepEqual(paths,['users/a/kernnelSnapshots/onboarding-v1/parts/state']);assert.equal(docs.get('users/a/kernnelSaves/latest').snapshotId,'music');assert.equal(docs.get('users/a/profile/display').displayName,'Ficticio');
 valid=false;await assert.rejects(store.save(value(2)));assert.throws(()=>new Store(sdk,{},'a/b',()=>true));
});
test('revocation during a Firebase transaction prevents its write',async()=>{
 let valid=true,writes=0;const sdk={doc:()=>'',runTransaction:async(db,fn)=>fn({get:async()=>{valid=false;return {exists:()=>false};},set:()=>writes++})};
 await assert.rejects(new Store(sdk,{},'a',()=>valid).save(value(1)));assert.equal(writes,0);
});

test('casillas vacías, límites y rangos de Loop se validan antes de continuar',()=>{
 for(const [kind,v,opts] of [['name','  '],['name','x'.repeat(121)],['title',''],['count','0'],['count','2.5'],['count','257'],['tempo','abc'],['tempo','29'],['tempo','301'],['meter','5/7',{meters:['4/4']}],['loop-start','13',{count:12}],['loop-end','2',{start:3,count:12}]])assert.ok(core.inputError(kind,v,opts),kind+' '+v);
 for(const [kind,v,opts] of [['name','Ensayo'],['title','Ejercicio ficticio'],['count','12'],['tempo','80'],['meter','4/4',{meters:['4/4']}],['loop-start','2',{count:12}],['loop-end','4',{start:2,count:12}]])assert.equal(core.inputError(kind,v,opts),'');
});
test('la explicación y la punta de flecha quedan dentro de la pantalla sin cubrir la casilla',()=>{
 for(const view of [{width:360,height:820},{width:753,height:820},{width:1009,height:820},{width:360,height:400},{left:0,top:120,width:360,height:400}]){
  for(const relativeTop of [80,180,view.height-100]){
   const top=(view.top||0)+relativeTop;const target={left:28,right:110,top,bottom:top+44};const {card,to}=core.coachLayout(view,target,215);
   assert.ok(card.left>=(view.left||0));assert.ok(card.left+card.width<=view.width+(view.left||0));
   assert.ok(card.top>=(view.top||0));assert.ok(card.top+card.height<=view.height+(view.top||0));
   const overlap=card.left<target.right&&card.left+card.width>target.left&&card.top<target.bottom&&card.top+card.height>target.top;
   assert.equal(overlap,false,JSON.stringify({view,target,card}));assert.ok(to.every(Number.isFinite));
  }
 }
});
test('un control ancho también conserva una explicación separada del área interactiva',()=>{
 const result=core.coachLayout({width:1360,height:930},{left:100,right:1160,top:420,bottom:475},250);
 assert.ok(result.card.top>=475+30||result.card.top+result.card.height<=420-30);
});

test('no se dibuja tarjeta ni flecha cuando el objetivo está fuera del viewport o no hay espacio real',()=>{
 const view={left:0,top:0,width:1024,height:620};
 for(const target of [
  {left:-200,right:-3,top:200,bottom:250},
  {left:1030,right:1180,top:200,bottom:250},
  {left:20,right:400,top:-120,bottom:-1},
  {left:10,right:1010,top:160,bottom:470}
 ])assert.deepEqual(core.coachLayout(view,target,260,140),{side:'inline',card:null,from:null,to:null});
});
test('un viewport corto con teclado o en horizontal no fuerza una tarjeta que tape el control',()=>{
 const view={left:0,top:180,width:375,height:210};
 assert.equal(core.coachLayout(view,{left:20,right:355,top:223,bottom:345},250,110).side,'inline');
});
test('miles de combinaciones visibles conservan el control sin intersección o pasan al flujo',()=>{
 for(const width of [320,375,768,1024,1366])for(const height of [240,430,650,820])
 for(const x of [0,width*.25,width*.6])for(const y of [0,height*.25,height*.7])
 for(const w of [45,width*.65])for(const h of [44,height*.55]){
  const view={left:0,top:0,width,height},target={left:x,right:Math.min(width,x+w),top:y,bottom:Math.min(height,y+h)};
  const {card}=core.coachLayout(view,target,240,120);if(!card)continue;
  assert.ok(card.left>=0&&card.top>=0&&card.left+card.width<=width&&card.top+card.height<=height,JSON.stringify({view,card}));
  assert.ok(card.left>=target.right||card.left+card.width<=target.left||card.top>=target.bottom||card.top+card.height<=target.top,JSON.stringify({target,card}));
 }
});
