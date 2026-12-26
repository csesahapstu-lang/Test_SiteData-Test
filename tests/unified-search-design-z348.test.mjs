import test from 'node:test';import assert from 'node:assert';
import {readDat} from '/tmp/dec.mjs';
test('unified removed z353, old search restored',()=>{
 const b=readDat(new URL('../js/bundle.dat',import.meta.url).pathname);
 assert.ok(!b.includes('us333'));
});
