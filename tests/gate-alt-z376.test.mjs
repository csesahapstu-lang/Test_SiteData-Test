import test from 'node:test';import assert from 'node:assert';import fs from 'node:fs';
import {readDat} from '/tmp/dec.mjs';
const s=JSON.parse(readDat(new URL('../js/p.dat',import.meta.url).pathname)).scripts[7];
const block=s.slice(s.indexOf('  var gateBrokenUntil=0'),s.indexOf('  function fsGet'));
async function run(fetchImpl){
 const calls=[];let diagEl=null;
 const window={ITQA_CHUNK_GATE_URL:'https://omega/api/chunk'};
 const document={body:{appendChild(el){diagEl=el}},getElementById:()=>diagEl,createElement:()=>({style:{}})};
 const fetch=async(url,opt)=>{calls.push(url);return fetchImpl(url,opt)};
 const withTimeout=(p)=>p;const isAdminUser=()=>true;
 const gateGet=new Function('window','document','fetch','withTimeout','isAdminUser',block+';return gateGet;')(window,document,fetch,withTimeout,isAdminUser);
 const cloud={user:{getIdToken:async()=>'tok'}};
 const data=await gateGet(cloud,'contentV2/mcqs_json');
 return {calls,data,diag:window.ITQA_GATE_DIAG,el:diagEl};
}
const ok=()=>({ok:true,status:200,json:async()=>({data:{x:1}})});
test('z376 omega failure falls back to test-ten and admin diagnostic shows it',async()=>{
 const r=await run(url=>url.includes('omega')?Promise.reject(new Error('network')):ok());
 assert.equal(r.calls.length,2);assert.match(r.calls[1],/test-ten/);assert.deepEqual(r.data,{x:1});
 assert.match(r.diag,/test-ten HTTP 200/);assert.match(r.el.textContent,/Gate: test-ten/);
});
test('z376 429 does not use alternate endpoint',async()=>{
 await assert.rejects(run(()=>({ok:false,status:429,json:async()=>({})})),/429/);
});
test('z376 payload-key fetch has omega then test-ten fallback',()=>{
 const js=fs.readFileSync(new URL('../js/s.js',import.meta.url),'utf8');
 assert.ok(js.indexOf('test-omega')<js.indexOf('test-ten'));
 assert.match(js,/ITQA_GATE_DIAG/);
});
test('z376 gate cooldown: normal user never direct-reads content (deny spike), admin does',async()=>{
 const block2=s.slice(s.indexOf('  var gateBrokenUntil=0'),s.indexOf('  /* z339: global concurrency'));
 let directCalls=0;
 const mk=(email)=>{const window={ITQA_CHUNK_GATE_URL:'https://omega/api/chunk',ITQA_ADMINS:['admin@example.com']};
  const document={body:{appendChild(){}},getElementById:()=>null,createElement:()=>({style:{}})};
  const fetch=async()=>{throw new Error('network')};
  const isAdminUser=(cloud)=>String(cloud.auth.currentUser.email).toLowerCase()==='admin@example.com';
  const fsGet=new Function('window','document','fetch','withTimeout','isAdminUser',block2+';return fsGet;')(window,document,fetch,(p)=>p,isAdminUser);
  const cloud={auth:{currentUser:{email,getIdToken:async()=>'tok'}},fdb:{},M:{fs:{doc:(...a)=>a,getDoc:async()=>{directCalls++;return{exists:()=>true,data:()=>({x:2})}}}}};
  return {fsGet,cloud,window};};
 const n=mk('user@example.com');
 await assert.rejects(n.fsGet(n.cloud,'contentV2/mcqs_json')); // both gates fail
 await assert.rejects(n.fsGet(n.cloud,'contentV2/mcqs_json'),/gate-unavailable/); // cooldown: no direct
 assert.equal(directCalls,0);
 const a=mk('admin@example.com');
 assert.deepEqual(await a.fsGet(a.cloud,'contentV2/mcqs_json'),{x:2}); // admin direct after gate fail
 assert.equal(directCalls,1);
});
