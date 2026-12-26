import test from 'node:test';
import assert from 'node:assert/strict';
import {readDat} from '/tmp/dec.mjs';
const DIR='/home/hatch/workspace/mcq-empty-z345/';
const core=JSON.parse(readDat(DIR+'js/p.dat')).scripts[8];
test('z345 MCQ default chapter subset, not full preload',()=>{
  assert(core.includes('z345: default সব-অধ্যায় full preload নয়'));
  assert(!core.includes("return !ch||!!kw||st!=='all'||df>=0;"));
  assert(core.includes("ensureChapter('mcq',c2)"));
  assert(core.includes("loadPF('m')"));
});
test('z345 loaded MCQ part aligns, empty-while-loading shows loading',()=>{
  assert(core.includes('MPART=partM(_mi[0])'));
  const i=core.indexOf('!QFULL.mcq&&!Object.keys(QCH.mcq).length');
  assert(i>0);
  assert(core.slice(i,i+500).includes('লোড হচ্ছে…'));
});
test('z345 Non-IT meta-sig cache, no group re-read when unchanged',()=>{
  const bundle=readDat(DIR+'js/bundle.dat');
  assert(bundle.includes('z345 Non-IT: 30min cache'));
  assert(bundle.includes('_sig===cacheSig'));
});
