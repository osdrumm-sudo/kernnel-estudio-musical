/* Avance elegido por el músico. Sin red, temporizadores ni calificación automática. */
(function(root,factory){
 'use strict';const api=factory();
 if(typeof module==='object'&&module.exports)module.exports=api;
 else root.MetriqaSongProgress=api;
})(typeof globalThis!=='undefined'?globalThis:this,function(){
 'use strict';
 const states=Object.freeze([
  Object.freeze({id:'pending',label:'Pendiente'}),
  Object.freeze({id:'practicing',label:'En práctica'}),
  Object.freeze({id:'ready',label:'Lista para ensayo'})
 ]);
 const valid=value=>states.some(s=>s.id===value);
 function read(song){
  const data=song?.estudio?.avance;
  return {status:valid(data?.status)?data.status:'pending',
   updatedAt:Number.isSafeInteger(data?.updatedAt)&&data.updatedAt>0?data.updatedAt:null};
 }
 function label(song){return states.find(s=>s.id===read(song).status).label;}
 function set(song,status,at=Date.now()){
  if(!song||typeof song!=='object'||!valid(status)||!Number.isSafeInteger(at)||at<1)throw Error('Avance inválido.');
  song.estudio={...(song.estudio||{}),avance:{status,updatedAt:at}};
  return read(song);
 }
 function normalize(song){
  if(song?.estudio?.avance){
   if(valid(song.estudio.avance.status))song.estudio.avance=read(song);
   else delete song.estudio.avance;
  }
  return song;
 }
 function summary(songs){
  const total={pending:0,practicing:0,ready:0};
  for(const song of songs||[])total[read(song).status]++;
  return {...total,total:(songs||[]).length};
 }
 return Object.freeze({states,read,label,set,normalize,summary});
});
