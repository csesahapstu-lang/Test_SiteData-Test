import test from 'node:test';import assert from 'node:assert';
import {readDat} from '/tmp/dec.mjs';
const s=JSON.parse(readDat(new URL('../js/p.dat',import.meta.url).pathname)).scripts[7];
test('z375 gate never permanently breaks, slow-net timeouts, admin fallback',()=>{
  assert.ok(!s.includes('gateBroken=true'));
  assert.ok(s.includes('gateBrokenUntil=Date.now()'));
  assert.ok(s.includes('46000'));
  assert.ok(s.includes('isAdminUser(cloud)')&&s.includes('return direct()'));
  new Function(s.replace(/window\./g,'({}).')); // syntax check-ish may throw on refs at parse only
});
