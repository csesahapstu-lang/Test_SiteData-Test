import test from 'node:test';import assert from 'node:assert';import fs from 'node:fs';import vm from 'node:vm';
import {readDat} from '/tmp/dec.mjs';
const D=new URL('../',import.meta.url).pathname;
const idx=fs.readFileSync(D+'index.html','utf8');
const sjs=fs.readFileSync(D+'js/s.js','utf8');
const p=JSON.parse(readDat(D+'js/p.dat'));
const s7=p.scripts[7],s8=p.scripts[8],s9=p.scripts[9];

test('z366 payload: bundle not prefetched, dat version pinned, index shrunk',()=>{
 assert.ok(!sjs.includes('__earlyBundle = datText'),'bundle 581KB wire no longer competes with p.dat/data');
 assert.ok(sjs.includes("__ITQA_DAT_VER = '2026.12.26z365'"),'unchanged bundle cache kept across bump');
 assert.ok(s9.includes('__ITQA_DAT_VER'),'bundle loader uses pinned dat version');
 assert.ok(idx.length<24000,'index shrunk: '+idx.length);
 assert.ok(!idx.includes('family=Cinzel'),'cinzel css gone');
 assert.ok(idx.includes('rel="preload" as="fetch" href="js/p.dat'),'p.dat preload instant');
 assert.ok(sjs.includes('requestIdleCallback'),'non-critical scripts idle-deferred');
 assert.ok(s9.includes("addEventListener('itqa-data-ready'"),'bundle after data');
 assert.ok(s8.includes("dispatchEvent(new Event('itqa-data-ready'))"),'data-ready dispatched');
});

test('z366 gate/meta: no serial fallback, null meta not cached',()=>{
 assert.ok(s7.includes("withTimeout(pr,10000,'gate timeout')"));
 assert.ok(s7.includes('if(!mm)delete metaMem[name]'),'null meta retryable');
 assert.ok(s7.includes('serial দ্বিতীয় চেষ্টা নয়'),'no v2->content serial stuck');
});

test('z366 behaviour: qMeta retries after gate fail, then fills',async()=>{
 const seg=s8.slice(s8.indexOf('async function qMeta'),s8.indexOf('function qChapters'));
 let calls=0;
 const ctx={QMETA:{},syncSub(){},qFile:()=>'questions-py.json',
   window:{ITQA_DATA_META:async()=>{calls++;return calls<3?null:{chapters:[{key:'written-py:1',count:22}],groups:[{count:22}]}}},
   setTimeout,Promise,console};
 vm.createContext(ctx);
 vm.runInContext(seg+';this.__q=qMeta;',ctx);
 const m=await ctx.__q('py');
 assert.equal(calls,3,'retried twice after fail');
 assert.ok(m&&ctx.QMETA.py===m,'meta filled after retry, not stuck 0');
});

test('z366 behaviour: counts from meta, not loaded subset',()=>{
 const seg=s8.slice(s8.indexOf('function qMetaTotal'),s8.indexOf('function setPart'));
 const els={subPy:{},subCm:{},subWebsite:{},secTabs:{hidden:true},secEx:{},secCh:{}};
 const store={};
 const ctx={QMETA:{py:{groups:[{count:100},{count:50}],extraGroupMeta:[{count:30}]},cm:{groups:[{count:40}]}},
   curKind:()=>'w',WPART:'py',MPART:'py',partW:x=>x.src,partM:x=>x.src,secW:x=>x.sec,
   DB:[{src:'py',sec:'ch'}],MCQ_DB:[],WSEC:'ch',
   $:id=>els[id]||null,
   localStorage:{getItem:k=>store[k]||null,setItem:(k,v)=>{store[k]=v}},
   console};
 vm.createContext(ctx);
 vm.runInContext(seg+';syncSub();',ctx);
 assert.equal(els.subPy.textContent,'Previous Year · 180','meta total, not 1 loaded');
 assert.equal(els.subCm.textContent,'Custom Made · 40');
 assert.equal(els.secCh.textContent,'Chapter Wise · 150');
 assert.equal(els.secEx.textContent,'Exam Wise · 30');
 /* second run, meta gone: last-known counts instant, not 0 */
 ctx.QMETA={};
 vm.runInContext('syncSub();',ctx);
 assert.equal(els.subPy.textContent,'Previous Year · 180','last-known count kept');
});
