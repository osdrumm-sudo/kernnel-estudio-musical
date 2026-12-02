/* Avance por pasajes completados. Cada sección definida es un pasaje. */
(function(root,factory){
 'use strict';const api=factory();
 if(typeof module==='object'&&module.exports)module.exports=api;
 else root.MetriqaSongProgress=api;
})(typeof globalThis!=='undefined'?globalThis:this,function(){
 'use strict';
 const validTime=value=>Number.isSafeInteger(value)&&value>0;
 function passages(song){
  const count=Array.isArray(song?.notas)?song.notas.length:0,seen=new Set(),result=[];
  for(const [index,section] of (Array.isArray(song?.secciones)?song.secciones:[]).entries()){
   if(!section||!Number.isInteger(section.desde)||!Number.isInteger(section.hasta)||section.desde<1||section.hasta<section.desde||section.hasta>count)continue;
   const id=typeof section.id==='string'&&section.id?section.id:'position-'+index;
   const key=JSON.stringify(['section',id,section.desde,section.hasta]);
   if(seen.has(key))continue;seen.add(key);
   result.push({key,name:String(section.nombre||'Pasaje '+(index+1)),start:section.desde,end:section.hasta});
  }
  return result;
 }
 function read(song){
  const data=song?.estudio?.avance,stored=data?.schemaVersion===2&&data.completados&&typeof data.completados==='object'?data.completados:{};
  const list=passages(song).map(p=>({...p,completed:validTime(stored[p.key]),completedAt:validTime(stored[p.key])?stored[p.key]:null}));
  const total=list.length,completed=list.filter(p=>p.completed).length;
  const percent=total?(completed===total?100:Math.min(99,Math.round(100*completed/total))):null;
  return {passages:list,total,completed,percent,updatedAt:validTime(data?.updatedAt)?data.updatedAt:null};
 }
 function label(song){const x=read(song);return x.total?x.completed+'/'+x.total+' pasajes · '+x.percent+'%':'Sin pasajes definidos';}
 function setCompleted(song,keys,at=Date.now()){
  if(!song||typeof song!=='object'||!Array.isArray(keys)||!validTime(at))throw Error('Avance inválido.');
  const state=read(song),allowed=new Map(state.passages.map(p=>[p.key,p]));
  if(keys.some(key=>typeof key!=='string'||!allowed.has(key)))throw Error('Los pasajes cambiaron. Cierra y vuelve a abrir el avance.');
  const completed=Object.fromEntries([...new Set(keys)].map(key=>[key,allowed.get(key).completedAt||at]));
  song.estudio={...(song.estudio||{}),avance:{schemaVersion:2,completados:completed,updatedAt:at}};
  return read(song);
 }
 function normalize(song){
  const data=song?.estudio?.avance;
  if(!data)return song;
  if(data.schemaVersion!==2){delete song.estudio.avance;return song;}
  const state=read(song);
  song.estudio.avance={schemaVersion:2,completados:Object.fromEntries(state.passages.filter(p=>p.completed).map(p=>[p.key,p.completedAt])),updatedAt:state.updatedAt};
  return song;
 }
 function summary(songs){
  const seen=new Set();let total=0,completed=0,withPassages=0;
  for(const song of songs||[]){
   const identity=song?.id||song;if(seen.has(identity))continue;seen.add(identity);
   const state=read(song);total+=state.total;completed+=state.completed;if(state.total)withPassages++;
  }
  return {total,completed,withPassages,songs:seen.size};
 }
 return Object.freeze({passages,read,label,setCompleted,normalize,summary});
});
