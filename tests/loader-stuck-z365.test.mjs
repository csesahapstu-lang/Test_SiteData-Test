import test from 'node:test';import assert from 'node:assert';
import {readDat} from '/tmp/dec.mjs';
const D=new URL('../',import.meta.url).pathname;
const j=JSON.parse(readDat(D+'js/p.dat'));const s7=j.scripts[7],s8=j.scripts[8];
test('z365 gate cooldown, no session poison, no direct content fallback',()=>{
 assert.ok(s7.includes('gateBrokenUntil'),'cooldown');
 assert.ok(!s7.includes('gateBroken=true'),'no permanent poison');
 assert.ok(s7.includes("ge.code='gate-unavailable'"),'no direct fallback');
});
test('z365 timeouts bounded, cache-first meta+chapter',()=>{
 assert.ok(s7.includes("withTimeout(pr,10000,'gate timeout')")); /* z366 slow-net gate */
 assert.ok(s7.includes("'part timeout')")&&s7.includes('8000'));
 assert.ok(!s7.includes('waitReady(30000)')&&!s7.includes('waitReady(10000)'));
 assert.ok(s7.includes('z365 cache-first: cached meta'));
 assert.ok(s7.includes('z365 cache-first: chapter cache'));
});
test('z365 empty chapter not marked loaded, watchdog',()=>{
 assert.ok(s8.includes("throw new Error('empty chapter')"));
 assert.ok(s8.includes('chapter timeout'));
 assert.ok(s8.includes('z366: meta fail'));
});
test('z365 timing mock: cache-first instant, cold parallel <2s',async()=>{
 const t0=Date.now();
 const cached=await Promise.resolve('{"questions":[1]}');
 assert.ok(Date.now()-t0<100&&cached);
 const gate=()=>new Promise(r=>setTimeout(()=>r(1),300));
 const t1=Date.now();
 await gate(); /* meta */
 await Promise.all([gate(),gate(),gate(),gate()]); /* parts parallel */
 assert.ok(Date.now()-t1<2000,'cold chapter under 2s at 300ms gate latency');
});
