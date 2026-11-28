/* One local encounter: woven geometry opens into architectural space. */
((scope)=>{
 'use strict';
 const clamp=n=>Math.max(0,Math.min(1,n));
 const smooth=n=>{const p=clamp(n);return p*p*(3-2*p);};
 function heritagePose(progress){
  const p=clamp(progress);
  return {rugTime:.1+4.75*clamp(p/.44),architectureTime:.08+6.72*clamp((p-.48)/.52),reveal:smooth((p-.44)/.04)};
 }
 function cueWeight(time,start,end){
  const fade=Math.min(.2,(end-start)/4);
  return smooth((time-start)/fade)*(1-smooth((time-end+fade)/fade));
 }
 if(typeof module!=='undefined'&&module.exports){module.exports={heritagePose,cueWeight};return;}
 const chapter=document.querySelector('[data-heritage]');if(!chapter)return;
 const quiet=scope.NowruzMotion.matches,scroller=chapter.querySelector('.frame-scroll');
 const stage=chapter.querySelector('.heritage-stage'),reading=chapter.querySelector('.film-reading');
 const cards=[...stage.querySelectorAll('[data-heritage-cue]')];
 const clips=[...stage.querySelectorAll('[data-heritage-clip]')].map(layer=>({
  layer,video:layer.querySelector('video'),poster:layer.querySelector('img'),
  loaded:false,ready:false,failed:false,decoded:Number(layer.dataset.initialTime),target:Number(layer.dataset.initialTime)
 }));
 let travel=0,frame=0,seekFrame=0,measured=false,progress=0,statusKey='';
 const active=()=>chapter.classList.contains('is-active')&&!document.hidden;
 chapter.classList.add('heritage-ready');chapter.classList.toggle('heritage-quiet',quiet);
 cards.forEach(card=>{card.hidden=false;});
 function render(){
  const pose=heritagePose(progress),reveal=quiet?0:clips[1].ready||clips[1].failed?pose.reveal:0;
  const scene=reveal>=.5?1:0,clip=clips[scene],time=quiet?.4:clip.decoded;
  stage.style.setProperty('--heritage-reveal',reveal.toFixed(5));
  stage.style.setProperty('--heritage-arch',reveal.toFixed(5));
  let current=null,highest=.01;
  cards.forEach(card=>{
   const same=card.dataset.heritageCue===(scene?'architecture':'rug');
   const w=same?cueWeight(time,Number(card.dataset.start),Number(card.dataset.end))*(scene?reveal:1-reveal):0;
   card.style.setProperty('--caption-weight',w.toFixed(5));card.setAttribute('aria-hidden',String(w<.5));card.inert=w<.5;
   if(w>highest){current=card;highest=w;}
  });
  const rugProgress=quiet?0:clamp((clips[0].decoded-.1)/4.75),architectureProgress=quiet?0:clamp((clips[1].decoded-.08)/6.72);
  stage.style.setProperty('--rug-progress',rugProgress.toFixed(5));
  stage.style.setProperty('--architecture-progress',architectureProgress.toFixed(5));
  stage.style.setProperty('--arch-draw',(.08+.92*architectureProgress).toFixed(5));
  stage.dataset.heritageScene=scene?'architecture':'rug';
  stage.dataset.decodedTime=time.toFixed(4);
  stage.dataset.scVerifyState=`rug:${clips[0].decoded.toFixed(2)};architecture:${clips[1].decoded.toFixed(2)};reveal:${reveal.toFixed(3)}`;
  stage.toggleAttribute('data-sc-verify-hold',quiet||clip.failed||progress>=.999);
  stage.querySelector('[data-heritage-part]').textContent=scene?'Architecture':'Woven art';
  stage.querySelectorAll('[data-heritage-label]').forEach((label,i)=>label.classList.toggle('is-current',i===scene));
  const key=current?.id||'';
  if(key!==statusKey){statusKey=key;chapter.querySelector('.heritage-status').textContent=current?current.querySelector('h3').textContent:'';}
 }
 function present(clip){
  const video=clip.video;if(video.seeking||video.readyState<2)return;
  if(!clip.ready&&Math.abs(video.currentTime-clip.target)>.08){queueSeek();return;}
  clip.decoded=video.currentTime;clip.ready=true;clip.layer.classList.add('is-decoded');render();queueSeek();
 }
 function seek(){
  seekFrame=0;if(quiet||!active())return;
  clips.forEach(clip=>{
   const video=clip.video;if(!clip.loaded||clip.failed||video.readyState<1||video.seeking)return;
   const target=Math.min(clip.target,Math.max(0,video.duration-.05));
   if(Math.abs(video.currentTime-target)>.025){try{video.currentTime=target;}catch(_){/* Metadata may be changing. */}}
   else if(video.readyState>=2&&!clip.ready)present(clip);
  });
 }
 function queueSeek(){if(!seekFrame&&!quiet&&active())seekFrame=requestAnimationFrame(seek);}
 function fallback(clip){
  const architecture=clip.layer.dataset.heritageClip==='architecture';
  if(architecture)clip.poster.src=chapter.querySelector('.heritage-static-architecture>img').getAttribute('src');
  clip.decoded=architecture?6.8:.4;
 }
 function load(clip){
  if(clip.loaded||quiet||clip.failed||!active())return;
  clip.loaded=true;clip.video.muted=true;clip.video.preload='auto';clip.video.src=clip.video.dataset.src;clip.video.load();
 }
 function update(){
  frame=0;progress=travel?clamp(scroller.scrollTop/travel):0;
  const pose=heritagePose(progress);clips[0].target=pose.rugTime;clips[1].target=pose.architectureTime;
  if(active()){load(clips[0]);if(progress>.32)load(clips[1]);queueSeek();}
  render();
 }
 function queue(){if(!frame)frame=requestAnimationFrame(update);}
 function measure(){
  const p=travel?clamp(scroller.scrollTop/travel):progress;
  const inReading=measured&&scroller.scrollTop>travel+stage.clientHeight*.3;
  const offset=reading.getBoundingClientRect().top;
  travel=quiet?0:Math.round(scroller.clientHeight*3.4);
  chapter.style.setProperty('--heritage-travel',`${travel}px`);
  if(measured&&!quiet)scroller.scrollTo({top:inReading?scroller.scrollTop+reading.getBoundingClientRect().top-offset:p*travel,behavior:'instant'});
  measured=true;update();
 }
 function go(progressValue){
  if(quiet){scroller.scrollTo({top:progressValue>=.48?chapter.querySelector('.heritage-static-architecture').offsetTop:0,behavior:'instant'});return;}
  scroller.scrollTo({top:clamp(progressValue)*travel,behavior:'instant'});queue();
 }
 clips.forEach(clip=>{
  clip.video.addEventListener('loadedmetadata',queueSeek);
  clip.video.addEventListener('loadeddata',()=>present(clip));
  clip.video.addEventListener('seeked',()=>present(clip));
  clip.video.addEventListener('error',()=>{
   clip.failed=true;clip.ready=false;clip.layer.classList.remove('is-decoded');
   fallback(clip);render();
  });
 });
 chapter.querySelectorAll('[data-heritage-read]').forEach(link=>link.addEventListener('click',event=>{
  event.preventDefault();scroller.scrollTo({top:reading.offsetTop,behavior:'instant'});
  const heading=reading.querySelector('h2');heading.tabIndex=-1;heading.focus({preventScroll:true});
 }));
 chapter.querySelectorAll('[data-heritage-jump]').forEach(link=>link.addEventListener('click',event=>{event.preventDefault();go(Number(link.dataset.heritageJump));stage.focus({preventScroll:true});}));
 scroller.addEventListener('keydown',event=>{
  if(event.altKey||event.ctrlKey||event.metaKey||event.target.closest('a,button,input,select,textarea')||document.querySelector('dialog[open]'))return;
  const key=event.key;
  if(!['1','2','Home','End','ArrowLeft','ArrowRight','PageDown','PageUp'].includes(key))return;
  event.preventDefault();event.stopPropagation();
  if(key==='1'||key==='Home')go(0);
  else if(key==='2')go(.485);
  else if(key==='End')go(1);
  else if(key==='ArrowRight')go(.485);
  else if(key==='ArrowLeft')go(0);
  else scroller.scrollBy({top:(key==='PageDown'?1:-1)*scroller.clientHeight*.65,behavior:'instant'});
 });
 scroller.addEventListener('scroll',queue,{passive:true});
 document.addEventListener('nowruz:reset',event=>{
  if(event.detail.id!==chapter.id)return;
  cancelAnimationFrame(frame);cancelAnimationFrame(seekFrame);frame=seekFrame=0;progress=0;statusKey='';
  clips.forEach(clip=>{clip.video.pause();clip.ready=false;clip.layer.classList.remove('is-decoded');clip.decoded=clip.target=Number(clip.layer.dataset.initialTime);if(clip.failed)fallback(clip);});
  render();queue();
 });
 function activate(){
  if(active())queue();else{cancelAnimationFrame(seekFrame);seekFrame=0;clips.forEach(clip=>clip.video.pause());}
 }
 document.addEventListener('nowruz:chapter',activate);document.addEventListener('visibilitychange',activate);
 document.addEventListener('nowruz:layout',measure);window.addEventListener('resize',measure,{passive:true});
 document.fonts.ready.then(measure);measure();
})(typeof window!=='undefined'?window:globalThis);
