/* Preferencias de la guía. Independientes de canciones y repertorios. */
(function(root){
 'use strict';
 const clean=value=>({version:1,seen:value?.version===1&&value.seen===true,
  step:value?.version===1&&Number.isInteger(value.step)&&value.step>=0&&value.step<=4?value.step:0,
  updatedAt:Number.isSafeInteger(value?.updatedAt)&&value.updatedAt>0?value.updatedAt:0});
 const merge=(a,b)=>{a=clean(a);b=clean(b);return {version:1,seen:a.seen||b.seen,step:Math.max(a.step,b.step),updatedAt:Math.max(a.updatedAt,b.updatedAt)}};
 const same=(a,b)=>JSON.stringify(clean(a))===JSON.stringify(clean(b));
 function firstStep(state,library){
  const reps=library.repertorios||[],songs=library.temas||[];
  if(!reps.length||state.step<1)return 1;
  if(!reps.some(r=>r.songs.some(id=>songs.some(s=>s.id===id)))||state.step<2)return 2;
  return state.step<3?3:4;
 }
 function shouldWelcome({verified,dataReady,state,library}){
  return verified&&dataReady&&!state.seen&&state.step===0&&!library.temas?.length&&!library.repertorios?.length;
 }
 class Account{
  constructor({cache,online=()=>true,changed=()=>{},now=Date.now}){Object.assign(this,{cache,online,changed,now});this.generation=0;}
  disconnect(){this.generation++;this.unsubscribe?.();this.unsubscribe=null;this.uid=null;this.changed(null);}
  connect(uid,store){
   this.disconnect();const generation=this.generation;
   this.uid=uid;this.store=store;this.key='kernnel-onboarding-v1:'+encodeURIComponent(uid);
   this.state=clean(null);this.verified=false;this.dataReady=false;this.dirty=false;this.saving=false;this.status='local';this.localOK=true;
   try{this.state=clean(JSON.parse(this.cache.getItem(this.key)||'null'));}catch{}
   this.live=()=>this.uid===uid&&generation===this.generation;
   const live=this.live;
   this.unsubscribe=store.watch((remote,fromServer)=>{
    if(!live())return;
    this.state=merge(this.state,remote);
    if(fromServer)this.verified=true;
    this.dirty=!same(this.state,remote);
    if(fromServer&&!this.dirty)this.status='saved';
    this.persist();this.emit();if(this.dirty&&fromServer)this.flush();
   },()=>{if(live()){this.status='pending';this.emit();}});
   this.emit();
  }
  persist(){try{const raw=JSON.stringify(this.state);this.cache.setItem(this.key,raw);this.localOK=this.cache.getItem(this.key)===raw;}catch{this.localOK=false;}}
  emit(){if(this.uid)this.changed({state:this.state,verified:this.verified,dataReady:this.dataReady,status:this.status,localOK:this.localOK,localOnly:!!this.store.localOnly});}
  ready(){if(this.uid){this.dataReady=true;this.emit();}}
  update(patch){
   if(!this.uid)return;
   this.state=merge(this.state,{...this.state,...patch,version:1,updatedAt:this.now()});
   this.dirty=true;this.persist();this.emit();this.flush();
  }
  async flush(){
   if(!this.uid||!this.dirty||this.saving)return;
   if(!this.online()){this.status='pending';this.emit();return;}
   const live=this.live,store=this.store,value=this.state;
   this.saving=true;this.status='saving';this.emit();
   try{
    const remote=await store.save(value);
    if(!live())return;
    this.state=merge(this.state,remote||value);this.dirty=!same(this.state,remote||value);
    this.persist();this.status=this.dirty?'pending':'saved';
   }catch{if(live()){this.dirty=true;this.status='pending';}}
   finally{if(live()){this.saving=false;this.emit();}}
   // A newer action while saving must be sent, but errors wait for an explicit retry/reconnect.
   if(live()&&this.dirty&&!same(value,this.state))this.flush();
  }
 }
 const api={clean,merge,same,firstStep,shouldWelcome,Account};
 if(typeof module!=='undefined')module.exports=api;else root.KernnelOnboardingCore=api;
})(typeof window!=='undefined'?window:globalThis);
