'use strict';
const test=require('node:test'),assert=require('node:assert/strict');
const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm');
const audio=require('../metronome-audio.js');
const html=fs.readFileSync(path.join(__dirname,'../index.html'),'utf8');
function harness({state='suspended',resume,available=true,legacy=false,sound='click'}={}){
 const messages=[],events=[],settings={sound,volume:.55},song={id:'ficticia'};
 const clock={ctx:null,token:0,starting:false,playing:false,paused:true,pausedElapsed:1,playStart:1,playEnd:2,
  musicalPlan:{positionAt:()=>({phase:'play'})}};
 const session={type:'auto'};
 class Context{
  constructor(){this.state=state;this.currentTime=10;this.listeners={};events.push('create')}
  resume(){events.push('resume');if(resume)return resume(this);this.state='running';return Promise.resolve()}
  addEventListener(name,callback){this.listeners[name]=callback}
  interrupt(){this.state='interrupted';this.listeners.statechange?.()}
 }
 const context={KEY:'compases-v1:test-account',clock,navigator:{audioSession:session},window:{MetriqaMetronomeAudio:audio},
  current:()=>song,setting:()=>settings,renderTransport:()=>{},setPlaybackStatus:m=>messages.push(m),
  setInterval:()=>1,scheduleTick:()=>events.push('schedule'),displayClockFrame:()=>events.push('display'),
  metronomeTime:()=>clock.ctx?.currentTime??10,toast:m=>messages.push(m),
  pauseMetro:()=>{clock.paused=true;clock.playing=false;clock.token++;events.push('pause')}};
 if(available)context.window[legacy?'webkitAudioContext':'AudioContext']=Context;
 vm.createContext(context);
 vm.runInContext(html.slice(html.indexOf('function ensureAudio('),html.indexOf('function clickAudio('))+'\n'+
  html.slice(html.indexOf('async function startMetro('),html.indexOf('function pauseMetro(')),context);
 return {context,clock,messages,events,session};
}
test('iOS recibe el tipo musical playback, y navegadores sin Audio Session siguen funcionando',()=>{
 const session={type:'auto'};audio.configureSession({audioSession:session});assert.equal(session.type,'playback');
 assert.doesNotThrow(()=>audio.configureSession({}));
 assert.doesNotThrow(()=>audio.configureSession({get audioSession(){throw Error('no soportado')}}));
});
test('resume se invoca de inmediato y solo acepta un contexto realmente activo',async()=>{
 let invoked=false;const context={state:'suspended',resume(){invoked=true;this.state='running';return Promise.resolve()}};
 const ready=audio.activate(context);assert.equal(invoked,true);assert.equal(await ready,context);
 await assert.rejects(audio.activate({state:'suspended',resume:()=>Promise.resolve()}),/interrumpido/);
});
test('rechazo, contexto cerrado y falta de respuesta no dejan la activación pendiente',async()=>{
 await assert.rejects(audio.activate({state:'suspended',resume:()=>Promise.reject(Error('bloqueado'))}),/bloqueado/);
 await assert.rejects(audio.activate({state:'closed'}),/disponible/);
 await assert.rejects(audio.activate({state:'suspended',resume:()=>new Promise(()=>{})},{timeoutMs:10}),/no activó/);
});
test('el transporte reanuda sin perder posición y configura la sesión antes de reproducir',async()=>{
 const h=harness();await h.context.startMetro();
 assert.equal(h.session.type,'playback');assert.equal(h.clock.playing,true);assert.equal(h.clock.starting,false);
 assert.equal(h.clock.audioAnchor,9.035);assert.equal(h.clock.scheduledUntil,1);
 assert.deepEqual(h.events,['create','resume','schedule','display']);
});
test('resume que termina sin audio activo no inicia la animación ni agenda clics',async()=>{
 const h=harness({resume:()=>Promise.resolve()});await h.context.startMetro();
 assert.equal(h.clock.playing,false);assert.equal(h.clock.starting,false);
 assert.ok(!h.events.includes('schedule'));assert.match(h.messages.at(-1),/activar el audio/);
});
test('Detener o cambiar de canción durante la activación impide un arranque tardío',async()=>{
 let finish;const h=harness({resume:c=>new Promise(resolve=>{finish=()=>{c.state='running';resolve()}})});
 const started=h.context.startMetro();assert.equal(h.clock.starting,true);
 h.clock.token++;h.clock.starting=false;finish();await started;
 assert.equal(h.clock.playing,false);assert.ok(!h.events.includes('schedule'));
});
test('una interrupción pausa el reloj y requiere una nueva pulsación para reanudar',async()=>{
 const h=harness();await h.context.startMetro();h.clock.ctx.interrupt();
 assert.equal(h.clock.playing,false);assert.equal(h.clock.paused,true);assert.match(h.messages.at(-1),/Audio interrumpido/);
 await h.context.startMetro();assert.equal(h.clock.playing,true);assert.equal(h.clock.ctx.state,'running');
});
test('se admite webkitAudioContext y se recrea un contexto cerrado',async()=>{
 const h=harness({legacy:true});h.clock.ctx={state:'closed'};await h.context.startMetro();
 assert.equal(h.clock.playing,true);assert.equal(h.clock.ctx.state,'running');
});
test('sin Web Audio se informa el bloqueo; el silencio elegido permite seguir el pulso visual',async()=>{
 const h=harness({available:false});await h.context.startMetro();assert.equal(h.clock.playing,false);
 assert.match(h.messages.at(-1),/activar el audio/);
 const silent=harness({available:false,sound:'mute'});await silent.context.startMetro();assert.equal(silent.clock.playing,true);
});

