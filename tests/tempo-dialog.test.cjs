'use strict';
const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm'),path=require('node:path');
const html=fs.readFileSync(path.join(__dirname,'../index.html'),'utf8');
function harness(){
 const ids=['bpm-dialog','bpm-number','bpm-error','toolbar-bpm','bpm-cancel','bpm-form'];
 const nodes=Object.fromEntries(ids.map(id=>[id,{open:false,value:'',hidden:true,textContent:'',listeners:{},
  addEventListener(type,fn){this.listeners[type]=fn},
  emit(type){this.listeners[type]?.({preventDefault(){}})},
  showModal(){this.open=true},close(){this.open=false;this.emit('close')},
  focus(){this.focused=true},select(){this.selected=true},
  get valueAsNumber(){return this.value===''?NaN:Number(this.value)}
 }]));
 const song={id:'a',estudio:{bpm:140,practiceBpm:95}},other={id:'b',estudio:{bpm:120,practiceBpm:85}};
 let active=song;const calls=[];
 const ctx={$:id=>nodes[id],KEY:'account-a',current:()=>active,setting:t=>t.estudio,
  setPracticeBpm(bpm){calls.push(bpm);active.estudio.practiceBpm=bpm}};
 vm.createContext(ctx);
 vm.runInContext(html.slice(html.indexOf('function bindPracticeTempoDialog('),html.indexOf('function renderPractice(')),ctx);
 ctx.bindPracticeTempoDialog();
 return {nodes,song,other,calls,ctx,select:t=>active=t,open:()=>nodes['toolbar-bpm'].emit('click'),submit:v=>{nodes['bpm-number'].value=v;nodes['bpm-form'].emit('submit')}};
}
test('tocar BPM precarga y selecciona el valor actual; aplicar guarda un tempo nuevo sin cambiar el original',()=>{
 const h=harness();h.open();assert.equal(h.nodes['bpm-dialog'].open,true);assert.equal(h.nodes['bpm-number'].value,'95');assert.equal(h.nodes['bpm-number'].selected,true);
 h.submit('127.5');assert.deepEqual(h.calls,[127.5]);assert.equal(h.song.estudio.practiceBpm,127.5);assert.equal(h.song.estudio.bpm,140);assert.equal(h.nodes['bpm-dialog'].open,false);
 h.open();assert.equal(h.nodes['bpm-number'].value,'127.5');
});
test('BPM vacío, no numérico y fuera de rango no cambian ni cierran el formulario',()=>{
 const h=harness();h.open();for(const value of ['','NaN','29','301','Infinity']){h.submit(value);assert.equal(h.nodes['bpm-dialog'].open,true);assert.equal(h.nodes['bpm-error'].hidden,false);}
 assert.deepEqual(h.calls,[]);h.submit('30');assert.deepEqual(h.calls,[30]);h.open();h.submit('300');assert.deepEqual(h.calls,[30,300]);
});
test('cancelar, cambiar de cuenta o cambiar de canción no altera el tempo guardado',()=>{
 const h=harness();h.open();h.nodes['bpm-cancel'].emit('click');assert.deepEqual(h.calls,[]);
 h.open();h.select(h.other);h.submit('110');assert.deepEqual(h.calls,[]);assert.equal(h.other.estudio.practiceBpm,85);
 h.select(h.song);h.open();h.ctx.KEY='account-b';h.submit('110');assert.deepEqual(h.calls,[]);assert.equal(h.song.estudio.practiceBpm,95);
});
