const {test}=require('node:test');
const assert=require('node:assert/strict');
const {target,remaining}=require('../assets/nowruz-clock.js');

test('Nowruz countdown rolls units correctly just before the equinox',()=>{
 assert.deepEqual(remaining(target-86401000),{days:1,hours:0,minutes:0,seconds:1,complete:false});
 assert.deepEqual(remaining(target-1000),{days:0,hours:0,minutes:0,seconds:1,complete:false});
});
test('the equinox completes once the target is reached, with no negative units',()=>{
 const complete={days:0,hours:0,minutes:0,seconds:0,complete:true};
 assert.deepEqual(remaining(target),complete);
 assert.deepEqual(remaining(target+86400000),complete);
});
test('Tehran and UTC representations of the published instant agree',()=>{
 const tehran=Date.parse('2027-03-20T23:55:00+03:30');
 assert.equal(target,tehran);
 assert.equal(remaining(Date.parse('2027-03-20T20:24:59Z')).seconds,1);
});
