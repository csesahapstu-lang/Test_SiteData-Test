import test from 'node:test';import assert from 'node:assert';import fs from 'node:fs';import vm from 'node:vm';
import {readDat} from '/tmp/dec.mjs';
const D=new URL('../',import.meta.url).pathname;
const idx=fs.readFileSync(D+'index.html','utf8');
const sjs=fs.readFileSync(D+'js/s.js','utf8');
const p=JSON.parse(readDat(D+'js/p.dat'));
test('no artificial waits: splash, idle, bg re-download',()=>{
 assert.ok(!idx.includes('3200-(Date.now()'),'splash min wait gone');
 assert.ok(!idx.includes('},1050)'),'progress delay gone');
 assert.ok(idx.includes('modulepreload'),'firebase preload');
 assert.ok(!sjs.includes('net().catch'),'no bg re-download on cache hit');
 assert.ok(!p.scripts[9].includes('requestIdleCallback(kick'),'no idle wait before bundle');
 assert.ok(p.scripts[9].includes('ensureSecurity();loadAll();'),'security parallel, bundle immediate');
 assert.ok(p.scripts[9].includes('Promise.all(els.map'),'fillNames parallel');
 assert.ok(p.scripts[7].includes('<1800000'),'meta cache 30min');
});
test('timing: cache hit = 0 network, instant',async()=>{
 let netCalls=0;
 const store=new Map([['js/bundle.dat?v=x',{text:async()=>'CACHED',clone(){return this}}]]);
 const window={caches:{open:async()=>({match:async u=>store.get(u)||null,put:async()=>{}})}};
 const fetch=async()=>{netCalls++;await new Promise(r=>setTimeout(r,80));return{ok:true,text:async()=>'NET',clone(){return this}}};
 const seg=sjs.slice(sjs.indexOf('function datText'),sjs.indexOf('window.__datText'));
 const ctx={window,fetch,console};vm.createContext(ctx);
 vm.runInContext(seg+';window.__dt=datText;',ctx);
 const t0=Date.now();const v=await window.__dt('js/bundle.dat?v=x');const dt=Date.now()-t0;
 assert.equal(v,'CACHED');assert.equal(netCalls,0,'zero network on cache hit');assert.ok(dt<40,dt+'ms');
 await new Promise(r=>setTimeout(r,100));assert.equal(netCalls,0,'still zero after wait');
});
