'use strict';
const test=require('node:test'),assert=require('node:assert/strict');
const progress=require('../song-progress.js'),sync=require('../sync-core.js');
const fixture=()=>({id:'demo',nombre:'Ejercicio ficticio',notas:['Entrada','','','Final'],secciones:[{id:'a',nombre:'Entrada',desde:1,hasta:2},{id:'b',nombre:'Final',desde:3,hasta:4}],estudio:{bpm:96,last:{start:1,end:4,loop:true}}});
const first=s=>progress.passages(s)[0].key;
test('una canción previa empieza con cero pasajes completados sin modificar sus datos',()=>{
 const song=fixture(),before=JSON.stringify(song);assert.equal(progress.read(song).completed,0);assert.equal(progress.read(song).total,2);assert.equal(progress.read(song).percent,0);assert.equal(JSON.stringify(song),before);
});
test('cuenta pasajes y calcula el porcentaje por cantidad, no por tiempo de reproducción',()=>{
 const song=fixture();progress.setCompleted(song,[first(song)],1000);
 assert.equal(progress.read(song).completed,1);assert.equal(progress.read(song).percent,50);assert.equal(progress.label(song),'1/2 pasajes · 50%');
 progress.setCompleted(song,progress.passages(song).map(p=>p.key),2000);assert.equal(progress.read(song).percent,100);
});
test('el avance persiste en JSON sin alterar los datos musicales y puede desmarcarse',()=>{
 const song=fixture();progress.setCompleted(song,[first(song)],1000);const restored=JSON.parse(JSON.stringify(song));progress.normalize(restored);
 assert.equal(progress.read(restored).completed,1);assert.equal(restored.estudio.bpm,96);assert.equal(restored.estudio.last.loop,true);assert.equal(restored.notas[3],'Final');
 progress.setCompleted(restored,[],2000);assert.equal(progress.read(restored).completed,0);
});
test('no inventa porcentajes ni una práctica completa si no hay secciones definidas',()=>{
 const song=fixture();song.secciones=[];assert.equal(progress.read(song).total,0);assert.equal(progress.read(song).percent,null);assert.equal(progress.label(song),'Sin pasajes definidos');
});
test('renombrar un pasaje conserva su avance; cambiar sus compases requiere revisarlo',()=>{
 const song=fixture();progress.setCompleted(song,[first(song)],1000);song.secciones[0].nombre='Nuevo nombre';assert.equal(progress.read(song).completed,1);
 song.secciones[0].hasta=3;assert.equal(progress.read(song).completed,0);progress.normalize(song);assert.equal(Object.keys(song.estudio.avance.completados).length,0);
});
test('eliminar y agregar pasajes actualiza el total sin otorgar avances nuevos',()=>{
 const song=fixture();progress.setCompleted(song,[first(song)],1000);song.secciones.push({id:'c',nombre:'Otro',desde:2,hasta:3});assert.equal(progress.read(song).percent,33);
 song.secciones= song.secciones.filter(p=>p.id!=='a');assert.equal(progress.read(song).total,2);assert.equal(progress.read(song).completed,0);
});
test('rechaza pasajes inexistentes o fechas inválidas sin modificar datos',()=>{
 const song=fixture(),before=JSON.stringify(song);assert.throws(()=>progress.setCompleted(song,['no-existe'],1000));assert.throws(()=>progress.setCompleted(song,[first(song)],NaN));assert.throws(()=>progress.setCompleted(song,null,1000));assert.equal(JSON.stringify(song),before);
});
test('un estado manual antiguo no se convierte en pasajes aprobados',()=>{
 const song=fixture();song.estudio.avance={status:'ready',updatedAt:1000};progress.normalize(song);assert.equal(progress.read(song).completed,0);assert.equal(song.estudio.bpm,96);
});
test('fechas de pasajes completados permanecen al guardar otro pasaje',()=>{
 const song=fixture(),keys=progress.passages(song).map(p=>p.key);progress.setCompleted(song,[keys[0]],1000);progress.setCompleted(song,keys,2000);
 assert.deepEqual(progress.read(song).passages.map(p=>p.completedAt),[1000,2000]);
});
test('el resumen cuenta la biblioteca una sola vez aunque se repita en repertorios',()=>{
 const a=fixture(),b=fixture();b.id='b';progress.setCompleted(a,[first(a)],1000);
 assert.deepEqual(progress.summary([a,b,a]),{total:4,completed:1,withPassages:2,songs:2});
});
test('no muestra 100% mientras queda un pasaje pendiente',()=>{
 const song=fixture();song.secciones=Array.from({length:256},(_,i)=>({id:'p'+i,nombre:'Pasaje',desde:1,hasta:1}));const keys=progress.passages(song).slice(0,255).map(p=>p.key);progress.setCompleted(song,keys,1000);assert.equal(progress.read(song).percent,99);
});
test('la sincronización detecta el avance por pasajes sin cambiar otra canción',async()=>{
 const song=fixture(),original=await sync.describe({temas:[song],repertorios:[]});progress.setCompleted(song,[first(song)],1000);const changed=await sync.describe({temas:[song],repertorios:[]});assert.notEqual(original['temas~demo'].hash,changed['temas~demo'].hash);
 const other={id:'b',nombre:'Otro ejercicio',notas:['']},data={temas:[song,other],repertorios:[]};const applied=sync.apply(data,data,[{key:'temas~demo',kind:'temas',id:'demo',value:JSON.parse(JSON.stringify(song))}],{});assert.equal(progress.read(applied.temas[0]).completed,1);assert.equal(applied.temas[1].id,'b');
});
