const $=s=>document.querySelector(s),names=['Intro','Verso 1','Pre-coro','Coro'],colors=['#428880','#496ca2','#b47a45','#bc5c49'];
let g=$('.brand canvas').getContext('2d');g.strokeStyle='#fff8ee';g.lineWidth=8;
for(let y of [22,45,68]){g.beginPath();g.moveTo(4,y);g.bezierCurveTo(39,y-28,76,y+28,116,y-4);g.stroke()}
g=$('.wave').getContext('2d');g.lineWidth=1.3;g.shadowColor='#ff9828';g.shadowBlur=10;
for(let i=0;i<46;i++){g.strokeStyle='rgba(255,169,66,'+(.11+.7*(i%11===0))+')';g.beginPath();for(let x=0;x<1800;x+=3)g.lineTo(x,257+Math.sin(x/84+i*.045)*Math.cos(x/191+i*.024)*118+Math.sin(x/51+i*.11)*28);g.stroke()}
let beat=8,bpm=112,loop=false,playing=false,audio,timer,next=0,token=0;
const bars=[],parts=[];
function staff(c,m){
 c.width=600;c.height=260;const d=c.getContext('2d');d.fillStyle=d.strokeStyle='#f8eee1';d.font='bold 30px Arial';d.fillText(m+1,18,39);
 function line(x,y,X,Y,w=3){d.lineWidth=w;d.beginPath();d.moveTo(x,y);d.lineTo(X,Y);d.stroke()}
 for(let i=0;i<5;i++)line(0,103+i*23,600,103+i*23,2);
 line(1,103,1,195);line(598,103,598,195);
 for(let i=0;i<8;i++){
 let x=46+i*72;line(x-10,82,x+10,102,4);line(x-10,102,x+10,82,4);line(x+10,92,x+10,49,4);if(i%2===0)line(x+8,49,x+84,49,9);
 if(i%2===0||(m%2&&i===5)||(m>=4&&i===7)){let y=i===2||i>=6?137:184;d.beginPath();d.ellipse(x,y,16,10,-.35,0,7);d.fill();line(x-14,y,x-14,235,4);if(i===5)line(x-86,233,x-14,233,8);if(i===7)line(x-86,233,x-14,233,8)}
 }
}
function make(where,label,fn){let b=document.createElement('button');b.setAttribute('aria-label',label);b.onclick=fn;$(where).append(b);return b}
names.forEach((name,i)=>{let b=make('.parts',name,()=>seek(i*8));b.textContent=name;b.style.background=colors[i];parts.push(b)});
for(let i=0;i<8;i++){let b=make('.bars','Compás '+(i+1),()=>seek(i*4)),c=document.createElement('canvas');b.append(c);staff(c,i);bars.push(b)}
function paint(){
 bars.forEach((b,i)=>{b.classList.toggle('active',i===Math.floor(beat/4));b.style.setProperty('--pos',(playing?(beat%4)*25+7:50)+'%')});
 parts.forEach((b,i)=>b.setAttribute('aria-pressed',String(Math.floor(beat/8)===i)));
 $('#play').textContent=playing?'Ⅱ':'▶';$('#play').setAttribute('aria-label',playing?'Pausar':'Reproducir');$('#loop').setAttribute('aria-pressed',String(loop));$('#try').textContent=playing?'Pausar demo Ⅱ':'Probar demo ▷';
 $('#hint').textContent='Demo de batería · '+(loop?'Repetición de '+names[Math.floor(beat/8)]+' activa. Pulsa ↻ para salir.':'Toca un compás para empezar ahí. Activa ↻ para repetir una sección.');
}
function halt(){token++;clearTimeout(timer);playing=false;paint()}
function tick(){
 if(!playing)return;
 const t=Math.max(audio.currentTime,next),o=audio.createOscillator(),v=audio.createGain();o.frequency.value=beat%4?880:1320;v.gain.setValueAtTime(.14,t);v.gain.exponentialRampToValueAtTime(.0001,t+.048);o.connect(v);v.connect(audio.destination);o.start(t);o.stop(t+.05);paint();next=t+60/bpm;
 timer=setTimeout(()=>{if(loop&&beat%8===7)beat-=7;else beat++;if(beat===32){beat=0;halt()}else tick()},Math.max(0,(next-audio.currentTime)*1000));
}
async function start(){
 halt();const id=token;
 try{audio??=new (window.AudioContext||window.webkitAudioContext)();await audio.resume();if(id!==token)return;playing=true;next=audio.currentTime;tick()}catch{halt();$('#hint').textContent='No se pudo activar el audio. Prueba abrir la demo en Safari o Chrome.'}
}
function seek(n){beat=n;if(playing)start();else paint()}
function tempo(n){bpm=Math.max(40,Math.min(240,Math.round(n)||112));$('#tempo').value=bpm}
$('#plus').onclick=()=>tempo(bpm+1);$('#minus').onclick=()=>tempo(bpm-1);$('#tempo').onchange=e=>tempo(+e.target.value);
$('#play').onclick=()=>playing?halt():start();$('#stop').onclick=()=>{beat=0;halt()};$('#loop').onclick=()=>{loop=!loop;paint()};
function reveal(){$('#demo').scrollIntoView({block:'center'})}
$('#try').onclick=()=>{reveal();$('#play').click()};
document.querySelectorAll('[data-goal]').forEach((b,i)=>b.onclick=()=>{loop=i===1;beat=loop?16:0;tempo([80,96,112][i]);reveal();start()});
document.addEventListener('visibilitychange',()=>{if(document.hidden)halt()});window.addEventListener('pagehide',halt);paint();
