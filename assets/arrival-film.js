/* The arrival's landscape film follows the museum scene's local scroll score. */
(()=>{
 'use strict';
 const root=document.getElementById('earth-descent'),video=root.querySelector('.story-video');
 if(window.NowruzMotion.matches)return;
 const clamp=n=>Math.max(0,Math.min(1,n)),smooth=n=>{const p=clamp(n);return p*p*(3-2*p);};
 let loaded=false,failed=false,frame=0,target=0;
 const active=()=>root.classList.contains('is-active')&&!document.hidden;
 function update(){
  frame=0;if(!active()||failed)return;
  const p=Number(root.dataset.museumProgress||0);
  const start=Number(video.dataset.start),end=Number(video.dataset.end);
  target=start+smooth((p-.18)/.76)*(end-start);
  if(!loaded){loaded=true;video.muted=true;video.preload='auto';video.src=video.dataset.src;video.load();}
  if(video.readyState<1||video.seeking)return;
  const latest=Math.min(target,video.duration-.04);
  if(Math.abs(video.currentTime-latest)>.035){try{video.currentTime=latest;}catch(_){/* Metadata may be replaced. */}}
  else present();
 }
 function queue(){if(!frame)frame=requestAnimationFrame(update);}
 function present(){
  if(!active()||video.seeking||video.readyState<2)return;
  if(Math.abs(video.currentTime-target)<.08){root.classList.add('has-video');root.dataset.arrivalFilmTime=video.currentTime.toFixed(4);}
  else queue();
 }
 video.addEventListener('loadedmetadata',queue);video.addEventListener('loadeddata',present);
 video.addEventListener('seeked',()=>{present();queue();});
 video.addEventListener('error',()=>{failed=true;root.classList.remove('has-video');root.dataset.arrivalFilmFailed='true';});
 new MutationObserver(queue).observe(root,{attributes:true,attributeFilter:['data-museum-progress']});
 function activate(){if(active())queue();else{video.pause();cancelAnimationFrame(frame);frame=0;}}
 document.addEventListener('nowruz:chapter',activate);document.addEventListener('visibilitychange',activate);
 document.addEventListener('nowruz:reset',event=>{if(event.detail.id===root.id){video.pause();target=0;root.classList.remove('has-video');root.dataset.arrivalFilmTime='0';queue();}});
 queue();
})();
