'use strict';
const {test}=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs');
const A=require('../study-aids.js');
function song(){return {id:'a',notas:['A','B','C','D','E','F'],tiempos:[[{txt:'Pulso',img:'data:image/png;base64,A'}]],sketchVisual:{1:{test:true}},secciones:[{nombre:'Intro',desde:1,hasta:3},{nombre:'Coro',desde:4,hasta:6}],estudio:{bpm:98}}}
test('preferencias iniciales visibles e independientes por canción y por ayuda',()=>{
 const t=song(),other=song();
 assert.equal(A.status(t,A.range(t,'song',1),'notes'),'visible');
 A.set(t,'measure',2,'notes',false);
 assert.equal(A.visible(t,2,'notes'),false);assert.equal(A.visible(t,1,'notes'),true);
 assert.equal(A.visible(t,2,'sketch'),true);assert.equal(A.visible(other,2,'notes'),true);
 assert.equal(A.status(t,A.range(t,'song',1),'notes'),'mixed');
});
test('ocultar y recuperar una sección o un tema sin modificar el material musical',()=>{
 const t=song(),before=JSON.stringify([t.notas,t.tiempos,t.sketchVisual,t.secciones]);
 assert.deepEqual(A.range(t,'section',2),{from:1,to:3,label:'Intro · 1–3'});
 A.set(t,'section',2,'notes',false);
 assert.deepEqual(t.notas.map((_,i)=>A.visible(t,i+1,'notes')),[false,false,false,true,true,true]);
 A.set(t,'song',2,'sketch',false);
 A.set(t,'measure',5,'sketch',true);
 assert.deepEqual(t.notas.map((_,i)=>A.visible(t,i+1,'sketch')),[false,false,false,false,true,false]);
 A.set(t,'section',5,'sketch',true);
 assert.deepEqual(t.notas.map((_,i)=>A.visible(t,i+1,'sketch')),[false,false,false,true,true,true]);
 A.set(t,'song',1,'notes',true);A.set(t,'song',1,'sketch',true);
 assert.equal(A.status(t,A.range(t,'song',1),'notes'),'visible');
 assert.equal(A.status(t,A.range(t,'song',1),'sketch'),'visible');
 assert.equal(JSON.stringify([t.notas,t.tiempos,t.sketchVisual,t.secciones]),before);
 assert.equal(t.estudio.bpm,98);
});
test('persistencia JSON, reducción de compases y datos antiguos',()=>{
 const t=song();A.set(t,'measure',6,'notes',false);
 const copy=JSON.parse(JSON.stringify(t));assert.equal(A.visible(copy,6,'notes'),false);
 A.trim(copy,5);assert.deepEqual(copy.estudio.studyAids.notes.measures,{});
 assert.equal(A.set(copy,'section',7,'notes',false),false);
 assert.equal(A.set(copy,'song',1,'invalid',false),false);
});
test('partitura y sketch respetan visibilidad, conservando datos anteriores y rutas de edición',()=>{
 const html=fs.readFileSync('index.html','utf8'),sketch=fs.readFileSync('sketch-visual.js','utf8');
 assert.match(html,/showNotes=!ui.study\|\|window.MetriqaStudyAids\?\.visible/);
 assert.match(html,/if\(ui.study&&showNotes&&\(t.notas\[j\].trim\(\)\|\|pulseComments.length\)\)/);
 assert.match(html,/else if\(showNotes&&data\?\.img\)/);
 assert.match(html,/if\(showNotes&&data\?\.img\)/);
 assert.doesNotMatch(html,/studyStaves|music-editor\.js/);assert.ok(html.includes('next.musica.measures')); 
 assert.match(sketch,/\.filter\(item=>root.MetriqaStudyAids\?\.visible\(t,item.n,'sketch'\)!==false\)/);
 assert.match(sketch,/study&&root.MetriqaStudyAids\?\.visible\(song,n,'sketch'\)===false/);
 assert.match(sketch,/function openPulse/);
 assert.match(html,/id="study-aid-scope"/);
 assert.match(fs.readFileSync('sw.js','utf8'),/study-aids\.js/);
});
test('menú usa el compás capturado al abrir y guarda cambios sin reiniciar el reloj',()=>{
 const vm=require('node:vm'),t=song(),other=song(),nodes=new Map(),classes=new Set();
 let live=t,saves=0,renders=0,resets=0;
 function el(id){if(!nodes.has(id))nodes.set(id,{children:[],events:{},hidden:false,checked:true,addEventListener(k,f){this.events[k]=f},replaceChildren(){this.children=[]},append(e){this.children.push(e)}});return nodes.get(id)}
 const ctx={document:{getElementById:el,createElement:()=>({}),body:{classList:{contains:k=>classes.has(k),toggle(k,v){if(v)classes.add(k);else classes.delete(k)}}}},
  current:()=>live,ui:{study:true},loadedStorage:true,clock:{visualMeasure:2,playStart:1,playing:true,token:17},
  sectionWritePending:()=>false,save:()=>saves++,renderScore:()=>renders++,MetriqaMusic:{},MetriqaSketchVisual:{enabled:()=>true,reset:()=>resets++}};
 vm.runInNewContext(fs.readFileSync('study-aids.js','utf8'),ctx);
 const A=ctx.MetriqaStudyAids;A.open();
 assert.deepEqual(el('study-aid-scope').children.map(x=>x.textContent),['Tema completo','Intro · 1–3','Compás 2']);
 ctx.clock.visualMeasure=5;
 el('study-aid-scope').events.change({target:{value:'section'}});
 el('study-aid-notes').events.change({target:{checked:false}});
 assert.equal(A.visible(t,2,'notes'),false);assert.equal(A.visible(t,5,'notes'),true);
 assert.equal(saves,1);assert.equal(renders,1);assert.equal(resets,1);assert.equal(ctx.clock.playing,true);assert.equal(ctx.clock.token,17);
 live=other;el('study-aid-notes').events.change({target:{checked:false}});assert.equal(saves,1);
 live=t;classes.add('auth-locked');el('study-aid-notes').events.change({target:{checked:true}});assert.equal(saves,1);
 classes.delete('auth-locked');delete ctx.MetriqaMusic;ctx.MetriqaSketchVisual.enabled=()=>false;A.open();assert.equal(el('study-aid-sketch-row').hidden,true);
});
