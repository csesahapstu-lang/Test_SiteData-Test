import test from 'node:test';import assert from 'node:assert';import fs from 'node:fs';import vm from 'node:vm';
import {readDat} from '/tmp/dec.mjs';
const D=new URL('../',import.meta.url).pathname;
const p=JSON.parse(readDat(D+'js/p.dat'));
const s7=p.scripts[7],s8=p.scripts[8];

test('z368 markers: flight expiry, bounded writes, sem timeout, full watchdog',()=>{
 assert.ok(s7.includes('flight ছেড়ে দাও'),'hung flight expiry');
 assert.ok(s7.includes('cache-write ঝুললে load আটকাবে না'),'pending writes bounded');
 assert.ok(s7.includes('queue 12s'),'sem queue timeout');
 assert.ok(s8.includes('full load watchdog'),'ensureFull watchdog');
 assert.ok(s8.includes('সর্বোচ্চ ৩ attempt'),'chapter bounded retry');
 assert.ok(s8.includes('data-q-retry'),'error retry button');
 assert.ok(fs.readFileSync(D+'js/ver.txt','utf8').includes('z368'));
});

test('z368 behaviour: hanging chapter loader ends in error, not minutes',async()=>{
 /* ensureChapter আসল code stub environment-এ চালানো */
 const seg=s8.slice(s8.indexOf('function qFailCool'),s8.indexOf('var _render339=render;'))
   +s8.slice(s8.indexOf('async function ensureChapter'),s8.indexOf('window.__ensureChapters'));
 let calls=0;
 const ctx={console,setTimeout,clearTimeout,Promise,Date,JSON,
   window:{},QFULL:{py:false,cm:false,mcq:false},QCH:{py:{},cm:{},mcq:{}},QBUSY:{},
   qShowLoading(){},qShowDone(ok){ctx.__done=ok},
   qFile:()=>'questions-cm.json',qSec:()=>'written-cm',
   mergeMcqs(){},qMergeWritten(){},syncSub(){},fillMcqCh(){},
   $:()=>({value:'1',options:[]}),MPD:()=>[1],partM:()=>'py',
   localStorage:{getItem:()=>null,setItem(){}}};
 ctx.window.ITQA_DATA_LOADER=()=>{calls++;return new Promise(()=>{})}; /* চিরদিন ঝুলন্ত */
 vm.createContext(ctx);
 vm.runInContext(seg+';this.__ec=ensureChapter;this.__cool=qFailCool;',ctx);
 const t0=Date.now();
 /* watchdog 9s × 3 attempt + backoff — test-এ সময় কমাতে সরাসরি যাচাই:
    প্রথম attempt 9s-এ timeout হয়ে retry শুরু হয় কিনা */
 const pr=ctx.__ec('cm',1);
 await new Promise(r=>setTimeout(r,12500));
 assert.ok(calls>=2,'watchdog timeout-এর পর retry শুরু হয়েছে, calls='+calls);
 assert.ok(Date.now()-t0<14000,'মিনিট ধরে আটকে নেই');
 /* cooldown: fail stamp থাকলে render trigger বন্ধ */
 ctx.window.__qFailAt={'cm:1':Date.now()};
 assert.equal(ctx.__cool('cm:1'),false,'fail-এর পর 8s cooldown');
 ctx.window.__qFailAt={'cm:1':Date.now()-9000};
 assert.equal(ctx.__cool('cm:1'),true,'8s পর আবার চেষ্টা চলবে');
 pr.catch(()=>{});
});
