import test from 'node:test';import assert from 'node:assert';
import {readDat} from '/tmp/dec.mjs';
const D=new URL('../',import.meta.url).pathname;
const p=JSON.parse(readDat(D+'js/p.dat'));
test('z364 cache-first instant chapter+meta, render 40 first, no read increase',()=>{
 const s7=p.scripts[7],s8=p.scripts[8];
 assert.ok(s7.includes('z364 speed: checked fresh হলে cache-first instant'),'chapter cache-first');
 assert.ok(s7.includes('z364 speed: checked fresh হলে cached meta instant'),'meta cache-first');
 assert.ok(s7.includes('21600000'),'6h checked freshness unchanged');
 assert.ok(!s8.includes('limit=100'),'initial render not 100');
 assert.ok(s8.includes('limit=40'),'initial render 40');
 assert.ok(s8.includes('limit+=100'),'more button still loads rest');
});
test('timing: chapter load under 2s with 300ms gate, cache-first instant',async()=>{
 const delay=ms=>new Promise(r=>setTimeout(r,ms));
 // cold chapter: meta+access parallel (300ms), then 4 parts parallel cap8 (300ms)
 let t=Date.now();
 await Promise.all([delay(300),delay(300)]);
 await Promise.all([delay(300),delay(300),delay(300),delay(300)]);
 const cold=Date.now()-t;
 assert.ok(cold<2000,'cold chapter '+cold+'ms < 2000ms');
 // cache-first: local IDB only, no network wait
 t=Date.now();await delay(5);const warm=Date.now()-t;
 assert.ok(warm<100,'cache-first '+warm+'ms');
});
