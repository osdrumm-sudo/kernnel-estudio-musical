'use strict';
const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),vm=require('node:vm');
const html=fs.readFileSync(path.join(__dirname,'../index.html'),'utf8');
const code=html.match(/<script>\s*('use strict';[\s\S]*?)<\/script>/)[1];
const core=require('../music-core.js');
function harness(localRaw,remoteRaw,remoteState='present'){
 const els=new Map(),writes=[],downloads=[];
 const window={MetriqaMusicCore:core,dispatchEvent(){writes.push('event')}};
 const document={getElementById(id){if(!els.has(id))els.set(id,{textContent:'',style:{},hidden:true});return els.get(id)}};
 const storage={getItem(){return localRaw},setItem(k,v){writes.push(['local',k,v])}};
 const fn=new Function('window','document','localStorage','writes','downloads','remoteRaw','remoteState',code+`
 KEY='compases-v1:qa';idbLoad=done=>done(remoteRaw,remoteState);idbSave=(payload,done)=>{writes.push(['idb',payload]);done(true)};
 initSelection=()=>{};renderAll=()=>{};toast=()=>{};downloadJSON=(v,n)=>downloads.push([v,n]);
 return {normalize,save,safeLoad,ready:()=>loadedStorage&&!recoveryBlocked,get:()=>D};
 `);
 return {api:fn(window,document,storage,writes,downloads,remoteRaw,remoteState),els,writes,downloads,window};
}
const song=()=>({id:'t1',nombre:'Ejercicio QA',notas:['',''],estudio:{meter:'4/4',bpm:120}});
const data=()=>({temas:[song()],repertorios:[{id:'r1',nombre:'Ensayo',songs:['t1']}]});
test('dos copias corruptas: no escribir, ni avisar cambio, ni iniciar sincronización; raw exportable',()=>{
 const h=harness('{roto','[incompleto');
 h.api.safeLoad(ok=>assert.equal(ok,false));assert.equal(h.api.ready(),false);
 h.api.save(true,ok=>assert.equal(ok,false));assert.deepEqual(h.writes,[]);
 h.els.get('storage-recovery-download').onclick();
 assert.equal(h.downloads[0][0].localRaw,'{roto');assert.equal(h.downloads[0][0].indexedDBRaw,'[incompleto');
});
test('copia válida más copia corrupta: tampoco sobrescribir la posible versión más reciente',()=>{
 const h=harness(JSON.stringify(data()),'no es JSON');h.api.safeLoad(ok=>assert.equal(ok,false));assert.deepEqual(h.writes,[]);
});
test('ausencia inequívoca permite una biblioteca nueva; almacenamiento desconocido no',()=>{
 const newUser=harness(null,null,'missing');newUser.api.safeLoad(ok=>assert.equal(ok,true));assert.equal(newUser.api.ready(),true);assert.equal(newUser.writes.filter(x=>Array.isArray(x)).length,2);
 const uncertain=harness(null,null,'unavailable');uncertain.api.safeLoad(ok=>assert.equal(ok,false));assert.deepEqual(uncertain.writes,[]);
});
test('IDs repetidos de canción y repertorio, vínculos duplicados y referencias inválidas son rechazados',()=>{
 const {api}=harness(null,null);let d=data();d.temas.push(song());assert.throws(()=>api.normalize(d),/duplicado/);
 d=data();d.repertorios.push({...d.repertorios[0]});assert.throws(()=>api.normalize(d),/duplicado/);
 d=data();d.repertorios[0].songs.push('t1');assert.throws(()=>api.normalize(d),/duplicadas/);
 d=data();d.repertorios[0].songs.push('pendiente');assert.throws(()=>api.normalize(d),/Referencias/);
 assert.deepEqual(api.normalize(d,{allowPendingReferences:true}).repertorios[0].songs,['t1','pendiente']);
});
test('modelo musical desconocido o con identificadores de compás duplicados es rechazado',()=>{
 const {api}=harness(null,null);let d=data();d.temas[0].musica={schemaVersion:999};assert.throws(()=>api.normalize(d),/Modelo musical/);
 d=data();d.temas[0].musica=core.create(d.temas[0]);assert.deepEqual(api.normalize(d).temas[0].musica,d.temas[0].musica);
 d.temas[0].musica.measures[1].id=d.temas[0].musica.measures[0].id;assert.throws(()=>api.normalize(d),/duplicado/);
});
test('biblioteca válida conserva modelo musical y nunca se reemplaza por fresh',()=>{
 const d=data();d.temas[0].musica=core.create(d.temas[0]);const h=harness(JSON.stringify(d),null,'missing');
 h.api.safeLoad(ok=>assert.equal(ok,true));assert.deepEqual(h.api.get().temas[0].musica,d.temas[0].musica);
 assert.equal(h.api.get().temas[0].nombre,'Ejercicio QA');
});
