/* Foco visual y flecha sobre el control real. Sin librerías ni imágenes. */
(function(){
 'use strict';
 const NS='http://www.w3.org/2000/svg',core=window.KernnelOnboardingCore;let serial=0;
 function make(tag,attrs={}){const e=document.createElementNS(NS,tag);for(const [k,v] of Object.entries(attrs))e.setAttribute(k,v);return e;}
 class Spotlight{
  constructor(card,{instructionId='onboarding-instruction',errorId='onboarding-error'}={}){
   this.descriptions=[instructionId,errorId];const markerId='tutorial-arrow-'+(++serial);
   this.card=card;this.target=null;this.frame=0;
   this.layer=document.createElement('div');this.layer.className='onboarding-layer';this.layer.hidden=true;
   this.svg=make('svg',{'aria-hidden':'true',class:'onboarding-canvas'});
   const defs=make('defs'),marker=make('marker',{id:markerId,viewBox:'0 0 12 12',refX:'10',refY:'6',markerWidth:'10',markerHeight:'10',orient:'auto',markerUnits:'userSpaceOnUse'});
   marker.append(make('path',{d:'M 1 1 L 11 6 L 1 11 Z',fill:'#ffd28a'}));defs.append(marker);
   this.shade=make('path',{'fill-rule':'evenodd',class:'onboarding-shade'});
   this.ring=make('rect',{rx:'10',class:'onboarding-ring'});
   this.arrow=make('path',{class:'onboarding-arrow','marker-end':'url(#'+markerId+')'});
   this.svg.append(defs,this.shade,this.ring,this.arrow);this.layer.append(this.svg,card);document.body.append(this.layer);
   this.schedule=()=>{if(!this.layer.hidden&&!this.frame)this.frame=requestAnimationFrame(()=>{this.frame=0;this.layout();});};
   window.addEventListener('resize',this.schedule);document.addEventListener('scroll',this.schedule,true);
   window.visualViewport?.addEventListener('resize',this.schedule);window.visualViewport?.addEventListener('scroll',this.schedule);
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
   const changed=target!==this.target;
   if(changed){this.clearTarget();this.target=target;this.observer?.disconnect();this.observer?.observe(this.card);
    if(target){target.classList.add('onboarding-target');const old=target.getAttribute('aria-describedby')||'';target.setAttribute('aria-describedby',(old+' '+this.descriptions.join(' ')).trim());this.observer?.observe(target);}
   }
   const host=target?.closest('dialog[open]')||document.body;
   if(this.layer.parentElement!==host){this.layer.parentElement?.classList.remove('onboarding-host','onboarding-low-space');host.append(this.layer);if(host!==document.body)host.classList.add('onboarding-host');}
   this.layer.hidden=false;this.card.hidden=false;
   if(focus&&target){target.scrollIntoView({block:'center',inline:'nearest',behavior:'auto'});if(!target.disabled&&target.matches('input,button,select,textarea,a,[tabindex]'))target.focus?.({preventScroll:true});else this.card.focus?.({preventScroll:true});}
   this.schedule();
  }
  hide(){this.clearTarget();this.observer?.disconnect();this.layer.hidden=true;this.layer.parentElement?.classList.remove('onboarding-host','onboarding-low-space');document.body.append(this.layer);if(this.frame)cancelAnimationFrame(this.frame);this.frame=0;}
  layout(){
   if(this.layer.hidden)return;
   const target=this.target,doc=document.documentElement,v=window.visualViewport;
   const view={left:v?.offsetLeft||0,top:v?.offsetTop||0,width:Math.min(doc.clientWidth,v?.width||innerWidth),height:v?.height||innerHeight};
   const host=this.layer.parentElement,low=view.height<500;
   if(host?.matches('dialog')){host.classList.toggle('onboarding-low-space',low);host.style.setProperty('--onboarding-top',(view.top+12)+'px');}
   this.card.classList.toggle('onboarding-compact',low);
   const rect=target?.getBoundingClientRect();
   const visible=rect&&target.getClientRects().length&&rect.bottom>view.top&&rect.top<view.top+view.height;
   this.svg.setAttribute('viewBox',`0 0 ${innerWidth} ${innerHeight}`);this.svg.setAttribute('width',innerWidth);this.svg.setAttribute('height',innerHeight);
   if(!visible){
    this.shade.setAttribute('d',`M0 0H${innerWidth}V${innerHeight}H0Z`);this.ring.style.display=this.arrow.style.display='none';
    Object.assign(this.card.style,{left:(view.left+12)+'px',top:(view.top+12)+'px',width:Math.min(360,view.width-24)+'px',maxHeight:(view.height-24)+'px'});
    return;
   }
   this.ring.style.display=this.arrow.style.display='';
   const hole={left:rect.left-7,top:rect.top-7,right:rect.right+7,bottom:rect.bottom+7};
   const maxWidth=Math.min(360,view.width-24);this.card.style.width=maxWidth+'px';this.card.style.maxHeight='none';
   const natural=Math.ceil(this.card.getBoundingClientRect().height);
   const layout=core.coachLayout(view,hole,natural);
   Object.assign(this.card.style,{left:layout.card.left+'px',top:layout.card.top+'px',maxHeight:Math.min(layout.card.maxHeight,view.height-24)+'px'});
   const measured=this.card.getBoundingClientRect();const final=core.coachLayout(view,hole,Math.ceil(measured.height));
   Object.assign(this.card.style,{left:final.card.left+'px',top:final.card.top+'px'});
   this.shade.setAttribute('d',`M0 0H${innerWidth}V${innerHeight}H0Z M${hole.left} ${hole.top}H${hole.right}V${hole.bottom}H${hole.left}Z`);
   for(const [key,value] of Object.entries({x:hole.left,y:hole.top,width:hole.right-hole.left,height:hole.bottom-hole.top}))this.ring.setAttribute(key,value);
   const [a,b]=final.from,[x,y]=final.to;
   this.arrow.setAttribute('d',`M ${a} ${b} Q ${(a+x)/2} ${(b+y)/2} ${x} ${y}`);
  }
 }
 window.KernnelOnboardingSpotlight=Spotlight;
})();
