(function () {
  'use strict';
  const clamp=v=>Math.max(0,Math.min(1,v));
  const smooth=v=>{const t=clamp(v);return t*t*(3-2*t);};
  function regionalPose(progress,entryTurns=.2){
    const p=clamp(progress),focus=smooth(p/.28),target=(53-70)/360;
    const delta=((target-entryTurns+.5)%1+1)%1-.5;
    return {focus,turns:entryTurns+delta*focus,latitude:42-10*focus,zoom:1+4.5*smooth((p-.24)/.4),alpha:1-smooth((p-.48)/.23)};
  }
  const api={clamp,smooth,regionalPose};
  if(typeof module!=='undefined'&&module.exports){module.exports=api;return;}
  window.NowruzJourneyMath=api;
})();
