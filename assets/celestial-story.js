(function () {
  'use strict';
  const radians = Math.PI / 180;
  const tilt = 23.44 * radians;
  const azimuth = 20 * radians;
  const elevation = 42 * radians;
  const clamp = value => Math.max(0,Math.min(1,value));
  const smooth = value => {const t=clamp(value);return t*t*(3-2*t);};
  function narrativeAt(progress,index) {
    const boundaries=[.18,.5,.82],p=clamp(progress);
    return (index===0?1:smooth((p-boundaries[index-1]+.045)/.09))*(index===3?1:1-smooth((p-boundaries[index]+.045)/.09));
  }
  function celestialPoint(longitude,obliquity = tilt,radius = 300) {
    const a = longitude * radians;
    const x = Math.cos(a), y = Math.cos(obliquity)*Math.sin(a), z = Math.sin(obliquity)*Math.sin(a);
    return {
      x:400+radius*(Math.cos(azimuth)*x-Math.sin(azimuth)*y),
      y:400+radius*(Math.sin(elevation)*(Math.sin(azimuth)*x+Math.cos(azimuth)*y)-Math.cos(elevation)*z),
      depth:Math.cos(elevation)*(Math.sin(azimuth)*x+Math.cos(azimuth)*y)+Math.sin(elevation)*z,
      declination:Math.asin(z)/radians
    };
  }
  function sunAt(progress) {
    const longitude = (clamp(progress)-.5)*76;
    return {...celestialPoint(longitude),longitude};
  }
  if (typeof module !== 'undefined' && module.exports) { module.exports = {celestialPoint,sunAt,narrativeAt}; return; }
  const root = document.getElementById('exhibit-1');
  if (!root) return;
  const scroller = root.querySelector('.equinox-scroller');
  const scene = root.querySelector('.equinox-scene');
  const narratives=[...root.querySelectorAll('[data-equinox-beat]')];
  const sun = document.getElementById('equinox-sun');
  const node = document.getElementById('equinox-node');
  const phase = document.getElementById('equinox-phase');
  const angle = document.getElementById('equinox-angle');
  const latitude = document.getElementById('equinox-latitude');
  const motion = window.NowruzMotion;
  let travel = 0, progress = 0, staticScene = false, drawFrame = 0;
  function ringPath(obliquity,front) {
    let path = '',pen = false;
    for(let longitude = 0;longitude <= 360;longitude+=2) {
      const point = celestialPoint(longitude,obliquity);
      const visible = !front || point.depth >= 0;
      if (visible) path += `${pen ? 'L' : 'M'}${point.x.toFixed(2)} ${point.y.toFixed(2)}`;
      pen = visible;
    }
    return path;
  }
  for (const [name,obliquity] of [['equator',0],['ecliptic',tilt]]) {
    root.querySelector(`.${name}-back`).setAttribute('d',ringPath(obliquity,false));
    root.querySelector(`.${name}-front`).setAttribute('d',ringPath(obliquity,true));
  }
  const crossing = celestialPoint(0);
  node.setAttribute('transform',`translate(${crossing.x} ${crossing.y})`);
  // Diagram labels are SVG text; the explanation and controls remain HTML.
  const frontSvg = root.querySelector('.armillary-front');
  for (const [label,p,gold] of [['Celestial equator',celestialPoint(65,0),false],['Ecliptic',celestialPoint(160),true]]) {
    const text = document.createElementNS('http://www.w3.org/2000/svg','text');
    text.setAttribute('x',String(p.x));text.setAttribute('y',String(p.y+(gold ? -15 : 24)));
    text.setAttribute('text-anchor','middle');text.setAttribute('class',`armillary-label${gold ? ' gold' : ''}`);text.textContent = label;frontSvg.append(text);
  }
  let globe;
  function paint() {
    drawFrame = 0;
    if (!staticScene) progress = clamp(scroller.scrollTop/Math.max(1,travel));
    const pose = sunAt(progress);
    const weights=narratives.map((_,i)=>motion.matches?1:narrativeAt(progress,i));
    const active=weights.indexOf(Math.max(...weights));
    narratives.forEach((article,i)=>{article.style.opacity=weights[i].toFixed(4);article.style.visibility=weights[i]<.001?'hidden':'visible';article.inert=!motion.matches&&i!==active;article.setAttribute('aria-hidden',String(!motion.matches&&i!==active));});
    root.style.setProperty('--celestial-progress',progress);
    sun.setAttribute('transform',`translate(${pose.x.toFixed(2)} ${pose.y.toFixed(2)})`);
    root.style.setProperty('--node-brightness',String(.25+.75*Math.exp(-Math.pow(pose.longitude/12,2))));
    root.dataset.equinoxProgress = progress.toFixed(4);
    angle.textContent = `λ ${pose.longitude<-.3?'−':pose.longitude>.3?'+':''}${Math.abs(pose.longitude).toFixed(1)}°`;
    latitude.textContent = Math.abs(pose.declination)<.3 ? 'Sun at the celestial equator' : `Sun ${pose.declination<0?'south':'north'} of the equator`;
    phase.textContent = Math.abs(pose.longitude)<.05 ? 'March equinox / Nowruz' : pose.longitude<0 ? 'Before the crossing' : 'After the crossing';
    paintWorld();
    if (globe) globe.render(0,true);
  }
  function measure() {
    const saved = travel > 0 ? clamp(scroller.scrollTop / travel) : progress;
    const styles = getComputedStyle(document.documentElement);
    const header = parseFloat(styles.getPropertyValue('--journey-header')) || 72;
    const footer = parseFloat(styles.getPropertyValue('--journey-footer')) || 94;
    staticScene = motion.matches;
    travel = staticScene ? 0 : Math.round(scroller.clientHeight * 2.8);
    progress = saved;
    root.classList.add('equinox-ready');root.classList.toggle('equinox-static',staticScene);
    root.style.setProperty('--equinox-travel',`${travel}px`);
    if (staticScene && saved===0) progress=.5;
    else if (!staticScene) scroller.scrollTo({top:saved*travel,behavior:'instant'});
    globe?.resize();paint();
  }
  function choose(value) {
    progress = clamp(value);
    if (staticScene) paint();
    else { scroller.scrollTo({top:progress*travel,behavior:'instant'});paint(); }
  }
  scroller.addEventListener('scroll',()=>{if(!drawFrame)drawFrame=requestAnimationFrame(paint);},{passive:true});
  scene.addEventListener('keydown',event=>{
    if (event.target.closest('input,button,a') || event.altKey || event.ctrlKey || event.metaKey) return;
    if (event.key==='Home'||event.key==='End') {event.preventDefault();event.stopPropagation();choose(event.key==='Home'?0:1);}
  });

  // The same sky world stays in viewport space while the first two rooms pass beneath it.
  const main=document.getElementById('exhibition');
  const opening=document.getElementById('opening');
  const openingEarth=opening.querySelector('.cosmos-earth');
  const arrivalRoot=document.getElementById('earth-descent');
  const arrivalEarth=arrivalRoot.querySelector('.arrival-earth');
  const regionalPose=window.NowruzJourneyMath.regionalPose;
  const world=root.querySelector('.armillary-world');
  const anchor=document.createElement('div');anchor.className='armillary-anchor';
  if(!motion.matches){world.replaceWith(anchor);document.body.append(world);world.classList.add('shared-celestial-world');world.setAttribute('aria-hidden','true');document.body.classList.add('has-shared-sky');}
  const nearBoteh=opening.querySelector('.boteh-near');
  if(!motion.matches&&nearBoteh)world.append(nearBoteh);
  let worldFrame=0;
  // The pointer changes geography, depth and near/far ornament independently.
  const pointer={x:0,y:0,targetX:0,targetY:0};
  const signature=opening.querySelector('.nowruz-signature');
  const greetingStage=opening.querySelector('.cosmos-scene');
  if(signature&&!motion.matches){document.body.append(signature);signature.classList.add('shared-nowruz-signature');}
  const finePointer=matchMedia('(hover: hover) and (pointer: fine)');
  opening.addEventListener('pointermove',event=>{
    if(motion.matches||!finePointer.matches||event.pointerType==='touch')return;
    const bounds=opening.getBoundingClientRect();
    pointer.targetX=Math.max(-1,Math.min(1,(event.clientX-bounds.left)/bounds.width*2-1));
    pointer.targetY=Math.max(-1,Math.min(1,(event.clientY-bounds.top)/bounds.height*2-1));
    globe?.start();
  },{passive:true});
  opening.addEventListener('pointerleave',()=>{pointer.targetX=pointer.targetY=0;globe?.start();});
  function settlePointer(){
    const enabled=!motion.matches&&opening.classList.contains('is-active')&&finePointer.matches;
    if(!enabled)pointer.targetX=pointer.targetY=0;
    pointer.x+=(pointer.targetX-pointer.x)*.12;
    pointer.y+=(pointer.targetY-pointer.y)*.12;
    opening.style.setProperty('--earth-px',pointer.x.toFixed(4));
    opening.style.setProperty('--earth-py',pointer.y.toFixed(4));
    world.style.setProperty('--earth-px',pointer.x.toFixed(4));
    world.style.setProperty('--earth-py',pointer.y.toFixed(4));
    signature?.style.setProperty('--earth-px',pointer.x.toFixed(4));
    signature?.style.setProperty('--earth-py',pointer.y.toFixed(4));
    return 1-smooth(main.scrollLeft/Math.max(1,main.clientWidth));
  }
  function paintWorld(){
    worldFrame=0;
    if(motion.matches)return;
    const position=main.scrollLeft/Math.max(1,main.clientWidth);
    if(signature){
      signature.hidden=position>=1;
      signature.style.setProperty('--sky-handoff',smooth(position).toFixed(4));
      for(const key of ['--hero-earth-x','--hero-earth-y','--hero-earth-size'])signature.style.setProperty(key,greetingStage.style.getPropertyValue(key));
    }
    const present=position<2.25;
    world.classList.toggle('is-present',present);
    if(!present)return;
    const blend=smooth(position);
    const first=openingEarth.getBoundingClientRect(),second=anchor.getBoundingClientRect();
    const firstX=first.left+main.scrollLeft+first.width/2,firstY=first.top+first.height/2;
    const secondX=second.left+main.scrollLeft-root.offsetLeft+second.width/2,secondY=second.top+second.height/2;
    const arrivalProgress=Number(arrivalRoot.dataset.museumProgress||0);
    const regional=regionalPose(arrivalProgress);
    const toArrival=smooth(position-1);
    const destination=arrivalEarth.getBoundingClientRect();
    const destinationX=destination.left+main.scrollLeft-arrivalRoot.offsetLeft+destination.width/2,destinationY=destination.top+destination.height/2;
    const skySize=(first.width*.94/.41)*(1-blend)+second.width*blend;
    const size=(skySize*(1-toArrival)+destination.width*.94/.41*toArrival)*(1+(regional.zoom-1)*toArrival);
    const x=(firstX*(1-blend)+secondX*blend)*(1-toArrival)+destinationX*toArrival+pointer.x*30*(1-blend);
    const y=(firstY*(1-blend)+secondY*blend)*(1-toArrival)+destinationY*toArrival+pointer.y*18*(1-blend);
    const local=position>=1.9995,host=arrivalRoot.querySelector('.arrival-art');
    if(local&&world.parentElement!==host)host.append(world);
    else if(!local&&world.parentElement!==document.body)document.body.append(world);
    world.classList.toggle('is-in-arrival',local);
    const origin=local?host.getBoundingClientRect():{left:0,top:0};
    world.style.transform=`translate3d(${(x-size/2-origin.left).toFixed(2)}px,${(y-size/2-origin.top).toFixed(2)}px,0) scale(${(size/800).toFixed(6)})`;
    world.style.setProperty('--celestial-rings',smooth((blend-.05)/.75)*(1-toArrival));
    world.style.setProperty('--near-boteh-alpha',String(.5*(1-blend)));
    const notesFade=position<=1?1-smooth((scroller.scrollTop-travel)/180)*blend:1;
    world.style.opacity=String((1-smooth((position-2)/.25))*(1+(regional.alpha-1)*toArrival)*notesFade);
    arrivalRoot.dataset.regionLatitude=regional.latitude.toFixed(3);
    if(globe){globe.render(0,true);globe.start();}
    world.dataset.handoff=blend.toFixed(4);
    opening.style.setProperty('--sky-handoff',blend.toFixed(4));
  }
  function queueWorld(){if(!worldFrame)worldFrame=requestAnimationFrame(paintWorld);}
  main.addEventListener('scroll',queueWorld,{passive:true});
  opening.querySelector('.museum-scroller').addEventListener('scroll',queueWorld,{passive:true});
  arrivalRoot.querySelector('.museum-scroller').addEventListener('scroll',queueWorld,{passive:true});
  document.addEventListener('nowruz:chapter',queueWorld);
  document.addEventListener('nowruz:reset',event=>{
    if(event.detail.id==='exhibit-1'){
      cancelAnimationFrame(drawFrame);drawFrame=0;progress=staticScene?.5:0;paint();
    }
    if(event.detail.id==='opening'){
      pointer.x=pointer.y=pointer.targetX=pointer.targetY=0;queueWorld();
    }
  });
  document.addEventListener('nowruz:layout',queueWorld);
  paintWorld();

  // A small GPU sphere: its geographic axis and lighting use the same view as the rings.
  function makeGlobe() {
    const holder = world.querySelector('.armillary-earth');
    const canvas = holder.querySelector('canvas');
    const gl = canvas.getContext('webgl',{alpha:true,antialias:true,premultipliedAlpha:false});
    if (!gl) return;
    function shader(type,source) {
      const sh = gl.createShader(type);gl.shaderSource(sh,source);gl.compileShader(sh);
      if(!gl.getShaderParameter(sh,gl.COMPILE_STATUS)) throw new Error('Globe shader unavailable');return sh;
    }
    const program = gl.createProgram();
    gl.attachShader(program,shader(gl.VERTEX_SHADER,'attribute vec2 position;varying vec2 uv;void main(){uv=position;gl_Position=vec4(position,0.,1.);}'));
    gl.attachShader(program,shader(gl.FRAGMENT_SHADER,`precision mediump float; varying vec2 uv; uniform sampler2D earth; uniform float spin; uniform float solar; uniform float viewLat; uniform float descending; uniform float greeting;
      void main(){vec2 q=uv*1.03;float r=dot(q,q);if(r>1.){gl_FragColor=vec4(0.);return;}float nz=sqrt(1.-r);
      float sl=sin(viewLat),cl=cos(viewLat);vec3 n=vec3(-.939693,.342020,0.)*q.x+vec3(-sl*.342020,-sl*.939693,cl)*q.y+vec3(cl*.342020,cl*.939693,sl)*nz;
      vec2 tex=vec2(fract(atan(n.y,n.x)/6.2831853+.5+spin),.5-asin(clamp(n.z,-1.,1.))/3.14159265);
      vec3 color=texture2D(earth,tex).rgb;vec3 light=vec3(cos(solar),.917477*sin(solar),.397789*sin(solar));
      light=normalize(mix(light,normalize(vec3(.48,.65,.8)),descending));float day=max(0.,dot(n,light));float ambient=mix(.25,.56,greeting);color*=(ambient+(1.-ambient)*pow(day,.65))*mix(1.,1.12,greeting);color+=vec3(.25,.36,.28)*pow(1.-nz,4.)*.35;
      gl_FragColor=vec4(color,1.-smoothstep(.982,1.,r));}`));
    gl.linkProgram(program);
    if(!gl.getProgramParameter(program,gl.LINK_STATUS)) return;
    gl.useProgram(program);
    const buffer=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,buffer);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,1,-1,-1,1,-1,1,1,-1,1,1]),gl.STATIC_DRAW);
    const position=gl.getAttribLocation(program,'position');gl.enableVertexAttribArray(position);gl.vertexAttribPointer(position,2,gl.FLOAT,false,0,0);
    const spinUniform=gl.getUniformLocation(program,'spin'),solarUniform=gl.getUniformLocation(program,'solar'),latUniform=gl.getUniformLocation(program,'viewLat'),descentUniform=gl.getUniformLocation(program,'descending'),greetingUniform=gl.getUniformLocation(program,'greeting');
    let ready=false,frame=0,last=0,lastPaint=0,rotation=.2,entrySpin=null;
    const texture=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,texture);
    gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,gl.LINEAR);
    function render(now,still=false) {
      if(!ready)return;
      const position=main.scrollLeft/Math.max(1,main.clientWidth);
      if(position<=1.01){entrySpin=null;if(!still){if(last)rotation+=Math.min(now-last,100)/90000;last=now;}}
      else{last=now;if(entrySpin===null)entrySpin=rotation;}
      const regional=regionalPose(Number(arrivalRoot.dataset.museumProgress||0),entrySpin===null?rotation:entrySpin),blend=smooth(position-1);
      const pointerMix=settlePointer();
      const spin=rotation*(1-blend)+regional.turns*blend+pointer.x*.055*pointerMix;
      gl.useProgram(program);gl.uniform1f(spinUniform,spin);gl.uniform1f(solarUniform,sunAt(progress).longitude*radians);gl.uniform1f(latUniform,(42+(regional.latitude-42)*blend+pointer.y*9*pointerMix)*radians);gl.uniform1f(descentUniform,regional.focus*blend);gl.uniform1f(greetingUniform,1-smooth(position));gl.drawArrays(gl.TRIANGLES,0,6);
      world.dataset.geoTurns=spin.toFixed(6);world.dataset.greetingLight=(1-smooth(position)).toFixed(4);
      arrivalRoot.dataset.regionLongitude=String(((70+spin*360+540)%360)-180);
      root.dataset.globeRotation=rotation.toFixed(5);
    }
    function resize(){const size=innerWidth>900?640:448;canvas.width=canvas.height=size;gl.viewport(0,0,size,size);render(0,true);}
    function visible(){return root.classList.contains('is-active')||opening.classList.contains('is-active')||(arrivalRoot.classList.contains('is-active')&&regionalPose(Number(arrivalRoot.dataset.museumProgress||0)).alpha>.001);}
    function tick(now){if(!visible()||document.hidden||motion.matches){frame=0;last=0;return;}if(now-lastPaint>=32){render(now);if(opening.classList.contains('is-active'))queueWorld();lastPaint=now;}frame=requestAnimationFrame(tick);}
    function start(){if(!frame&&ready&&!motion.matches&&visible()&&!document.hidden)frame=requestAnimationFrame(tick);else render(0,true);}
    const image=new Image();
    image.onload=()=>{gl.bindTexture(gl.TEXTURE_2D,texture);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGB,gl.RGB,gl.UNSIGNED_BYTE,image);ready=true;holder.classList.add('has-globe');resize();start();};
    image.src=canvas.dataset.src;
    canvas.addEventListener('webglcontextlost',event=>{event.preventDefault();cancelAnimationFrame(frame);frame=0;holder.classList.remove('has-globe');});
    document.addEventListener('nowruz:chapter',start);document.addEventListener('visibilitychange',start);motion.addEventListener('change',start);
    return {render,resize,start};
  }
  try { globe=makeGlobe(); } catch (_) { /* The photographic globe remains a complete fallback. */ }
  window.addEventListener('resize',measure,{passive:true});motion.addEventListener('change',measure);document.fonts.ready.then(measure);measure();
})();
