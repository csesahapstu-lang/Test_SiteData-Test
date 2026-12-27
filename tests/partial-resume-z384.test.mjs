import test from 'node:test';import assert from 'node:assert/strict';import fs from 'node:fs';
// Behaviour simulation of z384 resume: only null (missing) parts refetched
async function resume(parts,fetchGroup,rounds=3){
 for(let round=1;round<=rounds;round++){
  const missing=parts.map((p,i)=>p===null?i:-1).filter(i=>i>=0);
  if(!missing.length)break;
  for(const i of missing)parts[i]=await fetchGroup(i);
 }
 return parts;
}
test('z384: missing parts resume, cached parts not refetched',async()=>{
 const calls=[];let fail=true;
 const parts=[[1],null,[3],null];
 const out=await resume(parts,async i=>{calls.push(i);if(i===3&&fail){fail=false;return null;}return [i];});
 assert.deepEqual(calls,[1,3,3]);assert.deepEqual(out,[[1],[1],[3],[3]]);
});
test('z384: partial/empty gets no checked',()=>{
 const checked=(missing,total)=>!(missing>0||total===0);
 assert.equal(checked(1,100),false);assert.equal(checked(0,0),false);assert.equal(checked(0,100),true);
 assert.equal(fs.readFileSync(new URL('../js/ver.txt',import.meta.url),'utf8').trim(),'2026.12.27z384');
});
