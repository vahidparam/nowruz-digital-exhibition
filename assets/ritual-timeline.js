/* Native local scrolling follows the seasonal thread. Every story is real HTML. */
(() => {
 'use strict';
 const chapter=document.getElementById('ritual-guide');
 const scroller=chapter.querySelector('.frame-scroll');
 const thread=chapter.querySelector('.ritual-thread');
 const entries=[...thread.querySelectorAll('.ritual-entry')];
 const images=[...chapter.querySelectorAll('[data-ritual-photo]')];
 const note=chapter.querySelector('[data-ritual-window-note]');
 let frame=0,current=-1;
 const clamp=n=>Math.max(0,Math.min(1,n));
 function paint(){
  frame=0;
  if(document.hidden||!chapter.classList.contains('is-active'))return;
  const style=getComputedStyle(document.documentElement);
  const header=parseFloat(style.getPropertyValue('--journey-header'))||72;
  const footer=parseFloat(style.getPropertyValue('--journey-footer'))||94;
  const visible=Math.min(scroller.clientHeight,window.visualViewport?.height||innerHeight);
  const focus=header+Math.max(1,visible-header-footer)*.36;
  const centers=entries.map(entry=>{const r=entry.querySelector('.ritual-node').getBoundingClientRect();return r.top+r.height/2;});
  const first=centers[0],last=centers.at(-1);
  const atEnd=scroller.scrollTop>=scroller.scrollHeight-scroller.clientHeight-2;
  const progress=scroller.scrollTop<2?0:atEnd?1:clamp((focus-first)/Math.max(1,last-first));
  const start=first-thread.getBoundingClientRect().top;
  thread.style.setProperty('--thread-start',`${start.toFixed(2)}px`);
  thread.style.setProperty('--thread-height',`${(last-first).toFixed(2)}px`);
  thread.style.setProperty('--thread-progress',progress.toFixed(5));
  const index=atEnd?entries.length-1:centers.reduce((best,y,i)=>Math.abs(y-focus)<Math.abs(centers[best]-focus)?i:best,0);
  if(index===current)return;
  current=index;
  entries.forEach((entry,i)=>{
   entry.classList.toggle('is-current',i===index);entry.classList.toggle('is-past',i<index);
   if(i===index)entry.setAttribute('aria-current','step');else entry.removeAttribute('aria-current');
  });
  images.forEach(image=>image.classList.toggle('is-current',image.dataset.ritualPhoto===entries[index].id));
  note.textContent=entries[index].dataset.ritualNote;
  chapter.dataset.ritualCurrent=entries[index].id;
 }
 function queue(){if(!frame)frame=requestAnimationFrame(paint);}
 scroller.addEventListener('scroll',queue,{passive:true});
 document.addEventListener('nowruz:reset',event=>{if(event.detail.id===chapter.id){current=-1;queue();}});
 document.addEventListener('nowruz:chapter',queue);
 document.addEventListener('nowruz:layout',queue);
 document.addEventListener('visibilitychange',queue);
 window.addEventListener('resize',queue,{passive:true});
 new ResizeObserver(queue).observe(thread);
 document.fonts.ready.then(queue);queue();
})();
