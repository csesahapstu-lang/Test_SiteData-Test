import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
const DIR=new URL('../',import.meta.url).pathname;
import {readDat} from '/tmp/dec.mjs';
const bundle=readDat(DIR+'js/bundle.dat');
const seg=bundle.split('/*__TURING_MODULE_BREAK__*/').find(c=>c.includes('z333: একটাই Search'));
test('z338 redesign: centered title, reset, close, equal chips',()=>{
 for(const x of ['us333-title','মডিউল / সেটিংস খুঁজুন','us333-reset','↺','us333-close','✕',
  'grid-template-columns:repeat(4,minmax(0,1fr))','text-align:center'])assert(seg.includes(x),x);
});
test('z338 প্রশ্ন: no handoff buttons, keyword results grouped direct',()=>{
 assert(!seg.includes('data-us-go'));
 assert(!seg.includes('openKeyword'));
 assert(seg.includes('প্রশ্নে keyword'));
 assert(seg.includes('এই keyword-এ প্রশ্নের মিল পাওয়া যায়নি'));
});
test('z338 quota hard rule: zero fetch/read/write/poll added',()=>{
 assert(!/fetch\(|onSnapshot|getDoc\(|setDoc\(|setInterval/.test(seg));
 assert(seg.includes("data-us-sig')===sig)return"));
});
test('z338 label by text, not first child',()=>{
 assert(seg.includes('মডিউল')&&seg.includes('us333-label'));
});
