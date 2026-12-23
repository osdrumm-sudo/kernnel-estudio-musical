'use strict';
const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const {isPhone}=require('../device-capabilities.js');
const cases=[
 ['iPhone vertical','Mozilla/5.0 (iPhone; CPU iPhone OS 18_0 like Mac OS X)',390,844,5,true],
 ['iPhone horizontal','Mozilla/5.0 (iPhone; CPU iPhone OS 18_0 like Mac OS X)',844,390,5,true],
 ['Android phone','Mozilla/5.0 (Linux; Android 15; Pixel 8) AppleWebKit Mobile Safari',412,915,5,true],
 ['Android phone horizontal','Mozilla/5.0 (Linux; Android 15; Pixel 8) AppleWebKit Mobile Safari',915,412,5,true],
 ['iPad','Mozilla/5.0 (iPad; CPU OS 18_0 like Mac OS X) Mobile Safari',768,1024,5,false],
 ['iPad desktop UA','Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15) Safari',768,1024,5,false],
 ['iPad desktop horizontal','Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15) Safari',1024,768,5,false],
 ['Android tablet','Mozilla/5.0 (Linux; Android 15; Pixel Tablet) Safari',800,1280,5,false],
 ['desktop','Mozilla/5.0 (Windows NT 10.0; Win64; x64)',1920,1080,0,false],
 ['small desktop','Mozilla/5.0 (Windows NT 10.0; Win64; x64)',480,800,0,false],
 ['iPhone desktop UA','Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15) Safari',390,844,5,true],
 ['Android desktop UA','Mozilla/5.0 (Linux; Android 15) Safari',412,915,5,true]
];
test('política por tipo de dispositivo e independiente de orientación',()=>{for(const [label,userAgent,width,height,maxTouchPoints,expected] of cases)assert.equal(isPhone({userAgent,maxTouchPoints},{width,height}),expected,label);assert.equal(isPhone({userAgent:'Mozilla',userAgentData:{mobile:true}},{}),true);});
test('los módulos avanzados no se cargan en celular y se conserva el reloj musical',()=>{
 const html=fs.readFileSync(path.join(__dirname,'../index.html'),'utf8');
 const sw=fs.readFileSync(path.join(__dirname,'../sw.js'),'utf8');
 assert.equal((html.match(/if\(window\.MetriqaDevice && !window\.MetriqaDevice\.phone\)/g)||[]).length,2);
 for(const asset of ['music-core.js','music-clock.js','metronome-audio.js'])assert.ok(html.includes('<script src="./'+asset+'"></script>'));
 for(const asset of ['sketch-visual.js','metriqa-player-bridge.js']){const s=fs.readFileSync(path.join(__dirname,'../'+asset),'utf8');assert.match(s,/if\((?:root|window)\.MetriqaDevice\?\.phone\)return;/);}
 assert.match(sw,/if\(!self\.MetriqaDevice\.phone\) SHELL.push\(\.\.\.ADVANCED\)/);
});
test('solo se carga Sketch Visual y se mantiene fuera de celulares',()=>{
 const html=fs.readFileSync('index.html','utf8'),sw=fs.readFileSync('sw.js','utf8');
 assert.doesNotMatch(html+sw,/music-editor\.(js|css)/);
 const gate=html.slice(html.lastIndexOf('if(window.MetriqaDevice && !window.MetriqaDevice.phone){')).split('</script>')[0];
 assert.ok(gate.includes('./sketch-visual.js'));
});
test('Sketch distingue administrador, Full verificado, Free y sesión sin verificar',async()=>{
 const vm=require('node:vm'),cloud=fs.readFileSync('cloud.js','utf8');
 const grant=cloud.slice(cloud.indexOf('async function grant('),cloud.indexOf('async function checkAccess('));
 const roles=[];
 const ctx={state:{epoch:1,account:'u'},ADMIN:'admin',byId:()=>({}),window:{MetriqaSketchVisual:{authorize:(id,role)=>roles.push(role||'admin'),revoke:()=>roles.push('none')}},document:{body:{classList:{remove(){}}}},info(){},startProfile(){},startOnboarding(){},startSync(){}};
 vm.runInNewContext(grant,ctx);
 await ctx.grant({uid:'u',email:'admin'},false,true);
 await ctx.grant({uid:'u',email:'user'},false,false,true);
 await ctx.grant({uid:'u',email:'user'},false,false,false);
 await ctx.grant({uid:'u',email:'user'},true,false,true);
 assert.deepEqual(roles,['admin','full','none','none']);
 assert.ok(cloud.includes("token.claims.plan==='full'"));
});
