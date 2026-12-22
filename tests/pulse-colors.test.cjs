'use strict';
const test=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
const vm=require('node:vm');
const html=fs.readFileSync(path.join(__dirname,'../index.html'),'utf8');
function element(){return {attrs:{},children:[],style:{setProperty(k,v){this[k]=v}},classList:{values:new Set(),add(k){this.values.add(k)}},setAttribute(k,v){this.attrs[k]=String(v)},getAttribute(k){return this.attrs[k]??null},append(x){this.children.push(x)}};}
function harness(){
 const t={id:'ficticia',notas:[4],tiempos:[[{txt:'Entrada',color:'#1c7ed6',img:null},{txt:'Mantener',color:'#2f9e44',img:null}]]};
 const dialog={closed:false,close(){this.closed=true}},comment={value:'Entrada'},saved=[];
 const context={ui:{study:false,beatDraft:{songId:'ficticia',measure:0,beat:0,color:'#e5484d',img:null}},current:()=>t,
  $:id=>id==='beat-comment'?comment:dialog,measureBeat:(song,i)=>song.tiempos[i],save:()=>saved.push(JSON.stringify(t)),renderScore(){},toast(){},
  mk:(tag,attrs)=>Object.assign(element(),{tag,...attrs})};
 const code=html.slice(html.indexOf('function pulseColorName('),html.indexOf('function renderBeatColors('))+'\n'+html.slice(html.indexOf('function saveBeatDialog('),html.indexOf('function previewImageFile('));
 vm.createContext(context);vm.runInContext(code,context);return {context,t,dialog,comment,saved};
}
test('los cinco colores de pulso producen una señal visible y una etiqueta accesible sin mutar datos',()=>{
 const h=harness(),before=JSON.stringify(h.t);
 for(const color of ['#e5484d','#f08c00','#f2c200','#2f9e44','#1c7ed6']){
  const beat=element();beat.setAttribute('aria-label','Editar pulso 1 del compás 1');h.context.applyPulseColor(beat,color);
  assert.equal(beat.attrs['data-beat-color'],color);assert.equal(beat.style['--beat-color'],color);
  assert.equal(beat.children[0].class,'beat-color-marker');assert.equal(beat.children[0]['aria-hidden'],'true');
  assert.match(beat.attrs['aria-label'],/Editar pulso 1 del compás 1 · color /);
 }
 assert.equal(JSON.stringify(h.t),before);
});
test('selección de color se guarda por pulso y conserva las otras anotaciones al reabrir',()=>{
 const h=harness(),other=JSON.stringify(h.t.tiempos[0][1]);h.context.saveBeatDialog();
 const reopened=JSON.parse(h.saved[0]);assert.equal(reopened.tiempos[0][0].color,'#e5484d');
 assert.equal(reopened.tiempos[0][0].txt,'Entrada');assert.equal(JSON.stringify(reopened.tiempos[0][1]),other);assert.equal(h.dialog.closed,true);
 const beat=element();h.context.applyPulseColor(beat,reopened.tiempos[0][0].color,'Pulso 1');assert.equal(beat.attrs['data-beat-color'],'#e5484d');
});
test('quitar un color no deja una marca anterior y Estudio no permite editar datos',()=>{
 const h=harness();h.context.ui.beatDraft.color='';h.context.saveBeatDialog();
 const beat=element();h.context.applyPulseColor(beat,h.t.tiempos[0][0].color);assert.equal(beat.children.length,0);
 const before=JSON.stringify(h.t);h.context.ui.study=true;h.context.ui.beatDraft={songId:'ficticia',measure:0,beat:0,color:'#f2c200'};h.context.saveBeatDialog();
 assert.equal(JSON.stringify(h.t),before);assert.equal(h.saved.length,1);
});
test('un valor de color inválido no se convierte en estilo',()=>{
 const h=harness();for(const color of [undefined,'red','#abc','url(https://ejemplo.invalid)',';display:none']){
  const beat=element();h.context.applyPulseColor(beat,color);assert.equal(beat.children.length,0);assert.deepEqual(beat.attrs,{});
 }
});
test('un borrador de otra canción no modifica la canción actual',()=>{
 const h=harness(),before=JSON.stringify(h.t);h.context.ui.beatDraft.songId='otra';h.context.saveBeatDialog();
 assert.equal(JSON.stringify(h.t),before);assert.equal(h.saved.length,0);
});
