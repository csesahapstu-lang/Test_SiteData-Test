import test from 'node:test'; import assert from 'node:assert';
import fs from 'node:fs'; import crypto from 'node:crypto'; import zlib from 'node:zlib';
const DIR=new URL('../',import.meta.url).pathname;
const z133=fs.readFileSync('/home/hatch/workspace/github-push/z133-build.mjs','utf8');
const kp=z133.match(/readFileSync\('([^']+)','utf8'\)\)\.key/)[1];
const key=Buffer.from(JSON.parse(fs.readFileSync(kp,'utf8')).key,'base64');
const dec=s=>{const r=Buffer.from(s.trim(),'base64');const d=crypto.createDecipheriv('aes-256-gcm',key,r.subarray(0,12));d.setAuthTag(r.subarray(r.length-16));return Buffer.concat([d.update(r.subarray(12,r.length-16)),d.final()])};
const readDat=p=>zlib.gunzipSync(dec(fs.readFileSync(p,'utf8'))).toString('utf8');
const bundle=readDat(DIR+'js/bundle.dat'), admin=readDat(DIR+'js/admin.dat');
const idx=fs.readFileSync(DIR+'index.html','utf8'), s=fs.readFileSync(DIR+'js/s.js','utf8');
test('version z322, pre-login clean',()=>{
 assert.match(fs.readFileSync(DIR+'js/ver.txt','utf8').trim(),/^2026\.12\.26z\d+$/,'version format');
 for(const f of [idx,s]){assert.ok(!/terms|শর্তাবলী|faq/i.test(f))}
});
test('one admin card, searchable, route, admin-only',()=>{
 assert.ok(admin.split('termsfaq').length-1>=4);
 assert.equal(admin.split("['termsfaq',").length-1,1);
 assert.ok(admin.includes("termsfaq: 'terms faq guide গাইড শর্ত"));
 assert.ok(admin.includes("k === 'termsfaq') { if (isAdm()) termsFaqView()"));
 assert.ok(!bundle.includes('termsFaqView'));
});
test('editor: add/edit/delete/reorder/preview/publish/rollback/log/scan',()=>{
 for(const x of ['tfAddClause','tfAddQ','data-tfdel','data-tfup','data-tfdown','tfPreview','tfPublish','tfRollback','tfMajor','tfMinor','terms-faq-publish','terms-faq-rollback','tfScan','adminConfig\', \'termsFaq\''])
  assert.ok(admin.includes(x),x);
 assert.ok(admin.includes('confirmBox')); // delete/publish/rollback confirm
});
test('storage/quota shape: one doc, prev kept, no watch in segment',()=>{
 const seg=bundle.slice(bundle.indexOf('z322 Terms'),bundle.indexOf('/* z326 User Settings module'));
 assert.ok(seg.includes("'adminConfig','termsFaq'"));
 assert.ok(!seg.includes('onSnapshot'));
 assert.ok(admin.includes('prev: oldDoc'));
 assert.ok(!seg.includes('publicProfiles'));
});
test('seed clauses 20, secret scan user text',()=>{
 const seg=bundle.slice(bundle.indexOf('z322 Terms'),bundle.indexOf('/* z326 User Settings module'));
 const m=seg.match(/var SEED=(\{[\s\S]*?\});\nvar DOC/); assert.ok(m);
 const seed=JSON.parse(m[1]); assert.equal(seed.clauses.length,20);
 const txt=JSON.stringify(seed).toLowerCase();
 for(const w of ['adminconfig','firestore','endpoint','api key','anti-theft','bot pattern','device binding','@gmail','github','vercel'])
  assert.ok(!txt.includes(w),w);
});
test('mock publish version logic',()=>{
 const pub=(T,major)=>major?{v:T.v+1,rev:0}:{v:T.v,rev:(T.rev||0)+1};
 assert.deepEqual(pub({v:1,rev:0},true),{v:2,rev:0});
 assert.deepEqual(pub({v:1,rev:0},false),{v:1,rev:1});
});
