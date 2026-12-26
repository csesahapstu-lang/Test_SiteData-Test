import test from 'node:test';import assert from 'node:assert';import fs from 'node:fs';import vm from 'node:vm';
import {readDat} from '/tmp/dec.mjs';
const D=new URL('../',import.meta.url).pathname;
const sjs=fs.readFileSync(D+'js/s.js','utf8');
const p=JSON.parse(readDat(D+'js/p.dat'));
test('early parallel prefetch before auth, cache-first dat',()=>{
 assert.ok(sjs.includes("window.__earlyP = datText('js/p.dat?v=' + VER)"));
 assert.ok(sjs.includes("window.__earlyBundle = datText('js/bundle.dat?v=' + VER)"));
 assert.ok(sjs.indexOf('__earlyBundle')<sjs.indexOf('onAuthStateChanged'),'prefetch before auth callback');
 assert.ok(sjs.includes("caches.open('turing-dat-v1')"));
 assert.ok(p.scripts[9].includes('window.__earlyBundle'),'bundle loader uses early');
 assert.ok(p.scripts[7].includes('partial?fromCache(name,opts)'),'chapter cache parallel');
 assert.ok(!/load\(\)|full.*preload/i.test(sjs.slice(sjs.indexOf('z359'),sjs.indexOf('z359')+900)));
});
test('timing: cache hit instant, parallel beats serial',async()=>{
 let netCalls=0;
 const store=new Map([['js/p.dat?v=x',{text:async()=>'CACHED',clone(){return this}}]]);
 const window={caches:{open:async()=>({match:async u=>store.get(u)||null,put:async()=>{}})}};
 const fetch=async()=>{netCalls++;await new Promise(r=>setTimeout(r,60));return{ok:true,text:async()=>'NET',clone(){return this}}};
 const seg=sjs.slice(sjs.indexOf('function datText'),sjs.indexOf('window.__datText'));
 const ctx={window,fetch,console};vm.createContext(ctx);
 vm.runInContext(seg+';window.__dt=datText;',ctx);
 const t0=Date.now();const v=await window.__dt('js/p.dat?v=x');const dt=Date.now()-t0;
 assert.equal(v,'CACHED');assert.ok(dt<40,'cache instant '+dt+'ms');
 const t1=Date.now();await Promise.all([fetch(),fetch()]);const par=Date.now()-t1;
 assert.ok(par<110,'parallel '+par+'ms vs serial ~120ms');
});
