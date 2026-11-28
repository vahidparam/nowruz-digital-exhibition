(function () {
  'use strict';
  function motionMode(search) { return new URLSearchParams(search).get('motion') === 'reduced' ? 'reduced' : 'full'; }
  if (typeof module !== 'undefined' && module.exports) { module.exports={motionMode};return; }
  const mode=motionMode(location.search);
  // Full motion is the exhibition's explicit default; Explore offers a quiet version.
  window.NowruzMotion={matches:mode==='reduced',addEventListener(){}};
  document.documentElement.dataset.motion=mode;
})();
