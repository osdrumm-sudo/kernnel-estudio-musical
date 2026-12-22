/* Controles de Estudio. El único reloj es el del metrónomo de la canción. */
window.MetriqaStudyScore=(()=>{
 let key=null,sections=[],active=null,cursor=null;
 const sectionAt=n=>sections.find(s=>s.desde<=n&&n<=s.hasta);
 const repeats=s=>!!s&&clock.loop&&!clock.tickRange&&clock.playStart===s.desde&&clock.playEnd===s.hasta;
 function jump(n){
  const t=current();
  if(!ui.study||!t||clock.starting||sectionWritePending(t))return;
  const repeat=repeats(sectionAt(clock.visualMeasure||clock.playStart));
  const next=sectionAt(n);
  // El toque siempre comienza exactamente en el compás solicitado.
  if(repeat||clock.tickRange||n<clock.playStart||n>clock.playEnd){
   clock.tickRange=null;
   clock.loop=repeat&&next?.desde===n;
   clock.playEnd=clock.loop?next.hasta:t.notas.length;
   clock.playStart=n;
  }
  window.MetriqaMinimalInterface?.close();
  goToMeasure(n,{scroll:!window.MetriqaMinimalInterface?.followsMeasures()});
  return startMetro();
 }
 function toggle(){
  const t=current(),s=sectionAt(clock.visualMeasure||clock.playStart);
  if(!s||!t||clock.starting||sectionWritePending(t))return;
  const loop=!repeats(s),end=loop?s.hasta:t.notas.length;
  const old=clock.musicalPlan;
  if(old&&(clock.playing||clock.paused)){
   const elapsed=clock.paused?clock.pausedElapsed:Math.max(0,metronomeTime()-clock.audioAnchor);
   const pos=old.positionAt(elapsed);
   if(pos.phase!=='play'||pos.measureIndex+1<s.desde||pos.measureIndex+1>s.hasta)return;
   const x=setting(t);
   const plan=window.MetriqaMusicalClock.createPlan(t,{bpm:x.practiceBpm,startMeasureIndex:s.desde-1,
    endMeasureIndex:end-1,loop,countInMeasures:1});
   // Conserva el instante musical y los clics que Web Audio ya tiene en cola.
   const offset=plan.countSeconds+plan.secondsAtTick(pos.tick)-plan.startSeconds;
   clock.audioAnchor-=offset-elapsed;
   clock.scheduledUntil+=offset-elapsed;
   clock.pausedElapsed=offset;clock.musicalPlan=plan;
   clock.position=plan.positionAt(offset);clock.completedStudyCycles=0;
  }
  clock.tickRange=null;clock.playStart=s.desde;clock.playEnd=end;clock.loop=loop;
  clock.selectedMeasureStart=true;
  if(!clock.playing&&!clock.paused){clock.visualMeasure=s.desde;visualUpdate()}
  renderTransport();
 }
 function render(){
  const host=$('study-sections'),t=ui.study?current():null;
  const signature=t?JSON.stringify([t.id,t.notas.length,t.secciones]):'';
  if(key!==signature){
   key=signature;active=null;
   sections=(t?.secciones||[]).filter(s=>Number.isInteger(s.desde)&&Number.isInteger(s.hasta)&&
    s.desde>=1&&s.hasta>=s.desde&&s.hasta<=t.notas.length).sort((a,b)=>a.desde-b.desde);
   host.hidden=!sections.length;
   if(!sections.length)window.MetriqaMinimalInterface?.close();
   const row=$('study-tabs');row.replaceChildren();
   for(const s of sections){
    const label=s.nombre+' · '+s.desde+'–'+s.hasta;
    const b=mk('button',{type:'button',text:s.nombre,title:label,'aria-label':'Reproducir '+label,on:{click:()=>jump(s.desde)}});
    b.style.backgroundColor=s.color;
    row.append(b);
   }
   $('study-repeat').onclick=toggle;
  }
  update();
 }
 function update(){
  if(!ui.study||!sections.length)return;
  const s=sectionAt(clock.visualMeasure||clock.playStart);
  const repeat=$('study-repeat');
  repeat.disabled=!s||clock.starting||clock.position?.phase==='count';
  repeat.setAttribute('aria-pressed',String(repeats(s)));
  repeat.textContent=repeats(s)?'↻ Dejar de repetir':'↻ Repetir sección';
  repeat.title=s?(repeats(s)?'Dejar de repetir ':'Repetir ')+s.nombre:'Selecciona una sección';
  repeat.setAttribute('aria-label',repeat.title);
  if(active===s)return;
  active=s;
  const row=$('study-tabs');
  [...row.children].forEach((b,i)=>{
   b.setAttribute('aria-current',String(sections[i]===s));
   if(sections[i]===s){
    const r=b.getBoundingClientRect(),view=row.getBoundingClientRect();
    if(r.left<view.left||r.right>view.right)row.scrollLeft+=r.left-view.left+(r.width-view.width)/2;
   }
  });
 }
 function frame(pos,plan){
  if(!ui.study||pos?.phase!=='play'){cursor?.remove();cursor=null;return}
  const m=plan.measures[pos.measureIndex];
  if(!cursor?.isConnected||cursor.dataset.index!==String(pos.measureIndex)){
   cursor?.remove();
   const cell=$('score').querySelector('.measure[data-measure="'+(pos.measureIndex+1)+'"]');
   if(!cell)return;
   cursor=mk('span',{class:'study-cursor','aria-hidden':'true','data-index':pos.measureIndex});
   (cell.querySelector('.study-staff')||cell).append(cursor);
  }
  cursor.style.left=100*(pos.tick-m.startTick)/m.durationTicks+'%';
 }
 return {render,update,jump,frame,toggle};
})();
