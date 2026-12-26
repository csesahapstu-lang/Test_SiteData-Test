import test from 'node:test';import assert from 'node:assert';
import {readDat} from '/tmp/dec.mjs';
const D=new URL('../',import.meta.url).pathname;
const b=readDat(D+'js/bundle.dat');
test('z364 rollback: Design 8 back, z358 layout gone',()=>{
 assert.ok(b.includes('__d8Design')||b.includes('d8Panel'));
 assert.ok(!b.includes('__acctZ358'));
});
