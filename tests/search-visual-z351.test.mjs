import test from 'node:test';import assert from 'node:assert/strict';
import {readDat} from '/tmp/dec.mjs';
const b=readDat(new URL('../js/bundle.dat',import.meta.url).pathname);
const seg=b.split('/*__TURING_MODULE_BREAK__*/')[0];
test('z351 back button is not a result button (no white oval over title)',()=>{
 assert(seg.includes(':not(.us333-close):not(.us333-back){display:flex;'));
 assert(seg.includes('#modSearchOverlay .us333-back{position:absolute;'));
 assert(seg.includes('max-width:40px'));
});
test('z351 hint hidden at every width, input gets full row',()=>{
 assert(seg.includes('.us333-hint{display:none!important}'));
 assert(seg.includes("el.classList.add('us333-hint');el.style.display='none'"));
 assert(!seg.includes('@media(max-width:900px){.us333-hint{display:none}}')||seg.includes('.us333-hint{display:none!important}'));
});
test('z351 centered title row, equal chips, mic/reset centered',()=>{
 assert(seg.includes('.us333-title{display:flex;align-items:center;justify-content:center;'));
 assert(seg.includes('min-height:40px;margin:4px 56px 12px'));
 assert(seg.includes('grid-template-columns:repeat(4,minmax(0,1fr))'));
 assert(seg.includes('#modSearchOverlay .us333-chip{width:100%;min-width:0;'));
 assert(seg.includes('#modSearchOverlay .us333-mic{display:flex;'));
 assert(seg.includes('#modSearchOverlay .us333-reset{display:flex;'));
});
test('z351 design only: zero fetch/read/write in segment',()=>{
 assert(!/fetch\(|onSnapshot|getDoc\(|setDoc\(|setInterval/.test(seg));
});
