(function(){
  'use strict';
  function renderStringStudy(sampleRate=22050){
    const score=[261.63,285.3,311.13,392,349.23,311.13,285.3,261.63];
    const starts=[0,.48,.94,1.48,1.96,2.46,2.98,3.62];
    const output=new Float32Array(Math.ceil(sampleRate*6.3));
    let seed=371;
    const random=()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296*2-1;};
    score.forEach((frequency,note)=>{
      for(let pair=0;pair<2;pair++){
        const delay=Math.round(sampleRate/(frequency*(pair?1.0016:.9984))),ring=new Float32Array(delay);
        for(let i=0;i<delay;i++)ring[i]=random()*.42;
        const start=Math.round(starts[note]*sampleRate),duration=Math.floor(sampleRate*2.6);
        for(let i=0;i<duration&&start+i<output.length;i++){
          const at=i%delay,next=(at+1)%delay;
          const value=ring[at];ring[at]=.9972*(value+ring[next])*.5;
          const t=i/sampleRate,pluck=value*Math.exp(-t*.92),body=Math.sin(t*2*Math.PI*frequency*2.02)*Math.exp(-t*9)*.012;
          output[start+i]+=Math.tanh((pluck+body)*1.6)*.44;
        }
      }
    });
    const peak=output.reduce((a,b)=>Math.max(a,Math.abs(b)),0);
    if(peak>0)for(let i=0;i<output.length;i++)output[i]*=.68/peak;
    return output;
  }
  if(typeof module!=='undefined'&&module.exports){module.exports={renderStringStudy};return;}
  const {clamp,smooth}=window.NowruzJourneyMath;
  const reduced=window.NowruzMotion.matches;
  const main=document.getElementById('exhibition');
  const arrival=document.getElementById('earth-descent');
  const home=document.getElementById('exhibit-2');
  const sound=document.getElementById('exhibit-4');
  const arrivalProgress=()=>Number(arrival.dataset.museumProgress||0);

  // One branch passes from the landscape into the window of the home.
  const branch=document.createElement('img');
  branch.src='assets/museum/nowruz-spring-branch.webp';branch.alt='';branch.className='shared-living-blossom';branch.setAttribute('aria-hidden','true');
  document.body.append(branch);document.body.classList.add('has-living-blossom');
  const passage=document.createElement('div');
  passage.className='shared-home-passage';passage.setAttribute('aria-hidden','true');
  passage.innerHTML='<div class="passage-hatch"></div><div class="passage-weave"></div>';
  document.body.append(passage);
  let branchFrame=0;
  function paintBranch(){
    branchFrame=0;
    const position=main.scrollLeft/Math.max(1,main.clientWidth),mix=smooth(position-2);
    const present=position>1.85&&position<3.25;
    passage.hidden=reduced||position<=2||position>=3;
    if(!passage.hidden){
      passage.style.setProperty('--passage-alpha',String(Math.sin(Math.PI*mix)*.38));
      passage.style.setProperty('--passage-x',`${-14+mix*28}vw`);
      passage.style.setProperty('--passage-turn',`${-6+mix*12}deg`);
    }
    branch.hidden=!present;if(!present)return;
    const first=arrival.querySelector('.arrival-blossom').getBoundingClientRect(),second=home.querySelector('.home-blossom').getBoundingClientRect();
    const a={x:first.left+main.scrollLeft-arrival.offsetLeft,y:first.top,w:first.width},b={x:second.left+main.scrollLeft-home.offsetLeft,y:second.top,w:second.width};
    const width=a.w*(1-mix)+b.w*mix,x=a.x*(1-mix)+b.x*mix+Math.sin(Math.PI*mix)*innerWidth*.24,y=a.y*(1-mix)+b.y*mix;
    const alpha=Math.max(smooth((arrivalProgress()-.78)/.22),mix)*(1-smooth((position-3)/.25));
    branch.style.transform=`translate3d(${x.toFixed(2)}px,${y.toFixed(2)}px,0) scale(${(width/1400).toFixed(5)}) rotate(${-5-7*mix}deg)`;branch.style.opacity=String(alpha);
    branch.dataset.homeTransfer=mix.toFixed(4);
  }
  function queueBranch(){if(!branchFrame)branchFrame=requestAnimationFrame(paintBranch);}
  main.addEventListener('scroll',queueBranch,{passive:true});
  arrival.querySelector('.frame-scroll').addEventListener('scroll',queueBranch,{passive:true});
  home.querySelector('.frame-scroll').addEventListener('scroll',queueBranch,{passive:true});
  document.addEventListener('nowruz:chapter',queueBranch);
  document.addEventListener('nowruz:layout',queueBranch);
  window.addEventListener('resize',queueBranch,{passive:true});paintBranch();

  // A continuous noise volume fills the viewport. It has no sliding image boundary.
  function makeAtmosphere(){
    const canvas=arrival.querySelector('.arrival-atmosphere');
    if(reduced){canvas.hidden=true;return;}
    const gl=canvas.getContext('webgl',{alpha:true,antialias:false,premultipliedAlpha:false});
    if(!gl){canvas.classList.add('atmosphere-fallback');return;}
    const compile=(type,source)=>{const shader=gl.createShader(type);gl.shaderSource(shader,source);gl.compileShader(shader);if(!gl.getShaderParameter(shader,gl.COMPILE_STATUS))throw Error('Atmosphere unavailable');return shader;};
    const program=gl.createProgram();
    gl.attachShader(program,compile(gl.VERTEX_SHADER,'attribute vec2 p;varying vec2 uv;void main(){uv=p*.5+.5;gl_Position=vec4(p,0.,1.);}'));
    gl.attachShader(program,compile(gl.FRAGMENT_SHADER,`precision mediump float;varying vec2 uv;uniform sampler2D field;uniform float phase;uniform float time;uniform float aspect;
      float noise(vec2 p){return texture2D(field,p).r;}
      float fbm(vec2 p){return noise(p)*.57+noise(p*2.03+vec2(.14,.71))*.28+noise(p*4.11+vec2(.63,.12))*.15;}
      void main(){float enter=smoothstep(.25,.45,phase),leave=1.-smoothstep(.72,1.,phase),envelope=enter*leave;
      if(envelope<.001){gl_FragColor=vec4(0.);return;}vec2 p=(uv-.5)*vec2(aspect,1.);p*=mix(.13,.045,smoothstep(.28,.76,phase));p+=vec2(phase*.15+time*.0009,phase*.07+time*.00025);
      vec3 col=vec3(0.);float opacity=0.;for(int i=0;i<6;i++){float z=float(i);vec2 q=p*(1.+z*.16)+vec2(z*.173,z*.317);float n=fbm(q);float density=max(0.,n-(.69-envelope*.44))*3.;float a=min(.6,density*.27*envelope);float light=clamp(.65+(fbm(q+vec2(.012,.018))-n)*3.5+uv.y*.2,0.,1.);vec3 cloud=mix(vec3(.49,.62,.71),vec3(1.,.98,.92),light);col+=(1.-opacity)*a*cloud;opacity+=(1.-opacity)*a;}
      gl_FragColor=vec4(col/max(opacity,.001),opacity);}`));
    gl.linkProgram(program);if(!gl.getProgramParameter(program,gl.LINK_STATUS))return;
    gl.useProgram(program);const buffer=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,buffer);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,1,-1,-1,1,-1,1,1,-1,1,1]),gl.STATIC_DRAW);const p=gl.getAttribLocation(program,'p');gl.enableVertexAttribArray(p);gl.vertexAttribPointer(p,2,gl.FLOAT,false,0,0);
    const values=new Uint8Array(128*128*4);let seed=781;for(let i=0;i<values.length;i+=4){seed=(Math.imul(seed,1664525)+1013904223)>>>0;values[i]=values[i+1]=values[i+2]=seed>>>24;values[i+3]=255;}
    const texture=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,texture);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,128,128,0,gl.RGBA,gl.UNSIGNED_BYTE,values);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,gl.LINEAR);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,gl.REPEAT);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,gl.REPEAT);
    const phaseUniform=gl.getUniformLocation(program,'phase'),timeUniform=gl.getUniformLocation(program,'time'),aspectUniform=gl.getUniformLocation(program,'aspect');let frame=0,last=0;
    function render(now){gl.useProgram(program);gl.uniform1f(phaseUniform,arrivalProgress());gl.uniform1f(timeUniform,now/1000);gl.drawArrays(gl.TRIANGLES,0,6);}
    function tick(now){if(!arrival.classList.contains('is-active')||document.hidden){frame=0;return;}if(now-last>45){render(now);last=now;}frame=requestAnimationFrame(tick);}
    function start(){if(!frame&&arrival.classList.contains('is-active')&&!document.hidden)frame=requestAnimationFrame(tick);}
    function resize(){const width=Math.min(640,Math.round(canvas.clientWidth*.5));canvas.width=Math.max(1,width);canvas.height=Math.max(1,Math.round(width*canvas.clientHeight/Math.max(1,canvas.clientWidth)));gl.viewport(0,0,canvas.width,canvas.height);gl.useProgram(program);gl.uniform1f(aspectUniform,canvas.width/canvas.height);render(performance.now());}
    window.addEventListener('resize',resize,{passive:true});document.addEventListener('nowruz:chapter',start);document.addEventListener('visibilitychange',start);canvas.addEventListener('webglcontextlost',event=>{event.preventDefault();cancelAnimationFrame(frame);frame=0;canvas.classList.add('atmosphere-fallback');});resize();start();
  }
  try{makeAtmosphere();}catch(_){arrival.querySelector('.arrival-atmosphere').classList.add('atmosphere-fallback');}

  // The film controller owns the fire timeline. Retain the optional string study.
  const listenButtons=[...sound.querySelectorAll('.tar-listen')],status=document.getElementById('tar-status');
  let context,source,gain,study,audioPending=false;
  function markSound(playing){sound.classList.toggle('is-playing',playing);listenButtons.forEach(button=>button.setAttribute('aria-pressed',String(playing)));sound.querySelector('.tar-listen').firstChild.textContent=playing?'Stop the string study ':'Listen to the strings ';status.textContent=playing?'Playing the string study. Select Listen again to stop.':'Sound begins only when you choose.';}
  function stopSound(){if(source){const old=source;source=null;try{gain.gain.setTargetAtTime(0,context.currentTime,.015);old.stop(context.currentTime+.08);}catch(_){}}markSound(false);}
  async function toggleSound(){
    if(audioPending)return;
    if(source){stopSound();return;}
    document.dispatchEvent(new CustomEvent('nowruz:string-study'));
    audioPending=true;
    try{
      const Audio=window.AudioContext||window.webkitAudioContext;if(!Audio)throw Error('Audio unavailable');
      context=context||new Audio();await context.resume();
      if(!sound.classList.contains('is-active')||document.hidden)return;
      study=study||renderStringStudy();const buffer=context.createBuffer(1,study.length,22050);buffer.copyToChannel(study,0);
      const node=context.createBufferSource(),amplitude=context.createGain(),compressor=context.createDynamicsCompressor();
      node.buffer=buffer;amplitude.gain.value=.7;compressor.threshold.value=-15;compressor.ratio.value=3;
      node.connect(amplitude);amplitude.connect(compressor);compressor.connect(context.destination);source=node;gain=amplitude;
      node.onended=()=>{node.disconnect();amplitude.disconnect();compressor.disconnect();if(source===node){source=null;markSound(false);}};
      node.start();markSound(true);sound.dataset.audioState=context.state;
    }catch(_){source=null;markSound(false);status.textContent='Sound could not start here. Explore a recorded performance below.';}
    finally{audioPending=false;}
  }
  listenButtons.forEach(button=>button.addEventListener('click',toggleSound));
  document.addEventListener('nowruz:playlist-open',stopSound);
  function activate(){if(!sound.classList.contains('is-active'))stopSound();queueBranch();}
  document.addEventListener('nowruz:film-cue',event=>{if(event.detail.id===sound.id&&event.detail.index!==0)stopSound();});
  document.addEventListener('nowruz:chapter',activate);document.addEventListener('visibilitychange',()=>{if(document.hidden)stopSound();else activate();});
  document.fonts.ready.then(queueBranch);activate();
})();
