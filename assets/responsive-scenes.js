/* Measure available space; size the scene subjects, never scale the whole page. */
(() => {
 'use strict';
 const root=document.documentElement;
 const hero=document.querySelector('.cosmos-scene'),arrival=document.querySelector('.arrival-scene');
 let frame=0;
 function set(node,name,value){const next=`${Math.round(value*10)/10}px`;if(node.style.getPropertyValue(name)===next)return false;node.style.setProperty(name,next);return true;}
 function fit(stage,slotSelector,prefix){
  const slot=stage.querySelector(slotSelector),r=slot.getBoundingClientRect(),s=stage.getBoundingClientRect();
  const isPortrait=innerWidth<=700&&innerHeight>innerWidth;
  const cap=prefix==='hero'?(isPortrait?innerWidth*.57:innerWidth*.37):(isPortrait?innerWidth*.52:innerWidth*.30);
  const size=Math.max(24,Math.min(cap,r.width*.9,r.height*.88,innerHeight*(prefix==='hero'?.59:.40)));
  let changed=set(stage,`--${prefix}-earth-size`,size);
  changed=set(stage,`--${prefix}-earth-x`,r.left-s.left+r.width/2)||changed;
  changed=set(stage,`--${prefix}-earth-y`,r.top-s.top+r.height/2)||changed;
  return changed;
 }
 function measure(){
  frame=0;
  const visible=Math.min(innerHeight,window.visualViewport?.height||innerHeight);
  let changed=set(root,'--visible-height',visible);
  changed=fit(hero,'.hero-globe-slot','hero')||changed;
  changed=fit(arrival,'.arrival-globe-slot','arrival')||changed;
  if(changed)document.dispatchEvent(new CustomEvent('nowruz:layout'));
 }
 function queue(){if(!frame)frame=requestAnimationFrame(measure);}
 const observer=new ResizeObserver(queue);
 [hero,arrival,hero.querySelector('.hero-globe-slot'),hero.querySelector('.cosmos-copy'),hero.querySelector('.cosmos-footnote'),arrival.querySelector('.arrival-globe-slot'),arrival.querySelector('.arrival-copy')].forEach(el=>observer.observe(el));
 window.addEventListener('resize',queue,{passive:true});window.visualViewport?.addEventListener('resize',queue,{passive:true});
 document.fonts.ready.then(queue);queue();
})();
