/* API Cloudflare Pages Functions · toda escritura de evaluadores exige enlace válido.
   No se usa Firestore anónimo y el administrador se verifica con JWT firmado. */
import {json,parseBody,getD1,isoNow,randomToken,hashToken,bearer,
  normaliseInitials,validVersions,parseVersions,validReview,validDate} from '../../_lib/qa.mjs';
import {validItem,canReviewItem} from '../../_lib/qa-items.mjs';
import {requireAdmin} from '../../_lib/qa-admin.mjs';
import {adminUsers,adminUser} from '../../_lib/qa-dashboard.mjs';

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
  reviews:(response.results||[]).filter(r=>invite.versions.includes(r.version)&&canReviewItem(r.version,r.itemId,initials)),
  changes:(await changesFor(db,invite.versions)).filter(r=>canReviewItem(r.version,r.itemId,initials))});
}
// Un enlace de grupo emite una credencial distinta por evaluador.
// Las iniciales nunca se usan como llave ni sustituyen la credencial de sesión.
async function sharedSessionByToken(request,db){
 const hash=await hashToken(bearer(request));
 if(!hash)fail('Identificación de evaluador inválida',401);
 const row=await db.prepare('SELECT s.id AS sessionId,s.initials,s.invite_id AS inviteId,i.label,i.versions,i.active,i.expires_at AS expiresAt FROM qa_evaluator_sessions s JOIN qa_invites i ON i.id=s.invite_id WHERE s.token_hash=?').bind(hash).first();
 if(!row||!row.active||row.expiresAt<=isoNow())fail('El enlace ha vencido o fue desactivado',403);
 const versions=parseVersions(row);
 if(!versions.length)fail('El enlace no tiene versiones autorizadas',403);
 return {...row,versions};
}
async function sharedSessionData(db,session){
 const response=await db.prepare('SELECT version,item_id AS itemId,result,rating,comment,updated_at AS updatedAt FROM qa_session_reviews WHERE session_id=?').bind(session.sessionId).all();
 return {sessionId:session.sessionId,label:session.label,initials:session.initials,versions:session.versions,expiresAt:session.expiresAt,
  reviews:(response.results||[]).filter(r=>session.versions.includes(r.version)&&canReviewItem(r.version,r.itemId,session.initials)),
  changes:(await changesFor(db,session.versions)).filter(r=>canReviewItem(r.version,r.itemId,session.initials))};
}
async function handleSharedStart(request,db){
 if(request.method!=='POST')fail('Método no permitido',405);
 const invite=await inviteByToken(request,db),body=await parseBody(request,500);
 const initials=normaliseInitials(body.initials);
 if(!initials)fail('Ingresa entre 2 y 5 iniciales, solo letras');
 let session,token;
 if(body.sessionToken!==undefined){
  const hash=await hashToken(body.sessionToken);
  if(!hash)fail('No se pudo recuperar tu evaluación. Usa Nuevo evaluador para comenzar otra.',401);
  const row=await db.prepare('SELECT id,initials,invite_id FROM qa_evaluator_sessions WHERE token_hash=?').bind(hash).first();
  if(!row||row.invite_id!==invite.id||row.initials!==initials)fail('La evaluación guardada no corresponde a este enlace e iniciales. Usa Nuevo evaluador.',403);
  token=body.sessionToken;session={sessionId:row.id,initials:row.initials};
 }else{
  token=randomToken();const hash=await hashToken(token),id=crypto.randomUUID(),now=isoNow();
  const result=await db.prepare('INSERT INTO qa_evaluator_sessions (id,invite_id,token_hash,initials,created_at) SELECT ?,id,?,?,? FROM qa_invites WHERE id=? AND active=1 AND expires_at>?')
   .bind(id,hash,initials,now,invite.id,now).run();
  if(!result.meta?.changes)fail('El enlace ha vencido o fue desactivado',403);
  session={sessionId:id,initials};
 }
 // Revalidar también al recuperar una evaluación existente.
 const current=await db.prepare('SELECT active,expires_at FROM qa_invites WHERE id=?').bind(invite.id).first();
 if(!current?.active||current.expires_at<=isoNow())fail('El enlace ha vencido o fue desactivado',403);
 return json({...await sharedSessionData(db,{...session,label:invite.label,versions:invite.versions,expiresAt:invite.expires_at}),sessionToken:token});
}
async function handleSharedSession(request,db){
 if(request.method!=='GET')fail('Método no permitido',405);
 const session=await sharedSessionByToken(request,db);
 return json(await sharedSessionData(db,session));
}
async function handleSharedReview(request,db){
 if(request.method!=='PUT')fail('Método no permitido',405);
 const session=await sharedSessionByToken(request,db),body=await parseBody(request,4800);
 if(body.initials!==undefined&&normaliseInitials(body.initials)!==session.initials)fail('Las iniciales no corresponden a esta evaluación',403);
 if(!validReview(body)||!validItem(body.version,body.itemId)||!session.versions.includes(body.version))fail('Respuesta inválida o ítem fuera de la versión autorizada');
 if(!canReviewItem(body.version,body.itemId,session.initials))fail('Este punto está reservado a la evaluación OSS',403);
 const now=isoNow(),comment=body.comment.trim();
 // Dos escrituras en una transacción; la condición evita guardar si el enlace se revocó antes del batch.
 const guard=' EXISTS (SELECT 1 FROM qa_evaluator_sessions s JOIN qa_invites i ON i.id=s.invite_id WHERE s.id=? AND i.active=1 AND i.expires_at>?)';
 const commands=[
  db.prepare('INSERT INTO qa_session_reviews (session_id,version,item_id,result,rating,comment,updated_at) SELECT ?,?,?,?,?,?,? WHERE'+guard+' ON CONFLICT(session_id,version,item_id) DO UPDATE SET result=excluded.result,rating=excluded.rating,comment=excluded.comment,updated_at=excluded.updated_at')
   .bind(session.sessionId,body.version,body.itemId,body.result,body.rating,comment,now,session.sessionId,now),
  db.prepare('INSERT INTO qa_session_review_events (session_id,initials,version,item_id,result,rating,comment,recorded_at) SELECT ?,?,?,?,?,?,?,? WHERE'+guard)
   .bind(session.sessionId,session.initials,body.version,body.itemId,body.result,body.rating,comment,now,session.sessionId,now)
 ];
 const results=await db.batch(commands);
 if(!results[0]?.meta?.changes)fail('El enlace ha vencido o fue desactivado',403);
 return json({ok:true,updatedAt:now,initials:session.initials});
}
async function handleReview(request,db){
 if(request.method!=='PUT')fail('Método no permitido',405);
 const invite=await inviteByToken(request,db);
 const body=await parseBody(request,4800);
 const initials=normaliseInitials(body.initials);
 if(!initials||!invite.initials||initials!==invite.initials)fail('Primero identifica tus iniciales en la invitación',403);
 if(!validReview(body)||!validItem(body.version,body.itemId)||!invite.versions.includes(body.version))
  fail('Respuesta inválida o ítem fuera de la versión autorizada',400);
 if(!canReviewItem(body.version,body.itemId,invite.initials))fail('Este punto está reservado a la evaluación OSS',403);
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
  const result=await db.prepare('SELECT i.id,i.label,i.initials,i.versions,i.created_at AS createdAt,i.expires_at AS expiresAt,i.active,i.revoked_at AS revokedAt,(SELECT COUNT(*) FROM qa_evaluator_sessions s WHERE s.invite_id=i.id) AS participants FROM qa_invites i ORDER BY i.created_at DESC LIMIT 500').all();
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
 const [reviewRes,eventRes,sharedReviews,sharedEvents]=await Promise.all([
  db.prepare('SELECT i.id AS inviteId,i.label,i.initials,r.version,r.item_id AS itemId,r.result,r.rating,r.comment,r.updated_at AS updatedAt FROM qa_reviews r JOIN qa_invites i ON i.id=r.invite_id ORDER BY r.updated_at DESC LIMIT 2000').all(),
  db.prepare('SELECT i.id AS inviteId,i.label,e.initials,e.version,e.item_id AS itemId,e.result,e.rating,e.comment,e.recorded_at AS recordedAt FROM qa_review_events e JOIN qa_invites i ON i.id=e.invite_id ORDER BY e.id DESC LIMIT 500').all(),
  db.prepare('SELECT i.id AS inviteId,i.label,s.id AS sessionId,s.initials,r.version,r.item_id AS itemId,r.result,r.rating,r.comment,r.updated_at AS updatedAt FROM qa_session_reviews r JOIN qa_evaluator_sessions s ON s.id=r.session_id JOIN qa_invites i ON i.id=s.invite_id ORDER BY r.updated_at DESC LIMIT 2000').all(),
  db.prepare('SELECT i.id AS inviteId,i.label,s.id AS sessionId,e.initials,e.version,e.item_id AS itemId,e.result,e.rating,e.comment,e.recorded_at AS recordedAt FROM qa_session_review_events e JOIN qa_evaluator_sessions s ON s.id=e.session_id JOIN qa_invites i ON i.id=s.invite_id ORDER BY e.id DESC LIMIT 500').all()
 ]);
 return json({reviews:[...(reviewRes.results||[]),...(sharedReviews.results||[])].sort((a,b)=>b.updatedAt.localeCompare(a.updatedAt)),
  events:[...(eventRes.results||[]),...(sharedEvents.results||[])].sort((a,b)=>b.recordedAt.localeCompare(a.recordedAt)).slice(0,500)});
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
   case 'health':{
    if(request.method!=='GET')fail('Método no permitido',405);
    await db.prepare('SELECT id FROM qa_evaluator_sessions LIMIT 0').all();
    await db.prepare('SELECT session_id FROM qa_session_reviews LIMIT 0').all();
    await db.prepare('SELECT id FROM qa_session_review_events LIMIT 0').all();
    return json({ok:true,model:'shared-link-v1'});
   }
   case 'shared-start':return await handleSharedStart(request,db);
   case 'shared-session':return await handleSharedSession(request,db);
   case 'shared-review':return await handleSharedReview(request,db);
   case 'invite':return await handleInvite(request,db);
   case 'review':return await handleReview(request,db);
   case 'admin-invites':return await handleAdminInvites(request,db);
   case 'admin-revoke':return await handleRevoke(request,db);
   case 'admin-users':return await adminUsers(request,db);
   case 'admin-user':return await adminUser(request,db);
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

