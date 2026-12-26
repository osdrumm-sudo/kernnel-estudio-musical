/* Practiland Full - minieditor táctil, primera entrega funcional.
   Mantiene intacta la notación antigua; sólo crea datos v2 por acción explícita. */
(function (root) {
  'use strict';
  if(root.MetriqaDevice?.phone)return;
  const C = root.MetriqaMusicCore || (typeof require === 'function' ? require('./music-core.js') : null);
  if (!C) throw Error('No se cargó el modelo musical de Practiland.');
  // Mapa fijo de esta entrega. step cuenta espacios de media línea desde la superior.
  const drumMap = Object.freeze([
    {id:'crash',name:'Platillo crash',step:-2,head:'cross'},
    {id:'hihat',name:'Hi-hat',step:-1,head:'cross'},
    {id:'ride',name:'Platillo ride',step:0,head:'cross'},
    {id:'rack-tom',name:'Tom agudo',step:2,head:'oval'},
    {id:'snare',name:'Caja',step:3,head:'oval'},
    {id:'floor-tom',name:'Tom de piso',step:6,head:'oval'},
    {id:'kick',name:'Bombo',step:7,head:'oval'}
  ].map(Object.freeze));
  const instruments = drumMap.map(d=>[d.id,d.name]);
  const durations = [['960','Negra'],['480','Corchea'],['240','Semicorchea'],['320','Tresillo de corchea'],['160','Tresillo de semicorchea']];
  const grids = [['240','Semicorcheas'],['320','Tresillos de corchea'],['160','Tresillos de semicorchea'],['480','Corcheas']];
  const modeLabels = {rhythm:'Ritmo',melody:'Melodía',percussion:'Batería'};
  const pitchNames = ['Do','Do♯','Re','Re♯','Mi','Fa','Fa♯','Sol','Sol♯','La','La♯','Si'];
  const state = {fragmentId:null,mode:'percussion',name:'',measure:0,endMeasure:0,activeMeasureId:null,duration:480,step:240,
    voice:1,pitch:60,instrumentId:'kick',kind:'note',undo:[],lastSong:null,lastView:null,expanded:false};
  // Helpers P1: no modifican el contrato del núcleo ni el reloj de P0.
  function fragmentMeasures(t, f) {
    const measures = C.timeline(t,{readOnly:true});
    const lo = C.absolute(t,f.start), hi = C.absolute(t,f.end);
    if (hi <= lo) throw Error('Límites de fragmento inválidos.');
    return measures.filter(m=>m.startTick < hi && m.startTick+m.durationTicks > lo);
  }
  function wholeMeasureRange(t, firstIndex, lastIndex) {
    const measures = C.timeline(t,{readOnly:true});
    if (!Number.isSafeInteger(firstIndex) || !Number.isSafeInteger(lastIndex) ||
        firstIndex < 0 || lastIndex < firstIndex || lastIndex >= measures.length)
      throw Error('Selecciona un rango de compases válido.');
    const first = measures[firstIndex], last = measures[lastIndex];
    return {start:{measureId:first.id,tick:0},end:{measureId:last.id,tick:last.durationTicks}};
  }
  function createRangeFragment(t, opts) {
    const range = wholeMeasureRange(t,opts.measureIndex,opts.endMeasureIndex);
    const f = C.createFragment(t,opts);
    f.start = range.start; f.end = range.end;
    return f;
  }
  function resizeRange(t, f, firstIndex, lastIndex) {
    const range = wholeMeasureRange(t,firstIndex,lastIndex);
    const lo=C.absolute(t,range.start),hi=C.absolute(t,range.end);
    for (const event of f.events) {
      const at=C.absolute(t,event);
      if (at<lo || at+event.durationTicks>hi)
        throw Error('El rango excluiría figuras existentes. Elimínalas explícitamente antes de reducirlo.');
    }
    f.start=range.start;f.end=range.end;
    return f;
  }
  function writablePositions(m,f,t,step,duration) {
    if (!Number.isSafeInteger(step)||step<=0||!Number.isSafeInteger(duration)||duration<=0)
      throw Error('Resolución o figura inválida.');
    const lo=C.absolute(t,f.start),hi=C.absolute(t,f.end);
    const positions=[];
    for(let tick=0;tick<m.durationTicks;tick+=step) {
      const at=m.startTick+tick;
      positions.push({tick,allowed:at>=lo && at+duration<=hi && tick+duration<=m.durationTicks});
    }
    return positions;
  }
  // La ventana es una vista del fragmento: nunca copia ni reubica sus eventos.
  function measureWindow(t, f, firstId) {
    const measures=fragmentMeasures(t,f);
    const requested=measures.findIndex(m=>m.id===firstId);
    const start=Math.min(Math.max(0,requested),Math.max(0,measures.length-2));
    return measures.slice(start,start+2);
  }
  function clearFragmentEvents(t, fragmentId) {
    // Lectura estricta antes de modificar: limpiar no migra canciones ni reconcilia compases.
    C.timeline(t,{readOnly:true});
    const f=t.musica.fragments.find(x=>x.id===fragmentId);
    if(!f || !Array.isArray(f.events))throw Error('Fragmento inexistente o inválido.');
    const count=f.events.length;
    f.events=[];
    return count;
  }
  function drumPosition(instrumentId) {
    return drumMap.find(x=>x.id===instrumentId) || null;
  }
  let host = null, message = '';
  const h = (tag, cls, text) => {
    const el = document.createElement(tag);
    if (cls) el.className = cls;
    if (text != null) el.textContent = text;
    return el;
  };
  function button(label, handler, cls) {
    const e = h('button', cls || ''); e.type = 'button'; e.textContent = label;
    e.addEventListener('click', handler); return e;
  }
  function select(options, value, handler, labelText) {
    const wrap = h('label','mqm-field');
    wrap.append(h('span','',labelText));
    const s = h('select');
    options.forEach(pair => { const o = h('option','',pair[1]); o.value = String(pair[0]); s.append(o); });
    s.value = String(value);
    s.addEventListener('change', () => handler(s.value));
    wrap.append(s); return wrap;
  }
  function song() {
    try { return current(); } catch (_) { return null; }
  }
  function saveChange() {
    saveSoon();
    if (!message) message = 'Cambios aplicados; guardado local programado.';
    render();
  }
  function capture() {
    const t = song();
    if (!t || !t.musica) return;
    state.undo.push({songId:t.id, music:C.clone(t.musica)});
    if (state.undo.length > 30) state.undo.shift();
  }
  function undo() {
    const t = song(), previous = state.undo.pop();
    if (!t || !previous) return;
    if (previous.songId !== t.id) { state.undo=[]; render(); return; }
    t.musica = previous.music;
    state.fragmentId = t.musica.fragments.find(f => f.id === state.fragmentId) ? state.fragmentId : t.musica.fragments[0]?.id || null;
    message='Acción deshecha; guardado programado.';
    saveChange();
  }
  function fragment(t) {
    return t && t.musica && t.musica.fragments.find(f => f.id === state.fragmentId) || null;
  }
  function activeMeasure(t, f) {
    if (!f) return null;
    if(f.mode==='percussion')return measureWindow(t,f,state.activeMeasureId)[0] || null;
    const available = fragmentMeasures(t,f);
    return available.find(m=>m.id===state.activeMeasureId) || available[0] || null;
  }
  function activate() {
    const t = song(); if (!t) return;
    capture();
    try { C.ensure(t); message = 'Minieditor habilitado para esta canción.'; saveChange(); }
    catch (e) { message = e.message; render(); }
  }
  function createFragment() {
    const t = song(); if (!t) return;
    capture();
    try {
      const f = createRangeFragment(t, {name:state.name.trim() || 'Fragmento musical', mode:state.mode,measureIndex:state.measure,endMeasureIndex:state.endMeasure});
      state.fragmentId = f.id; state.activeMeasureId=f.start.measureId;
      message = 'Fragmento creado. Selecciona una figura y pulsa una posición en el pentagrama o la cuadrícula.';
      saveChange();
    } catch (e) { state.undo.pop(); message=e.message; render(); }
  }
  function deleteFragment() {
    const t = song(), f = fragment(t);
    if (!f || !confirm('¿Eliminar el fragmento musical «' + f.name + '»? Podrás deshacer esta acción durante la sesión.')) return;
    capture();
    t.musica.fragments = t.musica.fragments.filter(x => x.id !== f.id);
    state.fragmentId = t.musica.fragments[0]?.id || null;
    message = 'Fragmento eliminado.';
    saveChange();
  }
  function clearFragment() {
    const t=song(),f=fragment(t);
    if(!f || !f.events.length)return;
    const covered=fragmentMeasures(t,f);
    const scope='compases '+covered[0].displayNumber+' a '+covered.at(-1).displayNumber;
    if(!confirm('¿Limpiar tablatura de «'+f.name+'»? Se eliminarán las '+f.events.length+
      ' figuras de TODO el fragmento ('+scope+'), incluidas las que no están en pantalla. '+
      'Se conservan el fragmento, sus límites y los demás fragmentos. Puedes Deshacer durante esta sesión.'))return;
    capture();
    try{clearFragmentEvents(t,f.id);message='Tablatura del fragmento completo limpiada. Puedes Deshacer.';saveChange();}
    catch(e){state.undo.pop();message=e.message;render();}
  }
  function insert(measureId, tick) {
    const t = song(), f = fragment(t); if (!f) return;
    capture();
    try {
      C.addEvent(t, f.id, {
        measureId, tick, kind:state.kind, durationTicks:state.duration, voice:state.voice,
        pitch:state.pitch, instrumentId:state.instrumentId
      });
      message = 'Figura incorporada.';
      saveChange();
    } catch (e) { state.undo.pop(); message=e.message; render(); }
  }
  function remove(id) {
    const t = song(), f = fragment(t); if (!f) return;
    capture();
    C.removeEvent(t, f.id, id);
    message='Figura eliminada; guardado programado.';
    saveChange();
  }
  function labelEvent(event, mode) {
    const name = mode === 'melody' ? pitchNames[event.pitch % 12] + String(Math.floor(event.pitch / 12) - 1)
      : mode === 'percussion' ? instruments.find(x => x[0] === event.instrumentId)?.[1] || 'Golpe'
      : 'Figura';
    return event.kind === 'rest' ? 'Silencio' : name;
  }
  const SVG_NS='http://www.w3.org/2000/svg';
  function svgNode(tag,attrs) {
    const el=document.createElementNS(SVG_NS,tag);
    for(const [key,value] of Object.entries(attrs||{}))el.setAttribute(key,String(value));
    return el;
  }
  function drumSymbol(event) {
    const symbol=svgNode('svg',{viewBox:'0 0 36 76','aria-hidden':'true',focusable:'false'});
    if(event.kind==='rest'){
      const rest=svgNode('text',{x:18,y:43,'text-anchor':'middle',fill:'currentColor','font-size':30});
      rest.textContent=event.durationTicks===960?'𝄽':event.durationTicks>=320?'𝄾':'𝄿';
      symbol.append(rest);
    }else{
      const drum=drumPosition(event.instrumentId);
      if(drum?.head==='cross')symbol.append(svgNode('path',{d:'M 12 33 L 24 43 M 12 43 L 24 33',fill:'none',stroke:'currentColor','stroke-width':2}));
      else symbol.append(svgNode('ellipse',{cx:18,cy:38,rx:7,ry:4.5,transform:'rotate(-18 18 38)',fill:'currentColor'}));
      if(drum?.step===-2)symbol.append(svgNode('line',{x1:5,y1:38,x2:31,y2:38,stroke:'currentColor','stroke-width':1}));
      const down=event.voice===2,x=down?12:24,end=down?71:5;
      symbol.append(svgNode('line',{x1:x,y1:38,x2:x,y2:end,stroke:'currentColor','stroke-width':1.5}));
      const flags=event.durationTicks>=960?0:event.durationTicks>=320?1:2;
      for(let i=0;i<flags;i++){
        const y=end+(down?-1:1)*i*7;
        symbol.append(svgNode('path',{d:down?'M '+x+' '+y+' q -13 -5 -6 -14':'M '+x+' '+y+' q 13 5 6 14',fill:'none',stroke:'currentColor','stroke-width':2}));
      }
    }
    if(event.durationTicks===320||event.durationTicks===160){
      const triplet=svgNode('text',{x:18,y:75,'text-anchor':'middle',fill:'currentColor','font-size':10});
      triplet.textContent='3';symbol.append(triplet);
    }
    return symbol;
  }
  function addDrumStaff(t,f,parent) {
    const visible=measureWindow(t,f,state.activeMeasureId);
    const fig=h('div','mqm-grid-wrap');
    fig.append(h('p','mqm-helper','Selecciona instrumento, figura y voz; toca una posición para escribir. '+
      'Toca una figura existente para eliminarla. Se muestran '+visible.length+' compases consecutivos.'));
    const scroll=h('div','mqm-staff-scroll');
    const staff=h('div','mqm-drum-staff');
    staff.setAttribute('role','group');staff.setAttribute('aria-label','Pentagrama de batería de cinco líneas');
    const labels=h('div','mqm-drum-labels');
    for(const drum of drumMap){
      const label=h('span','mqm-drum-label',drum.name);label.style.top=(80+drum.step*10)+'px';labels.append(label);
    }
    staff.append(labels);
    const measures=h('div','mqm-drum-measures');
    // Un solo conjunto continuo de cinco líneas a través de ambos compases.
    const lines=svgNode('svg',{class:'mqm-drum-lines',width:'100%',height:230,'aria-hidden':'true',focusable:'false'});
    for(let i=0;i<5;i++)lines.append(svgNode('line',{x1:0,y1:80+i*20,x2:'100%',y2:80+i*20,stroke:'currentColor','stroke-width':1}));
    measures.append(lines);
    for(const m of visible){
      const panel=h('div','mqm-drum-measure');panel.dataset.mqmMeasureId=m.id;
      panel.append(h('span','mqm-drum-title','Compás '+m.displayNumber+' · '+m.numerator+'/'+m.denominator));
      const positions=writablePositions(m,f,t,state.step,state.duration);
      panel.style.minWidth=Math.max(320,positions.length*22/0.82)+'px';
      for(const {tick,allowed} of positions){
        const slot=button('·',()=>insert(m.id,tick),'mqm-drum-slot');
        slot.style.left=(12+82*tick/m.durationTicks)+'%';
        slot.style.width=(82*state.step/m.durationTicks)+'%';slot.disabled=!allowed;
        slot.setAttribute('aria-label','Compás '+m.displayNumber+', escribir '+
          (state.kind==='rest'?'silencio':labelEvent({instrumentId:state.instrumentId},'percussion'))+' en '+tick+' ticks');
        panel.append(slot);
      }
      const selected=f.events.filter(e=>e.measureId===m.id);
      for(const event of selected){
        const drum=drumPosition(event.instrumentId);
        const note=button('',()=>remove(event.id),'mqm-note mqm-drum-note');
        note.dataset.mqmEventId=event.id;
        note.style.left=(12+82*event.tick/m.durationTicks)+'%';
        note.style.top=(event.kind==='rest'?(event.voice===1?110:150):80+(drum?.step??3)*10)+'px';
        note.append(drumSymbol(event));
        note.title='Compás '+m.displayNumber+', '+labelEvent(event,'percussion')+', voz '+event.voice+
          ', '+event.durationTicks+' ticks, posición '+event.tick+'. Eliminar';
        note.setAttribute('aria-label',note.title);panel.append(note);
      }
      const cursor=h('span','mqm-playhead');cursor.dataset.mqmMeasureId=m.id;
      cursor.hidden=true;cursor.setAttribute('aria-hidden','true');panel.append(cursor);
      measures.append(panel);
    }
    staff.append(measures);scroll.append(staff);fig.append(scroll);
    // Lista accesible: incluye ambos compases; la cuadrícula antigua no es la vista de Batería.
    const listing=h('div','mqm-events');
    for(const m of visible)for(const event of f.events.filter(e=>e.measureId===m.id)){
      const item=button('Compás '+m.displayNumber+' · '+labelEvent(event,'percussion')+' · '+event.tick+'t · voz '+event.voice+' ×',()=>remove(event.id),'mqm-event');
      item.dataset.mqmEventId=event.id;listing.append(item);
    }
    fig.append(listing);parent.append(fig);
  }
  function addMeasureGrid(t, f, parent) {
    const m = activeMeasure(t,f); if (!m) return;
    const fig = h('div','mqm-grid-wrap');
    const subtitle = h('p','mqm-helper','Compás ' + m.displayNumber + ' · ' + m.numerator + '/' + m.denominator +
      ' · Pulsa para escribir; pulsa una nota existente para eliminarla.');
    fig.append(subtitle);
    const staff = h('div','mqm-staff'); staff.setAttribute('role','group');
    staff.setAttribute('aria-label','Vista simplificada del pentagrama del fragmento');
    const line = h('div','mqm-staff-lines');staff.append(line);
    const selected = f.events.filter(x => x.measureId === m.id);
    const positions = writablePositions(m,f,t,state.step,state.duration);
    const scroll = h('div','mqm-staff-scroll');
    staff.style.minWidth=Math.max(280,positions.length*32/0.88)+'px';
    positions.forEach(({tick,allowed})=>{
      const slot=button('·',()=>insert(m.id,tick),'mqm-staff-slot');
      slot.style.left=(5+88*tick/m.durationTicks)+'%';
      slot.style.width=(88*state.step/m.durationTicks)+'%';
      slot.disabled=!allowed;
      slot.title='Escribir figura en '+tick+' ticks';
      slot.setAttribute('aria-label','Pentagrama: escribir en '+tick+' ticks');
      staff.append(slot);
    });
    selected.forEach(e => {
      const symbol=e.kind==='rest'?'𝄽':({960:'♩',480:'♪',240:'♬',320:'♪',160:'♬'}[e.durationTicks]||'●');
      const el = button(symbol,()=>remove(e.id),'mqm-note');
      el.dataset.mqmEventId=e.id;
      let row = e.voice === 1 ? 2 : 4;
      if (f.mode === 'melody') row = 4.5 - (e.pitch - 60) / 4;
      if (f.mode === 'percussion') {
        const maps = {kick:5,snare:3,hihat:1,ride:1.5,crash:0.5,'rack-tom':3.5,'floor-tom':4.5};
        row = maps[e.instrumentId] ?? 3;
      }
      el.style.left = (5 + 88 * (e.tick / m.durationTicks)) + '%';
      el.style.top = Math.max(3,Math.min(90,7 + 16 * row)) + '%';
      el.title = labelEvent(e,f.mode) + ', voz ' + e.voice + ', tick ' + e.tick + '. Eliminar';
      el.setAttribute('aria-label',el.title);
      staff.append(el);
    });
    const playhead=h('span','mqm-playhead');playhead.hidden=true;playhead.setAttribute('aria-hidden','true');staff.append(playhead);
    scroll.append(staff);fig.append(scroll);
    const grid = h('div','mqm-grid');
    grid.style.setProperty('--mqm-cols', String(positions.length));
    for (const {tick:pos,allowed} of positions) {
      const event = selected.find(x => x.tick === pos);
      const el = button(event ? '●' : '·', ()=>insert(m.id,pos),'mqm-cell' + (event ? ' mqm-occupied' : ''));
      el.disabled=!allowed;
      el.title = 'Posición ' + pos + ' ticks' + (event ? ', contiene ' + labelEvent(event,f.mode) : '');
      el.setAttribute('aria-label','Escribir en ' + pos + ' ticks');
      grid.append(el);
    }
    fig.append(grid);
    const listing = h('div','mqm-events');
    selected.sort((a,b)=>a.tick-b.tick || a.voice-b.voice).forEach(e => {
      const item=button(labelEvent(e,f.mode)+' · '+e.tick+'t · voz '+e.voice+' ×',
        ()=>remove(e.id),'mqm-event');
      item.dataset.mqmEventId=e.id;listing.append(item);
    });
    fig.append(listing);
    parent.append(fig);
  }
  function formFor(t, parent) {
    const bar = h('div','mqm-toolbar');
    if (!t.musica) {
      bar.append(button('＋ Habilitar Minieditor Musical',activate,'mqm-primary'));
      parent.append(bar);
      parent.append(h('p','mqm-helper','La canción y sus anotaciones actuales permanecerán intactas. Se agregará notación estructurada únicamente cuando lo habilites.'));
      return;
    }
    const music=t.musica;
    if (!music.fragments.length) state.fragmentId=null;
    if (!fragment(t) && music.fragments.length) state.fragmentId=music.fragments[0].id;
    const list=[['','Selecciona un fragmento'],...music.fragments.map(f=>[f.id,f.name+' · '+modeLabels[f.mode]])];
    const fragmentSelect=select(list,state.fragmentId||'',v=>{state.fragmentId=v||null;state.activeMeasureId=null;render()},'Fragmento musical');
    fragmentSelect.querySelector('select').classList.add('mqm-study-nav');bar.append(fragmentSelect);
    bar.append(button('↶ Deshacer',undo));
    bar.append(button('Eliminar fragmento',deleteFragment));
    const clear=button('Limpiar tablatura',clearFragment);
    clear.disabled=!fragment(t)?.events.length;bar.append(clear);
    bar.append(button('Practicar fragmento',()=>{
      const selected=fragment(song());
      if(!selected)return;
      if(root.KernnelPrepareFragment?.(selected))message='Loop preparado. En Estudio, pulsa Reproducir.';
      render();
    },'mqm-practice'));
    bar.append(button('＋ Nuevo fragmento',()=>{
      const f = document.getElementById('mqm-new-form');
      f.hidden = !f.hidden;
    },'mqm-primary'));
    parent.append(bar);
    const create = h('div','mqm-new-form');create.id='mqm-new-form';create.hidden=Boolean(music.fragments.length);
    const name = h('label','mqm-field');name.append(h('span','','Nombre del fragmento'));
    const field=h('input');field.type='text';field.maxLength=100;field.placeholder='Ej. Groove principal';
    field.value=state.name;field.addEventListener('input',()=>{state.name=field.value;});name.append(field);
    create.append(name);
    create.append(select([['rhythm','Rítmica'],['melody','Melódica'],['percussion','Batería / percusión']],
      state.mode,v=>{state.mode=v;},'Tipo'));
    const all=C.timeline(t,{readOnly:true});
    const choices=all.map(m=>[String(m.index),'Compás '+m.displayNumber]);
    state.measure=Math.min(Math.max(0,state.measure),all.length-1);
    state.endMeasure=Math.min(Math.max(state.measure,state.endMeasure),all.length-1);
    const firstSelect=select(choices,String(state.measure),v=>{
      state.measure=Number(v);
      if(state.endMeasure<state.measure){state.endMeasure=state.measure;lastSelect.querySelector('select').value=String(state.endMeasure);}
    },'Comenzar en');
    const lastSelect=select(choices,String(state.endMeasure),v=>{state.endMeasure=Number(v);},'Terminar en');
    create.append(firstSelect,lastSelect);
    create.append(button('Crear fragmento',createFragment,'mqm-primary'));
    parent.append(create);
    const f=fragment(t);
    if (!f) return;
    const covered=fragmentMeasures(t,f), active=activeMeasure(t,f);
    const lastStart=f.mode==='percussion'?Math.max(0,covered.length-2):covered.length-1;
    const navMeasures=covered.slice(0,lastStart+1);
    const nav=h('div','mqm-toolbar mqm-measure-nav');
    const choose=select(navMeasures.map((m,i)=>[m.id,f.mode==='percussion'&&covered[i+1]?
      'Compases '+m.displayNumber+'–'+covered[i+1].displayNumber:'Compás '+m.displayNumber+' · '+m.numerator+'/'+m.denominator]),
      active.id,v=>{state.activeMeasureId=v;render()},f.mode==='percussion'?'Compases visibles':'Compás visible');
    choose.querySelector('select').classList.add('mqm-study-nav');
    const i=covered.findIndex(m=>m.id===active.id);
    const prev=button('← Anterior',()=>{state.activeMeasureId=covered[i-1].id;render()},'mqm-study-nav');
    const next=button('Siguiente →',()=>{state.activeMeasureId=covered[i+1].id;render()},'mqm-study-nav');
    prev.disabled=i===0;next.disabled=i>=lastStart;
    nav.append(prev,choose,next);parent.append(nav);
    const range=h('div','mqm-toolbar mqm-range');
    let from=covered[0].index,to=covered[covered.length-1].index;
    range.append(select(choices,String(from),v=>{from=Number(v)},'Nuevo inicio'),
      select(choices,String(to),v=>{to=Number(v)},'Nuevo fin'));
    range.append(button('Aplicar rango de compases completos',()=>{
      capture();
      try{resizeRange(t,f,from,to);state.activeMeasureId=null;message='Rango actualizado sin perder figuras.';saveChange();}
      catch(e){state.undo.pop();message=e.message;render();}
    }));
    parent.append(range);
    const controls=h('div','mqm-toolbar mqm-controls');
    controls.append(select(durations,String(state.duration),v=>{state.duration=Number(v);render()},'Figura'));
    controls.append(select(grids,String(state.step),v=>{state.step=Number(v);render()},'Subdivisión'));
    controls.append(select([['1','Voz 1'],['2','Voz 2']],String(state.voice),v=>{state.voice=Number(v);},'Voz'));
    controls.append(select([['note','Nota'],['rest','Silencio']],state.kind,v=>{state.kind=v;render()},'Escribir'));
    if (f.mode === 'melody') {
      controls.append(select(Array.from({length:37},(_,i)=>[String(48+i),
        pitchNames[(48+i)%12]+String(Math.floor((48+i)/12)-1)]),
      String(state.pitch),v=>{state.pitch=Number(v);},'Altura'));
    }
    if (f.mode === 'percussion') {
      controls.append(select(instruments,state.instrumentId,v=>{state.instrumentId=v;},'Instrumento'));
    }
    parent.append(controls);
    if(f.mode==='percussion')addDrumStaff(t,f,parent);
    else addMeasureGrid(t,f,parent);
  }
  function render() {
    if (!host) return;
    const t = song();
    const view = typeof ui === 'object' ? ui.view : 'home';
    if(state.lastView!==view){state.lastView=view;state.expanded=false;}
    const visualPilot=root.MetriqaSketchVisual?.enabled?.()===true;
    host.hidden = !t || (view !== 'edit' && view !== 'study') || (visualPilot&&!t.musica?.fragments?.length);
    if (host.hidden) return;
    if (state.lastSong !== t.id) {
      state.expanded=false;state.lastSong = t.id; state.fragmentId = t.musica?.fragments?.[0]?.id || null;
      state.undo=[];state.activeMeasureId=null;state.measure=0;state.endMeasure=0;message='';
    }
    host.replaceChildren();
    host.classList.toggle('mqm-collapsed',!state.expanded);
    const toggle=button(state.expanded?'Cerrar minieditor':visualPilot?'Fragmentos anteriores':'Abrir minieditor',()=>{state.expanded=!state.expanded;render()},'mqm-toggle mqm-study-nav');
    toggle.setAttribute('aria-expanded',String(state.expanded));toggle.setAttribute('aria-controls','mqm-content');host.append(toggle);
    const content=h('div','mqm-content');content.id='mqm-content';content.hidden=!state.expanded;host.append(content);
    if(!state.expanded)return;
    const head = h('div','mqm-head');
    const title = h('div');title.append(h('h3','','Minieditor Musical'));
    title.append(h('p','mqm-helper','Fase 1 · escritura de fragmentos y guardado estructurado'));
    head.append(title);
    const badge=h('span','mqm-pill',t.musica ? 'Notación v2' : 'Sin activar');
    head.append(badge);content.append(head);
    try { formFor(t,content); }
    catch (e) { content.append(h('p','mqm-error','No se pudo leer el fragmento: '+e.message)); }
    const status=h('p','mqm-status',message);
    status.setAttribute('role','status');content.append(status);
    if (view === 'study') {
      host.querySelectorAll('button,input,select').forEach(el=>{if(!el.matches('.mqm-practice,.mqm-study-nav'))el.disabled=true;});
      host.append(h('p','mqm-helper','Modo Estudio: lectura y navegación. Durante la práctica se sigue el compás del fragmento seleccionado.'));
    }
  }
  function updatePlayback(t,position) {
    if(!host||host.hidden||!state.expanded||!t||!t.musica)return;
    const f=fragment(t);
    if(!f)return;
    let m=activeMeasure(t,f);
    if(position?.phase==='play' && typeof ui==='object' && ui.view==='study'){
      const target=fragmentMeasures(t,f).find(x=>x.index===position.measureIndex);
      if(target && target.id!==m?.id){state.activeMeasureId=target.id;render();m=target;}
    }
    const visibleMeasures=f.mode==='percussion'?measureWindow(t,f,state.activeMeasureId):[m];
    const playing=visibleMeasures.find(x=>x && position?.phase==='play' && position.measureIndex===x.index);
    host.querySelectorAll('.mqm-playhead').forEach(marker=>{
      const measure=marker.dataset.mqmMeasureId?visibleMeasures.find(x=>x.id===marker.dataset.mqmMeasureId):m;
      const show=Boolean(playing && measure?.id===playing.id);
      marker.hidden=!show;
      if(show)marker.style.left=((f.mode==='percussion'?12:5)+(f.mode==='percussion'?82:88)*
        Math.max(0,Math.min(1,(position.tick-measure.startTick)/measure.durationTicks)))+'%';
    });
    const visible=Boolean(playing);
    if(playing)m=playing;
    const active=new Set();
    if(visible)for(const e of f.events){
      if(e.measureId!==m.id)continue;
      const tick=m.startTick+e.tick;
      if(position.tick>=tick && position.tick<tick+e.durationTicks)active.add(e.id);
    }
    host.querySelectorAll('[data-mqm-event-id]').forEach(el=>{
      el.classList.toggle('mqm-sounding',active.has(el.dataset.mqmEventId));
    });
  }
  function init() {
    if (host) return;
    const scorebox = document.querySelector('.scorebox');
    if (!scorebox) return;
    host = h('section','mqm-panel');host.id='metriqa-mini-editor';
    host.setAttribute('aria-label','Minieditor Musical de Practiland');
    scorebox.parentElement.insertBefore(host,scorebox);
    render();
  }
  function studyStaves(t,measures){
    const result=new Map(),byId=new Map(measures.map(m=>[m.id,m]));
    for(const f of t.musica?.fragments||[]){
      if(f.mode!=='percussion')continue;
      for(const e of f.events||[]){
        const m=byId.get(e.measureId);
        if(!m)continue;
        if(!result.has(m.index)){
          const staff=h('div','study-staff');
          staff.setAttribute('role','img');
          staff.setAttribute('aria-label','Batería · compás '+m.displayNumber);
          result.set(m.index,staff);
        }
        const note=drumSymbol(e);
        const step=e.kind==='rest'?(e.voice===2?6:2):(drumPosition(e.instrumentId)?.step??3);
        note.style.left=100*e.tick/m.durationTicks+'%';
        note.style.top=(32+step*4)+'px';
        result.get(m.index).append(note);
      }
    }
    return result;
  }
  root.MetriqaMusic = {studyStaves,init,render,updatePlayback,collapse:()=>{state.expanded=false;render()},hasScore:t=>Boolean(t?.musica?.fragments?.length),
    hasEventsOnLastMeasure:t=>Boolean(t?.musica?.fragments?.some(f=>{
      const id=t.musica.measures[t.musica.measures.length-1]?.id;
      return f.start?.measureId===id || f.end?.measureId===id || f.events?.some(e=>e.measureId===id);
    }))};
  if(typeof module!=='undefined'&&module.exports)module.exports={fragmentMeasures,wholeMeasureRange,createRangeFragment,resizeRange,writablePositions,measureWindow,clearFragmentEvents,drumPosition,drumMap};
})(typeof window!=='undefined'?window:globalThis);

