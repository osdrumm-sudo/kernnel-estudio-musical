'use strict';
const test=require('node:test'),assert=require('node:assert/strict');
const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm');
const root=path.resolve(__dirname,'..'),source=fs.readFileSync(path.join(root,'sw.js'),'utf8');
function harness(scopePath='/'){
 const scope='https://qa.test'+scopePath,stores=new Map(),handlers={},network=[],writes=[];let offline=false,redirect=null;
 const key=request=>new URL(typeof request==='string'?request:request.url,scope).href;
 const open=async name=>{
  if(!stores.has(name))stores.set(name,new Map());const data=stores.get(name);
  return {async match(request){return data.get(key(request))?.clone()},async put(request,response){data.set(key(request),response.clone());writes.push(key(request))},async addAll(paths){
   for(const p of paths){
    const relative=p==='./'?'index.html':new URL(p,scope).pathname.slice(new URL(scope).pathname.length);assert.ok(fs.existsSync(path.join(root,relative)),relative);
    data.set(key(p),new Response(relative==='index.html'?'APP':relative));
   }
  }};
 };
 const caches={open,async keys(){return [...stores.keys()]},async delete(name){return stores.delete(name)}};
 const self={registration:{scope},location:{origin:'https://qa.test'},addEventListener:(name,fn)=>{handlers[name]=fn},skipWaiting:async()=>{},clients:{claim:async()=>{}}};
 const fetch=async request=>{network.push(key(request));if(offline)throw Error('sin red');const r=new Response('APP ONLINE');Object.defineProperty(r,'url',{value:redirect||key(request)});return r};
 const context=vm.createContext({self,caches,fetch,URL,Response});
 context.importScripts=(...scripts)=>{for(const script of scripts){const file=path.resolve(root,script);assert.ok(file.startsWith(root+path.sep));vm.runInContext(fs.readFileSync(file,'utf8'),context,{filename:script});}};
 vm.runInContext(source,context,{filename:'sw.js'});
 async function emit(name,request){
  const waits=[],event={request,waitUntil(p){waits.push(p)},respondWith(p){this.response=p}};
  handlers[name](event);const response=await event.response;await Promise.all(waits);return {handled:Boolean(event.response),response};
 }
 const request=(pathname,mode='navigate',method='GET')=>({url:'https://qa.test'+pathname,mode,method});
 return {stores,network,writes,emit,request,open,setOffline:v=>{offline=v},setRedirect:v=>{redirect=v}};
}
test('navegar por evaluaciones o API nunca reemplaza la aplicación ni recibe su alternativa offline',async()=>{
 const h=harness();await h.emit('install');await h.emit('fetch',h.request('/'));
 const writes=h.writes.length;
 for(const path of ['/evaluacion','/evaluacion/','/evaluacion/invitado.html','/evaluacion/admin-enlaces','/api/evaluacion/health','/api/evaluacion/shared-session','/manual','/admin-onboarding/index.html','/admin-onboarding/hero.webp']){
  assert.equal((await h.emit('fetch',h.request(path))).handled,false);
 }
 assert.equal(h.writes.length,writes);h.setOffline(true);
 const rootPage=await h.emit('fetch',h.request('/'));assert.equal(await rootPage.response.text(),'APP ONLINE');
 assert.equal((await h.emit('fetch',h.request('/evaluacion/invitado.html'))).handled,false);
});
test('la instalación incluye recursos vigentes y la activación retira solo cachés antiguas de la app',async()=>{
 const h=harness();h.stores.set('kernnel-shell-anterior',new Map());h.stores.set('otra-aplicacion',new Map());await h.emit('install');await h.emit('activate');
 assert.equal(h.stores.has('kernnel-shell-anterior'),false);assert.equal(h.stores.has('otra-aplicacion'),true);
 h.setOffline(true);const css=await h.emit('fetch',h.request('/mobile-usability.css?v=20261222-inline-notes','cors'));assert.equal(await css.response.text(),'mobile-usability.css');
 for(const asset of ['/study-mode.css?v=20261217-touch-large','/metriqa-amber.js?v=20261222-score','/study-aids.js','/study-comments.js?v=20261222-inline-notes','/study-score.js?v=20261222-inline-notes','/minimal-interface.css?v=20261222-inline-notes','/metronome-audio.js']){
  const result=await h.emit('fetch',h.request(asset,'cors'));assert.equal(result.response.status,200,asset);
 }
 assert.equal(await (await h.emit('fetch',h.request('/index.html'))).response.text(),'APP');
});
test('una redirección a login o a otra página no contamina el documento sin conexión',async()=>{
 const h=harness();await h.emit('install');h.setRedirect('https://qa.test/evaluacion/');await h.emit('fetch',h.request('/'));h.setOffline(true);
 assert.equal(await (await h.emit('fetch',h.request('/'))).response.text(),'APP');
});
test('un documento offline ausente no se recupera de una caché vieja de otra versión',async()=>{
 const h=harness(),old=await h.open('kernnel-shell-anterior');await old.put('./index.html',new Response('PORTAL ANTIGUO'));h.setOffline(true);
 const result=await h.emit('fetch',h.request('/'));assert.equal(result.response.type,'error');
});
test('las reglas respetan una instalación bajo subruta, métodos y otros orígenes',async()=>{
 const h=harness('/musica/');await h.emit('install');
 for(const req of [h.request('/'),h.request('/musica/evaluacion/invitado'),h.request('/musica/api/evaluacion/health'),h.request('/musica/admin-onboarding/index.html'),h.request('/musica/','navigate','POST'),{url:'https://otro.test/musica/',mode:'navigate',method:'GET'}])assert.equal((await h.emit('fetch',req)).handled,false);
 h.setOffline(true);assert.equal(await (await h.emit('fetch',h.request('/musica/'))).response.text(),'APP');
});
test('portada y aplicación conservan copias offline distintas en PWA y subruta',async()=>{
 for(const base of ['/','/proyecto/']){
  const h=harness(base);await h.emit('install');h.setOffline(true);
  for(const file of ['bienvenida.html','portada.js','portada-demo.js?v=20261222-study-demo','portada-demo.css?v=20261222-study-demo','index.html']){
   const response=await h.emit('fetch',h.request(base+file,/\.(js|css)(\?|$)/.test(file)?'cors':'navigate'));
   assert.equal(await response.response.text(),file==='index.html'?'APP':file.split('?')[0]);
  }
 }
});
