(function (root) {
  'use strict';
  const clamp = value => Math.max(0, Math.min(1, value));
  const smooth = value => { const p = clamp(value); return p * p * (3 - 2 * p); };
  function interpolate(value, stops, input, output) {
    if (value <= stops[0][input]) return stops[0][output];
    for (let i = 1; i < stops.length; i++) {
      if (value <= stops[i][input]) {
        const a = stops[i - 1], b = stops[i];
        return a[output] + (b[output] - a[output]) * (value - a[input]) / (b[input] - a[input]);
      }
    }
    return stops[stops.length - 1][output];
  }
  const timeAt = (progress, stops) => interpolate(clamp(progress), stops, 'progress', 'time');
  const progressAt = (time, stops) => interpolate(time, stops, 'time', 'progress');
  function cueWeight(time, cue) {
    const fade = Math.min(.18, (cue.end - cue.start) / 4);
    return smooth((time - cue.start) / fade) * (1 - smooth((time - cue.end + fade) / fade));
  }
  function activeCue(time, cues) {
    let selected = -1, highest = .015;
    cues.forEach((cue, index) => { const weight = cueWeight(time, cue); if (weight > highest) { selected = index; highest = weight; } });
    return selected;
  }
  const api = {clamp, smooth, timeAt, progressAt, cueWeight, activeCue};
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  else root.NowruzFilmTimeline = api;
})(typeof window !== 'undefined' ? window : this);
