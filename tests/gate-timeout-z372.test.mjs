import test from 'node:test';import assert from 'node:assert';
test('z372 hanging cert fetch times out, gate does not hang',async()=>{
 const realFetch=globalThis.fetch;
 globalThis.fetch=(url,opt)=>new Promise((_,rej)=>{opt.signal.addEventListener('abort',()=>rej(new Error('abort')));});
 try{
  const {default:handler}=await import('../api/chunk.js?z372');
  const tok=Buffer.from(JSON.stringify({alg:'RS256',kid:'k'})).toString('base64url')+'.'+Buffer.from(JSON.stringify({iss:'https://securetoken.google.com/turing-83b2b',aud:'turing-83b2b',sub:'u',exp:9999999999,email_verified:true})).toString('base64url')+'.x';
  let status=0;const res={setHeader(){},status(c){status=c;return this},json(){return this},end(){return this}};
  const t0=Date.now();
  await handler({method:'POST',headers:{},body:{path:'contentV2/questions_json',idToken:tok}},res);
  assert.ok(Date.now()-t0<6000,'gate returned in '+(Date.now()-t0)+'ms');
  assert.ok(status===401||status===500);
 }finally{globalThis.fetch=realFetch;}
});
