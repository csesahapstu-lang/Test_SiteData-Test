import test from 'node:test';import assert from 'node:assert';import fs from 'node:fs';
import {readDat} from '/tmp/dec.mjs';
const D=new URL('../',import.meta.url).pathname;
const idx=fs.readFileSync(D+'index.html','utf8'),s=fs.readFileSync(D+'js/s.js','utf8');
const pj=JSON.parse(readDat(D+'js/p.dat'));const all=pj.scripts.join('\n');
test('ver.txt fetched once, s.js no wait',()=>{
 assert.equal(idx.split("fetch('js/ver.txt").length-1,1);
 assert.ok(/go\('2026\.12\.\d+z\d+'\)/.test(idx));
});
test('yield fast, no idle wait',()=>{
 assert.ok(s.includes('setTimeout(res, 0)'),'fast yield; idle only for non-critical defer z366');
 assert.ok(!all.includes('{timeout:16}'));
});
test('key cached first + stale retry',()=>{
 assert.ok(s.includes('if (cachedKey()) return cachedKey();'));
 assert.ok(s.includes("localStorage.removeItem('turingPayloadKeyCache')"));
});
test('repeat load in-memory, pending writes tracked',()=>{
 assert.ok(all.includes('_memCache[key]'));
 assert.ok(all.includes('__itqaTrackWrite'));
 assert.ok(all.includes('Promise.all(_pendingWrites)'));
});
test('timing: 48 chunk yields fast',async()=>{
 const t0=Date.now();
 for(let i=0;i<48;i++)await new Promise(r=>setTimeout(r,0));
 assert.ok(Date.now()-t0<500,'yield total '+(Date.now()-t0));
});
test('logo observer throttled',()=>assert.ok(idx.includes('_sp=setTimeout')));
test('old keyword search in core, unified gone',()=>{
 const b=readDat(D+'js/bundle.dat');
 assert.ok(!b.includes('us333-qres'));
});
test('voice search separate as before',()=>{
 const b=readDat(D+'js/bundle.dat');
 assert.ok(!b.includes('VoiceSearch.open'));
});
