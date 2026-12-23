'use strict';
const {test}=require('node:test'),assert=require('node:assert/strict'),vm=require('node:vm'),fs=require('node:fs');
function harness(viewport=null){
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
 const window={visualViewport:viewport,scrollY:0,scrollBy:args=>scrolls.push(args),addEventListener(k,f){winEvents[k]=f}};
 const ctx={document,ui,clock,window,current:()=>song,innerWidth:1024,innerHeight:768,getComputedStyle:()=>({top:'0'}),requestAnimationFrame:f=>{frames.set(++frameId,f);return frameId},cancelAnimationFrame:i=>frames.delete(i)};
 el('study-sections').hidden=false;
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
test('al iniciar cierra el menú y delega el seguimiento únicamente en la partitura',()=>{
 const h=harness();h.el('study-menu-toggle').click();h.api.onStart();
 assert.equal(h.el('study-menu-panel').hidden,true);h.flush();assert.equal(h.scrolls.length,0);
 assert.equal(h.api.followsMeasures,undefined);
 const html=fs.readFileSync('index.html','utf8');
 assert.match(html,/if\(ui.study&&position.phase==='play'&&x.scroll\)followStudyMeasure\(measure\)/);
 assert.doesNotMatch(html,/id="study-measure-focus"/);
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
 for(const asset of ['minimal-interface.js?v=20261222-inline-notes','minimal-interface.css?v=20261222-inline-notes'])assert.ok(fs.readFileSync('sw.js','utf8').includes(asset));
});

test('menu abre desde el comienzo y su área de scroll cabe en el viewport visual del iPad',()=>{
 const viewport={width:980,height:570,offsetLeft:0,offsetTop:0,addEventListener(){}};
 const {el}=harness(viewport),panel=el('study-menu-panel'),trigger=el('study-menu-toggle');
 trigger.getBoundingClientRect=()=>({top:40,bottom:114,right:912,left:858,height:74});
 panel.scrollHeight=680;panel.scrollTop=175;trigger.click();
 assert.equal(panel.scrollTop,0);assert.equal(panel.hidden,false);assert.equal(panel.style.width,'350px');
 assert.equal(panel.style.top,'122px');assert.ok(parseFloat(panel.style.maxHeight)+parseFloat(panel.style.top)<=viewport.height-12);
 assert.ok(parseFloat(panel.style.width)+parseFloat(panel.style.left)<=viewport.width-12);
});
test('viewport reducido horizontal no fuerza el menú fuera de la pantalla',()=>{
 const vp={width:330,height:200,offsetLeft:30,offsetTop:10,addEventListener(){}};
 const {el}=harness(vp),panel=el('study-menu-panel'),trigger=el('study-menu-toggle');
 trigger.getBoundingClientRect=()=>({top:80,bottom:145,right:350,left:300,height:65});panel.scrollHeight=800;trigger.click();
 assert.equal(panel.style.top,'22px');assert.equal(panel.style.maxHeight,'176px');assert.equal(panel.style.width,'306px');
 assert.equal(panel.style.left,'42px');
 const css=fs.readFileSync('minimal-interface.css','utf8'),html=fs.readFileSync('index.html','utf8');
 assert.match(html,/id="study-aids-title">Ayudas de estudio<\/strong>/);
 assert.doesNotMatch(html,/<fieldset id="study-aids"/);
 assert.match(css,/#study-aids-title\{[^}]*white-space:nowrap/);
 assert.match(css,/overflow-y:auto/);
});
