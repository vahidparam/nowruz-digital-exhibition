const {test}=require('node:test');
const assert=require('node:assert/strict');
const {orbitPose,phasePose,nearestPhase}=require('../assets/food-orbit.js');
test('each of six dishes comes fully forward at its own scroll stop',()=>{
 for(let i=0;i<6;i++){
  const pose=orbitPose(i/5);assert.equal(pose.index,i);
  assert.ok(Math.abs(pose.dishes[i].scale-1)<1e-12);assert.ok(Math.abs(pose.dishes[i].x)<1e-12);
  assert.ok(pose.dishes.every((d,j)=>j===i||d.depth<pose.dishes[i].depth));
 }
});
test('click selection takes the nearest turn through the first/last seam',()=>{
 assert.equal(nearestPhase(0,5),-1);
 assert.equal(nearestPhase(5,0),6);
 assert.equal(nearestPhase(12,1),13);
 assert.equal(nearestPhase(-7,0),-6);
 for(let phase=-18;phase<=18;phase+=.125){
  for(let i=0;i<6;i++){
   const target=nearestPhase(phase,i);
   assert.ok(Math.abs(target-phase)<=3);
   assert.equal(phasePose(target).index,i);
  }
 }
});
test('dragging can turn repeatedly in either direction without a visual seam',()=>{
 for(let p=-6;p<=6;p+=.05){
  const a=phasePose(p),b=phasePose(p+6);
  assert.equal(a.index,b.index);
  a.dishes.forEach((d,i)=>{for(const key of ['x','y','scale','depth'])assert.ok(Math.abs(d[key]-b.dishes[i][key])<1e-12);});
 }
});
test('the turning table stays bounded, continuous and reversible',()=>{
 let previous=orbitPose(0);
 for(let i=0;i<=1000;i++){
  const pose=orbitPose(i/1000);assert.ok(pose.phase>=previous.phase);
  pose.dishes.forEach((d,j)=>{assert.ok(d.scale>=.34&&d.scale<=1);assert.ok(d.depth>=0&&d.depth<=1);assert.ok(Math.abs(d.x-previous.dishes[j].x)<.02);});previous=pose;
 }
 const forward=Array.from({length:101},(_,i)=>orbitPose(i/100));
 for(let i=100;i>=0;i--)assert.deepEqual(orbitPose(i/100),forward[i]);
 assert.equal(orbitPose(-1).index,0);assert.equal(orbitPose(2).index,5);
});
