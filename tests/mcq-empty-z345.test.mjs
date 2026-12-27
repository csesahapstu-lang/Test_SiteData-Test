import test from 'node:test';import assert from 'node:assert';
import {readDat} from '/tmp/dec.mjs';
const p=JSON.parse(readDat(new URL('../js/p.dat',import.meta.url).pathname));
test('mcq subset z374: default first chapter, not full file',()=>{
  const s8=p.scripts[8];
  assert.ok(s8.includes('z374: default সব-অধ্যায় full preload নয়'));
  assert.ok(s8.includes('__mcqMetaBusy'));
  assert.ok(s8.includes("MPART=partM(_mi[0])"));
});