test('la guía recibe el avance solo después de activar realmente la reproducción',async()=>{
 for(const available of [true,false]){
  const h=harness({available}),calls=[];h.context.window.KernnelOnboarding={action:(...args)=>calls.push(args)};
  await h.context.startMetro();assert.equal(calls.length,available?1:0);
  if(available){assert.equal(calls[0][0],'metro-started');assert.equal(calls[0][1].songId,'ficticia');assert.equal(calls[0][1].accountKey,'compases-v1:test-account');}
 }
});

test('Reproducir usa los BPM de práctica configurados para preparar y emitir el clic real',async()=>{
 const musicalClock=require('../music-clock.js');
 for(const bpm of [72,95,143,210]){
  const h=harness(),settings={bpm:120,practiceBpm:bpm,sound:'click',volume:.55,count:1,meter:'4/4',accents:[1]};
  const song={id:'ficticia',notas:['',''],estudio:settings};
  h.context.current=()=>song;h.context.setting=()=>settings;
  h.context.window.MetriqaMusicalClock=musicalClock;
  h.clock.paused=false;h.clock.musicalPlan=null;h.clock.loop=true;
  await h.context.startMetro();
  const plan=h.clock.musicalPlan;
  assert.equal(h.clock.playing,true);assert.equal(plan.bpm,bpm);
  assert.ok(Math.abs(plan.countSeconds-4*60/bpm)<1e-9);
  const events=plan.eventsBetween(plan.countSeconds,plan.countSeconds+3*60/bpm);
  assert.ok(events.length>=2);
  assert.ok(Math.abs(events[1].seconds-events[0].seconds-60/bpm)<1e-9);
 }
});
test('editar el BPM original sincroniza el BPM de práctica de la canción',()=>{
 const settings={bpm:120,practiceBpm:120},song={id:'ficticia',estudio:settings};let saved=0,stopped=0,rendered=0;
 const ctx={current:()=>song,setting:()=>settings,bounded:(v,min,max,d)=>Number.isFinite(Number(v))?Math.max(min,Math.min(max,Number(v))):d,stopMetro:()=>stopped++,save:()=>saved++,renderAll:()=>rendered++};
 vm.createContext(ctx);
 vm.runInContext(html.slice(html.indexOf('function setOriginalBpm('),html.indexOf('function renderSongEditor(')),ctx);
 ctx.setOriginalBpm(86);assert.equal(settings.bpm,86);assert.equal(settings.practiceBpm,86);
 assert.deepEqual([saved,stopped,rendered],[1,1,1]);
 settings.practiceBpm=70;ctx.setOriginalBpm(86);assert.equal(settings.practiceBpm,70);
});

