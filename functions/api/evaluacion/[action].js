/* API Cloudflare Pages Functions · toda escritura de evaluadores exige enlace válido.
   No se usa Firestore anónimo y el administrador se verifica con JWT firmado. */
import {json,parseBody,getD1,isoNow,randomToken,hashToken,bearer,
  normaliseInitials,validVersions,parseVersions,validReview,validDate} from '../../_lib/qa.mjs';
import {validItem} from '../../_lib/qa-items.mjs';
import {requireAdmin} from '../../_lib/qa-admin.mjs';

const fail=(message,status=400)=>{throw Object.assign(Error(message),{status});};
async function inviteByToken(request,db){
 const hash=await hashToken(bearer(request));
 if(!hash)fail('Enlace de invitación inválido',401);
 const row=await db.prepare('SELECT id,label,versions,initials,expires_at,active FROM qa_invites WHERE token_hash=?').bind(hash).first();
 if(!row||!row.active||row.expires_at<=isoNow())fail('El enlace ha vencido o fue revocado',403);
 const versions=parseVersions(row);
 if(!versions.length)fail('La invitación no tiene versiones autorizadas',403);
 return {...row,versions};
}
async function changesFor(db,versions){
 const records=[];
 for(const version of versions){
  const response=await db.prepare('SELECT id,version,item_id AS itemId,description,reference,test_url AS testUrl,test_at AS testAt,public_at AS publicAt FROM qa_changes WHERE version=? ORDER BY recorded_at DESC LIMIT 500')
   .bind(version).all();
  records.push(...(response.results||[]));
 }
 return records;
}
async function handleInvite(request,db){
 if(request.method!=='POST')fail('Método no permitido',405);
 const invite=await inviteByToken(request,db);
 const body=await parseBody(request,250);
 const initials=normaliseInitials(body.initials);
 if(!initials)fail('Ingresa entre 2 y 5 iniciales, solo letras',400);
 if(!invite.initials){
  // Asociación única y atómica: otro visitante no puede cambiar iniciales después del primer ingreso.
  await db.prepare('UPDATE qa_invites SET initials=? WHERE id=? AND initials IS NULL AND active=1')
   .bind(initials,invite.id).run();
 }
 const current=await db.prepare('SELECT initials,active,expires_at FROM qa_invites WHERE id=?').bind(invite.id).first();
 if(!current?.active||current.expires_at<=isoNow())fail('Enlace revocado o vencido',403);
 if(current.initials!==initials)fail('Estas iniciales no corresponden a esta invitación ya activada',403);
 const response=await db.prepare('SELECT version,item_id AS itemId,result,rating,comment,updated_at AS updatedAt FROM qa_reviews WHERE invite_id=?')
  .bind(invite.id).all();
 return json({label:invite.label,initials,versions:invite.versions,expiresAt:invite.expires_at,
  reviews:(response.results||[]).filter(r=>invite.versions.includes(r.version)),
  changes:await changesFor(db,invite.versions)});
}
async function handleReview(request,db){
 if(request.method!=='PUT')fail('Método no permitido',405);
 const invite=await inviteByToken(request,db);
 const body=await parseBody(request,4800);
 const initials=normaliseInitials(body.initials);
 if(!initials||!invite.initials||initials!==invite.initials)fail('Primero identifica tus iniciales en la invitación',403);
 if(!validReview(body)||!validItem(body.version,body.itemId)||!invite.versions.includes(body.version))
  fail('Respuesta inválida o ítem fuera de la versión autorizada',400);
 const now=isoNow(),comment=body.comment.trim();
 if(comment.length>1000)fail('Comentario demasiado extenso');
 const commands=[
  db.prepare('INSERT INTO qa_reviews (invite_id,version,item_id,result,rating,comment,updated_at) VALUES (?,?,?,?,?,?,?) ON CONFLICT(invite_id,version,item_id) DO UPDATE SET result=excluded.result,rating=excluded.rating,comment=excluded.comment,updated_at=excluded.updated_at')
   .bind(invite.id,body.version,body.itemId,body.result,body.rating,comment,now),
  db.prepare('INSERT INTO qa_review_events (invite_id,initials,version,item_id,result,rating,comment,recorded_at) VALUES (?,?,?,?,?,?,?,?)')
   .bind(invite.id,initials,body.version,body.itemId,body.result,body.rating,comment,now)
 ];
 await db.batch(commands);
 return json({ok:true,updatedAt:now,initials});
}
async function handleAdminInvites(request,db){
 await requireAdmin(request);
 if(request.method==='GET'){
  const result=await db.prepare('SELECT id,label,initials,versions,created_at AS createdAt,expires_at AS expiresAt,active,revoked_at AS revokedAt FROM qa_invites ORDER BY created_at DESC LIMIT 500').all();
  return json({invitations:(result.results||[]).map(r=>({...r,versions:parseVersions(r)}))});
 }
 if(request.method!=='POST')fail('Método no permitido',405);
 const body=await parseBody(request,800);
 const label=typeof body.label==='string'?body.label.trim():'';
 if(label.length<2||label.length>80||!validVersions(body.versions))fail('Indica un alias y las versiones asignadas');
 const days=Number(body.days);
 if(!Number.isInteger(days)||days<1||days>90)fail('El plazo debe ser de 1 a 90 días');
 const token=randomToken(),hash=await hashToken(token);
 const id=crypto.randomUUID(),now=isoNow(),expires=new Date(Date.now()+days*86400000).toISOString();
 await db.prepare('INSERT INTO qa_invites (id,token_hash,label,versions,created_at,expires_at,active) VALUES (?,?,?,?,?,?,1)')
  .bind(id,hash,label,JSON.stringify(body.versions),now,expires).run();
 // El código de acceso solo se entrega una vez, nunca se almacena sin cifrar en D1.
 const url=new URL('/evaluacion/invitado.html',request.url);
 url.hash='invite='+encodeURIComponent(token);
 return json({id,label,url:url.toString(),expiresAt:expires,versions:body.versions},201);
}
async function handleRevoke(request,db){
 await requireAdmin(request);
 if(request.method!=='POST')fail('Método no permitido',405);
 const body=await parseBody(request,250);
 if(typeof body.id!=='string'||!/^[-a-f0-9]{36}$/.test(body.id))fail('ID inválido');
 const result=await db.prepare('UPDATE qa_invites SET active=0,revoked_at=? WHERE id=? AND active=1').bind(isoNow(),body.id).run();
 if(!result.meta?.changes)fail('Invitación no encontrada o ya revocada',404);
 return json({ok:true});
}
async function handleOverview(request,db){
 await requireAdmin(request);
 if(request.method!=='GET')fail('Método no permitido',405);
 const [reviewRes,eventRes]=await Promise.all([
  db.prepare('SELECT i.label,i.initials,r.version,r.item_id AS itemId,r.result,r.rating,r.comment,r.updated_at AS updatedAt FROM qa_reviews r JOIN qa_invites i ON i.id=r.invite_id ORDER BY r.updated_at DESC LIMIT 2000').all(),
  db.prepare('SELECT i.label,e.initials,e.version,e.item_id AS itemId,e.result,e.rating,e.comment,e.recorded_at AS recordedAt FROM qa_review_events e JOIN qa_invites i ON i.id=e.invite_id ORDER BY e.id DESC LIMIT 500').all()
 ]);
 return json({reviews:reviewRes.results||[],events:eventRes.results||[]});
}
async function handleChange(request,db){
 await requireAdmin(request);
 if(request.method!=='POST')fail('Método no permitido',405);
 const body=await parseBody(request,3000);
 if(!validItem(body.version,body.itemId))fail('Ítem de catálogo no válido');
 const description=typeof body.description==='string'?body.description.trim():'';
 const reference=typeof body.reference==='string'?body.reference.trim():'';
 const testUrl=typeof body.testUrl==='string'?body.testUrl.trim():'';
 const testAt=body.testAt||null,publicAt=body.publicAt||null;
 if(description.length<8||description.length>1200||reference.length>250||testUrl.length>500)fail('Descripción o referencia inválida');
 if(testAt&&(!validDate(testAt)||!reference||!/^https:\/\/[^/\s]+\S*$/.test(testUrl)))
  fail('La incorporación a pruebas exige fecha real, referencia técnica y URL HTTPS');
 if(publicAt&&(!validDate(publicAt)||!testAt||publicAt<testAt))fail('La publicación debe ser posterior a pruebas');
 if(!testAt&&(publicAt||testUrl))fail('El registro aún no tiene una fecha de pruebas');
 const id=crypto.randomUUID();
 await db.prepare('INSERT INTO qa_changes (id,item_id,version,description,reference,test_url,test_at,public_at,recorded_at) VALUES (?,?,?,?,?,?,?,?,?)')
  .bind(id,body.itemId,body.version,description,reference,testUrl,testAt,publicAt,isoNow()).run();
 return json({ok:true,id},201);
}
async function handleAdminChanges(request,db){
 await requireAdmin(request);
 if(request.method!=='GET')fail('Método no permitido',405);
 const q=await db.prepare('SELECT id,version,item_id AS itemId,description,reference,test_url AS testUrl,test_at AS testAt,public_at AS publicAt,recorded_at AS recordedAt FROM qa_changes ORDER BY recorded_at DESC LIMIT 500').all();
 return json({changes:q.results||[]});
}
async function handleAdminPublish(request,db){
 await requireAdmin(request);
 if(request.method!=='POST')fail('Método no permitido',405);
 const body=await parseBody(request,300);
 if(typeof body.id!=='string'||!/^[-a-f0-9]{36}$/.test(body.id)||!validDate(body.publicAt))
  fail('Identificador o fecha pública incorrecta');
 const result=await db.prepare('UPDATE qa_changes SET public_at=? WHERE id=? AND test_at IS NOT NULL AND test_at<=? AND public_at IS NULL')
  .bind(body.publicAt,body.id,body.publicAt).run();
 if(!result.meta?.changes)fail('Fecha inválida: el cambio no está en pruebas o ya fue publicado',409);
 return json({ok:true});
}
export async function onRequest(context){
 const request=context.request;
 const action=String(context.params.action||'');
 const headers={'Cache-Control':'no-store','X-Content-Type-Options':'nosniff','Referrer-Policy':'no-referrer'};
 if(request.method==='OPTIONS')return new Response('Método no permitido',{status:405,headers});
 try{
  const db=getD1(context.env);
  switch(action){
   case 'invite':return await handleInvite(request,db);
   case 'review':return await handleReview(request,db);
   case 'admin-invites':return await handleAdminInvites(request,db);
   case 'admin-revoke':return await handleRevoke(request,db);
   case 'admin-overview':return await handleOverview(request,db);
   case 'admin-change':return await handleChange(request,db);
   case 'admin-changes':return await handleAdminChanges(request,db);
   case 'admin-publish':return await handleAdminPublish(request,db);
   default:return json({error:'Ruta no encontrada'},404);
  }
 }catch(error){
  const status=Number.isInteger(error.status)?error.status:500;
  if(status>=500)console.error('[QA]',action,error?.message); // No registra enlaces, comentarios ni tokens.
  return json({error:status>=500?'Servicio no disponible. Revisa configuración D1.':error.message},status);
 }
}
