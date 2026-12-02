'use strict';
const test=require('node:test'),assert=require('node:assert/strict'),vm=require('node:vm'),fs=require('node:fs'),path=require('node:path');
const progress=require('../song-progress.js');
const source=fs.readFileSync(path.join(__dirname,'../ui-v2.js'),'utf8').split('function conflictLabelV2')[0];
function harness(){
 const elements=new Map(),events=[];let complete;
 const node=(tag,props={},children=[])=>({tag,...props,children,disabled:false,textContent:props.text||'',setAttribute(){},replaceChildren(...xs){this.children=xs},showModal(){events.push('open')},close(){events.push('close')}});
 const $=id=>{if(!elements.has(id))elements.set(id,node('div'));return elements.get(id)};
 const song={id:'demo',nombre:'Ejercicio ficticio',notas:['','','',''],secciones:[{id:'a',nombre:'Entrada',desde:1,hasta:2},{id:'b',nombre:'Final',desde:3,hasta:4}],estudio:{bpm:96}};
 const inputs=()=>$('song-progress-list').children.map(label=>label.children[0]);
 const c={D:{temas:[song]},ui:{view:'study'},KEY:'cuenta-a',loadedStorage:true,clock:{playing:false},$,mk:node,document:{querySelectorAll:()=>inputs().filter(input=>input.checked)},clone:x=>JSON.parse(JSON.stringify(x)),current:()=>song,toast:x=>events.push(x),pauseMetro(){events.push('pause')},Event:class{constructor(type){this.type=type}},window:{MetriqaSongProgress:progress,dispatchEvent:e=>events.push(e.type)},save(notify,cb){events.push(['save',notify]);complete=cb}};
 vm.runInNewContext(source,c);c.renderHomeV2=()=>events.push('render');
 return {c,song,$,events,inputs,finish:ok=>complete(ok)};
}
test('solo avisa a la sincronización después de confirmar el guardado local',()=>{
 const h=harness();h.c.openSongProgressV3('demo');h.inputs()[0].checked=true;h.c.saveSongProgressV3();assert.equal(h.$('song-progress-save').disabled,true);assert.equal(h.$('song-progress-list').disabled,true);assert.ok(!h.events.includes('kernnel-change'));
 h.finish(true);assert.ok(h.events.includes('kernnel-change'));assert.ok(h.events.includes('close'));assert.equal(progress.read(h.song).completed,1);assert.equal(h.song.estudio.bpm,96);
});
test('si falla el guardado conserva el avance previo sin avisar a la nube',()=>{
 const h=harness();h.c.openSongProgressV3('demo');h.inputs()[0].checked=true;h.c.saveSongProgressV3();h.finish(false);assert.equal(progress.read(h.song).completed,0);assert.equal(h.$('song-progress-save').disabled,false);assert.match(h.$('song-progress-status').textContent,/No se pudo guardar/);assert.ok(!h.events.includes('kernnel-change'));assert.ok(!h.events.includes('close'));
});
test('un diálogo de otra cuenta no puede guardar el avance',()=>{
 const h=harness();h.c.openSongProgressV3('demo');h.c.KEY='cuenta-b';h.inputs()[0].checked=true;h.c.saveSongProgressV3();assert.equal(progress.read(h.song).completed,0);assert.match(h.$('song-progress-status').textContent,/sesión cambió/);assert.ok(!h.events.some(Array.isArray));
});
test('una respuesta tardía no notifica cambios a otra cuenta ni cambia su canción',()=>{
 const h=harness();h.c.openSongProgressV3('demo');h.inputs()[0].checked=true;h.c.saveSongProgressV3();h.c.KEY='cuenta-b';const other={id:'demo',nombre:'Otra cuenta',estudio:{bpm:110}};h.c.D.temas=[other];h.finish(true);assert.equal(other.estudio.avance,undefined);assert.ok(!h.events.includes('kernnel-change'));assert.ok(!h.events.includes('close'));
});
test('la selección del diálogo es un borrador hasta Guardar y no cambia el avance al cancelar',()=>{
 const h=harness();h.c.openSongProgressV3('demo');h.inputs()[0].checked=true;h.c.updateProgressDraftV3();assert.equal(progress.read(h.song).completed,0);assert.equal(h.$('song-progress-draft').textContent,'1 de 2 pasajes completados');
});
test('si cambian los pasajes mientras el diálogo está abierto exige revisarlos de nuevo',()=>{
 const h=harness();h.c.openSongProgressV3('demo');h.inputs()[0].checked=true;h.song.secciones[0].hasta=3;h.c.saveSongProgressV3();assert.equal(progress.read(h.song).completed,0);assert.match(h.$('song-progress-status').textContent,/pasajes cambiaron/);assert.ok(!h.events.some(Array.isArray));
});
test('sin pasajes definidos el diálogo no ofrece un guardado engañoso',()=>{
 const h=harness();h.song.secciones=[];h.c.openSongProgressV3('demo');assert.equal(h.$('song-progress-save').disabled,true);assert.equal(h.$('song-progress-empty').hidden,false);h.c.saveSongProgressV3();assert.ok(!h.events.some(Array.isArray));
});
