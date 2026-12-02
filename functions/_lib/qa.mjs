/* Helpers puros: API privada de evaluaciones por enlaces. */
export const VERSIONS=Object.freeze(['full','initial']);
export const RESULTS=Object.freeze(['pending','passed','issue','blocked','na']);
const encoder=new TextEncoder();
export function normaliseInitials(input){
 if(typeof input!=='string')return null;
 const str=input.trim().toLocaleUpperCase('es').replace(/[.\s-]/g,'');
 return /^[A-ZÁÉÍÓÚÜÑ]{2,5}$/.test(str)?str:null;
}
export function validVersions(v){
 return Array.isArray(v)&&v.length>=1&&v.length<=2&&
  new Set(v).size===v.length&&v.every(x=>VERSIONS.includes(x));
}
export function validReview(v){
 if(!v||typeof v!=='object'||!VERSIONS.includes(v.version)||typeof v.itemId!=='string'||!RESULTS.includes(v.result))return false;
 if(v.rating!==null&&(!Number.isInteger(v.rating)||v.rating<1||v.rating>5))return false;
 return typeof v.comment==='string'&&v.comment.length<=1000;
}
export function randomToken(){
 const bytes=crypto.getRandomValues(new Uint8Array(32));
 return btoa(String.fromCharCode(...bytes)).replace(/\+/g,'-').replace(/\//g,'_').replace(/=+$/,'');
}
export async function hashToken(token){
 if(typeof token!=='string'||!/^[A-Za-z0-9_-]{43}$/.test(token))return null;
 const hash=new Uint8Array(await crypto.subtle.digest('SHA-256',encoder.encode(token)));
 return Array.from(hash).map(c=>c.toString(16).padStart(2,'0')).join('');
}
export function bearer(request){
 const value=request.headers.get('Authorization')||'';
 return /^Bearer [^\s]+$/.test(value)?value.slice(7):null;
}
export function isoNow(){return new Date().toISOString();}
export function json(data,status=200){
 return new Response(JSON.stringify(data),{status,headers:{
  'Content-Type':'application/json; charset=utf-8','Cache-Control':'no-store, private',
  'Referrer-Policy':'no-referrer','X-Content-Type-Options':'nosniff'
 }});
}
export function assertBody(request,maxBytes=5000){
 const n=Number(request.headers.get('content-length'));
 if(n>maxBytes)throw Object.assign(Error('Solicitud demasiado grande'),{status:413});
 const type=request.headers.get('content-type')||'';
 if(!type.toLowerCase().includes('application/json'))throw Object.assign(Error('Se requiere JSON'),{status:415});
}
export async function parseBody(request,maxBytes=5000){
 assertBody(request,maxBytes);
 const body=await request.text();
 if(encoder.encode(body).length>maxBytes)throw Object.assign(Error('Solicitud demasiado grande'),{status:413});
 try{
  const data=JSON.parse(body);
  if(!data||Array.isArray(data)||typeof data!=='object')throw Error('Formato');
  return data;
 }catch{throw Object.assign(Error('JSON no válido'),{status:400});}
}
export function getD1(env){
 if(!env.QA_DB||typeof env.QA_DB.prepare!=='function')
  throw Object.assign(Error('Base D1 QA_DB no configurada. El portal aún no está habilitado.'),{status:503});
 return env.QA_DB;
}
export function parseVersions(row){
 try{const v=JSON.parse(row?.versions);return validVersions(v)?v:[];}
 catch{return [];}
}
export function validDate(input){
 if(typeof input!=='string'||!/^\d{4}-\d{2}-\d{2}$/.test(input))return false;
 const d=new Date(input+'T12:00:00.000Z');
 return !Number.isNaN(d.valueOf())&&d.toISOString().slice(0,10)===input&&
  input<=new Date().toISOString().slice(0,10);
}
