import test from 'node:test';import assert from 'node:assert/strict';
import fs from 'node:fs';import vm from 'node:vm';
import {readDat} from '/tmp/dec.mjs';
const DIR=new URL('../',import.meta.url).pathname;
const bundle=readDat(DIR+'js/bundle.dat');
const seg=bundle.split('/*__TURING_MODULE_BREAK__*/').find(c=>c.includes('z333: একটাই Search'));

test('version z335 + syntax',()=>{
 assert.match(fs.readFileSync(DIR+'js/ver.txt','utf8').trim(),/^2026\.12\.26z\d+$/,'version format');
 assert(/GUIDE_LATEST=\{version:'2026\.12\.26z\d+'/.test(bundle));
 new vm.Script(bundle);
});

test('responsive design fix: row, compact mic, breakpoints',()=>{
 for(const x of ['.us333-row{display:flex;align-items:center',
  '.us333-row input{flex:1 1 auto;min-width:0',
  '.us333-mic{display:flex;align-items:center;justify-content:center;flex:0 0 clamp(44px,12vw,54px)',
  '@media(max-width:900px){.us333-hint{display:none}}',
  '.us333-label{display:none}',
  '.us333-chips{display:grid;grid-template-columns:repeat(4,minmax(0,1fr))',
  'max-width:min(680px,calc(100vw - 20px))',
  'overflow-wrap:anywhere',
  "parent.classList.add('us333-row')",
  'us333-label'])
  assert(seg.includes(x),x);
 assert(!seg.includes('min-height:44px'), 'huge mic block gone');
});

test('engines untouched: existing voice/keyword routes remain',()=>{
 assert(seg.includes('window.VoiceSearch.open(q)'));
 assert(!seg.includes('data-us-go'), 'no Written/MCQ handoff buttons');
 assert(!/fetch\(|onSnapshot|getDoc\(|setDoc\(/.test(seg));
});
test('responsive font scaling: clamp vars for every text part',()=>{
 for(const x of ['--us-input:clamp(15px,4.2vw,19px)',
  '--us-place:clamp(14px,3.9vw,18px)',
  '--us-chip:clamp(14px,3.6vw,17px)',
  '--us-head:clamp(13px,3.4vw,16px)',
  '--us-result:clamp(15px,4vw,18px)',
  '--us-meta:clamp(12px,3vw,14px)',
  '--us-note:clamp(14px,3.7vw,17px)',
  'font-size:var(--us-input)',
  '.us333-row input::placeholder{font-size:var(--us-place)}',
  'font-size:var(--us-chip)',
  'font-size:var(--us-head)',
  'font-size:var(--us-result)',
  'font-size:var(--us-meta)',
  'font-size:var(--us-note)'])
  assert(seg.includes(x),x);
 assert(!seg.includes('@media(max-width:640px){.us333-chip{padding:8px 6px;font-size:14px}}'),
  'fixed chip font override gone');
 // scale maths: min at 320, grows at 390/768, capped on desktop
 const clamp=(min,vw,max,w)=>Math.min(max,Math.max(min,vw*w/100));
 assert.equal(clamp(15,4.2,19,320),15);
 assert(clamp(15,4.2,19,390)>16 && clamp(15,4.2,19,390)<17);
 assert.equal(clamp(15,4.2,19,768),19);
 assert.equal(clamp(15,4,18,1024),18);
 assert.equal(clamp(12,3,14,320),12);
});
