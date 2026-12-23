/* Demostración pública: datos ficticios, reloj musical real, sin autenticación ni biblioteca. */
(()=>{
'use strict';
const $=id=>document.getElementById(id);
const el=(tag,cls,text)=>{const node=document.createElement(tag);if(cls)node.className=cls;if(text!==undefined)node.textContent=text;return node};
const sections=[
 {name:'INTRO',from:1,to:2,color:'#42bdb1'},
 {name:'VERSO 1',from:3,to:4,color:'#7499de'},
 {name:'PRE-CORO',from:5,to:6,color:'#e7b66a'},
 {name:'CORO',from:7,to:8,color:'#d77e89'}
];
const original=112;
const notes=['Entrada de guitarra','Mantener el pulso','','Aumentar intensidad','Preparar el corte','Entrar juntos al coro','Abrir el hi-hat','Cierre'];
const pulseNotes={6:'Pulso 4: corte de la banda',8:'Pulso 4: cierre'};
const song={notas:notes,estudio:{meter:'4/4',bpm:original,accents:[1]}};
const NOTE4='<svg viewBox="0 0 20 30" aria-hidden="true"><ellipse cx="7" cy="24" rx="6" ry="4.3" transform="rotate(-20 7 24)"/><line x1="12.4" y1="22.5" x2="12.4" y2="3" stroke-width="1.6"/></svg>';
const measures=[],dots=[],sectionButtons=[],shown=notes.map(()=>true);
let bpm=original,selected=1,loop=null,plan=null,phase='idle',audio,anchor=0,offset=0,scheduled=0,frame,queue,token=0,stopArmed=false,voices=new Set(),popup=null,aidAnchor=1,lastVisual='';
let g=document.querySelector('.brand canvas').getContext('2d');g.strokeStyle='#fff8ee';g.lineWidth=8;
for(const y of [22,45,68]){g.beginPath();g.moveTo(4,y);g.bezierCurveTo(39,y-28,76,y+28,116,y-4);g.stroke()}
g=document.querySelector('.wave').getContext('2d');g.lineWidth=1.3;g.shadowColor='#ff9828';g.shadowBlur=10;
for(let i=0;i<46;i++){g.strokeStyle='rgba(255,169,66,'+(.11+.7*(i%11===0))+')';g.beginPath();for(let x=0;x<1800;x+=3)g.lineTo(x,257+Math.sin(x/84+i*.045)*Math.cos(x/191+i*.024)*118+Math.sin(x/51+i*.11)*28);g.stroke()}
const sectionAt=n=>sections.find(s=>s.from<=n&&n<=s.to);
for(let n=1;n<=notes.length;n++){
 const section=sectionAt(n),m=el('div','demo-measure');m.tabIndex=0;m.setAttribute('role','button');m.setAttribute('aria-label','Reproducir desde el compás '+n);m.dataset.measure=n;
 m.style.setProperty('--section',section.color);
 const header=el('div','demo-measure-header');header.append(el('b','',String(n)));m.append(header);
 const strip=el('div','demo-section');strip.append(el('i'),el('span','',section.name));m.append(strip);
 const beats=el('div','demo-beats'),items=[];
 for(let k=0;k<4;k++){const beat=el('div','demo-beat'+(pulseNotes[n]&&k===3?' accented':''));beat.innerHTML=NOTE4;beats.append(beat);items.push(beat)}
 const cursor=el('span','demo-cursor');cursor.hidden=true;cursor.setAttribute('aria-hidden','true');beats.append(cursor);m.append(beats);
 const annotations=el('div','demo-annotations');annotations.setAttribute('aria-label','Anotaciones del compás '+n);
 if(notes[n-1])annotations.append(el('p','',notes[n-1]));
 if(pulseNotes[n]){const p=el('p');p.append(el('strong','','Pulso 4: '),document.createTextNode(pulseNotes[n].split(': ')[1]));annotations.append(p)}
 annotations.hidden=!annotations.childElementCount;m.append(annotations);
 m.onclick=e=>{if(!e.target.closest('.demo-annotations'))jump(n)};
 m.onkeydown=e=>{if(e.target===m&&(e.key==='Enter'||e.key===' ')){e.preventDefault();jump(n)}};
 $('demo-score-grid').append(m);measures.push({m,items,cursor,annotations});
}
for(let i=0;i<4;i++){const dot=el('span','demo-dot');dot.title='Pulso '+(i+1);$('demo-dots').append(dot);dots.push(dot)}
for(const s of sections){const b=el('button','',s.name+' · '+s.from+'–'+s.to);b.type='button';b.style.setProperty('--section',s.color);b.onclick=()=>jump(s.from);$('demo-section-list').append(b);sectionButtons.push(b)}
const status=text=>{if($('demo-status').textContent!==text)$('demo-status').textContent=text};
function paintControls(){
 $('play').textContent=phase==='starting'?'Activando audio…':phase==='playing'?'Ⅱ Pausar':phase==='paused'?'▶ Reanudar':'▶ Reproducir';
 $('play').disabled=phase==='starting';
 $('try').textContent=phase==='playing'?'Pausar demo Ⅱ':'Probar demo ▷';
 $('try').disabled=phase==='starting';
 $('tempo').textContent=bpm+' BPM';$('demo-bpm-meta').textContent=bpm+' BPM de práctica';$('reset-tempo').disabled=bpm===original;
 $('loop').textContent=loop?'Loop: '+loop.from+'–'+loop.to:'Loop';$('loop').setAttribute('aria-pressed',String(!!loop));
 const section=sectionAt(selected),repeat=!!loop&&loop.from===section.from&&loop.to===section.to;
 $('demo-repeat').setAttribute('aria-pressed',String(repeat));$('demo-repeat').textContent=repeat?'↻ Dejar de repetir':'↻ Repetir sección';
 sectionButtons.forEach((b,i)=>b.setAttribute('aria-current',String(sections[i]===section)));
}
function paint(pos){
 if(pos?.phase==='play')selected=pos.measureIndex+1;
 const activeBeat=pos?.phase==='count'||pos?.phase==='play'?pos.beatIndex:-1;
 const visual=selected+':'+activeBeat+':'+pos?.phase;
 if(lastVisual!==visual){
  measures.forEach(({m,items,cursor},i)=>{m.classList.toggle('is-active',i===selected-1);m.setAttribute('aria-current',String(i===selected-1));cursor.hidden=true;items.forEach((b,k)=>b.classList.toggle('is-active',pos?.phase==='play'&&i===selected-1&&k===activeBeat))});
  dots.forEach((dot,i)=>dot.classList.toggle('is-active',i===activeBeat));
  lastVisual=visual;paintControls();
 }
 const cursor=measures[selected-1].cursor;
 if(pos?.phase==='play'&&phase==='playing'){cursor.hidden=false;cursor.style.left=((pos.beatIndex+pos.progress)*25)+'%'}
 else cursor.hidden=true;
}
function silence(){
 token++;clearInterval(queue);cancelAnimationFrame(frame);
 for(const voice of voices){try{voice.stop()}catch(_){}}
 voices.clear();
}
function click(at,accent){
 const o=audio.createOscillator(),v=audio.createGain();o.frequency.value=accent?1320:880;
 v.gain.setValueAtTime(.13,at);v.gain.exponentialRampToValueAtTime(.0001,at+.045);
 o.connect(v);v.connect(audio.destination);voices.add(o);o.onended=()=>{voices.delete(o);o.disconnect();v.disconnect()};
 o.start(at);o.stop(at+.05);
}
const elapsed=()=>Math.max(0,audio.currentTime-anchor);
function schedule(){
 if(phase!=='playing')return;
 const now=elapsed(),until=now+.12;
 for(const event of plan.eventsBetween(Math.max(scheduled,now-.018),until))click(Math.max(audio.currentTime,anchor+event.seconds),event.accent);
 scheduled=Math.max(scheduled,until);
}
function renderFrame(){
 if(phase!=='playing')return;
 const pos=plan.positionAt(elapsed());
 if(pos.phase==='finished'){silence();phase='idle';plan=null;selected=1;stopArmed=false;paint();paintControls();status('Estudio completo · listo para practicar');return}
 paint(pos);
 status(pos.phase==='count'?'Cuenta de entrada · '+(pos.beatIndex+1)+'/4':'Compás '+selected+' · Pulso '+(pos.beatIndex+1));
 frame=requestAnimationFrame(renderFrame);
}
function run(at){
 phase='playing';stopArmed=false;anchor=audio.currentTime-at;scheduled=at;
 paintControls();schedule();queue=setInterval(schedule,25);renderFrame();
}
function build(start=selected){
 if(loop&&(start<loop.from||start>loop.to))start=loop.from;
 // Las selecciones de compás y el Play utilizan una cuenta de entrada de un compás.
 return MetriqaMusicalClock.createPlan(song,{bpm,startMeasureIndex:start-1,endMeasureIndex:(loop?.to||notes.length)-1,loop:!!loop,countInMeasures:1});
}
function stop(reset=false){
 if(phase==='playing'&&plan)paint(plan.positionAt(elapsed()));
 silence();phase='idle';plan=null;offset=0;
 if(reset||stopArmed){selected=1;loop=null;stopArmed=false;status('Listo para practicar')}
 else{stopArmed=true;status('Detenido · pulsa Detener otra vez para volver al compás 1')}
 paint();paintControls();
}
async function start(){
 if(phase==='starting'||phase==='playing')return;
 const resume=phase==='paused'&&plan;silence();const mine=token;phase='starting';paintControls();status('Activando audio…');
 try{
  MetriqaMetronomeAudio.configureSession(navigator);
  if(!audio||audio.state==='closed'){
   const Audio=window.AudioContext||window.webkitAudioContext;if(!Audio)throw Error('Audio no disponible');
   audio=new Audio();
   audio.addEventListener('statechange',()=>{if(audio.state!=='running'&&phase==='playing')pause()});
  }
  await MetriqaMetronomeAudio.activate(audio);
  if(mine!==token)return;
  if(!resume){plan=build();offset=0}
  run(offset);
 }catch(e){if(mine!==token)return;silence();phase='idle';plan=null;paint();paintControls();status('No se pudo activar el audio. Pulsa Reproducir para reintentar.')}
}
function pause(){
 if(phase!=='playing')return;
 offset=elapsed();const pos=plan.positionAt(offset);silence();phase='paused';paint(pos);paintControls();status('En pausa · pulsa Reanudar para continuar');
}
function jump(n){
 silence();phase='idle';plan=null;offset=0;stopArmed=false;selected=n;
 // El toque comienza exactamente en el compás solicitado; libera un loop incompatible.
 if(loop&&n!==loop.from)loop=null;
 closePopup();paint();paintControls();start();
}
function setTempo(value){
 const next=Number(value);if(!Number.isFinite(next)||next<30||next>300)return;
 const old=bpm;bpm=Math.round(next*100)/100;
 if(plan&&old!==bpm&&(phase==='playing'||phase==='paused')){
  const running=phase==='playing',passed=running?elapsed():offset,previous=plan,pos=previous.positionAt(passed);
  // Conserva el instante musical al cambiar BPM, igual que Estudio.
  const newPlan=build(previous.measures.find(m=>m.startTick===previous.startTick).index+1);
  offset=pos.phase==='count'?passed/previous.countSeconds*newPlan.countSeconds:pos.phase==='play'?newPlan.countSeconds+pos.cycle*newPlan.playSeconds+newPlan.secondsAtTick(pos.tick)-newPlan.startSeconds:newPlan.totalSeconds;
  silence();plan=newPlan;
  if(running)run(offset);else{paint(plan.positionAt(offset));paintControls()}
 }else paintControls();
}
function setLoop(range){
 const running=phase==='playing'||phase==='starting';
 silence();phase='idle';plan=null;offset=0;stopArmed=false;loop=range;
 if(range)selected=range.from;
 paint();paintControls();status(range?'Loop preparado · compases '+range.from+'–'+range.to:'Tema completo');
 if(running)start();
}
function closePopup(restore=false){if(!popup)return;const {panel,button}=popup;panel.hidden=true;button.setAttribute('aria-expanded','false');popup=null;if(restore)button.focus()}
function positionPopup(){
 if(!popup)return;
 const {panel,button}=popup,v=window.visualViewport,r=button.getBoundingClientRect(),left=v?.offsetLeft||0,top=v?.offsetTop||0,w=v?.width||innerWidth,h=v?.height||innerHeight;
 if(r.bottom<top||r.top>top+h){closePopup();return}
 panel.style.width=Math.max(0,Math.min(350,w-24))+'px';
 panel.style.maxHeight=Math.max(0,h-24)+'px';
 const below=top+h-r.bottom-12,above=r.top-top-12,height=panel.getBoundingClientRect().height;
 const useBelow=below>=height||below>=above;
 panel.style.maxHeight=Math.max(0,useBelow?below:above)+'px';
 panel.style.left=Math.max(left+12,Math.min(r.right-panel.offsetWidth,left+w-panel.offsetWidth-12))+'px';
 panel.style.top=(useBelow?r.bottom+6:Math.max(top+12,r.top-panel.offsetHeight-6))+'px';
}
function togglePopup(panelId,buttonId){
 const panel=$(panelId),button=$(buttonId);if(popup?.panel===panel){closePopup(true);return}
 closePopup();popup={panel,button};panel.hidden=false;button.setAttribute('aria-expanded','true');panel.scrollTop=0;positionPopup();
}
function scopeRange(){
 const key=$('demo-aid-scope').value,section=sectionAt(aidAnchor);
 return key==='measure'?[aidAnchor,aidAnchor]:key==='section'?[section.from,section.to]:[1,notes.length];
}
function refreshAids(){
 const [from,to]=scopeRange(),subset=shown.slice(from-1,to),input=$('demo-aid-notes');input.checked=subset.every(Boolean);input.indeterminate=subset.some(Boolean)&&!input.checked;
}
$('demo-menu-toggle').onclick=()=>{
 if(!popup||popup.panel!==$('demo-menu')){
  aidAnchor=selected;const section=sectionAt(selected);$('demo-aid-scope').replaceChildren();
  for(const [key,label] of [['song','Tema completo'],['section',section.name+' · '+section.from+'–'+section.to],['measure','Compás '+selected]]){const option=el('option','',label);option.value=key;$('demo-aid-scope').append(option)}
  refreshAids();
 }
 togglePopup('demo-menu','demo-menu-toggle');
};
$('demo-sections-toggle').onclick=()=>togglePopup('demo-sections','demo-sections-toggle');
$('demo-aid-scope').onchange=refreshAids;
$('demo-aid-notes').onchange=e=>{const [from,to]=scopeRange();for(let i=from-1;i<to;i++){shown[i]=e.target.checked;measures[i].annotations.hidden=!shown[i]||!measures[i].annotations.childElementCount}refreshAids()};
$('demo-repeat').onclick=()=>{const s=sectionAt(selected);setLoop(loop?.from===s.from&&loop?.to===s.to?null:{from:s.from,to:s.to});closePopup(true)};
document.addEventListener('pointerdown',e=>{if(popup&&!popup.panel.contains(e.target)&&!popup.button.contains(e.target))closePopup()});
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&popup)closePopup(true)});
window.addEventListener('resize',positionPopup);window.addEventListener('scroll',positionPopup,{passive:true});window.visualViewport?.addEventListener('resize',positionPopup);window.visualViewport?.addEventListener('scroll',positionPopup);
$('play').onclick=()=>phase==='playing'?pause():start();$('stop').onclick=()=>stop();
$('plus').onclick=()=>setTempo(Math.min(300,bpm+1));$('minus').onclick=()=>setTempo(Math.max(30,bpm-1));$('reset-tempo').onclick=()=>setTempo(original);
$('tempo').onclick=()=>{closePopup();$('demo-bpm-number').value=bpm;$('demo-bpm-dialog').showModal()};
$('demo-bpm-form').onsubmit=e=>{e.preventDefault();setTempo($('demo-bpm-number').value);$('demo-bpm-dialog').close()};
$('loop').onclick=()=>{closePopup();$('demo-loop-start').value=loop?.from||sectionAt(selected).from;$('demo-loop-end').value=loop?.to||sectionAt(selected).to;$('demo-loop-error').hidden=true;$('demo-loop-dialog').showModal()};
$('demo-loop-form').onsubmit=e=>{e.preventDefault();const from=+$('demo-loop-start').value,to=+$('demo-loop-end').value;if(from>to){$('demo-loop-error').hidden=false;return}setLoop({from,to});$('demo-loop-dialog').close()};
$('demo-loop-off').onclick=()=>{setLoop(null);$('demo-loop-dialog').close()};
document.querySelectorAll('[data-close]').forEach(b=>b.onclick=()=>$(b.dataset.close).close());
function reveal(){$('demo').scrollIntoView({block:'center'})}
$('try').onclick=()=>{reveal();$('play').click()};
document.querySelectorAll('[data-goal]').forEach((b,i)=>b.onclick=()=>{silence();phase='idle';plan=null;selected=i===1?5:1;loop=i===1?{from:5,to:6}:null;setTempo([80,96,112][i]);paint();reveal();start()});
document.addEventListener('visibilitychange',()=>{if(document.hidden)stop(true)});window.addEventListener('pagehide',()=>stop(true));
paint();paintControls();
})();
