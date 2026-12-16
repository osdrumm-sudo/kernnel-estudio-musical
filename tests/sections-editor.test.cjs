'use strict';
const {test}=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
const vm=require('node:vm');
const C=require('../sync-core.js');
const html=fs.readFileSync(path.join(__dirname,'../index.html'),'utf8');
const helpers=html.slice(html.indexOf('function mk('),html.indexOf('function demoData('));
const editor=html.slice(html.indexOf('function setOriginalBpm('),html.indexOf('function renderMetronome('));
const bridge=html.slice(html.indexOf('window.KernnelBridge = Object.freeze('),html.indexOf('\n</script>',html.indexOf('window.KernnelBridge = Object.freeze(')));
const cancel=html.slice(html.indexOf('function cancelSongEdits('),html.indexOf('function renderTitle('));
const copy=v=>JSON.parse(JSON.stringify(v));
function library(id='s1'){
 return {sel:id,temas:[{id,nombre:'Ejercicio ficticio',notas:Array(24).fill(''),nombres:[],tiempos:[],secciones:[],estudio:{meter:'4/4',bpm:120,practiceBpm:90}}],repertorios:[],papelera:[],prefs:{theme:'system'},updatedAt:1};
}
function harness({saved=true,delayed=false}={}){
 const elements=new Map(),writes=[],callbacks=[],actions=[];let serial=0,durable=null;
 function node(tag){
  return {tagName:tag.toUpperCase(),children:[],listeners:{},attributes:{},style:{},value:'',textContent:'',disabled:false,
   classList:{add(){},remove(){},toggle(){}},
   setAttribute(k,v){this.attributes[k]=String(v);if(k==='id'){this.id=String(v);elements.set(this.id,this)}else this[k]=String(v)},
   removeAttribute(k){delete this.attributes[k]},
   append(...children){this.children.push(...children)},appendChild(x){this.children.push(x);return x},
   replaceChildren(...children){this.children=[...children]},
   addEventListener(type,fn){(this.listeners[type]??=[]).push(fn)},
   focus(){ctx.focused=this},
   dispatch(type){for(const fn of this.listeners[type]||[])fn({target:this,preventDefault(){}})}
  };
 }
 const $=id=>{if(!elements.has(id)){const el=node('div');el.id=id;elements.set(id,el)}return elements.get(id)};
 const ctx={D:library(),KEY:'compases-v1:ficticio-a',loadedStorage:true,writing:0,
  ui:{view:'edit',study:false},clock:{playStart:1,playEnd:24},METERS:['4/4','3/4','6/8'],
  $,document:{createElement:node},window:{KernnelSyncCore:C,KernnelOnboarding:{action:(...a)=>actions.push(a)},dispatchEvent(){}},
  clone:copy,bounded:(v,min,max,def)=>Number.isFinite(Number(v))?Math.max(min,Math.min(max,Number(v))):def,
  uniqueId:p=>p+(++serial),fresh:()=>({prefs:{theme:'system'}}),
  setTimeout:()=>0,clearTimeout(){},Event:class{},confirm:()=>true,
  stopMetro(){},initSelection(){},renderHomeV2(){},renderEditActions(){},
  save(_notify,cb){const data=copy(ctx.D);writes.push(data);ctx.writing++;
   const complete=ok=>{if(ok)durable=copy(data);cb?.(ok)};
   if(delayed)callbacks.push(complete);else complete(saved);
  },
  renderAll(){ctx.renderSongEditor()}
 };
 ctx.editCheckpoint={song:copy(ctx.D.temas[0]),deletedMeasures:new Set(),saving:false};
 vm.runInNewContext(helpers+'\n'+editor+'\n'+bridge+'\n'+cancel,ctx,{filename:'index-sections.js'});
 const all=x=>[x,...x.children.flatMap(all)];
 const control=name=>all($('song-editor')).find(x=>x.tagName==='LABEL'&&x.children[0]?.textContent===name)?.children[1];
 const set=(name,value)=>{const e=control(name);assert.ok(e,name);e.value=String(value);e.dispatch('input');e.dispatch('change');return e};
 const form=()=>all($('song-editor')).find(x=>x.tagName==='FORM');
 const submit=()=>form().dispatch('submit');
 function fill(name='Intro',start=1,end=8,color='#aa3344'){set('Nombre',name);set('Compás inicial',start);set('Compás final',end);set('Color',color)}
 ctx.renderAll();
 return {ctx,$,writes,callbacks,actions,fill,submit,form,control,set,all,get durable(){return durable}};
}
test('Intro, Verso y Coro se guardan después de confirmaciones remotas sin cambios de contenido',()=>{
 const h=harness();
 for(const [name,start,end,color] of [['Intro',1,8,'#aa3344'],['Verso',9,16,'#3366cc'],['Coro',17,24,'#22aa66']]){
  const ack=copy(h.ctx.D);ack._sync={base:{version:'confirmada-'+name}};
  h.ctx.window.KernnelBridge.applySync(ack);
  h.fill(name,start,end,color);h.submit();
 }
 assert.deepEqual(h.durable.temas[0].secciones.map(s=>[s.nombre,s.desde,s.hasta,s.color]),[['Intro',1,8,'#aa3344'],['Verso',9,16,'#3366cc'],['Coro',17,24,'#22aa66']]);
 const reloaded=h.ctx.normalize(copy(h.durable));assert.equal(reloaded.temas[0].secciones.length,3);
 assert.equal(new Set(reloaded.temas[0].secciones.map(s=>s.id)).size,3);
 assert.equal(h.actions.filter(a=>a[0]==='section-created').length,3);
});
test('los campos de sección conservan nombre, rango y color si se actualiza otro tema',()=>{
 const h=harness();h.ctx.D.temas.push({...copy(h.ctx.D.temas[0]),id:'otra',nombre:'Otro ejercicio ficticio'});
 h.fill('Coro',9,16,'#3366cc');
 const incoming=copy(h.ctx.D);incoming.temas[1].nombre='Otro ejercicio actualizado';
 h.ctx.window.KernnelBridge.applySync(incoming);
 assert.equal(h.control('Nombre').value,'Coro');assert.equal(String(h.control('Compás inicial').value),'9');
 assert.equal(String(h.control('Compás final').value),'16');assert.equal(h.control('Color').value,'#3366cc');
 h.submit();assert.equal(h.durable.temas[0].secciones[0].nombre,'Coro');
});
test('el guardado de una sección actualiza su punto de retorno sin confirmar las demás notas',()=>{
 const h=harness();h.ctx.D.temas[0].notas[0]='Nota todavía sin confirmar';h.fill();h.submit();
 h.ctx.cancelSongEdits();
 assert.equal(h.ctx.D.temas[0].notas[0],'');
 assert.equal(h.ctx.D.temas[0].secciones[0]?.nombre,'Intro');
 assert.equal(h.durable.temas[0].secciones[0]?.nombre,'Intro');
});
test('un error de almacenamiento no se anuncia como sección guardada y conserva el formulario para reintentar',()=>{
 const h=harness({saved:false});h.fill('Verso',3,7);h.submit();
 assert.equal(h.ctx.D.temas[0].secciones.length,0);
 assert.equal(h.control('Nombre').value,'Verso');assert.equal(String(h.control('Compás inicial').value),'3');
 assert.match(h.$('toast').textContent,/no se pudo|no pudo/i);
 assert.equal(h.actions.length,0);
});
test('dos envíos mientras el guardado está pendiente crean una sola sección',()=>{
 const h=harness({delayed:true});h.fill();const form=h.form();form.dispatch('submit');form.dispatch('submit');
 assert.equal(h.writes.length,1);h.callbacks[0](true);
 assert.equal(h.ctx.D.temas[0].secciones.length,1);assert.equal(h.actions.length,1);
});
test('rangos vacíos, decimales e inexistentes no contaminan el modelo ni el guardado',()=>{
 for(const [a,b] of [['',8],[1,''],[1.5,8],[1,8.5],[0,8],[9,8],[1,25],['abc',8]]){
  const h=harness();h.fill('Intro',a,b);h.submit();
  assert.equal(h.ctx.D.temas[0].secciones.length,0,JSON.stringify([a,b]));assert.equal(h.writes.length,0);
 }
});
test('el formulario no escribe antes de que la biblioteca esté cargada',()=>{
 const h=harness();h.fill();h.ctx.loadedStorage=false;h.submit();assert.equal(h.writes.length,0);
});
test('un resultado tardío de otra cuenta no avanza tutoriales ni cambia el formulario de la nueva cuenta',()=>{
 const h=harness({delayed:true});h.fill();h.submit();
 h.ctx.KEY='compases-v1:ficticio-b';h.ctx.D=library('s-b');h.ctx.editCheckpoint={song:copy(h.ctx.D.temas[0]),deletedMeasures:new Set()};h.ctx.renderAll();h.fill('Puente',2,6);
 h.callbacks[0](true);
 assert.equal(h.ctx.D.temas[0].secciones.length,0);assert.equal(h.control('Nombre').value,'Puente');assert.equal(h.actions.length,0);
});
test('la cantidad editable amplía un tema con minieditor y recorta dejando una copia recuperable',()=>{
 const h=harness(),ctx=h.ctx;
 ctx.window.MetriqaMusicCore=require('../music-core.js');
 const song=ctx.D.temas[0];ctx.window.MetriqaMusicCore.ensure(song);
 song.notas[23]='Anotación ficticia';
 ctx.resizeSongMeasures(song,32);
 let resized=ctx.D.temas[0];
 assert.equal(resized.notas.length,32);assert.equal(resized.musica.measures.length,32);
 ctx.confirm=()=>false;ctx.resizeSongMeasures(resized,8);assert.equal(ctx.D.temas[0],resized);
 ctx.confirm=()=>true;ctx.resizeSongMeasures(resized,8);
 assert.equal(h.durable.temas[0].notas.length,8);assert.equal(h.durable.temas[0].musica.measures.length,8);
 assert.equal(h.durable.papelera[0].value.notas[23],'Anotación ficticia');
 assert.equal(h.durable.papelera[0].value.musica.measures.length,32);
});
test('reducir nunca borra un fragmento situado fuera del nuevo final',()=>{
 const h=harness(),ctx=h.ctx,song=ctx.D.temas[0];
 ctx.window.MetriqaMusicCore=require('../music-core.js');
 const model=ctx.window.MetriqaMusicCore.ensure(song);
 model.fragments.push({start:{measureId:model.measures[20].id},end:{measureId:model.measures[22].id},events:[]});
 ctx.resizeSongMeasures(song,12);assert.equal(h.writes.length,0);assert.equal(song.notas.length,24);
});
test('Detener dos veces vuelve al primer compás y prepara la reproducción desde el inicio',()=>{
 const stop=html.slice(html.indexOf('function pressTransportStop('),html.indexOf('function stopMetro('));
 const c={KEY:'ficticio',current:()=>({id:'uno',notas:Array(24)}),clock:{visualMeasure:17,loop:true,playStart:12,playEnd:20,tickRange:{}},
  stopMetro(){c.clock.stopArmed=null;c.clock.visualMeasure=null},goToMeasure(n){c.clock.visualMeasure=n},
  renderTransport(){},visualUpdate(){},setPlaybackStatus(){}};
 vm.runInNewContext(stop,c);c.pressTransportStop();assert.equal(c.clock.visualMeasure,17);
 c.pressTransportStop();assert.equal(c.clock.visualMeasure,1);assert.equal(c.clock.playStart,1);
 assert.equal(c.clock.playEnd,24);assert.equal(c.clock.loop,false);assert.equal(c.clock.tickRange,null);
});

