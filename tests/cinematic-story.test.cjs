const {test}=require('node:test');
const assert=require('node:assert/strict');
const {motionMode}=require('../assets/motion-preferences.js');
const {narrativeAt}=require('../assets/celestial-story.js');

test('full motion is the default and the gentler version is an explicit URL choice',()=>{
  for(const query of ['', '?motion=full','?view=story','?motion=unknown'])assert.equal(motionMode(query),'full');
  assert.equal(motionMode('?motion=reduced'),'reduced');
});
test('the four narrative voices remain complete through every crossfade',()=>{
  for(let i=0;i<=1000;i++){
    const weights=Array.from({length:4},(_,j)=>narrativeAt(i/1000,j));
    assert.ok(weights.every(w=>w>=0&&w<=1));
    assert.ok(Math.abs(weights.reduce((a,b)=>a+b,0)-1)<1e-9);
    assert.ok(weights.filter(w=>w>0).length<=2);
  }
  assert.equal(narrativeAt(0,0),1);assert.equal(narrativeAt(1,3),1);
});
