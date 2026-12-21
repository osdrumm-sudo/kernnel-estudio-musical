/* Agrupación visual. cloud.js y las reglas de Firestore deciden el acceso real. */
(function(){
 'use strict';
 const $=id=>document.getElementById(id), dialog=$('access-admin'), opener=$('access-admin-open');
 const tabs=[...dialog.querySelectorAll('[data-admin-tab]')], pages=[...dialog.querySelectorAll('[data-admin-page]')];
 let permitted=false, currentTab='users';
 function selectTab(tab){
  if(!permitted||!tabs.some(el=>el.dataset.adminTab===tab))return;
  currentTab=tab;
  tabs.forEach(el=>{if(el.dataset.adminTab===tab)el.setAttribute('aria-current','page');else el.removeAttribute('aria-current')});
  pages.forEach(el=>{el.hidden=el.dataset.adminPage!==tab});
  const search=$('admin-search-bar');search.hidden=!['users','requests'].includes(tab);
  $('admin-refresh').hidden=['onboarding','plans'].includes(tab);
  if(tab==='plans')window.MetriqaPlans?.show();
  $('admin-filter').value='all';$('admin-search').value='';
  const allowed=tab==='users'?['all','active','revoked']:['all','pending','approved','rejected'];
  for(const option of $('admin-filter').options)option.hidden=!allowed.includes(option.value);
  window.KernnelUsage?.filter?.();
 }
 function clear(){
  for(const id of ['admin-users','admin-requests','admin-metrics','admin-activity','admin-status'])$(id).replaceChildren();
  $('admin-email').value='';$('admin-search').value='';$('admin-filter').value='all';
 }
 function revoke(){
  window.MetriqaPlans?.revoke();
  permitted=false;opener.hidden=true;opener.disabled=true;
  window.MetriqaAdminOnboarding?.revoke();
  if(dialog.open)dialog.close();
  clear();currentTab='users';
 }
 function authorize(uid,valid){window.MetriqaPlans?.authorize(uid,valid);permitted=true;opener.hidden=false;opener.disabled=false;selectTab('users');window.MetriqaAdminOnboarding?.authorize(uid,valid)}
 function open(){
  if(!permitted)return false;
  selectTab(currentTab);if(!dialog.open)dialog.showModal();return true;
 }
 tabs.forEach(el=>el.addEventListener('click',()=>selectTab(el.dataset.adminTab)));
 $('admin-close').addEventListener('click',()=>{if(dialog.open)dialog.close()});
 revoke();
 window.MetriqaAdminPanel=Object.freeze({authorize,revoke,open,selectTab});
})();
