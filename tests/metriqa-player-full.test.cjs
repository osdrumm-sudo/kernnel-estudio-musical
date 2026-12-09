'use strict';
const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
async function verify(source,assert){
const els={};let song={id:'s1',nombre:'Uno'},ui={view:'edit'},key='compases-v1:u1',loaded=true,shutdown=0,fetches=0;
const classes=new Set();
const doc={body:{classList:{contains:x=>classes.has(x),add:x=>classes.add(x),remove:x=>classes.delete(x)},style:{setProperty(){}}},getElementById:id=>els[id],createElement(){const w={MetriqaPlayerView:{expand(){},rename(){},shutdown(){shutdown++}}};return {contentWindow:w,style:{},addEventListener(){},remove(){}}}};
els['metriqa-player-host']={hidden:true,getBoundingClientRect:()=>({height:230})};
els['metriqa-player-slot']={replaceChildren(f){this.frame=f}};
els['metriqa-player-expand']={addEventListener(){},setAttribute(){}};
const w={addEventListener(){}},fetch=async()=>{fetches++;return{ok:true,text:async()=>'<html></html>'}};
const run=new Function('window','document','fetch','state',`let {ui}=state;let loadedStorage=true;let KEY='compases-v1:u1';const current=()=>state.song; ${source};return {key:v=>KEY=v,loaded:v=>loadedStorage=v}`);
const state={song,ui};let set=run(w,doc,fetch,state);const settle=async()=>{for(let i=0;i<10;i++)await Promise.resolve()};
w.MetriqaPlayer.authorize('u1',false);await settle();assert(fetches===0,'Free sin reproductor');
w.MetriqaPlayer.authorize('u1',true);await settle();let first=els['metriqa-player-slot'].frame;assert(!!first,'administrador puede abrir Player');assert(w.MetriqaPlayerBridge.read(first.contentWindow).song==='s1','asocia canción real');assert(w.MetriqaPlayerBridge.read({})===null,'rechaza otro frame');
assert(!w.MetriqaPlayerBridge.setExpanded({},true),'rechaza apertura desde otro frame');
assert(w.MetriqaPlayerBridge.setExpanded(first.contentWindow,true),'abre panel autorizado');assert(first.style.height==='min(78dvh, 640px)','panel expandido');
w.MetriqaPlayerBridge.resize(first.contentWindow,76);assert(first.style.height==='min(78dvh, 640px)','altura de barra no cierra panel');
assert(w.MetriqaPlayerBridge.setExpanded(first.contentWindow,false),'cierra panel');assert(first.style.height==='78px','recupera altura compacta');
ui.view='study';await w.MetriqaPlayer.render();assert(els['metriqa-player-slot'].frame===first,'conserva reproductor al estudiar');
state.song={id:'s2',nombre:'Dos'};await w.MetriqaPlayer.render();let second=els['metriqa-player-slot'].frame;assert(second!==first&&shutdown===1,'detiene al cambiar tema');assert(w.MetriqaPlayerBridge.read(first.contentWindow)===null,'aísla tema anterior');assert(w.MetriqaPlayerBridge.read(second.contentWindow).song==='s2','asocia nuevo tema');
set.key('compases-v1:u2');assert(w.MetriqaPlayerBridge.read(second.contentWindow)===null,'aísla cuenta anterior');w.MetriqaPlayer.revoke();await settle();assert(els['metriqa-player-host'].hidden,'oculta al salir');
}
test('Player Full: autorización y aislamiento de sesión',async()=>verify(fs.readFileSync(path.join(__dirname,'../metriqa-player-bridge.js'),'utf8'),(ok,msg)=>assert.ok(ok,msg)));

test('Player V0.3 conserva IndexedDB y presenta accesos compactos sin duplicar controles',()=>{
 const source=fs.readFileSync(path.join(__dirname,'../metriqa-player-v02.html'),'utf8');
 const code=source.match(/<script>([\s\S]*?)<\/script>/)[1];
 assert.doesNotThrow(()=>new (require('node:vm').Script)(code));
 assert.ok(source.includes("DB='metriqa-player-full-v02:'+scope.account,STORE='songs'"));
 assert.ok(source.includes("os=>os.get(scope.song)"));
 for(const id of ['quick-speed','quick-loop','quick-markers','quick-file','quick-more','pop-close','player-popover'])assert.ok(source.includes(id),id);
 for(const id of ['file','verify-save','export-song','import-song','rate','pitch','a','b','loop','volume','markers','play','stop','seek'])assert.equal([...source.matchAll(new RegExp('id="'+id+'"','g'))].length,1,id);
 assert.ok(source.includes("bridge.setExpanded(window,false)"));
 assert.ok(source.includes("document.body.classList.toggle('compact-host',!on)"));
});
