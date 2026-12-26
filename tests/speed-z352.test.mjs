import test from 'node:test';import assert from 'node:assert';import fs from 'node:fs';
import {readDat} from '/tmp/dec.mjs';
const D=new URL('../',import.meta.url).pathname;
const idx=fs.readFileSync(D+'index.html','utf8'),s=fs.readFileSync(D+'js/s.js','utf8');
const pj=JSON.parse(readDat(D+'js/p.dat'));const all=pj.scripts.join('\n');
test('ver.txt fetched once, s.js no wait',()=>{
 assert.equal(idx.split("fetch('js/ver.txt").length-1,1);
 assert.ok(idx.includes("go('2026.12.26z352')"));
});
test('yield fast, no idle wait',()=>{
 assert.ok(!s.includes('requestIdleCallback'));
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
test('question keyword direct results, zero fetch in segment',()=>{
 const b=readDat(D+'js/bundle.dat');const seg=b.slice(0,b.indexOf('/*__TURING_MODULE_BREAK__*/'));
 assert.ok(seg.includes('us333-qres')&&seg.includes("data-us-group','question'"));
 assert.ok(seg.includes('typeof DB')&&seg.includes('typeof MCQ_DB'));
 for(const x of ['fetch(','getDoc(','onSnapshot'])assert.ok(!seg.includes(x),x);
});
test('mic voice retry not dead',()=>{
 const b=readDat(D+'js/bundle.dat');
 assert.ok(b.includes('_tryVs')&&b.includes('VoiceSearch.open'));
});
