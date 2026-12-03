/* Snapshot reservado de preferencias. Reglas existentes: solo el propietario del UID. */
(function(root){
 'use strict';
 const core=typeof module!=='undefined'?require('./onboarding-core.js'):root.KernnelOnboardingCore;
 class Store{
  constructor(sdk,db,uid,valid){
   if(!uid||uid.includes('/'))throw Error('Cuenta inválida');
   Object.assign(this,{sdk,db,valid});
   this.ref=sdk.doc(db,'users',uid,'kernnelSnapshots','onboarding-v1','parts','state');
  }
  watch(next,error){return this.sdk.onSnapshot(this.ref,{includeMetadataChanges:true},snap=>{
   if(this.valid())next(snap.exists()?snap.data():null,!snap.metadata.fromCache&&!snap.metadata.hasPendingWrites);
  },e=>{if(this.valid())error(e);});}
  save(value){
   if(!this.valid())return Promise.reject(Error('Sesión finalizada'));
   return this.sdk.runTransaction(this.db,async tx=>{
    const snap=await tx.get(this.ref);
    if(!this.valid())throw Error('Sesión finalizada');
    const next=core.merge(snap.exists()?snap.data():null,value);
    tx.set(this.ref,next);return next;
   });
  }
 }
 if(typeof module!=='undefined')module.exports=Store;else root.KernnelOnboardingStore=Store;
})(typeof window!=='undefined'?window:globalThis);
