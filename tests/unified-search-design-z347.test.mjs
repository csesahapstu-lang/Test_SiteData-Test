import test from 'node:test';import assert from 'node:assert';
import {readDat} from '/tmp/dec.mjs';
const b=readDat(new URL('../js/bundle.dat',import.meta.url).pathname);
const seg=b.slice(b.indexOf('z333: একটাই Search'),b.indexOf('z339 lazy question load'));
test('segment own chunk',()=>assert.ok(b.split('/*__TURING_MODULE_BREAK__*/')[0].includes('z333: একটাই Search')));
test('centered title + hide old label',()=>{assert.ok(seg.includes('us333-title{display:flex;align-items:center;justify-content:center;text-align:center'));assert.ok(seg.includes("el.style.display='none'"))});
test('back+close+mic+reset+chips',()=>{for(const x of ['us333-back','us333-close','us333-mic','us333-reset','us333-chips'])assert.ok(seg.includes(x),x)});
test('zero reads in segment',()=>{for(const x of ['fetch(','getDoc(','onSnapshot','setDoc('])assert.ok(!seg.includes(x),x)});
