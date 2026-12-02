/* Guías de revisión comunes al formulario por enlace y al portal anterior. */
(function(root){
 'use strict';
 const kinds={app:'Prueba funcional',planned:'Pendiente de entregar en pruebas',partial:'Función disponible parcialmente',technical:'Requiere revisión técnica o administrativa',portal:'Se revisa en este formulario'};
 function searchText(item){
  const g=item.review;
  return [item.id,item.title,item.criteria,item.group,item.priority,g.where,g.preparation,...g.steps,g.note]
   .join(' ').toLocaleLowerCase('es');
 }
 function render(item,doc){
  const g=item.review;
  const node=(tag,cls,text)=>{const e=doc.createElement(tag);if(cls)e.className=cls;if(text!==undefined)e.textContent=text;return e};
  const section=node('section','review-guide');
  section.setAttribute('aria-label','Cómo revisar '+item.title);
  section.dataset.itemId=item.id;
  section.append(node('p','review-kind review-kind-'+g.kind,kinds[g.kind]));
  section.append(node('strong','review-label','Dónde encontrarlo'),node('p','review-location',g.where));
  section.append(node('strong','review-label','Antes de empezar'),node('p','review-preparation',g.preparation));
  section.append(node('strong','review-label','Cómo revisarlo'));
  const steps=node('ol','review-steps');
  for(const step of g.steps)steps.append(node('li','',step));
  section.append(steps,node('strong','review-label','Resultado esperado'),node('p','review-expected',item.criteria));
  if(g.note)section.append(node('p','review-availability',g.note));
  return section;
 }
 const api=Object.freeze({render,searchText});
 root.KernnelEvalReviewUI=api;
 if(typeof module!=='undefined'&&module.exports)module.exports=api;
})(typeof globalThis==='undefined'?window:globalThis);
