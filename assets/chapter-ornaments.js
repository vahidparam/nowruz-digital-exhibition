/* Quiet edge drawings follow meaningful local progress, never an idle clock. */
(()=>{
 'use strict';
 const clamp=n=>Math.max(0,Math.min(1,Number(n)||0));
 const ornaments=[...document.querySelectorAll('[data-progress-ornament]')].map(svg=>{
  const chapter=svg.closest('.chapter'),scroller=chapter.querySelector('.frame-scroll');
  return {svg,chapter,scroller,kind:svg.dataset.progressOrnament};
 });
 let frame=0;
 function paint(){
  frame=0;if(document.hidden)return;
  ornaments.forEach(({svg,chapter,scroller,kind})=>{
   if(!chapter.classList.contains('is-active'))return;
   let progress;
   if(kind==='story')progress=chapter.querySelector('.narrative-stage').dataset.progress;
   else if(kind==='film')progress=chapter.querySelector('.film-stage').style.getPropertyValue('--film-progress');
   else if(kind==='food')progress=Number(chapter.dataset.foodCurrent||0)/5;
   else if(kind==='ritual')progress=chapter.querySelector('.ritual-thread').style.getPropertyValue('--thread-progress');
   else{const travel=scroller.scrollHeight-scroller.clientHeight;progress=travel>3?scroller.scrollTop/travel:1;}
   progress=clamp(progress);svg.style.setProperty('--ornament-progress',progress.toFixed(5));svg.dataset.progress=progress.toFixed(5);
  });
 }
 function queue(){if(!frame)frame=requestAnimationFrame(paint);}
 ornaments.forEach(({chapter,scroller,kind})=>{
  scroller.addEventListener('scroll',queue,{passive:true});
  const watched=kind==='story'?chapter.querySelector('.narrative-stage'):kind==='film'?chapter.querySelector('.film-stage'):kind==='ritual'?chapter.querySelector('.ritual-thread'):kind==='food'?chapter:null;
  if(watched)new MutationObserver(queue).observe(watched,{attributes:true,attributeFilter:kind==='food'?['data-food-current']:['style','data-progress']});
 });
 document.addEventListener('nowruz:chapter',queue);document.addEventListener('nowruz:reset',queue);document.addEventListener('nowruz:layout',queue);document.addEventListener('visibilitychange',queue);
 window.addEventListener('resize',queue,{passive:true});document.fonts.ready.then(queue);queue();
})();
