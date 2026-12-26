import test from 'node:test';import assert from 'node:assert';
import {readDat} from '/tmp/dec.mjs';
const b=readDat(new URL('../js/bundle.dat',import.meta.url).pathname);
const p=readDat(new URL('../js/p.dat',import.meta.url).pathname);
test('search design chunk first',()=>{
 const chunks=b.split('/*__TURING_MODULE_BREAK__*/');
 assert.ok(chunks[0].includes('z333: একটাই Search'));
 assert.strictEqual(chunks.filter(c=>c.includes('z333: একটাই Search')).length,1);
});
test('design elements present',()=>{
 for(const x of ['us333-title{display:flex;align-items:center;justify-content:center;text-align:center','us333-back','us333-close','us333-mic','us333-reset','us333-chips',"el.style.display='none'"])
  assert.ok(b.includes(x),x);
});
test('watch throttled',()=>assert.ok(b.includes('watchPending')));
test('chunk budget 32ms fast yield',()=>{
 assert.ok(p.includes('if(now-t0>=32)break;'));
 assert.ok(!p.includes('{timeout:16}'));
});
test('zero reads in segment',()=>{
 const seg=b.slice(0,b.indexOf('/*__TURING_MODULE_BREAK__*/'));
 for(const x of ['fetch(','getDoc(','onSnapshot','setDoc('])assert.ok(!seg.includes(x),x);
});
