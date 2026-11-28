/* A bounded image plane moves behind fixed copy. No pointer capture or custom cursor. */
(() => {
 'use strict';
 const motion=window.NowruzMotion;
 const fine=matchMedia('(hover: hover) and (pointer: fine)');
 const scenes=[...document.querySelectorAll('.narrative-stage,.film-stage')];
 const main=document.getElementById('exhibition');
 let current=null,targetX=0,targetY=0,x=0,y=0,frame=0,last=0;
 const enabled=()=>!motion.matches&&fine.matches&&!document.hidden;
 function reset(){
  cancelAnimationFrame(frame);frame=0;last=0;
  if(current){current.style.removeProperty('--frame-x');current.style.removeProperty('--frame-y');}
  current=null;targetX=targetY=x=y=0;
 }
 function tick(now){
  if(!enabled()||!current?.closest('.chapter').classList.contains('is-active')){reset();return;}
  const dt=last?Math.min(48,now-last):16;last=now;
  const ease=1-Math.exp(-dt/95);
  x+=(targetX-x)*ease;y+=(targetY-y)*ease;
  current.style.setProperty('--frame-x',`${x.toFixed(3)}px`);
  current.style.setProperty('--frame-y',`${y.toFixed(3)}px`);
  if(Math.abs(x-targetX)+Math.abs(y-targetY)>.015)frame=requestAnimationFrame(tick);
  else {frame=0;last=0;}
 }
 const start=()=>{if(!frame)frame=requestAnimationFrame(tick);};
 scenes.forEach(scene=>{
  scene.addEventListener('pointermove',event=>{
   if(!enabled()||event.pointerType==='touch'||main.classList.contains('is-travelling'))return;
   if(current!==scene){reset();current=scene;}
   const rect=scene.getBoundingClientRect();
   targetX=Math.max(-1,Math.min(1,(event.clientX-rect.left)/rect.width*2-1))*-9;
   targetY=Math.max(-1,Math.min(1,(event.clientY-rect.top)/rect.height*2-1))*-5;
   start();
  },{passive:true});
  scene.addEventListener('pointerleave',()=>{if(current===scene){targetX=targetY=0;start();}});
 });
 document.addEventListener('nowruz:chapter',reset);
 document.addEventListener('visibilitychange',reset);
 fine.addEventListener('change',reset);
 window.addEventListener('resize',reset,{passive:true});
})();
