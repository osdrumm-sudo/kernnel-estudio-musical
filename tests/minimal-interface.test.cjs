'use strict';
const {test}=require('node:test'),assert=require('node:assert/strict'),vm=require('node:vm'),fs=require('node:fs');
function harness(){
 const nodes=new Map(),events={},winEvents={},classes=new Set(),scrolls=[],frames=new Map();let frameId=0;
 function el(id){
  if(!nodes.has(id))nodes.set(id,{id,hidden:true,events:{},style:{setProperty(){},getPropertyValue(){return ''}},
   setAttribute(k,v){this[k]=v},focus(){this.focused=true},contains(n){return n===this},
   addEventListener(k,f){this.events[k]=f},click(){this.events.click?.({target:this})},
   getBoundingClientRect(){return {top:0,left:0,right:800,bottom:80,height:80}},
   closest(){return el('work')},scrollHeight:300,scrollIntoView(){this.scrolled=true}});
  return nodes.get(id);
 }
 const document={getElementById:el,querySelector:s=>el(s),addEventListener(k,f){events[k]=f},body:{classList:{toggle(k,on){if(on)classes.add(k);else classes.delete(k)}}},scrollingElement:{scrollHeight:2200}};
 const ui={view:'study',study:true,studyMenu:false},clock={playing:true},song={id:'t'};
 const window={scrollY:0,scrollBy:args=>scrolls.push(args),addEventListener(k,f){winEvents[k]=f}};
 const ctx={document,ui,clock,window,current:()=>song,innerWidth:1024,innerHeight:768,getComputedStyle:()=>({top:'0'}),requestAnimationFrame:f=>{frames.set(++frameId,f);return frameId},cancelAnimationFrame:i=>frames.delete(i)};
 el('study-sections').hidden=false;
 el('.mq-center').getBoundingClientRect=()=>({top:180,height:200});
 el('#mq-measure-strip').getBoundingClientRect=()=>({top:200,height:50}); // lookup below also provides real ID
 el('mq-measure-strip').getBoundingClientRect=()=>({top:200,height:50});
 vm.runInNewContext(fs.readFileSync('minimal-interface.js','utf8'),ctx);
 const api=window.MetriqaMinimalInterface;api.refresh();
 const flush=()=>{const work=[...frames.values()];frames.clear();work.forEach(f=>f())};
 return {api,el,ui,clock,song,events,classes,scrolls,flush};
}
test('Estudio tiene dos iconos independientes, una sola apertura, cierre por Escape y cierre fuera',()=>{
 const h=harness(),{el}=h;
 el('study-menu-toggle').click();
 assert.equal(el('study-menu-panel').hidden,false);
 assert.equal(el('study-menu-toggle')['aria-expanded'],'true');
 el('study-sections-toggle').click();
 assert.equal(el('study-menu-panel').hidden,true);
 assert.equal(el('study-sections-panel').hidden,false);
 let prevented=false;
 h.events.keydown({key:'Escape',preventDefault(){prevented=true}});
 assert.equal(prevented,true);assert.equal(el('study-sections-panel').hidden,true);assert.equal(el('study-sections-toggle').focused,true);
 el('study-menu-toggle').click();h.events.click({target:{}});assert.equal(el('study-menu-panel').hidden,true);
});
test('al iniciar centra el cuadro entre el transporte y Player, no cada pulso, y permite elegir partitura',()=>{
 const h=harness();
 h.api.onStart();h.flush();assert.equal(h.scrolls[0].top,-144);
 h.api.onMeasure(2);h.flush();assert.equal(h.scrolls.length,2);
 h.api.onMeasure(2);h.flush();assert.equal(h.scrolls.length,2);
 h.api.setFocus('score');h.flush();assert.equal(h.api.followsMeasures(),false);
 assert.equal(h.el('.scorebox').scrolled,true);
 h.api.onStart();h.flush();assert.equal(h.scrolls.length,2);
 h.song.id='otro';h.api.refresh();assert.equal(h.api.followsMeasures(),true);
});
test('la barra lateral ya no gestiona repertorios, administración queda dentro de herramientas y diseño solo en Inicio',()=>{
 const html=fs.readFileSync('index.html','utf8'),css=fs.readFileSync('minimal-interface.css','utf8');
 const sidebar=html.match(/<aside class="sidebar"[\s\S]*?<\/aside>/)[0];
 assert.match(sidebar,/id="access-admin-open"[^>]*hidden/);
 assert.match(sidebar,/id="song-search"/);
 assert.doesNotMatch(sidebar,/id="(?:repertoire-filter|repertoire-list|repertoire-members|create-repertoire)"/);
 assert.doesNotMatch(html,/id="(?:mq-seek|admin-settings-layout)"/);
 assert.match(css,/body\.app:not\(\.home\) #ui3-layout-control/);
 assert.match(css,/body\.app\.study \.top/);
 assert.match(html,/id="study-sections-panel"[^>]*hidden/);
 assert.match(html,/id="study-menu-panel"[^>]*hidden/);
 for(const asset of ['minimal-interface.js?v=20261222','minimal-interface.css?v=20261222'])assert.ok(fs.readFileSync('sw.js','utf8').includes(asset));
});
