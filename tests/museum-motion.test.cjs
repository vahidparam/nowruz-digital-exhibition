const test = require('node:test');
const assert = require('node:assert/strict');
const {arrivalPose} = require('../assets/museum.js');

test('the encounter opens with a complete Earth and resolves into spring', () => {
  const start = arrivalPose(0), end = arrivalPose(1);
  assert.equal(start.earthAlpha,1);
  assert.equal(start.landscapeAlpha,0);
  assert.equal(start.branchAlpha,0);
  assert.equal(end.earthAlpha,0);
  assert.ok(end.landscapeAlpha === 1);
  assert.equal(end.branchAlpha,1);
  assert.equal(end.landscapeScale,1);
  assert.equal(end.branchY,0);
  assert.equal(start.cloudAlpha,0);
  assert.equal(end.cloudAlpha,0);
  assert.ok(arrivalPose(.5).cloudAlpha>.99);
});

test('landscape visibility increases continuously and the branch enters after the approach', () => {
  let previous = arrivalPose(0);
  for (let sample = 1; sample <= 10000; sample++) {
    const p = sample / 10000;
    const pose = arrivalPose(p);
    assert.ok(pose.landscapeAlpha >= previous.landscapeAlpha);
    assert.ok(pose.earthAlpha <= previous.earthAlpha);
    assert.ok(pose.branchAlpha >= previous.branchAlpha);
    assert.ok(pose.earthAlpha >= 0 && pose.earthAlpha <= 1);
    assert.ok(pose.branchAlpha >= 0 && pose.branchAlpha <= 1);
    if (p <= .78) assert.equal(pose.branchAlpha,0);
    if (pose.earthAlpha < .05 && pose.landscapeAlpha < .5) assert.ok(pose.cloudAlpha > .9);
    previous = pose;
  }
});

test('backward and forward traversal produce exactly the same composition at each point', () => {
  const samples = Array.from({length:1001},(_,sample) => arrivalPose(sample / 1000));
  for (let sample = 1000; sample >= 0; sample--) assert.deepEqual(arrivalPose(sample / 1000),samples[sample]);
});
