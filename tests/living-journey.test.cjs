const {test}=require('node:test');
const assert=require('node:assert/strict');
const {regionalPose}=require('../assets/journey-math.js');
const {renderStringStudy}=require('../assets/living-journey.js');

test('the regional camera settles over 32 north, 53 east before its zoom finishes',()=>{
  for(const entry of [-.2,.2,.94,1.3]){
    const first=regionalPose(0,entry),target=regionalPose(.3,entry),end=regionalPose(1,entry);
    assert.equal(first.turns,entry);assert.equal(first.zoom,1);assert.equal(first.alpha,1);
    assert.equal(target.latitude,32);
    const longitude=((70+target.turns*360+540)%360)-180;
    assert.ok(Math.abs(longitude-53)<1e-9);
    assert.ok(Math.abs(target.turns-entry)<=.5);
    assert.equal(end.alpha,0);assert.equal(end.zoom,5.5);
  }
});
test('the sound study is deterministic, audible, finite and has a silent tail',()=>{
  const signal=renderStringStudy(),again=renderStringStudy();
  assert.equal(signal.length,Math.ceil(22050*6.3));
  let energy=0,peak=0;
  for(let i=0;i<signal.length;i++){assert.ok(Number.isFinite(signal[i]));assert.equal(signal[i],again[i]);energy+=signal[i]**2;peak=Math.max(peak,Math.abs(signal[i]));}
  assert.ok(Math.sqrt(energy/signal.length)>.01);
  assert.ok(peak>.4&&peak<.7);
  assert.ok(signal.slice(-1000).every(sample=>sample===0));
});
