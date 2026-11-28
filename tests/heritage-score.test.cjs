const {test}=require('node:test');
const assert=require('node:assert/strict');
const {heritagePose,cueWeight}=require('../assets/heritage-story.js');

test('heritage travel stays bounded, advances both films and reverses exactly',()=>{
 const poses=[];let previous={rugTime:0,architectureTime:0,reveal:0};
 for(let i=0;i<=2000;i++){
  const pose=heritagePose(i/2000);
  assert.ok(pose.rugTime>=previous.rugTime&&pose.rugTime<=4.85);
  assert.ok(pose.architectureTime>=previous.architectureTime&&pose.architectureTime<=6.8);
  assert.ok(pose.reveal>=previous.reveal&&pose.reveal<=1);
  poses.push(pose);previous=pose;
 }
 for(let i=2000;i>=0;i--)assert.deepEqual(heritagePose(i/2000),poses[i]);
 assert.deepEqual(heritagePose(-1),heritagePose(0));assert.deepEqual(heritagePose(2),heritagePose(1));
});
test('the upward handoff holds both photographic endpoints while the reveal moves',()=>{
 for(const p of [.44,.45,.46,.47,.48]){
  const pose=heritagePose(p);assert.equal(pose.rugTime,4.85);assert.equal(pose.architectureTime,.08);
 }
 assert.ok(Math.abs(heritagePose(.46).reveal-.5)<1e-12);
 assert.equal(heritagePose(.44).reveal,0);assert.equal(heritagePose(.48).reveal,1);
});
test('every actual heritage caption peaks, stays bounded and never overlaps its neighbors',()=>{
 const html=require('node:fs').readFileSync(require('node:path').join(__dirname,'../index.html'),'utf8');
 const cues=[...html.matchAll(/data-heritage-cue="([^"]+)" data-start="([^"]+)" data-end="([^"]+)"/g)].map(m=>({scene:m[1],start:Number(m[2]),end:Number(m[3])}));
 assert.equal(cues.length,7);
 for(const cue of cues)assert.equal(cueWeight((cue.start+cue.end)/2,cue.start,cue.end),1);
 for(const scene of ['rug','architecture'])for(let i=0;i<740;i++){
  const weights=cues.filter(c=>c.scene===scene).map(c=>cueWeight(i/100,c.start,c.end));
  assert.ok(weights.every(w=>w>=0&&w<=1));assert.ok(weights.filter(w=>w>.001).length<=1);
 }
});
