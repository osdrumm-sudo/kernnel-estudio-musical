'use strict';
const test=require('node:test'),assert=require('node:assert/strict');
const fs=require('node:fs'),path=require('node:path');
const {gesture,perform,followTarget,selectedSources}=require('../study-touch.js');
const read=name=>fs.readFileSync(path.join(__dirname,'..',name),'utf8');
test('toque, mantener 0,7 s y desbloqueo deliberado 1 s; arrastres no actúan',()=>{
 assert.equal(gesture(100,0,0),'toggle');assert.equal(gesture(699,0,0),'toggle');
 assert.equal(gesture(700,0,0),'reset');assert.equal(gesture(999,0,0,true),null);
 assert.equal(gesture(1000,0,0,true),'unlock');assert.equal(gesture(1200,15,0),null);
 assert.equal(gesture(1200,12,12,true),null);
});
test('las tres fuentes tienen acciones independientes y ambas se detienen si una está activa',()=>{
 const log=[],transport=(id,state)=>({ready:()=>state.ready,running:()=>state.playing,start(){log.push(id+':start');state.playing=true},stop(){log.push(id+':stop');state.playing=false},reset(){log.push(id+':reset');state.playing=false}});
 const c={ready:true,playing:false},a={ready:true,playing:false},transports={click:transport('click',c),audio:transport('audio',a)};
 assert.deepEqual(selectedSources('both'),['click','audio']);
 assert.equal(perform('click','toggle',transports),true);assert.deepEqual(log.splice(0),['click:start']);
 perform('both','toggle',transports);assert.deepEqual(log.splice(0),['click:stop','audio:stop']);
 perform('both','toggle',transports);assert.deepEqual(log.splice(0),['click:start','audio:start']);
 perform('audio','reset',transports);assert.deepEqual(log.splice(0),['audio:reset']);assert.equal(c.playing,true);
 perform('both','reset',transports);assert.deepEqual(log.splice(0),['click:reset','audio:reset']);
 a.ready=false;assert.equal(perform('both','toggle',transports),false);assert.deepEqual(log,[]);
});
test('centro del renglón al 40% del espacio útil; no debajo de los controles',()=>{
 assert.equal(followTarget({top:600,height:100},100,800),270);
 assert.equal(followTarget({top:330,height:100},100,800),0);
});
test('modal transparente bloquea controles, fuentes aisladas y caché sin conexión',()=>{
 const html=read('index.html'),css=read('study-mode.css'),sw=read('sw.js'),bridge=read('metriqa-player-bridge.js'),player=read('metriqa-player-v02.html');
 assert.match(html,/<dialog id="study-touch-overlay"/);
 assert.match(css,/#study-touch-overlay::backdrop\{background:transparent\}/);
 assert.match(html,/clock.selectedMeasureStart=true;startMetro\(\)/);
 assert.match(html,/position.phase==='play'&&x.scroll\)followStudyMeasure\(measure\)/);
 assert.match(html,/clock.followRow\?\.row===row/);
 assert.match(bridge,/touchCommand\(action\)\{if\(active\(frame\?\.contentWindow\)\)/);
 assert.match(player,/action==='reset'\)\{audio.pause\(\);seekTo\(0,true\)/);
 assert.ok(sw.includes("'./study-touch.js'"));
});
test('controlador modal selecciona fuente, procesa pulsación única, ignora arrastres y cierra al cambiar sesión',()=>{
 const {mount}=require('../study-touch.js');
 const target=()=>({
  open:false,disabled:false,handlers:{},textContent:'',attrs:{},
  addEventListener(name,fn){(this.handlers[name]??=[]).push(fn)},
  dispatch(name,extra={}){const ev={target:this,isPrimary:true,button:0,detail:1,pointerId:7,clientX:100,clientY:100,preventDefault(){this.prevented=true},stopPropagation(){this.stopped=true},...extra};for(const fn of this.handlers[name]||[])fn(ev);return ev},
  showModal(){this.open=true},close(){this.open=false;this.dispatch('close')},focus(){},setAttribute(k,v){this.attrs[k]=v},
  contains(el){return this===el},setPointerCapture(){}
 });
 const dialog=target(),chooser=target(),trigger=target(),activate=target(),info=target(),surface=target(),unlock=target(),status=target(),actionLabel=target();
 const choices=['click','audio','both'].map(value=>({...target(),value,checked:false}));
 let key='account:song',playing=false,starts=0,stops=0;
 const controller=mount({dialog,chooser,trigger,activate,choices,info,surface,unlock,status,actionLabel,context:()=>key,transports:{
  click:{ready:()=>true,running:()=>playing,start(){starts++;playing=true},stop(){stops++;playing=false},reset(){playing=false}},
  audio:{ready:()=>false,running:()=>false,start(){throw Error('not ready')},stop(){},reset(){}}
 }});
 try{
  trigger.dispatch('click');assert.equal(chooser.open,true);assert.equal(choices[0].checked,true);assert.equal(choices[1].disabled,true);
  activate.dispatch('click');assert.equal(chooser.open,false);assert.equal(dialog.open,true);assert.equal(actionLabel.textContent,'▶ PLAY');
  dialog.dispatch('pointerdown',{target:surface});dialog.dispatch('pointerup',{target:surface});
  const click=dialog.dispatch('click',{target:surface});assert.equal(click.prevented,true);assert.equal(starts,1);assert.equal(actionLabel.textContent,'■ STOP');assert.equal(surface.attrs['data-running'],'true');
  dialog.dispatch('pointerdown',{target:surface});dialog.dispatch('pointermove',{clientX:130});dialog.dispatch('pointerup',{clientX:100});assert.equal(stops,0);
  dialog.dispatch('pointerdown',{target:unlock});dialog.dispatch('pointerup',{target:unlock});assert.equal(dialog.open,true);
  dialog.dispatch('pointerdown',{target:surface});dialog.dispatch('pointerup',{target:surface});assert.equal(stops,1);assert.equal(actionLabel.textContent,'▶ PLAY');
  dialog.dispatch('cancel');assert.equal(dialog.open,true);
  key='another account';controller.refresh();assert.equal(dialog.open,false);
 }finally{controller.close()}
});

test('transporte de 66 px, PLAY/STOP visible de 132 px y PWA instalable con nombre PortGroove',()=>{
 const css=read('study-mode.css'),html=read('index.html'),manifest=JSON.parse(read('manifest.webmanifest'));
 assert.match(css,/--study-control-size:66px/);
 assert.match(css,/\.transport-row button\{min-height:var\(--study-control-size\);min-width:var\(--study-control-size\)/);
 assert.match(css,/\.study-touch-indicator\{[^}]*min-height:132px/);
 assert.match(css,/#study-touch-surface\{position:absolute;inset:0;width:100%;height:100%/);
 assert.match(html,/<strong id="study-touch-action" aria-hidden="true">▶ PLAY<\/strong>/);
 assert.equal(manifest.display,'standalone');assert.equal(manifest.id,'./');assert.equal(manifest.short_name,'PortGroove');
});
