'use strict';
const test=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
const {execFileSync}=require('node:child_process');
const root=path.resolve(__dirname,'..');
const read=file=>fs.readFileSync(path.join(root,file),'utf8');
const catalog=require('../evaluacion/pendientes.js');
const load=async()=>await import('../functions/_lib/qa.mjs');

test('iniciales obligatorias de 2 a 5 letras sin pedir Google',async()=>{
 const qa=await load();
 assert.equal(qa.normaliseInitials(' o. s '),'OS');
 assert.equal(qa.normaliseInitials('Ñ.O.R'), 'ÑOR');
 assert.equal(qa.normaliseInitials('a'),null);
 assert.equal(qa.normaliseInitials('a9'),null);
 assert.equal(qa.normaliseInitials(''),null);
 assert.equal(qa.normaliseInitials('MARIOJ'),null);
 const script=read('evaluacion/invitado.js'),html=read('evaluacion/invitado.html');
 assert.match(html,/id="initials"/);
 assert.match(script,/api\('invite','POST',\{initials\}\)/);
 assert.ok(!script.includes('signInWithPopup'));
 assert.ok(!html.includes('firebase-config.js'));
});

test('invitaciones usan 256 bits y no se recupera su secreto desde D1',async()=>{
 const qa=await load();
 const a=qa.randomToken(),b=qa.randomToken();
 assert.match(a,/^[A-Za-z0-9_-]{43}$/);
 assert.notEqual(a,b);
 assert.equal((await qa.hashToken(a)).length,64);
 assert.notEqual(await qa.hashToken(a),await qa.hashToken(b));
 assert.equal(await qa.hashToken('token-invalido'),null);
 const api=read('functions/api/evaluacion/[action].js');
 assert.match(api,/token_hash,label,versions/);
 assert.match(api,/url.hash='invite='/);
 assert.match(api,/revoked_at/);
 assert.match(api,/token_hash=\?/);
 assert.ok(!api.includes('allow read, write: if true'));
});

test('backend valida versión y catálogo de pendientes sin confiar en el cliente',async()=>{
 const ids=await import('../functions/_lib/qa-items.mjs');
 for(const version of ['full','initial']){
  assert.deepEqual([...ids.TASK_IDS[version]].sort(),catalog.forVersion(version).map(x=>x.id).sort());
 }
 assert.ok(ids.validItem('full','F-E03'));
 assert.ok(ids.validItem('full','Q-04'));
 assert.ok(ids.validItem('initial','Q-04'));
 assert.equal(ids.validItem('initial','F-E03'),false);
 assert.equal(ids.validItem('full','I-C01'),false);
 assert.equal(ids.validItem('full','F-Z99'),false);
});

test('calificación solo de 1 a 5 y comentarios de máximo mil caracteres',async()=>{
 const qa=await load();
 const good={version:'full',itemId:'F-M01',result:'issue',rating:5,comment:'Se retrasa el cursor'};
 assert.equal(qa.validReview(good),true);
 assert.equal(qa.validReview({...good,rating:null}),true);
 assert.equal(qa.validReview({...good,rating:6}),false);
 assert.equal(qa.validReview({...good,rating:0}),false);
 assert.equal(qa.validReview({...good,rating:'5'}),false);
 assert.equal(qa.validReview({...good,result:'excelente'}),false);
 assert.equal(qa.validReview({...good,comment:'a'.repeat(1001)}),false);
});

test('enlace se guarda solo en fragmento y se retira de la barra',()=>{
 const script=read('evaluacion/invitado.js');
 assert.match(script,/location.hash/);
 assert.match(script,/sessionStorage.setItem/);
 assert.match(script,/history.replaceState/);
 assert.match(script,/'Authorization':'Bearer '/);
 assert.match(script,/credentials:'omit'/);
 assert.match(read('evaluacion/invitado.html'),/no-referrer/);
});

test('admin siempre debe verificar firma, emisor y cuenta Firebase en el servidor',()=>{
 const script=read('functions/_lib/qa-admin.mjs');
 assert.match(script,/crypto\.subtle\.verify/);
 assert.match(script,/RSASSA-PKCS1-v1_5/);
 assert.match(script,/payload\.aud!==PROJECT/);
 assert.match(script,/payload\.iss!==/);
 assert.match(script,/payload\.exp<=now/);
 assert.match(script,/payload\.email!==ADMIN/);
 assert.match(script,/payload\.firebase\?\.sign_in_provider!=='google.com'/);
 assert.match(read('functions/api/evaluacion/[action].js'),/await requireAdmin\(request\)/);
});

test('revisiones, auditoría y fechas permanecen aisladas en una base D1',()=>{
 const schema=read('evaluacion/d1/0001_invitaciones.sql');
 for(const t of ['qa_invites','qa_reviews','qa_review_events','qa_changes'])
  assert.ok(schema.includes('CREATE TABLE IF NOT EXISTS '+t),t);
 assert.match(schema,/token_hash TEXT NOT NULL UNIQUE/);
 assert.match(schema,/initials TEXT NOT NULL/);
 assert.match(schema,/PRIMARY KEY\(invite_id,version,item_id\)/);
 assert.match(schema,/public_at >= test_at/);
 const api=read('functions/api/evaluacion/[action].js');
 assert.match(api,/db\.batch\(commands\)/);
 assert.match(api,/invite\.initials/);
 assert.match(api,/active=0,revoked_at/);
 assert.match(api,/test_at IS NOT NULL AND test_at<=\?/);
 assert.ok(!api.includes('firebase-admin'));
});

test('página del portal conserva acceso al panel de invitaciones nuevo',()=>{
 const html=read('evaluacion/index.html');
 assert.match(html,/admin-enlaces\.html/);
 assert.match(html,/Enlaces individuales|enlaces individuales/);
 assert.match(read('evaluacion/admin-enlaces.html'),/id="create-invite"/);
 assert.match(read('evaluacion/admin-enlaces.html'),/id="reviews-list"/);
 assert.match(read('evaluacion/admin-enlaces.html'),/id="admin-change-list"/);
 assert.match(read('evaluacion/ENLACES_SIN_LOGIN.md'),/QA_DB/);
});

test('sintaxis de scripts principales, módulos de backend y scripts de evaluación',()=>{
 for(const file of [
  'evaluacion/invitado.js','evaluacion/admin-enlaces.js',
  'functions/_lib/qa.mjs','functions/_lib/qa-admin.mjs','functions/_lib/qa-items.mjs',
  'functions/api/evaluacion/[action].js'
 ])assert.doesNotThrow(()=>execFileSync(process.execPath,['--check',path.join(root,file)]),file);
});
