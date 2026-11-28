/* One scroll clock per encounter; captions follow the frame actually decoded. */
(function(){
  'use strict';
  const score=window.NowruzStoryScore,reduced=window.NowruzMotion.matches;
  const controllers=[];
  document.querySelectorAll('[data-narrative]').forEach(chapter=>{
    const kind=chapter.dataset.narrative,scroller=chapter.querySelector('.frame-scroll');
    const stage=chapter.querySelector('.narrative-stage'),details=chapter.querySelector('.narrative-reading');
    const still=chapter.querySelector('.narrative-still');
    const initialStill=still.getAttribute('src');
    const shots=[...chapter.querySelectorAll('[data-story-shot]')].map(video=>({video,name:video.dataset.storyShot,loaded:false,failed:false}));
    const cards=[...chapter.querySelectorAll('[data-story-cue]')],controls=[...chapter.querySelectorAll('[data-story-jump]')];
    const status=chapter.querySelector('[data-story-status]');
    const plate=chapter.querySelector('.narrative-plate');
    let progress=0,travel=0,frame=0,painted=-1,visible=null,selected=null,measured=false,lastCard=null;
    const active=()=>chapter.classList.contains('is-active')&&!document.hidden;
    function paint(p){
      painted=p;let current=null;
      cards.forEach(card=>{
        const w=score.weight(p,Number(card.dataset.from),Number(card.dataset.to));
        card.style.setProperty('--story-weight',w.toFixed(4));card.hidden=false;
        card.inert=w<.5;card.setAttribute('aria-hidden',String(w<.5));
        if(w>=.5)current=card;
      });
      if(current!==lastCard){
        lastCard=current;
        if(current){status.textContent=current.querySelector('h3').textContent.trim().replace(/[.]+$/,'')+'. '+current.querySelector('.narrative-body').textContent;
          stage.dataset.side=current.dataset.side||'left';
          plate.style.opacity='1';
        }else plate.style.opacity='0';
      }
      controls.forEach(button=>{
        const target=Number(button.dataset.storyJump);
        const card=cards.find(c=>target>=Number(c.dataset.from)&&target<Number(c.dataset.to));
        button.setAttribute('aria-pressed',String(Boolean(card&&card===current)));
      });
      const state=score.at(kind,p);
      const shotDefinition=score.scores[kind].find(shot=>shot.name===state.name);
      const start=shotDefinition.knots[0][0],end=shotDefinition.knots.at(-1)[0];
      const local=score.clamp((p-start)/(end-start));
      stage.dataset.cue=current?.id||'transition';
      stage.style.setProperty('--camera-scale',reduced?'1':(1+.022*Math.sin(Math.PI*local)).toFixed(5));
      stage.style.setProperty('--plane-y',reduced?'0px':`${(local-.5)*-30}px`);
      stage.style.setProperty('--engraving-turn',`${reduced?0:local*24}deg`);
      stage.style.setProperty('--texture-strength',kind==='fire'?(state.name==='flame'?'.46':'.16'):(state.name==='table'?'.19':'.08'));
      const boundaries=kind==='apple'?[.27,.44]:[.32,.79];
      const seam=boundaries.find(boundary=>Math.abs(p-boundary)<.014);
      const crossing=seam===undefined?0:(p-seam+.014)/.028;
      stage.style.setProperty('--seam-opacity',seam===undefined?'0':'1');
      stage.style.setProperty('--seam-x',`${-180+crossing*360}%`);
      stage.dataset.shot=state.name;stage.style.setProperty('--story-progress',p.toFixed(5));
      stage.dataset.scVerifyState=`shot:${state.name};time:${state.time.toFixed(2)};cue:${current?.id||'transition'}`;
      stage.dataset.progress=p.toFixed(5);
      chapter.classList.toggle('story-paper',kind==='apple'&&state.name==='bowl');
      chapter.style.setProperty('--story-warmth',state.name==='table'?'1':'0');
    }
    function showStill(p){
      const card=cards.find(c=>p>=Number(c.dataset.from)&&p<Number(c.dataset.to))||cards.at(-1);
      still.src=card.dataset.poster;still.alt=card.dataset.alt||'';
      stage.classList.remove('has-moving-frame');shots.forEach(s=>s.video.classList.remove('is-visible'));
      paint(p);stage.setAttribute('data-sc-verify-hold','true');
    }
    function load(shot){
      if(shot.loaded||shot.failed||reduced||!active())return;
      shot.loaded=true;shot.video.src=shot.video.dataset.src;shot.video.preload='auto';shot.video.load();
    }
    function present(shot){
      const wanted=score.at(kind,progress),video=shot.video;
      if(!active()||wanted.name!==shot.name||video.seeking||video.readyState<2)return;
      if(visible!==shot&&Math.abs(video.currentTime-wanted.time)>.09){queue();return;}
      shots.forEach(s=>s.video.classList.toggle('is-visible',s===shot));
      visible=shot;stage.classList.add('has-moving-frame');stage.removeAttribute('data-sc-verify-hold');
      paint(score.progressAt(kind,shot.name,video.currentTime));
      if(Math.abs(video.currentTime-wanted.time)>.035)queue();
    }
    function update(){
      frame=0;
      if(!active())return;
      if(reduced){showStill(selected??(kind==='apple'?.97:0));return;}
      progress=score.clamp(scroller.scrollTop/Math.max(1,travel));
      const wanted=score.at(kind,progress),shot=shots.find(s=>s.name===wanted.name);
      if(shot.failed){showStill(progress);return;}
      load(shot);
      // Prepare only the neighboring film near a seam, without decoding every chapter.
      const index=shots.indexOf(shot),definition=score.scores[kind][index];
      if(definition.knots.at(-1)[0]-progress<.065&&shots[index+1])load(shots[index+1]);
      if(progress-definition.knots[0][0]<.04&&shots[index-1])load(shots[index-1]);
      const video=shot.video;
      if(video.readyState>=1&&!video.seeking){
        if(Math.abs(video.currentTime-wanted.time)>.035){try{video.currentTime=wanted.time;}catch(_){}}
        else present(shot);
      }
    }
    function queue(){if(!frame)frame=requestAnimationFrame(update);}
    function measure(){
      const p=travel?score.clamp(scroller.scrollTop/travel):progress;
      const reading=measured&&scroller.scrollTop>travel+120,offset=scroller.scrollTop-details.offsetTop;
      travel=reduced?0:Math.round(scroller.clientHeight*Number(chapter.dataset.storyTravel));
      chapter.style.setProperty('--story-travel',travel+'px');chapter.classList.add('narrative-ready');
      chapter.classList.toggle('narrative-quiet',reduced);
      if(measured)scroller.scrollTo({top:reading?details.offsetTop+offset:p*travel,behavior:'instant'});
      measured=true;queue();
    }
    function jump(p,focus=false){
      selected=score.clamp(p);
      if(focus)stage.focus({preventScroll:true});
      if(reduced){scroller.scrollTo({top:0,behavior:'instant'});showStill(selected);}
      else scroller.scrollTo({top:selected*travel,behavior:'smooth'});
    }
    controls.forEach(button=>button.addEventListener('click',()=>jump(Number(button.dataset.storyJump),Boolean(button.closest('.narrative-reading')))));
    function readTarget(id){
      const target=document.getElementById(id)||details;
      scroller.scrollTo({top:target===details?details.offsetTop:target.offsetTop+details.offsetTop-110,behavior:reduced?'instant':'smooth'});
      const heading=target.querySelector('h2,h3')||target;heading.tabIndex=-1;heading.focus({preventScroll:true});
    }
    chapter.querySelectorAll('[data-story-read]').forEach(control=>control.addEventListener('click',event=>{
      event.preventDefault();readTarget(control.dataset.storyRead);
    }));
    stage.addEventListener('keydown',event=>{
      if(event.altKey||event.ctrlKey||event.metaKey||event.target.closest('a,input,textarea,select')||document.querySelector('dialog[open]'))return;
      const choices=kind==='apple'
        ? [...chapter.querySelectorAll('[data-symbol-key]')].sort((a,b)=>Number(a.dataset.symbolKey)-Number(b.dataset.symbolKey))
        : [...chapter.querySelectorAll('[data-symbol-control]')];
      const select=choice=>{
        if(choice.dataset.symbolTarget)readTarget(choice.dataset.symbolTarget);
        else if(choice.dataset.symbolProgress)jump(Number(choice.dataset.symbolProgress),true);
        else choice.click();
      };
      if(/^[1-7]$/.test(event.key)&&choices[Number(event.key)-1]){event.preventDefault();event.stopPropagation();select(choices[Number(event.key)-1]);}
      else if(['ArrowRight','ArrowLeft'].includes(event.key)){
        event.preventDefault();event.stopPropagation();
        const here=choices.findIndex(choice=>kind==='apple'?choice===lastCard:choice.getAttribute('aria-pressed')==='true');
        const choice=choices[(Math.max(0,here)+(event.key==='ArrowRight'?1:choices.length-1))%choices.length];
        if(choice)select(choice);
      }else if(['Home','End'].includes(event.key)){event.preventDefault();event.stopPropagation();jump(event.key==='Home'?0:.985);}
    });
    shots.forEach(shot=>{
      shot.video.muted=true;
      ['loadedmetadata','loadeddata','seeked'].forEach(name=>shot.video.addEventListener(name,()=>{present(shot);queue();}));
      shot.video.addEventListener('error',()=>{shot.failed=true;queue();});
    });
    function activate(){
      stage.classList.toggle('is-rendering',active()&&!reduced);
      if(active())queue();else{cancelAnimationFrame(frame);frame=0;shots.forEach(s=>s.video.pause());}
    }
    scroller.addEventListener('scroll',queue,{passive:true});
    document.addEventListener('nowruz:reset',event=>{
      if(event.detail.id!==chapter.id)return;
      cancelAnimationFrame(frame);frame=0;selected=null;progress=0;visible=null;lastCard=null;
      shots.forEach(shot=>shot.video.pause());
      showStill(reduced&&kind==='apple'?.97:0);
      if(!reduced)still.src=initialStill;
      queue();
    });
    document.addEventListener('nowruz:chapter',activate);document.addEventListener('visibilitychange',activate);
    window.addEventListener('resize',measure,{passive:true});document.fonts.ready.then(measure);
    measure();showStill(reduced&&kind==='apple'?.97:0);activate();
    controllers.push({id:chapter.id,jump});
  });
  window.NowruzStories={select(id,p){controllers.find(c=>c.id===id)?.jump(p,true);}};
})();
