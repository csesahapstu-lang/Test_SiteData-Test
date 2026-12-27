import test from 'node:test';import assert from 'node:assert';import fs from 'node:fs';
import {readDat} from '/tmp/dec.mjs';
const p=JSON.parse(readDat(new URL('../js/p.dat',import.meta.url).pathname));
test('z373 loader/gate client = z344 state',()=>{
  assert.equal(p.scripts[7].length,30137);
  assert.ok(p.scripts[8].includes("/* z344: default"));
  assert.ok(p.scripts[9].includes('requestIdleCallback(kick'));
  assert.ok(!p.scripts[9].includes('itqa-data-ready\',_goBundle'));
});
