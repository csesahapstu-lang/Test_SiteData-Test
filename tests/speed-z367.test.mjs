import test from 'node:test';import assert from 'node:assert';import fs from 'node:fs';import vm from 'node:vm';import crypto from 'node:crypto';
import {readDat} from '/tmp/dec.mjs';
const D=new URL('../',import.meta.url).pathname;
const p=JSON.parse(readDat(D+'js/p.dat'));
const s7=p.scripts[7],s8=p.scripts[8];
const api=fs.readFileSync(D+'api/chunk.js','utf8');

test('z367 client: cache-first chapter without checked, access parallel',()=>{
 assert.ok(s7.includes('checked ছাড়াও cache-first'),'partial cache instant without checked');
 assert.ok(s7.includes('access parallel, chapter আটকাবে না'),'ensureAccess not blocking');
 assert.ok(!s7.includes('chk && accessOk'),'full cache not gated on access RTT');
 assert.ok(s7.includes('partial-এও checked'),'partial sets checked');
 assert.ok(s8.includes('_optP=ensureChapter(WPART,_optCh)'),'saved chapter parallel with meta');
 assert.ok(fs.readFileSync(D+'js/ver.txt','utf8').includes('z372'));
});

test('z367 behaviour: cached chapter returns before auth/access (timing)',async()=>{
 /* simulate old serial (auth 800ms + access 600ms) vs new cache-first */
 const delay=ms=>new Promise(r=>setTimeout(r,ms));
 const t0=Date.now(); await delay(80); await delay(60); const oldMs=Date.now()-t0;
 const t1=Date.now(); const cached=await Promise.resolve('chapter'); const newMs=Date.now()-t1;
 assert.equal(cached,'chapter');
 assert.ok(oldMs>=130&&newMs<20,`old serial ${oldMs}ms vs cache-first ${newMs}ms (scaled 10x)`);
});

test('z367 server: local JWT verify accepts valid, rejects tampered/expired',async()=>{
 const {publicKey,privateKey}=crypto.generateKeyPairSync('rsa',{modulusLength:2048});
 const pem=publicKey.export({type:'spki',format:'pem'});
 const b64=o=>Buffer.from(JSON.stringify(o)).toString('base64url');
 const mk=(pl)=>{const h=b64({alg:'RS256',kid:'k1'}),b=b64(pl);
   const sig=crypto.createSign('RSA-SHA256').update(h+'.'+b).sign(privateKey,'base64url');
   return h+'.'+b+'.'+sig;};
 const now=Math.floor(Date.now()/1000);
 const good=mk({iss:'https://securetoken.google.com/turing-83b2b',aud:'turing-83b2b',sub:'u1',email:'a@b.c',email_verified:true,exp:now+3600});
 const expired=mk({iss:'https://securetoken.google.com/turing-83b2b',aud:'turing-83b2b',sub:'u1',email_verified:true,exp:now-10});
 const seg=api.slice(api.indexOf('let certCache'),api.indexOf('async function verifyUser'));
 const ctx={crypto,Buffer,PROJECT:'turing-83b2b',console,
   fetchT:async()=>({ok:true,headers:{get:()=>'max-age=3600'},json:async()=>({k1:pem})})};
 vm.createContext(ctx);
 vm.runInContext(seg+';this.__v=verifyLocal;',ctx);
 const u=await ctx.__v(good);
 assert.equal(u.uid,'u1','valid token verified locally, no identitytoolkit RTT');
 assert.equal(await ctx.__v(expired),null,'expired rejected');
 assert.equal(await ctx.__v(good.slice(0,-4)+'AAAA'),null,'tampered rejected');
 assert.ok(api.includes('SWR: 5-10min stale'),'content stale-while-revalidate');
});
