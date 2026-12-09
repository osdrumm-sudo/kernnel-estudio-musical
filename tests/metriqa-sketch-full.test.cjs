'use strict';
const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
async function verifyBridge(source,assert){
  const host={hidden:true,replaceChildren(f){this.child=f},textContent:''};
  let saved=0,updates=[],account='account-a',song={id:'song-a',notas:Array(12).fill('')};
  const ui={view:'edit',study:false},clock={visualMeasure:1,playStart:1};
  const win={};const document={getElementById:()=>host,createElement:()=>({style:{},contentWindow:{MetriqaSketchView:{update:(...a)=>updates.push(a)}},remove(){if(host.child===this)host.child=null},addEventListener(){}})};
  const run=new Function('window','document','fetch','getState',`let loadedStorage=true;let KEY='account-a';const {ui,clock,current,saveSoon}=getState(); ${source};return {setAccount:v=>KEY=v};`);
  const h=run(win,document,async()=>({ok:true,text:async()=>'<html></html>'}),()=>({ui,clock,current:()=>song,saveSoon:()=>saved++}));
  await win.MetriqaSketch.render();const child=host.child.contentWindow;win.MetriqaSketch.update();
  const sketch={id:'a',name:'Fill',instrument:'drum',start:7,count:2,ahead:1,map:{},tuning:[],surface:'drum',objects:[]};
  assert(win.MetriqaSketchBridge.read(child).total===12,'read active song');
  assert(!win.MetriqaSketchBridge.write({},[sketch]),'reject unrelated frame');
  assert(!win.MetriqaSketchBridge.write(child,[{...sketch,start:12}]),'reject invalid range');
  assert(win.MetriqaSketchBridge.write(child,[sketch]),'save valid sketch');
  assert(saved===1&&song.sketches.length===1,'persist into song');
  ui.view='study';ui.study=true;clock.visualMeasure=5;await win.MetriqaSketch.render();assert(host.hidden,'hide outside range');
  clock.visualMeasure=6;await win.MetriqaSketch.render();assert(!host.hidden&&updates.at(-1)[1]===6,'anticipate before start');
  clock.visualMeasure=8;await win.MetriqaSketch.render();assert(updates.at(-1)[1]===8,'follow current measure');
  assert(!win.MetriqaSketchBridge.write(child,[]),'study read only');
  clock.visualMeasure=9;await win.MetriqaSketch.render();assert(host.hidden,'hide after range');
  h.setAccount('account-b');assert(win.MetriqaSketchBridge.read(child)===null,'old account cannot read');
  song={id:'song-b',notas:['']};ui.view='edit';ui.study=false;await win.MetriqaSketch.render();assert(win.MetriqaSketchBridge.read(child)===null,'old frame cannot read another song');assert(win.MetriqaSketchBridge.read(host.child.contentWindow).sketches.length===0,'new song has independent sketches');
}
test('Sketch Full: song scope, bounds, anticipation and read-only study',async()=>verifyBridge(fs.readFileSync(path.join(__dirname,'../metriqa-sketch-bridge.js'),'utf8'),(ok,msg)=>assert.ok(ok,msg)));
