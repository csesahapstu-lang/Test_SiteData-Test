import test from 'node:test';import assert from 'node:assert/strict';
import fs from 'node:fs';import vm from 'node:vm';
import {readDat} from '/tmp/dec.mjs';
const DIR='/home/hatch/workspace/unified-search-z334/';
const bundle=readDat(DIR+'js/bundle.dat');
const seg=bundle.slice(bundle.indexOf('/* ===== z333: একটাই Search'));

test('version z334 + syntax',()=>{
 assert.match(fs.readFileSync(DIR+'js/ver.txt','utf8').trim(),/^2026\.12\.26z\d+$/);
 assert(bundle.includes("GUIDE_LATEST={version:'2026.12.26z334'"));
 new vm.Script(bundle);
});

test('responsive design fix: row, compact mic, breakpoints',()=>{
 for(const x of ['.us333-row{display:flex;align-items:center',
  '.us333-row input{flex:1 1 auto;min-width:0',
  '.us333-mic{flex:0 0 48px;width:48px;height:48px',
  '@media(max-width:900px){.us333-hint{display:none}}',
  '.us333-label{display:none}',
  '@media(max-width:360px)',
  'max-width:min(680px,calc(100vw - 20px))',
  'overflow-wrap:anywhere',
  "parent.classList.add('us333-row')",
  "el.classList.add(seen?'us333-hint':'us333-label')"])
  assert(seg.includes(x),x);
 assert(!seg.includes('min-height:44px'), 'huge mic block gone');
});

test('engines untouched: existing voice/keyword routes remain',()=>{
 assert(seg.includes('window.VoiceSearch.open(q)'));
 assert(seg.includes('data-us-go="written"'));
 assert(!/fetch\(|onSnapshot|getDoc\(|setDoc\(/.test(seg));
});
