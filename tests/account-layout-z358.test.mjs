import test from 'node:test';import assert from 'node:assert';
import {readDat} from '/tmp/dec.mjs';
const D=new URL('../',import.meta.url).pathname;
const b=readDat(D+'js/bundle.dat');
test('z364 rollback: z357-z362 redesigns gone, previous Account/Written back',()=>{
 for(const m of ['__zipIconsZ357','__acctZ358','wc360css','__respZ361','wc362css','wc364css'])
  assert.ok(!b.includes(m),'removed '+m);
 assert.ok(b.includes('__wc364'),'click guard kept');
});
