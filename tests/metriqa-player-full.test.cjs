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
ui.view='study';await w.MetriqaPlayer.render();assert(els['metriqa-player-slot'].frame===first,'conserva reproductor al estudiar');
state.song={id:'s2',nombre:'Dos'};await w.MetriqaPlayer.render();let second=els['metriqa-player-slot'].frame;assert(second!==first&&shutdown===1,'detiene al cambiar tema');assert(w.MetriqaPlayerBridge.read(first.contentWindow)===null,'aísla tema anterior');assert(w.MetriqaPlayerBridge.read(second.contentWindow).song==='s2','asocia nuevo tema');
set.key('compases-v1:u2');assert(w.MetriqaPlayerBridge.read(second.contentWindow)===null,'aísla cuenta anterior');w.MetriqaPlayer.revoke();await settle();assert(els['metriqa-player-host'].hidden,'oculta al salir');
}
test('Player Full: autorización y aislamiento de sesión',async()=>verify(fs.readFileSync(path.join(__dirname,'../metriqa-player-bridge.js'),'utf8'),(ok,msg)=>assert.ok(ok,msg)));
