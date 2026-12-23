const test=require('node:test'),assert=require('node:assert/strict'),vm=require('node:vm'),fs=require('node:fs');
const music=require('../music-clock.js');
function setup(){
 const song={id:'song',notas:Array(8).fill(''),estudio:{meter:'4/4',practiceBpm:120},
  secciones:[{nombre:'Coro',desde:5,hasta:6,color:'#f95530'},{nombre:'Intro',desde:1,hasta:3,color:'#009988'}]};
 const clock={playStart:1,playEnd:8,loop:false,visualMeasure:1};
 const node=()=>({children:[],style:{},replaceChildren(){this.children=[]},append(b){this.children.push(b)},
  setAttribute(k,v){this[k]=v},getBoundingClientRect(){return {left:0,right:100,width:100}}});
 const dom={},$=id=>dom[id]??=node();
 const ctx={window:{MetriqaMusicalClock:music},$,current:()=>song,setting:t=>t.estudio,ui:{study:true},clock,
  mk:(tag,props)=>Object.assign(node(),props),sectionWritePending:()=>false,metronomeTime:()=>10,
  visualUpdate(){},renderTransport(){api.render()},goToMeasure(n){clock.visualMeasure=clock.playStart=n;clock.selectedMeasureStart=true},
  startMetro(){clock.playing=true}};
 vm.runInNewContext(fs.readFileSync(require.resolve('../study-score.js'),'utf8'),ctx);
 const api=ctx.window.MetriqaStudyScore;api.render();
 return {api,clock,song,$};
}
test('Secciones ordenadas, cambio de loop y salto a compás interior',()=>{
 const {api,clock,$,song}=setup(),tabs=$('study-tabs').children;
 assert.equal(tabs[0].text,'Intro');assert.equal(tabs[0].style.backgroundColor,'#009988');
 api.toggle();assert.equal(clock.playEnd,3);
 tabs[1].on.click();assert.equal(clock.playing,true);assert.equal(clock.playStart,5);assert.equal(clock.playEnd,6);
 api.jump(6);assert.equal(clock.loop,false);assert.equal(clock.playStart,6);assert.equal(clock.playEnd,8);
 clock.visualMeasure=4;api.update();assert.equal($('study-repeat').disabled,true);
 song.secciones=[];api.render();assert.equal($('study-sections').hidden,true);
});
test('Repetir y salir conserva el tick, también en pausa',()=>{
 for(const paused of [false,true]){
  const {clock,api,song}=setup();
  Object.assign(clock,{playing:!paused,paused,pausedElapsed:10.25,audioAnchor:-.25,scheduledUntil:10.39,
   musicalPlan:music.createPlan(song,{bpm:120,countInMeasures:0}),visualMeasure:6});
  const tick=clock.musicalPlan.positionAt(10.25).tick;
  for(const expected of [true,false]){
   api.toggle();
   const plan=clock.musicalPlan,elapsed=paused?clock.pausedElapsed:10-clock.audioAnchor;
   assert.equal(plan.loop,expected);assert.equal(plan.positionAt(elapsed).tick,tick);
   assert.equal(plan.positionAt(elapsed+2).measureIndex,expected?4:6);
   assert.equal(clock.paused,paused);
  }
 }
});
test('Cursor usa el avance del reloj real y se quita al parar',()=>{
 const {api,song,$}=setup(),plan=music.createPlan(song,{bpm:120});
 let marker; $('score').querySelector=()=>({querySelector:()=>null,append(e){marker=e;e.remove=()=>{marker=null}}});
 api.frame(plan.positionAt(1),plan);assert.equal(marker.style.left,'50%');
 api.frame(null);assert.equal(marker,null);
});
test('Pulsar el comentario no inicia el metrónomo y pulsar el fondo sí',()=>{
 const src=fs.readFileSync(require.resolve('../index.html'),'utf8');
 let listener,selected;
 const ctx={m:{setAttribute(){},addEventListener(k,f){if(k==='click')listener=f}},n:3,
  window:{MetriqaStudyScore:{jump(n){selected=n}}}};
 vm.runInNewContext(src.slice(src.indexOf('const selectMeasure=()=>'),src.indexOf("m.addEventListener('keydown',e=>")),ctx);
 listener({target:{closest:q=>q.includes('button')}});assert.equal(selected,undefined);
 listener({target:{closest:q=>q.includes('.study-inline-annotations')}});assert.equal(selected,undefined);
 listener({target:{closest:()=>null}});assert.equal(selected,3);
});

test('Cursor de reproducción queda en los pulsos para no atravesar las anotaciones',()=>{
 const {api,song,$}=setup(),plan=music.createPlan(song,{bpm:120});
 let marker;const beats={append(e){marker=e;e.remove=()=>{marker=null}}};
 $('score').querySelector=()=>({querySelector:selector=>selector==='.beats'?beats:null,append(){assert.fail('cursor fuera de pulsos')}});
 api.frame(plan.positionAt(1),plan);assert.equal(marker.style.left,'50%');api.frame(null);assert.equal(marker,null);
});
