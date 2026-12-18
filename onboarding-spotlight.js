/* Foco visual y flecha sobre el control real. Sin librerías ni imágenes. */
(function(){
 'use strict';
 const NS='http://www.w3.org/2000/svg',core=window.KernnelOnboardingCore;let serial=0;
 function make(tag,attrs={}){const e=document.createElementNS(NS,tag);for(const [k,v] of Object.entries(attrs))e.setAttribute(k,v);return e;}
 function viewport(){
  const doc=document.documentElement,v=window.visualViewport;
  return {left:v?.offsetLeft||0,top:v?.offsetTop||0,width:Math.min(doc.clientWidth,v?.width||innerWidth),height:v?.height||innerHeight};
 }
 function rendered(target){
  if(!target?.isConnected||!target.getClientRects().length||target.closest('[hidden],[aria-hidden="true"],[inert]'))return false;
  for(let node=target;node&&node.nodeType===1;node=node.parentElement){
   const c=getComputedStyle(node);
   if(c.display==='none'||c.visibility==='hidden'||c.visibility==='collapse'||Number(c.opacity)===0)return false;
  }
  return true;
 }
 // El rectángulo del DOM no basta: un panel retraído puede tener medidas, pero
 // estar fuera del viewport, recortado por un antecesor o bajo un diálogo.
 function visibleRect(target,view=viewport()){
  if(!rendered(target))return null;
  const r=target.getBoundingClientRect();
  let left=Math.max(r.left,view.left),top=Math.max(r.top,view.top),right=Math.min(r.right,view.left+view.width),bottom=Math.min(r.bottom,view.top+view.height);
  for(let node=target.parentElement;node&&node!==document.body;node=node.parentElement){
   const c=getComputedStyle(node),a=node.getBoundingClientRect();
   if(/hidden|clip|scroll|auto/.test(c.overflowX)){left=Math.max(left,a.left);right=Math.min(right,a.right);}
   if(/hidden|clip|scroll|auto/.test(c.overflowY)){top=Math.max(top,a.top);bottom=Math.min(bottom,a.bottom);}
  }
  if(right-left<Math.min(16,r.width/2)||bottom-top<Math.min(16,r.height/2)||right<=left||bottom<=top)return null;
  // Un control bajo otro componente (p. ej. transporte fijo) no es alcanzable.
  const hit=document.elementFromPoint((left+right)/2,(top+bottom)/2);
  if(!hit||!(hit===target||target.contains(hit)))return null;
  return {left,top,right,bottom};
 }
 class Spotlight{
  constructor(card,{instructionId='onboarding-instruction',errorId='onboarding-error'}={}){
   this.descriptions=[instructionId,errorId];const markerId='tutorial-arrow-'+(++serial);
   this.card=card;this.target=null;this.frame=0;this.active=false;this.inline=false;
   this.layer=document.createElement('div');this.layer.className='onboarding-layer';this.layer.hidden=true;
   this.svg=make('svg',{'aria-hidden':'true',class:'onboarding-canvas'});
   const defs=make('defs'),marker=make('marker',{id:markerId,viewBox:'0 0 12 12',refX:'10',refY:'6',markerWidth:'10',markerHeight:'10',orient:'auto',markerUnits:'userSpaceOnUse'});
   marker.append(make('path',{d:'M 1 1 L 11 6 L 1 11 Z',fill:'#ffd28a'}));defs.append(marker);
   this.shade=make('path',{'fill-rule':'evenodd',class:'onboarding-shade'});
   this.ring=make('rect',{rx:'10',class:'onboarding-ring'});
   this.arrow=make('path',{class:'onboarding-arrow','marker-end':'url(#'+markerId+')'});
   this.svg.append(defs,this.shade,this.ring,this.arrow);this.layer.append(this.svg,card);document.body.append(this.layer);
   this.schedule=()=>{if(this.active&&!this.frame)this.frame=requestAnimationFrame(()=>{this.frame=0;this.layout();});};
   window.addEventListener('resize',this.schedule);document.addEventListener('scroll',this.schedule,true);
   window.visualViewport?.addEventListener('resize',this.schedule);window.visualViewport?.addEventListener('scroll',this.schedule);
   document.addEventListener('click',this.schedule,true);document.addEventListener('toggle',this.schedule,true);
   this.observer=window.ResizeObserver?new ResizeObserver(this.schedule):null;
  }
  clearTarget(){
   if(this.target){this.target.classList.remove('onboarding-target');
    const ids=(this.target.getAttribute('aria-describedby')||'').split(/\s+/).filter(id=>id&&!this.descriptions.includes(id));
    if(ids.length)this.target.setAttribute('aria-describedby',ids.join(' '));else this.target.removeAttribute('aria-describedby');
   }
   this.target=null;
  }
  show(target,{focus=false}={}){
   const changed=target!==this.target;this.active=true;
   if(changed){this.clearTarget();this.target=target;this.observer?.disconnect();this.observer?.observe(this.card);
    if(target){target.classList.add('onboarding-target');const old=target.getAttribute('aria-describedby')||'';target.setAttribute('aria-describedby',(old+' '+this.descriptions.join(' ')).trim());this.observer?.observe(target);}
   }
   if(changed||focus||!this.card.isConnected)this.inline=false;
   const host=target?.closest('dialog[open]')||document.body;
   if(this.layer.parentElement!==host){this.layer.parentElement?.classList.remove('onboarding-host','onboarding-low-space');host.append(this.layer);if(host!==document.body)host.classList.add('onboarding-host');}
   if(!this.inline){this.card.classList.remove('onboarding-inline');this.layer.append(this.card);this.layer.hidden=false;}
   this.card.hidden=false;
   if(focus&&rendered(target)){
    target.scrollIntoView({block:'center',inline:'nearest',behavior:'auto'});
    if(!target.disabled&&target.matches('input,button,select,textarea,a,[tabindex]'))target.focus?.({preventScroll:true});
    else this.card.focus?.({preventScroll:true});
   }
   this.schedule();
  }
  hide(){this.active=false;this.inline=false;this.clearTarget();this.observer?.disconnect();this.layer.hidden=true;this.layer.parentElement?.classList.remove('onboarding-host','onboarding-low-space');this.card.hidden=true;this.card.classList.remove('onboarding-inline');this.layer.append(this.card);document.body.append(this.layer);if(this.frame)cancelAnimationFrame(this.frame);this.frame=0;}
  inFlow(host){
   this.inline=true;this.layer.hidden=true;host.classList.remove('onboarding-host','onboarding-low-space');
   this.card.classList.add('onboarding-inline');
   Object.assign(this.card.style,{left:'',top:'',width:'',maxHeight:''});
   this.card.hidden=false;
   if(host!==document.body){if(this.card.parentElement!==host)host.append(this.card);}
   else {
    const shell=document.querySelector('.shell');
    if(shell&&this.card.nextElementSibling!==shell)shell.before(this.card);
    else if(!shell&&this.card.parentElement!==host)host.append(this.card);
   }
  }
  layout(){
   if(!this.active)return;
   const target=this.target,view=viewport();
   const host=this.layer.parentElement,low=view.height<500;
   const other=[...document.querySelectorAll('dialog[open]')].some(d=>d!==host);
   if(other){this.layer.hidden=true;this.card.hidden=true;return;}
   this.card.hidden=false;
   if(host?.matches('dialog')){host.classList.toggle('onboarding-low-space',low&&!this.inline);host.style.setProperty('--onboarding-top',(view.top+12)+'px');}
   this.card.classList.toggle('onboarding-compact',low);
   if(this.inline){this.inFlow(host);return;}
   // Mantenemos el propio aviso fuera del hit-test durante la medición.
   this.card.style.visibility='hidden';this.layer.hidden=false;
   const rect=visibleRect(target,view);
   if(!rect){this.card.style.visibility='';this.inFlow(host);return;}
   const hole={left:Math.max(view.left,rect.left-7),top:Math.max(view.top,rect.top-7),right:Math.min(view.left+view.width,rect.right+7),bottom:Math.min(view.top+view.height,rect.bottom+7)};
   const width=Math.max(0,Math.min(360,view.width-24));this.card.style.width=width+'px';this.card.style.maxHeight='none';
   const natural=Math.ceil(this.card.getBoundingClientRect().height),body=this.card.querySelector('.onboarding-body');
   const minimum=Math.max(80,natural-(body?.getBoundingClientRect().height||0)+Math.min(36,body?.getBoundingClientRect().height||0));
   const layout=core.coachLayout(view,hole,natural,minimum);
   if(!layout.card){this.card.style.visibility='';this.inFlow(host);return;}
   Object.assign(this.card.style,{left:layout.card.left+'px',top:layout.card.top+'px',maxHeight:layout.card.maxHeight+'px'});
   const measured=this.card.getBoundingClientRect(),overlap=measured.left<hole.right&&measured.right>hole.left&&measured.top<hole.bottom&&measured.bottom>hole.top;
   if(overlap||measured.left<view.left||measured.right>view.left+view.width||measured.top<view.top||measured.bottom>view.top+view.height){this.card.style.visibility='';this.inFlow(host);return;}
   this.card.style.visibility='';
   this.svg.setAttribute('viewBox',`0 0 ${innerWidth} ${innerHeight}`);this.svg.setAttribute('width',innerWidth);this.svg.setAttribute('height',innerHeight);
   this.shade.setAttribute('d',`M0 0H${innerWidth}V${innerHeight}H0Z M${hole.left} ${hole.top}H${hole.right}V${hole.bottom}H${hole.left}Z`);
   for(const [key,value] of Object.entries({x:hole.left,y:hole.top,width:hole.right-hole.left,height:hole.bottom-hole.top}))this.ring.setAttribute(key,value);
   const [a,b]=layout.from,[x,y]=layout.to;
   this.arrow.setAttribute('d',`M ${a} ${b} Q ${(a+x)/2} ${(b+y)/2} ${x} ${y}`);
  }
 }
 Spotlight.rendered=rendered;Spotlight.visibleTarget=target=>!!visibleRect(target);
 window.KernnelOnboardingSpotlight=Spotlight;
})();
