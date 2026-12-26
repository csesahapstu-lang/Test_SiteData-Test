import test from 'node:test';import assert from 'node:assert';
import {readDat} from '/tmp/dec.mjs';
const D=new URL('../',import.meta.url).pathname;
const b=readDat(D+'js/bundle.dat');
test('design4/design8 replaced by z358 screenshot layout',()=>{
 assert.ok(!b.includes('__d4Design')&&!b.includes('__d8Design'));
 assert.ok(b.includes('__acctZ358'));
});
