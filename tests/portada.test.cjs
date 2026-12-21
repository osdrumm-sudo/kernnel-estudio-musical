const {test}=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm');
const read=f=>fs.readFileSync(f,'utf8'),home=read('bienvenida.html'),app=read('index.html');
const code=app.match(/<script id="welcome-entry">([\s\S]*?)<\/script>/)[1];
function start(path,localStorage){
 let next='',clean='';
 vm.runInNewContext(code,{URL,localStorage,location:{href:'https://qa.test'+path,replace:v=>next=v},history:{replaceState:(x,y,url)=>clean=url},document:{documentElement:{style:{}}}});
 return {next,clean};
}
test('entrada desde navegador y PWA, sin bucle al abrir el inicio de sesión',()=>{
 for(const base of ['/','/sub/']){
  for(const url of [base,base+'index.html'])assert.equal(start(url).next,'https://qa.test'+base+'bienvenida.html');
  assert.deepEqual(start(base+'index.html#entrar'),{next:'',clean:'https://qa.test'+base+'index.html'});
 }
 assert.equal((home.match(/href=".\/index.html#entrar"/g)||[]).length,3);
 assert.doesNotMatch(home,/cloud\.js|firebase-config|target="_blank"|chatgpt.site/);
 assert.match(app,/id="access-google"/);
});
test('la elección es reversible, local y no afecta la sesión',()=>{
 const values=new Map(),localStorage={getItem:k=>values.get(k),setItem:(k,v)=>values.set(k,v),removeItem:k=>values.delete(k)};
 const events={},box={addEventListener:(k,v)=>events[k]=v};
 vm.runInNewContext(read('portada.js'),{localStorage,navigator:{},document:{getElementById:id=>id==='omitir'?box:{}},window:{addEventListener(){}}});
 assert.equal(box.checked,false);box.checked=true;events.change();assert.equal(start('/',localStorage).next,'');
 box.checked=false;events.change();assert.match(start('/',localStorage).next,/bienvenida.html$/);
 assert.equal(values.size,0);
});
test('el acceso sigue disponible aunque se rechace el almacenamiento',()=>{
 const storage={getItem(){throw Error('bloqueado')}};
 assert.match(start('/',storage).next,/bienvenida.html$/);assert.equal(start('/index.html#entrar',storage).next,'');
});
