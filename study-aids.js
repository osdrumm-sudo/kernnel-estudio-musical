/* Preferencias de visualización de Estudio. No alteran las notas ni el reloj. */
(function(root){
 'use strict';
 const kinds=['notes','sketch'];
 const count=t=>Array.isArray(t?.notas)?t.notas.length:0;
 const valid=(t,n)=>Number.isInteger(n)&&n>=1&&n<=count(t);
 function visible(t,n,kind){
  if(!kinds.includes(kind)||!valid(t,n))return true;
  const p=t.estudio?.studyAids?.[kind];
  const v=p?.measures?.[String(n)];
  return typeof v==='boolean'?v:p?.default!==false;
 }
 function range(t,scope,n){
  if(!count(t))return null;
  if(scope==='song')return {from:1,to:count(t),label:'Tema completo'};
  if(!valid(t,n))return null;
  if(scope==='measure')return {from:n,to:n,label:'Compás '+n};
  if(scope==='section'){
   const s=(t.secciones||[]).find(s=>valid(t,s.desde)&&valid(t,s.hasta)&&s.desde<=n&&n<=s.hasta);
   if(s)return {from:s.desde,to:s.hasta,label:s.nombre+' · '+s.desde+'–'+s.hasta};
  }
  return null;
 }
 function status(t,r,kind){
  if(!r)return 'hidden';
  let shows=0;
  for(let n=r.from;n<=r.to;n++)if(visible(t,n,kind))shows++;
  return shows===0?'hidden':shows===r.to-r.from+1?'visible':'mixed';
 }
 function set(t,scope,n,kind,show){
  const r=range(t,scope,n);
  if(!r||!kinds.includes(kind)||typeof show!=='boolean')return false;
  const old=t.estudio?.studyAids?.[kind],def=old?.default!==false;
  const measures={};
  if(scope!=='song'){
   for(let i=1;i<=count(t);i++){
    const v=i>=r.from&&i<=r.to?show:visible(t,i,kind);
    if(v!==def)measures[i]=v;
   }
  }
  t.estudio??={};
  t.estudio.studyAids={...t.estudio.studyAids,[kind]:{default:scope==='song'?show:def,measures}};
  return true;
 }
 function trim(t,total){
  for(const kind of kinds){const p=t.estudio?.studyAids?.[kind];if(p?.measures)for(const k of Object.keys(p.measures))if(!/^\d+$/.test(k)||Number(k)>total)delete p.measures[k]}
 }
 const core={visible,range,status,set,trim};
 if(typeof module!=='undefined'&&module.exports){module.exports=core;return}
 const el=id=>document.getElementById(id);
 const ids={notes:'study-aid-notes',sketch:'study-aid-sketch'};
 let target=null,scope='song',anchor=1;
 function selected(){return target===current()&&ui.study&&loadedStorage&&!document.body.classList.contains('auth-locked')?range(target,scope,anchor):null}
 function refresh(){
  const r=selected(),sketchAvailable=!!(root.MetriqaSketchVisual?.enabled?.()||root.MetriqaMusic);
  el('study-aid-sketch-row').hidden=!sketchAvailable;
  for(const kind of kinds){
   const input=el(ids[kind]),state=status(target,r,kind);
   input.disabled=!r||(kind==='sketch'&&!sketchAvailable);
   input.checked=state==='visible';input.indeterminate=state==='mixed';
  }
 }
 function open(){
  target=ui.study?current():null;
  anchor=clock.visualMeasure||clock.playStart||1;
  scope='song';
  const select=el('study-aid-scope');select.replaceChildren();
  for(const key of ['song','section','measure']){
   const r=range(target,key,anchor);if(!r)continue;
   const option=document.createElement('option');option.value=key;option.textContent=r.label;select.append(option);
  }
  select.value=scope;select.disabled=!target;refresh();
 }
 function update(){
  const t=ui.study?current():null;
  document.body.classList.toggle('study-sketch-hidden',!!t&&!visible(t,clock.visualMeasure||clock.playStart||1,'sketch'));
 }
 function change(kind,show){
  if(!selected()||sectionWritePending(target)||(kind==='sketch'&&!root.MetriqaSketchVisual?.enabled?.()&&!root.MetriqaMusic)){refresh();return}
  if(!set(target,scope,anchor,kind,show))return;
  save();
  clock.followRow=null;
  root.MetriqaSketchVisual?.reset();
  renderScore();
  refresh();update();
 }
 el('study-aid-scope').addEventListener('change',e=>{scope=e.target.value;refresh()});
 for(const kind of kinds)el(ids[kind]).addEventListener('change',e=>change(kind,e.target.checked));
 root.MetriqaStudyAids=Object.freeze({...core,open,update});
})(typeof globalThis!=='undefined'?globalThis:this);
