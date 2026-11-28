/* One velocity curve for a room-to-room journey, with still endpoints. */
(function (root) {
  'use strict';
  function roomEase(progress) {
    const t = Math.max(0, Math.min(1, progress));
    return t * t * t * (t * (t * 6 - 15) + 10);
  }
  if (typeof module !== 'undefined' && module.exports) module.exports = {roomEase};
  else root.NowruzGalleryMotion = {roomEase};
})(typeof window !== 'undefined' ? window : this);
