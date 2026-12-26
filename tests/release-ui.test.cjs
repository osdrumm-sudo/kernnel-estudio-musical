'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');
const path = require('node:path');
const root = path.resolve(__dirname, '..');
const file = name => fs.readFileSync(path.join(root, name), 'utf8');
const html = file('index.html');

test('el código principal de la app conserva sintaxis JavaScript válida', () => {
  const code = html.match(/<script>\s*('use strict';[\s\S]*?)<\/script>/);
  assert.ok(code, 'No se encontró el script principal');
  assert.doesNotThrow(() => new vm.Script(code[1], {filename: 'index.html'}));
});

test('Inicio muestra un aviso de novedades accesible y enlaza manual e historial', () => {
  assert.match(html, /<details class="home-whats-new" id="home-whats-new">/);
  assert.match(html, /<summary>[^\n]*Novedades de la plataforma/);
  assert.match(html, /https:\/\/manual\.kernnel\.app\/#manual/);
  assert.match(html, /\/blob\/main\/CHANGELOG\.md/);
});

test('colores por módulo respetan los modos oscuro y alto contraste', () => {
  const modules = file('ui-v2.css');
  const design = file('design-layout.css');
  assert.match(modules, /\.menu-unit\.menu-library\{--module-bg:/);
  assert.match(modules, /\.menu-unit\.menu-practice\{--module-bg:/);
  assert.match(design, /:root\[data-theme="dark"\] \.menu-unit \.accordion/);
  assert.match(design, /:root\[data-contrast="true"\] \.menu-unit \.accordion/);
});

test('la PWA versiona su caché y precarga módulos avanzados únicamente en dispositivos compatibles', () => {
  const sw = file('sw.js');
  assert.match(sw, /kernnel-shell-20261226-practiland-brand-v2/);
  assert.ok(sw.includes('if(!self.MetriqaDevice.phone) SHELL.push(...ADVANCED)'));
  assert.ok(html.includes('device-capabilities.js'));
  for(const resource of ['ui-v2.js','design-layout.css']){
    assert.ok(html.includes('./'+resource+'?v=20261223-rep-colors'));
    assert.ok(sw.includes('./'+resource+'?v=20261223-rep-colors'));
  }
  assert.match(sw, /const ADVANCED = \[.*'\.\/sketch-visual\.js\?v=20261223-basico'/);
  assert.ok(html.includes('./sketch-visual.js?v=20261223-basico'));
  assert.ok(html.includes('./sketch-visual.css?v=20261223-basico'));
  assert.ok(sw.includes('./sketch-visual.css?v=20261223-basico'));
  for (const name of ['music-core.js','music-clock.js','metriqa-player-bridge.js','metriqa-player-v02.html']) {
    assert.ok(sw.includes("'./" + name + "'"), name + ' no aparece en la caché PWA');
    assert.ok((name==='metriqa-player-v02.html'?file('metriqa-player-bridge.js'):html).includes('./' + name), name + ' no está enlazado en la aplicación');
  }
});

test('el transporte de Estudio permanece arriba en ambas apariencias y no depende de reproducir',()=>{
 const css=file('study-mode.css');
 assert.match(css,/body\.app\.study \.transport,body\.app\.study\.mq-amber \.transport\{position:sticky;inset:auto;top:/);
 assert.match(css,/body\.app\.study \.transport\{order:-1\}/);
 assert.doesNotMatch(css,/transport-floating/);
 assert.doesNotMatch(html,/classList\.toggle\('transport-floating'/);
 assert.match(html,/study-mode\.css\?v=20261217-touch-large/);
});

test('Estudio ofrece un botón directo y accesible para restaurar el tempo original',()=>{
 assert.match(html,/<button id="bpm-reset" class="study-only" type="button" aria-label="Restablecer BPM original"/);
 assert.match(html,/\$\('bpm-reset'\)\.addEventListener\('click',resetPracticeBpm\)/);
 assert.match(html,/reset\.disabled=!x\|\|x\.bpm===null\|\|x\.practiceBpm===x\.bpm/);
});

test('el número de BPM abre un diálogo accesible de edición directa',()=>{
 assert.match(html,/<button class="bpm" id="toolbar-bpm" type="button" aria-haspopup="dialog" aria-controls="bpm-dialog"/);
 assert.match(html,/<input id="bpm-number" type="number" min="30" max="300" step="any" inputmode="decimal"/);
 assert.match(html,/bindPracticeTempoDialog\(\);/);
});

test('Herramientas es la cuarta opción, conserva su controlador y Repertorios',()=>{
 const nav=html.match(/<nav class="view-nav"[^>]*>([\s\S]*?)<\/nav>/)[1];
 const ids=[...nav.matchAll(/<button[^>]*\bid="([^"]+)"/g)].map(m=>m[1]);
 assert.deepEqual(ids,['nav-home','nav-edit','nav-study','sidebar-toggle','nav-repertoires']);
 assert.match(nav,/aria-controls="sidebar" aria-expanded="false"/);
 assert.match(html,/\$\('sidebar-toggle'\)\.addEventListener\('click',toggleSidebar\)/);
 assert.match(html,/grid-template-columns:repeat\(4,minmax\(0,1fr\)\)/);
 assert.match(html,/\#mq-style-toggle\[hidden\]\{display:none!important\}/);
 assert.match(html,/id="mq-style-toggle" class="mq-theme-toggle" hidden/);
 assert.match(html,/metriqa-amber\.js\?v=20261222-score/);
});

test('herramientas compactas en Edición y novedades al final de Inicio',()=>{
 assert.match(html,/target=ui\.view==='edit'\?document\.querySelector\('\.transport-row'\)/);
 assert.match(html,/body\.app\.edit \.transport #sidebar-toggle\{font-size:11px/);
 assert.ok(html.indexOf('id="home-whats-new"')>html.indexOf('id="home-create"'));
});
test('solo cuenta vueltas completas de partitura y evita duplicados',()=>{
 const fn=html.match(/function countCompleteStudies\([\s\S]*?\n\}/)[0];
 const count=vm.runInNewContext(fn+'\ncountCompleteStudies');
 const full={startTick:0,endTick:960,totalTicks:960,loop:false};
 assert.equal(count(full,{phase:'play',cycle:0},0),0);
 assert.equal(count(full,{phase:'finished'},0),1);
 assert.equal(count(full,{phase:'finished'},1),0);
 assert.equal(count({...full,startTick:480},{phase:'finished'},0),0);
 assert.equal(count({...full,endTick:480},{phase:'finished'},0),0);
 assert.equal(count({...full,loop:true},{phase:'play',cycle:3},1),2);
});

test('pantalla completa utiliza API nativa o una vista ampliada reversible cuando no está disponible',async()=>{
 const fn=html.slice(html.indexOf('function fullscreenElement('),html.indexOf('function initEvents('));
 for(const mode of ['native','missing','rejected']){
  const classes=new Set(),label={},button={setAttribute(k,v){this[k]=v},querySelector(){return label}},exit={hidden:true};
  const document={body:{classList:{contains:k=>classes.has(k),add:k=>classes.add(k),remove:k=>classes.delete(k)}},documentElement:{}};
  if(mode==='native'){
   document.documentElement.requestFullscreen=async()=>{document.fullscreenElement=document.documentElement};
   document.exitFullscreen=async()=>{document.fullscreenElement=null};
  }else if(mode==='rejected')document.documentElement.requestFullscreen=async()=>{throw Error('bloqueado')};
  const ctx={document,$:id=>id==='fullscreen-button'?button:exit,toast(){}};
  vm.runInNewContext(fn,ctx);await ctx.toggleScoreFullscreen();
  assert.equal(button['aria-pressed'],'true');assert.equal(exit.hidden,false);
  assert.equal(classes.has('metriqa-focus-mode'),mode!=='native');
  await ctx.exitScoreFullscreen();assert.equal(button['aria-pressed'],'false');assert.equal(exit.hidden,true);
 }
 assert.doesNotMatch(html,/id="jump-measure"|id="measure-dialog"/);
});

test('Estudio oculta exclusivamente la barra fija y recupera espacio horizontal en clásico y ámbar',()=>{
 const css=file('study-mode.css');
 assert.match(css,/body\.app\.study \.design-rail\{display:none!important\}/);
 assert.match(css,/body\.app\.study\{margin-left:22px;margin-right:22px;margin-inline:max\(22px,env\(safe-area-inset-left,0px\)\) max\(22px,env\(safe-area-inset-right,0px\)\)\}/);
 assert.match(css,/body\.app\.study\.mq-amber\{margin-left:18px;margin-right:18px;margin-inline:max\(18px,env\(safe-area-inset-left,0px\)\) max\(18px,env\(safe-area-inset-right,0px\)\)\}/);
 assert.match(css,/@media screen and \(max-width:760px\)\{[\s\S]*?body\.app\.study\.mq-amber\{margin-left:8px;margin-right:8px;margin-inline:max\(8px,/);
 assert.match(css,/body\.app\.study\.metriqa-focus-mode\{margin-left:0!important;margin-right:0!important;margin-inline:0!important\}/);
 assert.doesNotMatch(css,/body\.app\.study \.sidebar\{display:none!important\}/);
 assert.match(css,/\.sidebar>\.menu-unit:not\(\.menu-metronome\):not\(\.menu-practice\):not\(\.menu-song\)/);
 assert.match(html,/<nav class="design-rail" aria-label="Accesos rápidos">/);
 assert.match(html,/<button id="nav-home"/);assert.match(html,/<button id="nav-edit"/);
 assert.match(html,/classList\.toggle\('study',ui\.study\)/);
});

test('respaldo opcional, recuperación y tutorial sin recordatorios periódicos',()=>{
 const guide=file('menu-tutorials-core.js');
 const code=html.slice(html.indexOf('function renderData()'),html.indexOf('function restoreTrash('));
 for(const name of ['Descargar respaldo','Restaurar respaldo','Recuperar versiones anteriores','Descargas individuales','Papelera']){
  assert.ok(code.includes(name));assert.ok(guide.includes(name));
 }
 assert.doesNotMatch(code+guide,/Recordar exportar|reminderDays|archivo JSON|Exportar todo/);
 assert.ok(code.includes('history.click()'));
 assert.ok(code.includes('restoreTrash(item)'));
 assert.ok(html.includes("downloadJSON(D,"));
 assert.ok(html.includes("JSON.parse(await file.text())"));
 assert.ok(html.includes("$('import-mode').value='merge'"));
});


test('identidad Practiland oficial y recursos de marca disponibles sin conexión', () => {
  const brand=file('brand/identity.css'), welcome=file('bienvenida.html'), sw=file('sw.js');
  for (const hex of ['#0E1116','#FF4D2E','#2563EB','#0F766E','#64748B']) assert.ok(brand.includes(hex));
  for (const p of ['brand/identity.css','brand/practiland_logo_horizontal_transparente.webp','brand/practiland_app_icon.webp','icons/icon-maskable-512.png','icons/icon-192.png','icons/icon-512.png','icons/apple-touch-icon.png']) {
    assert.ok(fs.existsSync(path.join(root,p)),p);
    assert.ok(sw.includes('./'+p),p);
  }
  assert.ok(html.includes('practiland_logo_horizontal_transparente.webp'));
  assert.ok(welcome.includes('practiland_logo_horizontal_transparente.webp'));
  assert.ok(!welcome.includes('<canvas width="120" height="90"></canvas>'));
  assert.ok(!file('portada-demo.js').includes('.brand canvas'));
  const manifest=JSON.parse(file('manifest.webmanifest'));
  assert.ok(manifest.icons.some(i=>i.purpose==='maskable' && i.src.endsWith('icon-maskable-512.png')));
});
