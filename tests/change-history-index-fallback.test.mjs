import test from 'node:test'; import assert from 'node:assert';
/* z276 mock: composite index না থাকলে failed-precondition -> fallback sort */
async function loadHist(getDocs){
  try{ return await getDocs('indexed'); }
  catch(e){ if(!e||e.code!=='failed-precondition') throw e; return getDocs('fallback'); }
}
const sortSlice=rows=>rows.sort((x,y)=>(+y.t||0)-(+x.t||0)).slice(0,100);
test('index missing -> fallback rows sorted desc',async()=>{
  const rows=await loadHist(async q=>{ if(q==='indexed'){const e=new Error('x');e.code='failed-precondition';throw e;} return [{t:5},{t:9},{t:1}]; });
  assert.deepEqual(sortSlice(rows).map(r=>r.t),[9,5,1]);
});
test('other errors still throw',async()=>{
  await assert.rejects(loadHist(async()=>{const e=new Error('x');e.code='permission-denied';throw e;}));
});
test('index present -> indexed path used',async()=>{
  const rows=await loadHist(async q=>q==='indexed'?[{t:3}]:[]);
  assert.equal(rows.length,1);
});
