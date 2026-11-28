const {test}=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs'),path=require('node:path');
const {scores,at,progressAt,weight}=require('../assets/story-score.js');
const html=fs.readFileSync(path.join(__dirname,'../index.html'),'utf8');
function scene(kind){
 const source=html.split(`data-narrative="${kind}"`)[1].split('    <section class="chapter')[0];
 const cues=[...source.matchAll(/id="([^"]+)" data-story-cue data-from="([^"]+)" data-to="([^"]+)" data-poster="([^"]+)"/g)].map(m=>({id:m[1],start:+m[2],end:+m[3],poster:m[4]}));
 return {source,cues};
}
test('both narrative scores reverse exactly and stay inside the inspected source ranges',()=>{
 for(const kind of Object.keys(scores)){
  const forward=[];
  for(let i=0;i<=4000;i++){
   const p=i/4000,s=at(kind,p);assert.ok(s.time>=0&&s.time<=5.92);
   assert.ok(Math.abs(progressAt(kind,s.name,s.time)-p)<1e-12);forward.push(s);
  }
  for(let i=4000;i>=0;i--)assert.deepEqual(at(kind,i/4000),forward[i]);
  for(const shot of scores[kind])for(let i=1;i<shot.knots.length;i++){
   assert.ok(shot.knots[i][0]>shot.knots[i-1][0]);assert.ok(shot.knots[i][1]>shot.knots[i-1][1]);
  }
 }
 assert.equal(at('apple',.27).name,'bowl');assert.equal(at('apple',.44).name,'table');
 assert.equal(at('fire',.32).name,'jump');
 assert.equal(at('fire',.79).name,'family');
 assert.ok(at('fire',.789).time<4.96,'the leap stays within the supplied 4.96-second clip');
});
test('actual HTML captions peak, remain exclusive and cover both complete encounters',()=>{
 for(const kind of ['apple','fire']){
  const {cues}=scene(kind);assert.ok(cues.length>=(kind==='fire'?3:5));
  assert.equal(cues[0].start,0);assert.ok(cues.at(-1).end>=1);
  cues.forEach(c=>{assert.equal(weight((c.start+c.end)/2,c.start,c.end),1);assert.ok(fs.existsSync(path.join(__dirname,'..',c.poster)));});
  for(let i=0;i<=4000;i++){
   const p=i/4000,w=cues.map(c=>weight(p,c.start,c.end));
   assert.ok(w.every(v=>v>=0&&v<=1));assert.ok(w.filter(v=>v>.001).length<=1);
   assert.ok(cues.some(c=>p>=c.start&&p<c.end));
  }
 }
});
test('button-free table keeps keyboard access to matching portraits and honest senjed reading',()=>{
 const {source,cues}=scene('apple');
 assert.equal((source.match(/<button\b/g)||[]).length,0);
 const keys=[...source.matchAll(/data-symbol-key="([^"]+)"/g)].map(m=>+m[1]);
 assert.deepEqual(keys.sort((a,b)=>a-b),[1,2,3,4,5,6,7]);
 const expected=[['seeb',.49,.5,.9],['sabzeh',.54,1,1.4],['samanu',.59,1.5,1.95],['sir',.655,2.05,2.65],['somaq',.76,3.35,3.95],['serkeh',.84,4.15,4.8]];
 for(const [name,p,start,end] of expected){
  const state=at('apple',p);assert.equal(state.name,'table');assert.ok(state.time>=start&&state.time<=end);
  const cue=cues.find(c=>c.id===`hs-story-${name}`);assert.equal(weight(p,cue.start,cue.end),1);
 }
 assert.ok(source.includes('data-symbol-target="hs-detail-senjed"'));
 assert.ok(!cues.some(c=>c.id==='hs-story-senjed'));
 assert.equal(cues.find(c=>.71>=c.start&&.71<c.end).id,'table-household');
});
test('home hands directly into the apple encounter and the old table deep link survives',()=>{
 const order=[...html.matchAll(/<section class="chapter[^>]+id="([^"]+)"/g)].map(m=>m[1]);
 assert.equal(order[order.indexOf('exhibit-2')+1],'exhibit-3');
 assert.equal(order[order.indexOf('exhibit-3')+1],'chaharshanbe-suri');
 assert.ok(html.includes('id="setting-the-table"'));
 assert.ok(fs.readFileSync(path.join(__dirname,'../assets/exhibition.js'),'utf8').includes("'setting-the-table':'exhibit-3'"));
});
