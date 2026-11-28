const {test} = require('node:test');
const assert = require('node:assert/strict');
const {roomEase} = require('../assets/gallery-motion.js');

test('room travel is bounded, monotonic, symmetric and rests at both ends', () => {
  assert.equal(roomEase(-1),0);
  assert.equal(roomEase(2),1);
  let previous = 0;
  for (let i = 0; i <= 1000; i++) {
    const t = i / 1000;
    const pose = roomEase(t);
    assert.ok(pose >= previous - 1e-12 && pose >= 0 && pose <= 1);
    assert.ok(Math.abs(pose + roomEase(1-t) - 1) < 1e-12);
    previous = pose;
  }
  assert.ok(roomEase(.001) < .000001);
  assert.ok(1-roomEase(.999) < .000001);
});
