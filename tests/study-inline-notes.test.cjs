'use strict';
const {test}=require('node:test'),assert=require('node:assert/strict'),vm=require('node:vm'),fs=require('node:fs');
const A=require('../study-aids.js');
const source=fs.readFileSync('index.html','utf8'),code=source.slice(source.indexOf('function renderScore(){'),source.indexOf('function loadBeatDraft('));
class Node {
 constructor(tag,props={},children=[]){this.tag=tag;this.props=props;this.children=[...children];this.style={setProperty(){}};this.events={}}
 append(...children){this.children.push(...children)}
 replaceChildren(){this.children=[]}
 setAttribute(k,v){this.props[k]=v}
 addEventListener(k,f){this.events[k]=f}
 has(cls){return (this.props.class||'').split(' ').includes(cls)}
 find(cls){return this.children.find(n=>n.has(cls))}
}
function renderHarness(){
 const song={id:'s',notas:['Entrada\nMuy suave <b>literal</b>','', 'Final'],tiempos:[[{txt:'Acentúa 1'},{img:'data:image/png;base64,A'},{txt:'Redoble largo sin espacios ABCDEFGHIJKLMNOPQRSTUVWXYZ'}],[],[]],
  secciones:[],estudio:{meter:'4/4',practiceBpm:98,zoom:'auto',marcadores:[]}};
 const score=new Node('score'),ui={study:true};
 const g={current:()=>song,$:()=>score,ui,window:{MetriqaStudyAids:A},studyComments:{reset(){}},setStudiedSong(){},setting:t=>t.estudio,
  beatsPerMeasure:()=>4,esc:s=>s,mk:(tag,props,children)=>new Node(tag,props,children),button:(text,fn,cls,props)=>new Node('button',{text,class:cls,...props}),
  studiedMeasures:new Set(),NOTE4:'N',NOTE8:'C',applyPulseColor(){},visualUpdate(){}};
 vm.createContext(g);vm.runInContext(code,g);
 return {song,score,ui,g,render(){g.renderScore();return score.children[0].children.filter(n=>n.has('measure'))}};
}
test('renderScore coloca texto completo y pulsos identificados después de la fila de figuras y sin botón Nota',()=>{
 const h=renderHarness(),[m,empty,final]=h.render();
 assert.equal(m.find('measure-header').find('measure-comment'),undefined);
 const a=m.find('study-inline-annotations');assert.equal(m.children.indexOf(a),m.children.indexOf(m.find('beats'))+1);
 assert.equal(a.find('study-inline-note').props.text,h.song.notas[0]);
 assert.equal(a.children[1].children[0].props.text,'Pulso 1: ');
 assert.equal(a.children[1].children[1].props.text,'Acentúa 1');
 assert.equal(a.children[2].children[0].props.text,'Pulso 3: ');
 assert.equal(a.children[2].children[1].props.text,h.song.tiempos[0][2].txt);
 assert.equal(empty.find('study-inline-annotations'),undefined);assert.equal(final.find('study-inline-annotations').children[0].props.text,'Final');
 const beats=m.find('beats').children;assert.equal(beats[0].tag,'div');assert.equal(beats[1].tag,'button');assert.equal(beats[1].props['data-study-image'],'true');assert.equal(beats[1].children[0].tag,'img');
});
test('ocultar notas elimina texto y miniaturas del compás sin borrar datos ni alterar la edición',()=>{
 const h=renderHarness(),before=JSON.stringify([h.song.notas,h.song.tiempos]);
 A.set(h.song,'measure',1,'notes',false);
 let [m,,final]=h.render();assert.equal(m.find('study-inline-annotations'),undefined);assert.ok(final.find('study-inline-annotations'));assert.equal(m.find('beats').children[1].children.length,0);
 h.ui.study=false;[m]=h.render();assert.equal(m.find('measure-note').props.value,h.song.notas[0]);assert.equal(m.find('beats').children[1].children[0].tag,'img');
 assert.equal(JSON.stringify([h.song.notas,h.song.tiempos]),before);
 h.ui.study=true;A.set(h.song,'song',1,'notes',true);[m]=h.render();assert.ok(m.find('study-inline-annotations'));
});
test('la vista ampliada se abre exclusivamente por imagen y conserva cierre mediante teclado',()=>{
 function element(tag='div'){
  return {tag,hidden:true,children:[],events:{},style:{},offsetWidth:300,offsetHeight:200,
   append(...els){this.children.push(...els)},replaceChildren(){this.children=[]},setAttribute(k,v){this[k]=v},addEventListener(k,f){this.events[k]=f},
   focus(){this.focused=true},contains(n){return n===this||this.children.includes(n)},querySelector(){return null}};
 }
 const score=element(),popup=element(),image=element('img'),button=element('button'),measure=element();measure.dataset={measure:'3'};
 button.dataset={beat:'1'};button.closest=()=>measure;button.querySelector=()=>image;image.cloneNode=()=>element('img');
 score.append(button);const events={};
 const ctx={document:{getElementById:id=>id==='score'?score:popup,createElement:tag=>element(tag),addEventListener:(k,f)=>{events[k]=f},querySelector:()=>null},
  window:{addEventListener(){}},innerWidth:1024,innerHeight:768};
 vm.createContext(ctx);vm.runInContext(fs.readFileSync('study-comments.js','utf8')+'\nthis.api=studyComments;',ctx);
 assert.equal(popup.hidden,true);assert.equal(score.events.pointerover,undefined);assert.equal(ctx.api.update,undefined);
 score.events.click({target:{closest:()=>null}});assert.equal(popup.hidden,true);
 score.events.click({target:{closest:()=>button}});assert.equal(popup.hidden,false);assert.equal(button['aria-expanded'],'true');assert.equal(popup.children[0].children[0].textContent,'Compás 3 · Pulso 2');
 let prevented=false;events.keydown({key:'Escape',preventDefault(){prevented=true},stopImmediatePropagation(){}});
 assert.equal(popup.hidden,true);assert.equal(button['aria-expanded'],'false');assert.equal(button.focused,true);assert.equal(prevented,true);
});
