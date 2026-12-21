const {test}=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm');
const {fresh,switchPlan,state,act}=require('../admin-plans.js');
for(const [mode,days] of [['new',7],['existing',60],['gift',12]])test('corte exacto de '+mode,()=>{
 const s=fresh();if(mode==='gift')act(s,'gift',days);else switchPlan(s,mode);
 act(s,'advance',days-1);assert.ok(state(s).full);act(s,'advance',1);assert.ok(state(s).expired);assert.equal(state(s).full,false);
 act(s,'renew');assert.ok(state(s).full);assert.equal(s.end,null);
});
test('15 días offline requieren validar, sin simular baja',()=>{
 const s=fresh();switchPlan(s,'full');act(s,'network');act(s,'advance',14);assert.ok(state(s).full);
 act(s,'advance',1);assert.ok(state(s).verify);assert.ok(!state(s).expired);act(s,'network');assert.ok(state(s).full);
});
test('quedan cinco editables y se permite cambiar el día 30',()=>{
 const s=fresh();switchPlan(s,'expired');for(let i=1;i<=6;i++)act(s,'choose',i);act(s,'save');
 assert.deepEqual(s.selected,[1,2,3,4,5]);act(s,'advance',29);act(s,'choose',2);act(s,'save');assert.deepEqual(s.selected,[1,2,3,4,5]);
 act(s,'advance',1);act(s,'choose',2);act(s,'choose',6);act(s,'save');assert.deepEqual(s.selected,[1,3,4,5,6]);
});
test('tres usos por herramienta, sin reinicio por tiempo',()=>{
 const s=fresh();for(let i=0;i<3;i++){act(s,'demo',0);act(s,'advance',90);assert.equal(s.demo,0);act(s,'end')}
 act(s,'demo',0);assert.equal(s.demo,-1);act(s,'demo',1);assert.deepEqual(s.used,[3,1,0,0,0]);
});
test('incentivo voluntario y único mantiene ocho temas totales',()=>{
 const s=fresh();for(let i=0;i<2;i++)act(s,'hit');act(s,'bonus');assert.deepEqual(state(s).limits,[2,4,8,50]);
 act(s,'hit');act(s,'bonus');act(s,'bonus');assert.deepEqual(state(s).limits,[3,5,8,55]);
 switchPlan(s,'full');assert.deepEqual(state(s).limits,[0,0,0,0]);
});
test('panel vacío sin autorización, revocación y aislamiento de sesiones',()=>{
 const events={},host={innerHTML:'',replaceChildren(){this.innerHTML=''},addEventListener(k,f){events[k]=f},querySelector(){return null}};
 const ctx={window:{},document:{getElementById:()=>host}};
 vm.runInNewContext(fs.readFileSync('admin-plans.js','utf8'),ctx);
 const api=ctx.window.MetriqaPlans;let ok=false;api.authorize('one',()=>ok);api.show();assert.equal(host.innerHTML,'');
 ok=true;api.authorize('one',()=>ok);api.show();assert.match(host.innerHTML,/Escenario de prueba/);
 events.change({target:{matches:()=>true,value:'existing'}});assert.match(host.innerHTML,/Quedan 60 días/);
 ok=false;api.show();assert.equal(host.innerHTML,'');api.authorize('two',()=>true);api.show();assert.match(host.innerHTML,/<strong>Free/);
 api.revoke();assert.equal(host.innerHTML,'');
});
