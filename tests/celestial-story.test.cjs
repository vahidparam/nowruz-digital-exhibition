const {test} = require('node:test');
const assert = require('node:assert/strict');
const {celestialPoint,sunAt} = require('../assets/celestial-story.js');

test('the March node is the shared equator/ecliptic point, with zero declination',()=>{
  const sun=sunAt(.5),equator=celestialPoint(0,0);
  assert.equal(sun.longitude,0);
  assert.equal(sun.declination,0);
  assert.equal(sun.x,equator.x);
  assert.equal(sun.y,equator.y);
});
test('scrolling traces a continuous northward crossing and reverses exactly',()=>{
  let previous=-Infinity;
  const poses=[];
  for(let i=0;i<=1000;i++){
    const pose=sunAt(i/1000);
    assert.ok(pose.declination>=previous);
    assert.ok(Number.isFinite(pose.x)&&Number.isFinite(pose.y));
    previous=pose.declination;poses.push(pose);
  }
  assert.ok(poses[0].declination<0&&poses[1000].declination>0);
  for(let i=1000;i>=0;i--)assert.deepEqual(sunAt(i/1000),poses[i]);
});
