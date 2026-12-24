'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm');
const C=require('../music-core.js'),Clock=require('../music-clock.js');
let checks=0;const eq=(a,b)=>{assert.deepEqual(a,b);checks++},ok=a=>{assert.ok(a);checks++};
class El{
 constructor(tag='div'){this.tagName=tag.toUpperCase();this.children=[];this.attrs={};this._class='';this.style={setProperty(){}};this.hidden=false;this.disabled=false;this.value='';this.open=false;this.classList={add:x=>this._class+=' '+x,contains:x=>this._class.split(/\s+/).includes(x)}}
 get className(){return this._class}set className(v){this._class=v}
 append(...els){for(const e of els){this.children.push(e);e.parent=this}}
 replaceChildren(...els){this.children=[];this.append(...els)}
 setAttribute(k,v){this.attrs[k]=v}
 addEventListener(){}
 remove(){if(this.parent)this.parent.children=this.parent.children.filter(e=>e!==this)}
 querySelectorAll(sel){const list=[];const match=sel.split(',');for(const child of this.children){if(match.some(s=>s.startsWith('.')?child.classList.contains(s.slice(1)):child.tagName.toLowerCase()===s))list.push(child);list.push(...child.querySelectorAll(sel))}return list}
 querySelector(s){return this.querySelectorAll(s)[0]||null}
 showModal(){this.open=true}close(){this.open=false}
}
const ids={};const get=id=>ids[id]??(ids[id]=new El(id==='mqsv-dialog'?'dialog':'div'));
const body=new El('body'),html=new El('html');html.dataset={};const context=get('mqsv-context');context.hidden=true;
const cards=new El();cards.className='mqsv-cards';context.append(cards);body.append(context);
const dialog=get('mqsv-dialog');for(const id of ['close','save','delete','copy','move','undo','clear','apply','left','right','remove','dismiss','dest','editor-controls','rows','edit-board','selected','status','editor-title','draft-status']){const e=get('mqsv-'+id);e.tagName=['editor-controls','rows','edit-board','selected','status','editor-title','draft-status'].includes(id)?'DIV':id==='dest'?'SELECT':'BUTTON';dialog.append(e)}body.append(dialog);
const song={id:'song',notas:Array(8).fill(''),estudio:{meter:'4/4'}};
let saved=0,rendered=0,events=0;
const g={document:{getElementById:get,createElement:t=>new El(t),documentElement:html,body,querySelectorAll:s=>body.querySelectorAll(s)},MetriqaMusicCore:C,MetriqaMusicalClock:Clock,MetriqaDevice:{phone:false},KEY:'compases-v1:admin',loadedStorage:true,current:()=>song,ui:{view:'edit',study:false},clock:{playing:false,paused:false,starting:false},sectionWritePending:()=>false,editCheckpoint:null,renderScore:()=>rendered++,renderTitle:()=>{},stopMetro:()=>{},toast:()=>{},confirm:()=>true,save:(_,cb)=>{saved++;cb?.(true)},Event:class{},dispatchEvent:()=>events++};
g.window=g;vm.createContext(g);vm.runInContext(fs.readFileSync(require.resolve('../sketch-visual.js'),'utf8'),g);
const S=g.MetriqaSketchVisual;ok(!S.enabled());eq(S.header(song,4,false),null);eq(S.openPulse(song,5,2),false);S.authorize('other');ok(!S.enabled());S.authorize('admin');ok(S.enabled());ok(rendered===1);
let b=S.header(song,5,false);eq(b,null);eq(S.openPulse(song,5,2),true);ok(dialog.open);ok(get('mqsv-edit-board').querySelectorAll('.mqsv-cell').length===128);ok(get('mqsv-editor-title').textContent.includes('Compás 5 · Pulso 3'));eq(get('mqsv-edit-board').querySelectorAll('.pulse-focus').length,36);eq(get('mqsv-edit-board').querySelectorAll('.mqsv-block').length,0);ok(!song.sketchVisual);
get('mqsv-edit-board').querySelectorAll('.mqsv-cell')[2].onclick();get('mqsv-edit-board').querySelectorAll('.mqsv-cell')[34].onclick();get('mqsv-save').onclick();eq(saved,1);eq(events,1);ok(!dialog.open);eq(song.sketchVisual[5].events.length,2);eq(song.sketchVisual[5].events[0].tick,480);
b=S.header(song,5,false);ok(b);eq(S.openPulse(song,5,1),true);ok(dialog.open);ok(get('mqsv-editor-title').textContent.includes('Compás 5 · Pulso 2'));eq(get('mqsv-edit-board').querySelectorAll('.mqsv-block').length,2);eq(get('mqsv-save').disabled,false);get('mqsv-dest').value='6';get('mqsv-dest').onchange();ok(!get('mqsv-copy').disabled);get('mqsv-copy').onclick();ok(!dialog.open);eq(song.sketchVisual[6].events.length,2);
song.estudio.meter='6/8';eq(S.openPulse(song,7,5),true);ok(get('mqsv-editor-title').textContent.includes('Pulso 6 · 6/8'));eq(get('mqsv-edit-board').querySelectorAll('.pulse-focus').length,36);eq(get('mqsv-edit-board').querySelectorAll('.mqsv-block').length,0);get('mqsv-close').onclick();ok(!dialog.open);song.estudio.meter='4/4';
g.ui={view:'study',study:true};eq(S.openPulse(song,5,0),false);ok(!dialog.open);ok(S.header(song,5,true));eq(S.header(song,4,true),null);
const plan=Clock.createPlan(song,{bpm:120,startMeasureIndex:3,endMeasureIndex:6,countInMeasures:0});
g.clock.playing=true;S.frame(plan.positionAt(.01),plan);ok(!context.hidden);eq(cards.children.length,1);ok(cards.children[0].classList.contains('next'));S.frame(plan.positionAt(2.01),plan);eq(cards.children.length,2);ok(cards.children[0].classList.contains('current'));ok(cards.children[1].classList.contains('next'));g.clock.playing=false;g.clock.paused=true;S.frame(plan.positionAt(2.01),plan);eq(cards.children.length,2);g.clock.paused=false;S.reset();ok(context.hidden);
S.header(song,5,true).onclick();ok(!context.hidden);get('mqsv-dismiss').onclick();ok(context.hidden);
g.MetriqaStudyAids=require('../study-aids.js');
g.MetriqaStudyAids.set(song,'measure',5,'sketch',false);S.reset();
eq(S.header(song,5,true),null);ok(S.header(song,5,false));
g.clock.playing=true;S.frame(plan.positionAt(2.01),plan);ok(!context.hidden);eq(cards.children.length,1);ok(cards.children[0].classList.contains('next'));
g.MetriqaStudyAids.set(song,'song',5,'sketch',false);S.reset();S.frame(plan.positionAt(2.01),plan);ok(context.hidden);
g.MetriqaStudyAids.set(song,'song',5,'sketch',true);S.reset();S.frame(plan.positionAt(2.01),plan);eq(cards.children.length,2);
g.clock.playing=false;S.reset();

