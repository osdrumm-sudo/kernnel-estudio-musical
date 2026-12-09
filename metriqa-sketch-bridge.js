/* Metriqa Sketch Full: graphical annotations, scoped to the active account and song. */
(function(){
  let frame=null,binding=null,last='',generation=0;
  const host=()=>document.getElementById('metriqa-sketch-panel');
  function active(w){return !!(frame&&frame.contentWindow===w&&binding&&loadedStorage&&current()?.id===binding.song&&KEY===binding.account&&ui.view!=='home')}
  function data(t){return Array.isArray(t?.sketches)?t.sketches:[]}
  function valid(list,total){
    if(!Array.isArray(list)||list.length>100||JSON.stringify(list).length>500000)return false;
    const ids=new Set();
    return list.every(d=>d&&typeof d.id==='string'&&!ids.has(d.id)&&ids.add(d.id)&&typeof d.name==='string'&&d.name.length<=200&&['drum','guitar','bass','voice','piano'].includes(d.instrument)&&Number.isInteger(d.start)&&d.start>=1&&Number.isInteger(d.count)&&d.count>=1&&d.count<=64&&d.start+d.count-1<=total&&Number.isInteger(d.ahead)&&d.ahead>=0&&d.ahead<=4&&Array.isArray(d.objects)&&d.map&&typeof d.map==='object'&&Array.isArray(d.tuning)&&['staff','drum','tab','blank'].includes(d.surface)&&d.objects.every(o=>o&&Number.isInteger(o.m)&&o.m>=0&&o.m<d.count&&Number.isFinite(o.x)&&Number.isFinite(o.y)&&['figure','text','fret','draw'].includes(o.type)&&['staff','drum','tab','blank'].includes(o.layer)&&(o.type!=='draw'||(Array.isArray(o.points)&&o.points.length<=2500&&o.points.every(p=>Array.isArray(p)&&p.length===2&&p.every(Number.isFinite))))));
  }
  function measure(){return Math.max(1,clock.visualMeasure||clock.playStart||1)}
  window.MetriqaSketchBridge={
    read(w){if(!active(w))return null;const t=current();return {sketches:JSON.parse(JSON.stringify(data(t))),total:t.notas.length,mode:ui.study?'study':'edit',measure:measure()}},
    write(w,list){if(!active(w)||ui.study||!valid(list,current().notas.length))return false;current().sketches=JSON.parse(JSON.stringify(list));saveSoon();return true},
    resize(w,h){if(active(w)&&Number.isFinite(h))frame.style.height=Math.max(300,Math.min(1600,Math.ceil(h)+24))+'px'}
  };
  function reset(){generation++;frame?.remove();frame=null;binding=null;last='';}
  async function render(){
    const h=host(),t=current();if(!h)return;
    if(!loadedStorage||!t||ui.view==='home'){h.hidden=true;reset();return}
    if(!binding||binding.account!==KEY||binding.song!==t.id){reset();binding={account:KEY,song:t.id}}
    const m=measure(),show=!ui.study||data(t).some(d=>m>=Math.max(1,d.start-d.ahead)&&m<d.start+d.count&&d.start+d.count-1<=t.notas.length);
    h.hidden=!show;if(!show)return;
    if(!frame){const epoch=++generation;const f=document.createElement('iframe');f.title='Metriqa Sketch';f.style.cssText='display:block;width:100%;height:760px;border:0;border-radius:10px';frame=f;h.replaceChildren(f);
      try{const response=await fetch('./metriqa-sketch.html');if(!response.ok)throw Error('HTTP '+response.status);const html=await response.text();if(epoch!==generation||frame!==f)return;f.srcdoc=html;f.addEventListener('load',()=>{if(frame===f){last='';update()}},{once:true});}catch(e){if(frame===f){reset();h.hidden=false;h.textContent='Metriqa Sketch no está disponible. Recarga la aplicación.'}}return;
    }
    update();
  }
  function update(){if(!frame||!active(frame.contentWindow))return;const t=current(),m=measure();const show=!ui.study||data(t).some(d=>m>=Math.max(1,d.start-d.ahead)&&m<d.start+d.count&&d.start+d.count-1<=t.notas.length);host().hidden=!show;if(!show)return;const state=ui.study?'study':'edit';const signature=state+'|'+m+'|'+t.notas.length+'|'+JSON.stringify(data(t));if(signature===last)return;const view=frame.contentWindow.MetriqaSketchView;if(view){last=signature;view.update(state,m)}}
  window.MetriqaSketch={render,update,reset,hasDraft:()=>!!frame?.contentWindow?.MetriqaSketchView?.dirty(),flush:()=>!frame?.contentWindow?.MetriqaSketchView?.dirty()||frame.contentWindow.MetriqaSketchView.save()};
})();
