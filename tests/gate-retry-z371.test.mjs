import test from 'node:test';import assert from 'node:assert';import vm from 'node:vm';
import {readDat} from '/tmp/dec.mjs';
const p=JSON.parse(readDat(new URL('../js/p.dat',import.meta.url).pathname));
const s7=p.scripts[7];
const seg=s7.slice(s7.indexOf('var gate429'),s7.indexOf('function fsGet'));

function env(statuses){
  let calls=0;
  const ctx={setTimeout,clearTimeout,Promise,Date,JSON,String,AbortController,
    window:{ITQA_CHUNK_GATE_URL:'x'},
    withTimeout:(pr)=>pr,
    fetch:async()=>{const s=statuses[calls++];return {status:s,ok:s===200,json:async()=>({data:{a:1}})}}};
  vm.createContext(ctx);vm.runInContext(seg+';this.get=gateGet;',ctx);
  const cloud={user:{getIdToken:async()=>'t'}};
  return {get:()=>ctx.get(cloud,'content/x'),calls:()=>calls};
}
test('z371 retry after a failed gate call reaches the server',async()=>{
  const e=env([500,200]);
  await assert.rejects(e.get());
  assert.deepEqual(await e.get(),{a:1});
  assert.equal(e.calls(),2);
});
test('z371 429 still blocks further calls',async()=>{
  const e=env([429,200]);
  await assert.rejects(e.get());
  assert.equal(e.get(),null);
  assert.equal(e.calls(),1);
});
