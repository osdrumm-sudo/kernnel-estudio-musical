'use strict';
const test=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const vm=require('node:vm');
const C=require('../music-core.js');
const E=require('../music-editor.js');
function song(count=4){
 const t={id:'battery',notas:Array(count).fill(''),estudio:{meter:'4/4',bpm:120},secciones:[]};C.ensure(t);return t;
}
function fragment(t,first=0,last=t.notas.length-1){return E.createRangeFragment(t,{mode:'percussion',name:'Groove completo',measureIndex:first,endMeasureIndex:last});}
function hit(t,f,i,instrumentId='kick',voice=1,tick=0){return C.addEvent(t,f.id,{measureId:t.musica.measures[i].id,tick,durationTicks:480,voice,instrumentId});}
test('BAT 01: ventana solapada segura y sin mutación de notas o límites',()=>{
 const t=song(),f=fragment(t);for(let i=0;i<4;i++)hit(t,f,i);
 const before=JSON.stringify(t);
 assert.deepEqual(E.measureWindow(t,f,null).map(m=>m.displayNumber),[1,2]);
 for(const [i,expected] of [[1,[2,3]],[2,[3,4]],[3,[3,4]],[0,[1,2]]])
  assert.deepEqual(E.measureWindow(t,f,t.musica.measures[i].id).map(m=>m.displayNumber),expected);
 assert.deepEqual(E.measureWindow(t,f,'missing').map(m=>m.displayNumber),[1,2]);
 assert.equal(JSON.stringify(t),before);
});
test('BAT 01: fragmentos de uno y dos compases, límites parciales y métrica mixta',()=>{
 const t=song(),single=fragment(t,2,2),pair=fragment(t,0,1);
 assert.deepEqual(E.measureWindow(t,single).map(m=>m.displayNumber),[3]);
 assert.deepEqual(E.measureWindow(t,pair,t.musica.measures[1].id).map(m=>m.displayNumber),[1,2]);
 pair.start.tick=480;pair.end={measureId:t.musica.measures[2].id,tick:0};
 t.musica.meterEvents.push({measureId:t.musica.measures[1].id,numerator:6,denominator:8});
 const window=E.measureWindow(t,pair);
 assert.deepEqual(window.map(m=>m.durationTicks),[3840,2880]);
 assert.equal(E.writablePositions(window[0],pair,t,240,480)[0].allowed,false);
 assert.deepEqual(window.map(m=>m.displayNumber),[1,2]);
});
test('BAT 02: limpiar todo conserva identidad, límites y fragmentos superpuestos; JSON válido',()=>{
 const t=song(),a=fragment(t),b=fragment(t,1,2);for(let i=0;i<4;i++)hit(t,a,i);hit(t,b,1,'snare');
 const original=C.clone(t),other=JSON.stringify(b),identity=C.clone({...a,events:[]});
 assert.equal(E.clearFragmentEvents(t,a.id),4);
 assert.deepEqual(a,identity);assert.equal(JSON.stringify(b),other);assert.deepEqual(C.validate(t),[]);
 const reopened=JSON.parse(JSON.stringify(t));assert.deepEqual(reopened.musica.fragments[0].events,[]);
 t.musica=original.musica;assert.equal(t.musica.fragments[0].events.length,4);
 const before=JSON.stringify(t);assert.throws(()=>E.clearFragmentEvents(t,'missing'),/inexistente/);assert.equal(JSON.stringify(t),before);
});
test('BAT 03: mapa fijo con nombres completos y cabezas diferentes para tambores y platillos',()=>{
 assert.equal(E.drumMap.length,7);assert.equal(new Set(E.drumMap.map(d=>d.step)).size,7);
 assert.equal(E.drumPosition('kick').step,7);assert.equal(E.drumPosition('snare').step,3);
 for(const id of ['hihat','ride','crash'])assert.equal(E.drumPosition(id).head,'cross');
 for(const id of ['kick','snare','rack-tom','floor-tom'])assert.equal(E.drumPosition(id).head,'oval');
 assert.equal(E.drumPosition('ride').name,'Platillo ride');assert.equal(E.drumPosition('unknown'),null);
 assert.equal(Object.isFrozen(E.drumMap[0]),true);
});
// DOM mínimo para ejecutar los controladores de producción; sin Firebase ni red.
class Element{
 constructor(tag){this.tagName=tag;this.children=[];this.attrs={};this.listeners={};this.style={setProperty(k,v){this[k]=v}};this.dataset={};this.className='';this.hidden=false;this.disabled=false;this._text='';
  this.classList={add:n=>{this.className+=' '+n},toggle:(n,on)=>{const set=new Set(this.className.split(/\s+/));on?set.add(n):set.delete(n);this.className=[...set].join(' ')}};
 }
 set textContent(t){this._text=String(t);this.children=[]}get textContent(){return this._text+this.children.map(c=>c.textContent).join('')}
 setAttribute(k,v){this.attrs[k]=String(v);if(k==='class')this.className=String(v)}
 append(...es){for(const e of es){e.parentElement=this;this.children.push(e)}}
 insertBefore(e,before){e.parentElement=this;this.children.splice(this.children.indexOf(before),0,e)}
 replaceChildren(...es){this.children=[];this._text='';this.append(...es)}
 addEventListener(k,f){this.listeners[k]=f}
 click(){if(!this.disabled)this.listeners.click?.({target:this})}
 matches(q){return q.split(',').some(s=>s.startsWith('.')?this.className.split(/\s+/).includes(s.slice(1)):s==='[data-mqm-event-id]'?this.dataset.mqmEventId!==undefined:this.tagName===s)}
 querySelectorAll(q){return this.children.flatMap(c=>[...(c.matches(q)?[c]:[]),...c.querySelectorAll(q)])}
 querySelector(q){return this.querySelectorAll(q)[0]||null}
}
function harness(mode='percussion',expanded=true){
 const t=song(),f=fragment(t);f.mode=mode;
 if(mode==='percussion')for(let i=0;i<4;i++)hit(t,f,i);
 const parent=new Element('div'),score=new Element('div');score.className='scorebox';parent.append(score);
 const dialogs=[],saved=[],context={window:{MetriqaMusicCore:C},ui:{view:'edit'},current:()=>t,saveSoon:()=>saved.push(JSON.stringify(t)),confirm:msg=>{dialogs.push(msg);return context.accept},accept:false,
 document:{createElement:tag=>new Element(tag),createElementNS:(_,tag)=>new Element(tag),querySelector:q=>q==='.scorebox'?score:parent.querySelector(q),getElementById:id=>parent.querySelectorAll('div').find(e=>e.id===id)}};
 vm.runInNewContext(fs.readFileSync(require.resolve('../music-editor.js'),'utf8'),context);
 const api=context.window.MetriqaMusic;api.init();
 const host=parent.children[0];const button=label=>host.querySelectorAll('button').find(e=>e.textContent===label);
 if(expanded)button('Abrir minieditor').click();
 const visible=()=>host.querySelectorAll('.mqm-drum-measure').map(e=>t.musica.measures.findIndex(m=>m.id===e.dataset.mqmMeasureId)+1);
 return {t,f,context,host,api,button,visible,dialogs,saved};
}
test('BAT UI: navegación y escritura en el segundo compás persisten al volver',()=>{
 const h=harness();assert.deepEqual(h.visible(),[1,2]);
 const lines=h.host.querySelector('.mqm-drum-lines');assert.equal(lines.children.length,5);
 assert.equal(h.host.querySelector('.mqm-grid'),null);
 h.button('Siguiente →').click();assert.deepEqual(h.visible(),[2,3]);
 const panel=h.host.querySelectorAll('.mqm-drum-measure')[1];
 const slot=panel.querySelectorAll('.mqm-drum-slot')[2];slot.click();
 assert.equal(h.f.events.filter(e=>e.measureId===h.t.musica.measures[2].id).length,2);
 h.button('← Anterior').click();h.button('Siguiente →').click();h.button('Siguiente →').click();
 assert.deepEqual(h.visible(),[3,4]);assert.equal(h.button('Siguiente →').disabled,true);
 assert.equal(h.f.events.length,5);assert.deepEqual(C.validate(h.t),[]);
});
test('BAT UI: cancelar limpieza no guarda; confirmar limpia fuera de pantalla y Deshacer restaura',()=>{
 const h=harness(),before=JSON.stringify(h.t);
 h.button('Limpiar tablatura').click();assert.equal(JSON.stringify(h.t),before);assert.equal(h.saved.length,0);
 assert.match(h.dialogs[0],/Groove completo/);assert.match(h.dialogs[0],/compases 1 a 4/);assert.match(h.dialogs[0],/TODO el fragmento/);
 h.context.accept=true;h.button('Limpiar tablatura').click();assert.equal(h.f.events.length,0);assert.equal(h.saved.length,1);
 assert.equal(h.button('Limpiar tablatura').disabled,true);
 h.button('↶ Deshacer').click();assert.equal(JSON.stringify(h.t),before);assert.equal(h.saved.length,2);
});
test('BAT UI: Estudio sigue ambos compases con el reloj existente y bloquea escritura',()=>{
 const h=harness();h.context.ui.view='study';h.api.render();h.button('Abrir minieditor').click();
 assert.equal(h.button('Limpiar tablatura').disabled,true);
 assert.equal(h.host.querySelector('.mqm-drum-slot').disabled,true);
 const m=C.timeline(h.t)[3];h.api.updatePlayback(h.t,{phase:'play',measureIndex:3,tick:m.startTick+240});
 assert.deepEqual(h.visible(),[3,4]);
 const markers=h.host.querySelectorAll('.mqm-playhead');assert.equal(markers[0].hidden,true);assert.equal(markers[1].hidden,false);
 assert.ok(h.host.querySelectorAll('.mqm-sounding').length>=2);
 h.api.updatePlayback(h.t,{phase:'pause'});assert.ok(h.host.querySelectorAll('.mqm-playhead').every(m=>m.hidden));
});
test('las modalidades Ritmo y Melodía conservan sus superficies previas',()=>{
 for(const mode of ['rhythm','melody']){const h=harness(mode);assert.ok(h.host.querySelector('.mqm-grid'));assert.equal(h.host.querySelector('.mqm-drum-staff'),null)}
});

