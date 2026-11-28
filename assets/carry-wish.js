(() => {
  'use strict';
  const chapter = document.getElementById('exhibit-6');
  const canvas = document.getElementById('wish-card');
  if (!chapter || !canvas) return;
  const ctx = canvas.getContext('2d');
  if (!ctx) return;
  const wishes = {
    growth: { title:'Room to grow.', text:'May growth find its way into your new year.', paper:'#e9ebd9', ink:'#304b36', accent:'#7c8b54' },
    connection: { title:'Closer, together.', text:'May your new year bring you closer to the people you love.', paper:'#e2e8de', ink:'#2b4941', accent:'#718c7e' },
    courage: { title:'Begin bravely.', text:'May the new year make room for a courageous beginning.', paper:'#eee5d2', ink:'#53472e', accent:'#a48a55' }
  };
  const persianWishes = {
    growth:{title:'مجالی برای شکفتن',text:'باشد که سال نو، فرصتی برای رشد و شکوفایی‌ات باشد.'},
    connection:{title:'دل‌ها نزدیک‌تر',text:'باشد که سال نو، تو را به کسانی که دوستشان داری نزدیک‌تر کند.'},
    courage:{title:'دلیرانه آغاز کن',text:'باشد که سال نو، آغازهای تازه و شهامت قدم برداشتن را برایت به ارمغان بیاورد.'}
  };
  const words = {
    en:{kicker:'A LITTLE SPRING, PASSED ON',heading:'Carry a wish.',headingEnd:'Give it wings.',intro:'The sky gives us a moment. We give it meaning. Choose a wish for the year ahead, and send a little of Nowruz to someone you love.',question:'What will you carry into the new year?',growth:'Growth',connection:'Connection',courage:'Courage',signature:'A small signature',optional:'(optional)',placeholder:'Your name',share:'Share this wish',save:'Save card',more:'More ways to share',optionsTitle:'A wish is lovelier when it travels.',optionsText:'Save your card for an Instagram post, story, or message. Or send your wish with a link to the exhibition.',copy:'Copy wish & link',manual:'Copy your wish',continue:'Carry the story with you',return:'Explore the story behind your wish',keepsake:'YOUR NOWRUZ KEEPSAKE',caption:'A wish worth keeping.',greeting:'Nowruz mobarak — a new day, a new beginning.',shareTitle:'A wish for your Nowruz',ready:'Your wish will meet you again at the end.',preview:'Your wish is ready. Discover its story as you explore the exhibition.',exportError:'Your card preview is ready. You can still share your wish and link.',fallback:'Save your card for a social post, or copy your wish and link.',shared:'A little spring, ready to be passed on.',cancelled:'Your wish is here whenever you are ready.',shareError:'Try saving your card or copying your wish below.',saved:'Your card is ready to save. Add it to a post, story, or message.',copied:'Wish and exhibition link copied. Paste them into your message or post.',copyError:'Select and copy your wish from the box above.'},
    fa:{kicker:'اندکی بهار، هدیه به دیگری',heading:'آرزویی با خود ببر.',headingEnd:'به آن پر و بال بده.',intro:'آسمان لحظه‌ای به ما می‌بخشد و ما به آن معنا می‌دهیم. برای سال پیش رو آرزویی برگزین و اندکی از بهار نوروز را به کسی که دوستش داری هدیه کن.',question:'چه آرزویی را با خود به سال نو می‌بری؟',growth:'شکوفایی',connection:'پیوند',courage:'شهامت',signature:'امضای تو',optional:'(دلخواه)',placeholder:'نام شما',share:'این آرزو را بفرست',save:'ذخیرهٔ کارت',more:'راه‌های دیگر برای فرستادن',optionsTitle:'آرزو وقتی زیباتر است که به دیگری برسد.',optionsText:'کارتت را برای پست، استوری یا پیام ذخیره کن؛ یا آرزویت را همراه با پیوند نمایشگاه بفرست.',copy:'کپی آرزو و پیوند',manual:'آرزویت را کپی کن',continue:'داستان را با خود ببر',return:'داستان پشت آرزویت را کشف کن',keepsake:'یادگاری نوروزی تو',caption:'آرزویی برای به یاد سپردن.',greeting:'نوروز مبارک؛ روزی نو، آغازی تازه.',shareTitle:'آرزویی برای نوروز تو',ready:'آرزویت در پایان راه دوباره همراهت خواهد بود.',preview:'آرزویت آماده است. حالا داستانش را در مسیر نمایشگاه کشف کن.',exportError:'پیش‌نمایش کارت آماده است. هنوز می‌توانی آرزو و پیوند را بفرستی.',fallback:'کارتت را برای انتشار ذخیره کن، یا آرزو و پیوند را کپی کن.',shared:'اندکی بهار، آماده برای هدیه دادن.',cancelled:'آرزویت اینجاست؛ هر وقت آماده بودی، آن را بفرست.',shareError:'کارتت را ذخیره کن یا آرزویت را از بخش زیر کپی کن.',saved:'کارتت برای ذخیره آماده است؛ آن را به یک پست، استوری یا پیام اضافه کن.',copied:'آرزو و پیوند نمایشگاه کپی شد. آن را در پیام یا پست خود بچسبان.',copyError:'آرزویت را از کادر بالا انتخاب و کپی کن.'}
  };
  const inputs = [...chapter.querySelectorAll('[name="new-year-wish"]')];
  const name = document.getElementById('wish-name');
  const note = chapter.querySelector('.museum-wish-note');
  const echo = document.getElementById('museum-wish-echo');
  const share = document.getElementById('wish-share');
  const save = document.getElementById('wish-save');
  const more = document.getElementById('wish-more');
  const options = document.getElementById('wish-share-options');
  const copy = document.getElementById('wish-copy');
  const manual = document.getElementById('wish-copy-text');
  const languageButtons = [...chapter.querySelectorAll('[data-wish-language]')];
  const continueLink = chapter.querySelector('.wish-continue');
  const copyPanel = chapter.querySelector('.wish-copy');
  let language='en', fromOpening=false;
  let selected = 'growth', file = null, renderVersion = 0, sharing = false, rendering = false;
  let fontsReady = !document.fonts;
  const valid = value => Object.prototype.hasOwnProperty.call(wishes,value);
  const currentWish = () => language==='fa' ? {...wishes[selected],...persianWishes[selected]} : wishes[selected];
  const status = key => { note.textContent=words[language][key]; };
  const signature = () => name.value.replace(/[\u0000-\u001f\u007f\u202a-\u202e\u2066-\u2069]/g,'').trim();

  function wishURL() {
    const url = new URL(location.href);
    url.search = '';
    url.searchParams.set('wish',selected);
    url.searchParams.set('lang',language);
    url.hash = 'exhibit-6';
    return url.href;
  }
  function shareText() { return `${currentWish().text}\n${words[language].greeting}\n${wishURL()}`; }
  function syncURL() {
    const url=new URL(location.href);
    if(!url.searchParams.has('wish') && !url.searchParams.has('lang')) return;
    url.searchParams.set('wish',selected); url.searchParams.set('lang',language);
    try { history.replaceState(history.state,'',url); } catch (_) { /* Local-file previews still work. */ }
  }
  function localize() {
    copyPanel.lang=language; copyPanel.dir=language==='fa' ? 'rtl' : 'ltr';
    chapter.dataset.cardLanguage=language;
    chapter.querySelector('.wish-keepsake').lang=language;
    chapter.querySelector('figcaption').dir=copyPanel.dir;
    chapter.querySelectorAll('[data-wish-i18n]').forEach(element=>{
      const key=element.dataset.wishI18n;
      element.textContent=words[language][key==='continue' && fromOpening ? 'return' : key];
    });
    languageButtons.forEach(button=>button.setAttribute('aria-pressed',String(button.dataset.wishLanguage===language)));
    name.placeholder=words[language].placeholder;
    manual.dir=copyPanel.dir;
    if(echo) { echo.textContent=currentWish().text; echo.lang=language; echo.dir=copyPanel.dir; }
    continueLink.href=fromOpening ? '#exhibit-1' : '#exhibit-9';
    manual.parentElement.hidden=true;
    status(fromOpening ? 'preview' : 'ready');
  }
  function toggleOptions(open) {
    options.hidden = !open;
    share.setAttribute('aria-expanded',String(open));
    more.setAttribute('aria-expanded',String(open));
  }
  function line(x1,y1,x2,y2) { ctx.beginPath(); ctx.moveTo(x1,y1); ctx.lineTo(x2,y2); ctx.stroke(); }
  function ellipse(x,y,rx,ry,angle=0) { ctx.beginPath(); ctx.ellipse(x,y,rx,ry,angle,0,Math.PI*2); ctx.stroke(); }
  function star(x,y,size) { line(x-size,y,x+size,y); line(x,y-size,x,y+size); }
  function leaf(x,y,side) {
    ctx.beginPath(); ctx.moveTo(x,y);
    ctx.bezierCurveTo(x+side*108,y-5,x+side*116,y-93,x+side*119,y-119);
    ctx.bezierCurveTo(x+side*32,y-108,x+side*17,y-51,x,y);
    ctx.fill(); ctx.stroke();
    line(x,y,x+side*86,y-86);
  }
  function illustration(wish) {
    ctx.save(); ctx.strokeStyle=wish.accent; ctx.lineWidth=2;
    ellipse(540,396,213,213);
    ctx.globalAlpha=.35; ellipse(540,396,230,230);
    line(249,396,300,396); line(780,396,831,396); ctx.globalAlpha=1;
    star(311,205,11); star(784,583,11); star(793,224,6);
    ctx.strokeStyle=wish.ink; ctx.lineWidth=4; ctx.lineCap='round';
    if (selected === 'growth') {
      ctx.beginPath(); ctx.moveTo(540,565); ctx.bezierCurveTo(523,468,569,382,549,283); ctx.stroke();
      ctx.fillStyle='#b9c59b'; leaf(539,484,-1); leaf(545,415,1);
      ctx.fillStyle='#ced5b4'; leaf(550,349,-.65);
      ctx.lineWidth=2; ellipse(540,573,93,13); line(540,585,540,602);
    } else if (selected === 'connection') {
      ctx.fillStyle='#a5b8a2'; ctx.globalAlpha=.4;
      ctx.beginPath(); ctx.arc(475,396,120,0,Math.PI*2); ctx.fill();
      ctx.beginPath(); ctx.arc(605,396,120,0,Math.PI*2); ctx.fill(); ctx.globalAlpha=1;
      ellipse(475,396,120,120); ellipse(605,396,120,120);
      ctx.strokeStyle=wish.accent; ctx.lineWidth=2;
      line(540,256,540,536); star(540,396,17);
    } else {
      ctx.fillStyle='#d9c28f'; ctx.beginPath(); ctx.arc(540,388,96,Math.PI,Math.PI*2); ctx.fill();
      ctx.beginPath(); ctx.arc(540,388,96,Math.PI,Math.PI*2); ctx.stroke();
      line(381,388,699,388); ctx.lineWidth=2;
      for(let i=0;i<9;i++) { const a=Math.PI+i*Math.PI/8; line(540+Math.cos(a)*121,388+Math.sin(a)*121,540+Math.cos(a)*146,388+Math.sin(a)*146); }
      ctx.beginPath(); ctx.moveTo(492,552); ctx.bezierCurveTo(652,496,421,458,557,412); ctx.stroke();
      line(405,427,469,427); line(618,451,674,451);
    }
    ctx.restore();
  }
  function text(value,y,font,color) {
    ctx.font=font; ctx.fillStyle=color; ctx.fillText(value,540,y,860);
  }
  function wrap(value,maxWidth) {
    const lines=[]; let current='';
    for(const word of value.split(' ')) {
      const next=current ? `${current} ${word}` : word;
      if(current && ctx.measureText(next).width>maxWidth) { lines.push(current); current=word; }
      else current=next;
    }
    if(current) lines.push(current);
    return lines;
  }
  function buttons() { share.disabled=sharing || rendering || !fontsReady; save.disabled=!file; }
  function render() {
    const version=++renderVersion, wish=currentWish(), fa=language==='fa';
    file=null; rendering=true; buttons();
    ctx.clearRect(0,0,1080,1350); ctx.fillStyle=wish.paper; ctx.fillRect(0,0,1080,1350);
    ctx.strokeStyle=wish.accent; ctx.lineWidth=1; ctx.globalAlpha=.5;
    ctx.strokeRect(34,34,1012,1282); ctx.strokeRect(43,43,994,1264); ctx.globalAlpha=1;
    ctx.textAlign='center'; ctx.textBaseline='alphabetic';
    ctx.direction=fa ? 'rtl' : 'ltr';
    text(fa ? 'نوروز / آیین نو شدن' : 'N O W R U Z   /   A   L I V I N G   N E W   Y E A R',113,fa ? '28px "Noto Sans Arabic", sans-serif' : '20px Poppins, sans-serif',wish.ink);
    illustration(wish);
    text(fa ? 'آرزویی برای سال پیش رو' : 'A WISH FOR THE YEAR AHEAD',fa ? 680 : 690,fa ? '24px "Noto Sans Arabic", sans-serif' : '20px Poppins, sans-serif',wish.accent);
    text(wish.title,fa ? 824 : 802,fa ? '62px "Noto Nastaliq Urdu", serif' : 'italic 86px Georgia, serif',wish.ink);
    let bodySize=fa ? 34 : 32;
    const bodyFont=()=>`${bodySize}px ${fa ? '"Noto Sans Arabic"' : 'Poppins'}, sans-serif`;
    ctx.font=bodyFont();
    let lines=wrap(wish.text,760);
    while(lines.length>2 && bodySize>26) { bodySize-=2; ctx.font=bodyFont(); lines=wrap(wish.text,760); }
    lines.forEach((value,i)=>text(value,(fa ? 920 : 879)+i*(fa ? 60 : 49),bodyFont(),wish.ink));
    text('نوروز مبارک',fa ? 1090 : 1051,'46px "Noto Nastaliq Urdu", serif',wish.ink);
    const from=signature();
    if(from) {
      const rtl=/[\u0590-\u08ff]/.test(from);
      text(fa ? `با مهر، \u2068${from}\u2069` : rtl ? from : `With love, ${from}`,1165,fa ? '30px "Noto Sans Arabic", sans-serif' : '30px Poppins, "Noto Sans Arabic", sans-serif',wish.ink);
    } else text(fa ? 'روزی نو، آغازی تازه.' : 'A new day. A new beginning.',1165,fa ? '30px "Noto Sans Arabic", sans-serif' : 'italic 30px Georgia, serif',wish.ink);
    ctx.strokeStyle=wish.accent; ctx.globalAlpha=.5; line(110,1220,970,1220); ctx.globalAlpha=1;
    text(fa ? 'از کیهان تا بهار · نمایشگاه نوروز' : 'FROM COSMOS TO SPRING  ·  THE NOWRUZ EXHIBITION',1260,fa ? '24px "Noto Sans Arabic", sans-serif' : '18px Poppins, sans-serif',wish.ink);
    canvas.lang=language;
    canvas.setAttribute('aria-label',`${wish.title} ${wish.text} ${words[language].greeting}${from ? (fa ? ` از طرف ${from}.` : ` From ${from}.`) : ''}`);
    try {
      canvas.toBlob(blob=>{
        if(version!==renderVersion) return;
        if(blob) file=new File([blob],`nowruz-wish-${selected}${fa ? '-fa' : ''}.png`,{type:'image/png'});
        rendering=false;
        if(!blob) status('exportError');
        buttons();
      },'image/png');
    } catch (_) { rendering=false; buttons(); status('exportError'); }
  }
  function choose(value,persist=true) {
    if(!valid(value)) return;
    selected=value;
    inputs.forEach(input=>{input.checked=input.value===value;});
    if(persist) try { localStorage.setItem('nowruz-wish',value); } catch (_) { /* Private browsing still works. */ }
    syncURL(); localize();
    render();
  }
  inputs.forEach(input=>input.addEventListener('change',()=>{if(input.checked) choose(input.value);}));
  languageButtons.forEach(button=>button.addEventListener('click',()=>{
    language=button.dataset.wishLanguage;
    try { localStorage.setItem('nowruz-wish-language',language); } catch (_) { /* Preference storage is optional. */ }
    syncURL(); localize(); render();
  }));
  document.getElementById('opening-wish-link')?.addEventListener('click',()=>{fromOpening=true; localize();});
  continueLink.addEventListener('click',()=>{if(fromOpening) setTimeout(()=>{fromOpening=false; localize();},0);});
  name.addEventListener('input',()=>{ manual.parentElement.hidden=true; render(); });
  more.addEventListener('click',()=>toggleOptions(options.hidden));
  share.addEventListener('click',async()=>{
    if(sharing) return;
    const data={title:words[language].shareTitle,text:`${currentWish().text}\n${words[language].greeting}`,url:wishURL()};
    // The file is prepared before the click so native sharing retains user activation.
    if(file && navigator.canShare) try { if(navigator.canShare({files:[file]})) data.files=[file]; } catch (_) { /* Text sharing remains available. */ }
    if(!navigator.share) { toggleOptions(true); status('fallback'); return; }
    sharing=true; buttons();
    try { await navigator.share(data); status('shared'); }
    catch(error) {
      if(error.name==='AbortError') status('cancelled');
      else { toggleOptions(true); status('shareError'); }
    } finally { sharing=false; buttons(); }
  });
  save.addEventListener('click',()=>{
    if(!file) return;
    const url=URL.createObjectURL(file), link=document.createElement('a');
    link.href=url; link.download=file.name; document.body.append(link); link.click(); link.remove();
    setTimeout(()=>URL.revokeObjectURL(url),60000);
    status('saved');
  });
  copy.addEventListener('click',async()=>{
    const value=shareText();
    try {
      if(!navigator.clipboard?.writeText) throw new Error('Clipboard unavailable');
      await navigator.clipboard.writeText(value);
      manual.parentElement.hidden=true; status('copied');
    } catch (_) {
      manual.value=value; manual.parentElement.hidden=false; manual.focus(); manual.select();
      status('copyError');
    }
  });
  chapter.querySelector('.wish-tools').hidden=false;
  chapter.querySelector('.wish-keepsake').hidden=false;
  chapter.querySelector('.wish-language').hidden=false;
  let initial='growth';
  try { const saved=localStorage.getItem('nowruz-wish'); if(valid(saved)) initial=saved; } catch (_) { /* Storage is optional. */ }
  try { if(localStorage.getItem('nowruz-wish-language')==='fa') language='fa'; } catch (_) { /* Storage is optional. */ }
  const incomingLanguage=new URL(location.href).searchParams.get('lang');
  if(incomingLanguage==='fa' || incomingLanguage==='en') language=incomingLanguage;
  const incoming=new URL(location.href).searchParams.get('wish');
  if(valid(incoming)) initial=incoming;
  choose(initial,false);
  if(document.fonts) Promise.allSettled([
    document.fonts.ready,
    document.fonts.load('400 34px "Noto Sans Arabic"','نوروز آرزو'),
    document.fonts.load('400 72px "Noto Nastaliq Urdu"','نوروز مبارک'),
    document.fonts.load('400 32px Poppins')
  ]).then(()=>{fontsReady=true; render();});
})();
