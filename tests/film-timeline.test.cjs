const {test}=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const {timeAt,progressAt,cueWeight,activeCue}=require('../assets/film-timeline.js');
const html=fs.readFileSync(require('node:path').join(__dirname,'../index.html'),'utf8');
function film(kind){
  const source=html.split(`data-film-chapter="${kind}"`)[1].split('    <section class="chapter')[0];
  const stops=source.match(/data-stops="([^"]+)"/)[1].split(',').map(pair=>{const [progress,time]=pair.split(':').map(Number);return {progress,time};});
  const cues=[...source.matchAll(/data-film-cue="([^"]+)" data-start="([^"]+)" data-end="([^"]+)" data-focus="([^"]+)"/g)].map(m=>({name:m[1],start:Number(m[2]),end:Number(m[3]),focus:Number(m[4])}));
  return {source,stops,cues};
}

test('the instrument timeline seeks continuously and inverts exactly',()=>{
  for(const kind of ['instruments']){
    const {stops}=film(kind);let previous=-Infinity;
    assert.equal(timeAt(0,stops),kind==='table'?.25:0);assert.equal(timeAt(1,stops),9.95);
    const forward=[];
    for(let i=0;i<=2000;i++){
      const p=i/2000,t=timeAt(p,stops);assert.ok(t>=previous);previous=t;
      assert.ok(Math.abs(progressAt(t,stops)-p)<1e-12);forward.push(t);
    }
    for(let i=2000;i>=0;i--)assert.equal(timeAt(i/2000,stops),forward[i]);
    assert.equal(timeAt(-1,stops),stops[0].time);assert.equal(timeAt(2,stops),9.95);
  }
});

test('all five inspected instrument focus moments select their matching caption',()=>{
  const expected={instruments:['tar','setar','kamancheh','tombak','santur']};
  for(const kind of Object.keys(expected)){
    const {cues}=film(kind);assert.deepEqual(cues.map(c=>c.name),expected[kind]);
    cues.forEach((cue,index)=>{
      assert.equal(activeCue(cue.focus,cues),index);assert.equal(cueWeight(cue.focus,cue),1);
      cues.forEach((other,j)=>{if(j!==index)assert.equal(cueWeight(cue.focus,other),0);});
    });
  }
});

test('instrument shadow wipes carry no misleading item caption',()=>{
  const instruments=film('instruments');
  for(const time of [2.05,4.2,6.22,8.22])assert.equal(activeCue(time,instruments.cues),-1);
  for(const {cues} of [instruments])for(let i=0;i<10000;i++){
    const time=i/1000,weights=cues.map(c=>cueWeight(time,c));
    assert.ok(weights.every(w=>w>=0&&w<=1));
    assert.ok(weights.filter(w=>w>.001).length<=1);
  }
});

test('the photographic narrative replaces the archived Spline delivery',()=>{
  assert.ok(html.includes('data-narrative="apple"'));
  assert.ok(html.includes('data-narrative="fire"'));
  assert.ok(!html.includes('assets/spline/haftseen-embed.js'));
  assert.ok(!html.includes('Table1.mp4'));
});