test('minieditor cerrado no crea controles ni cambia la canción; abre solo por acción explícita',()=>{
 const h=harness('percussion',false),before=JSON.stringify(h.t);
 assert.equal(h.host.querySelector('.mqm-content').hidden,true);
 assert.equal(h.host.querySelector('.mqm-drum-staff'),null);
 assert.equal(h.button('Abrir minieditor').attrs['aria-expanded'],'false');
 h.api.updatePlayback(h.t,{phase:'play',measureIndex:0,tick:120});
 assert.equal(h.host.querySelector('.mqm-drum-staff'),null);
 h.button('Abrir minieditor').click();assert.deepEqual(h.visible(),[1,2]);
 h.button('Cerrar minieditor').click();assert.equal(h.host.querySelector('.mqm-content').hidden,true);
 assert.equal(JSON.stringify(h.t),before);assert.equal(h.saved.length,0);
});
test('salir, volver y reabrir cierran el minieditor conservando notas y guardado',()=>{
 const h=harness(),before=JSON.stringify(h.t);
 h.context.ui.view='home';h.api.render();assert.equal(h.host.hidden,true);
 h.context.ui.view='study';h.api.render();assert.equal(h.host.querySelector('.mqm-content').hidden,true);
 h.button('Abrir minieditor').click();assert.equal(h.button('Limpiar tablatura').disabled,true);
 h.api.collapse();assert.equal(h.host.querySelector('.mqm-content').hidden,true);
 assert.equal(JSON.stringify(h.t),before);assert.equal(h.saved.length,0);
});
test('Estudio usa solo golpes guardados y no abre ni modifica Sketch',()=>{
 const h=harness('percussion',false);
 hit(h.t,h.f,0,'hihat',2,480);
 h.f.events=h.f.events.filter(e=>e.measureId!==h.t.musica.measures[2].id);
 const before=JSON.stringify(h.t);
 const staves=h.api.studyStaves(h.t,C.timeline(h.t));
 assert.equal(staves.size,3);
 assert.equal(staves.has(2),false);
 assert.equal(staves.get(0).children.length,2);
 assert.equal(staves.get(0).children[1].style.left,'12.5%');
 assert.equal(h.host.querySelector('.mqm-content').hidden,true);
 assert.equal(JSON.stringify(h.t),before);
 const melody=harness('melody',false);
 assert.equal(melody.api.studyStaves(melody.t,C.timeline(melody.t)).size,0);
});
