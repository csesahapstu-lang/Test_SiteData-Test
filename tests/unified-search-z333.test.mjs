import test from 'node:test';import assert from 'node:assert/strict';
import fs from 'node:fs';import vm from 'node:vm';
import {readDat} from '/tmp/dec.mjs';
const DIR='/home/hatch/workspace/unified-search-z333/';
const bundle=readDat(DIR+'js/bundle.dat');
const seg=bundle.slice(bundle.indexOf('/* ===== z333: একটাই Search'));

test('version z333 + syntax',()=>{
 assert.match(fs.readFileSync(DIR+'js/ver.txt','utf8').trim(),/^2026\.12\.26z\d+$/);
 assert(bundle.includes("GUIDE_LATEST={version:'2026.12.26z333'"));
 new vm.Script(bundle);
});

test('presentation only: chips, groups, mic to existing voice panel',()=>{
 for(const x of ["['all','সব']","['module','Module']","['question','প্রশ্ন']",
  "['setting','Setting']","['inner','ভিতরের option']",
  "['question','প্রশ্নে keyword']"])
  assert(seg.includes(x),x);
 assert(seg.includes('window.VoiceSearch.open(q)'),'existing voice engine');
 assert(seg.includes("querySelector('#vsRoot .vs-mic')"),'mic tap starts existing recorder');
 assert(seg.includes("data-us-go=\"written\"")&&seg.includes("data-us-go=\"mcq\""),
  'question filter routes to existing keyword search');
 assert(seg.includes("e.stopPropagation()"),'chip/mic clicks stay out of core result handler');
 assert(!/fetch\(|onSnapshot|getDoc\(|setDoc\(/.test(seg),
  'no reads/writes added by presentation layer');
});

test('guide/faq registry',()=>{
 assert(seg.includes("id:'unified-search'"),'registry meta');
 assert(bundle.includes("ids:['unified-search-guide','additional-info-guide'"),
  'NEW glow id first');
 assert(seg.includes('voiceAiDay=5'),'voice AI limit from existing cap');
 assert(seg.includes('একটাই Search (নতুন)'),'guide bn');
 assert(seg.includes('One Search (new)'),'guide en');
});