S.revoke();ok(!S.enabled());eq(S.header(song,5,true),null);ok(context.hidden);g.ui={view:'edit',study:false};eq(S.openPulse(song,5,0),false);ok(!dialog.open);g.KEY='compases-v1:other';S.authorize('admin');ok(!S.enabled());
// Ejecutar el renderizado real de la partitura y el selector de anotaciones.
const app=fs.readFileSync(require.resolve('../index.html'),'utf8');
const extract=(begin,end)=>app.slice(app.indexOf(begin),app.indexOf(end,app.indexOf(begin)));
g.KEY='compases-v1:admin';g.ui={view:'edit',study:false};
g.$=get;g.setStudiedSong=()=>{};g.studyComments={reset(){}};g.setting=t=>({...t.estudio,zoom:1,marcadores:[]});
g.beatsPerMeasure=x=>Number(x.meter.split('/')[0]);g.esc=x=>x;g.studiedMeasures=new Set();g.visualUpdate=()=>{};g.NOTE4='quarter';g.NOTE8='eighth';g.applyPulseColor=()=>{};
g.updateBeatPreview=()=>{};g.renderBeatColors=()=>{};
g.mk=(tag,props={})=>{const e=new El(tag);for(const [k,v]of Object.entries(props)){if(k==='class')e.className=v;else if(k==='on')for(const [name,fn]of Object.entries(v))e['on'+name]=fn;else if(k==='text')e.textContent=v;else if(k==='value')e.value=String(v);else e.setAttribute(k,v)}return e};
g.button=(text,fn,cls,props)=>g.mk('button',{text,class:cls,on:{click:fn},...props});
vm.runInContext(extract('function renderScore(){','function pulseColorName('),g);
song.tiempos=[[],[],[],[],[{txt:'Original',color:'#e5484d',img:null}]];
S.authorize('admin');let score=get('score');
eq(score.querySelectorAll('.mqsv-annotate').length,8);eq(score.querySelectorAll('.beat').length,32);
score.querySelectorAll('.beat')[18].onclick();ok(dialog.open);ok(get('mqsv-editor-title').textContent.includes('Compás 5 · Pulso 3'));eq(song.tiempos[4][0].txt,'Original');get('mqsv-close').onclick();
score.querySelectorAll('.mqsv-annotate')[4].onclick();const beatDialog=get('beat-dialog'),selector=get('beat-pulse-select');ok(beatDialog.open);ok(!get('beat-pulse-field').hidden);eq(selector.children.length,4);eq(get('beat-comment').value,'Original');
selector.value='2';selector.onchange();ok(get('beat-dialog-title').textContent.includes('Pulso 3'));eq(g.ui.beatDraft.beat,2);eq(get('beat-comment').value,'');
get('beat-comment').value='Borrador';g.confirm=()=>false;selector.value='1';selector.onchange();eq(g.ui.beatDraft.beat,2);eq(selector.value,'2');eq(get('beat-comment').value,'Borrador');
g.confirm=()=>true;selector.value='0';selector.onchange();eq(g.ui.beatDraft.beat,0);eq(get('beat-comment').value,'Original');beatDialog.close();
S.revoke();eq(score.querySelectorAll('.mqsv-annotate').length,0);score.querySelectorAll('.beat')[18].onclick();ok(!dialog.open);ok(beatDialog.open);ok(get('beat-pulse-field').hidden);eq(g.ui.beatDraft.beat,2);beatDialog.close();
g.D={prefs:{}};S.authorize('admin','full');eq(html.dataset.sketchVisual,'full');
ok(S.openPulse(song,8,0));
eq(get('mqsv-rows').querySelectorAll('.mqsv-row-setting').length,15);
eq(get('mqsv-rows').querySelectorAll('button').filter(b=>b.textContent==='×').length,15);
S.revoke();ok(!dialog.open);S.authorize('admin');
ok(S.openPulse(song,8,0));const rows=get('mqsv-rows');
const findButton=(host,text)=>host.querySelectorAll('button').find(b=>b.textContent===text);
eq(rows.querySelectorAll('.mqsv-row-setting').length,8);
ok(!findButton(rows,'Quitar'));
rows.querySelector('select').value='bell';findButton(rows,'Agregar pieza').onclick();
eq(rows.querySelectorAll('.mqsv-row-setting').length,9);
findButton(rows,'Quitar').onclick();eq(rows.querySelectorAll('.mqsv-row-setting').length,8);
const extra=rows.querySelector('select');extra.value='china';findButton(rows,'Agregar pieza').onclick();
findButton(rows,'Guardar mi kit').onclick();eq(g.D.prefs.adminDrumKit.length,9);
get('mqsv-close').onclick();S.openPulse(song,7,0);
eq(get('mqsv-edit-board').querySelectorAll('.mqsv-cell').length,144);
const mark=get('mqsv-editor-controls').querySelectorAll('select').find(e=>e.children.some(o=>o.value==='flam'));
for(const [i,v] of ['normal','accent','ghost','flam','double','roll'].entries()){
 mark.value=v;mark.onchange();get('mqsv-edit-board').querySelectorAll('.mqsv-cell')[i].onclick();
}
get('mqsv-save').onclick();eq(song.sketchVisual[7].events.map(x=>x.style).join(','),'normal,accent,ghost,flam,double,roll');
g.ui={view:'study',study:true};S.header(song,7,true).onclick();
eq(cards.querySelectorAll('.mqsv-row').length,10);eq(cards.querySelectorAll('.mqsv-label')[1].textContent,'CR1');
get('mqsv-kit-toggle').onclick();eq(cards.querySelectorAll('.mqsv-row').length,9);
get('mqsv-kit-toggle').onclick();eq(cards.querySelectorAll('.mqsv-row').length,10);
g.ui={view:'edit',study:false};
const old=song.sketchVisual[7];
old.events[0].row='china';
g.D.prefs.adminDrumKit=old.rows.filter(r=>r.id==='d6');
ok(S.openPulse(song,7,0));eq(rows.querySelectorAll('.mqsv-row-setting').length,9);
findButton(rows,'Quitar').onclick();eq(rows.querySelectorAll('.mqsv-row-setting').length,9);
get('mqsv-close').onclick();ok(S.openPulse(song,8,0));eq(rows.querySelectorAll('.mqsv-row-setting').length,8);
get('mqsv-close').onclick();
S.revoke();ok(!S.enabled());eq(g.D.prefs.drumKit,undefined);
S.authorize('admin','full');ok(S.openPulse(song,8,0));eq(rows.querySelectorAll('.mqsv-row-setting').length,15);
get('mqsv-close').onclick();g.ui={view:'study',study:true};S.header(song,7,true).onclick();
eq(get('mqsv-kit-toggle').textContent,'Solo piezas usadas');
get('mqsv-kit-toggle').onclick();eq(cards.querySelectorAll('.mqsv-row').length,3);
S.revoke();
console.log(checks+' verificaciones de interfaz simulada y sesión OK');
