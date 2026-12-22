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
const S=g.MetriqaSketchVisual;ok(!S.enabled());eq(S.header(song,4,false),null);S.authorize('other');ok(!S.enabled());S.authorize('admin');ok(S.enabled());ok(rendered===1);
let b=S.header(song,5,false);ok(b);b.onclick();ok(dialog.open);ok(get('mqsv-edit-board').querySelectorAll('.mqsv-cell').length===112);
get('mqsv-edit-board').querySelectorAll('.mqsv-cell')[2].onclick();get('mqsv-edit-board').querySelectorAll('.mqsv-cell')[34].onclick();get('mqsv-save').onclick();eq(saved,1);eq(events,1);ok(!dialog.open);eq(song.sketchVisual[5].events.length,2);eq(song.sketchVisual[5].events[0].tick,480);
b=S.header(song,5,false);b.onclick();ok(dialog.open);eq(get('mqsv-save').disabled,false);get('mqsv-dest').value='6';get('mqsv-dest').onchange();ok(!get('mqsv-copy').disabled);get('mqsv-copy').onclick();ok(!dialog.open);eq(song.sketchVisual[6].events.length,2);
g.ui={view:'study',study:true};ok(S.header(song,5,true));eq(S.header(song,4,true),null);
const plan=Clock.createPlan(song,{bpm:120,startMeasureIndex:3,endMeasureIndex:6,countInMeasures:0});
g.clock.playing=true;S.frame(plan.positionAt(.01),plan);ok(!context.hidden);eq(cards.children.length,1);ok(cards.children[0].classList.contains('next'));S.frame(plan.positionAt(2.01),plan);eq(cards.children.length,2);ok(cards.children[0].classList.contains('current'));ok(cards.children[1].classList.contains('next'));g.clock.playing=false;g.clock.paused=true;S.frame(plan.positionAt(2.01),plan);eq(cards.children.length,2);g.clock.paused=false;S.reset();ok(context.hidden);
S.header(song,5,true).onclick();ok(!context.hidden);get('mqsv-dismiss').onclick();ok(context.hidden);
S.revoke();ok(!S.enabled());eq(S.header(song,5,true),null);ok(context.hidden);g.KEY='compases-v1:other';S.authorize('admin');ok(!S.enabled());
console.log(checks+' verificaciones de interfaz simulada y sesión OK');
