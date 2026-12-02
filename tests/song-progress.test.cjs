'use strict';
const test=require('node:test'),assert=require('node:assert/strict');
const progress=require('../song-progress.js');
const sync=require('../sync-core.js');
test('una canción previa empieza pendiente sin modificar sus datos',()=>{
 const song={id:'demo',nombre:'Ejercicio ficticio',notas:['Entrada'],estudio:{bpm:100}};
 const before=JSON.stringify(song);assert.equal(progress.read(song).status,'pending');
 assert.equal(progress.read(song).updatedAt,null);assert.equal(progress.label(song),'Pendiente');
 assert.equal(JSON.stringify(song),before);
});
test('el avance se conserva en la misma canción y respeta sus datos musicales',()=>{
 const song={id:'demo',notas:['Entrada','Final'],estudio:{bpm:110,last:{start:1,end:2,loop:true},sesiones:[]}};
 progress.set(song,'practicing',1000);progress.set(song,'ready',2000);
 const restored=JSON.parse(JSON.stringify(song));progress.normalize(restored);
 assert.deepEqual(progress.read(restored),{status:'ready',updatedAt:2000});
 assert.equal(restored.estudio.bpm,110);assert.equal(restored.notas.length,2);
 assert.equal(restored.estudio.last.loop,true);assert.equal(progress.label(restored),'Lista para ensayo');
});
test('el estado no cambia por leerlo y se puede volver a pendiente',()=>{
 const song={estudio:{}};progress.set(song,'ready',1000);progress.read(song);
 assert.equal(progress.read(song).status,'ready');progress.set(song,'pending',1100);
 assert.equal(progress.read(song).status,'pending');
});
test('rechaza valores imposibles sin modificar una canción válida',()=>{
 const song={estudio:{bpm:95}};const before=JSON.stringify(song);
 for(const state of ['approved',null,{},'__proto__'])assert.throws(()=>progress.set(song,state,1000));
 assert.throws(()=>progress.set(song,'ready',NaN));assert.throws(()=>progress.set(song,'ready',0));
 assert.equal(JSON.stringify(song),before);
});
test('datos importados inválidos se descartan sin borrar datos musicales',()=>{
 const song={id:'a',estudio:{bpm:120,avance:{status:'invalido',updatedAt:1000}}};
 progress.normalize(song);assert.equal(song.estudio.bpm,120);assert.equal(song.estudio.avance,undefined);
 const old={id:'b',estudio:{bpm:80}};progress.normalize(old);assert.ok(!('avance' in old.estudio));
});
test('el resumen cuenta canciones únicas de la biblioteca, no referencias de repertorios',()=>{
 const songs=[{id:'a'},{id:'b',estudio:{avance:{status:'ready',updatedAt:1000}}},{id:'c',estudio:{avance:{status:'practicing',updatedAt:1000}}}];
 assert.deepEqual(progress.summary(songs),{pending:1,practicing:1,ready:1,total:3});
});
test('la sincronización detecta el avance como cambio de su canción y conserva otra fuente',async()=>{
 const song={id:'a',nombre:'Ejercicio ficticio',notas:['']};
 const original=await sync.describe({temas:[song],repertorios:[]});progress.set(song,'ready',1000);
 const changed=await sync.describe({temas:[song],repertorios:[]});
 assert.notEqual(original['temas~a'].hash,changed['temas~a'].hash);
 const data={temas:[song,{id:'b',nombre:'Otro ejercicio',notas:['']}],repertorios:[]};
 const applied=sync.apply(data,data,[{key:'temas~a',kind:'temas',id:'a',value:JSON.parse(JSON.stringify(song))}],{});
 assert.equal(progress.read(applied.temas[0]).status,'ready');assert.equal(applied.temas[1].id,'b');
});
