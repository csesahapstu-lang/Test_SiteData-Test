import test from 'node:test';
import assert from 'node:assert/strict';
import {readDat} from '/tmp/dec.mjs';
const DIR='/home/hatch/workspace/written-empty-z344/';
const core=JSON.parse(readDat(DIR+'js/p.dat')).scripts[8];
test('z344 default chapter subset, not full preload',()=>{
  assert(core.includes("z344: default সব-অধ্যায় full preload নয়"));
  assert(!core.includes("if(chs.length&&!qNeedsFullWritten())$('ch').value=String(chs[0].ch);"));
  assert(core.includes("ensureChapter(WPART,ch)"));
});
test('z344 empty list while loading shows loading, not filter reset',()=>{
  const i=core.indexOf("JST.phase==='loading'||!window.__qReady");
  assert(i>0);
  assert(core.slice(i,i+400).includes('লোড হচ্ছে…'));
});
