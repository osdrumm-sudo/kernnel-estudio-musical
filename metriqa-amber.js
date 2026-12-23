/* Metriqa Full · Propuesta 4. Capa visual funcional sobre los datos existentes. */
'use strict';
(function(){
  const $a=id=>document.getElementById(id);
  const key='metriqa-palette-4-2026';
  const state={enabled:true};
  // La vista clásica se conserva en el código, pero no está disponible en producción.
  const allowClassic=false;
  if(allowClassic){try{state.enabled=localStorage.getItem(key)!=='classic'}catch(_){}}
  function applyPalette(){
    document.documentElement.dataset.metriqaPalette=state.enabled?'amber':'classic';
    document.body.classList.toggle('mq-amber',state.enabled);
    const toggle=$a('mq-style-toggle');
    if(toggle){
      toggle.setAttribute('aria-pressed',String(state.enabled));
      toggle.textContent=state.enabled?'◐ Vista clásica':'◐ Propuesta 4 · Ámbar';
      toggle.title=state.enabled?'Volver temporalmente al diseño anterior':'Activar diseño grafito y ámbar';
    }
  }
  function setText(id,text){const el=$a(id);if(el)el.textContent=String(text)}
  function renderStudioAmber(){
    if(!state.enabled||ui.view!=='study')return;
    const t=current();if(!t)return;
    const x=setting(t);
    applyPalette();
    const meterLabel=x.meter;
    const songSelect=$a('mq-song-select');
    if(songSelect){
      songSelect.replaceChildren();
      for(const song of D.temas){
        const option=document.createElement('option');
        option.value=song.id;option.textContent=song.nombre;songSelect.append(option);
      }
      songSelect.value=t.id;
    }
    setText('mq-song-name',t.nombre);
    setText('mq-song-details',meterLabel+' · '+(x.practiceBpm??'—')+' BPM de práctica · '+t.notas.length+' compases');
  }
  function setEnabled(on){
    state.enabled=allowClassic?!!on:true;
    if(allowClassic){try{localStorage.setItem(key,state.enabled?'amber':'classic')}catch(_){}}
    applyPalette();
    renderStudioAmber();
  }
  function openPracticeSettings(){
    if(ui.view!=='study')return;
    if(!ui.studyMenu)$a('study-settings-button')?.click();
    ui.mobileMenu=true;
    $a('sidebar')?.classList.add('show-mobile');
    $a('mobile-menu')?.setAttribute('aria-expanded','true');
    const metro=$a('menu-metronome');
    if(metro)metro.open=true;
    requestAnimationFrame(()=>metro?.scrollIntoView({block:'nearest',behavior:'smooth'}));
  }
  $a('mq-style-toggle')?.addEventListener('click',()=>setEnabled(!state.enabled));
  $a('mq-open-settings')?.addEventListener('click',()=>{if(ui.studyMenu)$a('study-settings-button')?.click();else openPracticeSettings()});
  $a('mq-song-select')?.addEventListener('change',event=>chooseSongV2(event.target.value,'study'));
  document.querySelector('[data-rail-edit]')?.addEventListener('click',()=>document.getElementById('nav-edit')?.click());
  document.querySelector('[data-rail-study]')?.addEventListener('click',()=>document.getElementById('nav-study')?.click());
  document.querySelector('[data-rail-settings]')?.addEventListener('click',()=>{
    if(ui.view==='study'){openPracticeSettings();return}
    const open=()=>{
      if(ui.view!=='home')setViewV2('home');
      ui.homeSidebarOpen=true;
      ui.mobileMenu=true;
      $a('sidebar')?.classList.add('show-mobile');
      $a('mobile-menu')?.setAttribute('aria-expanded','true');
      applyPrefs();
      const panel=$a('menu-practice');
      if(panel)panel.open=true;
      requestAnimationFrame(()=>panel?.scrollIntoView({block:'nearest',behavior:'smooth'}));
    };
    if(ui.view==='edit')confirmLeaveEditV2(open);
    else open();
  });
  window.renderStudioAmber=renderStudioAmber;
  window.MetriqaPalette=Object.freeze({enabled:()=>state.enabled,setEnabled,render:renderStudioAmber});
  applyPalette();
  renderStudioAmber();
})();
