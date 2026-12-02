'use strict';
const test=require('node:test'),assert=require('node:assert/strict'),vm=require('node:vm'),fs=require('node:fs'),path=require('node:path');
const progress=require('../song-progress.js');
const source=fs.readFileSync(path.join(__dirname,'../ui-v2.js'),'utf8').split('function conflictLabelV2')[0];
function harness(){
 const elements=new Map(),events=[];let complete;
 const $=id=>{if(!elements.has(id))elements.set(id,{textContent:'',value:'',disabled:false,setAttribute(){},showModal(){events.push('open')},close(){events.push('close')}});return elements.get(id)};
 const song={id:'demo',nombre:'Ejercicio ficticio',estudio:{bpm:96,avance:{status:'pending',updatedAt:1}}};
 const c={D:{temas:[song]},ui:{view:'study'},KEY:'cuenta-a',loadedStorage:true,clock:{playing:false},$,clone:x=>JSON.parse(JSON.stringify(x)),current:()=>song,toast:x=>events.push(x),pauseMetro(){events.push('pause')},Event:class{constructor(type){this.type=type}},window:{MetriqaSongProgress:progress,dispatchEvent:e=>events.push(e.type)},save(notify,cb){events.push(['save',notify]);complete=cb}};
 vm.runInNewContext(source,c);c.renderHomeV2=()=>events.push('render');
 return {c,song,$,events,finish:ok=>complete(ok)};
}
test('solo avisa a la sincronización después de confirmar el guardado local',()=>{
 const h=harness();h.c.openSongProgressV3('demo');h.$('song-progress-value').value='ready';h.c.saveSongProgressV3();
 assert.equal(h.$('song-progress-save').disabled,true);assert.ok(!h.events.includes('kernnel-change'));
 h.finish(true);assert.ok(h.events.includes('kernnel-change'));assert.ok(h.events.includes('close'));assert.equal(progress.read(h.song).status,'ready');assert.equal(h.song.estudio.bpm,96);
});
test('si falla el guardado conserva el estado previo y deja corregirlo sin avisar a la nube',()=>{
 const h=harness();h.c.openSongProgressV3('demo');h.$('song-progress-value').value='ready';h.c.saveSongProgressV3();h.finish(false);
 assert.equal(progress.read(h.song).status,'pending');assert.equal(h.$('song-progress-save').disabled,false);assert.match(h.$('song-progress-status').textContent,/No se pudo guardar/);assert.ok(!h.events.includes('kernnel-change'));assert.ok(!h.events.includes('close'));
});
test('un diálogo de otra cuenta no puede guardar el avance',()=>{
 const h=harness();h.c.openSongProgressV3('demo');h.c.KEY='cuenta-b';h.$('song-progress-value').value='ready';h.c.saveSongProgressV3();
 assert.equal(progress.read(h.song).status,'pending');assert.match(h.$('song-progress-status').textContent,/sesión cambió/);assert.ok(!h.events.some(Array.isArray));
});
test('una respuesta tardía no notifica cambios a otra cuenta ni cambia su canción',()=>{
 const h=harness();h.c.openSongProgressV3('demo');h.$('song-progress-value').value='ready';h.c.saveSongProgressV3();
 h.c.KEY='cuenta-b';const other={id:'demo',nombre:'Otra cuenta',estudio:{bpm:110}};h.c.D.temas=[other];h.finish(true);
 assert.equal(other.estudio.avance,undefined);assert.ok(!h.events.includes('kernnel-change'));assert.ok(!h.events.includes('close'));
});
