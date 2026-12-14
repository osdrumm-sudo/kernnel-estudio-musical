const {test}=require('node:test');const assert=require('node:assert/strict');
const C=require('../sync-core.js');const Engine=require('../sync-engine.js');
const song=(id='s',name='Canción')=>({id,nombre:name,notas:['Intro'],estudio:{bpm:120}});
const library=(temas=[],repertorios=[])=>({temas,repertorios,updatedAt:1000,prefs:{theme:'system'}});
function server(){let serial=0;const heads={},values={},writes=[];return {heads,values,writes,id:()=>String(++serial),legacy:async()=>null,list:async()=>C.copy(heads),read:async h=>C.copy(values[h.version]),ensure:async function(i){return heads[i.key]||this.write({...i,expected:null})},write:async function(i){if((heads[i.key]?.version||null)!==i.expected)throw Error('conflict');const h={version:String(++serial),kind:i.kind,id:i.id,hash:i.hash,modifiedAt:i.modifiedAt};values[h.version]=C.copy(i.value);heads[i.key]=h;writes.push(i.key);return C.copy(h);}};}
function device(store,data=library()){let state=C.copy(data);const status=[];const bridge={snapshot:()=>C.copy(state),applySync:s=>{state=C.copy(s)},syncTimes:times=>{state._sync={...state._sync,times}}};const engine=new Engine({bridge,store,status:(...s)=>status.push(s),online:()=>true});engine.schedule=()=>{};return {engine,bridge,status,get data(){return state},edit(fn){fn(state);engine.changed();}};}
test('empty PC loads songs and repertoires without deleting cloud',async()=>{const s=server(),a=device(s,library([song()],[{id:'r',nombre:'Ensayo',songs:['s']}]));await a.engine.flush();const b=device(s);await b.engine.flush();assert.equal(b.data.temas[0].nombre,'Canción');assert.deepEqual(b.data.repertorios[0].songs,['s']);assert.equal(s.writes.length,2);});
test('unchanged library makes zero extra writes; changing a song writes only that song',async()=>{const s=server(),a=device(s,library([song(),song('s2')],[{id:'r',nombre:'R',songs:['s']} ]));await a.engine.flush();await a.engine.flush();assert.equal(s.writes.length,3);a.edit(d=>d.temas[0].notas[0]='Verso');await a.engine.flush();assert.deepEqual(s.writes.slice(3),['temas~s']);});
test('two offline edits preserve remote and a dated duplicate',async()=>{const s=server(),a=device(s,library([song()]));await a.engine.flush();const b=device(s);await b.engine.flush();a.edit(d=>d.temas[0].notas[0]='PC');b.edit(d=>d.temas[0].notas[0]='Celular');await a.engine.flush();await b.engine.flush();assert.equal(b.data.temas.length,2);assert.equal(b.data.temas.find(t=>t.id==='s').notas[0],'PC');const dup=b.data.temas.find(t=>t.id!=='s');assert.equal(dup.notas[0],'Celular');assert.ok(dup.nombre.includes('Duplicada'));assert.ok(dup.syncConflict.localModifiedAt);assert.ok(dup.syncConflict.remoteModifiedAt);await b.engine.flush();assert.equal(b.data.temas.length,2);});
test('delete vs remote edit retains remote content',async()=>{const s=server(),a=device(s,library([song()]));await a.engine.flush();const b=device(s);await b.engine.flush();a.edit(d=>d.temas[0].notas[0]='Nuevo');b.edit(d=>d.temas=[]);await a.engine.flush();await b.engine.flush();assert.equal(b.data.temas[0].notas[0],'Nuevo');});
test('remote deletion vs local edit retains edited duplicate and tombstone',async()=>{const s=server(),a=device(s,library([song()]));await a.engine.flush();const b=device(s);await b.engine.flush();a.edit(d=>d.temas=[]);b.edit(d=>d.temas[0].notas[0]='Mi edición');await a.engine.flush();await b.engine.flush();assert.equal(b.data.temas.length,1);assert.notEqual(b.data.temas[0].id,'s');assert.equal(b.data.temas[0].notas[0],'Mi edición');assert.equal(s.heads['temas~s'].hash,null);});
test('editing during upload remains pending and is sent next',async()=>{const s=server(),a=device(s,library([song()]));await a.engine.flush();a.edit(d=>d.temas[0].notas[0]='Primero');const orig=s.write;let once=true;s.write=async i=>{if(once){once=false;a.edit(d=>d.temas[0].notas[0]='Segundo');}return orig.call(s,i)};await a.engine.flush();assert.equal(a.data.temas[0].notas[0],'Segundo');assert.ok(a.engine.pending);await a.engine.flush();assert.equal(s.values[s.heads['temas~s'].version].notas[0],'Segundo');assert.equal(a.engine.pending,false);});
test('failure retains local edits and later retries them',async()=>{const s=server(),a=device(s,library([song()]));s.list=async()=>{throw Error('offline')};assert.equal(await a.engine.flush(),false);assert.equal(a.data.temas.length,1);assert.ok(a.engine.pending);s.list=async()=>C.copy(s.heads);assert.equal(await a.engine.flush(),true);});
test('account change during remote read never applies old account data',async()=>{const s=server(),a=device(s,library([song()]));await a.engine.flush();const b=device(s);const read=s.read;s.read=async h=>{b.engine.stop();return read(h)};await b.engine.flush();assert.equal(b.data.temas.length,0);});
test('legacy backup merges with local songs without replacing local content',async()=>{const s=server();s.legacy=async()=>library([song('s','Remota')]);const a=device(s,library([song('s','Local')]));await a.engine.flush();assert.equal(a.data.temas.length,2);assert.ok(a.data.temas.some(t=>t.nombre==='Local'));assert.ok(a.data.temas.some(t=>t.nombre.includes('Remota')));});
test('offline unchanged device has no pending changes; edits do',async()=>{const s=server(),a=device(s,library([song()]));await a.engine.flush();a.engine.online=()=>false;await a.engine.flush();assert.equal(a.engine.pending,false);a.edit(d=>d.temas[0].nombre='Cambio offline');await a.engine.flush();assert.equal(a.engine.pending,true);});
test('repertoire conflict keeps both memberships',async()=>{const s=server(),a=device(s,library([song(),song('s2')],[{id:'r',nombre:'R',songs:['s']}]));await a.engine.flush();const b=device(s);await b.engine.flush();a.edit(d=>d.repertorios[0].nombre='Ensayo PC');b.edit(d=>d.repertorios[0].songs.push('s2'));await a.engine.flush();await b.engine.flush();assert.equal(b.data.repertorios.length,2);assert.ok(b.data.repertorios.some(r=>r.songs.length===2));});

