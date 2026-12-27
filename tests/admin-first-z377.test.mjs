import test from 'node:test';import assert from 'node:assert';import fs from 'node:fs';import vm from 'node:vm';
import {readDat} from '/tmp/dec.mjs';
const p=JSON.parse(readDat('js/p.dat'));
test('z377 admin direct first, normal single gate, no crash',async()=>{
 let gate=0,direct=0;const meta={layout:'chapter-v1',groups:[{id:'g1',hash:'h1',chapter:'py:1'}],chapters:[{key:'py:1',title:'C',count:1}],extra:{}};
 const part={hash:'h1',itemsJson:JSON.stringify([{id:1,q:'Q'}])};
 const cloud={ready:true,uid:'u1',email:'cse.saha.pstu@gmail.com',user:{uid:'u1',email:'cse.saha.pstu@gmail.com',getIdToken:async()=>'t'},auth:{currentUser:null},fdb:{},M:{fs:{doc:(...a)=>a.join('/'),getDoc:async(x)=>{direct++;return{exists:()=>true,data:()=>x.includes('/parts/')?part:meta}},onSnapshot:()=>{}}}};
 const store={},idb={};const tx=()=>{const t={objectStore:()=>({get:k=>({result:idb[k]}),put:(v,k)=>{idb[k]=v;return{}},delete:k=>{delete idb[k];return{}}})};Object.defineProperty(t,'oncomplete',{set(f){setTimeout(f,0)}});return t};
 const ctx={console,setTimeout,clearTimeout,Promise,Date,JSON,Math,Event:class{},CustomEvent:class{},TextEncoder,TextDecoder,crypto:globalThis.crypto,AbortController,
  localStorage:{getItem:k=>store[k]||null,setItem:(k,v)=>store[k]=v,removeItem:k=>delete store[k]},
  indexedDB:{open:()=>{const r={};setTimeout(()=>{r.result={transaction:tx,createObjectStore(){}};r.onsuccess()},0);return r}},
  document:{body:{appendChild(){}},getElementById:()=>null,createElement:()=>({style:{}})},
  fetch:async()=>{gate++;return{ok:false,status:401,json:async()=>({})}}};
 ctx.window=ctx;Object.assign(ctx.window,{ITQA_DATA_SOURCE:'firebase',ITQA_CHUNK_GATE_URL:'https://omega/api/chunk',ITQA_ADMINS:['cse.saha.pstu@gmail.com'],ITQA_CLOUD:cloud,dispatchEvent:()=>{}});
 vm.createContext(ctx);vm.runInContext(p.scripts[7],ctx);
 const r=JSON.parse(await ctx.window.ITQA_DATA_LOADER('questions-py.json',{chapters:['py:1']}));
 assert.equal(r.questions[0].q,'Q');assert.equal(gate,0);assert.equal(direct,2);
 cloud.email='u@x.com';cloud.user.email='u@x.com';gate=0;direct=0;
 assert.equal(await ctx.window.ITQA_DATA_LOADER('mcqs.json',{chapters:['mcq:1']}),null);
 assert.equal(gate,1);assert.equal(direct,0);
 assert.match(p.scripts[8],/QFAIL/);
});
