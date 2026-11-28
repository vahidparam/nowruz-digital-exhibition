(() => {
  'use strict';
  const clamp = value => Math.max(0,Math.min(1,value));
  const smooth = value => { const t = clamp(value); return t < 1e-12 ? 0 : t > 1 - 1e-12 ? 1 : t * t * (3 - 2 * t); };
  function arrivalPose(progress) {
    const p = clamp(progress);
    const opening = smooth((p-.48)/.38);
    const clouds = smooth((p-.25)/.2)*(1-smooth((p-.72)/.28));
    const branch=smooth((p-.78)/.22);
    return {
      earthAlpha:1-smooth((p-.48)/.23),
      earthScale:1+smooth(p/.6)*1.5,
      earthX:-smooth(p/.6)*60,
      landscapeAlpha:opening,
      landscapeScale:1+.16*(1-opening),
      cloudAlpha:clouds,
      nearX:-55+smooth(p/.85)*140,
      farX:30-smooth(p/.9)*105,
      nearY:8-p*24,
      farY:-15+p*18,
      branchAlpha:branch,
      branchY:(1-branch)*80,
      spring:p>=.78,
      beat:p<.4?0:p<.78?1:2,
      paper:smooth((p-.7)/.2)
      ,hatchAlpha:smooth((p-.26)/.18)*(1-smooth((p-.7)/.2))
      ,latticeAlpha:smooth((p-.43)/.2)*(1-smooth((p-.82)/.18))
      ,printShift:-8+16*smooth((p-.22)/.72)
      ,printTurn:-9+18*smooth((p-.22)/.72)
    };
  }
  if (typeof module !== 'undefined' && module.exports) {
    module.exports = {arrivalPose}; return;
  }

  const main = document.getElementById('exhibition');
  const roots = [...document.querySelectorAll('[data-museum-scene]')];
  const scenes = roots.map(root => ({root,scroller:root.querySelector('.museum-scroller'),stage:root.querySelector('.museum-scene'),kind:root.dataset.museumScene,travel:0,p:0,resumeP:0,static:false,initialized:false,visited:false,frame:0}));
  let paused = document.body.classList.contains('motion-paused');
  let sizeFrame;
  const arrival = scenes.find(scene => scene.kind === 'arrival');
  const arrivalTitle = document.getElementById('descent-title');
  const arrivalCopy = document.getElementById('arrival-copy');
  const arrivalLabel = document.getElementById('arrival-state');
  let springCopy = null;

  function paint(scene) {
    scene.frame = 0;
    if (!scene.static) scene.p = clamp(scene.scroller.scrollTop / Math.max(1,scene.travel));
    const p = scene.p;
    scene.root.style.setProperty('--scene-p',p.toFixed(5));
    scene.root.dataset.museumProgress = p.toFixed(4);
    if (scene.kind === 'cosmos') {
      scene.stage.dataset.scVerifyState = `earth-scale:${(1 + p * .12).toFixed(3)};earth-x:${(-p * 60).toFixed(1)};ring:${(p * 10).toFixed(1)}`;
      return;
    }
    const pose = arrivalPose(p);
    scene.root.toggleAttribute('data-arrival-paper',p>=.78);
    const vars = {'--earth-alpha':pose.earthAlpha,'--earth-scale':pose.earthScale,'--earth-x':pose.earthX,'--landscape-alpha':pose.landscapeAlpha,'--landscape-scale':pose.landscapeScale,'--branch-alpha':pose.branchAlpha,'--branch-y':pose.branchY,'--cloud-alpha':pose.cloudAlpha,'--cloud-near-x':pose.nearX,'--cloud-far-x':pose.farX,'--cloud-near-y':pose.nearY,'--cloud-far-y':pose.farY,'--arrival-paper':pose.paper,'--arrival-hatch':scene.static?0:pose.hatchAlpha,'--arrival-lattice':scene.static?0:pose.latticeAlpha,'--print-shift':pose.printShift,'--print-turn':pose.printTurn};
    Object.entries(vars).forEach(([name,value]) => scene.root.style.setProperty(name,value.toFixed(5)));
    scene.stage.dataset.scVerifyState = `earth:${pose.earthScale.toFixed(2)}/${pose.earthAlpha.toFixed(2)};cloud:${pose.cloudAlpha.toFixed(2)};landscape:${pose.landscapeAlpha.toFixed(2)};branch:${pose.branchAlpha.toFixed(2)}`;
    scene.stage.toggleAttribute('data-sc-verify-hold',scene.static);
    if (pose.beat !== springCopy) {
      const beats=[['The cosmos.<br>Closer to home.','A turning planet. The Middle East comes into view. Move closer to the Iranian plateau and the promise of spring.'],['Through the clouds.<br>Toward a new day.','Distance gives way to atmosphere. Light, water and living green bring the story within reach.'],['A new day.<br>Here on Earth.','Nowruz means “new day.” In Iranian homes, a moment in the sky becomes a shared beginning.']];
      arrivalTitle.innerHTML=beats[pose.beat][0];arrivalCopy.textContent=beats[pose.beat][1];springCopy=pose.beat;
    }
    arrivalLabel.textContent = p < .18 ? 'A planet in motion' : p < .4 ? 'Toward the Middle East. 32\u00b0 N, 53\u00b0 E.' : p < .78 ? 'Through the atmosphere' : 'Spring, within reach';
  }

  function measure(scene) {
    const oldProgress = scene.travel > 0 ? clamp(scene.scroller.scrollTop / scene.travel) : scene.p;
    const wasStatic = scene.static;
    scene.static = paused;
    scene.root.classList.add('museum-scene-ready');
    scene.root.classList.toggle('museum-scene-static',scene.static);
    scene.travel = scene.static ? 0 : Math.round(scene.scroller.clientHeight * (scene.kind === 'arrival' ? 1.8 : .72));
    scene.root.style.setProperty('--museum-travel',`${scene.travel}px`);
    if (!scene.initialized) scene.p = scene.static ? (scene.kind === 'arrival' ? 1 : 0) : 0;
    else if (scene.static !== wasStatic) {
      if (scene.static) { scene.resumeP = oldProgress; scene.p = scene.kind === 'arrival' ? 1 : 0; }
      else scene.p = scene.resumeP;
    } else scene.p = oldProgress;
    if (!scene.static) scene.scroller.scrollTo({top:scene.p * scene.travel,behavior:'instant'});
    else if (!scene.initialized || !wasStatic) scene.scroller.scrollTo({top:0,behavior:'instant'});
    scene.initialized = true;
    paint(scene);
  }
  function queue(scene) {
    if (!scene.frame) scene.frame = requestAnimationFrame(() => paint(scene));
  }
  scenes.forEach(scene => {
    scene.scroller.addEventListener('scroll',() => queue(scene),{passive:true});
    measure(scene);
  });

  function chooseArrival(progress,immediate = false) {
    const p = clamp(progress);
    if (arrival.static) { arrival.p = p; arrival.resumeP = p; paint(arrival); }
    else arrival.scroller.scrollTo({top:p * arrival.travel,behavior:immediate ? 'instant' : 'smooth'});
  }
  document.addEventListener('keydown',event => {
    if (!arrival.root.classList.contains('is-active') || document.querySelector('dialog[open]') || !event.target.closest('.arrival-scene') || event.target.closest('input,button,a') || event.altKey || event.ctrlKey || event.metaKey) return;
    if (['Home','End'].includes(event.key)) {
      event.preventDefault(); event.stopImmediatePropagation(); chooseArrival(event.key === 'End' ? 1 : 0);
    }
  },true);

  // A local, optional pointer response. It never captures the pointer or runs off-screen.
  const finePointer = matchMedia('(hover: hover) and (pointer: fine)');
  let pointerFrame;
  let pointerTarget;
  let lookX = 0;
  let lookY = 0;
  main.addEventListener('pointermove',event => {
    if (paused || !finePointer.matches || document.hidden) return;
    const stage = event.target.closest('.museum-scene');
    if (!stage || !stage.closest('.chapter.is-active')) return;
    const bounds = stage.getBoundingClientRect();
    pointerTarget = stage;
    lookX = (event.clientX - bounds.left) / bounds.width * 2 - 1;
    lookY = (event.clientY - bounds.top) / bounds.height * 2 - 1;
    if (pointerFrame) return;
    pointerFrame = requestAnimationFrame(() => {
      pointerFrame = 0;
      if (!pointerTarget || paused) return;
      pointerTarget.style.setProperty('--look-x',lookX.toFixed(4));
      pointerTarget.style.setProperty('--look-y',lookY.toFixed(4));
    });
  },{passive:true});
  main.addEventListener('pointerleave',resetPointer,{passive:true});
  function resetPointer() {
    if (pointerTarget) { pointerTarget.style.setProperty('--look-x',0); pointerTarget.style.setProperty('--look-y',0); }
    pointerTarget = null;
  }

  // The horizontal movement of each photographic room has separate near/far rates.
  let railFrame;
  function paintRooms() {
    railFrame = 0;
    const width = Math.max(1,main.clientWidth);
    document.querySelectorAll('.preparation-chapter').forEach(room => {
      const offset = (main.scrollLeft - room.offsetLeft) / width;
      if (Math.abs(offset) <= 1.3) room.style.setProperty('--room-shift',paused ? 0 : offset.toFixed(5));
    });
  }
  main.addEventListener('scroll',() => { if (!railFrame) railFrame = requestAnimationFrame(paintRooms); },{passive:true});

  const chapters = [...main.querySelectorAll('.chapter')];
  function updateRoute() {
    const current = chapters.findIndex(chapter => chapter.classList.contains('is-active'));
    const scene = scenes.find(item => item.root === chapters[current]);
    if (scene) {
      paint(scene);
    }
    resetPointer(); paintRooms();
  }
  document.addEventListener('nowruz:chapter',updateRoute);
  document.addEventListener('nowruz:reset',event => {
    const scene=scenes.find(item=>item.root.id===event.detail.id);
    if(scene){scene.p=scene.static&&scene.kind==='arrival'?1:0;scene.resumeP=0;paint(scene);}
    resetPointer();
  });
  document.addEventListener('nowruz:motion',event => {
    paused = event.detail.paused;
    resetPointer(); scenes.forEach(measure); paintRooms();
  });
  window.addEventListener('resize',() => {
    cancelAnimationFrame(sizeFrame);
    sizeFrame = requestAnimationFrame(() => { scenes.forEach(measure); paintRooms(); });
  },{passive:true});
  document.fonts.ready.then(() => { scenes.forEach(measure); paintRooms(); });
  updateRoute();

  // Wish selection, keepsake rendering and sharing live in carry-wish.js.
})();
