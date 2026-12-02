/* Validación criptográfica en el servidor del ID token de Firebase del administrador.
   El cliente no decide quién es el administrador. Sin claves privadas. */
import {bearer} from './qa.mjs';
const JWKS='https://www.googleapis.com/service_accounts/v1/jwk/securetoken@system.gserviceaccount.com';
const PROJECT='kernnel-studio';
const ADMIN='ols.bds@gmail.com';
let cached=null;
let until=0;
function decode64url(str){
 if(typeof str!=='string'||!/^[\w-]+$/.test(str))throw Error('JWT no válido');
 const bytes=atob(str.replace(/-/g,'+').replace(/_/g,'/')+'='.repeat((4-str.length%4)%4));
 return Uint8Array.from(bytes,c=>c.charCodeAt(0));
}
function decodeJson(str){return JSON.parse(new TextDecoder().decode(decode64url(str)));}
async function jwks(){
 if(cached&&Date.now()<until)return cached;
 const response=await fetch(JWKS,{headers:{Accept:'application/json'}});
 if(!response.ok)throw Error('No se pudo consultar firma Google');
 const body=await response.json();
 if(!Array.isArray(body.keys)||body.keys.length===0)throw Error('Llaves Google ausentes');
 cached=body.keys;until=Date.now()+Math.min(300000,Math.max(30000,Number((response.headers.get('cache-control')||'').match(/max-age=(\d+)/)?.[1]||300)*1000));
 return cached;
}
export async function requireAdmin(request){
 const raw=bearer(request);
 if(!raw)throw Object.assign(Error('Debes iniciar sesión como administrador'),{status:401});
 const parts=raw.split('.');
 if(parts.length!==3)throw Object.assign(Error('Identidad inválida'),{status:401});
 try{
  const header=decodeJson(parts[0]),payload=decodeJson(parts[1]);
  if(header.alg!=='RS256'||typeof header.kid!=='string')throw Error('Algoritmo inválido');
  const keys=await jwks(),key=keys.find(k=>k.kid===header.kid&&k.kty==='RSA');
  if(!key)throw Error('Firma no reconocida');
  const imported=await crypto.subtle.importKey('jwk',key,{name:'RSASSA-PKCS1-v1_5',hash:'SHA-256'},false,['verify']);
  const verified=await crypto.subtle.verify('RSASSA-PKCS1-v1_5',imported,decode64url(parts[2]),
   new TextEncoder().encode(parts[0]+'.'+parts[1]));
  if(!verified)throw Error('Firma inválida');
  const now=Math.floor(Date.now()/1000);
  if(payload.aud!==PROJECT||payload.iss!=='https://securetoken.google.com/'+PROJECT||
   typeof payload.exp!=='number'||payload.exp<=now||typeof payload.iat!=='number'||
   payload.iat>now+60||typeof payload.sub!=='string'||!payload.sub||
   payload.email!==ADMIN||payload.email_verified!==true||
   payload.firebase?.sign_in_provider!=='google.com')throw Error('No autorizado');
  return {uid:payload.sub,email:payload.email};
 }catch(e){
  if(e.message==='No se pudo consultar firma Google')throw Object.assign(e,{status:503});
  throw Object.assign(Error('Cuenta sin permisos de administración'),{status:403});
 }
}