test('opción C: el BPM de práctica se conserva al abrir y restaurar actualiza el reloj sin alterar el original',async()=>{
 const musicalClock=require('../music-clock.js'),h=harness();
 const settings={bpm:140,practiceBpm:95,sound:'click',volume:.55,count:0,meter:'4/4',accents:[1]};
 const song={id:'ficticia',notas:['',''],estudio:settings};let saved;
 Object.assign(h.context,{current:()=>song,setting:()=>settings,bounded:(v,min,max,d)=>Number.isFinite(Number(v))?Math.max(min,Math.min(max,Number(v))):d,save:()=>{saved=JSON.parse(JSON.stringify(settings))},renderAll:()=>{},clearMetronomeTimers:()=>{}});
 h.context.window.MetriqaMusicalClock=musicalClock;
 h.clock.paused=false;h.clock.musicalPlan=null;h.clock.loop=true;h.clock.voices=new Set();
 vm.runInContext([html.slice(html.indexOf('function resetPracticeBpm('),html.indexOf('function renderPractice(')),html.slice(html.indexOf('function setPracticeBpm('),html.indexOf('async function startMetro('))].join(String.fromCharCode(10)),h.context);
 await h.context.startMetro();assert.equal(h.clock.musicalPlan.bpm,95);
 h.context.resetPracticeBpm();assert.equal(settings.bpm,140);assert.equal(saved.practiceBpm,140);assert.equal(h.clock.musicalPlan.bpm,140);assert.equal(h.clock.playing,true);assert.equal(h.clock.musicalPlan.loop,true);
 const e=h.clock.musicalPlan.eventsBetween(0,1);assert.ok(Math.abs(e[1].seconds-e[0].seconds-60/140)<1e-9);
});

test('seleccionar prepara sin sonar y tocar el compás inicia directamente con una cuenta de un compás a los BPM elegidos',async()=>{
 const h=harness(),settings={bpm:86,practiceBpm:86,sound:'click',volume:.55,count:0,meter:'4/4',accents:[1]};
 const song={id:'ficticia',notas:Array(16).fill(''),estudio:settings};
 h.context.current=()=>song;h.context.setting=()=>settings;
 h.context.window.MetriqaMusicalClock=require('../music-clock.js');
 h.context.ui={study:true};h.context.document={querySelector:()=>null};
 h.context.visualUpdate=()=>{};h.context.stopMetro=()=>{h.clock.playing=false;h.clock.paused=false;h.clock.musicalPlan=null;h.clock.selectedMeasureStart=false};
 h.clock.playEnd=16;h.clock.loop=false;
 vm.runInContext(html.slice(html.indexOf('function goToMeasure('),html.indexOf('function stepMeasure(')),h.context);
 h.context.goToMeasure(9);assert.equal(h.clock.playing,false);assert.equal(h.clock.playStart,9);
 h.context.sectionWritePending=()=>false;
 vm.runInContext(fs.readFileSync(require.resolve('../study-score.js'),'utf8'),h.context);
 await h.context.window.MetriqaStudyScore.jump(9);
 assert.equal(h.clock.playing,true);
 const plan=h.clock.musicalPlan;
 assert.equal(plan.bpm,86);assert.equal(plan.positionAt(plan.countSeconds).measureIndex,8);
 assert.equal(plan.eventsBetween(0,plan.countSeconds).filter(e=>e.phase==='count').length,4);
});
test('en métrica 3/4 la selección prepara tres pulsos y exige un BPM definido',async()=>{
 const h=harness(),settings={bpm:null,practiceBpm:null,sound:'click',volume:.55,count:0,meter:'3/4',accents:[1]};
 const song={id:'ficticia',notas:Array(4).fill(''),estudio:settings};
 h.context.current=()=>song;h.context.setting=()=>settings;h.context.window.MetriqaMusicalClock=require('../music-clock.js');
 h.clock.paused=false;h.clock.musicalPlan=null;h.clock.selectedMeasureStart=true;h.clock.playStart=2;h.clock.playEnd=4;
 await h.context.startMetro();assert.equal(h.clock.playing,false);assert.match(h.messages.at(-1),/Define los BPM/);
 settings.practiceBpm=105;await h.context.startMetro();const plan=h.clock.musicalPlan;
 assert.equal(plan.positionAt(plan.countSeconds).measureIndex,1);
 assert.equal(plan.eventsBetween(0,plan.countSeconds).filter(e=>e.phase==='count').length,3);
});
