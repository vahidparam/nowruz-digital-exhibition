/* The NWS seasonal table gives the March equinox at 20:25 UTC, to the minute. */
((root) => {
 'use strict';
 const target=Date.parse('2027-03-20T20:25:00Z');
 function remaining(now=Date.now()) {
  const total=Math.max(0,Math.ceil((target-now)/1000));
  return {days:Math.floor(total/86400),hours:Math.floor(total/3600)%24,minutes:Math.floor(total/60)%60,seconds:total%60,complete:now>=target};
 }
 if(typeof module!=='undefined'&&module.exports){module.exports={target,remaining};return;}
 const clock=document.querySelector('.equinox-countdown');if(!clock)return;
 const opening=document.getElementById('opening'),timer=clock.querySelector('[data-countdown-timer]');
 const fields=Object.fromEntries(['days','hours','minutes','seconds'].map(key=>[key,clock.querySelector(`[data-countdown-${key}]`)]));
 let timeout=0,completed=false;
 function paint(){
  const parts=remaining();
  for(const [key,node] of Object.entries(fields)){
   const value=String(parts[key]).padStart(2,'0');if(node.textContent!==value)node.textContent=value;
  }
  timer.hidden=false;
  timer.setAttribute('aria-label',parts.complete?'Nowruz 2027 has arrived':`${parts.days} days, ${parts.hours} hours, ${parts.minutes} minutes and ${parts.seconds} seconds until Nowruz 2027`);
  clock.style.setProperty('--clock-turn',`${((60-parts.seconds)%60)*6}deg`);
  clock.toggleAttribute('data-arrived',parts.complete);
  if(parts.complete&&!completed){
   completed=true;clock.querySelector('[data-countdown-title]').textContent='Nowruz mobarak';
   clock.querySelector('[data-countdown-status]').textContent='Nowruz has arrived. May your new day be filled with light.';
  }
 }
 function tick(){
  clearTimeout(timeout);timeout=0;
  if(document.hidden||!opening.classList.contains('is-active'))return;
  paint();if(!remaining().complete)timeout=setTimeout(tick,1020-Date.now()%1000);
 }
 document.addEventListener('nowruz:chapter',tick);document.addEventListener('visibilitychange',tick);
 paint();tick();
})(typeof window!=='undefined'?window:globalThis);
