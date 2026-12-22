/* UI3 es una presentación exclusiva de una sesión de administrador validada.
   No contiene credenciales ni toca D, Firebase o las preferencias musicales. */
(function(){
 'use strict';
 const prefix='metriqa-admin-ui3-v1:', layouts=['studio','flow','pro'];
 const select=document.getElementById('ui3-layout'), root=document.documentElement;
 const control=document.getElementById('ui3-layout-control'), container=document.getElementById('ui3-overview');
 let sessionUid=null, selected=null;
 function home(){return typeof ui==='undefined'||ui.view==='home'}
 function refreshControl(){control.hidden=!sessionUid||!home()}
 function applyLayout(value){
  if(!sessionUid||!layouts.includes(value))return false;
  selected=value;root.dataset.ui3=value;select.value=value;
  try{localStorage.setItem(prefix+sessionUid,value)}catch(e){}
  measureTransport();return true;
 }
 function setLayout(value){return home()&&applyLayout(value)}
 function measureTransport(){
  if(!sessionUid)return;
  const bar=document.querySelector('.transport'), h=bar?.getBoundingClientRect().height;
  if(h>0)root.style.setProperty('--ui3-transport-offset',Math.ceil(h+14)+'px');
 }
 function renderOverview(){
  if(!sessionUid)return;
  const t=current();
  const total=D.temas.reduce((sum,s)=>sum+(Number(s.estudio?.completedStudies)||0),0);
  const stats=mk('div',{class:'ui3-stats'},[
   ...[['Repertorios',D.repertorios.length],['Canciones',D.temas.length],['Estudios completos',total]].map(([label,value])=>mk('div',{class:'ui3-stat'},[mk('small',{text:label}),mk('strong',{text:String(value)})]))
  ]);
  const continueCard=mk('div',{class:'ui3-continue'},[
   mk('div',{class:'ui3-continue-copy'},[mk('small',{text:t?'Continúa estudiando':'Tu biblioteca'}),mk('h3',{text:t?t.nombre:'Crea tu primer repertorio'}),mk('p',{text:t?songStudySummaryV2(t)[0]:'Organiza tus temas y practica a tu ritmo.'})]),
   button(t?'▶ Estudiar':'Crear repertorio',()=>{if(!sessionUid)return;if(t)chooseSongV2(t.id,'study',originForSongV2(t.id));else document.getElementById('home-repertoire-name').focus()},'primary')
  ]);
  container.replaceChildren(continueCard,stats);
 }
 function revoke(){
  sessionUid=null;selected=null;delete root.dataset.ui3;
  root.style.removeProperty('--ui3-transport-offset');control.hidden=true;container.hidden=true;container.replaceChildren();
  select.value='studio';
 }
 function authorize(uid){
  if(typeof uid!=='string'||!uid)return false;
  sessionUid=uid;let value='studio';
  try{value=localStorage.getItem(prefix+uid)||value}catch(e){}
  if(!layouts.includes(value))value='studio';
  refreshControl();container.hidden=false;applyLayout(value);renderOverview();return true;
 }
 revoke();
 select.addEventListener('change',()=>setLayout(select.value));
 if(typeof ResizeObserver==='function')new ResizeObserver(measureTransport).observe(document.querySelector('.transport'));
 window.addEventListener('resize',measureTransport);
 window.MetriqaLayout=Object.freeze({authorize,revoke,setLayout,refreshControl,renderOverview,measureTransport,enabled:()=>sessionUid!==null,selected:()=>selected});
})();
