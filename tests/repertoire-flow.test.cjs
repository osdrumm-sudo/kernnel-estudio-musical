'use strict';
const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),vm=require('node:vm');
const file=p=>fs.readFileSync(path.join(__dirname,'..',p),'utf8');
function harness(){
 const songs=['a','b','c'].map(id=>({id,nombre:'Tema '+id,notas:[''],estudio:{bpm:120,meter:'4/4'}}));
 const D={temas:songs,repertorios:[{id:'r1',nombre:'Uno',songs:['a','b','c']},{id:'r2',nombre:'Dos',songs:['b','a']}]};
 const ui={view:'home',homeOpenReps:['r1','r2'],homeOrganizeReps:[]},saved=[];
 function mk(tag,props={},children=[]){
  const el={tag,props,setAttribute(k,v){this.props[k]=v},children:[...children],dataset:{},disabled:!!props.disabled,events:{},append(...nodes){this.children.push(...nodes)},replaceChildren(...nodes){this.children=nodes},addEventListener(name,fn){this.events[name]=fn},focus(){this.focused=true},querySelectorAll(sel){return all(this).filter(n=>matches(n,sel))},querySelector(sel){return this.querySelectorAll(sel)[0]||null}};
  for(const [key,value] of Object.entries(props))if(key.startsWith('data-'))el.dataset[key.slice(5).replace(/-([a-z])/g,(_,c)=>c.toUpperCase())]=value;
  return el;
 }
 const all=el=>[el,...el.children.flatMap(all)];
 const matches=(el,sel)=>sel.startsWith('.')?(el.props.class||'').split(' ').includes(sel.slice(1)):sel==='[data-order-song]'?!!el.dataset.orderSong:false;
 const container=mk('div'),create=mk('form');
 const ctx={D,ui,KEY:'testing',loadedStorage:true,$:id=>id==='home-repertories'?container:create,mk,info:text=>mk('p',{text}),button:(text,fn,cls,props={})=>{const b=mk('button',{...props,text,class:cls});b.events.click=fn;return b},window:{},document:{querySelectorAll:sel=>container.querySelectorAll(sel)},save:()=>saved.push(JSON.parse(JSON.stringify(D)))};
 vm.runInNewContext(file('ui-v2.js').replace(/\ninitV2\(\);\s*$/,'\n'),ctx);
 ctx.renderHomeV2();
 return {ctx,D,ui,container,saved,card:id=>container.children.find(c=>c.dataset.repertoireId===id),all};
}
test('el acceso para ordenar aparece al principio de cada repertorio, no al final',()=>{
 const h=harness(),card=h.card('r1'),list=card.querySelector('.home-rep-songs');
 assert.equal(list.children[0].props.class,'home-rep-organize');
 assert.match(list.children[0].children[0].props.text,/Ordenar canciones/);
 assert.equal(card.querySelectorAll('.home-song').length,3);
 assert.equal(h.card('__sin_repertorio__')?.querySelector('.home-order-toggle'),null);
});
test('ordenación por flechas: guarda solo el repertorio seleccionado y actualiza la lista sin duplicar tarjetas',()=>{
 const h=harness();h.card('r1').querySelector('.home-order-toggle').events.click();
 const open=h.card('r1');
 assert.equal(open.querySelectorAll('.home-song').length,0);
 assert.equal(open.querySelectorAll('.home-order-row').length,3);
 const buttons=open.querySelectorAll('[data-order-song]');
 assert.equal(buttons.find(b=>b.dataset.orderSong==='a'&&b.dataset.orderOffset==='-1').disabled,true);
 buttons.find(b=>b.dataset.orderSong==='c'&&b.dataset.orderOffset==='-1').events.click();
 assert.deepEqual(h.D.repertorios[0].songs,['a','c','b']);
 assert.deepEqual(h.D.repertorios[1].songs,['b','a']);
 assert.equal(h.saved.length,1);
 assert.equal(h.card('r1').querySelectorAll('.home-order-row')[1].children[0].props.text,'2. Tema c');
 h.card('r1').querySelector('.home-order-toggle').events.click();
 assert.deepEqual(h.card('r1').querySelectorAll('.home-song-name').map(n=>n.props.text),['Tema a','Tema c','Tema b']);
});
test('el orden no cambia sin almacenamiento cargado, fuera de Inicio, o en límites inválidos',()=>{
 const h=harness();assert.equal(h.ctx.changeRepertoireOrderV2('r1','a',-1),false);
 assert.equal(h.ctx.changeRepertoireOrderV2('r1','a',2),false);
 assert.equal(h.ctx.changeRepertoireOrderV2('r1','fantasma',1),false);
 h.ctx.loadedStorage=false;assert.equal(h.ctx.changeRepertoireOrderV2('r1','b',1),false);
 h.ctx.loadedStorage=true;h.ui.view='study';assert.equal(h.ctx.changeRepertoireOrderV2('r1','b',1),false);
 assert.deepEqual(h.D.repertorios[0].songs,['a','b','c']);assert.equal(h.saved.length,0);
});
test('la paleta UI3 mezcla fondos del menú con su panel y conserva contraste accesible',()=>{
 const styles=file('design-layout.css'),themes=file('ui3-layout.css'),modules=file('ui-v2.css');
 assert.match(styles,/html\[data-ui3\]\[data-metriqa-palette\]:not\(\[data-contrast="true"\]\) body\.app \.menu-unit \.accordion\s*\{\s*background:color-mix\(in srgb,var\(--module-bg\) 12%,var\(--panel\)\);color:var\(--ink\)/);
 assert.match(styles,/background:color-mix\(in srgb,var\(--module-bg\) 28%,var\(--panel\)\);color:var\(--ink\)/);
 const rgb=hex=>hex.slice(1).match(/../g).map(x=>parseInt(x,16)/255);
 const lum=colors=>colors.map(v=>v<=.04045?v/12.92:((v+.055)/1.055)**2.4).reduce((s,v,i)=>s+v*[.2126,.7152,.0722][i],0);
 const ratio=(a,b)=>{const x=lum(a),y=lum(b);return (Math.max(x,y)+.05)/(Math.min(x,y)+.05)};
 const palettes=[...themes.matchAll(/--panel:(#[\da-f]{3,6});[^}]*?--ink:(#[\da-f]{6});--muted:(#[\da-f]{6})/gi)];
 const colors=[...modules.matchAll(/--module-bg:(#[\da-f]{6})/gi)].map(m=>rgb(m[1]));
 assert.ok(palettes.length>=5);assert.equal(colors.length,7);
 for(const [,p,i,m] of palettes){
  const panel=rgb(p.length===4?'#'+[...p.slice(1)].map(x=>x+x).join(''):p),ink=rgb(i),muted=rgb(m);
  for(const module of colors)for(const weight of [.12,.18,.28]){
    const bg=panel.map((v,j)=>v*(1-weight)+module[j]*weight);
    assert.ok(ratio(ink,bg)>=4.5, i+' vs '+p+' '+weight);
    if(weight===.12)assert.ok(ratio(muted,bg)>=4.5,m+' vs '+p);
  }
 }
});
test('las flechas conservan canciones y color, se recupera el orden recibido de otro equipo',()=>{
 const h=harness();h.ui.repTools=true;h.ctx.renderHomeV2();
 const control=(id,key)=>h.all(h.card(id)).find(e=>e.props['data-rep-action']===key);
 assert.equal(control('r1','move-1').disabled,true);
 assert.equal(control('r2','move1').disabled,true);
 control('r2','colorviolet').events.click();
 control('r2','move-1').events.click();
 assert.deepEqual(h.D.repertorios.map(r=>r.id),['r2','r1']);
 assert.deepEqual(h.D.repertorios[0].songs,['b','a']);
 assert.equal(h.card('r2').children[0].props['data-rep-tint'],'violet');
 assert.equal(h.saved.length,2);
 const o={repertorios:h.saved[1].repertorios.reverse()};
 const html=file('index.html');
 vm.runInNewContext(html.slice(html.indexOf('const repRank='),html.indexOf(' o.prefs={...fresh().prefs')),{o});
 assert.deepEqual(o.repertorios.map(r=>r.id),['r2','r1']);
 assert.equal(o.repertorios[0].headerColor,'violet');
 assert.equal(h.ctx.editRepV2('testing','r2','color','red;'),false);
 assert.equal(h.ctx.editRepV2('other','r2','move',1),false);
 control('r2','color').events.click();
 assert.equal(h.D.repertorios[0].headerColor,undefined);
});
test('seis tintes con contraste de texto de al menos 4,5 a 1 en las paletas de diseño',()=>{
 const rgb=s=>s.slice(1).match(/../g).map(v=>parseInt(v,16)/255);
 const lum=a=>a.map(v=>v<=.04045?v/12.92:((v+.055)/1.055)**2.4).reduce((s,v,i)=>s+v*[.2126,.7152,.0722][i],0);
 const colors=vm.runInNewContext('repColorsV2',harness().ctx).slice(1);
 assert.equal(colors.length,6);
 const palettes=[...file('ui3-layout.css').matchAll(/--panel:(#[a-f0-9]{3,6});[^}]*?--ink:(#[a-f0-9]{6});/gi)];
 assert.ok(palettes.length>=5);
 for(const [,p,ink] of palettes)for(const [key,name,c] of colors){
  const bg=rgb(p==='#fff'?'#ffffff':p).map((v,i)=>v*.77+rgb(c)[i]*.23);
  const x=lum(bg),y=lum(rgb(ink));
  assert.ok((Math.max(x,y)+.05)/(Math.min(x,y)+.05)>=4.5,name+' '+p);
 }
 assert.ok(file('design-layout.css').includes('var(--rep-tint) 23%,var(--panel)'));
});
