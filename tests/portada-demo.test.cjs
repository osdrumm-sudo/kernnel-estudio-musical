const {test}=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm');
const home=fs.readFileSync('bienvenida.html','utf8'),source=fs.readFileSync('portada-demo.js','utf8'),css=fs.readFileSync('portada-demo.css','utf8'),clock=require('../music-clock.js');
function harness(){
 class Node{
  constructor(tag='div'){this.tag=tag;this.children=[];this.attrs={};this.style={setProperty(){}};this.dataset={};this.className='';this.hidden=false;this.textContent='';this.value='';this.classList={toggle:(k,v)=>{const set=new Set(this.className.split(' '));v?set.add(k):set.delete(k);this.className=[...set].join(' ')}}}
  append(...nodes){this.children.push(...nodes);if(this.tag==='select'&&!this.value)this.value=nodes[0]?.value}
  replaceChildren(...nodes){this.children=[];this.value='';if(nodes.length)this.append(...nodes)}
  get childElementCount(){return this.children.length}
  setAttribute(k,v){this.attrs[k]=v}
  getBoundingClientRect(){return {top:100,bottom:146,right:500,height:180}}
  get offsetWidth(){return 350} get offsetHeight(){return 180}
  contains(node){return this===node||this.children.some(n=>n.contains?.(node))}
  getContext(){return new Proxy({},{get:(t,k)=>t[k]||(()=>{})})}
  focus(){} scrollIntoView(){} showModal(){this.open=true} close(){this.open=false}
 }
 const ids=Object.fromEntries([...home.matchAll(/id="([^"]+)"/g)].map(m=>[m[1],new Node(m[1]==='demo-aid-scope'?'select':'div')]));
 const goals=[new Node(),new Node(),new Node()],events={},scheduled=[],frames=new Map(),timers=new Map();let time=0,counter=0;
 const document={getElementById:id=>ids[id],createElement:tag=>new Node(tag),createTextNode:text=>Object.assign(new Node(),{textContent:text}),querySelector:()=>new Node(),querySelectorAll:s=>s==='[data-goal]'?goals:[],addEventListener:(k,v)=>events[k]=v};
 class Audio{
  get currentTime(){return time} state='running';destination={};
  addEventListener(){}
  createOscillator(){return {frequency:{value:0},connect(){},disconnect(){},start(at){scheduled.push(at)},stop(){}}}
  createGain(){return {gain:{setValueAtTime(){},exponentialRampToValueAtTime(){}},connect(){},disconnect(){}}}
 }
 const window={AudioContext:Audio,addEventListener(){}};
 vm.runInNewContext(source,{document,window,navigator:{},MetriqaMusicalClock:clock,MetriqaMetronomeAudio:{configureSession(){},activate:async()=>{}},innerWidth:700,innerHeight:700,
  setInterval:f=>{timers.set(++counter,f);return counter},clearInterval:id=>timers.delete(id),requestAnimationFrame:f=>{frames.set(++counter,f);return counter},cancelAnimationFrame:id=>frames.delete(id)});
 const tick=t=>{time=t;[...timers.values()].forEach(f=>f());const pending=[...frames.values()];frames.clear();pending.forEach(f=>f())};
 const measures=ids['demo-score-grid'].children,selected=()=>measures.findIndex(m=>m.className.includes('is-active'))+1;
 const flush=async()=>{await Promise.resolve();await Promise.resolve()};
 return {ids,goals,events,scheduled,tick,measures,selected,flush};
}
test('portada adopta los controles y figuras reales sin cargar cuentas ni herramientas Full',()=>{
 assert.match(home,/Partitura completa/);assert.match(home,/music-clock\.js/);assert.match(home,/metronome-audio\.js/);
 assert.doesNotMatch(home,/class="parts"|class="bars"|cloud\.js|firebase-config/);
 assert.match(source,/MetriqaMusicalClock\.createPlan/);assert.match(source,/MetriqaMetronomeAudio\.activate/);
 assert.doesNotMatch(source,/localStorage|indexedDB|\.musica\s*=/);
 assert.match(css,/grid-template-columns:repeat\(4,minmax\(0,1fr\)\)/);assert.match(css,/repeat\(2,minmax\(0,1fr\)\)/);
 assert.match(css,/\.demo-aids strong\{[^}]*white-space:nowrap/);
});
test('ocho compases con anotaciones propias y visibilidad por tema, sección y compás',()=>{
 const h=harness(),{ids,measures}=h;assert.equal(measures.length,8);assert.equal(h.selected(),1);
 assert.equal(measures[0].children[2].children.length,5); // cuatro pulsos y cursor
 assert.equal(measures[0].children[3].hidden,false);
 ids['demo-menu-toggle'].onclick();ids['demo-aid-scope'].value='section';ids['demo-aid-scope'].onchange();
 ids['demo-aid-notes'].onchange({target:{checked:false}});
 assert.equal(measures[0].children[3].hidden,true);assert.equal(measures[4].children[3].hidden,false);
 ids['demo-aid-scope'].value='song';ids['demo-aid-scope'].onchange();assert.equal(ids['demo-aid-notes'].indeterminate,true);
 ids['demo-aid-notes'].onchange({target:{checked:true}});assert.equal(measures[0].children[3].hidden,false);
 ids['demo-aid-scope'].value='measure';ids['demo-aid-scope'].onchange();ids['demo-aid-notes'].onchange({target:{checked:false}});
 assert.equal(measures[0].children[3].hidden,true);assert.equal(measures[1].children[3].hidden,false);
});
test('reloj compartido, cuenta de entrada, salto, pausa, tempo y doble stop',async()=>{
 const h=harness(),{ids,measures}=h;
 ids.play.onclick();await h.flush();assert.match(ids.play.textContent,/Pausar/);assert.match(ids['demo-status'].textContent,/Cuenta de entrada/);
 h.tick(2.2);assert.match(ids['demo-status'].textContent,/Compás 1/);assert.ok(h.scheduled.length);
 h.tick(4.35);assert.equal(h.selected(),2);
 ids.play.onclick();assert.match(ids.play.textContent,/Reanudar/);ids.plus.onclick();assert.equal(ids.tempo.textContent,'113 BPM');
 ids.play.onclick();await h.flush();assert.match(ids.play.textContent,/Pausar/);
 measures[4].onclick({target:{closest:()=>null}});await h.flush();assert.equal(h.selected(),5);
 ids.stop.onclick();assert.equal(h.selected(),5);ids.stop.onclick();assert.equal(h.selected(),1);
 ids['reset-tempo'].onclick();assert.equal(ids.tempo.textContent,'112 BPM');
});
test('loop válido se mantiene y un doble stop libera la repetición',async()=>{
 const h=harness(),{ids}=h;ids.loop.onclick();ids['demo-loop-start'].value='6';ids['demo-loop-end'].value='5';ids['demo-loop-form'].onsubmit({preventDefault(){}});assert.equal(ids['demo-loop-error'].hidden,false);
 ids['demo-loop-end'].value='6';ids['demo-loop-form'].onsubmit({preventDefault(){}});assert.equal(ids.loop.textContent,'Loop: 6–6');assert.equal(h.selected(),6);
 ids.play.onclick();await h.flush();h.tick(3);assert.equal(h.selected(),6);h.tick(7);assert.equal(h.selected(),6);
 ids.stop.onclick();ids.stop.onclick();assert.equal(ids.loop.textContent,'Loop');assert.equal(h.selected(),1);
});
