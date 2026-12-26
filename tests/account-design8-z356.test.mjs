import test from 'node:test';import assert from 'node:assert';
import {readDat} from '/tmp/dec.mjs';
const D=new URL('../',import.meta.url).pathname;
const b=readDat(D+'js/bundle.dat');
test('z365 rollback: Design 8 removed, z354 Account back',()=>{
 assert.ok(!b.includes('__d8Design')&&!b.includes('d8Panel'));
 assert.ok(b.includes('contactAccountCard'));
});
