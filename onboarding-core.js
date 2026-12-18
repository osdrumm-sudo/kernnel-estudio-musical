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
 function inputError(kind,value,{count=256,start=1,meters=[]}={}){
  const text=String(value??'').trim(),n=Number(text);
  if(kind==='name')return text&&text.length<=120?'':'Escribe un nombre de entre 1 y 120 caracteres.';
  if(kind==='title')return text&&text.length<=150?'':'Escribe un título de entre 1 y 150 caracteres.';
  if(kind==='meter')return meters.includes(text)?'':'Selecciona una métrica de la lista.';
  if(kind==='count')return text&&Number.isInteger(n)&&n>=1&&n<=256?'':'Elige una cantidad entera de 1 a 256 compases.';
  if(kind==='tempo')return text&&Number.isFinite(n)&&n>=30&&n<=300?'':'Elige un tempo de 30 a 300 BPM.';
  if(kind==='loop-start'||kind==='loop-end')return text&&Number.isInteger(n)&&n>=1&&n<=count&&(kind!=='loop-end'||n>=start)?'':'Elige un compás válido; el final debe ser igual o posterior al inicio.';
  return '';
 }
 // Coordinates use the visual viewport, including a mobile keyboard's reduced height.
 function coachLayout(view,target,desiredHeight=220,minimumHeight=80){
  const margin=12,gap=34,left=view.left||0,top=view.top||0;
  const right=left+view.width,bottom=top+view.height,width=Math.min(360,view.width-2*margin);
  const clamp=(n,a,b)=>Math.max(a,Math.min(b,n));
  if(width<120||view.height<2*margin+minimumHeight||!target||
     target.right<=left||target.left>=right||target.bottom<=top||target.top>=bottom)
   return {side:'inline',card:null,from:null,to:null};
  // Nunca inventar espacio: la tarjeta debe caber sin intersectar el control.
  const sides=[
   {side:'bottom',space:bottom-margin-target.bottom-gap},
   {side:'top',space:target.top-top-margin-gap}
  ];
  if(target.left-left-margin-gap>=width)sides.push({side:'left',space:view.height-2*margin});
  if(right-margin-target.right-gap>=width)sides.push({side:'right',space:view.height-2*margin});
  const viable=sides.filter(s=>s.space>=Math.min(desiredHeight,minimumHeight));
  if(!viable.length)return {side:'inline',card:null,from:null,to:null};
  const chosen=viable.find(s=>s.space>=desiredHeight)||viable.reduce((a,b)=>a.space>b.space?a:b);
  const height=Math.min(desiredHeight,chosen.space);
  let x=clamp((target.left+target.right-width)/2,left+margin,right-margin-width);
  let y=chosen.side==='bottom'?target.bottom+gap:target.top-gap-height;
  if(chosen.side==='left'||chosen.side==='right'){
   x=chosen.side==='left'?target.left-gap-width:target.right+gap;
   y=clamp((target.top+target.bottom-height)/2,top+margin,bottom-margin-height);
  }
  y=clamp(y,top+margin,bottom-margin-height);
  const card={left:x,top:y,width,height,maxHeight:chosen.space};
  let from,to;
  const cx=clamp((target.left+target.right)/2,left+margin,right-margin),cy=clamp((target.top+target.bottom)/2,top+margin,bottom-margin);
  if(chosen.side==='top'){from=[clamp(cx,x+24,x+width-24),y+height+3];to=[cx,target.top-4];}
  else if(chosen.side==='bottom'){from=[clamp(cx,x+24,x+width-24),y-3];to=[cx,target.bottom+4];}
  else if(chosen.side==='left'){from=[x+width+3,y+height/2];to=[target.left-4,cy];}
  else {from=[x-3,y+height/2];to=[target.right+4,cy];}
  return {card,from,to,side:chosen.side};
 }
 const api={clean,merge,same,firstStep,shouldWelcome,Account,inputError,coachLayout};
 if(typeof module!=='undefined')module.exports=api;else root.KernnelOnboardingCore=api;
})(typeof window!=='undefined'?window:globalThis);