test('el campo BPM original del editor guarda la velocidad que se usará en Estudio',()=>{
 const h=harness();h.set('BPM original',86);
 assert.equal(h.durable.temas[0].estudio.bpm,86);
 assert.equal(h.durable.temas[0].estudio.practiceBpm,86);
});

test('secciones con nombre predefinido sugieren color y admiten personalizado',()=>{
 const h=harness();
 for(const [name,color] of [['Intro','#64748b'],['Verso 2','#60a5fa'],['Pre coro 1','#7c3aed'],['Coro 2','#4ade80'],['Coda propia','#71717a']]){
  h.set('Nombre',name);assert.equal(h.control('Color').value,color)
 }
 h.set('Color','#123456');h.set('Nombre','Coro 1');assert.equal(h.control('Color').value,'#123456');
});
test('superposición requiere confirmación y sustituye solo secciones afectadas',()=>{
 const h=harness();h.fill('Intro',1,8);h.submit();h.fill('Verso 1',9,16);h.submit();
 h.fill('Coro 1',8,10);let message;h.ctx.confirm=m=>{message=m;return false};h.submit();
 assert.match(message,/Intro.*Verso 1/);assert.equal(h.writes.length,2);
 h.ctx.confirm=()=>true;h.submit();assert.deepEqual(h.durable.temas[0].secciones.map(s=>s.nombre),['Coro 1']);
 h.ctx.cancelSongEdits();assert.deepEqual(h.ctx.D.temas[0].secciones.map(s=>s.nombre),['Coro 1']);
});
test('un fallo de guardado tras confirmar superposición restaura las secciones anteriores',()=>{
 const h=harness({delayed:true});h.fill('Intro',1,8);h.submit();h.callbacks[0](true);
 h.fill('Coro 1',3,5);h.submit();h.callbacks[1](false);
 assert.equal(h.ctx.D.temas[0].secciones[0].nombre,'Intro');assert.equal(h.ctx.D.temas[0].secciones.length,1);
});
test('normalización conserva explícitamente BPM sin definir y conserva el valor histórico',()=>{
 const h=harness();const song=h.ctx.D.temas[0];song.estudio.bpm=null;song.estudio.practiceBpm=null;
 const reload=h.ctx.normalize(h.ctx.D).temas[0];assert.equal(reload.estudio.bpm,null);assert.equal(reload.estudio.practiceBpm,null);
 h.set('BPM original',98);assert.equal(h.durable.temas[0].estudio.practiceBpm,98);
});
