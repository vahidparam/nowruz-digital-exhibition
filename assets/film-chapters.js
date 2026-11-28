(function () {
  'use strict';
  const {clamp, timeAt, progressAt, cueWeight, activeCue} = window.NowruzFilmTimeline;
  const reduced = window.NowruzMotion.matches;
  const controllers = [];

  document.querySelectorAll('[data-film-chapter]').forEach(chapter => {
    const scroller = chapter.querySelector('.film-scroller');
    const stage = chapter.querySelector('.film-stage');
    const video = chapter.querySelector('.scrub-film');
    const poster = chapter.querySelector('.film-poster');
    const details = chapter.querySelector('.film-reading');
    const cards = [...chapter.querySelectorAll('[data-film-cue]')];
    const buttons = [...chapter.querySelectorAll('[data-film-select]')];
    const status = chapter.querySelector('.film-status');
    const cues = cards.map(card => ({start:Number(card.dataset.start), end:Number(card.dataset.end), focus:Number(card.dataset.focus)}));
    const stops = stage.dataset.stops.split(',').map(pair => { const [progress,time] = pair.split(':').map(Number); return {progress,time}; });
    let travel = 0, requested = 0, current = -2, selected = 0;
    let loaded = false, failed = false, frame = 0, seekFrame = 0, videoFrame = null, measured = false, statusKey = '';
    const still = () => reduced || failed;
    const active = () => chapter.classList.contains('is-active') && !document.hidden;
    video.muted = true;
    cards.forEach(card => { card.hidden = false; });
    buttons.forEach(button => { button.disabled = false; });
    chapter.classList.add('film-ready');

    function paint(time, force = null) {
      const index = force === null ? activeCue(time, cues) : force;
      cards.forEach((card, i) => {
        const weight = force === null ? cueWeight(time,cues[i]) : Number(i === index);
        card.style.setProperty('--caption-weight',weight.toFixed(4));
        card.setAttribute('aria-hidden',String(i !== index));
        card.inert = i !== index;
      });
      buttons.forEach(button => {
        const i = Number(button.dataset.filmSelect), cue = cues[i];
        button.setAttribute('aria-pressed',String(i === index));
        button.style.setProperty('--cue-progress',clamp((time - cue.start) / (cue.end - cue.start)).toFixed(4));
      });
      stage.style.setProperty('--film-progress',progressAt(time,stops).toFixed(5));
      stage.dataset.decodedTime = time.toFixed(4);
      stage.dataset.activeCue = String(index);
      stage.dataset.scVerifyState = `frame:${time.toFixed(2)};subject:${index};caption:${index<0?'transition':cueWeight(time,cues[index]).toFixed(2)}`;
      stage.toggleAttribute('data-sc-verify-hold',still());
      const nextStatus = index >= 0 ? `cue:${index}` : 'transition';
      if (statusKey !== nextStatus) {
        statusKey = nextStatus;
        const narration = cards[index];
        status.textContent = narration ? narration.querySelector('h3').textContent + '. ' + narration.querySelector('.film-body').textContent : 'The camera moves to the next instrument.';
      }
      if (current !== index) {
        current = index;
        document.dispatchEvent(new CustomEvent('nowruz:film-cue',{detail:{id:chapter.id,index}}));
      }
    }

    function paintStill() {
      const time = cues[selected].focus;
      const source = cards[selected].dataset.poster;
      if (poster.getAttribute('src') !== source) poster.src = source;
      paint(time,selected);
    }
    function present() {
      if (!video.seeking && video.readyState >= 2 && (chapter.classList.contains('film-decoded') || Math.abs(video.currentTime-requested)<.08)) {
        paint(video.currentTime);
        chapter.classList.add('film-decoded');
      }
      if (active() && !still() && Math.abs(video.currentTime-requested) > .025) queueSeek();
    }
    function seekLatest() {
      seekFrame = 0;
      if (!active() || still() || video.readyState < 1 || video.seeking) return;
      const target = Math.min(requested,Math.max(0,video.duration-.05));
      if (Math.abs(video.currentTime-target) > .025) {
        try { video.currentTime = target; } catch (_) { /* Metadata can be replaced during source activation. */ }
      } else if (video.readyState >= 2) present();
    }
    function queueSeek() { if (!seekFrame) seekFrame = requestAnimationFrame(seekLatest); }
    function load() {
      if (loaded || still() || !active()) return;
      loaded = true; video.preload = 'auto'; video.src = video.dataset.src; video.load();
    }
    function update() {
      frame = 0;
      if (still()) { paintStill(); return; }
      const progress = clamp(scroller.scrollTop / Math.max(1,travel));
      requested = timeAt(progress,stops);
      stage.dataset.requestedTime = requested.toFixed(4);
      load(); queueSeek();
    }
    function queueUpdate() { if (!frame) frame = requestAnimationFrame(update); }
    function measure() {
      const p = travel ? clamp(scroller.scrollTop/travel) : 0;
      const readingOffset = scroller.scrollTop - details.offsetTop;
      const reading = measured && scroller.scrollTop > travel + 120;
      travel = still() ? 0 : Math.round(scroller.clientHeight * Number(chapter.dataset.filmTravel || 4.2));
      chapter.style.setProperty('--film-travel',`${travel}px`);
      chapter.classList.toggle('film-still',still());
      if (measured) scroller.scrollTo({top:reading ? details.offsetTop + readingOffset : p*travel,behavior:'instant'});
      measured = true; update();
    }
    function jump(index, focus = false) {
      selected = Math.max(0,Math.min(cards.length-1,index));
      if (focus) stage.focus({preventScroll:true});
      if (still()) { scroller.scrollTo({top:0,behavior:'instant'}); paintStill(); return; }
      const time = cues[selected].focus;
      scroller.scrollTo({top:progressAt(time,stops)*travel,behavior:'smooth'});
      queueUpdate();
    }
    buttons.forEach(button => button.addEventListener('click',()=>jump(Number(button.dataset.filmSelect),Boolean(button.closest('.film-reading')))));
    chapter.querySelectorAll('[data-film-read]').forEach(button => button.addEventListener('click',()=>{
      scroller.scrollTo({top:details.offsetTop,behavior:reduced?'instant':'smooth'});
      const heading = details.querySelector('h2'); heading.tabIndex = -1; heading.focus({preventScroll:true});
    }));
    stage.addEventListener('keydown',event=>{
      if (event.altKey || event.ctrlKey || event.metaKey || event.target.closest('a,input,textarea,select') || document.querySelector('dialog[open]')) return;
      const digit = /^[1-7]$/.test(event.key) ? Number(event.key)-1 : -1;
      if (digit >= cards.length) return;
      if (digit >= 0) { event.preventDefault(); event.stopPropagation(); jump(digit); }
      else if (event.key === 'ArrowRight' || event.key === 'ArrowLeft') {
        event.preventDefault(); event.stopPropagation();
        const at = Math.max(0,current); jump((at + (event.key==='ArrowRight'?1:-1) + cards.length) % cards.length);
      } else if (event.key === 'Home' || event.key === 'End') {
        event.preventDefault(); event.stopPropagation();
        if (still()) jump(event.key==='Home' ? 0 : cards.length-1);
        else scroller.scrollTo({top:event.key==='Home'?0:travel,behavior:'smooth'});
      }
    });
    scroller.addEventListener('scroll',queueUpdate,{passive:true});
    document.addEventListener('nowruz:reset',event=>{
      if(event.detail.id!==chapter.id)return;
      cancelAnimationFrame(frame);frame=0;cancelAnimationFrame(seekFrame);seekFrame=0;
      if(videoFrame!==null){video.cancelVideoFrameCallback?.(videoFrame);videoFrame=null;}
      video.pause();chapter.classList.remove('film-decoded');
      selected=0;requested=stops[0].time;current=-2;statusKey='';
      paintStill();queueUpdate();
    });
    video.addEventListener('loadedmetadata',queueSeek);
    video.addEventListener('loadeddata',present);
    video.addEventListener('seeked',()=>{
      present();
      if (video.requestVideoFrameCallback) {
        if (videoFrame !== null) video.cancelVideoFrameCallback(videoFrame);
        videoFrame = video.requestVideoFrameCallback((_,metadata)=>{
          videoFrame = null;
          if (active() && Math.abs(metadata.mediaTime-video.currentTime)<.08) { paint(metadata.mediaTime); chapter.classList.add('film-decoded'); }
        });
      }
    });
    video.addEventListener('error',()=>{selected=current<0?selected:current;failed=true;chapter.classList.remove('film-decoded');measure();});
    const activate = () => { if (active()) { load(); update(); } else { video.pause(); cancelAnimationFrame(seekFrame); seekFrame=0; } };
    document.addEventListener('nowruz:chapter',activate);
    document.addEventListener('visibilitychange',activate);
    window.addEventListener('resize',measure,{passive:true});
    document.fonts.ready.then(measure);
    paintStill(); measure(); activate();
    controllers.push({id:chapter.id,jump});
  });
  window.NowruzFilms = {select(id,index){controllers.find(controller=>controller.id===id)?.jump(index,true);}};
})();
