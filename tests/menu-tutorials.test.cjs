'use strict';
const {test}=require('node:test');const assert=require('node:assert/strict');const core=require('../menu-tutorials-core.js');
function profile(){const map=new Map(),cache={getItem:k=>map.get(k),setItem:(k,v)=>map.set(k,v)};return {p:new core.Profile(cache),map};}
test('cada una de las seis secciones tiene una guía con controles concretos',()=>{
 assert.deepEqual(core.courses.map(c=>c.id),['library','song','metronome','practice','data','cloud']);
 for(const c of core.courses){assert.ok(c.title&&c.details&&c.steps.length>=5);for(const step of c.steps){assert.ok(step.title&&step.text&&step.target);assert.ok(['field','readonly','action'].includes(step.kind));if(step.kind==='action')assert.ok(step.expected);}}
});
test('solo se recuerda el primer aviso de cada menú, sin marcar el tutorial terminado',()=>{
 const {p,map}=profile();p.connect('a');assert.equal(p.hasSeen('vertical'),false);p.seen('vertical');p.seen('vertical');p.seen('song');
 assert.deepEqual(p.data.seen,['vertical','song']);assert.deepEqual(p.data.done,[]);p.connect('a');assert.equal(p.hasSeen('vertical'),true);assert.equal(p.hasSeen('song'),true);assert.equal(map.size,1);
});
test('los avisos y el avance no pasan de una cuenta a otra',()=>{
 const {p}=profile();p.connect('a');p.seen('data');p.position('practice',4);p.connect('b');assert.equal(p.hasSeen('data'),false);assert.equal(p.start('practice'),0);
 p.connect('a');assert.equal(p.hasSeen('data'),true);assert.equal(p.start('practice'),4);p.disconnect();p.seen('cloud');assert.equal(p.hasSeen('cloud'),false);
});
test('terminar permite repetir desde el inicio y no deja una posición incompleta',()=>{
 const {p}=profile();p.connect('a');p.position('song',4);assert.equal(p.start('song'),4);p.finish('song');assert.equal(p.start('song'),0);assert.deepEqual(p.data.done,['song']);assert.equal(p.data.positions.song,undefined);
});
test('preferencias malformadas, versiones desconocidas y posiciones fuera de rango se descartan',()=>{
 assert.deepEqual(core.clean({version:2,seen:['vertical']}),core.clean(null));
 const value=core.clean({version:1,seen:['vertical','unknown','vertical'],done:['song','bad'],positions:{song:999,library:-1,practice:4,unknown:1}});
 assert.deepEqual(value,{version:1,seen:['vertical'],done:['song'],positions:{practice:4}});
});
test('los controles sensibles de respaldo y Google nunca son pasos de acción',()=>{
 const data=core.courses.find(c=>c.id==='data'),cloud=core.courses.find(c=>c.id==='cloud');
 assert.ok(cloud.steps.every(s=>s.kind==='readonly'));assert.ok(data.steps.filter(s=>s.title!=='Configura el recordatorio').every(s=>s.kind==='readonly'));
 const deleteMeasure=core.courses.find(c=>c.id==='song').steps.find(s=>s.title==='Quitar el último compás');assert.equal(deleteMeasure.kind,'readonly');
});
test('los nombres y rangos inválidos no permiten avanzar',()=>{
 const name={nameLimit:80};assert.ok(core.validate(name,''));assert.ok(core.validate(name,'x'.repeat(81)));assert.equal(core.validate(name,'Entrada'),'');
 assert.ok(core.validate({},'0',{min:1,max:8}));assert.ok(core.validate({},'abc',{min:1,max:8}));assert.equal(core.validate({},'3',{min:1,max:8}),'');
 assert.ok(core.validate({rangeEnd:true},'2',{min:1,max:8,rangeStart:3}));
});
test('un fallo de almacenamiento no rompe la guía ni afirma haber conservado el avance',()=>{
 const p=new core.Profile({getItem(){throw Error('blocked');},setItem(){throw Error('blocked');}});assert.doesNotThrow(()=>p.connect('a'));p.seen('song');assert.equal(p.saved,false);p.finish('song');assert.equal(p.saved,false);
});

test('un recorrido repetido incompleto se puede retomar',()=>{const {p}=profile();p.connect('a');p.finish('song');assert.equal(p.start('song'),0);p.position('song',2);assert.equal(p.data.done.includes('song'),false);p.connect('a');assert.equal(p.start('song'),2);});

test('en Respaldos y Google también se protegen otros botones fuera del paso actual',()=>{for(const id of ['data','cloud']){assert.equal(core.protectsPanelControl(id,'BUTTON'),true);assert.equal(core.protectsPanelControl(id,'SELECT'),true);}assert.equal(core.protectsPanelControl('data','INPUT'),false);assert.equal(core.protectsPanelControl('library','BUTTON'),false);});

test('los avisos automáticos sólo se insertan dentro de Herramientas en Inicio y no invocan el foco flotante',()=>{
 const fs=require('node:fs'),path=require('node:path'),src=fs.readFileSync(path.join(__dirname,'../menu-tutorials.js'),'utf8');
 const hint=src.slice(src.indexOf('function introduce('),src.indexOf('function catalogOpen('));
 assert.match(hint,/ui\.view!=='home'\|\|!ui\.homeSidebarOpen/);
 assert.match(hint,/t\.after\(inline\)/);
 assert.doesNotMatch(hint,/spot\.show|\.focus\(|scrollIntoView/);
});
