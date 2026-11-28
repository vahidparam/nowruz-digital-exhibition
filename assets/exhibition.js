(() => {
  'use strict';
  document.documentElement.classList.add('js');
  const main = document.getElementById('exhibition');
  const chapters = [...main.querySelectorAll('.chapter')];
  const menu = document.getElementById('chapter-menu');
  const motionQuery = window.NowruzMotion;
  const rail = document.getElementById('chapter-rail');
  const clamp = (value, min = 0, max = 1) => Math.max(min, Math.min(max, value));
  const number = i => String(i).padStart(2, '0');
  const escape = value => String(value ?? '').replace(/[&<>"']/g, char => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[char]));
  const clock = seconds => `${number(Math.floor(seconds / 60))}:${number(Math.floor(seconds % 60))}`;
  let activeIndex = -1;
  let paused = motionQuery.matches;
  let scrollFrame = 0;
  let navigationTarget = null;
  let navigationStarted = 0;
  let pendingFocus = false;
  let journeyFrame = 0;
  let arrivalAnimation;
  let wheelSum = 0;
  let gestureLocked = false;
  let quietTimer;
  let lastInternalScroll = -Infinity;
  const aliases = {'setting-the-table':'exhibit-3'};
  const chapterIndex = id => chapters.findIndex(chapter=>chapter.id===(aliases[id]||id));

  rail.style.setProperty('--rail-count',chapters.length);
  chapters.forEach((chapter, index) => {
    chapter.classList.toggle('is-depth', chapter.hasAttribute('data-depth-chapter'));
    const link = document.createElement('a');
    link.href = `#${chapter.id}`;
    link.setAttribute('aria-label', `${chapter.dataset.navLabel || chapter.dataset.title}: ${chapter.dataset.title}`);
    link.title = chapter.dataset.title;
    link.dataset.label = chapter.dataset.title;
    if (chapter.hasAttribute('data-nav-milestone')) link.dataset.milestone = 'true';
    link.innerHTML = `<span class="timeline-label">${escape(chapter.dataset.navLabel || chapter.dataset.title)}</span>`;
    rail.append(link);
    const menuLink = document.createElement('a');
    menuLink.href = `#${chapter.id}`;
    menuLink.innerHTML = `<span>${number(index)}</span>${escape(chapter.dataset.title)}`;
    document.getElementById('chapter-links').append(menuLink);


  });
  const timelineFill = document.createElement('span');
  timelineFill.className = 'timeline-fill';
  timelineFill.setAttribute('aria-hidden','true');
  rail.prepend(timelineFill);
  const railLinks = [...rail.querySelectorAll('a')];
  function followRail(index) {
    const link=railLinks[index];
    rail.scrollTo({left:link.offsetLeft+link.offsetWidth/2-rail.clientWidth/2,behavior:'instant'});
  }
  const menuLinks = [...document.querySelectorAll('#chapter-links a')];
  document.getElementById('chapter-total').textContent = number(chapters.length - 1);
  document.getElementById('current-title').setAttribute('aria-live','polite');

  function updateInstruction() {
    const chapter = chapters[activeIndex];
    if (!chapter) return;
    const text = chapter.id === 'earth-descent' ? 'From cosmos to spring'
      : chapter.hasAttribute('data-depth-chapter') ? 'An encounter, at your own pace'
      : chapters[activeIndex + 1] ? `Next: ${chapters[activeIndex + 1].dataset.title}` : 'A new beginning';
    document.getElementById('journey-instruction').textContent = text;
  }

  function resetChapter(chapter) {
    chapter.querySelectorAll('details[open]').forEach(details => { details.open = false; });
    chapter.querySelector('.frame-scroll').scrollTo({top:0,left:0,behavior:'instant'});
    document.dispatchEvent(new CustomEvent('nowruz:reset',{detail:{id:chapter.id}}));
  }

  function activate(index) {
    if (index === activeIndex) return;
    activeIndex = index;
    resetChapter(chapters[index]);
    chapters.forEach((chapter, i) => {
      chapter.classList.toggle('is-active', i === index);
      chapter.inert = i !== index;
    });
    railLinks.forEach((link, i) => {
      if (i === index) link.setAttribute('aria-current','step'); else link.removeAttribute('aria-current');
      link.toggleAttribute('data-visited', i < index);
    });
    menuLinks.forEach((link, i) => i === index ? link.setAttribute('aria-current','step') : link.removeAttribute('aria-current'));
    followRail(index);
    document.body.dataset.theme = chapters[index].dataset.theme;
    document.getElementById('current-number').textContent = number(index);
    document.getElementById('current-title').textContent = chapters[index].dataset.title;
    document.getElementById('previous-chapter').disabled = index === 0;
    document.getElementById('next-chapter').disabled = index === chapters.length - 1;
    updateInstruction();
    document.dispatchEvent(new CustomEvent('nowruz:chapter',{detail:{id:chapters[index].id,index}}));
  }

  function setMotion() {
    document.body.classList.toggle('motion-paused', paused);
    if (paused) {
      if (navigationTarget !== null) {
        const target = navigationTarget;
        cancelJourney();
        main.scrollTo({left:chapters[target].offsetLeft,behavior:'instant'});
      } else cancelJourney();
    }
    updateScroll();
    updateInstruction();
    document.dispatchEvent(new CustomEvent('nowruz:motion',{detail:{paused}}));
  }
  motionQuery.addEventListener('change', event => { paused = event.matches; setMotion(); });

  function updateTimeline() {
    const first=railLinks[0],last=railLinks.at(-1);
    const start=first.offsetLeft+first.offsetWidth/2,end=last.offsetLeft+last.offsetWidth/2;
    rail.style.setProperty('--route-start',`${start}px`);
    rail.style.setProperty('--route-width',`${end-start}px`);
    const scenePosition = main.scrollLeft / Math.max(1, main.clientWidth);
    rail.style.setProperty('--timeline-progress',clamp(scenePosition / Math.max(1,chapters.length - 1)));
  }
  function updateScroll() {
    scrollFrame = 0;
    const width = Math.max(1,main.clientWidth);
    const nearest = clamp(Math.round(main.scrollLeft / width),0,chapters.length - 1);
    if (navigationTarget !== null) {
      if (Math.abs(main.scrollLeft - chapters[navigationTarget].offsetLeft) < 2 || performance.now() - navigationStarted > 1600) {
        navigationTarget = null;
        activate(nearest);
        if (pendingFocus) {
          const heading = chapters[activeIndex].querySelector('h1,h2');
          heading.setAttribute('tabindex','-1'); heading.focus({preventScroll:true}); pendingFocus = false;
        }
      }
    } else activate(nearest);
    updateTimeline();
    chapters.forEach((chapter,index) => {
      const offset = (main.scrollLeft - chapter.offsetLeft) / width;
      if (Math.abs(offset) > 1.3) return;
      const phase = paused ? .5 : clamp(.5 + offset * .65);
      const stage = chapter.querySelector('.sky-stage,.preparation-stage');
      if (stage) {
        stage.style.setProperty('--sky-scale', paused ? 1 : 1 + .055 * phase);
        stage.style.setProperty('--sky-image-y', paused ? '0px' : `${-phase * 16}px`);
        stage.style.setProperty('--sky-cloud-opacity', 0);
        stage.style.setProperty('--prep-progress', phase);
      }
      chapter.querySelectorAll('[data-depth]').forEach(layer => layer.style.setProperty('--parallax-y',paused ? '0px' : `${offset * Number(layer.dataset.depth) * 180}px`));
      chapter.querySelectorAll('.wave-art line').forEach(line => { line.style.animationPlayState = index === activeIndex && !paused ? 'running' : 'paused'; });
    });
  }
  main.addEventListener('scroll', () => { if (!scrollFrame) scrollFrame = requestAnimationFrame(updateScroll); }, {passive:true});

  function goTo(index, focus = false, push = true) {
    index = clamp(index,0,chapters.length - 1);
    cancelJourney();
    const from = main.scrollLeft;
    const to = chapters[index].offsetLeft;
    const distance = Math.abs(to - from) / Math.max(1,main.clientWidth);
    navigationTarget = index;
    navigationStarted = performance.now();
    pendingFocus = focus;
    if (index === activeIndex) { resetChapter(chapters[index]); followRail(index); }
    activate(index);
    if (!paused && distance > .02 && distance < 1.25 && push) {
      main.classList.add('is-travelling');
      const started = performance.now();
      const duration = index <= 1 && from <= main.clientWidth * 1.05 ? 980 : 620;
      const travel = now => {
        const progress = clamp((now - started) / duration);
        main.scrollTo({left:from + (to - from) * window.NowruzGalleryMotion.roomEase(progress),behavior:'instant'});
        if (progress < 1) journeyFrame = requestAnimationFrame(travel);
        else { cancelJourney(); updateScroll(); }
      };
      journeyFrame = requestAnimationFrame(travel);
    } else {
      main.scrollTo({left:to,top:0,behavior:'instant'});
      if (!paused && distance >= 1.25 && push) {
        const panel = chapters[index].querySelector('.chapter-inner,.collection-layout,.museum-scene,.preparation-content');
        if (panel) arrivalAnimation = panel.animate([{opacity:.5,transform:'translateX(16px)'},{opacity:1,transform:'translateX(0)'}],{duration:480,easing:'cubic-bezier(.22,.61,.36,1)'});
      }
      updateScroll();
    }
    const hash = `#${chapters[index].id}`;
    if (push && location.hash !== hash) history.pushState(null,'',`${location.pathname}${location.search}${hash}`);
  }
  function cancelJourney() {
    cancelAnimationFrame(journeyFrame);
    journeyFrame = 0;
    main.classList.remove('is-travelling');
    if (arrivalAnimation) arrivalAnimation.cancel();
  }
  main.addEventListener('pointerdown', () => { cancelJourney(); navigationTarget = null; pendingFocus = false; },{passive:true});
  main.addEventListener('wheel', event => {
    if (Math.abs(event.deltaX) > Math.abs(event.deltaY)) { cancelJourney(); navigationTarget = null; pendingFocus = false; }
  },{passive:true});
  document.getElementById('previous-chapter').addEventListener('click', () => goTo(activeIndex - 1));
  document.getElementById('next-chapter').addEventListener('click', () => goTo(activeIndex + 1));
  document.addEventListener('click', event => {
    const link = event.target.closest('a[href^="#"]');
    if (!link) return;
    const index = chapterIndex(link.getAttribute('href').slice(1));
    if (index < 0) return;
    event.preventDefault();
    if (menu.open) menu.close();
    goTo(index,true);
  });
  function readLocation() {
    const id = location.hash.slice(1);
    const index = chapterIndex(id);
    if (index >= 0) goTo(index,false,false);
  }
  window.addEventListener('popstate',readLocation);
  window.addEventListener('hashchange',readLocation);
  if ('scrollRestoration' in history) history.scrollRestoration = 'manual';
  window.addEventListener('pageshow',event => { if (event.persisted) readLocation(); });

  // A vertical wheel first explores a deep chapter or scrubs a film, then moves right.
  main.addEventListener('wheel', event => {
    if (event.ctrlKey || event.metaKey || document.querySelector('dialog[open]') || event.target.closest('input,textarea,select')) return;
    if (Math.abs(event.deltaX) > Math.abs(event.deltaY)) return; // Native horizontal trackpads.
    if (!event.deltaY) return;
    const direction = Math.sign(event.deltaY);
    const chapter = chapters[activeIndex];
    const scroller = chapter.querySelector('.frame-scroll');
    const max = scroller.scrollHeight - scroller.clientHeight;
    const canRead = max > 4 && (direction > 0 ? scroller.scrollTop < max - 3 : scroller.scrollTop > 3);
    clearTimeout(quietTimer);
    quietTimer = setTimeout(() => { gestureLocked = false; wheelSum = 0; },190);
    if (canRead) { lastInternalScroll = performance.now(); return; }
    event.preventDefault();
    if (navigationTarget !== null || gestureLocked || performance.now() - lastInternalScroll < 260) return;
    const delta = event.deltaY * (event.deltaMode === 1 ? 16 : event.deltaMode === 2 ? main.clientWidth : 1);
    wheelSum += delta;
    if (Math.abs(wheelSum) < 28) return;
    gestureLocked = true;
    goTo(activeIndex + Math.sign(wheelSum));
    wheelSum = 0;
  }, {passive:false});

  document.addEventListener('keydown', event => {
    if (document.querySelector('dialog[open]') || event.altKey || event.ctrlKey || event.metaKey || event.target.closest('input,textarea,select,[contenteditable="true"]')) return;
    if (event.key === 'ArrowRight' || event.key === 'ArrowLeft') {
      event.preventDefault(); goTo(activeIndex + (event.key === 'ArrowRight' ? 1 : -1)); return;
    }
    if (event.target.closest('button,a,summary')) return;
    if (event.key === 'Home' || event.key === 'End') {
      event.preventDefault(); goTo(event.key === 'Home' ? 0 : chapters.length - 1); return;
    }
    if (!['ArrowDown','ArrowUp','PageDown','PageUp',' '].includes(event.key)) return;
    const direction = ['ArrowUp','PageUp'].includes(event.key) || event.shiftKey ? -1 : 1;
    const scroller = chapters[activeIndex].querySelector('.frame-scroll');
    const max = scroller.scrollHeight - scroller.clientHeight;
    if (max > 3 && (direction > 0 ? scroller.scrollTop < max - 3 : scroller.scrollTop > 3)) return;
    event.preventDefault();
    goTo(activeIndex + direction);
  });

  document.getElementById('menu-toggle').addEventListener('click', () => { menu.showModal(); document.getElementById('menu-toggle').setAttribute('aria-expanded', 'true'); });
  menu.addEventListener('close', () => document.getElementById('menu-toggle').setAttribute('aria-expanded','false'));
  document.querySelectorAll('dialog').forEach(dialog => {
    dialog.querySelector('[data-close]').addEventListener('click', () => dialog.close());
    dialog.addEventListener('click', event => { if (event.target !== dialog) return; const rect = dialog.getBoundingClientRect(); if (event.clientX < rect.left || event.clientX > rect.right || event.clientY < rect.top || event.clientY > rect.bottom) dialog.close(); });
  });
  window.addEventListener('resize', () => {
    cancelJourney();
    navigationTarget = null;
    main.scrollTo({left:chapters[Math.max(0,activeIndex)].offsetLeft,behavior:'instant'});
    updateScroll(); updateInstruction();
    followRail(Math.max(0,activeIndex));
  });
  document.fonts.ready.then(() => { updateScroll(); updateInstruction(); });
  window.NowruzExhibition = {
    goTo(id,focus = false) { const index = chapterIndex(id); if (index >= 0) goTo(index,focus); }
  };
  document.querySelectorAll('.frame-scroll').forEach(scroller => scroller.addEventListener('scroll',updateInstruction,{passive:true}));
  setMotion();
  activate(0);
  readLocation();
  updateScroll();
})();
