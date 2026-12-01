/* Presentación pura del panel OSS. Ninguna función concede permisos. */
(function(root){'use strict';
 const resultNames=Object.freeze({pending:'Sin evaluar',passed:'Aprobado',issue:'Con incidencia',blocked:'Bloqueado',na:'No aplica'});
 function date(value){
  if(!value)return 'Sin fecha';
  const d=new Date(value.length===10?value+'T12:00:00-03:00':value);
  return Number.isNaN(d.valueOf())?'Sin fecha':d.toLocaleString('es-CL',{timeZone:'America/Santiago',...(value.length===10?{day:'2-digit',month:'2-digit',year:'numeric'}:{day:'2-digit',month:'2-digit',year:'numeric',hour:'2-digit',minute:'2-digit'})});
 }
 function progressText(p){return `${p.reviewed} de ${p.total} revisados · ${p.passed} aprobados · ${p.issue} incidencias · ${p.blocked} bloqueados · ${p.na} no aplican · ${p.pending} sin evaluar`;}
 function currentRows(reviews,catalog,version,initials,result='all',search=''){
  const answers=new Map(reviews.filter(x=>x.version===version).map(x=>[x.itemId,x]));
  const term=search.trim().toLocaleLowerCase('es');
  return catalog.forEvaluator(version,initials).map(item=>({item,answer:answers.get(item.id)||{version,itemId:item.id,result:'pending',rating:null,comment:'',updatedAt:null}}))
   .filter(x=>(result==='all'||x.answer.result===result)&&[x.item.id,x.item.title,x.answer.comment].join(' ').toLocaleLowerCase('es').includes(term));
 }
 const api=Object.freeze({date,progressText,currentRows,resultNames});
 root.KernnelAdminCore=api;if(typeof module!=='undefined'&&module.exports)module.exports=api;
})(typeof globalThis==='undefined'?window:globalThis);
