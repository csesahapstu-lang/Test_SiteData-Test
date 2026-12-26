import test from 'node:test';import assert from 'node:assert';
import {readDat} from '/tmp/dec.mjs';
const D=new URL('../',import.meta.url).pathname;
const b=readDat(D+'js/bundle.dat');
test('z364 rollback: Design 8 Account/Sync back, z358 layout gone',()=>{
 assert.ok(b.includes('__d8')&&b.includes('d8Panel'),'design8 present');
 assert.ok(!b.includes('__acctZ358'),'z358 gone');
});