test('same remote content under a new revision is not a real conflict',()=>{
 const base={version:'1',hash:'a'},remote={version:'2',hash:'a'};
 assert.equal(C.action({hash:'b'},base,remote),'push');
 assert.equal(C.action({hash:'b'},null,{version:'2',hash:null}),'conflict');
});
test('resolve copy as original preserves identity, memberships and old revision',async()=>{
 const s=server(),a=device(s,library([song()],[{id:'r',nombre:'R',songs:['s']}]));
 await a.engine.flush();const b=device(s);await b.engine.flush();
 a.edit(d=>d.temas[0].notas[0]='PC');b.edit(d=>d.temas[0].notas[0]='iPad');
 await a.engine.flush();await b.engine.flush();
 const dup=b.data.temas.find(t=>t.id!=='s'),pair=C.songConflictPair(b.data,dup.id);
 const old=s.heads['temas~s'].version,oldCopy=s.heads[C.key('temas',dup.id)].version;
 await b.engine.resolveSongConflict(dup.id,'duplicate',C.canonical([pair.original,pair.duplicate]));
 assert.equal(b.data.temas.length,1);assert.equal(b.data.temas[0].id,'s');assert.equal(b.data.temas[0].notas[0],'iPad');
 assert.equal(b.data.temas[0].nombre,'Canción');assert.deepEqual(b.data.repertorios[0].songs,['s']);
 assert.equal(s.values[old].notas[0],'PC');assert.equal(s.values[oldCopy].notas[0],'iPad');
 await a.engine.flush();assert.equal(a.data.temas.length,1);assert.equal(a.data.temas[0].notas[0],'iPad');
});
test('stale conflict choice does not archive another revision',async()=>{
 const s=server(),a=device(s,library([song()]));await a.engine.flush();const b=device(s);await b.engine.flush();
 a.edit(d=>d.temas[0].notas[0]='PC');b.edit(d=>d.temas[0].notas[0]='iPad');await a.engine.flush();await b.engine.flush();
 const dup=b.data.temas.find(t=>t.id!=='s'),pair=C.songConflictPair(b.data,dup.id),expected=C.canonical([pair.original,pair.duplicate]);
 b.edit(d=>d.temas.find(t=>t.id==='s').notas[0]='Cambio nuevo');
 await assert.rejects(b.engine.resolveSongConflict(dup.id,'duplicate',expected),/cambiaron/);
 assert.equal(b.data.temas.length,2);
});
