/* Metriqa: capacidad de dispositivo, no depende de la orientación ni del plan. */
(function(root){
  'use strict';
  function isPhone(nav={},screen={}){
    const ua=String(nav.userAgent||'');
    if(/iPhone|iPod|Windows Phone|BlackBerry|BB10/i.test(ua))return true;
    if(/iPad|Tablet|PlayBook|Kindle|Silk/i.test(ua))return false;
    if(/Android/i.test(ua)&&(/Mobile/i.test(ua)||nav.userAgentData?.mobile===true))return true;
    if(nav.userAgentData?.mobile===true||/Mobi/i.test(ua))return true;
    // Safari/Chrome en modo escritorio: usa la dimensión física corta, nunca el viewport.
    const w=Number(screen.width),h=Number(screen.height);
    return Number(nav.maxTouchPoints||0)>0&&w>0&&h>0&&Math.min(w,h)<=500;
  }
  const api=Object.freeze({isPhone,phone:isPhone(root.navigator,root.screen)});
  root.MetriqaDevice=api;
  if(typeof module!=='undefined'&&module.exports)module.exports=api;
})(typeof self!=='undefined'?self:globalThis);
