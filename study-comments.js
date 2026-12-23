/* Las notas son texto dentro del compás. Solo las imágenes tienen vista ampliada,
   solicitada expresamente al tocar su miniatura. */
'use strict';

const studyComments = (() => {
  const score=document.getElementById('score');
  const popup=document.getElementById('study-comment-popup');
  let anchor=null;
  function position(){
    if(popup.hidden)return;
    const viewport=window.visualViewport,margin=8;
    const x=viewport?.offsetLeft||0,y=viewport?.offsetTop||0,w=viewport?.width||innerWidth,h=viewport?.height||innerHeight;
    popup.style.maxHeight=Math.max(1,h-2*margin)+'px';
    popup.style.maxWidth=Math.max(1,w-2*margin)+'px';
    popup.style.left=x+Math.max(margin,(w-popup.offsetWidth)/2)+'px';
    popup.style.top=y+Math.max(margin,(h-popup.offsetHeight)/2)+'px';
  }
  function reset(restoreFocus=false){
    const previous=anchor;
    if(previous)previous.setAttribute('aria-expanded','false');
    anchor=null;popup.hidden=true;popup.replaceChildren();
    if(restoreFocus&&previous&&score.contains(previous))previous.focus({preventScroll:true});
  }
  function open(button){
    const image=button.querySelector('img');if(!image)return;
    if(anchor===button){reset(true);return}
    reset();anchor=button;button.setAttribute('aria-expanded','true');
    const header=document.createElement('header'),title=document.createElement('strong'),close=document.createElement('button');
    title.textContent='Compás '+button.closest('.measure').dataset.measure+' · Pulso '+(Number(button.dataset.beat)+1);
    close.type='button';close.textContent='Cerrar';close.addEventListener('click',()=>reset(true));
    header.append(title,close);
    const preview=image.cloneNode();preview.alt='Imagen adjunta al pulso';
    preview.addEventListener('load',position,{once:true});
    popup.append(header,preview);popup.hidden=false;popup.scrollTop=0;position();
    close.focus({preventScroll:true});
  }
  score.addEventListener('click',event=>{
    const target=event.target.closest?.('button[data-study-image]');
    if(target&&score.contains(target))open(target);
  });
  document.addEventListener('pointerdown',event=>{
    if(anchor&&!popup.contains(event.target)&&!anchor.contains(event.target))reset();
  });
  document.addEventListener('keydown',event=>{
    if(event.key!=='Escape'||popup.hidden||document.querySelector('dialog[open]'))return;
    reset(true);event.preventDefault();event.stopImmediatePropagation();
  },true);
  window.addEventListener('resize',position);
  window.addEventListener('scroll',position,{capture:true,passive:true});
  window.visualViewport?.addEventListener('resize',position);
  window.visualViewport?.addEventListener('scroll',position);
  return {reset,reposition:position};
})();
