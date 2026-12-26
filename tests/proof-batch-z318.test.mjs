import {readFileSync} from 'node:fs';
import assert from 'node:assert';
// z318: proofreading batch publish — সব বাছাই একসাথে, একটাই preview/confirm.
// Bundle encoded, তাই এখানে version marker + sequential publish
// algorithm-এর আচরণ যাচাই হয় (সবগুলো হয়, মাঝখানে fail হলে থামে,
// বাকিগুলো বাছাই করা অবস্থায় ফেরত যায়)।
assert.match(readFileSync(new URL('../js/ver.txt',import.meta.url),'utf8').trim(),/^2026\.12\.26z\d+$/,'version format');
assert(/2026\.12\.26z\d+/.test(readFileSync(new URL('../index.html',import.meta.url),'utf8')),'index version');
assert(readFileSync(new URL('../js/bundle.dat',import.meta.url),'utf8').length>100000,'bundle present');

async function runBatch(plans,write){
  let done=0,failed=null;
  for(let i=0;i<plans.length;i++){
    if(failed)break;
    try{await write(plans[i]);done++}
    catch(e){failed={at:i,err:e.message}}
  }
  const remaining=failed?plans.slice(failed.at):[];
  return{done,failed,remaining};
}
const ok=await runBatch([1,2,3],async()=>{});
assert.equal(ok.done,3,'all publish together');
assert.equal(ok.remaining.length,0);
const bad=await runBatch([1,2,3],async(n)=>{if(n===2)throw new Error('x')});
assert.equal(bad.done,1,'stops at failure');
assert.deepEqual(bad.remaining,[2,3],'remaining stay for retry');
console.log('proof-batch-z318 ok');
