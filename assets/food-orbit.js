/* Scroll turns the table. Photographs have depth; the words stay readable. */
((scope)=>{
 'use strict';
 const clamp=n=>Math.max(0,Math.min(1,n));
 const smooth=n=>{const t=clamp(n);return t*t*(3-2*t);};
 const wrap=(value,count)=>((value%count)+count)%count;
 function nearestPhase(phase,index,count=6){return phase+wrap(index-phase+count/2,count)-count/2;}
 function phasePose(phase,count=6){
  return {phase,index:wrap(Math.round(phase),count),dishes:Array.from({length:count},(_,i)=>{
   const angle=(i-phase)*Math.PI*2/count,depth=(Math.cos(angle)+1)/2;
   return {x:Math.sin(angle),y:Math.cos(angle),depth,scale:.34+.66*depth*depth,turn:-Math.sin(angle)*20,tilt:-Math.sin(angle)*5};
  })};
 }
 function orbitPose(progress,count=6){
  const raw=clamp(progress)*(count-1),base=Math.floor(raw),phase=base+smooth(raw-base);
  return phasePose(phase,count);
 }
 if(typeof module!=='undefined'&&module.exports){module.exports={orbitPose,phasePose,nearestPhase};return;}
 const chapter=document.querySelector('[data-food-orbit]'),scroller=chapter.querySelector('.frame-scroll');
 const stage=chapter.querySelector('.food-orbit-stage'),art=chapter.querySelector('.food-orbit-art');
 const dishes=[...chapter.querySelectorAll('[data-orbit-dish]')],panels=[...chapter.querySelectorAll('[data-orbit-detail]')];
 const reading=chapter.querySelector('#food-reading'),quiet=scope.NowruzMotion.matches;
 reading.open=location.hash==='#food-reading';
 let travel=0,p=0,resumeProgress=0,frame=0,current=-1,width=0,height=0,lookX=0,lookY=0;
 let shownPhase=0,phaseOffset=0,manualTarget=null,drag=null,suppressClick=false,suppressTimer=0;
 chapter.classList.add('food-orbit-ready');chapter.classList.toggle('food-orbit-quiet',quiet);
 function paint(){
  frame=0;if(document.hidden||!chapter.classList.contains('is-active'))return;
  const target=travel?clamp(scroller.scrollTop/travel):p;
  p=target;
  const wanted=drag?.active?drag.phase:manualTarget??(phaseOffset+orbitPose(p).phase);
  shownPhase=quiet||drag?.active?wanted:shownPhase+(wanted-shownPhase)*.2;
  if(Math.abs(wanted-shownPhase)<.00015){shownPhase=wanted;if(manualTarget!==null)syncScroll(manualTarget);}
  const pose=phasePose(shownPhase),short=innerHeight<=500&&innerWidth>innerHeight;
  const size=Math.max(36,Math.min(width*.6,height*(short?.72:.66)));
  const cx=width/2,cy=height*(short?.42:.44),rx=width*.30,ry=height*(short?.20:.19);
  dishes.forEach((dish,i)=>{
   const d=pose.dishes[i];dish.style.width=dish.style.height=`${size.toFixed(2)}px`;
   dish.style.transform=`translate3d(${(cx+d.x*rx-size/2).toFixed(2)}px,${(cy+d.y*ry-size/2).toFixed(2)}px,0) scale(${d.scale.toFixed(5)}) rotateY(${d.turn.toFixed(2)}deg) rotate(${d.tilt.toFixed(2)}deg)`;
   dish.style.opacity=String(.26+.74*d.depth);dish.style.zIndex=String(Math.round(d.depth*100));
   dish.style.filter=`brightness(${(.6+.4*d.depth).toFixed(3)}) blur(${((1-d.depth)*1.2).toFixed(2)}px)`;
   dish.classList.toggle('is-front',i===pose.index);
  });
  art.style.setProperty('--table-turn',`${(-pose.phase*60).toFixed(3)}deg`);
  art.style.setProperty('--table-look-x',`${lookX.toFixed(2)}deg`);art.style.setProperty('--table-look-y',`${lookY.toFixed(2)}deg`);
  chapter.dataset.foodOrbitProgress=p.toFixed(5);
  chapter.dataset.foodOrbitPhase=shownPhase.toFixed(5);
  chapter.dataset.foodInteraction=drag?.active?'dragging':manualTarget!==null?'settling':'idle';
  if(current!==pose.index){
   current=pose.index;chapter.dataset.foodCurrent=String(current);
   panels.forEach((panel,i)=>{panel.classList.toggle('is-current',i===current);panel.setAttribute('aria-hidden',String(i!==current));});
   dishes.forEach((dish,i)=>dish.setAttribute('aria-pressed',String(i===current)));
  }
  if(shownPhase!==wanted)queue();
 }
 function queue(){if(!frame)frame=requestAnimationFrame(paint);}
 function syncScroll(phase){
  const stop=Math.round(phase),index=wrap(stop,dishes.length);
  phaseOffset=stop-index;p=index/(dishes.length-1);manualTarget=null;
  if(!quiet)scroller.scrollTo({top:p*travel,behavior:'instant'});
 }
 function measure(){
  if(drag||manualTarget!==null){stopDrag(false);syncScroll(shownPhase);}
  const previous=travel?clamp(scroller.scrollTop/travel):p,inReading=travel&&scroller.scrollTop>travel+2;
  travel=quiet?0:Math.round(scroller.clientHeight*.52*(dishes.length-1));
  chapter.style.setProperty('--food-orbit-travel',`${travel}px`);width=art.clientWidth;height=art.clientHeight;
  if(!inReading&&!quiet)scroller.scrollTo({top:previous*travel,behavior:'instant'});
  p=previous;queue();
 }
 function choose(index){
  const selected=wrap(index,dishes.length);manualTarget=nearestPhase(shownPhase,selected,dishes.length);
  queue();chapter.querySelector('.food-orbit-status').textContent=panels[selected].querySelector('h3').textContent;
 }
 stage.addEventListener('keydown',event=>{
  if(event.target.closest('a,input')||event.ctrlKey||event.metaKey||event.altKey)return;
  if(event.target.closest('[data-orbit-dish]')&&['ArrowLeft','ArrowRight'].includes(event.key)){
   event.preventDefault();event.stopPropagation();const next=wrap(current+(event.key==='ArrowRight'?1:-1),dishes.length);choose(next);dishes[next].focus({preventScroll:true});return;
  }
  const number=Number(event.key);
  if((number>=1&&number<=dishes.length)||event.key==='Home'||event.key==='End'){
   event.preventDefault();event.stopPropagation();choose(event.key==='Home'?0:event.key==='End'?dishes.length-1:number-1);
  }
 });
 chapter.querySelector('.food-orbit-reading-link').addEventListener('click',event=>{
  event.preventDefault();stopDrag(false);syncScroll(shownPhase);resumeProgress=p;reading.open=true;
  requestAnimationFrame(()=>{const header=parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--journey-header'))||72;scroller.scrollTo({top:scroller.scrollTop+reading.getBoundingClientRect().top-header-12,behavior:'instant'});});
 });
 chapter.querySelector('.food-return-link').addEventListener('click',event=>{event.preventDefault();reading.open=false;p=resumeProgress;shownPhase=phaseOffset+orbitPose(p).phase;scroller.scrollTo({top:p*travel,behavior:'instant'});stage.focus({preventScroll:true});queue();});
 art.addEventListener('click',event=>{
  const dish=event.target.closest('[data-orbit-dish]');if(!dish)return;
  if(suppressClick&&event.detail!==0){event.preventDefault();event.stopPropagation();return;}
  choose(Number(dish.dataset.orbitDish));
 });
 art.addEventListener('dragstart',event=>event.preventDefault());
 art.addEventListener('pointerdown',event=>{
  if(!event.isPrimary||event.button!==0||!chapter.classList.contains('is-active'))return;
  drag={id:event.pointerId,x:event.clientX,y:event.clientY,start:shownPhase,phase:shownPhase,active:false,step:Math.max(90,width*.24)};
  lookX=lookY=0;
 });
 window.addEventListener('pointermove',event=>{
  if(!drag||event.pointerId!==drag.id)return;
  const dx=event.clientX-drag.x,dy=event.clientY-drag.y;
  if(!drag.active){
   if(Math.abs(dy)>8&&Math.abs(dy)>Math.abs(dx)){stopDrag(false);return;}
   if(Math.abs(dx)<6||Math.abs(dx)<=Math.abs(dy))return;
   drag.active=true;manualTarget=null;art.classList.add('is-dragging');
  }
  event.preventDefault();drag.phase=drag.start-dx/drag.step;queue();
 },{passive:false});
 function stopDrag(settle=true){
  if(drag?.active){
   if(settle){manualTarget=Math.round(drag.phase);chapter.querySelector('.food-orbit-status').textContent=panels[wrap(manualTarget,dishes.length)].querySelector('h3').textContent;}
   suppressClick=true;clearTimeout(suppressTimer);suppressTimer=setTimeout(()=>{suppressClick=false;},0);
  }
  drag=null;art.classList.remove('is-dragging');queue();
 }
 window.addEventListener('pointerup',event=>{if(drag?.id===event.pointerId)stopDrag();});
 window.addEventListener('pointercancel',event=>{if(drag?.id===event.pointerId)stopDrag();});
 window.addEventListener('blur',()=>stopDrag());
 scroller.addEventListener('wheel',()=>{if(drag||manualTarget!==null){stopDrag(false);syncScroll(shownPhase);queue();}},{passive:true});
 const fine=matchMedia('(hover:hover) and (pointer:fine)');
 art.addEventListener('pointermove',event=>{
  if(drag||quiet||!fine.matches||event.pointerType==='touch')return;
  const r=art.getBoundingClientRect();lookX=((event.clientY-r.top)/r.height-.5)*-3;lookY=((event.clientX-r.left)/r.width-.5)*3;queue();
 },{passive:true});
 art.addEventListener('pointerleave',()=>{lookX=lookY=0;queue();});
 dishes.forEach(dish=>{
  const image=dish.querySelector('img'),failed=()=>dish.classList.add('is-unavailable');
  image.addEventListener('error',failed);if(image.complete&&!image.naturalWidth)failed();
 });
 scroller.addEventListener('scroll',queue,{passive:true});
 document.addEventListener('nowruz:reset',event=>{
  if(event.detail.id!==chapter.id)return;
  stopDrag(false);cancelAnimationFrame(frame);frame=0;p=resumeProgress=lookX=lookY=shownPhase=phaseOffset=0;manualTarget=null;current=-1;reading.open=false;queue();
 });
 document.addEventListener('nowruz:chapter',()=>{if(!chapter.classList.contains('is-active'))stopDrag(false);queue();});
 document.addEventListener('visibilitychange',()=>{if(document.hidden)stopDrag();queue();});
 document.addEventListener('nowruz:layout',measure);window.addEventListener('resize',measure,{passive:true});
 new ResizeObserver(measure).observe(art);document.fonts.ready.then(measure);measure();
})(typeof window!=='undefined'?window:globalThis);
