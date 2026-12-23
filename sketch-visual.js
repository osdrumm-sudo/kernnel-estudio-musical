/* Metriqa Sketch Visual · piloto administrativo.
   Ayuda memoria por compás; usa los ticks del metrónomo existente.
   No genera sonido ni crea eventos de notación. */
(function(root){
'use strict';
const C=root.MetriqaMusicCore, Clock=root.MetriqaMusicalClock;
const TYPES={drums:'Batería',guitar:'Guitarra',bass:'Bajo',piano:'Piano',voice:'Voz',custom:'Personalizado'};
const COLORS=['#86aef2','#7ac7b7','#eac06c','#bb9ce4','#e598ad','#9ebe79','#df9572','#8baee3'];
const DIV=[1,2,3,4,6], STYLES={normal:'Normal',accent:'Acento',soft:'Suave',silence:'Silencio'};
const row=(id,name,i)=>({id,name,color:COLORS[i%COLORS.length]});
const strings={guitar:['Mi 4','Si 3','Sol 3','Re 3','La 2','Mi 2'],bass:['Sol 2','Re 2','La 1','Mi 1']};
const pitches=['Do','Do♯','Re','Re♯','Mi','Fa','Fa♯','Sol','Sol♯','La','La♯','Si'];
const clone=x=>JSON.parse(JSON.stringify(x)), uid=()=>Date.now().toString(36)+Math.random().toString(36).slice(2,10);
const int=Number.isSafeInteger, pitch=s=>s.instrument==='piano'||s.instrument==='voice', frets=s=>s.instrument==='guitar'||s.instrument==='bass';
function rowsFor(s,all=false){
 if(pitch(s))return (all?[6,5,4,3,2,1]:[s.octave]).flatMap(o=>pitches.map((n,i)=>row('p'+(o*12+i),n+' '+o,i)).reverse());
 return s.rows;
}
function defaultRows(type){
 if(type==='drums')return ['Crash','Ride','Hi-hat','Caja','Tom 1','Tom 2','Bombo'].map((name,i)=>row('d'+i,name,i));
 if(strings[type])return strings[type].map((n,i)=>row('s'+i,n,i));
 return ['Referencia','Entrada','Corte'].map((n,i)=>row('r'+i,n,i));
}
function meterOf(m){return m.numerator+'/'+m.denominator}
function measureAt(song,i){return Clock.measuresFor(song,120)[i]}
function base(m,type='drums'){return {version:1,meter:meterOf(m),instrument:type,title:'',note:'',division:4,octave:4,rows:defaultRows(type),events:[]}}
function bounds(s){
 try{const m=C.parseMeter(s.meter);return {len:C.durationTicks(m),pulse:C.pulseTicks(m),count:m.numerator}}catch{return null}
}
function fits(s,e,ignore=null){
 const b=bounds(s);
 return !!b&&int(e.tick)&&int(e.length)&&e.tick>=0&&e.length>0&&e.tick+e.length<=b.len&&!s.events.some(x=>x.id!==ignore&&x.row===e.row&&x.tick<e.tick+e.length&&e.tick<x.tick+x.length);
}
function valid(s){
 if(!s||s.version!==1||typeof s.meter!=='string'||!Object.prototype.hasOwnProperty.call(TYPES,s.instrument)||!bounds(s)||!DIV.includes(s.division)||!int(s.octave)||s.octave<1||s.octave>6||typeof s.title!=='string'||s.title.length>60||typeof s.note!=='string'||s.note.length>160||!Array.isArray(s.rows)||!s.rows.length||s.rows.length>12||!Array.isArray(s.events)||s.events.length>320)return false;
 if(s.rows.some(r=>!r||typeof r.id!=='string'||!/^[a-zA-Z0-9-]{1,40}$/.test(r.id)||typeof r.name!=='string'||!r.name.trim()||r.name.length>20||!COLORS.includes(r.color))||new Set(s.rows.map(r=>r.id)).size!==s.rows.length)return false;
 if(frets(s)&&s.rows.length!==(s.instrument==='guitar'?6:4))return false;
 if(s.events.some(e=>!e||typeof e.id!=='string'||e.id.length>40||!int(e.tick)||!int(e.length)||typeof e.label!=='string'||e.label.length>12||!Object.prototype.hasOwnProperty.call(STYLES,e.style)))return false;
 const ids=new Set(rowsFor(s,true).map(r=>r.id));
 return new Set(s.events.map(e=>e.id)).size===s.events.length&&s.events.every(e=>ids.has(e.row)&&fits(s,e,e.id)&&(!frets(s)||e.style==='silence'||/^(?:[0-9]|1[0-9]|2[0-4])$/.test(e.label)));
}
function trim(song,total){if(song.sketchVisual&&typeof song.sketchVisual==='object'&&!Array.isArray(song.sketchVisual)){for(const k of Object.keys(song.sketchVisual))if(Number(k)>total)delete song.sketchVisual[k];}}
const stored=(song,n)=>song?.sketchVisual&&typeof song.sketchVisual==='object'&&Object.prototype.hasOwnProperty.call(song.sketchVisual,String(n))?song.sketchVisual[n]:null;
const get=(song,n)=>{const s=stored(song,n);return valid(s)?s:null};
function contextItems(song,position,plan){
 if(!song||!position||!plan)return [];
 const lo=plan.measures.find(m=>m.startTick+m.durationTicks>plan.startTick)?.index;
 const hi=plan.measures.find(m=>m.startTick<=plan.endTick-1&&m.startTick+m.durationTicks>=plan.endTick)?.index;
 if(lo==null||hi==null)return [];
 const out=[],push=(i,role)=>{const n=i+1,s=get(song,n),m=plan.measures[i];if(s&&m&&s.meter===meterOf(m))out.push({n,role,s})};
 if(position.phase==='count'){push(lo,'count');return out}
 if(position.phase!=='play')return [];
 const i=position.measureIndex;push(i,'current');
 const next=i<hi?i+1:plan.loop?lo:null;if(next!==null&&next!==i)push(next,'next');
 return out;
}
const core={TYPES,base,bounds,rowsFor,defaultRows,fits,valid,trim,get,contextItems,meterOf};
if(typeof module!=='undefined'&&module.exports){module.exports=core;return}
if(root.MetriqaDevice?.phone)return;
let account=null,manual=null,dismissed='',contextKey='',shownSong=null,lastFrame=null,lastPlan=null,lastSong=null,draft=null,opening=null,undo=[],selected=null,dirty=false,duration=1,style='normal',fret=3,blockText='',busy=false;
const $=id=>document.getElementById(id);
const enabled=()=>!!account&&KEY==='compases-v1:'+account&&loadedStorage&&!document.body.classList.contains('auth-locked');
const active=()=>enabled()&&current()&&(ui.view==='edit'||ui.view==='study');
const playing=()=>clock.playing||clock.paused||clock.starting;
const mk=(tag,cls='',txt='')=>{const e=document.createElement(tag);e.className=cls;e.textContent=txt;return e};
const btn=(txt,fn,cls='')=>{const b=mk('button',cls,txt);b.type='button';b.onclick=fn;return b};
const field=(name,elem)=>{const l=mk('label','mqsv-field');l.append(mk('span','',name),elem);return l};
function select(options,value,fn){const el=mk('select');for(const [k,v] of options){const o=mk('option','',v);o.value=k;el.append(o)}el.value=String(value);el.onchange=()=>fn(el.value);return el}
function input(value,max,fn){const el=mk('input');el.value=value;el.maxLength=max;el.oninput=()=>fn(el.value);return el}
function say(t){$('mqsv-status').textContent=t}
const title=s=>s.title.trim()||'Ayuda memoria';
function board(s,editing=false,cursor=false){
 const b=bounds(s),count=b.count*s.division,step=b.pulse/s.division;
 const scroll=mk('div','mqsv-scroll'), grid=mk('div','mqsv-board'+(editing?' editing':' compact'));
 grid.style.setProperty('--cols',count);
 const focus=editing&&Number.isInteger(opening?.pulse)?opening.pulse:null;
 const head=mk('div','mqsv-row'), hcells=mk('div','mqsv-cells');
 head.append(mk('span','mqsv-label','Pulso'));
 for(let i=0;i<count;i++){const pos=i%s.division,lab=pos===0?String(1+Math.floor(i/s.division)):s.division===4?['','e','+','a'][pos]:s.division===2?'+':'·';const tick=mk('span','mqsv-tick'+(pos===0?' beat':''),lab);if(focus===Math.floor(i/s.division)){tick.classList.add('pulse-focus');if(pos===0)tick.setAttribute('aria-label','Pulso seleccionado '+(focus+1))}hcells.append(tick)}
 head.append(hcells);grid.append(head);
 let rs=rowsFor(s,!editing&&pitch(s));
 if(!editing){const used=new Set(s.events.map(e=>e.row)),visible=rs.filter(r=>used.has(r.id));rs=visible.length?visible:rs.slice(0,3)}
 for(const r of rs){
  const line=mk('div','mqsv-row'), label=mk('span','mqsv-label',r.name),cells=mk('div','mqsv-cells');
  label.title=r.name;label.style.color=r.color;line.append(label);
  for(let i=0;i<count;i++){
   const p=editing?btn('',()=>add(r.id,i*step),'mqsv-cell'):mk('span','mqsv-cell');
   if(i%s.division===0)p.classList.add('beat');
   if(focus===Math.floor(i/s.division))p.classList.add('pulse-focus');
   if(editing)p.setAttribute('aria-label',r.name+' · pulso '+(1+Math.floor(i/s.division))+' · subdivisión '+(1+i%s.division));cells.append(p);
  }
  for(const e of s.events.filter(e=>e.row===r.id)){
   const txt=e.style==='silence'?'—':e.label|| (e.style==='accent'?'>':'');
   const block=editing?btn(txt,()=>pick(e.id),'mqsv-block'):mk('span','mqsv-block',txt);
   block.classList.add(e.style);if(editing&&selected===e.id)block.classList.add('selected');
   block.style.setProperty('--start',100*e.tick/b.len+'%');block.style.setProperty('--span',100*e.length/b.len+'%');block.style.setProperty('--color',r.color);
   block.title=r.name+' · pulso '+(1+e.tick/b.pulse).toFixed(2)+' · '+(e.label||STYLES[e.style]);block.setAttribute('aria-label',block.title);cells.append(block);
  }
  line.append(cells);grid.append(line)
 }
 if(cursor){const c=mk('div','mqsv-cursor');c.setAttribute('aria-hidden','true');grid.append(c)}
 scroll.append(grid);return scroll;
}
function hideContext(){const box=$('mqsv-context');if(box&&!box.hidden){box.hidden=true;box.querySelector('.mqsv-cards').replaceChildren();clock.followRow=null;if(typeof studyComments!=='undefined')studyComments.reposition?.()}contextKey=''}
function renderContext(items,key){
 const box=$('mqsv-context'),cards=box.querySelector('.mqsv-cards');cards.replaceChildren();
 if(!items.length||key===dismissed){hideContext();contextKey=key;return}
 for(const {n,role,s} of items){
  const card=mk('article','mqsv-card '+role),head=mk('div','mqsv-card-head');
  head.append(mk('strong','',({current:'Ahora',next:'Próximo compás',count:'Preparación',manual:'Consulta'})[role]+' · '+n),mk('span','',TYPES[s.instrument]+' · '+s.meter));
  card.append(head,mk('div','mqsv-card-title',title(s)));if(s.note)card.append(mk('p','mqsv-note',s.note));card.append(board(s,false,role==='current'));cards.append(card)
 }
 box.hidden=false;contextKey=key;clock.followRow=null;if(typeof studyComments!=='undefined')studyComments.reposition?.();
}
function frame(position,plan){
 if(!account)return;
 if(!active()||!ui.study){manual=null;dismissed='';if(contextKey||!$('mqsv-context').hidden)hideContext();return}
 const t=current();if(shownSong!==t.id){shownSong=t.id;manual=null;dismissed='';hideContext()}
 const running=playing();if(running)manual=null;
 const frameKey=JSON.stringify([t.id,running,position?.phase,position?.measureIndex,manual]);
 if(lastFrame!==frameKey||lastPlan!==plan||lastSong!==t||!contextKey){
  lastFrame=frameKey;lastPlan=plan;lastSong=t;
  const items=(running?contextItems(t,position,plan):manual&&get(t,manual)?[{n:manual,role:'manual',s:get(t,manual)}]:[]).filter(item=>root.MetriqaStudyAids?.visible(t,item.n,'sketch')!==false);
  const key=JSON.stringify([t.id,items.map(x=>[x.n,x.role])]);
  if(key!==contextKey){if(dismissed!==key)dismissed='';renderContext(items,key)}
 }
 if(position?.phase==='play'&&plan){const c=$('mqsv-context').querySelector('.mqsv-cursor'),m=plan.measures[position.measureIndex];if(c&&m)c.style.setProperty('--pos',Math.max(0,Math.min(1,(position.tick-m.startTick)/m.durationTicks)))}
}
function reset(){manual=null;dismissed='';lastFrame=null;lastPlan=null;lastSong=null;hideContext()}
function header(song,n,study){
 if(!enabled()||!song||(study&&root.MetriqaStudyAids?.visible(song,n,'sketch')===false))return null;
 const s=get(song,n);if(!s)return null;
 const b=btn('▦ SV',()=>{
  if(!enabled()||song!==current())return;
  if(study){if(playing()){toast('Detén el metrónomo para consultar otro Sketch.');return}manual=manual===n?null:n;dismissed='';contextKey='';frame(null,null)}
  else open(song,n)
 },'mqsv-measure'+(s?' has':''));
 b.title='Sketch · '+title(s);b.setAttribute('aria-label',(study?'Consultar':'Editar')+' Sketch del compás '+n);return b
}
function canEdit(){return enabled()&&ui.view==='edit'&&opening&&current()?.id===opening.song&&KEY===opening.key&&!playing()&&!sectionWritePending(current())&&!editCheckpoint?.saving}
function openPulse(song,n,pulse){
 if(!enabled()||ui.view!=='edit'||song!==current())return false;
 open(song,n,pulse);return true;
}
function open(song,n,pulse=null){
 if(!active()||ui.view!=='edit'||song!==current()||sectionWritePending(song)||editCheckpoint?.saving||$('mqsv-dialog').open)return;
 if(playing())stopMetro();
 let m;try{m=measureAt(song,n-1)}catch{toast('No se pudo leer la métrica del compás.');return}
 if(!m)return;
 const existing=stored(song,n),s=get(song,n);
 if(existing&&!s){toast('Sketch no reconocido. Se conservará sin modificar.');return}
 if(s&&s.meter!==meterOf(m)){toast('La métrica del Sketch no coincide con este compás. Se conserva sin modificar.');return}
 opening={song:song.id,key:KEY,n,meter:meterOf(m),pulse:Number.isInteger(pulse)&&pulse>=0&&pulse<m.pulseCount?pulse:null,original:JSON.stringify(existing)};
 draft=clone(s||base(m));undo=[];selected=null;dirty=false;duration=1;style='normal';fret=3;blockText='';busy=false;
 $('mqsv-dialog').querySelectorAll('button,input,select').forEach(e=>e.disabled=false);$('mqsv-edit-board').replaceChildren();renderEditor();$('mqsv-dialog').showModal();
 const pulseStart=opening.pulse!==null?'Pulso '+(opening.pulse+1)+' seleccionado. ':'';say(pulseStart+(s?'Sketch existente.':'Toca las casillas para construir tu ayuda memoria.'));
 // Mantener visible la columna del pulso en cuadrículas anchas, sin insertar bloques.
 const origin=opening;if(typeof requestAnimationFrame==='function')requestAnimationFrame(()=>{if(opening!==origin||origin.pulse===null)return;const scroll=$('mqsv-edit-board').querySelector('.mqsv-scroll'),target=scroll?.querySelector('.pulse-focus');if(!scroll||!target)return;const a=scroll.getBoundingClientRect(),b=target.getBoundingClientRect();if(b.right>a.right||b.left<a.left)scroll.scrollLeft+=b.left-a.left-Math.min(95,a.width/3)});
}
function close(force=false){if(busy&&!force)return false;if(!force&&dirty&&!confirm('¿Descartar los cambios sin guardar del Sketch?'))return false;const d=$('mqsv-dialog');if(d?.open)d.close();draft=null;opening=null;undo=[];dirty=false;busy=false;return true}
function remember(){undo.push(clone(draft));if(undo.length>30)undo.shift();dirty=true}
function change(fn,msg){if(!canEdit()||busy)return;remember();fn();renderEditor();if(msg)say(msg)}
function step(){return bounds(draft).pulse/draft.division}
function pick(id){selected=id;const e=draft.events.find(x=>x.id===id);if(!e)return;style=e.style;fret=Number(e.label)||0;blockText=e.label;duration=e.length/step();renderEditor()}
function newEvent(r,t){return {id:uid(),row:r,tick:t,length:draft.instrument==='drums'?step():Math.round(step()*duration),label:frets(draft)?String(fret):draft.instrument==='custom'?blockText:'',style}}
function add(r,t){if(!canEdit()||busy)return;const e=newEvent(r,t);if(draft.events.length>=320||!fits(draft,e)){say('El bloque no cabe o se superpone. Reduce su longitud.');return}change(()=>{draft.events.push(e);selected=e.id},'Bloque añadido.')}
function applySelected(move=0){const e=draft.events.find(x=>x.id===selected);if(!e)return;const v={...e,...newEvent(e.row,e.tick+move*step()),id:e.id};if(move){v.length=e.length;v.label=e.label;v.style=e.style}if(!fits(draft,v,e.id)){say('El bloque no cabe o se superpone.');return}change(()=>Object.assign(e,v),'Bloque actualizado.')}
function updateDirty(){dirty=true;$('mqsv-draft-status').textContent='Cambios sin guardar';refreshCopy()}
function renderEditor(){
 if(!draft||!opening)return;
 $('mqsv-editor-title').textContent='Sketch Visual · Compás '+opening.n+(opening.pulse!==null?' · Pulso '+(opening.pulse+1):'')+' · '+draft.meter;
 $('mqsv-draft-status').textContent=dirty?'Cambios sin guardar':'Ayuda memoria gráfica · sin sonido instrumental';
 const host=$('mqsv-editor-controls');host.replaceChildren();
 const titleInput=input(draft.title,60,v=>{draft.title=v;updateDirty()}),note=input(draft.note,160,v=>{draft.note=v;updateDirty()});
 host.append(field('Título',titleInput),field('Anotación',note));
 const instruments=select(Object.entries(TYPES),draft.instrument,v=>change(()=>{draft.instrument=v;draft.rows=defaultRows(v);selected=null},'Instrumento actualizado.'));
 instruments.disabled=!!draft.events.length;host.append(field('Instrumento',instruments));
 host.append(field('Subdivisión',select(DIV.map(x=>[x,x+' por pulso']),draft.division,v=>change(()=>{const len=step()*duration;draft.division=Number(v);duration=len/step();},'Cuadrícula actualizada; se conservan los ticks.'))));
 if(draft.instrument!=='drums'){
  const opts=[1,2,3,4,6,8,12,16,24].filter(x=>x*step()<=bounds(draft).len).map(x=>[x,x+' pasos']);
  if(!opts.some(([x])=>x===duration)&&duration>0)opts.push([duration,'Mantener duración']);
  host.append(field('Longitud',select(opts,duration,v=>{duration=Number(v)})));
 }
 host.append(field('Marca',select(Object.entries(STYLES),style,v=>{style=v})));
 if(frets(draft))host.append(field('Traste',select(Array.from({length:25},(_,i)=>[i,String(i)]),fret,v=>{fret=Number(v)})));
 if(pitch(draft))host.append(field('Octava',select([1,2,3,4,5,6].map(n=>[n,n]),draft.octave,v=>change(()=>{draft.octave=Number(v);selected=null}))));
 if(draft.instrument==='custom')host.append(field('Etiqueta de bloque',input(blockText,12,v=>blockText=v)));
 const rowEditor=$('mqsv-rows');rowEditor.replaceChildren();rowEditor.hidden=pitch(draft);
 if(!pitch(draft)){
  const details=mk('details','mqsv-rowsettings'),summary=mk('summary','',frets(draft)?'Afinación de cuerdas':'Personalizar filas');details.append(summary);
  const layout=mk('div','mqsv-rowsettings-grid');
  for(const r of draft.rows){const l=mk('div','mqsv-row-setting'),i=input(r.name,20,v=>{if(v.trim()){r.name=v;updateDirty()}});i.onchange=()=>renderEditor();l.append(i);if(!frets(draft)){const remove=btn('×',()=>{if(draft.rows.length===1||draft.events.some(e=>e.row===r.id)){say('Elimina los bloques de esta fila primero.');return}change(()=>draft.rows=draft.rows.filter(x=>x!==r))});remove.setAttribute('aria-label','Quitar '+r.name);l.append(remove)}layout.append(l)}
  details.append(layout);if(!frets(draft)&&draft.rows.length<12)details.append(btn('+ Fila',()=>change(()=>draft.rows.push(row('r'+uid(),'Fila '+(draft.rows.length+1),draft.rows.length)))));rowEditor.append(details)
 }
 const editBoard=$('mqsv-edit-board'),oldScroll=editBoard.querySelector('.mqsv-scroll')?.scrollLeft||0;editBoard.replaceChildren(board(draft,true));const newScroll=editBoard.querySelector('.mqsv-scroll');if(newScroll)newScroll.scrollLeft=oldScroll;
 const e=draft.events.find(x=>x.id===selected);$('mqsv-selected').textContent=e?'Bloque seleccionado · pulso '+(1+e.tick/bounds(draft).pulse).toFixed(2):'Toca una casilla para agregar; toca un bloque para modificar.';
 for(const id of ['apply','left','right','remove'])$('mqsv-'+id).disabled=!e;
 $('mqsv-undo').disabled=!undo.length;$('mqsv-delete').disabled=!get(current(),opening.n);
 const dest=$('mqsv-dest'),old=dest.value;dest.replaceChildren();const opt=mk('option','','Compás libre');opt.value='';dest.append(opt);
 let measures=[];try{measures=Clock.measuresFor(current(),120)}catch{}
 for(const m of measures){const n=m.index+1;if(n!==opening.n&&!stored(current(),n)&&meterOf(m)===draft.meter){const o=mk('option','','Compás '+n);o.value=n;dest.append(o)}}
 dest.value=old;refreshCopy();
}
function refreshCopy(){const can=!dirty&&!!opening&&!!get(current(),opening.n)&&!!$('mqsv-dest').value;$('mqsv-copy').disabled=!can;$('mqsv-move').disabled=!can}
function write(action,dest=null){
 if(!canEdit()||busy)return;
 const t=current(),n=opening.n;let actual;try{actual=measureAt(t,n-1)}catch{return say('No se pudo verificar el compás.')}
 if(!actual||meterOf(actual)!==opening.meter||JSON.stringify(stored(t,n))!==opening.original)return say('El compás cambió. Cierra y vuelve a abrir el Sketch.');
 if(action==='save'&&(!valid(draft)||(!draft.title.trim()&&!draft.note.trim()&&!draft.events.length)))return say('Añade una anotación o bloques válidos.');
 if(action==='delete'&&!confirm('¿Eliminar el Sketch de este compás?'))return;
 if(action==='copy'||action==='move'){
  let target;try{target=measureAt(t,dest-1)}catch{}
  if(dirty||!target||meterOf(target)!==opening.meter||dest===n||stored(t,dest)||!get(t,n))return say('Guarda primero y selecciona un compás libre con la misma métrica.');
 }
 const before=t.sketchVisual,next={...(before||{})};
 if(action==='delete')delete next[n];else if(action==='save')next[n]=clone(draft);else{next[dest]=clone(get(t,n));if(action==='move')delete next[n];else next[dest].events.forEach(e=>e.id=uid())}
 t.sketchVisual=next;busy=true;$('mqsv-dialog').querySelectorAll('button,input,select').forEach(e=>e.disabled=true);
 const captured=opening;
 save(false,ok=>{
  if(!ok&&current()===t&&t.sketchVisual===next){if(before===undefined)delete t.sketchVisual;else t.sketchVisual=before;save(false)}
  if(ok&&current()===t&&KEY===captured.key)window.dispatchEvent(new Event('kernnel-change'));
  if(opening!==captured)return;
  busy=false;
  if(!ok){$('mqsv-dialog').querySelectorAll('button,input,select').forEach(e=>e.disabled=false);renderEditor();say('No se pudo guardar en este equipo. Vuelve a intentar.');return}
  close(true);renderScore();renderTitle();toast(action==='delete'?'Sketch eliminado.':action==='move'?'Sketch movido.':action==='copy'?'Sketch copiado.':'Sketch guardado en el compás '+n+'.')
 })
}
function init(){
 if(!$('mqsv-dialog'))return;
 $('mqsv-dialog').addEventListener('cancel',e=>{e.preventDefault();close()});
 $('mqsv-close').onclick=()=>close();$('mqsv-save').onclick=()=>write('save');$('mqsv-delete').onclick=()=>write('delete');
 $('mqsv-copy').onclick=()=>write('copy',Number($('mqsv-dest').value));$('mqsv-move').onclick=()=>write('move',Number($('mqsv-dest').value));$('mqsv-dest').onchange=refreshCopy;
 $('mqsv-undo').onclick=()=>{if(canEdit()&&!busy&&undo.length){draft=undo.pop();selected=null;dirty=true;renderEditor()}};
 $('mqsv-clear').onclick=()=>{if(draft?.events.length&&confirm('¿Quitar todos los bloques de este Sketch?'))change(()=>{draft.events=[];selected=null})};
 $('mqsv-apply').onclick=()=>applySelected();$('mqsv-left').onclick=()=>applySelected(-1);$('mqsv-right').onclick=()=>applySelected(1);
 $('mqsv-remove').onclick=()=>change(()=>{draft.events=draft.events.filter(e=>e.id!==selected);selected=null});
 $('mqsv-dismiss').onclick=()=>{dismissed=contextKey;const k=contextKey;manual=null;hideContext();contextKey=k};
}
function authorize(id){if(typeof id!=='string'||KEY!=='compases-v1:'+id)return;account=id;document.documentElement.dataset.sketchVisual='admin';reset();renderScore();root.MetriqaMusic?.render?.()}
function revoke(){const wasAdmin=account!==null;account=null;delete document.documentElement.dataset.sketchVisual;close(true);reset();document.querySelectorAll('.mqsv-measure,.mqsv-annotate').forEach(e=>e.remove());if(wasAdmin&&loadedStorage)renderScore();root.MetriqaMusic?.render?.()}
init();
root.MetriqaSketchVisual=Object.freeze({authorize,revoke,enabled,header,openPulse,frame,reset,trim,hasSketches:t=>!!t?.sketchVisual&&Object.keys(t.sketchVisual).length>0});
})(typeof globalThis!=='undefined'?globalThis:this);
