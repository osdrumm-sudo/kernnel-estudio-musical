/* Metriqa UI3: una presentación, tres diseños. No cambia datos musicales ni reproducción. */
(function(){
 'use strict';
 const key='metriqa-ui-layout-v1', layouts=['studio','flow','pro'];
 const select=document.getElementById('ui3-layout'), root=document.documentElement;
 function setLayout(value){
  if(!layouts.includes(value))value='studio';
  root.dataset.ui3=value;select.value=value;
  try{localStorage.setItem(key,value)}catch(e){}
  measureTransport();
 }
 function measureTransport(){
  const bar=document.querySelector('.transport'), h=bar?.getBoundingClientRect().height;
  if(h>0)root.style.setProperty('--ui3-transport-offset',Math.ceil(h+14)+'px');
 }
 function renderOverview(){
  const container=document.getElementById('ui3-overview');if(!container)return;
  const t=current();
  const total=D.temas.reduce((sum,s)=>sum+(Number(s.estudio?.completedStudies)||0),0);
  const stats=mk('div',{class:'ui3-stats'},[
   ...[['Repertorios',D.repertorios.length],['Canciones',D.temas.length],['Estudios completos',total]].map(([label,value])=>mk('div',{class:'ui3-stat'},[mk('small',{text:label}),mk('strong',{text:String(value)})]))
  ]);
  const continueCard=mk('div',{class:'ui3-continue'},[
   mk('div',{class:'ui3-continue-copy'},[mk('small',{text:t?'Continúa estudiando':'Tu biblioteca'}),mk('h3',{text:t?t.nombre:'Crea tu primer repertorio'}),mk('p',{text:t?songStudySummaryV2(t)[0]:'Organiza tus temas y practica a tu ritmo.'})]),
   button(t?'▶ Estudiar':'Crear repertorio',()=>{if(t)chooseSongV2(t.id,'study',originForSongV2(t.id));else document.getElementById('home-repertoire-name').focus()},'primary')
  ]);
  container.replaceChildren(continueCard,stats);
 }
 let selected='studio';try{selected=localStorage.getItem(key)||selected}catch(e){}
 setLayout(selected);
 select.addEventListener('change',()=>setLayout(select.value));
 if(typeof ResizeObserver==='function')new ResizeObserver(measureTransport).observe(document.querySelector('.transport'));
 window.addEventListener('resize',measureTransport);
 window.MetriqaLayout=Object.freeze({setLayout,renderOverview,measureTransport});
 if(typeof D!=='undefined')renderOverview();
})();
