import test from 'node:test';import assert from 'node:assert';import vm from 'node:vm';
import {readDat} from '/tmp/dec.mjs';
const p=JSON.parse(readDat('js/p.dat'));
function harness(docs){
 const cloud={ready:true,uid:'u1',email:'cse.saha.pstu@gmail.com',user:{uid:'u1',email:'cse.saha.pstu@gmail.com',getIdToken:async()=>'t'},auth:{currentUser:null},fdb:{},M:{fs:{doc:(...a)=>a.join('/'),getDoc:async(x)=>{x=x.replace(/^[^/]+\//,'');return{exists:()=>x in docs,data:()=>docs[x]}},onSnapshot:()=>{}}}};
 const store={},idb={};const tx=()=>{const t={objectStore:()=>({get:k=>({result:idb[k]}),put:(v,k)=>{idb[k]=v;return{}},delete:k=>{delete idb[k];return{}}})};Object.defineProperty(t,'oncomplete',{set(f){setTimeout(f,0)}});return t};
 const ctx={console,setTimeout:(f,ms,...a)=>{const h=setTimeout(f,ms,...a);h.unref&&h.unref();return h},clearTimeout,Promise,Date,JSON,Math,Event:class{},CustomEvent:class{},TextEncoder,TextDecoder,crypto:globalThis.crypto,AbortController,
  localStorage:{getItem:k=>store[k]||null,setItem:(k,v)=>store[k]=v,removeItem:k=>delete store[k]},
  indexedDB:{open:()=>{const r={};setTimeout(()=>{r.result={transaction:tx,createObjectStore(){}};r.onsuccess()},0);return r}},
  document:{body:{appendChild(){}},getElementById:()=>null,createElement:()=>({style:{}})},
  fetch:async()=>({ok:false,status:401,json:async()=>({})})};
 ctx.window=ctx;Object.assign(ctx.window,{ITQA_DATA_SOURCE:'firebase',ITQA_CHUNK_GATE_URL:'https://omega/api/chunk',ITQA_ADMINS:['cse.saha.pstu@gmail.com'],ITQA_CLOUD:cloud,dispatchEvent:()=>{}});
 vm.createContext(ctx);vm.runInContext(p.scripts[7],ctx);return ctx;
}
test('z379 chapter prefix mismatch mcq:1 vs mcq-py:1 still loads',async()=>{
 const meta={layout:'chapter-v1',groups:[{id:'g1',hash:'h1',chapter:'mcq-py:1'}],chapters:[{key:'mcq-py:1',title:'C',count:1}],extra:{}};
 const ctx=harness({'contentV2/mcqs_json':meta,'contentV2/mcqs_json/parts/g1':{hash:'h1',itemsJson:JSON.stringify([{id:1,q:'Q'}])}});
 const r=JSON.parse(await ctx.window.ITQA_DATA_LOADER('mcqs.json',{chapters:['mcq:1']}));
 assert.equal((r.mcqs||r)[0].q,'Q');
});
test('z379 empty contentV2 groups falls back to content layout',async()=>{
 const v2={layout:'chapter-v1',groups:[],chapters:[{key:'written-py:1',title:'C',count:5}],extra:{}};
 const meta={groups:[{id:'g1',hash:'h1',chapter:'written-py:1'}],chapters:[{key:'written-py:1',title:'C',count:1}],extra:{}};
 const ctx=harness({'contentV2/questions-py_json':v2,'content/questions-py_json':meta,'content/questions-py_json/parts/g1':{hash:'h1',items:[{id:1,q:'Q2'}]}});
 const r=JSON.parse(await ctx.window.ITQA_DATA_LOADER('questions-py.json',{chapters:['written-py:1']}));
 assert.equal(r.questions[0].q,'Q2');
});
