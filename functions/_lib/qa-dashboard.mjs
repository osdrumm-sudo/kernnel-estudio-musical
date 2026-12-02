/* Consultas acotadas del panel OSS sobre las siete tablas QA existentes. */
import {requireAdmin} from './qa-admin.mjs';
import {json,parseVersions,isoNow,VERSIONS} from './qa.mjs';
import {TASK_IDS,canReviewItem} from './qa-items.mjs';
const PAGE_SIZE=40;
const fail=(message,status=400)=>{throw Object.assign(Error(message),{status});};
const base=`WITH participants AS (
 SELECT 'shared' AS kind,s.id,s.invite_id AS inviteId,s.initials,s.created_at AS createdAt,i.label,i.versions,i.active,i.expires_at AS expiresAt,i.revoked_at AS revokedAt
 FROM qa_evaluator_sessions s JOIN qa_invites i ON i.id=s.invite_id
 UNION ALL
 SELECT 'legacy' AS kind,i.id,i.id AS inviteId,i.initials,i.created_at AS createdAt,i.label,i.versions,i.active,i.expires_at AS expiresAt,i.revoked_at AS revokedAt
 FROM qa_invites i WHERE i.initials IS NOT NULL
)`;
function pageOf(url){const p=url.searchParams.get('page')||'1';if(!/^\d{1,6}$/.test(p)||Number(p)<1)fail('Página inválida');return Number(p);}
function access(row,now){return !row.active?'revoked':row.expiresAt<=now?'expired':'active';}
function progress(row,reviews){
 const versions=parseVersions(row),breakdown={pending:0,passed:0,issue:0,blocked:0,na:0};
 const answers=new Map(reviews.map(x=>[x.version+'_'+x.itemId,x]));let total=0;
 for(const v of versions)for(const id of TASK_IDS[v]){
  if(!canReviewItem(v,id,row.initials))continue;
  total++;const result=answers.get(v+'_'+id)?.result;
  breakdown[Object.hasOwn(breakdown,result)?result:'pending']++;
 }
 return {...breakdown,total,reviewed:total-breakdown.pending};
}
async function rowsFor(db,kind,ids){
 if(!ids.length)return [];
 const table=kind==='shared'?'qa_session_reviews':'qa_reviews',column=kind==='shared'?'session_id':'invite_id';
 const q=await db.prepare(`SELECT ${column} AS ownerId,version,item_id AS itemId,result,updated_at AS updatedAt FROM ${table} WHERE ${column} IN (${ids.map(()=>'?').join(',')})`).bind(...ids).all();
 return q.results||[];
}
export async function adminUsers(request,db){
 await requireAdmin(request);
 if(request.method!=='GET')fail('Método no permitido',405);
 const url=new URL(request.url),page=pageOf(url),search=(url.searchParams.get('search')||'').trim().toLocaleUpperCase('es');
 const version=url.searchParams.get('version')||'all',status=url.searchParams.get('status')||'all';
 if(search.length>80||!['all',...VERSIONS].includes(version)||!['all','active','revoked','expired'].includes(status))fail('Filtro inválido');
 const now=isoNow(),where=[],values=[];
 if(search){where.push("(UPPER(initials) LIKE ? ESCAPE '\\' OR UPPER(label) LIKE ? ESCAPE '\\' OR id=?)");const term='%'+search.replace(/[\\%_]/g,c=>'\\'+c)+'%';values.push(term,term,search.toLowerCase());}
 if(version!=='all'){where.push('EXISTS (SELECT 1 FROM json_each(versions) WHERE value=?)');values.push(version);}
 if(status==='active'){where.push('active=1 AND expiresAt>?');values.push(now);}
 if(status==='revoked')where.push('active=0');
 if(status==='expired'){where.push('active=1 AND expiresAt<=?');values.push(now);}
 const filter=where.length?' WHERE '+where.join(' AND '):'';
 const count=await db.prepare(base+' SELECT COUNT(*) AS total FROM participants'+filter).bind(...values).first();
 const q=await db.prepare(base+' SELECT * FROM participants'+filter+' ORDER BY createdAt DESC,kind,id LIMIT ? OFFSET ?').bind(...values,PAGE_SIZE,(page-1)*PAGE_SIZE).all();
 const users=q.results||[],[shared,legacy]=await Promise.all(['shared','legacy'].map(k=>rowsFor(db,k,users.filter(x=>x.kind===k).map(x=>x.id))));
 const userRows=users.map(row=>{
  const reviews=(row.kind==='shared'?shared:legacy).filter(x=>x.ownerId===row.id);
  const last=reviews.map(x=>x.updatedAt).sort().at(-1)||null;
  return {...row,active:undefined,versions:parseVersions(row),status:access(row,now),lastReviewAt:last,progress:progress(row,reviews)};
 });
 return json({users:userRows,page,pageSize:PAGE_SIZE,total:count.total,hasMore:page*PAGE_SIZE<count.total,asOf:now});
}
export async function adminUser(request,db){
 await requireAdmin(request);
 if(request.method!=='GET')fail('Método no permitido',405);
 const url=new URL(request.url),id=url.searchParams.get('id'),kind=url.searchParams.get('kind'),page=pageOf(url);
 if(!/^[a-f0-9-]{36}$/.test(id||'')||!['shared','legacy'].includes(kind))fail('Identificador de evaluación inválido');
 const row=await db.prepare(base+' SELECT * FROM participants WHERE kind=? AND id=?').bind(kind,id).first();
 if(!row)fail('Evaluador no encontrado',404);
 const table=kind==='shared'?'qa_session_reviews':'qa_reviews',eventsTable=kind==='shared'?'qa_session_review_events':'qa_review_events',column=kind==='shared'?'session_id':'invite_id';
 const reviews=await db.prepare(`SELECT version,item_id AS itemId,result,rating,comment,updated_at AS updatedAt FROM ${table} WHERE ${column}=? ORDER BY updated_at DESC,version,item_id`).bind(id).all();
 const events=await db.prepare(`SELECT id,version,item_id AS itemId,result,rating,comment,recorded_at AS recordedAt FROM ${eventsTable} WHERE ${column}=? ORDER BY id DESC LIMIT ? OFFSET ?`).bind(id,PAGE_SIZE+1,(page-1)*PAGE_SIZE).all();
 const now=isoNow(),answers=reviews.results||[],history=events.results||[];
 return json({user:{...row,active:undefined,versions:parseVersions(row),status:access(row,now),progress:progress(row,answers)},reviews:answers,events:history.slice(0,PAGE_SIZE),page,hasMore:history.length>PAGE_SIZE,asOf:now});
}
